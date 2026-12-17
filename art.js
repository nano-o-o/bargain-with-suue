// Pixel art drawn from text maps and shapes, so the game needs no image files.
// Each character is one pixel; "." is transparent. Colours come from PALETTE.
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

export function sprite(rows, className = "") {
  const canvas = document.createElement("canvas");
  canvas.className = "px " + className;
  canvas.setAttribute("aria-hidden", "true");
  paint(canvas, rows);
  return canvas;
}

// Arch-topped block centred on cx: used for the shop alcove and the door
function arch(ctx, cx, top, halfW, rise, bottom, colour) {
  ctx.fillStyle = colour;
  for (let y = top; y < top + rise; y++) {
    const dy = (top + rise - y) / rise;
    const hw = Math.floor(halfW * Math.sqrt(1 - dy * dy));
    ctx.fillRect(cx - hw, y, hw * 2, 1);
  }
  ctx.fillRect(cx - halfW, top + rise, halfW * 2, bottom - (top + rise));
}

// The shop: a warm wall with an arched alcove, shelves of wares and lanterns, Suue behind her counter.
// Everything is soft-shaded with no black outlines.
export const STAGE_W = 160, STAGE_H = 90;
const PAD_X = 16, PAD_Y = 9;   // extra wall, shelf and counter around the scene so Suue looks smaller in a wider room
const mix = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const [x, y] = [p(a), p(b)];
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
const SHELF_ITEMS = { left: [[10, 3, 1, 4], [9, 2, 7, 0]], right: [[8, 11, 9, 6], [6, 10, 5, 3]] }; // [upper row ids], [lower row ids]

