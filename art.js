// Pixel art drawn from text maps and shapes. The game shows art/*.png (see export-art.mjs); the code art below is where those PNGs came from.
// Each character is one pixel; "." is transparent. Colours come from PALETTE.
import { ITEM_NAMES } from "./bargain.js";
import { MAPS, facing } from "./world.js";
export const PALETTE = {
  o: "#1c110a", n: "#efe2c0", y: "#e0a63a", Y: "#a8741d",
  r: "#c0392b", R: "#7e2318", g: "#5aa03c", G: "#2f6b2a",
  b: "#3b78d0", B: "#23478a", u: "#b5651d", U: "#7a4210",
  s: "#cfd6dc", S: "#8a95a0", w: "#9a6a35", W: "#5e3a1a",
  k: "#cf7d4c", K: "#8c4a28", f: "#a39a90", F: "#6e655d",
  m: "#8a3f86", M: "#55234f", p: "#f2a6b8", c: "#e88a7a",
  h: "#5a2e1e", H: "#7d4129", e: "#2b1d0e", a: "#efe2c0", A: "#cdbb94",
  O: "#f08a24", D: "#b4540f", t: "#7fd3e8",
  // Suue: dark skin, black hair, brown cloak, patterned scarf, gold jewellery
  q: "#6b4226", Q: "#4f2f1b", v: "#15101a", V: "#34283a", j: "#5a3a28", J: "#3e2619",
  x: "#c9a36a", X: "#6b4a3a", i: "#26385c", I: "#7a2f3a", P: "#8c4a4a", L: "#a85a5a", l: "#8a5a38", "{": "#8f5a3c", "}": "#b8695a", "|": "#3a2016", "~": "#e8a63a", "?": "#4b3d5c",
};

// ---------- Suue, 96 x 108 bust: shapes first, then hand-placed eyes, brows and mouth ----------
const grid = (w, h) => Array.from({ length: h }, () => Array(w).fill("."));
const put = (g, r, c, ch) => { if (g[r]?.[c] !== undefined) g[r][c] = ch; };
const fillRect = (g, r, c, h, w, ch) => { for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) put(g, y, x, ch); };
const inEllipse = (r, c, cr, cc, ry, rx) => ((r - cr) / ry) ** 2 + ((c - cc) / rx) ** 2 <= 1;
const fillEllipse = (g, cr, cc, ry, rx, ch) => {
  for (let y = Math.ceil(cr - ry); y <= Math.floor(cr + ry); y++)
    for (let x = Math.ceil(cc - rx); x <= Math.floor(cc + rx); x++)
      if (inEllipse(y, x, cr, cc, ry, rx)) put(g, y, x, ch);
};
const SW = 96, SH = 108, mir = (c) => SW - 1 - c; // symmetric around column 47.5
const sym = (g, r, c, ch) => { put(g, r, c, ch); put(g, r, mir(c), ch); };
const hash = (r, c) => Math.abs((r * 73856093) ^ (c * 19349663)) % 1000;

function suueBase() {
  const g = grid(SW, SH);
  // brown cloak with folds
  fillEllipse(g, 124, 47.5, 48, 46, "J"); fillEllipse(g, 124, 47.5, 46, 43.5, "j");
  for (const c of [14, 19, 25, 31]) for (let r = 92; r < SH; r++) sym(g, r, c, c % 2 ? "J" : "H");
  // long curly hair: dome, curtains, bumpy outline
  fillEllipse(g, 40, 47.5, 38, 36, "v");
  fillRect(g, 44, 8, 58, 16, "v"); fillRect(g, 44, 72, 58, 16, "v");
  for (let i = 0; i < 44; i++) { const a = i * 0.145 + 3.3, cr = 40 + Math.sin(a) * 38, cc = 47.5 + Math.cos(a) * 36; if (cr < 52) fillEllipse(g, cr, cc, 4.6, 4.6, "v"); }
  for (let r = 54; r <= 102; r += 7) { const o = (r / 7) % 2 ? 0 : 2; fillEllipse(g, r, 8 + o, 4.5, 3.5, "v"); fillEllipse(g, r, mir(8 + o), 4.5, 3.5, "v"); }
  // patterned scarf, cream tunic V-neck, neck
  for (let r = 76; r < 108; r++) for (let c = 12; c < 84; c++)
    if (inEllipse(r, c, 92, 47.5, 15, 33)) put(g, r, c, (r + c) % 6 < 2 ? "X" : (r * 2 - c + 400) % 11 === 0 ? "y" : "x");
  for (let r = 98; r < SH; r++) { const hw = 5 + (r - 98) * 1.3; for (let c = Math.ceil(47.5 - hw); c <= Math.floor(47.5 + hw); c++) put(g, r, c, c < 46 ? "A" : "a"); }
  fillRect(g, 68, 40, 11, 16, "q"); fillRect(g, 68, 40, 11, 2, "Q"); fillRect(g, 68, 54, 11, 2, "Q"); fillRect(g, 72, 42, 3, 12, "Q");
  // face, shaded from the left
  fillEllipse(g, 48, 47.5, 25, 21, "q");
  for (let r = 22; r <= 74; r++) for (let c = 25; c <= 70; c++) if (g[r][c] === "q") {
    const d = (c - 47.5) / 21;
    if (d > 0.62 || r > 70) g[r][c] = "Q"; else if (d > 0.48 && (r + c) % 2 === 0) g[r][c] = "Q";
  }
  for (const [cr, cc, ry, rx] of [[54, 33, 5, 4], [33, 44, 2.5, 6], [50, 47.5, 6, 1.5]]) for (let r = Math.floor(cr - ry); r <= cr + ry; r++) for (let c = Math.floor(cc - rx); c <= cc + rx; c++)
    if (inEllipse(r, c, cr, cc, ry, rx) && g[r][c] === "q") g[r][c] = "l";
  for (let r = 44; r < 62; r++) for (let c = 0; c < SW; c++) if (g[r][c] === "l" && c > 47) g[r][c] = "q";   // highlight only on the lit side
  // blush, freckles, nose
  for (const [r, c] of [[56, 30], [56, 31], [57, 29], [57, 30], [57, 31], [57, 32], [58, 30], [58, 31], [58, 32], [59, 31]]) sym(g, r, c + 1, "}");
  for (const [r, c] of [[52, 33], [54, 36], [51, 38], [56, 35], [53, 31], [55, 39]]) sym(g, r, c, "{");
  for (const [r, c] of [[57, 43], [57, 44], [57, 51], [57, 52], [58, 44], [58, 51], [58, 45], [58, 50]]) put(g, r, c, "Q");
  for (const [r, c] of [[51, 47], [52, 47], [53, 47], [54, 47], [55, 46], [55, 47]]) put(g, r, c, "l");
  // bangs sweeping out from a centre part
  for (let r = 14; r <= 38; r++) for (let c = 26; c <= 69; c++)
    if (g[r][c] !== "." && r <= 31 + Math.abs(c - 47.5) * 0.3) g[r][c] = "v";
  for (let r = 14; r < 33; r++) { put(g, r, 47, "q"); put(g, r, 48, "q"); }
  for (let r = 0; r < SH; r++) for (let c = 0; c < SW; c++) if (g[r][c] === "v") { const h = hash(r, c) % 40; if (h === 0) g[r][c] = "?"; else if (h < 3 && (r + c) % 3 === 0) g[r][c] = "V"; }
  // big gold hoop earrings, choker, chain and ruby pendant
  for (let r = 48; r <= 76; r++) for (let c = 3; c <= 18; c++) { const d = Math.hypot((r - 62) / 12, (c - 10.5) / 7.2); if (d <= 1 && d >= 0.7) sym(g, r, c, c <= 8 && r < 62 ? "$" : c >= 13 ? "Y" : "y"); }
  for (let c = 38; c <= 57; c++) { put(g, 76, c, "y"); put(g, 77, c, "Y"); }
  for (let c = 36; c <= 59; c++) put(g, Math.round(94 - Math.abs(c - 47.5) * 0.9), c, "y");
  fillEllipse(g, 97, 47.5, 4, 3.4, "r"); put(g, 95, 46, "*"); put(g, 95, 47, "*"); put(g, 99, 49, "R");
  return g;
}

