// The walking world: a house and a street, one screen each. No DOM, so node can test it.
// Positions are pixels on a 320x176 screen of 16 px tiles. An entity's x,y is the middle of its small foot box.
export const TILE = 16, COLS = 20, ROWS = 11, W = COLS * TILE, H = ROWS * TILE;
export const SPEED = 60, NPC_SPEED = 28, REACH = 22; // pixels per second; how close you must stand to use something
const BOX_W = 10, BOX_H = 8;

// # wall  . floor or path  , grass  B bed  C chest  D indoor exit  T tree  H house  S shop  d house door  s shop door  F shelf  K counter
export const SOLID = new Set("#BCDTHSdsFK");
export const MAPS = {
  house: {
    rows: [
      "####################",
      "#..................#",
      "#.BB.........C.....#",
      "#.BB...............#",
      "#..................#",
      "#..................#",
      "#..................#",
      "#..................#",
      "#..................#",
      "#..................#",
      "#########D##########",
    ],
    spawns: { start: [9, 7], door: [9, 7] },
    use: { C: ["chest", "Open the chest"], D: ["leave", "Go outside"] },
  },
  street: {
    rows: [
      "TTTTTTTTTTTTTTTTTTTT",
      "T,,,,,,,,,,,,,,,,,,T",
      "T,,HHHHH,,,,SSSSSS,T",
      "T,,HHHHH,,,,SSSSSS,T",
      "T,,HHdHH,,,,SSsSSS,T",
      "T,.................T",
      "T,.................T",
      "T,.................T",
      "T,,,,,,,,,,,,,,,,,,T",
      "T,,,,,,,,,,,,,,,,,,T",
      "TTTTTTTTTTTTTTTTTTTT",
    ],
    spawns: { home: [5, 6], shop: [14, 6] },
    use: { d: ["home", "Go home"], s: ["suue", "Enter Suue's shop"] },
  },
  shop: {
    rows: [
      "####################",
      "#..................#",
      "#.FF............FF.#",
      "#.FF..KKKKKKKK..FF.#",
      "#.FF............FF.#",
      "#..................#",
      "#..................#",
      "#..................#",
      "#..................#",
      "#..................#",
      "#########D##########",
    ],
    spawns: { door: [9, 8], counter: [9, 4] },
    use: { D: ["outshop", "Go outside"] },
  },
};

// The townsfolk. zone = [first col, first row, last col, last row] they wander in. chat = what they say to each other.
// Old Marta's lines are the answers to the mood clues, so they must match the mood rules in bargain.js.
export const FOLK = [
  { id: "marta", name: "Old Marta", color: "#9a6ab0", zone: [2, 5, 9, 9], at: [3, 8],
    chat: ["Lovely day.", "My knees say rain.", "Ah, you again!"],
    lines: [
      "Every card has a tone: friendly, pressure or business. Each mood likes one. Watch which.",
      "A cheerful Suue likes friendly talk and hates being pushed. A flirtatious rose only works then.",
      "A lonely or proud Suue wants friendly words. Haggle like a merchant and she turns cold.",
      "A greedy Suue listens to business. Sweet words cost her money, she says.",
      "When she is grumpy, keep to business. Do not push her.",
      "A suspicious Suue respects pressure. Never bluff her. She sees right through you.",
      "When Suue is generous, push her. Nothing offends her then. Strike while she is kind.",
    ] },
  { id: "pip", name: "Pip", color: "#e0b04a", zone: [3, 5, 18, 9], at: [10, 8],
    chat: ["Tag, you're it!", "Race you!", "Guess what I saw?"],
    lines: [
      "Suue counts her coins twice every morning. I saw her!",
      "She keeps a dragon fang behind the counter. She says it is a legend. I think it is a carrot.",
      "Once I haggled for a button and she gave me the whole jar. Do not tell her.",
    ] },
  { id: "hobb", name: "Guard Hobb", color: "#6a7a8a", zone: [10, 5, 18, 7], at: [16, 6],
    chat: ["All quiet.", "Hmph.", "Move along, move along."],
    lines: [
      "All quiet on the street. Mostly.",
      "Haggling is a duel of wits, they say. I say it is a duel of patience.",
      "Mind the well. There is no well. Mind it anyway.",
    ] },
  { id: "tessa", name: "Tessa the Traveller", color: "#4a9a7a", zone: [6, 5, 18, 9], at: [8, 7],
    chat: ["The road was long.", "Any news?", "Fine boots, those."],
    lines: [
      "I come from the southern road. Naya the alchemist brews potions there you would not believe.",
      "They say Daapt the swordsmith can hear a blade's whole story in its ring.",
      "Thanu the bowyer's arrows never miss. Or so Thanu says.",
    ] },
];

// Suue stands behind her counter. She does not wander, and you can talk to her from a bit further away (the counter is in the way).
const SUUE = { id: "suue", name: "Suue", color: "#8a5a2a", at: [9, 2], stay: true, reach: 34, chat: [], lines: [] };
MAPS.street.folk = FOLK;
MAPS.shop.folk = [SUUE];

export const tileAt = (map, c, r) => (c < 0 || r < 0 || c >= COLS || r >= ROWS ? "#" : map.rows[r][c]);
export const tileCentre = ([c, r]) => [c * TILE + TILE / 2, r * TILE + TILE / 2];

// Is the foot box centred on x,y inside a wall (or off the map)?
export function blocked(map, x, y) {
  for (const px of [x - BOX_W / 2, x + BOX_W / 2 - 0.01]) {
    for (const py of [y - BOX_H / 2, y + BOX_H / 2 - 0.01]) {
      if (SOLID.has(tileAt(map, Math.floor(px / TILE), Math.floor(py / TILE)))) return true;
    }
  }
  return false;
}

