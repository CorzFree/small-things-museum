'use client';

import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';

const moods = ['有点得意', '松了一口气', '平平无奇', '微微狼狈', '很想纪念', '说不清楚'] as const;
const tones = ['严肃', '诗意', '荒诞'] as const;
type Mood = (typeof moods)[number];
type Tone = (typeof tones)[number];

const moodMeta: Record<Mood, { accent: string; soft: string; status: string; trace: string }> = {
  有点得意: { accent: '#f4ce3e', soft: '#fff3b8', status: '荣誉入藏', trace: '一点没藏好的骄傲' },
  松了一口气: { accent: '#78bca3', soft: '#d9eee5', status: '妥善安放', trace: '终于放下的那口气' },
  平平无奇: { accent: '#c9bca6', soft: '#eee6d8', status: '日常陈列', trace: '近乎透明的平静' },
  微微狼狈: { accent: '#ff6b49', soft: '#ffd8ce', status: '带痕展出', trace: '没来得及整理的体面' },
  很想纪念: { accent: '#a790cf', soft: '#e5dcf3', status: '永久馆藏', trace: '舍不得略过的认真' },
  说不清楚: { accent: '#72a8d8', soft: '#d8e8f5', status: '待考藏品', trace: '尚未命名的余波' },
};

const categoryRules = [
  { id: 'clean', match: /洗|擦|扫|收拾|整理|垃圾|外卖盒|碗|clean|wash|tidy|dish/i, subject: '秩序', object: '家务现场', glyph: '净', material: '水、泡沫与重新出现的桌面' },
  { id: 'food', match: /吃|饭|咖啡|茶|面包|菜|甜|cook|eat|food|coffee|tea/i, subject: '滋味', object: '短暂饱足', glyph: '味', material: '温度、香气与最后一小口' },
  { id: 'travel', match: /走|跑|车|地铁|公交|到达|出门|伞|walk|run|bus|train|arriv/i, subject: '抵达', object: '移动遗迹', glyph: '达', material: '鞋底、路程与一阵经过的风' },
  { id: 'message', match: /说|聊|电话|消息|回复|见面|朋友|家人|call|text|reply|friend|family/i, subject: '连接', object: '通信遗址', glyph: '信', material: '几句话、信号与被接住的心意' },
  { id: 'care', match: /猫|狗|花|草|植物|浇|照顾|抱|pet|plant|water|care/i, subject: '照料', object: '温柔证据', glyph: '护', material: '耐心、体温与一点点水' },
  { id: 'work', match: /完成|写|交|工作|学习|读|文件|邮件|finish|work|study|read|email/i, subject: '完成', object: '任务遗址', glyph: '完', material: '注意力、光标与被划掉的一行字' },
  { id: 'rest', match: /睡|醒|躺|休息|发呆|梦|sleep|rest|nap|dream/i, subject: '停顿', object: '休息现场', glyph: '眠', material: '枕头、静默与暂时停止的时间' },
] as const;

const fallbackCategory = { id: 'ordinary', subject: '日常', object: '微型事件', glyph: '事', material: '当时的空气、一个动作与确实发生过的痕迹' } as const;

type ExhibitState = { thing: string; mood: Mood; tone: Tone; seed: number };