export function drawStage(canvas, face, itemRows, bob = 0) {
  canvas.width = (STAGE_W + 2 * PAD_X) * 2; canvas.height = (STAGE_H + 2 * PAD_Y) * 2;   // twice the resolution so Suue can be finely drawn
  const ctx = canvas.getContext("2d");
  ctx.scale(2, 2); ctx.translate(PAD_X, PAD_Y);
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const A = (a, fn) => { ctx.globalAlpha = a; fn(); ctx.globalAlpha = 1; };

  for (let y = -PAD_Y; y < 72; y++) for (let x = -PAD_X; x < STAGE_W + PAD_X; x++) R(x, y, 1, 1, dither(x, y, (y + PAD_Y) / (72 + PAD_Y), ["#2b2036", "#3d2a42", "#573a40", "#6a4638"])); // dithered wall gradient
  for (let x = -12; x < STAGE_W + PAD_X; x += 8) A(0.12, () => R(x, -PAD_Y, 1, 72 + PAD_Y, "#1a1022"));   // plank seams
  for (let i = 0; i < 24; i++) A(0.05, () => R(-PAD_X, -PAD_Y, 24 + PAD_X - i, 72 + PAD_Y, "#000"));       // vignette
  for (let i = 0; i < 24; i++) A(0.05, () => R(STAGE_W - 24 + i, -PAD_Y, 24 + PAD_X - i, 72 + PAD_Y, "#000"));
  R(-PAD_X, 72, STAGE_W + 2 * PAD_X, 18 + PAD_Y, "#3a2412");

  // alcove behind Suue: wooden arch, glowing inside
  const arch = (cx, top, hw, rise, bottom, colour) => { ctx.fillStyle = colour;
    for (let y = top; y < top + rise; y++) { const dy = (top + rise - y) / rise; const w = Math.floor(hw * Math.sqrt(1 - dy * dy)); ctx.fillRect(cx - w, y, w * 2, 1); }
    ctx.fillRect(cx - hw, top + rise, hw * 2, bottom - top - rise); };
  arch(80, 5, 35, 14, 72, "#7c5232"); arch(80, 8, 32, 13, 72, "#2a1c2c");
  for (let i = 0; i < 9; i++) A(0.07, () => { ctx.fillStyle = "#ffcf7a"; ctx.beginPath(); ctx.ellipse(80, 46, 30 - i * 3, 32 - i * 3, 0, 0, 7); ctx.fill(); });
  R(45, 24, 2, 48, "#a06c3e"); R(113, 24, 2, 48, "#5e3b22");                              // lit left post, shaded right post
  R(74, 0, 12, 8, "#c99a3c"); R(75, 1, 10, 3, "#f0c860"); R(77, 4, 6, 3, "#a8741d");       // crest above the arch

  // shelves with wares, each with a soft shadow beneath
  const shelf = (x, y, ids) => {
    const w = ids.length * 15 + 1;   // the board runs under every item on it
    R(x, y, w, 2, "#a8743a"); R(x, y, w, 1, "#d49a5a"); A(0.3, () => R(x, y + 2, w, 3, "#000"));
    ids.forEach((id, i) => { const ix = x + 1 + i * 15; A(0.25, () => R(ix + 2, y - 2, 12, 2, "#000")); blit(ctx, ITEM_ICONS[id], ix, y - 16, true); });
  };
  shelf(-15, 32, SHELF_ITEMS.left[0]); shelf(-15, 52, SHELF_ITEMS.left[1]);
  shelf(114, 32, SHELF_ITEMS.right[0]); shelf(114, 52, SHELF_ITEMS.right[1]);

  // lanterns with a soft glow
  for (const x of [52, 108]) {
    R(x, 12, 1, 3, "#a8743a");
    for (let i = 0; i < 6; i++) A(0.06, () => { ctx.fillStyle = "#ffd36b"; ctx.beginPath(); ctx.ellipse(x + 0.5, 20, 14 - i * 2, 14 - i * 2, 0, 0, 7); ctx.fill(); });
    R(x - 3, 15, 7, 1, "#7c5232"); R(x - 3, 16, 7, 7, "#e8a940"); R(x - 2, 17, 5, 5, "#ffe9a3"); R(x - 1, 18, 3, 3, "#fff6d0"); R(x - 3, 23, 7, 1, "#7c5232");
  }

  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); blit(ctx, suue(face), 112 + 2 * PAD_X, 36 + bob * 2 + 2 * PAD_Y); ctx.restore();   // Suue, behind the counter, at full detail

  // counter, her hands (rings, gold bracelets) resting on it, coins, the item being haggled over
  R(-PAD_X, 72, STAGE_W + 2 * PAD_X, 3, "#a8743a"); R(-PAD_X, 72, STAGE_W + 2 * PAD_X, 1, "#d49a5a");
  for (let y = 75; y < 90 + PAD_Y; y++) R(-PAD_X, y, STAGE_W + 2 * PAD_X, 1, mix("#5a3a1e", "#3a2412", (y - 75) / (15 + PAD_Y)));
  for (let x = -12; x < STAGE_W + PAD_X; x += 20) A(0.35, () => R(x, 75, 1, 15 + PAD_Y, "#1a0f08"));
  A(0.35, () => R(-PAD_X, 75, 2, 15 + PAD_Y, "#1a0f08")); A(0.35, () => R(STAGE_W + PAD_X - 2, 75, 2, 15 + PAD_Y, "#1a0f08"));
  for (const mirrored of [false, true]) {
    const X = (x, w = 1) => (mirrored ? STAGE_W - x - w : x);
    R(X(46, 14), 63 + bob, 14, 8, "#5a3a28"); R(X(46, 14), 63 + bob, 14, 1, "#7d4129");          // sleeve
    R(X(60, 2), 63 + bob, 2, 8, "#e0a63a"); R(X(61, 1), 63 + bob, 1, 8, "#a8741d");             // bracelet
    for (let y = 64; y < 71; y++) { const w = y === 64 || y === 70 ? 7 : 9; R(X(62, w), y + bob, w, 1, "#6b4226"); }  // hand
    R(X(66, 1), 65 + bob, 1, 1, "#e0a63a"); R(X(69, 1), 66 + bob, 1, 1, "#e0a63a"); R(X(64, 1), 66 + bob, 1, 1, "#e0a63a"); // rings
  }
  R(20, 69, 4, 3, "#e0a63a"); R(24, 70, 4, 2, "#e0a63a"); R(22, 68, 3, 1, "#a8741d"); R(29, 71, 3, 1, "#e0a63a");
  R(36, 69, 12, 3, "#efe2c0"); R(38, 70, 8, 1, "#cdbb94");
  for (const cx of [134, 142]) {                                                              // candles with a flickering flame
    const f = bob && cx === 142 ? 1 : 0;
    for (let i = 0; i < 6; i++) A(0.06, () => { ctx.fillStyle = "#ffcf6a"; ctx.beginPath(); ctx.ellipse(cx + 1, 62, 14 - i * 2, 12 - i * 2, 0, 0, 7); ctx.fill(); });
    R(cx, 64, 3, 8, "#efe2c0"); R(cx + 2, 64, 1, 8, "#cdbb94"); R(cx - 1, 71, 5, 1, "#a8743a");
    R(cx + 1, 60 + f, 1, 4 - f, "#ffb23a"); R(cx + 1, 61 + f, 1, 2, "#fff0a8");
  }
  if (itemRows) { A(0.3, () => R(114, 70, 12, 2, "#000")); blit(ctx, itemRows, 112, 56, true); }
}