// Would stepping e to x,y push its foot box into another person's? Only a step toward them counts, so two people who already overlap can still walk apart.
const bumps = (e, x, y, others) => others.some((o) => o !== e && Math.abs(x - o.x) < BOX_W && Math.abs(y - o.y) < BOX_H
  && Math.abs(x - o.x) / BOX_W + Math.abs(y - o.y) / BOX_H < Math.abs(e.x - o.x) / BOX_W + Math.abs(e.y - o.y) / BOX_H);

// Walk toward direction dx,dy for dt seconds (any length, same speed in every direction). One axis at a time, so you slide along walls and people.
// others = the other people on the map. Returns whether it moved at all.
export function move(map, e, dx, dy, dt, speed = SPEED, others = []) {
  const len = Math.hypot(dx, dy);
  if (!len) return false;
  const vx = (dx / len) * speed * dt, vy = (dy / len) * speed * dt;
  let moved = false;
  if (!blocked(map, e.x + vx, e.y) && !bumps(e, e.x + vx, e.y, others)) { e.x += vx; moved = true; }
  if (!blocked(map, e.x, e.y + vy) && !bumps(e, e.x, e.y + vy, others)) { e.y += vy; moved = true; }
  return moved;
}

const pick = (rng, list) => list[Math.floor(rng() * list.length)];

export function enter(world, mapId, spawn, rng = Math.random) {
  const map = MAPS[mapId];
  world.mapId = mapId; world.map = map;
  [world.player.x, world.player.y] = tileCentre(map.spawns[spawn]);
  world.things = [];
  map.rows.forEach((row, r) => [...row].forEach((ch, c) => {
    if (map.use[ch]) world.things.push({ kind: "tile", id: map.use[ch][0], prompt: map.use[ch][1], x: c * TILE + TILE / 2, y: r * TILE + TILE / 2 });
  }));
  world.npcs = (map.folk ?? []).map((f) => {
    const [x, y] = tileCentre(f.at);
    return { ...f, x, y, mode: "idle", timer: 1 + rng() * 3, cool: 5 + rng() * 5, hold: false, say: "", next: 0, tx: x, ty: y };
  });
  return world;
}
export const createWorld = (mapId = "house", spawn = "start", rng) => enter({ player: { x: 0, y: 0, dir: "down" } }, mapId, spawn, rng);

// What the player could use right now: the nearest door, chest or townsperson within REACH, or null
export function nearest(world) {
  const { x, y } = world.player;
  let best = null, bestD = Infinity;
  for (const t of [...world.things, ...world.npcs.map((n) => ({ kind: "npc", id: n.id, prompt: `Talk to ${n.name}`, x: n.x, y: n.y, reach: n.reach }))]) {
    const d = Math.hypot(t.x - x, t.y - y);
    if (d <= (t.reach ?? REACH) && d < bestD) { best = t; bestD = d; }
  }
  return best;
}
// The next thing a townsperson has to say (they take turns through their lines)
export const talk = (npc) => npc.lines[npc.next++ % npc.lines.length];

function stepNpc(world, n, dt, rng) {
  n.timer -= dt; n.cool = Math.max(0, n.cool - dt);
  if (n.hold || n.stay) return;
  if (n.mode === "walk") {
    if (Math.hypot(n.tx - n.x, n.ty - n.y) < 2 || !move(world.map, n, n.tx - n.x, n.ty - n.y, dt, NPC_SPEED, [world.player, ...world.npcs])) { n.mode = "idle"; n.timer = 1 + rng() * 3; }
  } else if (n.mode === "chat") {
    const elapsed = n.chatLen - n.timer;
    n.say = elapsed >= n.speak[0] && elapsed < n.speak[1] ? n.line : "";
    if (n.timer <= 0) { n.mode = "idle"; n.say = ""; n.cool = 12 + rng() * 8; n.timer = 1; }
  } else if (n.timer <= 0) {
    const [c0, r0, c1, r1] = n.zone;
    let target = tileCentre([c0 + Math.floor(rng() * (c1 - c0 + 1)), r0 + Math.floor(rng() * (r1 - r0 + 1))]);
    const other = pick(rng, world.npcs.filter((o) => o !== n));
    if (other && rng() < 0.4) target = [other.x + (rng() < 0.5 ? -18 : 18), other.y]; // sometimes go and meet someone
    if (!blocked(world.map, target[0], target[1])) { [n.tx, n.ty] = target; n.mode = "walk"; }
    else n.timer = 1;
  }
}

// The way a walker faces: diagonals count as left or right, so only the side sprites are used for them
export const facing = (dx, dy) => Math.abs(dx) * 2 >= Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");

// One frame. input = { dx, dy } direction the player is pushing (any length); frozen = the player is busy (dialogue, menu)
export function step(world, input, dt, rng = Math.random, frozen = false) {
  dt = Math.min(dt, 0.05);
  const p = world.player;
  if (!frozen && (input.dx || input.dy)) {
    move(world.map, p, input.dx, input.dy, dt, SPEED, world.npcs);
    p.dir = facing(input.dx, input.dy);
  }
  for (const n of world.npcs) stepNpc(world, n, dt, rng);
  // two idle townsfolk who end up close together stop and talk, taking turns
  for (const a of world.npcs) for (const b of world.npcs) {
    if (a === b || a.mode !== "idle" || b.mode !== "idle" || a.hold || b.hold || a.stay || b.stay || a.cool > 0 || b.cool > 0 || Math.hypot(a.x - b.x, a.y - b.y) > 30) continue;
    for (const [n, speak] of [[a, [0, 2.5]], [b, [2.5, 5]]]) Object.assign(n, { mode: "chat", chatLen: 5, timer: 5, speak, line: pick(rng, n.chat) });
  }
}