function hashText(value: string) {
  let hash = 2166136261;
  for (const character of value) {
    hash ^= character.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function shorten(value: string, limit = 15) {
  const clean = value.trim().replace(/[。！？!?，,；;]+$/g, '');
  return Array.from(clean).length > limit ? `${Array.from(clean).slice(0, limit).join('')}…` : clean;
}

function curate(exhibit: ExhibitState) {
  const category = categoryRules.find((rule) => rule.match.test(exhibit.thing)) ?? fallbackCategory;
  const index = hashText(`${exhibit.thing}|${exhibit.mood}|${exhibit.tone}`) + exhibit.seed;
  const short = shorten(exhibit.thing);
  const titles: Record<Tone, string[]> = {
    严肃: [
      `《${category.subject}恢复研究 · ${(index % 89) + 11}号》`,
      `《一件被妥善完成的${category.object}》`,
      `《${short}：现场记录》`,
    ],
    诗意: [
      `《${short}以后，世界轻了一点》`,
      `《没有人看见的时候，${category.subject}发生了》`,
      `《给今天留下一小块${category.object}》`,
    ],
    荒诞: [
      `《国家一级${category.object}遗址》`,
      `《人类再次战胜了${category.subject}》`,
      `《关于“${short}”的紧急考古报告》`,
    ],
  };
  const materials: Record<Tone, string> = {
    严肃: `${category.material}，以及${moodMeta[exhibit.mood].trace}`,
    诗意: `${category.material}、晚一点的光与没说出口的掌声`,
    荒诞: `${category.material}、两份行政手续与三克宇宙尘埃`,
  };
  const eras: Record<Tone, string> = {
    严肃: '今天，事情刚刚发生以后',
    诗意: '灯还亮着、时间走得很轻的时候',
    荒诞: `晚饭纪元后第 ${(index % 47) + 3} 分钟`,
  };
  const notes: Record<Tone, string> = {
    严肃: `这件作品记录了“${exhibit.thing}”。它没有改变历史，却让日常秩序出现了一次可以被确认的微小偏移。`,
    诗意: `没有钟声为“${exhibit.thing}”响起。但从这一刻开始，今天少了一点遗憾，多了一件值得轻轻记住的事。`,
    荒诞: `专家一致认为，“${exhibit.thing}”避免了一场规模未知的日常危机。其影响微乎其微，因此尤其珍贵。`,
  };

  return {
    ...category,
    title: titles[exhibit.tone][index % titles[exhibit.tone].length],
    materials: materials[exhibit.tone],
    era: eras[exhibit.tone],
    note: notes[exhibit.tone],
    catalog: `MS-${String(1000 + (hashText(exhibit.thing) % 9000))}`,
    status: moodMeta[exhibit.mood].status,
  };
}

function wrapCanvasText(context: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = [];
  let line = '';
  for (const character of Array.from(text)) {
    const next = line + character;
    if (context.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = character;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export default function Home() {
  const [draftThing, setDraftThing] = useState('凌晨两点洗了外卖盒');
  const [draftMood, setDraftMood] = useState<Mood>('松了一口气');
  const [exhibit, setExhibit] = useState<ExhibitState>({ thing: '凌晨两点洗了外卖盒', mood: '松了一口气', tone: '严肃', seed: 0 });
  const [isGenerated, setIsGenerated] = useState(false);
  const [notice, setNotice] = useState('');
  const titleRef = useRef<HTMLHeadingElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const item = useMemo(() => curate(exhibit), [exhibit]);
  const colors = moodMeta[exhibit.mood];

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const thing = params.get('thing')?.trim();
    const mood = params.get('mood') as Mood | null;
    const tone = params.get('tone') as Tone | null;
    const seed = Number(params.get('seed') ?? 0);
    if (thing) {
      const restored: ExhibitState = {
        thing: thing.slice(0, 48),
        mood: moods.includes(mood as Mood) ? (mood as Mood) : '平平无奇',
        tone: tones.includes(tone as Tone) ? (tone as Tone) : '严肃',
        seed: Number.isFinite(seed) ? Math.max(0, Math.min(seed, 99)) : 0,
      };
      setDraftThing(restored.thing);
      setDraftMood(restored.mood);
      setExhibit(restored);
      setIsGenerated(true);
    }
  }, []);

  useEffect(() => {
    if (!isGenerated) return;
    const url = new URL(window.location.href);
    url.search = '';
    url.searchParams.set('thing', exhibit.thing);
    url.searchParams.set('mood', exhibit.mood);
    url.searchParams.set('tone', exhibit.tone);
    url.searchParams.set('seed', String(exhibit.seed));
    url.hash = 'exhibit';
    window.history.replaceState(null, '', url);
    document.title = `${item.title} · 小事典藏局`;
  }, [exhibit, isGenerated, item.title]);

  function submitThing(event: FormEvent) {
    event.preventDefault();
    const thing = draftThing.trim();
    if (!thing) {
      setNotice('先写下一件小事，空展柜会有一点尴尬。');
      inputRef.current?.focus();
      return;
    }
    setExhibit({ thing, mood: draftMood, tone: '严肃', seed: 0 });
    setIsGenerated(true);
    setNotice('已收入馆藏。');
    window.setTimeout(() => titleRef.current?.focus(), 80);
  }

  function changeTone(tone: Tone) {
    setExhibit((current) => ({ ...current, tone }));
    setNotice(`已切换为${tone}策展。`);
  }

  function recurate() {
    setExhibit((current) => ({ ...current, seed: (current.seed + 1) % 100 }));
    setNotice('策展人重新写了一版展签。');
  }

  async function shareExhibit() {
    const shareData = { title: `${item.title} · 小事典藏局`, text: `我把“${exhibit.thing}”放进了小事博物馆。`, url: window.location.href };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        setNotice('分享面板已打开。');
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setNotice('展品链接已复制。');
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      try {
        await navigator.clipboard.writeText(window.location.href);
        setNotice('展品链接已复制。');
      } catch {
        setNotice('链接已在地址栏准备好，可以直接复制。');
      }
    }
  }

  function downloadCard() {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 1500;
    const context = canvas.getContext('2d');
    if (!context) return;

    context.fillStyle = '#f1eadc';
    context.fillRect(0, 0, 1200, 1500);
    context.strokeStyle = '#171713';
    context.lineWidth = 4;
    context.strokeRect(48, 48, 1104, 1404);
    context.fillStyle = '#171713';
    context.font = '700 28px Arial, sans-serif';
    context.fillText('小事典藏局', 88, 112);
    context.textAlign = 'right';
    context.font = '700 20px Arial, sans-serif';
    context.fillText(`${item.catalog}  ·  ${item.status}`, 1112, 108);
    context.textAlign = 'left';

    context.fillStyle = colors.soft;
    context.fillRect(88, 160, 1024, 550);
    context.fillStyle = colors.accent;
    context.beginPath();
    context.arc(600, 405, 215, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#171713';
    context.font = '500 190px "Microsoft YaHei", serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(item.glyph, 600, 408);
    context.textAlign = 'left';
    context.textBaseline = 'alphabetic';

    context.fillStyle = '#6f685c';
    context.font = '700 18px Arial, sans-serif';
    context.fillText(`MUSEUM OF SMALL THINGS  /  ${exhibit.tone}策展`, 88, 780);
    context.fillStyle = '#171713';
    context.font = '500 58px "Microsoft YaHei", serif';
    const titleLines = wrapCanvasText(context, item.title, 1024).slice(0, 3);
    titleLines.forEach((line, index) => context.fillText(line, 88, 870 + index * 74));
    let cursor = 900 + titleLines.length * 74;
    context.fillStyle = '#6f685c';
    context.font = '24px "Microsoft YaHei", sans-serif';
    context.fillText(`据“${shorten(exhibit.thing, 30)}”整理`, 88, cursor);
    cursor += 58;
    context.strokeStyle = '#171713';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(88, cursor);
    context.lineTo(1112, cursor);
    context.stroke();
    cursor += 56;
    context.fillStyle = '#171713';
    context.font = '24px "Microsoft YaHei", sans-serif';
    wrapCanvasText(context, `材料：${item.materials}`, 1024).slice(0, 2).forEach((line, index) => context.fillText(line, 88, cursor + index * 38));
    cursor += 110;
    context.font = '30px "Microsoft YaHei", serif';
    wrapCanvasText(context, item.note, 1024).slice(0, 4).forEach((line, index) => context.fillText(line, 88, cursor + index * 48));
    context.fillStyle = colors.accent;
    context.fillRect(48, 1422, 1104, 30);

    canvas.toBlob((blob) => {
      if (!blob) return;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${item.catalog}-小事典藏局.png`;
      link.click();
      URL.revokeObjectURL(link.href);
      setNotice('藏品卡已下载。');
    }, 'image/png');
  }

  function startOver() {
    setIsGenerated(false);
    setNotice('展柜已经腾空，等你下一件小事。');
    window.history.replaceState(null, '', window.location.pathname);
    document.title = '小事典藏局 · Museum of Small Things';
    window.setTimeout(() => inputRef.current?.focus(), 80);
  }

  return (
    <main className="museum-shell">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="小事典藏局首页">
          <span className="brand-mark" aria-hidden="true">小</span>
          <span>小事典藏局</span>
        </a>
        <div className="header-note"><span>今日开放</span><span className="status-dot" aria-hidden="true" /><span>免费入馆</span></div>
      </header>

      <div className="workbench" id="top">
        <section className="curator-panel" aria-labelledby="page-title">
          <p className="overline">MUSEUM OF SMALL THINGS · EST. TODAY</p>
          <h1 id="page-title">小事，也值得<br />被认真收藏。</h1>
          <p className="intro">写下一件今天没人会替你记住的小事。我们负责把它郑重其事地放进博物馆。</p>

          <form className="intake-form" onSubmit={submitThing}>
            <label htmlFor="tiny-thing">今天发生了什么小事？</label>
            <div className="input-wrap">
              <textarea ref={inputRef} id="tiny-thing" value={draftThing} maxLength={48} rows={2} onChange={(event) => setDraftThing(event.target.value)} placeholder="比如：出门前记得带伞了" />
              <span className="counter" aria-hidden="true">{draftThing.length}/48</span>
            </div>
            <fieldset>
              <legend>它让你感觉……</legend>
              <div className="mood-grid">
                {moods.map((mood) => <button type="button" className={draftMood === mood ? 'mood-chip selected' : 'mood-chip'} aria-pressed={draftMood === mood} onClick={() => setDraftMood(mood)} key={mood}>{mood}</button>)}
              </div>
            </fieldset>
            <button className="primary-button" type="submit"><span>{isGenerated ? '重新收入馆藏' : '收入馆藏'}</span><span aria-hidden="true">↗</span></button>
          </form>

          <p className="privacy-note"><span aria-hidden="true">◎</span> 无需登录。你的文字只留在这个链接里。</p>
        </section>

        <section className="exhibit-panel" id="exhibit" aria-labelledby="preview-title">
          <div className="exhibit-heading"><p><span aria-hidden="true">●</span> {isGenerated ? 'NOW EXHIBITING' : 'SAMPLE EXHIBIT'}</p><p>展厅 01 / 日常考古</p></div>
          <article className="exhibit-card" style={{ '--accent': colors.accent, '--accent-soft': colors.soft } as React.CSSProperties}>
            <div className={`gallery-stage artifact-${item.id}`} aria-hidden="true">
              <span className="halo" />
              <span className="artifact-object"><span>{item.glyph}</span></span>
              <span className="pedestal" />
              <span className="floor-line" />
            </div>
            <div className="plaque">
              <div className="catalog-row"><span>馆藏编号 {item.catalog}</span><span>{item.status}</span></div>
              <h2 id="preview-title" ref={titleRef} tabIndex={-1}>{item.title}</h2>
              <p className="source-line">据“{exhibit.thing}”整理</p>
              <dl>
                <div><dt>材料</dt><dd>{item.materials}</dd></div>
                <div><dt>年代</dt><dd>{item.era}</dd></div>
                <div><dt>情绪</dt><dd>{exhibit.mood}</dd></div>
              </dl>
              <p className="curator-copy">{item.note}</p>
            </div>
          </article>

          {isGenerated ? (
            <div className="result-tools">
              <div className="tone-picker" role="group" aria-label="策展口吻">
                <span>策展口吻</span>
                {tones.map((tone) => <button key={tone} type="button" aria-pressed={exhibit.tone === tone} className={exhibit.tone === tone ? 'active' : ''} onClick={() => changeTone(tone)}>{tone}</button>)}
              </div>
              <div className="action-grid">
                <button type="button" onClick={recurate}>再策展一次</button>
                <button type="button" onClick={shareExhibit}>分享展品</button>
                <button type="button" onClick={downloadCard}>下载藏品卡</button>
                <button type="button" onClick={startOver}>收藏另一件</button>
              </div>
            </div>
          ) : <p className="preview-footnote">先试着写下一件小事，展签会为它重新策展。</p>}
          <p className="sr-status" role="status" aria-live="polite">{notice}</p>
        </section>
      </div>
    </main>
  );
}
