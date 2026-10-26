// Exhibit text belongs in the fragment, which is not part of an HTTP request target.
// Legacy query links can still be read, but cannot undo their initial server request.
const prefix = '#exhibit?';

/** @param {string} href */
export function readExhibitParams(href) {
  const url = new URL(href);
  return url.hash.startsWith(prefix)
    ? new URLSearchParams(url.hash.slice(prefix.length))
    : url.searchParams;
}

/**
 * @param {string} href
 * @param {{thing:string,mood:string,tone:string,seed:number}} exhibit
 */
export function buildExhibitUrl(href, exhibit) {
  const url = new URL(href);
  const params = new URLSearchParams({
    thing: exhibit.thing,
    mood: exhibit.mood,
    tone: exhibit.tone,
    seed: String(exhibit.seed),
  });
  url.search = '';
  url.hash = `exhibit?${params.toString()}`;
  return url;
}
