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
  x: "#c9a36a", X: "#6b4a3a", i: "#26385c", I: "#7a2f3a", P: "#8c4a4a",
};

// ---------- Suue, 32 x 34 bust (built from shapes, then a face is drawn over it) ----------
const grid = (w, h) => Array.from({ length: h }, () => Array(w).fill("."));
const put = (g, r, c, ch) => { if (g[r]?.[c] !== undefined) g[r][c] = ch; };
const fillRect = (g, r, c, h, w, ch) => { for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) put(g, y, x, ch); };
const fillEllipse = (g, cr, cc, ry, rx, ch) => {
  for (let y = Math.ceil(cr - ry); y <= Math.floor(cr + ry); y++)
    for (let x = Math.ceil(cc - rx); x <= Math.floor(cc + rx); x++)
      if (((y - cr) / ry) ** 2 + ((x - cc) / rx) ** 2 <= 1) put(g, y, x, ch);
};
const dots = (g, list, ch) => list.forEach(([r, c]) => put(g, r, c, ch));
const mirror = (list) => list.map(([r, c]) => [r, 31 - c]); // the sprite is symmetric around column 15.5

function suueBase() {
  const g = grid(32, 34);
  // brown cloak over the shoulders, cream tunic, navy sash
  fillRect(g, 27, 8, 1, 16, "j");
  fillRect(g, 28, 4, 6, 24, "j");
  fillRect(g, 28, 4, 6, 2, "J"); fillRect(g, 28, 26, 6, 2, "J");
  fillRect(g, 29, 12, 5, 8, "a");
  for (let c = 8; c < 24; c++) put(g, 33, c, c % 4 === 0 ? "I" : "i");
  // neck
  fillRect(g, 22, 13, 4, 6, "q"); fillRect(g, 22, 13, 4, 1, "Q"); fillRect(g, 22, 18, 4, 1, "Q");
  // patterned scarf around the neck and shoulders
  for (let r = 26; r < 32; r++) for (let c = 9; c < 23; c++) put(g, r, c, (r + c) % 3 === 0 ? "X" : "x");
  // long black hair behind and beside the face
  fillEllipse(g, 13, 15.5, 12, 11, "v");
  fillRect(g, 14, 4, 20, 6, "v"); fillRect(g, 14, 22, 20, 6, "v");
  dots(g, [[3, 12], [3, 13], [4, 10], [8, 21], [20, 5], [24, 26], [30, 6]], "V");
  // face and centre-parted bangs
  fillEllipse(g, 15, 15.5, 9, 6.5, "q");
  fillRect(g, 5, 9, 7, 14, "v");
  for (let r = 8; r < 12; r++) { put(g, r, 15, "q"); put(g, r, 16, "q"); }
  dots(g, [[18, 15], [18, 16]], "Q");
  // gold hoop earrings and necklace with a pendant
  const hoop = [[16, 8], [17, 7], [18, 7], [19, 8]];
  dots(g, hoop, "y"); dots(g, mirror(hoop), "y");
  for (let c = 13; c < 19; c++) put(g, 25, c, c % 2 ? "y" : "Y");
  dots(g, [[27, 15], [27, 16]], "y"); dots(g, [[28, 15], [28, 16]], "Y");
  return g;
}

