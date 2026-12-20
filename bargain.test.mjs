// run: node bargain.test.mjs
import { PALETTE, ITEM_ICONS, CARD_ICONS, TUTORIAL_ICON, MOOD_FACE, suue, artFiles, TILE_ORDER } from "./art.js";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { newGame, playCard, tutorialGame, ITEM_NAMES, DIFFICULTY } from "./bargain.js";

const calm = () => 0; // rng that always picks the "calm" mood
// A 100-gold item on easy (16 patience, target 58), with a chosen hand, mood and trust
const rig = (hand, mood = "calm", trust = 0) => ({ ...newGame("Test", 100, "easy"), hand, mood, next: "calm", trust });
const play = (s) => playCard(s, 0, calm);

// Winning: 7 walk aways (-6% each) reach 58 with 2 patience left
let s = rig(Array(7).fill("walk away"));
for (let i = 0; i < 7; i++) s = play(s);
assert.equal(s.price, 58);
assert.equal(s.patience, 2);
assert.equal(s.status, "won");

// Losing: failed bluffs (no trust) cost 3 patience each, 16 -> below 0 on the 6th
s = rig(Array(6).fill("bluff"));
for (let i = 0; i < 6; i++) s = play(s);
assert.equal(s.status, "lost");

// Each card, price 100 and patience 16 to start
const after = (card, mood, trust) => play(rig([card], mood, trust));
let r = after("bluff");                    assert.deepEqual([r.price, r.patience], [100, 13]);
r = after("bluff", "calm", 1);             assert.deepEqual([r.price, r.patience, r.trust], [92, 15, 0]);
r = after("bluff", "suspicious", 1);       assert.deepEqual([r.price, r.patience], [100, 13]);
r = after("aggressive", "calm");           assert.deepEqual([r.price, r.patience], [92, 13]);
r = after("aggressive", "greedy");         assert.deepEqual([r.price, r.patience], [92, 10]);
r = after("plead", "calm", 2);             assert.deepEqual([r.price, r.trust], [91, 0]);
r = after("plead", "grumpy", 0);           assert.equal(r.price, 99);
r = after("flirtatious", "cheerful");      assert.deepEqual([r.price, r.trust], [92, 1]);
r = after("flirtatious", "calm");          assert.deepEqual([r.price, r.patience], [100, 14]);
r = after("small talk", "calm");           assert.equal(r.trust, 1);
r = after("small talk", "lonely");         assert.equal(r.trust, 2);
r = after("small talk", "calm", 3);        assert.equal(r.trust, 3); // trust caps at 3
r = after("counteroffer", "calm");         assert.equal(r.price, 96);
r = after("counteroffer", "proud");        assert.equal(r.price, 98);
r = after("counteroffer", "generous");     assert.equal(r.price, 93); // +3% bonus
r = after("walk away", "greedy");          assert.deepEqual([r.price, r.patience], [86, 14]);

// Prices scale: the same card takes 8% of whatever the item costs
const big = { ...newGame("Big", 500, "hard"), hand: ["aggressive"], mood: "calm" };
assert.equal(play(big).price, 460);

// A fresh game: 4 cards in hand, 16 in the deck, target set by difficulty
const g = newGame("Steel sword", 700, "hard");
assert.equal(g.hand.length, 4);
assert.equal(g.deck.length, 16);
assert.equal(g.patience, 11);
assert.equal(g.item.target, 336); // must fall 52%

// The contract lists the same 12 items in the same order as the game (the NFT item number)
const sol = readFileSync(new URL("./BargainItems.sol", import.meta.url), "utf8");
const inContract = [...sol.matchAll(/names\.push\("([^"]+)"\)/g)].map((m) => m[1]);
assert.equal(ITEM_NAMES.length, 12);
assert.deepEqual(inContract, ITEM_NAMES);

// Pixel art: every map is rectangular, uses only palette colours, and covers every item, card and mood
const square = (rows, w, h, label) => {
  assert.equal(rows.length, h, `${label} has ${rows.length} rows`);
  rows.forEach((r, i) => assert.equal(r.length, w, `${label} row ${i} is ${r.length} wide`));
  for (const ch of rows.join("")) assert.ok(ch === "." || ch in PALETTE, `${label} uses unknown colour ${ch}`);
};
assert.equal(ITEM_ICONS.length, 12);
ITEM_ICONS.forEach((m, i) => square(m, 16, 16, `item ${i}`));
for (const [card, m] of Object.entries(CARD_ICONS)) square(m, 16, 16, `card ${card}`);
assert.equal(Object.keys(CARD_ICONS).length, 7);
for (const face of new Set(Object.values(MOOD_FACE))) square(suue(face), 96, 108, `suue ${face}`);
assert.equal(Object.keys(MOOD_FACE).length, 8);
// Every exported PNG exists, is a PNG and is the size the code art has (open export-art.html on a server started with EXPORT_ART=1 if this fails)
for (const [file, , w, h] of artFiles()) {
  assert.ok(existsSync(file), `${file} is missing`);
  const png = readFileSync(file);
  assert.equal(png.subarray(1, 4).toString(), "PNG", `${file} is not a PNG`);
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [w, h], `${file} size`);   // a bigger repaint is fine in the game, but change the size here on purpose
}
// The tileset has a tile for every character the maps use
for (const [id, map] of Object.entries(MAPS)) for (const ch of map.rows.join("")) assert.ok(TILE_ORDER.includes(ch), `map ${id} uses tile ${ch} that the tileset lacks`);

