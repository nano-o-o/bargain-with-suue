// run: node bargain.test.mjs
import { PALETTE, ITEM_ICONS, CARD_ICONS, TUTORIAL_ICON, MOOD_FACE, suue } from "./art.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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

// The scripted tutorial is winnable in 5 plays: small talk, small talk (lonely, double trust), plead, counteroffer, walk away
let tut = tutorialGame();
for (let i = 0; i < 5; i++) tut = playCard(tut, 0, calm);
assert.equal(tut.status, "won");
assert.deepEqual([tut.price, tut.patience], [78, 6]);
square(TUTORIAL_ICON, 16, 16, "tutorial icon");

console.log("all rule checks passed");

// item perks
import { PERKS, perksFor, activeItems } from "./bargain.js";
assert.deepEqual(Object.keys(PERKS), ITEM_NAMES);                       // every item has exactly one perk
const flagsFor = (...names) => ITEM_NAMES.map((n) => names.includes(n));
const pg = (hand, perks, mood = "calm", trust = 0) => ({ ...newGame("Test", 100, "easy", Math.random, perks), hand, deck: ["small talk", "small talk"], mood, next: "calm", ...(trust ? { trust } : {}) });
// rusty sword: aggressive costs 2 instead of 3
assert.equal(playCard(pg(["aggressive"], perksFor(flagsFor("Rusty sword"))), 0).patience, DIFFICULTY.easy.patience - 2);
// antidote: a caught bluff costs 1
assert.equal(playCard(pg(["bluff"], perksFor(flagsFor("Antidote"))), 0).patience, DIFFICULTY.easy.patience - 1);
// herb bundle: small talk gives 2 trust
assert.equal(playCard(pg(["small talk"], perksFor(flagsFor("Herb bundle"))), 0).trust, 2);
// clay pot: counteroffer 7%, iron dagger: aggressive 11%
assert.equal(playCard(pg(["counteroffer"], perksFor(flagsFor("Clay pot"))), 0).price, 93);
assert.equal(playCard(pg(["aggressive"], perksFor(flagsFor("Iron dagger"))), 0).price, 89);
// wolf hide / crimson dye start trust; blue dye lowers the opening price; helmet adds patience
assert.equal(newGame("T", 100, "easy", Math.random, perksFor(flagsFor("Wolf hide"))).trust, 1);
assert.equal(newGame("T", 100, "easy", Math.random, perksFor(flagsFor("Crimson dye"))).trust, 2);
assert.equal(newGame("T", 200, "easy", Math.random, perksFor(flagsFor("Blue dye"))).price, 194);
assert.equal(newGame("T", 100, "hard", Math.random, perksFor(flagsFor("Steel helmet"))).patience, DIFFICULTY.hard.patience + 2);
// plums: plead is free; vase: walk away costs 1; fire potion: grumpy no longer halves plead
assert.equal(playCard(pg(["plead"], perksFor(flagsFor("Preserved plums"))), 0).patience, DIFFICULTY.easy.patience);
assert.equal(playCard(pg(["walk away"], perksFor(flagsFor("Painted vase"))), 0).patience, DIFFICULTY.easy.patience - 1);
assert.equal(playCard(pg(["plead"], perksFor(flagsFor("Fire resistant potion")), "grumpy"), 0).price, 97);
// only the 3 rarest owned items count, and no perks means unchanged rules
assert.deepEqual(activeItems(Array(12).fill(true)), ["Painted vase", "Crimson dye", "Fire resistant potion"]);
assert.deepEqual(perksFor([]), {});
assert.equal(newGame("No perk", 100, "hard").patience, DIFFICULTY.hard.patience);
console.log("perk checks passed");
