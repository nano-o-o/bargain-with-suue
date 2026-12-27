// run: node bargain.test.mjs
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { newGame, play, endDraw, choose, buyDraw, canBuyDraw, waitTurn, endPeek, SUUE_DECK, canPlay, cardEffect, isAction, gold, stirHints, ITEM_NAMES, DIFFICULTY, ACTION_CARDS, UTILITY_CARDS, CARD_HELP, SUUE_CARDS, PERKS, perkText, TONE, TASTE, DISLIKE_COST, winPrize, sellValue, newSave, addItem, toggleEquip, sellItem, cleanSave, discover, saveCode, readCode, dailyStock, equippedItems, STOCK_SIZE, ITEMS, MOODS, MOOD_HINT, knowsTaste, tasteOf, LIKED, DISLIKED } from "./bargain.js";
import { MAPS, COLS, ROWS, TILE, SPEED, FOLK, blocked, move, createWorld, enter, nearest, talk, step, tileCentre, facing } from "./world.js";
import { delayAfter, LETTER_MS, paginate } from "./typing.js";
import { itemFile, cardFile, PIECES, TILE_ORDER } from "./art.js";

const seeded = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const worn = (name, q = 50) => [{ id: ITEM_NAMES.indexOf(name), q }];
const match = (seed, items = [], diff = "normal") => newGame("Test", 100, diff, seeded(seed), items);

// the deck: 28 cards, max 4 copies, every card has help text
const counts = { ...ACTION_CARDS, ...UTILITY_CARDS };
assert.equal(Object.values(counts).reduce((a, b) => a + b), 28);
assert.ok(Object.values(counts).every((n) => n <= 4));
for (const name of [...Object.keys(counts), "awkward silence"]) assert.ok(CARD_HELP[name], name);
assert.equal(Object.keys(SUUE_CARDS).length, 5);
// a fresh match: 3 action and 2 utility cards plus the turn's 2 draws, percent patience, whole gold target
const g = newGame("Steel sword", 700, "hard", seeded(5));
assert.deepEqual([g.hand.length, g.deck.length, g.patience, g.price, g.item.target, g.phase], [7, 21, 100, 100, Math.round(700 * (100 - DIFFICULTY.hard.need) / 100), "draw"]);
assert.ok(g.hand.filter((c) => isAction(c.name)).length >= 3);
assert.equal(gold(g), 700);

// random play must always finish, never break the limits, and never lose or copy a card; both outcomes happen
const outcomes = new Set();
for (let n = 0; n < 2000; n++) {
  const rng = seeded(n + 1), s = newGame("Test", 100, ["easy", "normal", "hard"][n % 3], rng, n % 2 ? worn(ITEM_NAMES[n % 12], 1 + n % 100) : []);
  for (let step = 0; s.status === "playing"; step++) {
    assert.ok(step < 500, `stuck in ${s.phase}, game ${n}`);
    assert.ok(s.hand.length <= 7 && s.trust >= 0 && s.trust <= 100 && s.patience <= s.max && Number.isInteger(s.price));
    const ids = [...s.hand, ...s.deck, ...s.used, ...(s.trap ? [s.trap] : []), ...(s.phase === "keep" ? s.seen : [])].map((c) => c.id);
    assert.equal(new Set(ids).size, ids.length, "a card is in two places");
    const any = (list) => list[Math.floor(rng() * list.length)];
    assert.ok(s.suueHand.length === 3 && s.suueHand.every((c) => c in SUUE_DECK) && (!s.coming || s.phase === "hehe" || s.suueHand.includes(s.coming)), "Suue's hand");
    if (s.phase === "keep") choose(s, any(s.seen).id);
    else if (s.phase === "peek") endPeek(s);
    else if (s.phase === "hehe") choose(s, any(s.hand).id);
    else {
      const ok = s.hand.filter((c) => canPlay(s, c));
      if (s.phase === "action" && rng() < 0.1) waitTurn(s);
      else if (canBuyDraw(s) && rng() < 0.2) buyDraw(s);
      else if (s.phase === "draw" && (!ok.length || rng() < 0.4)) endDraw(s);
      else { assert.ok(ok.length, "action phase with nothing to play"); play(s, any(ok).id); }
    }
  }
  outcomes.add(s.status);
}
assert.deepEqual([...outcomes].sort(), ["lost", "won"]);