// [row, col, colour] pixels drawn over the face
const eyes = (open) => {
  const left = [[14, 10], [14, 11], [14, 12], [15, 10], [15, 12]];
  const white = open ? left : [];
  return [...white.map(([r, c]) => [r, c, "n"]), ...(open ? [[15, 11, "e"]] : [])];
};
const both = (list) => [...list, ...list.map(([r, c, ch]) => [r, 31 - c, ch])];
const FACES = {
  neutral: [...both(eyes(true)), [20, 14, "P"], [20, 15, "P"], [20, 16, "P"], [20, 17, "P"]],
  happy: [...both([[14, 11, "e"], [15, 10, "e"], [15, 12, "e"]]),
    [19, 13, "P"], [19, 18, "P"], [20, 14, "P"], [20, 15, "n"], [20, 16, "n"], [20, 17, "P"]],
  annoyed: [...both([[15, 10, "n"], [15, 11, "e"], [15, 12, "n"], [12, 10, "v"], [12, 11, "v"], [13, 12, "v"], [13, 13, "v"]]),
    [20, 14, "P"], [20, 15, "P"], [20, 16, "P"], [20, 17, "P"], [21, 13, "P"], [21, 18, "P"]],
  smirk: [...eyes(true).map(([r, c, ch]) => [r, c, ch]), [15, 19, "n"], [15, 20, "e"], [15, 21, "n"], [14, 19, "n"], [14, 20, "n"], [14, 21, "n"],
    [12, 10, "v"], [12, 11, "v"], [12, 12, "v"], [11, 19, "v"], [11, 20, "v"],
    [20, 14, "P"], [20, 15, "P"], [20, 16, "P"], [19, 17, "P"], [19, 18, "P"]],
  sad: [...both(eyes(true)), [13, 10, "v"], [13, 11, "v"], [12, 12, "v"], [12, 13, "v"],
    [13, 21, "v"], [13, 20, "v"], [12, 19, "v"], [12, 18, "v"],
    [20, 14, "P"], [20, 15, "P"], [20, 16, "P"], [20, 17, "P"], [21, 13, "P"], [21, 18, "P"], [17, 11, "t"], [18, 11, "t"]],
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

// The shop: Suue stands in an arched alcove behind her counter, with shelves of wares and lanterns.
export const STAGE_W = 112, STAGE_H = 63;
export function drawStage(canvas, face, itemRows) {
  canvas.width = STAGE_W; canvas.height = STAGE_H;
  const ctx = canvas.getContext("2d");
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

  R(0, 0, STAGE_W, STAGE_H, "#4a3040");                                  // back wall
  for (let x = 4; x < STAGE_W; x += 8) R(x, 0, 1, STAGE_H, "#40283a");  // plank seams
  R(0, 0, STAGE_W, 4, "#2b1a10"); R(0, 4, STAGE_W, 1, "#1c110a");       // ceiling beam
  arch(ctx, 56, 4, 30, 10, 47, "#7a5636");                                // alcove frame
  arch(ctx, 56, 6, 27, 9, 47, "#2a1a24");                                 // alcove inside
  R(51, 2, 11, 10, "#a8741d"); R(52, 3, 9, 8, "#e0b04a"); R(55, 5, 3, 3, "#a8741d"); // shield over the arch

  // shelves on both sides
  for (const y of [25, 40]) { R(0, y, 26, 2, "#7a5636"); R(86, y, 26, 2, "#7a5636"); }
  const left = [[3, 9], [1, 4]], right = [[7, 6], [11, 10]], leftLow = [[8, 5], [0, 4]], rightLow = [[2, 4], [10, 11]];
  [[left, 2, 15], [leftLow, 2, 30], [right, 88, 15], [rightLow, 88, 30]].forEach(([ids, x0, y0]) =>
    ids.forEach(([id], i) => blit(ctx, ITEM_ICONS[id], x0 + i * 12, y0)));
  // shelf in the alcove, beside Suue
  R(29, 30, 54, 2, "#7a5636"); R(32, 24, 5, 6, "#3b78d0"); R(33, 22, 3, 2, "#9a6a35"); R(76, 24, 5, 6, "#c0392b"); R(77, 22, 3, 2, "#9a6a35");

  // lanterns on ropes, with a soft glow
  for (const x of [20, 92]) {
    R(x, 5, 1, 2, "#9a6a35");
    ctx.globalAlpha = 0.14; R(x - 8, 5, 17, 14, "#ffd36b"); R(x - 5, 6, 11, 10, "#ffd36b"); ctx.globalAlpha = 1;
    R(x - 3, 7, 7, 1, "#1c110a"); R(x - 3, 8, 7, 5, "#e0a63a"); R(x - 2, 9, 5, 3, "#ffe9a3"); R(x - 3, 13, 7, 1, "#1c110a");
  }

  blit(ctx, suue(face), 40, 12);                                          // Suue, behind the counter

  // counter, hands with rings and bracelets, coins, the item being haggled over
  R(8, 46, 96, 3, "#8a5a2b"); R(8, 46, 96, 1, "#b07a3e");
  R(8, 49, 96, 14, "#5a3a1e");
  for (let x = 20; x < 104; x += 14) R(x, 49, 1, 14, "#3a2412");
  R(8, 49, 2, 14, "#3a2412"); R(102, 49, 2, 14, "#3a2412"); R(8, 49, 96, 1, "#3a2412");
  R(42, 44, 7, 3, "#6b4226"); R(46, 43, 1, 1, "#e0a63a"); R(40, 44, 2, 3, "#e0a63a"); R(48, 44, 1, 1, "#e0a63a");
  R(63, 44, 7, 3, "#6b4226"); R(65, 43, 1, 1, "#e0a63a"); R(70, 44, 2, 3, "#e0a63a"); R(63, 44, 1, 1, "#e0a63a");
  R(14, 44, 3, 2, "#e0a63a"); R(17, 45, 3, 1, "#e0a63a"); R(15, 43, 2, 1, "#a8741d"); R(20, 45, 2, 1, "#e0a63a");
  R(26, 44, 10, 2, "#efe2c0"); R(28, 45, 6, 1, "#cdbb94");
  if (itemRows) blit(ctx, itemRows, 84, 36);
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
