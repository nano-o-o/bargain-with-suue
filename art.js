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
  x: "#c9a36a", X: "#6b4a3a", i: "#26385c", I: "#7a2f3a", P: "#8c4a4a", L: "#a85a5a", l: "#8a5a38",
};

// ---------- Suue, 48 x 54 bust (built from shapes, then a face is drawn over it) ----------
const grid = (w, h) => Array.from({ length: h }, () => Array(w).fill("."));
const put = (g, r, c, ch) => { if (g[r]?.[c] !== undefined) g[r][c] = ch; };
const fillRect = (g, r, c, h, w, ch) => { for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) put(g, y, x, ch); };
const inEllipse = (r, c, cr, cc, ry, rx) => ((r - cr) / ry) ** 2 + ((c - cc) / rx) ** 2 <= 1;
const fillEllipse = (g, cr, cc, ry, rx, ch) => {
  for (let y = Math.ceil(cr - ry); y <= Math.floor(cr + ry); y++)
    for (let x = Math.ceil(cc - rx); x <= Math.floor(cc + rx); x++)
      if (inEllipse(y, x, cr, cc, ry, rx)) put(g, y, x, ch);
};
const SW = 48, SH = 54, mir = (c) => SW - 1 - c; // the sprite is symmetric around column 23.5
const sym = (g, r, c, ch) => { put(g, r, c, ch); put(g, r, mir(c), ch); };

function suueBase() {
  const g = grid(SW, SH);
  // brown cloak over the shoulders, darker at the edge, with folds
  fillEllipse(g, 62, 23.5, 24, 23, "J"); fillEllipse(g, 62, 23.5, 23, 21.5, "j");
  for (const c of [8, 11, 14]) for (let r = 46; r < 54; r++) sym(g, r, c, "J");
  for (const c of [9, 12]) for (let r = 44; r < 52; r++) sym(g, r, c, "H");
  // long black hair falling past the shoulders
  fillEllipse(g, 20, 23.5, 19, 18, "v");
  fillRect(g, 22, 4, 28, 8, "v"); fillRect(g, 22, 36, 28, 8, "v");
  for (const [r, c] of [[6, 16], [5, 20], [7, 29], [12, 9], [18, 6], [26, 7], [34, 6], [42, 8], [30, 10], [38, 11], [48, 7]]) sym(g, r, c, "V");
  for (const [r, c] of [[24, 5], [32, 8], [40, 5], [46, 10]]) sym(g, r, c, "V");
  // patterned scarf, then the neck and the cream tunic's V-neck
  for (let r = 36; r < 49; r++) for (let c = 8; c < 40; c++)
    if (inEllipse(r, c, 43, 23.5, 6.5, 15.5)) put(g, r, c, (r * 2 + c) % 7 === 0 ? "y" : (r + c) % 3 === 0 ? "X" : "x");
  for (let r = 47; r < SH; r++) { const hw = 3 + (r - 47) * 1.2; for (let c = Math.ceil(23.5 - hw); c <= Math.floor(23.5 + hw); c++) put(g, r, c, c < 22 ? "A" : "a"); }
  fillRect(g, 33, 20, 7, 8, "q"); fillRect(g, 33, 20, 7, 1, "Q"); fillRect(g, 33, 27, 7, 1, "Q"); fillRect(g, 36, 21, 1, 6, "Q");
  // face with soft shading
  fillEllipse(g, 24, 23.5, 12, 9.5, "q");
  for (let r = 12; r <= 36; r++) for (let c = 14; c <= 33; c++) if (g[r][c] === "q" && (c >= 31 || r >= 34)) g[r][c] = "Q";
  for (const [r, c] of [[24, 17], [25, 17], [24, 18], [25, 29], [24, 29], [14, 21], [14, 22]]) put(g, r, c, "l");
  // centre-parted bangs sweeping down and out
  for (let r = 8; r <= 19; r++) for (let c = 12; c <= 35; c++)
    if (g[r][c] !== "." && r <= 14 + Math.abs(c - 23.5) * 0.4 && !(r >= 10 && (c === 23 || c === 24))) g[r][c] = (r + c) % 5 === 0 ? "V" : "v";
  for (let r = 8; r < 14; r++) { put(g, r, 23, "q"); put(g, r, 24, "q"); }
  // gold hoop earrings, a necklace with a ruby pendant
  const hoop = [[26, 12], [27, 11], [28, 11], [29, 11], [30, 12], [29, 13], [28, 13], [27, 13]];
  hoop.forEach(([r, c], i) => sym(g, r, c, i % 2 ? "Y" : "y"));
  [[35, 20], [35, 27], [36, 21], [36, 26], [37, 22], [37, 25], [37, 23], [37, 24]].forEach(([r, c]) => put(g, r, c, "y"));
  put(g, 38, 23, "r"); put(g, 38, 24, "r"); put(g, 39, 23, "R"); put(g, 39, 24, "R");
  return g;
}