// Hand-placed face parts. Left-eye patterns (10 wide), mirrored for the right eye.
const EYE = {
  open: ["..vvvvvv..", ".vaa,ee~av", ".vaa~ee~av", "..QQ~~~~Q.", "...QQQQQ.."],
  happy: ["...vvvv...", "..vv..vv..", ".vv....vv."],
  annoyed: [".vvvvvvvv.", ".vvvvvvvv.", ".vaa~ee~av", "..QQ~~~~Q."],
  smirk: ["..vvvvvv..", ".vaaa,ee~v", ".vaaa~ee~v", "..QQQ~~~~.", "...QQQQQ.."],
};
EYE.sad = EYE.open;
const stamp = (g, r0, c0, rows, mirrored = false, dx = 0) => rows.forEach((row, i) => [...row].forEach((ch, j) => {
  if (ch !== ".") put(g, r0 + i, mirrored ? mir(c0 + j) : c0 + j + dx, ch);
}));
function brow(g, y, tilt, right) {
  for (let c = 27; c <= 38; c++) {
    const t = (c - 27) / 11, r = Math.round(y + tilt * (t - 0.5) - Math.sin(t * Math.PI) * 1.5);
    for (let k = 0; k < 2 + (t > 0.7 ? 1 : 0); k++) put(g, r + k, right ? mir(c) : c, "v");
  }
}
const line = (g, r, c0, c1, ch) => { for (let c = c0; c <= c1; c++) put(g, r, c, ch); };
const P = (g, r, c, ch) => put(g, r + 3, c, ch), L = (g, r, c0, c1, ch) => line(g, r + 3, c0, c1, ch);
const MOUTH = {
  neutral: (g) => { L(g, 59, 42, 53, "L"); L(g, 60, 42, 53, "L"); L(g, 61, 43, 52, "}"); L(g, 62, 43, 52, "}"); L(g, 63, 45, 50, "P"); P(g, 60, 41, "P"); P(g, 60, 54, "P"); },
  happy: (g) => { L(g, 59, 42, 53, "L"); P(g, 58, 40, "L"); P(g, 58, 55, "L"); P(g, 59, 41, "L"); P(g, 59, 54, "L"); L(g, 60, 42, 53, "n"); L(g, 61, 43, 52, "n"); L(g, 62, 44, 51, "}"); L(g, 63, 46, 49, "P"); },
  annoyed: (g) => { L(g, 60, 42, 53, "L"); L(g, 61, 42, 53, "L"); L(g, 62, 44, 51, "}"); for (const [r, c] of [[62, 41], [62, 54], [63, 40], [63, 55]]) P(g, r, c, "L"); },
  smirk: (g) => { L(g, 60, 42, 50, "L"); L(g, 59, 51, 53, "L"); P(g, 58, 54, "L"); P(g, 57, 55, "L"); L(g, 61, 43, 51, "}"); L(g, 62, 45, 49, "P"); },
  sad: (g) => { L(g, 61, 43, 52, "L"); L(g, 62, 42, 53, "L"); P(g, 63, 41, "L"); P(g, 63, 54, "L"); L(g, 60, 44, 51, "}"); },
};
const FACE_SPEC = { // [eye key, brow y, brow tilt, mouth key]
  neutral: ["open", 39, 0, "neutral"], happy: ["happy", 36, 0, "happy"], annoyed: ["annoyed", 39, 5, "annoyed"],
  smirk: ["smirk", 39, 0, "smirk"], sad: ["sad", 39, -5, "sad"],
};
export const MOOD_FACE = {
  calm: "neutral", cheerful: "happy", generous: "happy", greedy: "smirk",
  suspicious: "smirk", proud: "smirk", grumpy: "annoyed", lonely: "sad",
};

export function suue(face) {
  const g = suueBase(), [eye, by, tilt, mouth] = FACE_SPEC[face];
  stamp(g, face === "annoyed" ? 45 : 44, 28, EYE[eye]);
  face === "smirk" ? stamp(g, 44, 28, EYE.smirk, false, 30) : stamp(g, face === "annoyed" ? 45 : 44, 28, EYE[eye], true);
  brow(g, by, tilt, false); brow(g, face === "smirk" ? by - 3 : by, face === "smirk" ? -1 : tilt, true);
  MOUTH[mouth](g);
  if (face === "sad") for (const r of [50, 52, 54, 56]) put(g, r, 31, "t");
  return g.map((r) => r.join(""));
}

// ---------- Item icons, 16 x 16, shaded from the top left with no outlines.
// Order matches the NFT item number in BargainItems.sol. ----------
Object.assign(PALETTE, {
  1: "#e29a62", 2: "#bd6c3c", 3: "#86442a",          // terracotta
  4: "#8fe07a", 5: "#4fae4c", 6: "#2b7a3c",          // green
  7: "#eef3f7", 8: "#b6c0ca", 9: "#7b8693",          // steel
  "!": "#e29250", "@": "#a95b2d", "#": "#6c391c",     // rust
  "%": "#86bcff", "^": "#3d7bd2", "&": "#244a8c",     // blue
  "*": "#ff8472", "(": "#c4382b", ")": "#7c2218",     // red
  "-": "#cf94e0", "+": "#8c4088", "=": "#56234f",     // purple
  "[": "#ffc860", "]": "#f08a24", ";": "#b4540f",     // orange
  "<": "#c9904f", $: "#fff0a8", ",": "#fff6dc",       // light wood, light gold, bright cream
  ">": "#d6cfc5", "/": "#6e655d", _: "#c4e8f0", ":": "#8fc3d2", // fur, glass
});
const tg = () => grid(16, 16);
const TERRA = "123", GREEN = "456", STEEL = "789", RUST = "!@#", BLUE = "%^&", RED = "*()", PURPLE = "-+=",
  ORANGE = "[];", WOOD = "<wW", GOLD = "$yY", FUR = ">f/", CREAM = ",nA";
const shade = (d, pal) => pal[d < -0.3 ? 0 : d > 0.3 ? 2 : 1];
// A solid of revolution: half-widths per row, lit from the left
function lathe(g, r0, hws, pal, cx = 7.5) {
  hws.forEach((hw, i) => {
    for (let c = Math.ceil(cx - hw); c <= Math.floor(cx + hw); c++) put(g, r0 + i, c, shade((c - cx) / Math.max(hw, 0.6), pal));
  });
}
// A shaded ellipse
function blob(g, cr, cc, ry, rx, pal) {
  for (let r = Math.floor(cr - ry); r <= Math.ceil(cr + ry); r++) for (let c = Math.floor(cc - rx); c <= Math.ceil(cc + rx); c++)
    if (inEllipse(r, c, cr, cc, ry, rx)) put(g, r, c, shade(((r - cr) / ry + (c - cc) / rx) / 2, pal));
}
const rows = (g) => g.map((r) => r.join(""));
const dot = (g, list, ch) => list.forEach(([r, c]) => put(g, r, c, ch));

function potion(pal, label) {
  const g = tg();
  lathe(g, 1, [1.5, 1.5], WOOD);
  lathe(g, 3, [1.5, 1.5], "_::");
  lathe(g, 5, [3, 4.5, 5.5, 6, 6.5, 6.5, 6, 5, 3.5], pal);
  lathe(g, 14, [2.5], pal);
  if (label) { fillRect(g, 9, 5, 3, 6, "n"); label(g); }
  dot(g, [[6, 5], [7, 4], [6, 6]], "$"); put(g, 7, 5, ",");
  return rows(g);
}
function dye(pal) {
  const g = tg();
  lathe(g, 6, [4.5, 5.5, 6.5, 7, 7, 6.5, 5.5, 4, 3], TERRA);
  blob(g, 5, 7.5, 2, 5.5, pal);                          // the dye in the open pot
  dot(g, [[5, 5], [5, 6]], pal[0]);
  for (const [r, c] of [[7, 3], [8, 3], [9, 4], [8, 12]]) put(g, r, c, pal[1]);
  for (let c = 4; c < 12; c++) put(g, 10, c, c % 2 ? "$" : "Y");
  return rows(g);
}
function dagger(len, pal) {
  const g = tg();
  lathe(g, 1, Array(len).fill(1), pal); put(g, 0, 7, pal[0]); put(g, 0, 8, pal[1]);
  lathe(g, 1 + len, [3.5], GOLD);
  lathe(g, 2 + len, [1, 1, 1], WOOD);
  lathe(g, 5 + len, [1.5], GOLD);
  return g;
}
function helmet() {
  const g = tg();
  lathe(g, 1, [1, 1], RED);
  lathe(g, 3, [3.5, 5, 6, 6.5, 7, 7, 7, 7, 7], STEEL);
  lathe(g, 12, [7.5, 7.5], STEEL);
  fillRect(g, 7, 4, 2, 8, "9"); fillRect(g, 7, 7, 6, 2, "8");   // visor slit and nose guard
  dot(g, [[5, 4], [5, 11], [10, 3], [10, 12]], "y"); dot(g, [[4, 6], [5, 5], [6, 4]], "7");
  return rows(g);
}
function jarOfPlums() {
  const g = tg();
  lathe(g, 1, [3, 3], WOOD);
  lathe(g, 3, [4, 5.5, 6.5, 6.5, 6.5, 6.5, 6.5, 6.5, 6.5, 6.5, 5.5], "_::");
  for (const [r, c] of [[6, 6], [6, 10], [9, 5], [9, 9], [11, 7], [12, 11], [12, 4]]) blob(g, r, c, 1.9, 1.9, PURPLE);
  dot(g, [[5, 5], [8, 4], [8, 8], [10, 6], [5, 9]], "-");
  return rows(g);
}
function vase() {
  const g = tg();
  lathe(g, 1, [2.5, 2, 2, 3, 5, 6.5, 6.5, 6.5, 6, 5, 3.5, 2.5, 3.5, 4.5], CREAM);
  fillRect(g, 1, 5, 1, 6, "Y");
  for (let c = 2; c < 14; c++) if (g[7][c] !== ".") { put(g, 7, c, c % 2 ? "^" : "%"); put(g, 8, c, c % 2 ? "&" : "^"); }
  dot(g, [[10, 7], [10, 8], [11, 7], [11, 8]], "^"); dot(g, [[4, 7], [4, 8]], "$");
  return rows(g);
}
function herbs() {
  const g = tg();
  for (const [r, c, ry, rx] of [[3, 3, 2.5, 1.5], [3, 12, 2.5, 1.5], [1, 7.5, 2.5, 1.5], [6, 5, 2.5, 1.5], [6, 10, 2.5, 1.5], [8, 7.5, 2.5, 1.5]])
    blob(g, r + 1, c, ry, rx, GREEN);
  for (const [r, c] of [[8, 5], [9, 5], [8, 10], [9, 10], [10, 6], [10, 9], [10, 7], [10, 8]]) put(g, r, c, "w");
  lathe(g, 11, [2.5, 2.5], RED);
  lathe(g, 13, [1.5, 1.5, 1], WOOD);
  return rows(g);
}
function pot() {
  const g = tg();
  lathe(g, 2, [5, 5], TERRA); fillRect(g, 2, 5, 1, 6, "3");     // rim with a dark opening
  lathe(g, 4, [4, 5.5, 6.5, 7.5, 7.5, 7, 6, 4.5, 3.5, 3.5], TERRA);
  for (let c = 1; c < 15; c++) if (g[8][c] !== ".") { put(g, 8, c, c % 2 ? "$" : "Y"); put(g, 11, c, c % 2 ? "Y" : "$"); }
  return rows(g);
}
function hide() {
  const g = tg(), cr = 8, cc = 7.5;
  const inside = (r, c) => inEllipse(r, c, 8, 7.5, 5.5, 6) || inEllipse(r, c, 3, 7.5, 2.5, 3) ||
    [[3, 2], [3, 13], [13, 2], [13, 13]].some(([y, x]) => inEllipse(r, c, y, x, 2.7, 2.5));
  for (let r = 0; r < 16; r++) for (let c = 0; c < 16; c++) if (inside(r, c)) put(g, r, c, shade(((r - cr) + (c - cc)) / 12, FUR));
  dot(g, [[7, 4], [9, 6], [8, 10], [6, 8], [10, 11], [11, 5], [5, 12], [5, 3], [12, 9]], "f");
  dot(g, [[2, 6], [2, 9]], "e");
  return rows(g);
}

