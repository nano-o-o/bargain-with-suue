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

// ---------- Item icons, 10 x 10. Order matches the NFT item number in BargainItems.sol. ----------
const POTION = [
  "....WW....", "....nn....", "....nn....", "...oggo...", "..ogggGo..",
  ".oggggGGo.", ".ogggggGo.", ".oggggGGo.", "..oGGGGo..", "...oooo...",
];
const DYE = [
  "..........", "..........", ".oooooooo.", "oBbbbbbbBo", "oBbbbbbbBo",
  "oKkkkkkkKo", "oKkkkkkkKo", ".oKkkkkKo.", "..oKKKKo..", "...oooo...",
];
const recolor = (map, from) => map.map((row) => [...row].map((ch) => from[ch] ?? ch).join(""));

export const ITEM_ICONS = [
  // 0 Rusty sword
  ["....uU....", "....uU....", "....uU....", "....uU....", "....uU....",
   "....uU....", "..yyYYyy..", "....wW....", "....wW....", "....oo...."],
  // 1 Antidote
  POTION,
  // 2 Herb bundle
  [".g..gg..g.", ".gg.gG.gg.", "..gGgGgG..", "..gGgGgg..", "...gGgg...",
   "....gg....", "....rr....", "....rR....", "....ww....", "....WW...."],
  // 3 Clay pot
  ["..oooooo..", ".oKkkkkKo.", "..oKkkKo..", ".oKkkkkKo.", "oKkkkkkkKo",
   "oKyyyyyyKo", "oKkkkkkkKo", ".oKkkkkKo.", "..oKKKKo..", "...oooo..."],
  // 4 Iron dagger
  ["..........", "....sS....", "....sS....", "....sS....", "....sS....",
   "...yyyy...", "....wW....", "....wW....", "....YY....", ".........."],
  // 5 Wolf hide
  ["..........", ".fF.ffF.f.", ".ffffffff.", "fffFfffFff", "ffffffffff",
   "fFffFffffF", "ffffffffff", ".ffffFffF.", "..ff..ff..", "..F....F.."],
  // 6 Blue dye
  DYE,
  // 7 Preserved plums
  ["..WWWW....", "..oooooo..", ".onnnnnno.", ".omMmmMmo.", ".ommmmmmo.",
   ".oMmmMmmo.", ".ommmmMmo.", ".ommMmmmo.", ".onnnnnno.", "..oooooo.."],
  // 8 Steel helmet
  ["...oooo...", "..osssso..", ".osssssSo.", ".ossooSSo.", ".osssssSo.",
   ".ossssSSo.", ".oSssssSo.", ".oSS..SSo.", "..oo..oo..", ".........."],
  // 9 Painted vase
  ["...oooo...", "...onno...", "...onno...", "..onnnno..", ".onbnnbno.",
   ".obnbbnbo.", ".onbnnbno.", "..onbbno..", "...onno...", "...oooo..."],
  // 10 Crimson dye
  recolor(DYE, { b: "r", B: "R" }),
  // 11 Fire resistant potion
  recolor(POTION, { g: "O", G: "D" }),
];
// The tutorial's practice item (not an NFT)
export const TUTORIAL_ICON = recolor(POTION, { g: "r", G: "R" });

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

// Deterministic pseudo-random numbers so the wallpaper looks the same every time
function rng(seed) { return () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296; }

// A little tilted TV outline with a static-filled screen and antennae
function tv(ctx, x, y, w, h, shear, colour, rand) {
  const R = (a, b, cw, ch, c) => { ctx.fillStyle = c; ctx.fillRect(a, b, cw, ch); };
  for (let i = 0; i < h; i++) {
    const ox = x + Math.round(shear * i);
    if (i === 0 || i === h - 1) R(ox, y + i, w, 1, colour);
    else { R(ox, y + i, 1, 1, colour); R(ox + w - 1, y + i, 1, 1, colour); }
    if (i > 1 && i < h - 2 && (i === 2 || i === h - 3)) R(ox + 2, y + i, w - 4, 1, colour);
    else if (i > 2 && i < h - 3) {
      R(ox + 2, y + i, 1, 1, colour); R(ox + w - 3, y + i, 1, 1, colour);
      R(ox + 3, y + i, w - 6, 1, "#090b1c");
      for (let k = 0; k < 2; k++) R(ox + 3 + Math.floor(rand() * (w - 6)), y + i, 1, 1, "#3b3a40");
    }
  }
  R(x + Math.round(shear * 0) + Math.floor(w / 2) - 3, y - 3, 1, 3, colour); R(x + Math.floor(w / 2) + 3, y - 4, 1, 4, colour);
  R(x + Math.floor(w / 2) - 3, y - 4, 1, 1, colour); R(x + Math.floor(w / 2) + 3, y - 5, 1, 1, colour);
}