// Face parts drawn over the base: [row, col, colour]. Left side is given; the right is mirrored.
const both = (list) => [...list, ...list.map(([r, c, ch]) => [r, mir(c), ch])];
const BROW = (rows) => rows.map(([r, c]) => [r, c, "v"]);
const EYE_OPEN = [[20, 15, "v"], [20, 16, "v"], [20, 17, "v"], [20, 18, "v"], [20, 19, "v"],
  [21, 16, "a"], [21, 17, "e"], [21, 18, "e"], [21, 19, "a"], [22, 16, "Q"], [22, 17, "Q"], [22, 18, "Q"]];
const NOSE = [[25, 23, "l"], [25, 24, "l"], [26, 22, "Q"], [26, 25, "Q"]];
const lips = (r, c0, c1, ch = "L") => Array.from({ length: c1 - c0 + 1 }, (_, i) => [r, c0 + i, ch]);
const FACES = {
  neutral: [...both(EYE_OPEN), ...both(BROW([[18, 14], [18, 15], [18, 16], [18, 17], [18, 18], [18, 19]])), ...NOSE,
    ...lips(31, 21, 26), ...lips(32, 22, 25, "P")],
  happy: [...both([[21, 15, "v"], [20, 16, "v"], [20, 17, "v"], [20, 18, "v"], [21, 19, "v"]]),
    ...both(BROW([[17, 14], [17, 15], [17, 16], [17, 17], [17, 18], [17, 19]])), ...NOSE,
    [30, 19, "L"], [30, 28, "L"], ...lips(31, 20, 27), ...lips(32, 21, 26, "n"), ...lips(33, 22, 25, "P")],
  annoyed: [...both([[21, 15, "v"], [21, 16, "v"], [21, 17, "v"], [21, 18, "v"], [21, 19, "v"],
      [22, 16, "a"], [22, 17, "e"], [22, 18, "e"], [22, 19, "a"]]),
    ...both(BROW([[17, 14], [17, 15], [18, 16], [18, 17], [19, 18], [19, 19]])), ...NOSE,
    ...lips(32, 21, 26), [33, 20, "L"], [33, 27, "L"]],
  smirk: [...EYE_OPEN.map(([r, c, ch]) => [r, c, ch === "a" && c === 16 ? "a" : ch]),
    ...EYE_OPEN.map(([r, c, ch]) => [r, mir(c), ch]), [21, 17, "a"], [21, 18, "e"], [21, 19, "e"], [21, 30, "e"], [21, 29, "e"], [21, 28, "a"],
    ...BROW([[18, 14], [18, 15], [18, 16], [18, 17], [18, 18], [18, 19]]),
    ...BROW([[16, 28], [16, 29], [16, 30], [17, 31], [17, 32], [17, 33]]), ...NOSE,
    ...lips(31, 21, 25), [30, 26, "L"], [30, 27, "L"], [29, 28, "L"], ...lips(32, 22, 24, "P")],
  sad: [...both(EYE_OPEN), ...both(BROW([[19, 14], [19, 15], [18, 16], [18, 17], [17, 18], [17, 19]])), ...NOSE,
    [23, 16, "t"], [24, 16, "t"], [25, 16, "t"], ...lips(32, 22, 25), [33, 21, "L"], [33, 26, "L"]],
};
export const MOOD_FACE = {
  calm: "neutral", cheerful: "happy", generous: "happy", greedy: "smirk",
  suspicious: "smirk", proud: "smirk", grumpy: "annoyed", lonely: "sad",
};