export const ITEM_ICONS = [
  rows(dagger(9, RUST)),                                              // 0 Rusty sword
  potion(GREEN, (g) => { dot(g, [[9, 7], [10, 7], [11, 7], [10, 6], [10, 8]], "R"); }), // 1 Antidote
  herbs(),                                                            // 2 Herb bundle
  pot(),                                                              // 3 Clay pot
  rows(dagger(6, STEEL)),                                             // 4 Iron dagger
  hide(),                                                             // 5 Wolf hide
  dye(BLUE),                                                          // 6 Blue dye
  jarOfPlums(),                                                       // 7 Preserved plums
  helmet(),                                                           // 8 Steel helmet
  vase(),                                                             // 9 Painted vase
  dye(RED),                                                           // 10 Crimson dye
  potion(ORANGE, (g) => { dot(g, [[9, 7], [10, 7], [10, 8], [11, 8], [11, 7]], "D"); }), // 11 Fire resistant potion
];
// The tutorial's practice item (not an NFT)
export const TUTORIAL_ICON = potion(RED, (g) => { dot(g, [[9, 7], [9, 8], [10, 7], [10, 8], [10, 6], [10, 9]], "r"); });

// ---------- Card art, 16 x 16, shaded and outline-free like the item icons ----------
const pad = (a) => a.map((r) => r.padEnd(16, ".")).concat(Array(16 - a.length).fill(".".repeat(16)));
const mk = (fn) => { const g = tg(); fn(g); return rows(g); };
const stampCard = (g, a) => a.forEach((row, r) => [...row].forEach((ch, c) => ch !== "." && put(g, r, c, ch)));
export const CARD_ICONS = {
  "small talk": mk((g) => {
    for (let r = 2; r <= 10; r++) for (let c = 1; c <= 14; c++) if (!((r === 2 || r === 10) && (c === 1 || c === 14))) put(g, r, c, r <= 3 ? "," : r >= 9 ? "A" : "n");
    dot(g, [[11, 4], [11, 5], [12, 3], [12, 4], [13, 2]], "A");
    dot(g, [[6, 4], [6, 5], [6, 7], [6, 8], [6, 10], [6, 11]], "W");
  }),
  plead: mk((g) => {
    for (let r = 0; r < 16; r++) for (let c = 0; c < 16; c++) {
      const x = (c - 7.5) / 6.8, y = -(r - 6.5) / 6.8;
      if ((x * x + y * y - 1) ** 3 - x * x * y ** 3 <= 0) put(g, r, c, shade(((r - 6) + (c - 7.5)) / 12, RED));
    }
    dot(g, [[3, 3], [4, 3], [3, 4]], "*");
  }),
  aggressive: mk((g) => pad([
    "........$$$$....", ".......$$$$y....", "......$$$$y.....", ".....$$$$yy.....", "....$$$$yyyyyy..",
    "...$$$yyyyyyY...", "......yyyyYY....", ".....yyyyYY.....", "....yyyYY.......", "...yyyYY........",
    "..yyYY..........", "..yYY...........", "..YY............", "..Y.............",
  ]).forEach((row, r) => [...row].forEach((ch, c) => ch !== "." && put(g, r, c, ch)))),
  bluff: mk((g) => {
    blob(g, 7.5, 7.5, 7, 6, CREAM);
    dot(g, [[5, 4], [5, 5], [5, 6], [5, 9], [5, 10], [5, 11], [6, 4], [6, 5], [6, 10], [6, 11]], "W");
    dot(g, [[10, 5], [11, 6], [11, 7], [11, 8], [11, 9], [10, 10]], "W"); dot(g, [[8, 2], [8, 3], [8, 12], [8, 13]], "(");
  }),
  flirtatious: mk((g) => {
    blob(g, 5, 7.5, 4.5, 5, RED);
    dot(g, [[4, 6], [4, 7], [5, 8], [6, 7], [5, 6]], ")"); dot(g, [[3, 5], [3, 6]], "*");
    for (let r = 9; r < 16; r++) { put(g, r, 7, "5"); put(g, r, 8, "6"); }
    blob(g, 12, 11.5, 2, 3, GREEN); blob(g, 11, 3.5, 1.6, 2.6, GREEN);
  }),
  counteroffer: mk((g) => { for (const r of [12, 9, 6, 3]) blob(g, r, 7.5, 2.4, 6.5, GOLD); dot(g, [[3, 5], [3, 6], [6, 5], [6, 6]], ","); }),
  "walk away": mk((g) => pad([
    "....<<<<........", "....<<ww........", "....<<ww........", "....<<ww........", "....<<ww........",
    "....<<wwW.......", "....<<wwwwW.....", "...<<<wwwwwWW...", "..<<<wwwwwwwWW..", "..<<wwwwwwwwWW..",
    "..WWWWWWWWWWWW..", "..eeeeeeeeeeee..",
  ]).forEach((row, r) => [...row].forEach((ch, c) => ch !== "." && put(g, r, c, ch)))),
  "recover": mk((g) => stampCard(g, ["................", "......n....n....", ".....n....n.....", "......n....n....", "................", "..nnnnnnnnnn....", "..nbbbbbbbbnnn..", "..bbbbbbbbbb.n..", "..bbbbbbbbbb.n..", "..bbbbbbbbbbnn..", "...bbbbbbbb.....", "....BBBBBB......", "..AAAAAAAAAA...."])),
  "slow recover": mk((g) => stampCard(g, ["................", "...wwwwwwwwww...", "....ssssssss....", "....syyyyyys....", ".....syyyys.....", "......syys......", ".......ss.......", ".......ys.......", "......syss......", ".....ssyyss.....", "....ssyyyyss....", "....syyyyyys....", "...wwwwwwwwww..."])),
  "warm words": mk((g) => stampCard(g, ["................", "..nnnnnnnnnnnn..", ".nnnnnnnnnnnnnn.", ".nnnrrnnnrrnnnn.", ".nnrrrrnrrrrnnn.", ".nnrrrrrrrrrnnn.", ".nnnrrrrrrrnnnn.", ".nnnnrrrrrnnnnn.", ".nnnnnrrrnnnnnn.", ".nnnnnnrnnnnnnn.", "..nnnnnnnnnnnn..", "....nnn.........", "....nn..........", "....n..........."])),
  "kind words": mk((g) => stampCard(g, ["................", "................", ".nnnnnnnnnnnnnn.", ".AnnnnnnnnnnnnA.", ".nAnnnnnnnnnnAn.", ".nnAnnnnnnnnAnn.", ".nnnAnnrrnnAnnn.", ".nnnnArrrrAnnnn.", ".nnnnnrrrrnnnnn.", ".nnnnnnrrnnnnnn.", ".nnnnnnnnnnnnnn.", ".AAAAAAAAAAAAAA."])),
  "awkward silence": mk((g) => stampCard(g, ["................", "................", "..ssssssssssss..", ".ssssssssssssss.", ".ssssssssssssss.", ".ssSSssSSssSSss.", ".ssSSssSSssSSss.", ".ssssssssssssss.", "..ssssssssssss..", "..........sss...", "...........ss...", "............s..."])),
  "look": mk((g) => stampCard(g, ["................", "................", "................", ".....nnnnnn.....", "...nnnbbbbnnn...", "..nnnbbeebbnnn..", ".nnnnbeeeebnnnn.", "..nnnbbeebbnnn..", "...nnnbbbbnnn...", ".....nnnnnn....."])),
  "sacrifice": mk((g) => stampCard(g, ["................", ".....nnnnnn.....", ".....nrnnnn.....", ".....nnnnnn.....", ".....nnnnrn.....", ".....nnnnnn.....", "........O.......", ".......OO.......", "......OOOO......", ".....OOyyOO.....", "....OOyyyyOO....", "....OOyyyyOO....", ".....DOOOOD.....", "......DDDD......"])),
  "reroll": mk((g) => stampCard(g, ["................", ".....gggggg.....", "...gggggggggg...", "..ggg......ggg..", "..gg.....gggggg.", "..gg......gggg..", "..g........gg...", "................", "...yy........y..", "..yyyy......yy..", ".yyyyyy.....yy..", "..yyy......yyy..", "...yyyyyyyyyy...", ".....yyyyyy....."])),
  "read": mk((g) => stampCard(g, ["................", "................", "..nnnnn..nnnnn..", ".nnnnnnnnnnnnnn.", ".nWWWnnnnnnWWWn.", ".nnnnnnnnnnnnnn.", ".nWWWWnnnnWWWWn.", ".nnnnnnnnnnnnnn.", ".nWWWnnnnnnWWWn.", ".nnnnnnnnnnnnnn.", ".uuuuuuuuuuuuuu.", "..uuuuu..uuuuu.."])),
  "block": mk((g) => stampCard(g, ["................", "..ssssssssssss..", "..sbbbbbbbbbbs..", "..sbbbbyybbbbs..", "..sbbbbyybbbbs..", "..sbyyyyyyyybs..", "..sbbbbyybbbbs..", "..sbbbbyybbbbs..", "...sbbbyybbbs...", "...sbbbbbbbbs...", "....sbbbbbbs....", ".....sbbbbs.....", "......sbbs......", ".......ss......."])),
  "double": mk((g) => stampCard(g, ["................", ".....AAAAAAAAA..", ".....AAAAAAAAA..", "..nnnnnnnnnAAA..", "..nnnnnnnnnAAA..", "..nnyyyynnnAAA..", "..nnnnnyynnAAA..", "..nnnnnyynnAAA..", "..nnyyyynnnAAA..", "..nnyynnnnnAAA..", "..nnyyyyynnAAA..", "..nnnnnnnnn.....", "..nnnnnnnnn....."])),
};

