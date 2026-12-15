// Rules of one bargaining match. No DOM here, so node can test it.
// Card drops are percent of the item's starting price, so any item plays the same.
export const DIFFICULTY = {
  easy: { patience: 16, need: 42 }, // need = percent the price must fall
  normal: { patience: 14, need: 47 },
  hard: { patience: 11, need: 52 },
};
// [name, price]. The order is the NFT item number in BargainItems.sol: easy 0-3, normal 4-7, hard 8-11.
export const ITEMS = {
  easy: [["Rusty sword", 150], ["Antidote", 130], ["Herb bundle", 120], ["Clay pot", 140]],
  normal: [["Iron dagger", 280], ["Wolf hide", 330], ["Blue dye", 300], ["Preserved plums", 240]],
  hard: [["Steel helmet", 520], ["Painted vase", 650], ["Crimson dye", 800], ["Fire resistant potion", 850]],
};
export const ITEM_NAMES = Object.values(ITEMS).flat().map(([name]) => name);
export const MOODS = ["calm", "calm", "cheerful", "greedy", "grumpy", "suspicious", "lonely", "generous", "proud"];
export const MOOD_HINT = {
  calm: "Suue is calm. Nothing special.",
  cheerful: "Suue is cheerful. Flirtatious works.",
  greedy: "Suue is counting coins. Aggressive costs double patience, but Walk away drops 14%.",
  grumpy: "Suue is grumpy. Plead is half as strong.",
  suspicious: "Suue squints at you. Bluffs are always caught.",
  lonely: "Suue wants company. Small talk gives 2 trust.",
  generous: "Suue is in high spirits. Every price drop is 3% bigger.",
  proud: "Suue is proud of her wares. Counteroffer only drops 2%.",
};
const DECK = {
  "small talk": 4, plead: 3, aggressive: 3, bluff: 3, flirtatious: 3, counteroffer: 2, "walk away": 2,
};
export const CARD_HELP = {
  "small talk": "+1 trust, -1 patience",
  plead: "-3%, -3% more per trust, spends all trust, -1 patience",
  aggressive: "-8%, -3 patience",
  bluff: "-8%, -1 trust, -1 patience. With 0 trust you are caught: -3 patience",
  flirtatious: "Cheerful mood: -8%, +1 trust, -1 patience. Otherwise -2 patience",
  counteroffer: "-4%, -1 patience",
  "walk away": "-6%, -2 patience",
};

const pick = (rng, list) => list[Math.floor(rng() * list.length)];

function shuffle(list, rng) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// Collector's perk: each item the wallet owns adds 1 starting patience, up to +3
export const perkBonus = (flags = []) => Math.min(3, flags.filter(Boolean).length);

export function newGame(name, price, difficulty = "easy", rng = Math.random, bonus = 0) {
  const { patience: base, need } = DIFFICULTY[difficulty];
  const patience = base + bonus;
  const deck = shuffle(Object.entries(DECK).flatMap(([c, n]) => Array(n).fill(c)), rng);
  return {
    item: { name, price, target: Math.round(price * (100 - need) / 100) },
    price, patience, trust: 0,
    hand: deck.splice(0, 4), deck,
    mood: pick(rng, MOODS), next: pick(rng, MOODS),
    status: "playing", log: [],
  };
}

export function playCard(state, index, rng = Math.random) {
  if (state.status !== "playing" || !(index in state.hand)) return state;
  const s = structuredClone(state);
  const card = s.hand.splice(index, 1)[0];
  const unit = s.item.price / 100;
  const drop = (pct) => { s.price -= Math.round((pct + (s.mood === "generous" ? 3 : 0)) * unit); };
  const trust = (n) => { s.trust = Math.max(0, Math.min(3, s.trust + n)); };

  if (card === "small talk") { s.patience -= 1; trust(s.mood === "lonely" ? 2 : 1); }
  else if (card === "plead") {
    const full = 3 + 3 * s.trust;
    drop(s.mood === "grumpy" ? Math.floor(full / 2) : full);
    s.patience -= 1; s.trust = 0;
  } else if (card === "aggressive") { drop(8); s.patience -= s.mood === "greedy" ? 6 : 3; }
  else if (card === "bluff") {
    if (s.trust > 0 && s.mood !== "suspicious") { drop(8); s.patience -= 1; trust(-1); }
    else s.patience -= 3;
  } else if (card === "flirtatious") {
    if (s.mood === "cheerful") { drop(8); s.patience -= 1; trust(1); }
    else s.patience -= 2;
  } else if (card === "counteroffer") { drop(s.mood === "proud" ? 2 : 4); s.patience -= 1; }
  else if (card === "walk away") { drop(s.mood === "greedy" ? 14 : 6); s.patience -= 2; }
  s.log.push(`${card} (${s.mood}) -> price ${s.price}, patience ${s.patience}, trust ${s.trust}`);

  if (s.price <= s.item.target) s.status = "won";
  else if (s.patience <= 0 || (!s.hand.length && !s.deck.length)) s.status = "lost";
  else {
    if (s.deck.length) s.hand.push(s.deck.shift());
    s.mood = s.next;
    s.next = pick(rng, MOODS);
  }
  return s;
}

// The tutorial: a fixed hand, a lonely mood on turn 2 and a practice item, so Suue can talk the player through it.
// Play it with an rng that always returns 0 so later moods stay calm.
export function tutorialGame() {
  const s = newGame("Healing potion", 100, "easy");
  return {
    ...s, item: { name: "Healing potion", price: 100, target: 80 }, patience: 12,
    hand: ["small talk", "small talk", "plead", "counteroffer"],
    deck: ["walk away", "walk away", "counteroffer", "walk away", "aggressive", "small talk", "plead"],
    mood: "calm", next: "lonely",
  };
}
