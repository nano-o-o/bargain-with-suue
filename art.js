// Pixel art drawn from text maps, so the game needs no image files.
// Each character is one pixel; "." is transparent. Colours come from PALETTE.
export const PALETTE = {
  o: "#1c110a", n: "#efe2c0", y: "#e0a63a", Y: "#a8741d",
  r: "#c0392b", R: "#7e2318", g: "#5aa03c", G: "#2f6b2a",
  b: "#3b78d0", B: "#23478a", u: "#b5651d", U: "#7a4210",
  s: "#cfd6dc", S: "#8a95a0", w: "#9a6a35", W: "#5e3a1a",
  k: "#cf7d4c", K: "#8c4a28", f: "#a39a90", F: "#6e655d",
  m: "#8a3f86", M: "#55234f", p: "#f2a6b8", c: "#e88a7a",
  h: "#5a2e1e", H: "#7d4129", e: "#2b1d0e", a: "#efe2c0", A: "#cdbb94",
  O: "#f08a24", D: "#b4540f", t: "#7fd3e8", z: "#f0c8a0", Z: "#d9a679",
};

// --- Suue, 20 x 24. Face rows 6-11 are plain skin; expressions are drawn over them.
const SUUE = [
  "......oooooooo......",
  "....ooHHhhhhHHoo....",
  "...oHhhhhhhhhhhHo...",
  "..ohhhhhhhhhhhhhho..",
  "..ohhhhhhhhhhhhhho..",
  "..ohhzzzzzzzzzzhho..",
  "..ohzzzzzzzzzzzzho..",
  "..ohzzzzzzzzzzzzho..",
  "..ohzzzzzzzzzzzzho..",
  "..ohzzzzzzzzzzzzho..",
  "..ohzzzzzzzzzzzzho..",
  "..ohzzzzzzzzzzzzho..",
  "...ohzzzzzzzzzzho...",
  "....ohzzzzzzzzho....",
  ".....oozzzzzzoo.....",
  "...oggggGzzGggggo...",
  "..ogggggaaaagggggo..",
  "..ogggggaaaagggggo..",
  "..ogggAaaaaaaAgggo..",
  "..ogggAaaaaaaAgggo..",
  "..ogggAaaaaaaAgggo..",
  "..ogggAaaaaaaAgggo..",
  "..ogggAaaaaaaAgggo..",
  "..ogggAaaaaaaAgggo..",
];

// [row, col, colour] pixels drawn over the face
const rect = (r, c, h, w, ch) => Array.from({ length: h * w }, (_, i) => [r + Math.floor(i / w), c + (i % w), ch]);
const EYES = [...rect(8, 6, 2, 2, "e"), ...rect(8, 12, 2, 2, "e")];
const SHUT = [...rect(9, 6, 1, 2, "e"), ...rect(9, 12, 1, 2, "e")];
const FACES = {
  neutral: [...EYES, ...rect(11, 9, 1, 2, "m")],
  happy: [...SHUT, [10, 8, "m"], [10, 11, "m"], ...rect(11, 9, 1, 2, "m"),
    [10, 5, "c"], [10, 6, "c"], [10, 13, "c"], [10, 14, "c"]],
  annoyed: [...SHUT, ...rect(7, 6, 1, 2, "o"), ...rect(7, 12, 1, 2, "o"),
    ...rect(10, 9, 1, 2, "m"), [11, 8, "m"], [11, 11, "m"]],
  smirk: [...SHUT, ...rect(7, 6, 1, 2, "o"), ...rect(6, 12, 1, 2, "o"),
    ...rect(11, 9, 1, 2, "m"), [10, 11, "m"]],
  sad: [...EYES, [7, 7, "o"], [7, 12, "o"], ...rect(11, 9, 1, 2, "m"), [10, 6, "t"], [11, 6, "t"]],
};
export const MOOD_FACE = {
  calm: "neutral", cheerful: "happy", generous: "happy", greedy: "smirk",
  suspicious: "smirk", proud: "smirk", grumpy: "annoyed", lonely: "sad",
};

export function suue(face) {
  const rows = SUUE.map((r) => r.split(""));
  for (const [r, c, ch] of FACES[face]) rows[r][c] = ch;
  return rows.map((r) => r.join(""));
}

// --- Item icons, 10 x 10. Order matches the NFT item number in BargainItems.sol.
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

// --- Card icons, 10 x 10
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

// Draw a map onto a canvas, one canvas pixel per map character. CSS scales it up.
export function paint(canvas, rows) {
  canvas.width = rows[0].length;
  canvas.height = rows.length;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === ".") return;
    ctx.fillStyle = PALETTE[ch];
    ctx.fillRect(x, y, 1, 1);
  }));
}

export function sprite(rows, className = "") {
  const canvas = document.createElement("canvas");
  canvas.className = "px " + className;
  canvas.setAttribute("aria-hidden", "true");
  paint(canvas, rows);
  return canvas;
}