// ---------- Drawing ----------
// Draw a map onto a canvas, one canvas pixel per map character. CSS scales it up.
export function paint(canvas, rows) {
  canvas.width = rows[0].length;
  canvas.height = rows.length;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  blit(ctx, rows, 0, 0, true);
}

// A darker shade of a colour toward deep plum, never black
const darker = (hex) => "#" + [1, 3, 5].map((i, k) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.42 + [0x2a, 0x18, 0x30][k] * 0.58).toString(16).padStart(2, "0")).join("");
function blit(ctx, rows, x0, y0, outline = false) {
  if (outline) rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch !== ".") return;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = rows[y + dy]?.[x + dx];
      if (n && n !== ".") { ctx.fillStyle = darker(PALETTE[n]); ctx.fillRect(x0 + x, y0 + y, 1, 1); break; }
    }
  }));
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === ".") return;
    ctx.fillStyle = PALETTE[ch];
    ctx.fillRect(x0 + x, y0 + y, 1, 1);
  }));
}

// ---------- PNG files: the game shows art/*.png; export-art.html writes them from the code art ----------
const INK = "#2a1b0d";
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
export const itemFile = (name) => `art/items/${slug(name)}.png`;
export const cardFile = (card) => `art/cards/${slug(card)}.png`;
export const TUTORIAL_FILE = "art/items/healing-potion.png";

const images = {};   // file -> { img, state: "loading" | "ok" | "missing", waiting: [functions to run when it settles] }
function entry(file) {
  let e = images[file];
  if (!e) {
    e = images[file] = { img: new Image(), state: "loading", waiting: [] };
    const done = (state) => () => { e.state = state; e.waiting.splice(0).forEach((f) => f()); };
    e.img.onload = done("ok"); e.img.onerror = done("missing");
    e.img.src = file;
  }
  return e;
}
const imageOf = (file) => { const e = entry(file); return e.state === "ok" ? e.img : null; };
// Draws a PNG (or a part of it: crop is [x, y, w, h] as fractions) and returns its state. While it loads nothing is drawn and `again` runs when it has.
function showImage(ctx, file, x, y, w, h, again, crop = [0, 0, 1, 1]) {
  const e = entry(file);
  if (e.state === "ok") { const { naturalWidth: iw, naturalHeight: ih } = e.img; ctx.drawImage(e.img, crop[0] * iw, crop[1] * ih, crop[2] * iw, crop[3] * ih, x, y, w, h); }
  else if (e.state === "loading" && again) e.waiting.push(again);
  return e.state;
}
// A plain brown box for art that has no file yet
const box = (ctx, x, y, w, h) => { ctx.fillStyle = "#7a5a3a"; ctx.fillRect(x, y, w, h); ctx.fillStyle = "#c9b48a"; ctx.fillRect(x + 1, y + 1, w - 2, h - 2); };
const show = (ctx, file, x, y, w, h, again, crop) => { if (showImage(ctx, file, x, y, w, h, again, crop) === "missing") box(ctx, x, y, w, h); };

// Fills a canvas with a PNG, at the size the page expects; a missing file leaves the box. Larger PNGs are scaled down.
export function showPng(canvas, file, w, h) {
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const draw = () => { ctx.clearRect(0, 0, w, h); show(ctx, file, 0, 0, w, h, draw); };
  draw();
}
export function pngSprite(file, className = "", size = 16) {
  const canvas = document.createElement("canvas");
  canvas.className = "px " + className;
  canvas.setAttribute("aria-hidden", "true");
  showPng(canvas, file, size, size);
  return canvas;
}

// The walking world's placeholder people: a shadow, a body, hair and eyes, standing at x, y. Frame 0 is standing; 1 and 2 are steps.
const block = (g, x, y, body, you, dir = "down", frame = 0) => {
  const up = frame ? -1 : 0;
  g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x - 5, y + 1, 10, 3);
  g.fillStyle = "#2a1b0d"; if (frame) g.fillRect(frame === 1 ? x - 5 : x + 1, y + 2, 4, 2);   // a foot
  g.fillStyle = body; g.fillRect(x - 6, y - 12 + up, 12, 15);
  g.fillStyle = you ? "#3a6aa8" : "#2a1b0d"; g.fillRect(x - 6, y - 12 + up, 12, dir === "up" ? 8 : 4);
  g.fillStyle = "#2a1b0d";
  if (dir === "down") { g.fillRect(x - 3, y - 6 + up, 2, 2); g.fillRect(x + 1, y - 6 + up, 2, 2); }
  else if (dir === "left") g.fillRect(x - 5, y - 6 + up, 2, 2);
  else if (dir === "right") g.fillRect(x + 3, y - 6 + up, 2, 2);
};
const DIRS = ["down", "up", "left", "right"];
const FOLK_FILE = (id) => `art/world/${id}.png`;   // a sheet: 3 frames across (standing, step, step) and 4 directions down (down, up, left, right), each 16 x 20, feet at (8, 15)
const folkSheet = (color, you) => (g) => DIRS.forEach((dir, row) => [0, 1, 2].forEach((f) => block(g, f * 16 + 8, row * 20 + 15, color, you, dir, f)));
const sized = (w, h, fn) => (canvas) => { canvas.width = w; canvas.height = h; fn(canvas.getContext("2d")); };

// ---------- Interface frames: 9-slice PNGs for the page's CSS borders (border-image), drawn one PNG pixel to one CSS pixel ----------
// A box with a b-pixel border and a fill (a colour, a [top, bottom] gradient, or none); `cuts` are corner pixels to clear, to round the corners
const frame = (w, h, b, border, fill, cuts = []) => (g) => {
  g.fillStyle = border; g.fillRect(0, 0, w, h);
  if (fill) {
    const grad = g.createLinearGradient(0, b, 0, h - b);
    [].concat(fill).forEach((c, i, all) => grad.addColorStop(all.length < 2 ? 0 : i / (all.length - 1), c));
    g.fillStyle = grad; g.fillRect(b, b, w - 2 * b, h - 2 * b);
  } else g.clearRect(b, b, w - 2 * b, h - 2 * b);
  for (const [x, y] of cuts) for (const [cx, cy] of [[x, y], [w - 1 - x, y], [x, h - 1 - y], [w - 1 - x, h - 1 - y]]) g.clearRect(cx, cy, 1, 1);
};
// Shapes drawn pixel by pixel: colour(x, y) gives a colour, or null for clear
const pixels = (w, h, colour) => (g) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = colour(x + .5, y + .5); if (c) { g.fillStyle = c; g.fillRect(x, y, 1, 1); } } };
const inside = (pts, x, y) => pts.reduce((on, [ax, ay], i) => { const [bx, by] = pts[(i + 1) % pts.length]; return on !== ((ay > y) !== (by > y) && x < ax + (y - ay) / (by - ay) * (bx - ax)); }, false);
const edgeDist = (pts, x, y) => Math.min(...pts.map(([ax, ay], i) => { const [bx, by] = pts[(i + 1) % pts.length], dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - ax - t * dx, y - ay - t * dy); }));
// The price bar's hexagon (pointed ends 8 px wide): a cream rim round a dark well. Sliced 9 px from each end.
const BAR_W = 22, BAR_H = 16;
const barPixel = (x, y) => { const cut = Math.abs(y - BAR_H / 2); if (x < cut || x > BAR_W - cut) return null;
  return y > 3 && y < BAR_H - 3 && x >= cut + 3 && x <= BAR_W - cut - 3 ? "#2a1b0d" : "#e8d6ad"; };
// The gold diamond on top of a card, ink rim
const diamondPixel = (x, y) => { const d = Math.abs(x - 10) + Math.abs(y - 10); return d > 10 ? null : d > 8 ? INK : "#e3a72f"; };
// The back of Suue's cards: planks in a cream rim with a gold diamond
const cardBackPixel = (x, y) => {
  const edge = Math.min(x, y, 28 - x, 40 - y), d = Math.abs(x - 14) + Math.abs(y - 20);
  if ((x < 1 || x > 27) && (y < 1 || y > 39)) return null;
  return edge < 2 ? "#d9c9a8" : edge < 3 ? "#2a1810" : d < 5 ? "#e3a72f" : d < 7 ? "#a8741d" : Math.floor(x) % 5 === 4 ? "#4a2c1c" : "#6a4128";
};
// Suue's torn-paper speech bubble with its tail at the bottom left, ink outline. Sliced 14 px at the top and sides, 22 px at the bottom.
const BUBBLE_W = 40, BUBBLE_H = 46;
const BUBBLE = [[2, 4], [14, 2], [28, 4], [38, 2], [39, 14], [38, 26], [36, 30], [24, 31], [16, 31], [5, 44], [7, 31], [3, 29], [1, 20], [2, 12]];
const bubblePixel = (x, y) => { const on = inside(BUBBLE, x, y), d = edgeDist(BUBBLE, x, y);
  return (on ? d < 2 : d < 1) ? INK : on ? (Math.floor(y) % 4 === 3 ? "#dcc794" : "#e6d3a3") : null; };
