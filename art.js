// Loads the PNGs in art/ and draws them: the shop scene, the walking world, portraits and small icons.
// To change how something looks, edit its PNG.
import { ITEM_NAMES } from "./bargain.js";
import { facing } from "./world.js";

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
export const itemFile = (name) => `art/items/${slug(name)}.png`;
export const cardFile = (card) => `art/cards/${slug(card)}.png`;
const portraitFile = (mood) => `art/suue/portrait-${mood}.png`;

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
// A plain brown box for art whose file is missing
const box = (ctx, x, y, w, h) => { ctx.fillStyle = "#7a5a3a"; ctx.fillRect(x, y, w, h); ctx.fillStyle = "#c9b48a"; ctx.fillRect(x + 1, y + 1, w - 2, h - 2); };
const show = (ctx, file, x, y, w, h, again, crop) => { if (showImage(ctx, file, x, y, w, h, again, crop) === "missing") box(ctx, x, y, w, h); };

// Fills a canvas with a PNG, at the size the page expects. Larger PNGs are scaled down.
export function showPng(canvas, file, w, h) {
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const draw = () => { ctx.clearRect(0, 0, w, h); show(ctx, file, 0, 0, w, h, draw); };
  draw();
}
// A 16 x 16 icon (item or card) as its own canvas
export function pngSprite(file) {
  const canvas = document.createElement("canvas");
  canvas.className = "px";
  canvas.setAttribute("aria-hidden", "true");
  showPng(canvas, file, 16, 16);
  return canvas;
}

// One firefly at x, y, at brightness glow (0 to 1); a few dots in code stand in until the PNG loads
export function firefly(ctx, x, y, glow) {
  ctx.globalAlpha = 0.35 + 0.65 * glow;
  if (showImage(ctx, "art/ui/firefly.png", x - 1, y - 1, 3, 3) === "ok") return;
  ctx.fillStyle = "#ffe98a"; ctx.fillRect(x, y, 1, 1);
  ctx.globalAlpha = 0.18 * glow; ctx.fillRect(x - 1, y - 1, 3, 3);
}

// A square close-up of Suue's head for the dialogue box (80 x 80)
export function portrait(canvas, mood) {
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const draw = () => { if (canvas.latest !== draw) return; ctx.clearRect(0, 0, 80, 80); show(ctx, portraitFile(mood), 0, 0, 80, 80, draw); };
  canvas.latest = draw; draw();
}

// ---------- the shop scene ----------
// A stack of small PNGs (art/stage/*.png): wall, alcove, shelf boards, lanterns, counter, hands and so on, with the wares on the
// shelves taken from the item PNGs. Suue's mood image sits between the shelves and the counter. Positions are in scene units;
// every piece is drawn at two canvas pixels per unit.
const STAGE_W = 160, STAGE_H = 90;
const PAD_X = 16, PAD_Y = 9;   // extra wall, shelf and counter around the scene so Suue looks smaller in a wider room
export const PIECES = {   // name -> [width, height] in scene units
  wall: [192, 108], alcove: [70, 72], "shelf-board": [61, 5], "item-shadow": [12, 2], lantern: [29, 28], counter: [192, 27],
  hand: [25, 8], coins: [12, 4], letter: [12, 3], candle: [28, 24], "flame-3": [1, 3], "flame-4": [1, 4], "flame-5": [1, 5],
};
const px = (n, pad) => 2 * (n + pad);   // scene units to canvas pixels
// Puts a piece in the scene with its top left corner at x, y; flip mirrors it
function place(ctx, name, x, y, again, flip) {
  const [w, h] = PIECES[name], file = `art/stage/${name}.png`, dx = px(x, PAD_X), dy = px(y, PAD_Y);
  ctx.save();
  if (flip) { ctx.translate(dx + w * 2, 0); ctx.scale(-1, 1); show(ctx, file, 0, dy, w * 2, h * 2, again); }
  else show(ctx, file, dx, dy, w * 2, h * 2, again);
  ctx.restore();
}
// [x, y, item numbers] of each shelf: left and right, upper then lower
const SHELVES = [[-15, 32, [10, 3, 1, 4]], [-15, 52, [9, 2, 7, 0]], [114, 32, [8, 11, 9, 6]], [114, 52, [6, 10, 5, 3]]];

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

// ---------- the walking world ----------
export const TILE_ORDER = ".,#BCDTHSdsFK";   // art/world/tileset.png is one row of 16 x 16 tiles in this order
// A walking sheet is 3 frames across (standing, step, step) and 4 directions down, each 16 x 20, feet at (8, 15)
const DIRS = ["down", "up", "left", "right"];
const layers = {};
// The whole map as one picture, built once per map
function mapLayer(mapId, map, tileset) {
  if (layers[mapId]) return layers[mapId];
  const c = layers[mapId] = Object.assign(document.createElement("canvas"), { width: 320, height: 176 }), g = c.getContext("2d");
  map.rows.forEach((row, r) => [...row].forEach((ch, col) => g.drawImage(tileset, TILE_ORDER.indexOf(ch) * 16, 0, 16, 16, col * 16, r * 16, 16, 16)));
  return c;
}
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
  const tileset = imageOf("art/world/tileset.png");
  if (tileset) g.drawImage(mapLayer(world.mapId, world.map, tileset), 0, 0);
  const folk = [...world.npcs, { ...world.player, id: "player", you: true }].sort((a, b) => a.y - b.y);
  for (const e of folk) {
    const x = Math.round(e.x * 4) / 4, y = Math.round(e.y * 4) / 4, [dir, frame] = stance(e, now);
    show(g, `art/world/${e.id}.png`, x - 8, y - 15, 16, 20, undefined, [frame * 16 / 48, DIRS.indexOf(dir) * 20 / 80, 16 / 48, 20 / 80]);
  }
}