export function suue(face) {
  const g = suueBase();
  for (const [r, c, ch] of FACES[face]) put(g, r, c, ch);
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

// ---------- Card icons, 10 x 10 ----------
export const CARD_ICONS = {
  "small talk": [
    "..........", ".oooooooo.", ".onnnnnno.", ".onSnSnSo.", ".onnnnnno.",
    ".oooonooo.", "...onno...", "...ono....", "...oo.....", "..........",
  ],
  plead: [
    "..........", ".rr....rr.", "rprr..rrrr", "rrrrrrrrrr", "rrrrrrrrrr",
    ".rrrrrrrr.", "..rrrrrr..", "...rrrr...", "....rr....", "..........",
  ],
  aggressive: [
    "......yy..", ".....yy...", "....yy....", "...yyyyy..", ".....yy...",
    "....yy....", "...yy.....", "..yy......", ".yy.......", "..........",
  ],
  bluff: [
    "..........", ".oooooooo.", ".ornnnnro.", ".onnnnnno.", ".onnrrnno.",
    ".onnrrnno.", ".onnnnnno.", ".ornnnnro.", ".oooooooo.", "..........",
  ],
  flirtatious: [
    "..........", "...rrrr...", "..rrRRrr..", "..rRrrRr..", "..rrRRrr..",
    "...rrrr...", "....g.....", "...gg.g...", "....gGg...", "....G.....",
  ],
  counteroffer: [
    "..........", "...oooo...", "..oyyyyo..", "..oyYYyo..", "..oooooo..",
    "..oyyyyo..", "..oyYYyo..", "..oooooo..", "..........", "..........",
  ],
  "walk away": [
    "..........", "..wW......", "..wW......", "..wW......", "..wWW.....",
    "..wwWWW...", "..wwwWWWW.", ".WWWWWWWW.", ".oooooooo.", "..........",
  ],
};

// ---------- Drawing ----------
// Draw a map onto a canvas, one canvas pixel per map character. CSS scales it up.
export function paint(canvas, rows) {
  canvas.width = rows[0].length;
  canvas.height = rows.length;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  blit(ctx, rows, 0, 0);
}

function blit(ctx, rows, x0, y0) {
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
const mix = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const [x, y] = [p(a), p(b)];
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
const SHELF_ITEMS = { left: [[3, 1, 4], [2, 7, 0]], right: [[8, 11, 9], [6, 10, 5]] }; // [upper row ids], [lower row ids]

export function drawStage(canvas, face, itemRows, bob = 0) {
  canvas.width = STAGE_W; canvas.height = STAGE_H;
  const ctx = canvas.getContext("2d");
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const A = (a, fn) => { ctx.globalAlpha = a; fn(); ctx.globalAlpha = 1; };

  for (let y = 0; y < 72; y++) for (let x = 0; x < STAGE_W; x++) R(x, y, 1, 1, dither(x, y, y / 72, ["#2b2036", "#3d2a42", "#573a40", "#6a4638"])); // dithered wall gradient
  for (let x = 4; x < STAGE_W; x += 8) A(0.12, () => R(x, 0, 1, 72, "#1a1022"));            // plank seams
  for (let i = 0; i < 24; i++) A(0.05, () => R(0, 0, 24 - i, 72, "#000"));                    // vignette
  for (let i = 0; i < 24; i++) A(0.05, () => R(STAGE_W - 24 + i, 0, 24 - i, 72, "#000"));
  R(0, 72, STAGE_W, 18, "#3a2412");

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
    R(x, y, 46, 2, "#a8743a"); R(x, y, 46, 1, "#d49a5a"); A(0.3, () => R(x, y + 2, 46, 3, "#000"));
    ids.forEach((id, i) => { const ix = x + 1 + i * 15; A(0.25, () => R(ix + 2, y - 2, 12, 2, "#000")); blit(ctx, ITEM_ICONS[id], ix, y - 16); });
  };
  shelf(0, 32, SHELF_ITEMS.left[0]); shelf(0, 52, SHELF_ITEMS.left[1]);
  shelf(114, 32, SHELF_ITEMS.right[0]); shelf(114, 52, SHELF_ITEMS.right[1]);

  // lanterns with a soft glow
  for (const x of [52, 108]) {
    R(x, 12, 1, 3, "#a8743a");
    for (let i = 0; i < 6; i++) A(0.06, () => { ctx.fillStyle = "#ffd36b"; ctx.beginPath(); ctx.ellipse(x + 0.5, 20, 14 - i * 2, 14 - i * 2, 0, 0, 7); ctx.fill(); });
    R(x - 3, 15, 7, 1, "#7c5232"); R(x - 3, 16, 7, 7, "#e8a940"); R(x - 2, 17, 5, 5, "#ffe9a3"); R(x - 1, 18, 3, 3, "#fff6d0"); R(x - 3, 23, 7, 1, "#7c5232");
  }

  blit(ctx, suue(face), 56, 18 + bob);                                                       // Suue, behind the counter

  // counter, her hands (rings, gold bracelets) resting on it, coins, the item being haggled over
  R(14, 72, 132, 3, "#a8743a"); R(14, 72, 132, 1, "#d49a5a");
  for (let y = 75; y < 90; y++) R(14, y, 132, 1, mix("#5a3a1e", "#3a2412", (y - 75) / 15));
  for (let x = 28; x < 146; x += 20) A(0.35, () => R(x, 75, 1, 15, "#1a0f08"));
  A(0.35, () => R(14, 75, 2, 15, "#1a0f08")); A(0.35, () => R(144, 75, 2, 15, "#1a0f08"));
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
  if (itemRows) { A(0.3, () => R(114, 70, 12, 2, "#000")); blit(ctx, itemRows, 112, 56); }
}

// ---------- Menu backdrop: a dithered sunset over a medieval gatehouse and half-timbered houses ----------
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
// Dither between the steps of a palette: t runs 0..1 across it
export function dither(x, y, t, pal) {
  const f = Math.min(Math.max(t, 0), 0.9999) * (pal.length - 1), i = Math.floor(f);
  return (f - i) * 16 > BAYER[y & 3][x & 3] + 0.5 ? pal[i + 1] : pal[i];
}
export const BACK_W = 160, BACK_H = 90;
export function drawBackdrop(canvas) {
  canvas.width = BACK_W; canvas.height = BACK_H;
  const ctx = canvas.getContext("2d");
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const sky = ["#3d2a6a", "#7a3f86", "#c25a82", "#ee8a62", "#f6c070"];
  for (let y = 0; y < 70; y++) for (let x = 0; x < BACK_W; x++) R(x, y, 1, 1, dither(x, y, y / 70, sky));
  // clouds: lit on top, shaded underneath
  for (const [cx, cy, rx, ry] of [[24, 16, 22, 3], [120, 12, 28, 3], [80, 30, 30, 2.5], [140, 36, 18, 2], [14, 40, 16, 2]]) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (inEllipse(y, x, cy, cx, ry, rx)) R(x, y, 1, 1, dither(x, y, (y - cy + ry) / (2 * ry), ["#ffd29a", "#f0a07a", "#b4587e"]));
  }
  // a far castle skyline, in one hazy purple
  const haze = "#7a4a8e";
  for (const [x, w, h] of [[2, 14, 30], [20, 10, 38], [34, 12, 28], [118, 12, 36], [134, 10, 26], [146, 14, 40]]) {
    R(x, 70 - h, w, h, haze);
    for (let c = x; c < x + w; c += 4) R(c, 70 - h - 2, 2, 2, haze);
  }
  // gatehouse behind the door: stone with crenellations and slit windows
  const stone = "#7e6a8c", mortar = "#5e4a70";
  R(46, 14, 68, 64, stone);
  for (let y = 16; y < 78; y += 4) { R(46, y, 68, 1, mortar); for (let x = 46 + ((y / 4) % 2) * 4; x < 114; x += 8) R(x, y, 1, 4, mortar); }
  for (let x = 46; x < 114; x += 8) { R(x, 10, 5, 4, stone); R(x, 10, 5, 1, "#a08ab0"); }
  R(46, 14, 2, 64, "#a08ab0"); R(112, 14, 2, 64, "#4e3a60");
  for (const x of [56, 76, 96]) { R(x, 20, 3, 6, "#2a1a3a"); R(x + 1, 21, 1, 4, "#ffd07a"); }
  // half-timbered houses on both sides, lit windows
  const house = (x, y, w, h, flip) => {
    R(x, y, w, h, "#c9a074"); R(x, y, w, 2, "#8a6a4a");
    for (let i = 0; i <= w; i += 8) R(x + i - (i === w ? 1 : 0), y, 1, h, "#5a3a2a");       // timber posts
    R(x, y + Math.floor(h / 2), w, 1, "#5a3a2a");
    for (let i = 3; i < w - 3; i += 8) { R(x + i, y + 4, 4, 5, "#2a1a2a"); R(x + i + 1, y + 5, 2, 3, "#ffd07a"); R(x + i, y + Math.floor(h / 2) + 4, 4, 5, "#2a1a2a"); R(x + i + 1, y + Math.floor(h / 2) + 5, 2, 3, "#f0a050"); }
    for (let r = 0; r < 12; r++) { const inset = Math.floor((11 - r) * (w / 2 + 3) / 12); R(x - 3 + inset, y - 12 + r, w + 6 - inset * 2, 1, r % 4 === 0 ? "#8a4458" : "#6e3448"); }
    R(x + (flip ? 3 : w - 8), y - 16, 4, 6, "#6a4a5a");                                        // chimney
  };
  house(0, 40, 30, 36, false); house(130, 36, 30, 40, true); house(30, 52, 18, 24, false); house(112, 54, 18, 22, true);
  // cobbled street fading into the dusk
  for (let y = 76; y < BACK_H; y++) for (let x = 0; x < BACK_W; x++)
    R(x, y, 1, 1, ((x + (y >> 2) * 3) % 8 === 0 || y % 4 === 0) ? "#3a2c48" : dither(x, y, (y - 76) / 14, ["#6a5470", "#4a3a5a", "#2e2240"]));
}

// The main menu door: arched plank door with a ring handle, on a stone step.
export function drawDoor(canvas) {
  canvas.width = 48; canvas.height = 62;
  const ctx = canvas.getContext("2d");
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  arch(ctx, 24, 2, 22, 16, 58, "#3a2412");     // frame
  arch(ctx, 24, 5, 19, 14, 58, "#8a5a2b");     // planks
  for (const x of [11, 19, 28, 36]) R(x, 12, 1, 46, "#5e3a1a");
  R(6, 24, 36, 2, "#3a2412"); R(6, 44, 36, 2, "#3a2412");  // iron-look braces
  R(31, 34, 4, 4, "#e0a63a"); R(32, 35, 2, 2, "#3a2412"); R(30, 33, 1, 6, "#a8741d");  // ring handle
  R(2, 58, 44, 4, "#6e655d"); R(2, 58, 44, 1, "#a39a90");  // stone step
}