const CORNER = [[0, 0]], ROUND = [[0, 0], [1, 0], [0, 1]];
// Glows and gradients: stops are [offset, colour]
const shade2d = (g, grad, stops, w, h) => { stops.forEach(([at, c]) => grad.addColorStop(at, c)); g.fillStyle = grad; g.fillRect(0, 0, w, h); };
const doorGlow = (g) => {   // the light behind the door, arched at the top like it
  g.beginPath(); g.moveTo(0, 52); g.ellipse(21, 21, 21, 21, 0, Math.PI, 2 * Math.PI); g.lineTo(42, 52); g.clip();
  shade2d(g, g.createRadialGradient(21, 31, 0, 21, 31, 38), [[0, "#fff2b8"], [0.45, "#f0b24a"], [1, "#8a4a1a"]], 42, 52);
};
const halo = (g) => shade2d(g, g.createRadialGradient(32, 32, 0, 32, 32, 32),   // behind the item you won
  [[0, "rgba(255, 225, 130, .8)"], [0.64, "rgba(255, 180, 60, .25)"], [1, "rgba(255, 180, 60, 0)"]], 64, 64);
const flames = (g) => shade2d(g, g.createLinearGradient(0, 48, 0, 0),   // over a card as it burns
  [[0, "#ff5a1e"], [0.45, "#ffb23a"], [0.85, "rgba(255, 178, 58, 0)"]], 32, 48);
const barFill = (g) => shade2d(g, g.createLinearGradient(0, 0, 0, 10), [[0, "#d8705a"], [0.6, "#a8403a"], [1, "#7a2a2a"]], 1, 10);
// Round touch controls: a disc of one colour, with a 3 px rim
const disc = (size, rim, fill) => pixels(size, size, (x, y) => { const d = Math.hypot(x - size / 2, y - size / 2); return d > size / 2 ? null : d > size / 2 - 3 ? rim : fill(y); });
// The arrow that says there is more dialogue
const morePixel = (x, y) => (Math.abs(x - 10) <= 10 - y * 10 / 12 ? "#e3a72f" : null);
// Item rows: an outer border, a 2 px inner line, then the fill
const ring = (outer, inner, fill) => pixels(15, 15, (x, y) => { const d = Math.min(x, y, 15 - x, 15 - y); return d < 4 ? outer : d < 6 ? inner : fill; });
// Card title plate (rounded top, darker lip below) and effect labels (a coloured stripe on the left)
const titlePixel = (x, y) => (y > 7 ? "#1a100a" : y < 1 && (x < 1 || x > 8) ? null : "#2a1d17");
const chip = (stripe) => pixels(10, 9, (x, y) => ((x < 1 || x > 9) && (y < 1 || y > 8) ? null : x < 6 ? stripe : "#2a1d17"));
const UI_FRAMES = {


  panel: [9, 9, frame(9, 9, 3, INK, "#5a3a1e")],
  parchment: [9, 9, frame(9, 9, 3, INK, "#e6d3a3")],
  dialogue: [15, 15, frame(15, 15, 6, "#e3d1a3", "#2d1c12")],
  moodbox: [11, 11, frame(11, 11, 4, "#e6d3a3", null)],
  card: [9, 9, frame(9, 9, 3, "#d9c9a8", null, ROUND)],
  button: [9, 22, frame(9, 22, 3, INK, ["#c98a4a", "#a86a34"], CORNER)],
  "button-quiet": [9, 22, frame(9, 22, 3, INK, ["#efe0b8", "#d3bd8a"], CORNER)],
  pip: [8, 13, frame(8, 13, 2, INK, "#3a2412")], "pip-on": [8, 13, frame(8, 13, 2, INK, "#e3a72f")],
  gem: [13, 13, frame(13, 13, 2, INK, "#3a2412")], "gem-on": [13, 13, frame(13, 13, 2, INK, "#5fd0d0")],
  glow: [42, 52, doorGlow], halo: [64, 64, halo], flames: [32, 48, flames], "bar-fill": [1, 10, barFill], more: [20, 12, pixels(20, 12, morePixel)],
  joy: [128, 128, disc(128, "rgba(230, 211, 163, .6)", () => "rgba(230, 211, 163, .25)")],
  knob: [56, 56, disc(56, "rgba(230, 211, 163, .7)", () => "rgba(230, 211, 163, .7)")],
  act: [96, 96, disc(96, INK, (y) => mix("#c98a4a", "#a86a34", y / 96))],
  ctitle: [9, 9, pixels(9, 9, titlePixel)],
  "fx-warn": [10, 9, chip("#e8d6ad")], "fx-fail": [10, 9, chip("#c4382b")], "fx-price": [10, 9, chip("#e0a63a")], "fx-patience": [10, 9, chip("#c4382b")], "fx-trust": [10, 9, chip("#3fb8b8")],
  row: [15, 15, ring("#c9803a", "#7a4a22", "#2a1f2e")], "row-on": [15, 15, ring("#e3a72f", "#a8741d", "#3d2a3a")],
  stock: [9, 9, frame(9, 9, 3, INK, "#f3e6c6")], "stock-on": [9, 9, frame(9, 9, 3, INK, "#fff6dc")],
  "result-won": [9, 9, frame(9, 9, 3, INK, "#e3a72f")], "result-lost": [9, 9, frame(9, 9, 3, INK, "#a8322a")],
  tag: [9, 9, pixels(9, 9, (x, y) => ((x < 1 || x > 8) && (y < 1 || y > 8) ? null : "rgba(20, 14, 10, .78)"))],
  planks: [120, 1, (g) => { g.fillStyle = "#2b1a10"; g.fillRect(0, 0, 120, 1); g.fillStyle = "#22140c"; g.fillRect(118, 0, 2, 1); }],   // the page's wooden background, one column
  "card-planks": [22, 1, (g) => { g.fillStyle = "#6a4128"; g.fillRect(0, 0, 22, 1); g.fillStyle = "#5a3620"; g.fillRect(20, 0, 2, 1); }],
  bar: [BAR_W, BAR_H, pixels(BAR_W, BAR_H, barPixel)],
  diamond: [20, 20, pixels(20, 20, diamondPixel)],
  "card-back": [28, 40, pixels(28, 40, cardBackPixel)],
  bubble: [BUBBLE_W, BUBBLE_H, pixels(BUBBLE_W, BUBBLE_H, bubblePixel)],
  firefly: [3, 3, (g) => { g.fillStyle = "rgba(255, 233, 138, .18)"; g.fillRect(0, 0, 3, 3); g.fillStyle = "#ffe98a"; g.fillRect(1, 1, 1, 1); }],
};
const FIREFLY_FILE = "art/ui/firefly.png";
// One firefly at x, y, at brightness glow (0 to 1); a few dots in code stand in until the PNG loads
export function firefly(ctx, x, y, glow) {
  ctx.globalAlpha = 0.35 + 0.65 * glow;
  if (showImage(ctx, FIREFLY_FILE, x - 1, y - 1, 3, 3) === "ok") return;
  ctx.fillStyle = "#ffe98a"; ctx.fillRect(x, y, 1, 1);
  ctx.globalAlpha = 0.18 * glow; ctx.fillRect(x - 1, y - 1, 3, 3);
}

export const TILE_ORDER = ".,#BCDTHSdsFK";   // the tileset is one row of 16 x 16 tiles in this order
const TILESET_FILE = "art/world/tileset.png";

// [path, draw(canvas), width, height] for every exported file. Suue gets one image per mood.
export const artFiles = () => [
  ...ITEM_ICONS.map((rows, i) => [itemFile(ITEM_NAMES[i]), (c) => paint(c, rows), 16, 16]),
  [TUTORIAL_FILE, (c) => paint(c, TUTORIAL_ICON), 16, 16],
  ...Object.entries(CARD_ICONS).map(([card, rows]) => [cardFile(card), (c) => paint(c, rows), 16, 16]),
  ...Object.entries(MOOD_FACE).map(([mood, face]) => [`art/suue/${mood}.png`, (c) => paint(c, suue(face)), 96, 108]),
  ...Object.entries(MOOD_FACE).map(([mood, face]) => [portraitFile(mood), (c) => {   // her hair and face down to the chin, cut from the mood image
    const full = document.createElement("canvas"); paint(full, suue(face));
    c.width = c.height = 80; c.getContext("2d").drawImage(full, 8, 0, 80, 80, 0, 0, 80, 80);
  }, 80, 80]),
  ...Object.entries(PIECES).map(([name, p]) => [pieceFile(name), (c) => renderPiece(c, name), p.w * 2, p.h * 2]),
  ["art/ui/title.png", drawTitle, 59, 14], ["art/ui/ribbon.png", drawRibbon, 92, 17], ["art/ui/door.png", drawDoor, 42, 52], ["art/ui/backdrop.png", drawBackdrop, BACK_W, BACK_H],
  ...Object.entries(UI_FRAMES).map(([name, [w, h, fn]]) => [`art/ui/${name}.png`, sized(w, h, fn), w, h]),
  [TILESET_FILE, sized(16 * TILE_ORDER.length, 16, (g) => [...TILE_ORDER].forEach((ch, i) => tile(g, ch, i * 16, 0))), 16 * TILE_ORDER.length, 16],
  [FOLK_FILE("player"), sized(48, 80, folkSheet(PLAYER_COLOUR, true)), 48, 80],
  ...[...MAPS.street.folk, ...MAPS.shop.folk].map((n) => [FOLK_FILE(n.id), sized(48, 80, folkSheet(n.color, false)), 48, 80]),
];