// The contract lists the same 12 items in the same order as the game (the NFT item number)
const sol = readFileSync(new URL("./BargainItems.sol", import.meta.url), "utf8");
const inContract = [...sol.matchAll(/names\.push\("([^"]+)"\)/g)].map((m) => m[1]);
assert.equal(ITEM_NAMES.length, 12);
assert.deepEqual(inContract, ITEM_NAMES);

// Every PNG the game asks for exists
const file = (name) => new URL(name, import.meta.url);
const folk = ["player", ...[...MAPS.street.folk, ...MAPS.shop.folk].map((n) => n.id)];
const wanted = [
  ...ITEM_NAMES.map(itemFile),
  ...[...Object.keys(counts), "awkward silence"].map(cardFile),
  ...MOODS.flatMap((m) => [`art/suue/${m}.png`, `art/suue/portrait-${m}.png`]),
  ...Object.keys(PIECES).map((n) => `art/stage/${n}.png`),
  ...folk.map((id) => `art/world/${id}.png`),
  "art/world/tileset.png", "art/ui/firefly.png",
  ...["index.html", "style.css", "ui.js"].flatMap((f) => readFileSync(file(f), "utf8").match(/art\/ui\/[\w-]+\.png/g) ?? []),
];
for (const name of wanted) assert.ok(existsSync(file(name)), `${name} is missing`);
// The tileset has a tile for every character the maps use
assert.equal(readFileSync(file("art/world/tileset.png")).readUInt32BE(16), 16 * TILE_ORDER.length, "tileset width");
for (const [id, map] of Object.entries(MAPS)) for (const ch of map.rows.join("")) assert.ok(TILE_ORDER.includes(ch), `map ${id} uses tile ${ch} that the tileset lacks`);

// match behaviour
// block stops her card; reaching the target wins at once
const s = match(5);
Object.assign(s, { coming: "changed my mind", price: 80, mood: "calm", hand: [{ id: 901, name: "spilled coins" }, { id: 902, name: "counteroffer" }] });
assert.ok(!canPlay(s, s.hand[1]), "no action cards in the draw phase");
play(s, 901); endDraw(s); play(s, 902);
assert.equal(s.price, 75);
assert.ok(s.log.some((l) => l.includes("trap blocks")));
Object.assign(s, { phase: "action", price: 100 - DIFFICULTY.normal.need + 5, mood: "calm", hand: [{ id: 903, name: "counteroffer" }] });
play(s, 903);
assert.equal(s.status, "won");
assert.ok(isAction("awkward silence"));
// hidden mood chance: each use adds it, a hit changes her mood and resets only that chance
const turnWith = (roll) => {
  const m = match(7);
  Object.assign(m, { rng: () => roll, turn: 2, mood: "calm", coming: null, sway: { grumpy: 50 }, phase: "action", hand: [{ id: 904, name: "bluff" }] });
  play(m, 904);
  return m;
};
assert.deepEqual([turnWith(0.99).mood, turnWith(0.99).sway], ["calm", { grumpy: 50, suspicious: 25 }]);
assert.deepEqual([turnWith(0).mood, turnWith(0).sway], ["grumpy", { suspicious: 25 }]);
// two slots only: the owner's example (generous 50, grumpy 25, then a calm card)
const feed = (sway) => {
  const m = match(7);
  Object.assign(m, { rng: () => 0.99, turn: 2, mood: "calm", coming: null, trust: 0, sway, phase: "action", hand: [{ id: 905, name: "compliment" }] });
  play(m, 905);
  return m.sway;
};
assert.deepEqual(feed({ generous: 50, grumpy: 25 }), { generous: 25, calm: 25 });
assert.deepEqual(feed({ generous: 50, grumpy: 50 }), { generous: 25, grumpy: 25 });
assert.deepEqual(feed({ generous: 25, grumpy: 25 }), { calm: 25 });
assert.deepEqual(feed({ calm: 60, grumpy: 25 }), { calm: 85, grumpy: 25 });
// perks: all 12 items covered, each one does something, quality changes the number
assert.deepEqual(Object.keys(PERKS), ITEM_NAMES);
const wear = (name, q = 50, mood = "calm") => Object.assign(match(7, worn(name, q)), { mood });
const effect = (m) => JSON.stringify([m.patience, m.price, ...["small talk", "plead", "get tough", "bluff", "counteroffer", "walk away"].map((c) => cardEffect({ ...m, patience: 100, trust: c === "plead" ? 68 : 0, price: 100 }, c)), m.trust]);
for (const name of ITEM_NAMES.filter((n) => n !== "Antidote")) {
  const mood = name === "Fire resistant potion" ? "grumpy" : "calm";
  assert.notEqual(effect(wear(name, 50, mood)), effect(Object.assign(wear(name, 50, mood), { perks: {}, patience: 100, price: 100, trust: 0 })), name);
  assert.ok(perkText(name, 100).length && !perkText(name, 70).includes("{n}"), name);
}
assert.deepEqual([wear("Steel helmet").max, wear("Wolf hide").trust, wear("Blue dye").price], [106, 10, 98]);
assert.deepEqual([wear("Steel helmet", 1).max, wear("Steel helmet", 100).max], [103, 109]);
assert.equal(match(7, [...worn("Crimson dye", 100), ...worn("Wolf hide", 100)]).trust, 41); // same kind adds up
assert.equal(match(7, Array(4).fill(worn("Crimson dye", 100)[0])).trust, 100); // and is capped
assert.equal(perkText("Iron dagger", 100), "Get tough drops the price 2% more.");
assert.match(perkText("Fire resistant potion", 10), /Needs quality 50%/);
// antidote cancels her first card at any quality, and a Block saves the dose
const attacked = (q, extra = {}) => {
  const m = wear("Antidote", q);
  Object.assign(m, { coming: "changed my mind", price: 80, phase: "action", hand: [{ id: 906, name: "counteroffer" }], ...extra });
  play(m, 906);
  return [m.price, m.cures];
};
assert.deepEqual(attacked(50), [75, 0]);
assert.deepEqual(attacked(100), [75, 0]);
assert.deepEqual(attacked(50, { cures: 0 }), [85, 0]);
assert.deepEqual(attacked(50, { trap: { id: 908, name: "spilled coins" } }), [75, 1]);
// skipping the draw phase with no action card goes straight to the next turn
const empty = match(9);
Object.assign(empty, { coming: null, hand: [{ id: 907, name: "rummage" }] });
endDraw(empty);
assert.deepEqual([empty.turn, empty.phase], [2, "draw"]);
// Suue plays from her hand on every one of her turns: a card that fits her mood if she holds one
const herTurn = (mood, hand) => {
  const m = match(9);
  Object.assign(m, { mood, suueHand: [...hand], suueDeck: ["hehe"], suueUsed: [], coming: null, rng: () => 0.99, hand: [] });
  endDraw(m); // turn 1 ends, turn 2 is hers; the high roll keeps the mood as set
  m.rng = () => 0;
  return m;
};
assert.equal(herTurn("grumpy", ["i see you~", "clocks ticking", "hehe"]).coming, "clocks ticking");
const unfit = herTurn("grumpy", ["i see you~", "hehe", "changed my mind"]);
assert.equal(unfit.coming, "changed my mind", "nothing fits: she plays one anyway");
assert.equal(herTurn("calm", ["i see you~", "hehe", "clocks ticking"]).coming, "clocks ticking");
// Changed my mind leaves her deck once it has raised the price
const raised = herTurn("greedy", ["changed my mind", "hehe", "i see you~"]);
endDraw(Object.assign(raised, { price: 80, hand: [] }));
assert.deepEqual([raised.price, raised.suueUsed, raised.suueHand[0]], [90, [], "hehe"]);
// on a quiet turn she pushes toward the mood that fits most of her hand, and says so
const mutter = (mood, turn = 1) => {
  const m = match(9);
  Object.assign(m, { mood, turn, suueHand: ["hehe", "clocks ticking", "changed my mind"], coming: null, rng: () => 0.99, hand: [] });
  endDraw(m);
  return [m.sway, m.log.some((l) => l.includes("mutters"))];
};
assert.deepEqual(mutter("calm"), [{ cheerful: 25 }, true]);
assert.deepEqual(mutter("greedy"), [{}, false], "she can already play one");
assert.deepEqual(mutter("calm", 2), [{}, false], "not on her own turn");
// Read turns her cards over until confirmed, on any turn
const peek = match(9);
Object.assign(peek, { coming: null, hand: [{ id: 920, name: "peek" }] });
play(peek, 920);
assert.equal(peek.phase, "peek");
endDraw(peek);
assert.equal(peek.phase, "peek", "confirm first");
endPeek(peek);
assert.equal(peek.phase, "draw");
// prices are always whole, whatever the perks and quality
for (const name of ITEM_NAMES) for (const q of [1, 37, 50, 99]) for (const c of ["plead", "get tough", "counteroffer", "walk away"]) assert.ok(Number.isInteger(cardEffect(wear(name, q), c).price), name);
// a trap can be set on a quiet turn, waits, and is spent on her next card
const quiet = match(11);
Object.assign(quiet, { coming: null, mood: "calm", rng: () => 0.99, hand: [{ id: 909, name: "spilled coins" }, { id: 910, name: "spilled coins" }, { id: 911, name: "counteroffer" }, { id: 912, name: "counteroffer" }] });
play(quiet, 909);
assert.ok(!canPlay(quiet, quiet.hand[0]), "one trap at a time");
endDraw(quiet); play(quiet, 911);
assert.deepEqual([quiet.trap.id, quiet.utility], [909, 1]);
endDraw(quiet); quiet.coming = "clocks ticking"; play(quiet, 912);
assert.deepEqual([quiet.trap, quiet.clocks, quiet.used.some((c) => c.id === 909)], [null, 0, true]);
// "i see you~" removes a set trap; with none set she locks a card instead
const spotted = (trap) => {
  const m = match(11);
  Object.assign(m, { coming: "i see you~", mood: "calm", rng: () => 0, trap, phase: "action", hand: [{ id: 913, name: "counteroffer" }, { id: 914, name: "plead" }] });
  play(m, 913);
  return m;
};
assert.deepEqual([spotted({ id: 915, name: "spilled coins" }).trap, spotted({ id: 915, name: "spilled coins" }).locked], [null, null]);
assert.equal(spotted(null).locked, 914);
// 2 cards a turn, and Wait gives up the action: nothing changes but her turn and the drain
const patient = match(3);
patient.hand.splice(0, 3);
waitTurn(patient);
assert.equal(patient.phase, "draw", "action phase only");
endDraw(patient); waitTurn(patient);
assert.deepEqual([patient.turn, patient.price, patient.patience, patient.hand.length], [2, 100, 92, 6]);
// Draw 1: costs patience, once per turn, draw phase only, not a utility card, not at a full hand
const buyer = match(3); buyer.hand.splice(0, 2);
const n0 = buyer.hand.length;
buyDraw(buyer); buyDraw(buyer);
assert.deepEqual([buyer.hand.length, buyer.patience, buyer.utilityUsed, canBuyDraw(buyer)], [n0 + 1, 95, 0, false]);
assert.deepEqual([buyer.draws, buyer.utility], [1, 0]);
endDraw(buyer); buyer.drew = false;
assert.ok(!canBuyDraw(buyer), "draw phase only");
const full = match(3);
while (full.hand.length < 7) full.hand.push(full.deck.pop());
buyDraw(full);
assert.deepEqual([full.hand.length, full.patience], [7, 100]);
const broke = Object.assign(match(3), { patience: 5, hand: [] });
buyDraw(broke);
assert.deepEqual([broke.status, broke.phase], ["lost", "lost"]);
// mood chances are only hinted, never numbered
assert.deepEqual(stirHints({ sway: { grumpy: 25, proud: 50 } }), ["Suue is getting grumpy...", "Suue is very close to turning proud."]);
// losing: the drain alone runs her out of patience
const idle = match(3);
for (let i = 0; i < 100 && idle.status === "playing"; i++) { Object.assign(idle, { hand: [], coming: null }); endDraw(idle); }
assert.deepEqual([idle.status, idle.turn], ["lost", 13]);

console.log("all rule checks passed");

// mood clues give nothing away: no mood name, card name or number
for (const [mood, clue] of Object.entries(MOOD_HINT)) assert.doesNotMatch(clue, new RegExp(`${mood}|\\d|plead|bluff|flirt|get tough|compliment|praise|counteroffer|walk away|small talk`, "i"), mood);
assert.deepEqual(Object.keys(MOOD_HINT).sort(), [...MOODS].sort());

// a win rolls a quality: better haggling and a harder difficulty give higher quality; 100% is only for a perfect haggle plus luck
const won = (diff, patience, trust = 0) => ({ ...newGame("T", 100, diff), patience, trust });
const lo = winPrize(won("easy", 0), () => 0).q, hiEasy = winPrize(won("easy", 99), () => 1).q;
assert.equal(lo, 1);
assert.equal(hiEasy, DIFFICULTY.easy.ceil);
assert.equal(winPrize(won("hard", 99), () => 1).q, 100);
assert.ok(winPrize(won("hard", 4), () => 0.5).q < 60);
assert.ok(winPrize(won("hard", 24), () => 0.5).q > winPrize(won("hard", 8), () => 0.5).q);
assert.equal(winPrize(won("normal", 5, 59), () => 0.5).bar, 10);
assert.deepEqual([60, 100].map((tr) => winPrize(won("normal", 5, tr), () => 0.5).bar), [15, 15]);
assert.equal(winPrize(won("easy", 5, 60), () => 0.5).bar, 8);

// save: copies with quality, equipment slots, BAR
let sv = addItem(addItem(addItem(addItem(newSave(), 0, 40), 0, 90), 4, 10), 8, 100);
assert.deepEqual(sv.inv.map((i) => i.uid), [1, 2, 3, 4]);          // duplicates are separate copies
sv = addItem([1, 3, 4].reduce(toggleEquip, sv), 1, 50);
assert.deepEqual(sv.equipped, [1, 3, 4]);
assert.deepEqual(equippedItems(sv).map((i) => i.uid), [1, 3, 4]);
assert.deepEqual(toggleEquip(sv, 5).equipped, [1, 3, 4]);           // only 3 slots
assert.deepEqual(toggleEquip(sv, 2).equipped, [3, 4, 2]);           // one of each item: the other copy swaps in, slots full or not
assert.deepEqual(toggleEquip(sv, 3).equipped, [1, 4]);              // unequip
assert.deepEqual(toggleEquip(sv, 99).equipped, [1, 3, 4]);          // unknown copy: nothing happens
assert.deepEqual(cleanSave({ ...sv, equipped: [1, 3, 2] }).equipped, [2, 3]); // an old save with two copies keeps the better one
const six = [0, 1, 2, 3, 4, 5].reduce((s, id) => addItem(s, id, 50), newSave());
const old = cleanSave({ ...six, slots: 6, equipped: [1, 2, 3, 4, 5, 6] });   // a save from when slots 4-6 could be bought
assert.deepEqual([old.equipped, old.inv.length, "slots" in old], [[1, 2, 3], 6, false]); // extra ones come off, nothing is lost
const sold = sellItem(sv, 3);                                       // selling takes it out of the inventory and the slots
assert.deepEqual([sold.inv.length, sold.equipped, sold.bar], [4, [1, 4], sellValue(4, 10)]);
assert.ok(sellValue(0, 100) > sellValue(0, 1) && sellValue(11, 50) > sellValue(0, 50) && sellValue(0, 1) >= 1);
assert.equal(sv.inv.length, 5);                                     // the old save was not changed

// a save is cleaned when read: bad parts are dropped
assert.deepEqual(cleanSave(null), newSave());
const dirty = cleanSave({ bar: -5, slots: 9, inv: [{ uid: 1, id: 0, q: 50 }, { uid: 1, id: 1, q: 50 }, { uid: 2, id: 99, q: 50 }, { uid: 3, id: 0, q: 101 }, null, { uid: 5, id: 3, q: 7 }], equipped: [1, 1, 5, 7] });
assert.deepEqual([dirty.bar, dirty.inv.map((i) => i.uid), dirty.equipped, dirty.next], [0, [1, 5], [1, 5], 6]);
// a card's mood is found out on first use, kept in the save, and junk in it is dropped
const found = discover(discover(discover(sv, "bluff"), "bluff"), "rummage");
assert.deepEqual([sv.seen, found.seen], [[], ["bluff"]]);
assert.deepEqual(cleanSave({ ...found, seen: ["bluff", "bluff", "rummage", "toString", 7] }).seen, ["bluff"]);
assert.deepEqual(readCode(saveCode(found, true)).save.seen, ["bluff"]);
// save code round trip, and junk is refused
const code = saveCode(sv, true);
assert.deepEqual(readCode(code), { save: sv, tutorialDone: true });
assert.equal(readCode("not a code"), null);
assert.equal(readCode(btoa('{"hello":1}')), null);
assert.equal(readCode(btoa("null")), null);

// daily stock: the same day gives the same stock, every item is real, a reroll can change it
const stock = dailyStock("2026-12-17");
assert.deepEqual(dailyStock("2026-12-17"), stock);
for (const [d, list] of Object.entries(stock)) {
  assert.equal(list.length, Math.min(STOCK_SIZE, ITEMS[d].length));
  assert.equal(new Set(list).size, list.length);
  list.forEach((i) => assert.ok(i >= 0 && i < ITEMS[d].length));
}
assert.ok([1, 2, 3, 4, 5].some((n) => JSON.stringify(dailyStock("2026-12-17", n)) !== JSON.stringify(stock)));
console.log("foundation checks passed");

// ---------- the walking world ----------
for (const [id, m] of Object.entries(MAPS)) {
  assert.equal(m.rows.length, ROWS, `${id} rows`);
  m.rows.forEach((r, i) => assert.equal(r.length, COLS, `${id} row ${i} is ${r.length} wide`));
  for (const [name, at] of Object.entries(m.spawns)) assert.ok(!blocked(m, ...tileCentre(at)), `${id} spawn ${name} is inside a wall`);
}
let w = createWorld("street", "home", () => 0.5);
const p = w.player;
// walls block, and you slide along them
const street = MAPS.street;
Object.assign(p, { x: 4 * TILE + 8, y: 5 * TILE + 8 });             // on the path, just below the house wall (row 4)
for (let i = 0; i < 100; i++) move(street, p, 0, -1, 0.02);        // walk up into the buildings
assert.ok(p.y >= 5 * TILE + 4 - 0.01, "stopped by the wall");
const x0 = p.x; move(street, p, 1, -1, 0.1); assert.ok(p.x > x0, "slides sideways along the wall");
// same speed in every direction
const a = { x: 100, y: 120 }, b = { x: 100, y: 120 };
move(street, a, 1, 0, 0.1); move(street, b, 1, 1, 0.1);
assert.ok(Math.abs(Math.hypot(b.x - 100, b.y - 120) - Math.hypot(a.x - 100, a.y - 120)) < 1e-9);
assert.equal(Math.round((a.x - 100) * 10) / 10, SPEED * 0.1);
// the map edge never lets you out
Object.assign(p, { x: 20, y: 100 });
for (let i = 0; i < 200; i++) move(street, p, -1, 0, 0.02);
assert.ok(p.x > 0);
// coming out of the house puts you away from the doors, and the doors work when you stand close
let hw = createWorld("house", "start");
assert.equal(nearest(hw), null);
enter(hw, "street", "home", () => 0.5); assert.equal(nearest(hw), null);
enter(hw, "street", "shop", () => 0.5); assert.equal(nearest(hw), null);
const [sx, sy] = tileCentre([14, 5]);
Object.assign(hw.player, { x: sx, y: sy });
assert.equal(nearest(hw).id, "suue");
Object.assign(hw.player, { x: tileCentre([5, 5])[0], y: sy });
assert.equal(nearest(hw).id, "home");
enter(hw, "house", "door"); Object.assign(hw.player, { x: tileCentre([9, 9])[0], y: tileCentre([9, 9])[1] });
assert.equal(nearest(hw).id, "leave");
Object.assign(hw.player, { x: tileCentre([13, 3])[0], y: tileCentre([13, 3])[1] });
assert.equal(nearest(hw).id, "chest");
// townsfolk: they cycle through their lines, stay on walkable ground, and sometimes stop to chat
const rng = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();   // seeded, so this test never flakes
w = createWorld("street", "home", rng);
assert.equal(w.npcs.length, 4);
const marta = w.npcs[0], seen = [];
for (let i = 0; i < marta.lines.length + 1; i++) seen.push(talk(marta));
assert.equal(seen[0], seen.at(-1)); assert.notEqual(seen[0], seen[1]);
let chats = 0;
for (let i = 0; i < 60 * 600; i++) {            // ten minutes of town life at 60 frames a second
  step(w, { dx: 0, dy: 0 }, 1 / 60, rng);
  for (const n of w.npcs) { assert.ok(!blocked(w.map, n.x, n.y), `${n.id} walked into a wall`); if (n.say) chats++; }
}
assert.ok(chats > 0, "townsfolk talked to each other");
assert.ok(new Set(w.npcs.map((n) => `${Math.round(n.x / 8)},${Math.round(n.y / 8)}`)).size > 1);
// people block each other and the player: nobody walks into someone else's space
const near2 = (a, b) => Math.abs(a.x - b.x) < 10 && Math.abs(a.y - b.y) < 8;
const w2 = createWorld("street", "home", rng), crowd = [w2.player, ...w2.npcs], was = new Set();
for (let i = 0; i < 60 * 600; i++) {
  step(w2, { dx: Math.sin(i / 90), dy: Math.cos(i / 130) }, 1 / 60, rng);      // the player wanders about too
  crowd.forEach((a, ai) => crowd.forEach((b, bi) => {
    if (bi <= ai) return;
    const key = `${ai}-${bi}`, hit = near2(a, b);
    assert.ok(!(hit && !was.has(key)), `${a.id ?? "player"} walked into ${b.id}`);
    hit ? was.add(key) : was.delete(key);
  }));
}
const w3 = createWorld("street", "home", () => 0.5), [guy] = w3.npcs;
Object.assign(w3.player, { x: 100, y: 96 }); Object.assign(guy, { x: 112, y: 96, hold: true });
for (let i = 0; i < 100; i++) step(w3, { dx: 1, dy: 0 }, 0.02, rng);
assert.ok(w3.player.x <= 112 - 10 + 0.01, "the player cannot walk through a townsperson");
const bx = w3.player.x; for (let i = 0; i < 20; i++) step(w3, { dx: -1, dy: 0 }, 0.02, rng);
assert.ok(w3.player.x < bx, "and can walk away again");
// a townsperson being talked to stands still
const still = { ...w.npcs[1], hold: true }; w.npcs[1].hold = true;
const [px, py] = [w.npcs[1].x, w.npcs[1].y];
for (let i = 0; i < 600; i++) step(w, { dx: 0, dy: 0 }, 1 / 60, rng);
assert.deepEqual([w.npcs[1].x, w.npcs[1].y], [px, py]);
// frozen players stay put (dialogue open)
const [fx, fy] = [w.player.x, w.player.y]; step(w, { dx: 1, dy: 1 }, 0.05, rng, true);
assert.deepEqual([w.player.x, w.player.y], [fx, fy]);
// Suue's shop: she stays behind the counter, the counter keeps you out, and you can talk to her from in front of it
const shop = createWorld("shop", "counter", () => 0.5);
assert.equal(shop.npcs.length, 1);
assert.equal(nearest(shop).id, "suue");
enter(shop, "shop", "door", () => 0.5); assert.equal(nearest(shop), null);
Object.assign(shop.player, { x: tileCentre([9, 9])[0], y: tileCentre([9, 9])[1] });
assert.equal(nearest(shop).id, "outshop");
enter(shop, "shop", "counter", () => 0.5);
for (let i = 0; i < 100; i++) move(MAPS.shop, shop.player, 0, -1, 0.02);           // try to walk through the counter
assert.ok(shop.player.y >= 4 * TILE + 4 - 0.01, "the counter stops you");
assert.equal(nearest(shop).id, "suue");
const suue0 = [shop.npcs[0].x, shop.npcs[0].y];
for (let i = 0; i < 60 * 120; i++) step(shop, { dx: 0, dy: 0 }, 1 / 60, rng);
assert.deepEqual([shop.npcs[0].x, shop.npcs[0].y], suue0);
console.log("world checks passed");

// text pauses at punctuation
const line = "Hi, you. Hmm... 3.5!?";
const at = (ch, nth = 0) => { let i = -1; for (let k = 0; k <= nth; k++) i = line.indexOf(ch, i + 1); return delayAfter(line, i + 1); };
assert.equal(delayAfter(line, 1), LETTER_MS);                       // a letter
assert.equal(at(","), LETTER_MS + 150);                              // comma
assert.equal(at("."), LETTER_MS + 300);                              // full stop
assert.equal(at(".", 1) + at(".", 2) + at(".", 3), 3 * (LETTER_MS + 300)); // every dot of "..." pauses
assert.equal(at(".", 4), LETTER_MS);                                 // but not the dot in 3.5
assert.equal(at("!"), LETTER_MS + 300);                              // "!?" pauses after each
console.log("typing checks passed");

// long lines split into pages that end in "-"
const fits20 = (s) => s.length <= 20;
const long = "Did you get born yesterday or something? Fine. I will teach you";
const pg2 = paginate(long, fits20);
assert.ok(pg2.length > 1);
pg2.forEach((p, i) => { assert.ok(fits20(p), p); assert.equal(p.endsWith("-"), i < pg2.length - 1); });
assert.equal(pg2.map((p, i) => (i < pg2.length - 1 ? p.slice(0, -1) : p)).join(" "), long);   // nothing lost
assert.deepEqual(paginate("Short line.", fits20), ["Short line."]);                        // short lines stay whole
assert.deepEqual(paginate("Supercalifragilisticexpialidocious yes", fits20), ["Supercalifragilisticexpialidocious-", "yes"]); // a word too long still moves on
console.log("paging checks passed");
// Diagonals face left or right (the side sprites), never up or down
assert.deepEqual([[1, 1], [-1, -1], [1, -1], [-1, 1], [0, 1], [0, -1], [1, 0], [.2, 1]].map(([x, y]) => facing(x, y)), ["right", "left", "right", "left", "down", "up", "right", "down"]);

// Sacrifice waits for a card that drops the price; Double needs two action cards in hand
const rig = (names) => { const m = match(9); m.hand = names.map((name, i) => ({ id: 900 + i, name })); m.trust = 40; m.mood = "calm"; return m; };
const sac = rig(["sacrifice", "compliment", "compliment"]);
play(sac, 900); endDraw(sac); play(sac, sac.hand[0].id);
assert.equal(sac.boost, 0.5);
assert.equal(canPlay(rig(["fast talk", "plead"]), { id: 900, name: "fast talk" }), false);
assert.equal(canPlay(rig(["fast talk", "plead", "plead"]), { id: 900, name: "fast talk" }), true);
// Double is free, Slow recover needs and costs 20 trust
const free = rig(["fast talk", "plead", "plead"]); free.trust = 0;
play(free, 900);
assert.deepEqual([free.actions, free.trust], [2, 0]);
const slow = rig(["pot of tea"]); slow.trust = 20; endDraw(slow);
play(slow, 900);
assert.deepEqual([slow.trust, slow.turn], [0, 2]);
console.log("sacrifice and double checks passed");

// likes and dislikes: a liked tone works better, a disliked one worse and costs patience, the rest is plain
const inMood = (mood, name, extra = {}) => cardEffect({ ...match(9), mood, price: 100, patience: 80, trust: 40, ...extra }, name);
assert.deepEqual(inMood("calm", "counteroffer"), { price: 6, patience: 0, trust: 0 });
assert.deepEqual(inMood("greedy", "counteroffer"), { price: 9, patience: 0, trust: 0 });
assert.deepEqual(inMood("lonely", "counteroffer"), { price: 3, patience: -DISLIKE_COST, trust: 0 });
assert.deepEqual([inMood("calm", "small talk").trust, inMood("lonely", "small talk").trust, inMood("greedy", "small talk").trust], [34, 51, 17]);
assert.deepEqual([0, 100].map((trust) => inMood("calm", "counteroffer", { trust }).price), [5, 7], "trust boosts every drop, up to half again");
assert.equal(inMood("grumpy", "plead", { perks: { pleadGrumpy: true } }).patience, 0);
for (const name of Object.keys(ACTION_CARDS)) assert.equal(!!TONE[name], !name.endsWith(" of tea"), name);
assert.deepEqual(Object.keys(TASTE).sort(), [...MOODS].sort());
// how she took a card is found out with the tone, so one friendly card teaches all of them; calm teaches nothing
const learnt = discover(discover(newSave(), "small talk", "greedy"), "get tough", "calm");
assert.deepEqual(learnt.tastes, ["greedy:friendly"]);
assert.deepEqual([knowsTaste(learnt, "greedy", "compliment"), knowsTaste(learnt, "greedy", "plead"), knowsTaste(learnt, "lonely", "small talk")], [true, false, false]);
assert.deepEqual(discover(newSave(), "cup of tea", "greedy").tastes, []);
assert.deepEqual(cleanSave({ ...learnt, tastes: ["greedy:friendly", "greedy:friendly", "calm:friendly", "greedy:undefined", 7] }).tastes, ["greedy:friendly"]);
assert.deepEqual([tasteOf({ mood: "greedy", perks: {} }, "compliment"), tasteOf({ mood: "greedy", perks: {} }, "bluff"), tasteOf({ mood: "grumpy", perks: { pleadGrumpy: true } }, "plead"), tasteOf({ mood: "grumpy", perks: {} }, "plead")], [DISLIKED, LIKED, 1, DISLIKED]);
console.log("likes and dislikes checks passed");
