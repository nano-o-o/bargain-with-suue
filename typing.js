// How long to wait before the next letter of a line that types itself out. No DOM, so node can test it.
export const LETTER_MS = 18;
const PAUSE = { ",": 150, ";": 150, ".": 300, "!": 300, "?": 300, ":": 300 };
// n = letters already shown. Pauses after punctuation (each dot of "..." counts), but not inside things like 3.5.
export const delayAfter = (text, n) => LETTER_MS + (PAUSE[text[n - 1]] && !/\w/.test(text[n] ?? " ") ? PAUSE[text[n - 1]] : 0);

// Cut a long line into pages for a box that never grows. fits(s) says whether s fits on one page.
// Every page except the last ends in "-", and the next page carries on from the next word.
export function paginate(text, fits) {
  const words = text.split(" "), pages = [];
  let page = "";
  words.forEach((word, i) => {
    const grown = page ? `${page} ${word}` : word;
    if (!page || fits(grown + (i === words.length - 1 ? "" : "-"))) page = grown;
    else { pages.push(page + "-"); page = word; }
  });
  return [...pages, page];
}