// The shop: dark wallpaper of floating TVs, a slanted-stripe floor, Suue behind her counter.
export const STAGE_W = 160, STAGE_H = 90;
export function drawStage(canvas, face, itemRows) {
  canvas.width = STAGE_W; canvas.height = STAGE_H;
  const ctx = canvas.getContext("2d");
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const rand = rng(7);

  R(0, 0, STAGE_W, STAGE_H, "#060818");                                   // wallpaper
  const blues = ["#1d3a78", "#26488f", "#17306a", "#2f58a8"];
  const tvs = [[4, 6, 26, 20, 3], [36, 14, 16, 13, -2], [58, 3, 22, 18, -3], [92, 10, 28, 22, 4], [128, 4, 24, 20, -3],
    [10, 34, 18, 15, -2], [140, 32, 17, 14, 2], [112, 38, 15, 12, 3], [26, 50, 14, 10, 2]];
  tvs.forEach(([x, y, w, h, s], i) => tv(ctx, x, y, w, h, s * 0.07, blues[i % blues.length], rand));

  // floor: slanted blue stripes that start at the horizon and fade the wall into the floor
  const FY = 56;
  for (let y = FY; y < STAGE_H; y++) for (let x = 0; x < STAGE_W; x += 1) {
    const band = Math.floor((x + y * 2.2) / 7), row = Math.floor(y / 3);
    const h = ((band * 2654435761 + row * 40503) >>> 0) % 5;
    ctx.fillStyle = ["#24276a", "#303690", "#1a1c52", "#2a2f7c", "#14163f"][h];
    ctx.fillRect(x, y, 1, 1);
  }
  R(0, FY - 1, STAGE_W, 1, "#0d0f2e");
  ctx.globalAlpha = 0.35; R(0, FY - 14, STAGE_W, 14, "#060818"); ctx.globalAlpha = 1;   // dim the wall at the bottom

  blit(ctx, suue(face), 56, 18);                                          // Suue, behind the counter

  // counter, her hands (rings, gold bracelets) resting on it, coins, the item being haggled over
  R(14, 72, 132, 3, "#a8743a"); R(14, 72, 132, 1, "#c99556");
  R(14, 75, 132, 15, "#4a2e17");
  for (let x = 28; x < 146; x += 20) R(x, 75, 1, 15, "#2e1a0c");
  R(14, 75, 132, 1, "#2e1a0c"); R(14, 75, 2, 15, "#2e1a0c"); R(144, 75, 2, 15, "#2e1a0c");
  for (const mirrored of [false, true]) {
    const X = (x, w = 1) => (mirrored ? STAGE_W - x - w : x);
    R(X(46, 14), 63, 14, 8, "#5a3a28"); R(X(46, 14), 63, 14, 1, "#7d4129");             // sleeve
    R(X(60, 2), 63, 2, 8, "#e0a63a"); R(X(61, 1), 63, 1, 8, "#a8741d");                // bracelet
    for (let y = 64; y < 71; y++) { const w = y === 64 || y === 70 ? 7 : 9; R(X(62, w), y, w, 1, "#6b4226"); }  // hand
    R(X(66, 1), 65, 1, 1, "#e0a63a"); R(X(69, 1), 66, 1, 1, "#e0a63a"); R(X(64, 1), 66, 1, 1, "#e0a63a"); // rings
  }
  R(20, 69, 4, 3, "#e0a63a"); R(24, 70, 4, 2, "#e0a63a"); R(22, 68, 3, 1, "#a8741d"); R(29, 71, 3, 1, "#e0a63a");
  R(36, 69, 12, 3, "#efe2c0"); R(38, 70, 8, 1, "#cdbb94");
  if (itemRows) blit(ctx, itemRows, 112, 62);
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