// The shop: a warm wall with an arched alcove, shelves of wares and lanterns, Suue behind her counter.
// Everything is soft-shaded with no black outlines.
const STAGE_W = 160, STAGE_H = 90;
const PAD_X = 16, PAD_Y = 9;   // extra wall, shelf and counter around the scene so Suue looks smaller in a wider room
const mix = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const [x, y] = [p(a), p(b)];
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
const SHELF_ITEMS = { left: [[10, 3, 1, 4], [9, 2, 7, 0]], right: [[8, 11, 9, 6], [6, 10, 5, 3]] }; // [upper row ids], [lower row ids]

// The shop scene is a stack of small PNGs (art/stage/*.png): wall, alcove, shelf boards, lanterns, counter, hands and so on, with the wares
// on the shelves taken from the item PNGs. Suue's mood image sits between the shelves and the counter. Every piece is drawn at twice the
// art's resolution (like Suue), and is listed here with where it sits in the scene: x, y, w, h in scene units.
const PIECES = {
  wall: { x: -PAD_X, y: -PAD_Y, w: STAGE_W + 2 * PAD_X, h: STAGE_H + 2 * PAD_Y, draw: (ctx, R, A) => {
  for (let y = -PAD_Y; y < 72; y++) for (let x = -PAD_X; x < STAGE_W + PAD_X; x++) R(x, y, 1, 1, dither(x, y, (y + PAD_Y) / (72 + PAD_Y), ["#2b2036", "#3d2a42", "#573a40", "#6a4638"])); // dithered wall gradient
  for (let x = -12; x < STAGE_W + PAD_X; x += 8) A(0.12, () => R(x, -PAD_Y, 1, 72 + PAD_Y, "#1a1022"));   // plank seams
  for (let i = 0; i < 24; i++) A(0.05, () => R(-PAD_X, -PAD_Y, 24 + PAD_X - i, 72 + PAD_Y, "#000"));       // vignette
  for (let i = 0; i < 24; i++) A(0.05, () => R(STAGE_W - 24 + i, -PAD_Y, 24 + PAD_X - i, 72 + PAD_Y, "#000"));
  R(-PAD_X, 72, STAGE_W + 2 * PAD_X, 18 + PAD_Y, "#3a2412");
  } },
  alcove: { x: 45, y: 0, w: 70, h: 72, draw: (ctx, R, A) => {
  // alcove behind Suue: wooden arch, glowing inside
  const arch = (cx, top, hw, rise, bottom, colour) => { ctx.fillStyle = colour;
    for (let y = top; y < top + rise; y++) { const dy = (top + rise - y) / rise; const w = Math.floor(hw * Math.sqrt(1 - dy * dy)); ctx.fillRect(cx - w, y, w * 2, 1); }
    ctx.fillRect(cx - hw, top + rise, hw * 2, bottom - top - rise); };
  arch(80, 5, 35, 14, 72, "#7c5232"); arch(80, 8, 32, 13, 72, "#2a1c2c");
  for (let i = 0; i < 9; i++) A(0.07, () => { ctx.fillStyle = "#ffcf7a"; ctx.beginPath(); ctx.ellipse(80, 46, 30 - i * 3, 32 - i * 3, 0, 0, 7); ctx.fill(); });
  R(45, 24, 2, 48, "#a06c3e"); R(113, 24, 2, 48, "#5e3b22");                              // lit left post, shaded right post
  R(74, 0, 12, 8, "#c99a3c"); R(75, 1, 10, 3, "#f0c860"); R(77, 4, 6, 3, "#a8741d");       // crest above the arch
  } },
  "shelf-board": { x: 0, y: 0, w: 61, h: 5, draw: (ctx, R, A) => {   // the board runs under four items
    R(0, 0, 61, 2, "#a8743a"); R(0, 0, 61, 1, "#d49a5a"); A(0.3, () => R(0, 2, 61, 3, "#000"));
  } },
  "item-shadow": { x: 0, y: 0, w: 12, h: 2, draw: (ctx, R, A) => A(0.25, () => R(0, 0, 12, 2, "#000")) },
  lantern: { x: 0, y: 6, w: 29, h: 28, draw: (ctx, R, A) => {   // drawn with its hook at x = 14
    const x = 14;
    R(x, 12, 1, 3, "#a8743a");
    for (let i = 0; i < 6; i++) A(0.06, () => { ctx.fillStyle = "#ffd36b"; ctx.beginPath(); ctx.ellipse(x + 0.5, 20, 14 - i * 2, 14 - i * 2, 0, 0, 7); ctx.fill(); });
    R(x - 3, 15, 7, 1, "#7c5232"); R(x - 3, 16, 7, 7, "#e8a940"); R(x - 2, 17, 5, 5, "#ffe9a3"); R(x - 1, 18, 3, 3, "#fff6d0"); R(x - 3, 23, 7, 1, "#7c5232");
  } },
  counter: { x: -PAD_X, y: 72, w: STAGE_W + 2 * PAD_X, h: 18 + PAD_Y, draw: (ctx, R, A) => {
  R(-PAD_X, 72, STAGE_W + 2 * PAD_X, 3, "#a8743a"); R(-PAD_X, 72, STAGE_W + 2 * PAD_X, 1, "#d49a5a");
  for (let y = 75; y < 90 + PAD_Y; y++) R(-PAD_X, y, STAGE_W + 2 * PAD_X, 1, mix("#5a3a1e", "#3a2412", (y - 75) / (15 + PAD_Y)));
  for (let x = -12; x < STAGE_W + PAD_X; x += 20) A(0.35, () => R(x, 75, 1, 15 + PAD_Y, "#1a0f08"));
  A(0.35, () => R(-PAD_X, 75, 2, 15 + PAD_Y, "#1a0f08")); A(0.35, () => R(STAGE_W + PAD_X - 2, 75, 2, 15 + PAD_Y, "#1a0f08"));
  } },
  hand: { x: 46, y: 63, w: 25, h: 8, draw: (ctx, R) => {   // her left hand; the right one is this picture flipped
    R(46, 63, 14, 8, "#5a3a28"); R(46, 63, 14, 1, "#7d4129");                                     // sleeve
    R(60, 63, 2, 8, "#e0a63a"); R(61, 63, 1, 8, "#a8741d");                                       // bracelet
    for (let y = 64; y < 71; y++) { const w = y === 64 || y === 70 ? 7 : 9; R(62, y, w, 1, "#6b4226"); }   // hand
    R(66, 65, 1, 1, "#e0a63a"); R(69, 66, 1, 1, "#e0a63a"); R(64, 66, 1, 1, "#e0a63a");           // rings
  } },
  coins: { x: 20, y: 68, w: 12, h: 4, draw: (ctx, R) => { R(20, 69, 4, 3, "#e0a63a"); R(24, 70, 4, 2, "#e0a63a"); R(22, 68, 3, 1, "#a8741d"); R(29, 71, 3, 1, "#e0a63a"); } },
  letter: { x: 36, y: 69, w: 12, h: 3, draw: (ctx, R) => { R(36, 69, 12, 3, "#efe2c0"); R(38, 70, 8, 1, "#cdbb94"); } },
  candle: { x: 0, y: 50, w: 28, h: 24, draw: (ctx, R, A) => {   // drawn with its left edge at x = 13
    const cx = 13;
    for (let i = 0; i < 6; i++) A(0.06, () => { ctx.fillStyle = "#ffcf6a"; ctx.beginPath(); ctx.ellipse(cx + 1, 62, 14 - i * 2, 12 - i * 2, 0, 0, 7); ctx.fill(); });
    R(cx, 64, 3, 8, "#efe2c0"); R(cx + 2, 64, 1, 8, "#cdbb94"); R(cx - 1, 71, 5, 1, "#a8743a");
  } },
  // flame frames 3 to 5 units tall; drawStage flips between them so the candles flicker
  ...Object.fromEntries([3, 4, 5].map((h) => [`flame-${h}`, { x: 0, y: 0, w: 1, h, draw: (ctx, R) => { R(0, 0, 1, h, "#ffb23a"); R(0, 1, 1, h - 2, "#fff0a8"); } }])),
};
const pieceFile = (name) => `art/stage/${name}.png`;
const px = (n, pad) => 2 * (n + pad);   // scene units to canvas pixels
function renderPiece(canvas, name) {
  const p = PIECES[name];
  canvas.width = p.w * 2; canvas.height = p.h * 2;
  const ctx = canvas.getContext("2d");
  ctx.scale(2, 2); ctx.translate(-p.x, -p.y);
  p.draw(ctx, (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }, (a, fn) => { ctx.globalAlpha = a; fn(); ctx.globalAlpha = 1; });
}
// Puts a piece in the scene with its top left corner at x, y (scene units); flip mirrors it
const place = (ctx, name, x, y, again, flip) => {
  const { w, h } = PIECES[name], dx = px(x, PAD_X), dy = px(y, PAD_Y);
  ctx.save();
  if (flip) { ctx.translate(dx + w * 2, 0); ctx.scale(-1, 1); show(ctx, pieceFile(name), 0, dy, w * 2, h * 2, again); }
  else show(ctx, pieceFile(name), dx, dy, w * 2, h * 2, again);
  ctx.restore();
};
const SHELVES = [[-15, 32, SHELF_ITEMS.left[0]], [-15, 52, SHELF_ITEMS.left[1]], [114, 32, SHELF_ITEMS.right[0]], [114, 52, SHELF_ITEMS.right[1]]];