// The scripted tutorial is winnable in 5 plays: small talk, small talk (lonely, double trust), plead, counteroffer, walk away
let tut = tutorialGame();
for (let i = 0; i < 5; i++) tut = playCard(tut, 0, calm);
assert.equal(tut.status, "won");
assert.deepEqual([tut.price, tut.patience], [78, 6]);
square(TUTORIAL_ICON, 16, 16, "tutorial icon");

console.log("all rule checks passed");

// item perks (an item at quality 50% gives exactly its base numbers)
import { PERKS, perksFor, perkOf, perkText, winPrize, sellValue, newSave, addItem, toggleEquip, sellItem, buySlot, cleanSave, saveCode, readCode, dailyStock, equippedItems, STOCK_SIZE, ITEMS, cardEffect, MOODS } from "./bargain.js";
assert.deepEqual(Object.keys(PERKS), ITEM_NAMES);                       // every item has exactly one perk
const withItems = (...names) => perksFor(names.map((n) => ({ id: ITEM_NAMES.indexOf(n), q: 50 })));
const pg = (hand, perks, mood = "calm", trust = 0) => ({ ...newGame("Test", 100, "easy", Math.random, perks), hand, deck: ["small talk", "small talk"], mood, next: "calm", ...(trust ? { trust } : {}) });
// rusty sword: aggressive costs 2 instead of 3
assert.equal(playCard(pg(["aggressive"], withItems("Rusty sword")), 0).patience, DIFFICULTY.easy.patience - 2);
// antidote: a caught bluff costs 1
assert.equal(playCard(pg(["bluff"], withItems("Antidote")), 0).patience, DIFFICULTY.easy.patience - 1);
// herb bundle: small talk gives 2 trust
assert.equal(playCard(pg(["small talk"], withItems("Herb bundle")), 0).trust, 2);
// clay pot: counteroffer 7%, iron dagger: aggressive 11%
assert.equal(playCard(pg(["counteroffer"], withItems("Clay pot")), 0).price, 93);
assert.equal(playCard(pg(["aggressive"], withItems("Iron dagger")), 0).price, 89);
// wolf hide / crimson dye start trust (capped at 3); blue dye lowers the opening price; helmet adds patience
assert.equal(newGame("T", 100, "easy", Math.random, withItems("Wolf hide")).trust, 1);
assert.equal(newGame("T", 100, "easy", Math.random, withItems("Crimson dye")).trust, 2);
assert.equal(newGame("T", 100, "easy", Math.random, withItems("Crimson dye", "Wolf hide", "Crimson dye")).trust, 3);
assert.equal(newGame("T", 200, "easy", Math.random, withItems("Blue dye")).price, 194);
assert.equal(newGame("T", 100, "hard", Math.random, withItems("Steel helmet")).patience, DIFFICULTY.hard.patience + 2);
// plums: plead is free; vase: walk away costs 1; fire potion: grumpy no longer halves plead
assert.equal(playCard(pg(["plead"], withItems("Preserved plums")), 0).patience, DIFFICULTY.easy.patience);
assert.equal(playCard(pg(["walk away"], withItems("Painted vase")), 0).patience, DIFFICULTY.easy.patience - 1);
assert.equal(playCard(pg(["plead"], withItems("Fire resistant potion"), "grumpy"), 0).price, 97);
// card text: cardEffect reports what playCard does, for every card, mood, trust and perk set
for (const perks of [{}, withItems("Rusty sword", "Iron dagger", "Preserved plums", "Antidote")])
  for (const mood of [...new Set(MOODS)]) for (const trust of [0, 2]) for (const card of ["small talk", "plead", "aggressive", "bluff", "flirtatious", "counteroffer", "walk away"]) {
    const s = pg([card], perks, mood, trust), after = playCard(s, 0), e = cardEffect(s, card);
    assert.deepEqual(e, { price: Math.round(100 * (s.price - after.price) / 100), patience: s.patience - after.patience, trust: after.trust - s.trust });
  }
assert.equal(cardEffect(pg(["aggressive"], withItems("Rusty sword")), "aggressive").patience, 2);            // the sword shows on the card
assert.equal(cardEffect(pg(["aggressive"], {}, "greedy"), "aggressive").patience, 6);                         // so does a greedy Suue
assert.equal(cardEffect(pg(["counteroffer"], {}, "generous"), "counteroffer").price, 7);
// no perks means unchanged rules; two items with the same card perk add up
assert.deepEqual(perksFor([]), {});
assert.equal(newGame("No perk", 100, "hard").patience, DIFFICULTY.hard.patience);
assert.deepEqual(withItems("Rusty sword", "Rusty sword").cost, { aggressive: 2 });
console.log("perk checks passed");