// ---------- Menu backdrop: a dithered sunset over a medieval gatehouse and half-timbered houses ----------
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
// Dither between the steps of a palette: t runs 0..1 across it
export function dither(x, y, t, pal) {
  const f = Math.min(Math.max(t, 0), 0.9999) * (pal.length - 1), i = Math.floor(f);
  return (f - i) * 16 > BAYER[y & 3][x & 3] + 0.5 ? pal[i + 1] : pal[i];
}
export const BACK_W = 160, BACK_H = 90;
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


// ---------- the walking world: placeholder blocks until the PNG tileset exists ----------
const TILE_COLOUR = { ".": "#c9a56a", ",": "#5f8f3f", "#": "#4a2f1c", B: "#b04a4a", C: "#d9a53a", D: "#7a4a22", T: "#2f5a2a", H: "#8a3a2a", S: "#3a5a8a", d: "#5a3414", s: "#5a3414", F: "#6a4a2a", K: "#9a6a3a" };
const layers = {};
function mapLayer(mapId, map) {
  if (layers[mapId]) return layers[mapId];
  const c = layers[mapId] = Object.assign(document.createElement("canvas"), { width: 320, height: 176 }), g = c.getContext("2d");
  map.rows.forEach((row, r) => [...row].forEach((ch, col) => {
    g.fillStyle = TILE_COLOUR[ch]; g.fillRect(col * 16, r * 16, 16, 16);
    if (ch === "C") { g.fillStyle = "#7a5a14"; g.fillRect(col * 16 + 2, r * 16 + 6, 12, 2); }
    if (ch === "F") { g.fillStyle = "#e0b04a"; g.fillRect(col * 16 + 3, r * 16 + 3, 4, 4); g.fillStyle = "#6a9ac0"; g.fillRect(col * 16 + 9, r * 16 + 9, 4, 4); }
    if ("dsD".includes(ch)) { g.fillStyle = "#f0d070"; g.fillRect(col * 16 + 11, r * 16 + 8, 2, 2); }
  }));
  return c;
}
// Draws the map, the townsfolk and the player (placeholder boxes). Taller things are drawn later so they overlap correctly.
export function drawWorld(canvas, world) {
  canvas.width = 320; canvas.height = 176;
  const g = canvas.getContext("2d");
  g.drawImage(mapLayer(world.mapId, world.map), 0, 0);
  const folk = [...world.npcs.map((n) => ({ ...n, body: n.color })), { ...world.player, body: "#e8d3a8", you: true }].sort((a, b) => a.y - b.y);
  for (const e of folk) {
    const x = Math.round(e.x), y = Math.round(e.y);
    g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x - 5, y + 1, 10, 3);
    g.fillStyle = e.body; g.fillRect(x - 6, y - 12, 12, 15);
    g.fillStyle = e.you ? "#3a6aa8" : "#2a1b0d"; g.fillRect(x - 6, y - 12, 12, 4);
  }
}

// A square close-up of Suue's head for the dialogue box, cut from her full picture
export function portrait(canvas, face) {
  const full = document.createElement("canvas");
  paint(full, suue(face));
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(full, 8, 0, 80, 80, 0, 0, 80, 80); // her hair and face, down to the chin
}