// The live shop scene. Suue and her hands bob by one scene unit.
export function drawStage(canvas, mood, heldFile, bob = 0) {
  canvas.width = (STAGE_W + 2 * PAD_X) * 2; canvas.height = (STAGE_H + 2 * PAD_Y) * 2;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const again = () => { if (canvas.latest === again) drawStage(canvas, mood, heldFile, bob); };   // a newer call wins over a late image
  canvas.latest = again;
  const put = (name, x, y, flip) => place(ctx, name, x, y, again, flip);
  put("wall", -PAD_X, -PAD_Y); put("alcove", 45, 0);
  for (const [x, y, ids] of SHELVES) {
    put("shelf-board", x, y);
    ids.forEach((id, i) => { const ix = x + 1 + i * 15; put("item-shadow", ix + 2, y - 2); show(ctx, itemFile(ITEM_NAMES[id]), px(ix, PAD_X), px(y - 16, PAD_Y), 32, 32, again); });
  }
  put("lantern", 38, 6); put("lantern", 94, 6);
  show(ctx, `art/suue/${mood}.png`, 112 + 2 * PAD_X, 36 + bob * 2 + 2 * PAD_Y, 96, 108, again);
  put("counter", -PAD_X, 72);
  put("hand", 46, 63 + bob); put("hand", 89, 63 + bob, true);
  put("coins", 20, 68); put("letter", 36, 69);
  put("candle", 121, 50); put("candle", 129, 50);
  const tick = Math.floor(performance.now() / 150);
  [135, 143].forEach((fx, i) => {   // flame heights 3-5 units, a different beat for each candle
    const h = [4, 3, 5, 4, 3, 4][(tick * (i + 1) + i * 2) % 6];
    put(`flame-${h}`, fx, 64 - h);
  });
  if (heldFile) { put("item-shadow", 114, 70); show(ctx, heldFile, px(112, PAD_X), px(56, PAD_Y), 32, 32, again); }
}

// ---------- Menu backdrop: a dithered sunset over a medieval gatehouse and half-timbered houses ----------
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
// Dither between the steps of a palette: t runs 0..1 across it
function dither(x, y, t, pal) {
  const f = Math.min(Math.max(t, 0), 0.9999) * (pal.length - 1), i = Math.floor(f);
  return (f - i) * 16 > BAYER[y & 3][x & 3] + 0.5 ? pal[i + 1] : pal[i];
}
const BACK_W = 160, BACK_H = 90;
// ---------- Main menu: a close-up of the shop front, drawn to fill the screen ----------
export function drawBackdrop(canvas) {
  canvas.width = BACK_W; canvas.height = BACK_H;
  const ctx = canvas.getContext("2d");
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const A = (a, fn) => { ctx.globalAlpha = a; fn(); ctx.globalAlpha = 1; };
  // stone wall: staggered blocks, each a slightly different blue-grey
  for (let y = 0; y < 82; y += 7) for (let x = -((y / 7) % 2) * 8; x < BACK_W; x += 16) {
    const v = hash(x + 99, y) % 5, w = 14 + (hash(y, x) % 3);
    R(x, y, 16, 7, "#2a3042"); R(x + 1, y + 1, w, 5, ["#4b5468", "#434c60", "#515b70", "#3d465a", "#485166"][v]);
    R(x + 1, y + 1, w, 1, "#6a748a"); R(x + 1, y + 5, w, 1, "#353d50");
  }
  // warm light from the lanterns on the stone
  for (const lx of [34, 126]) for (let i = 0; i < 10; i++) A(0.055, () => { ctx.fillStyle = "#ffbf5a"; ctx.beginPath(); ctx.ellipse(lx, 36, 34 - i * 3, 30 - i * 2.6, 0, 0, 7); ctx.fill(); });
  // stone arch around the door (door: x 59..101, y 28..80)
  for (let y = 22; y < 80; y++) for (let x = 50; x < 110; x++) {
    const d = Math.hypot(x - 80, y - 49), top = y <= 49, side = !top && ((x >= 55 && x < 59) || (x >= 101 && x < 105));
    if ((top && d >= 21 && d <= 26) || side) {
      const k = top ? Math.floor(Math.atan2(y - 49, x - 80) * 6) : Math.floor(y / 7), lit = (k + (x < 80 ? 1 : 0)) % 2;
      R(x, y, 1, 1, lit ? "#d9cfba" : "#bcb29c");
      if (top ? Math.abs(((Math.atan2(y - 49, x - 80) * 6) % 1)) < 0.06 : y % 7 === 0) R(x, y, 1, 1, "#8f866f");
    }
  }
  R(53, 79, 52, 2, "#9a917c");                                                              // threshold stone
  // wall lanterns on iron brackets
  for (const lx of [34, 126]) {
    R(lx - 1, 20, 2, 9, "#2a2230"); R(lx - 6, 29, 12, 2, "#2a2230");
    R(lx - 5, 31, 10, 14, "#3a2a2a"); R(lx - 4, 32, 8, 12, "#ffcf6a"); R(lx - 3, 33, 6, 10, "#ffe9a3"); R(lx - 1, 35, 2, 6, "#fff8d8"); R(lx - 6, 45, 12, 2, "#2a2230");
  }
  // shuttered windows with flower boxes, vines, moss, crates and fireflies
  const win = (x, y) => {
    R(x - 1, y - 1, 20, 28, "#cfc6b4"); R(x, y, 18, 26, "#8a6a3a");
    for (let i = 0; i < 24; i++) R(x + 1, y + 1 + i, 16, 1, i < 12 ? "#ffe9a8" : "#f4b858");
    R(x + 8, y + 1, 2, 24, "#8a6a3a"); R(x + 1, y + 12, 16, 2, "#8a6a3a");
    for (const sx of [x - 7, x + 19]) { R(sx, y - 1, 6, 28, "#3d6a6a"); for (let i = 0; i < 28; i += 4) R(sx, y - 1 + i, 6, 1, "#2f5555"); R(sx, y - 1, 1, 28, "#4f8282"); }
    R(x - 2, y + 27, 22, 3, "#cfc6b4"); R(x, y + 30, 18, 6, "#6a3e22"); R(x, y + 30, 18, 1, "#8a5a32");
    for (let i = 0; i < 9; i++) { R(x + i * 2, y + 27 + (i % 2), 2, 3, i % 3 === 0 ? "#e0503a" : i % 3 === 1 ? "#f0a0c0" : "#3f8a4a"); }
    A(0.12, () => { ctx.fillStyle = "#ffd36b"; ctx.beginPath(); ctx.ellipse(x + 9, y + 13, 20, 22, 0, 0, 7); ctx.fill(); });
  };
  win(3, 12); win(139, 12);
  for (let y = 12; y < 58; y++) { const x = 47 + Math.round(Math.sin(y * 0.4) * 2); if (y % 4 === 0) { R(x - 3, y, 3, 2, "#3f8a4a"); R(x + 1, y + 1, 3, 2, "#2f6b3c"); } R(x, y, 1, 1, "#2f6b3c"); }
  for (let i = 0; i < 90; i++) { const mx = hash(i, 1) % 160, my = 56 + hash(i, 2) % 26; if (mx < 52 || mx > 108) R(mx, my, 2, 1, i % 3 ? "#4a7a3a" : "#5e9448"); }
  for (const [cx, cy, cw] of [[130, 62, 20], [148, 70, 12]]) {
    R(cx, cy, cw, cw, "#8a5a2e"); R(cx, cy, cw, 2, "#b27a40"); R(cx, cy + cw - 2, cw, 2, "#5a3418"); R(cx, cy, 2, cw, "#5a3418"); R(cx + cw - 2, cy, 2, cw, "#5a3418");
    for (let i = 2; i < cw - 2; i++) { R(cx + i, cy + i, 1, 1, "#5a3418"); R(cx + cw - 1 - i, cy + i, 1, 1, "#5a3418"); }
  }
  ctx.fillStyle = "#c9a874"; ctx.beginPath(); ctx.ellipse(120, 77, 8, 6, 0, 0, 7); ctx.fill(); R(116, 69, 8, 3, "#a8885a"); R(117, 69, 6, 1, "#c9a874");
  for (let i = 0; i < 16; i++) A(0.8, () => R(hash(i, 5) % 160, 8 + hash(i, 6) % 60, 1, 1, "#ffe9a3"));
  A(0.28, () => { ctx.fillStyle = "#14101e"; ctx.beginPath(); ctx.ellipse(80, 40, 30, 38, 0, 0, 7); ctx.fill(); });   // shade inside the doorway
  // barrel, flowers, cobbles
  R(8, 60, 20, 22, "#7a4a26"); for (let x = 10; x < 28; x += 4) R(x, 60, 1, 22, "#5a3418"); R(8, 66, 20, 2, "#3a3440"); R(8, 74, 20, 2, "#3a3440"); R(10, 60, 16, 1, "#a8683a");
  for (let y = 82; y < BACK_H; y++) for (let x = 0; x < BACK_W; x++) {
    const row = Math.floor((y - 82) / 4), off = (row % 2) * 6, edge = y % 4 === 0 || (x + off) % 12 === 0;
    R(x, y, 1, 1, edge ? "#2a2430" : ["#6a6070", "#756b7c", "#5e5468"][hash(Math.floor((x + off) / 12), row) % 3]);
  }
  A(0.18, () => { ctx.fillStyle = "#ffbf5a"; ctx.beginPath(); ctx.ellipse(80, 84, 40, 6, 0, 0, 7); ctx.fill(); });
  for (const [px, py] of [[3, 82], [150, 81], [138, 83], [14, 83]]) {
    for (let i = 0; i < 7; i++) R(px + i * 2 - 2, py - (i % 3) * 2 - 2, 2, 4 + (i % 3) * 2, i % 2 ? "#3f8a4a" : "#2f6b3c");
    R(px + 2, py - 7, 2, 2, "#c58bd6"); R(px + 7, py - 5, 2, 2, "#fff0a8");
  }
}