// quality scales perks: 1% about half, 100% one and a half times, never below 1
const dagger = ITEM_NAMES.indexOf("Iron dagger"), helmet = ITEM_NAMES.indexOf("Steel helmet");
assert.equal(perkOf("Iron dagger", 1).boost.aggressive, 2);
assert.equal(perkOf("Iron dagger", 100).boost.aggressive, 5);
assert.equal(perkOf("Rusty sword", 1).cost.aggressive, 1);
assert.equal(perksFor([{ id: helmet, q: 100 }]).patience, 3);
assert.equal(perkOf("Fire resistant potion", 49).pleadGrumpy, false);
assert.equal(perkOf("Fire resistant potion", 50).pleadGrumpy, true);
assert.equal(perkText("Iron dagger", 100), "Aggressive drops the price 5% more.");
assert.match(perkText("Fire resistant potion", 10), /Needs quality 50%/);
for (const n of ITEM_NAMES) assert.ok(!perkText(n, 70).includes("{n}"), n);

// a win rolls a quality: better haggling and a harder difficulty give higher quality; 100% is only for a perfect haggle plus luck
const won = (diff, patience) => ({ ...newGame("T", 100, diff), patience });
const lo = winPrize(won("easy", 0), () => 0).q, hiEasy = winPrize(won("easy", 99), () => 1).q;
assert.equal(lo, 1);
assert.equal(hiEasy, DIFFICULTY.easy.ceil);
assert.equal(winPrize(won("hard", 99), () => 1).q, 100);
assert.ok(winPrize(won("hard", 1), () => 0.5).q < 60);
assert.ok(winPrize(won("hard", 3), () => 0.5).q > winPrize(won("hard", 1), () => 0.5).q);
assert.equal(winPrize(won("normal", 5), () => 0.5).bar, 10);

// save: copies with quality, equipment slots, BAR
let sv = addItem(addItem(addItem(addItem(newSave(), 0, 40), 0, 90), 4, 10), 8, 100);
assert.deepEqual(sv.inv.map((i) => i.uid), [1, 2, 3, 4]);          // duplicates are separate copies
sv = [1, 2, 3, 4].reduce(toggleEquip, sv);
assert.deepEqual(sv.equipped, [1, 2, 3]);                           // only 3 slots at the start
assert.deepEqual(equippedItems(sv).map((i) => i.uid), [1, 2, 3]);
assert.deepEqual(toggleEquip(sv, 2).equipped, [1, 3]);              // unequip
assert.deepEqual(toggleEquip(sv, 99).equipped, [1, 2, 3]);          // unknown copy: nothing happens
assert.equal(buySlot(sv).slots, 3);                                 // not enough BAR
const rich = { ...sv, bar: 1000 };
assert.deepEqual([buySlot(rich).slots, buySlot(rich).bar], [4, 900]);
assert.equal([1, 2, 3].reduce(buySlot, rich).slots, 6);            // 100 + 250 + 500, the last buy is the 6th slot
assert.equal(buySlot({ ...rich, slots: 6 }).slots, 6);              // 6 is the most
const sold = sellItem(sv, 2);                                       // selling takes it out of the inventory and the slots
assert.deepEqual([sold.inv.length, sold.equipped, sold.bar], [3, [1, 3], sellValue(0, 90)]);
assert.ok(sellValue(0, 100) > sellValue(0, 1) && sellValue(11, 50) > sellValue(0, 50) && sellValue(0, 1) >= 1);
assert.equal(sv.inv.length, 4);                                     // the old save was not changed

// a save is cleaned when read: bad parts are dropped
assert.deepEqual(cleanSave(null), newSave());
const dirty = cleanSave({ bar: -5, slots: 9, inv: [{ uid: 1, id: 0, q: 50 }, { uid: 1, id: 1, q: 50 }, { uid: 2, id: 99, q: 50 }, { uid: 3, id: 0, q: 101 }, null, { uid: 5, id: 3, q: 7 }], equipped: [1, 1, 5, 7] });
assert.deepEqual([dirty.bar, dirty.slots, dirty.inv.map((i) => i.uid), dirty.equipped, dirty.next], [0, 3, [1, 5], [1, 5], 6]);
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
import { MAPS, COLS, ROWS, TILE, SPEED, FOLK, blocked, move, createWorld, enter, nearest, talk, step, tileCentre, facing } from "./world.js";
for (const [id, m] of Object.entries(MAPS)) {
  assert.equal(m.rows.length, ROWS, `${id} rows`);
  m.rows.forEach((r, i) => assert.equal(r.length, COLS, `${id} row ${i} is ${r.length} wide`));
  // every tile character is known, so a typo shows up here
  for (const ch of m.rows.join("")) assert.ok(".,#BCDTHSdsFK".includes(ch), `${id} unknown tile ${ch}`);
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
import { delayAfter, LETTER_MS } from "./typing.js";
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
import { paginate } from "./typing.js";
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