// The shop door, 42 x 52: vertical planks, iron bands and a latch
export function drawDoor(canvas) {
  canvas.width = 42; canvas.height = 52;
  const ctx = canvas.getContext("2d");
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const planks = ["#a8683a", "#8e5430", "#b4743f", "#7a4626", "#9c6034", "#8a5030"];
  for (let y = 0; y < 52; y++) for (let x = 0; x < 42; x++) {
    const dy = 21 - y, inside = y >= 21 || Math.hypot(x - 20.5, dy) <= 21;
    if (!inside) continue;
    const p = Math.floor(x / 7), lx = x % 7;
    ctx.fillStyle = lx === 0 ? "#4a2a16" : lx === 1 ? "#c98a4a" : planks[p % 6];
    ctx.fillRect(x, y, 1, 1);
    if ((hash(x, y) % 17) === 0) R(x, y, 1, 1, "#5e3418");                                   // grain
  }
  R(0, 14, 42, 3, "#3a3340"); R(0, 36, 42, 3, "#3a3340"); R(0, 14, 42, 1, "#5a5260"); R(0, 36, 42, 1, "#5a5260");
  for (const x of [4, 12, 20, 28, 36]) { R(x, 15, 2, 1, "#8a8296"); R(x, 37, 2, 1, "#8a8296"); }
  R(28, 24, 9, 6, "#3a3340"); R(29, 25, 7, 1, "#6a6276"); R(31, 28, 3, 3, "#e0a63a"); R(32, 29, 1, 1, "#3a3340");   // latch with a gold ring
  R(0, 14, 14, 3, "#4a424e"); R(0, 36, 14, 3, "#4a424e"); R(13, 13, 2, 5, "#4a424e"); R(13, 35, 2, 5, "#4a424e");           // hinge straps
  R(16, 5, 10, 9, "#4a2a16"); R(17, 6, 8, 7, "#ffcf6a"); R(17, 6, 8, 1, "#e0a63a"); R(20, 6, 1, 7, "#4a2a16"); R(24, 6, 1, 7, "#4a2a16"); R(17, 9, 8, 1, "#4a2a16");   // lit peephole with bars
  R(8, 27, 6, 6, "#e0a63a"); R(9, 28, 4, 4, "#8e5430"); R(9, 28, 4, 1, "#fff0a8");                                          // gold knocker ring
  for (const [kx, ky] of [[6, 20], [30, 44], [14, 46]]) { R(kx, ky, 3, 2, "#5e3418"); }
  R(0, 51, 42, 1, "#2a1810");
}

// Custom title lettering: chunky 7 x 9 glyphs drawn here, not a font
const GLYPH = {
  A: [".#####.", "#######", "##...##", "##...##", "#######", "#######", "##...##", "##...##", "##...##"],
  B: ["######.", "##..###", "##...##", "##..###", "######.", "##..###", "##...##", "##..###", "######."],
  R: ["######.", "##..###", "##...##", "##..###", "######.", "####...", "##.###.", "##..###", "##...##"],
  G: [".#####.", "###.###", "##...##", "##.....", "##.####", "##..###", "##...##", "###.###", ".#####."],
  I: ["#######", "..###..", "..###..", "..###..", "..###..", "..###..", "..###..", "..###..", "#######"],
  N: ["##...##", "###..##", "####.##", "#######", "##.####", "##..###", "##...##", "##...##", "##...##"],
  W: ["##...##", "##...##", "##...##", "##.#.##", "##.#.##", "#######", "#######", "###.###", "##...##"],
  T: ["#######", "#######", "..###..", "..###..", "..###..", "..###..", "..###..", "..###..", "..###.."],
  H: ["##...##", "##...##", "##...##", "#######", "#######", "##...##", "##...##", "##...##", "##...##"],
  S: [".######", "###..##", "##.....", "###....", ".#####.", "....###", ".....##", "##..###", "######."],
  U: ["##...##", "##...##", "##...##", "##...##", "##...##", "##...##", "##...##", "###.###", ".#####."],
  E: ["#######", "##.....", "##.....", "#####..", "#####..", "##.....", "##.....", "##.....", "#######"],
  " ": [".....", ".....", ".....", ".....", ".....", ".....", ".....", ".....", "....."],
};
function lettering(ctx, text, x0, y0, fills, outline) {
  let x = x0;
  for (const ch of text) {
    GLYPH[ch].forEach((row, r) => [...row].forEach((v, c) => {
      if (v !== "#") return;
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [1, -1], [-1, 1], [0, 2], [1, 2]]) { ctx.fillStyle = outline; ctx.fillRect(x + c + dx, y0 + r + dy, 1, 1); }
    }));
    x += GLYPH[ch][0].length + 1;
  }
  x = x0;
  for (const ch of text) {
    GLYPH[ch].forEach((row, r) => [...row].forEach((v, c) => { if (v === "#") { ctx.fillStyle = fills[r < 3 ? 0 : r < 6 ? 1 : 2]; ctx.fillRect(x + c, y0 + r, 1, 1); } }));
    x += GLYPH[ch][0].length + 1;
  }
}
export function drawTitle(canvas) {
  canvas.width = 59; canvas.height = 14;
  lettering(canvas.getContext("2d"), "BARGAIN", 2, 2, ["#fff0a8", "#f0c04a", "#c98a2a"], "#5a2e12");
}
// "WITH SUUE" in cream on a dark red ribbon, so it reads clearly
export function drawRibbon(canvas) {
  canvas.width = 92; canvas.height = 17;
  const ctx = canvas.getContext("2d");
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  R(6, 1, 80, 15, "#8a2a2a"); R(6, 1, 80, 1, "#b84a44"); R(6, 15, 80, 1, "#5e1a1a");
  R(0, 3, 6, 12, "#6a1c1c"); R(86, 3, 6, 12, "#6a1c1c");
  for (let i = 0; i < 4; i++) { R(0, 7 + i, 2 + i, 1, "#4a1818"); R(90 - i, 7 + i, 2 + i, 1, "#4a1818"); }
  lettering(ctx, "WITH SUUE", 10, 4, ["#fff6dc", "#fff6dc", "#e8d6ad"], "#3a1010");
}


// ---------- the walking world: tiles from art/world/tileset.png, people from their sheets; placeholder blocks stand in for missing files ----------
const TILE_COLOUR = { ".": "#c9a56a", ",": "#5f8f3f", "#": "#4a2f1c", B: "#b04a4a", C: "#d9a53a", D: "#7a4a22", T: "#2f5a2a", H: "#8a3a2a", S: "#3a5a8a", d: "#5a3414", s: "#5a3414", F: "#6a4a2a", K: "#9a6a3a" };
function tile(g, ch, x, y) {
  g.fillStyle = TILE_COLOUR[ch]; g.fillRect(x, y, 16, 16);
  if (ch === "C") { g.fillStyle = "#7a5a14"; g.fillRect(x + 2, y + 6, 12, 2); }
  if (ch === "F") { g.fillStyle = "#e0b04a"; g.fillRect(x + 3, y + 3, 4, 4); g.fillStyle = "#6a9ac0"; g.fillRect(x + 9, y + 9, 4, 4); }
  if ("dsD".includes(ch)) { g.fillStyle = "#f0d070"; g.fillRect(x + 11, y + 8, 2, 2); }
}
const layers = {};
// The whole map as one picture, built once per map from the tileset (or from placeholder tiles when the tileset is not there)
function mapLayer(mapId, map, tileset) {
  const key = mapId + (tileset ? ":png" : ":blocks");
  if (layers[key]) return layers[key];
  const c = layers[key] = Object.assign(document.createElement("canvas"), { width: 320, height: 176 }), g = c.getContext("2d");
  map.rows.forEach((row, r) => [...row].forEach((ch, col) => {
    if (tileset) g.drawImage(tileset, TILE_ORDER.indexOf(ch) * 16, 0, 16, 16, col * 16, r * 16, 16, 16);
    else tile(g, ch, col * 16, r * 16);
  }));
  return c;
}
const PLAYER_COLOUR = "#e8d3a8";
const seen = {};   // id -> where it was last drawn, to tell which way it is walking
function stance(e, now) {
  const s = seen[e.id] ??= { x: e.x, y: e.y, dir: "down", until: 0 };
  const dx = e.x - s.x, dy = e.y - s.y;
  if (dx || dy) { s.dir = e.you ? e.dir : facing(dx, dy); s.until = now + 120; s.x = e.x; s.y = e.y; }
  return [s.dir, now < s.until ? 1 + (Math.floor(now / 160) % 2) : 0];   // while walking, the two step frames alternate
}
// Draws the map, the townsfolk and the player. Taller things are drawn later so they overlap correctly.
export function drawWorld(canvas, world) {
  // 4x finer than the 320 x 176 map so people can sit on quarter pixels (whole pixels made diagonal walking shake)
  if (canvas.width !== 1280) { canvas.width = 1280; canvas.height = 704; }   // resizing every frame reallocates the whole canvas
  const g = canvas.getContext("2d"), now = performance.now();
  g.imageSmoothingEnabled = false; g.setTransform(4, 0, 0, 4, 0, 0); g.clearRect(0, 0, 320, 176);
  g.drawImage(mapLayer(world.mapId, world.map, imageOf(TILESET_FILE)), 0, 0);
  const folk = [...world.npcs, { ...world.player, id: "player", color: PLAYER_COLOUR, you: true }].sort((a, b) => a.y - b.y);
  for (const e of folk) {
    const x = Math.round(e.x * 4) / 4, y = Math.round(e.y * 4) / 4, [dir, frame] = stance(e, now);
    const crop = [frame * 16 / 48, DIRS.indexOf(dir) * 20 / 80, 16 / 48, 20 / 80];
    if (showImage(g, FOLK_FILE(e.id), x - 8, y - 15, 16, 20, undefined, crop) !== "ok") block(g, x, y, e.color, e.you, dir, frame);
  }
}

const portraitFile = (mood) => `art/suue/portrait-${mood}.png`;
// A square close-up of Suue's head for the dialogue box (80 x 80)
export function portrait(canvas, mood) {
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const draw = () => { if (canvas.latest !== draw) return; ctx.clearRect(0, 0, 80, 80); show(ctx, portraitFile(mood), 0, 0, 80, 80, draw); };
  canvas.latest = draw; draw();
}
