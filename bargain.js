// Rules of one bargaining match. No DOM here, so node can test it.
// Card drops are percent of the item's starting price, so any item plays the same.
export const DIFFICULTY = {
  easy: { patience: 16, need: 42, ceil: 70 }, // need = percent the price must fall, ceil = best item quality a win can roll
  normal: { patience: 14, need: 47, ceil: 85 },
  hard: { patience: 11, need: 52, ceil: 100 },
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

// Item perks: an equipped item changes the rules a little. Quality scales every number (see perkOf).
// Fields: patience/trust = start bonus, open = opening price drop %, talkTrust = extra trust from Small talk,
// cost[card] = patience saved, boost[card] = extra % drop, bluffSave = patience saved when a Bluff is caught,
// pleadGrumpy = Plead ignores grumpy (only on at quality 50%+). {n} in text is the scaled number.
export const PERKS = {
  "Rusty sword": { text: "Aggressive costs {n} less patience.", cost: { aggressive: 1 } },
  Antidote: { text: "A caught Bluff costs {n} less patience.", bluffSave: 2 },
  "Herb bundle": { text: "Small talk gives {n} extra trust.", talkTrust: 1 },
  "Clay pot": { text: "Counteroffer drops the price {n}% more.", boost: { counteroffer: 3 } },
  "Iron dagger": { text: "Aggressive drops the price {n}% more.", boost: { aggressive: 3 } },
  "Wolf hide": { text: "Start each haggle with {n} trust.", trust: 1 },
  "Blue dye": { text: "The opening price is {n}% lower.", open: 3 },
  "Preserved plums": { text: "Plead costs {n} less patience.", cost: { plead: 1 } },
  "Steel helmet": { text: "Start with {n} extra patience.", patience: 2 },
  "Painted vase": { text: "Walk away costs {n} less patience.", cost: { "walk away": 1 } },
  "Crimson dye": { text: "Start each haggle with {n} trust.", trust: 2 },
  "Fire resistant potion": { text: "A grumpy Suue no longer weakens Plead.", pleadGrumpy: true },
};
export const FLAG_PERK_QUALITY = 50; // on/off perks switch on at this quality
// Quality 1% gives about half the base number, 50% the base, 100% one and a half times it (at least 1).
const scale = (v, q) => Math.max(1, Math.round(v * (0.5 + q / 100)));
export function perkOf(name, q) {
  const out = {};
  for (const [k, v] of Object.entries(PERKS[name])) {
    if (k === "text") continue;
    if (typeof v === "object") out[k] = Object.fromEntries(Object.entries(v).map(([c, n]) => [c, scale(n, q)]));
    else if (typeof v === "boolean") out[k] = q >= FLAG_PERK_QUALITY;
    else out[k] = scale(v, q);
  }
  return out;
}
export function perkText(name, q) {
  const [, v] = Object.entries(perkOf(name, q))[0];
  const n = typeof v === "object" ? Object.values(v)[0] : v;
  const flag = typeof v === "boolean";
  return PERKS[name].text.replace("{n}", n) + (flag && !v ? ` Needs quality ${FLAG_PERK_QUALITY}%+.` : "");
}
// items = [{ id, q }]: the equipped copies. Their perks add up.
export function perksFor(items = []) {
  const out = {};
  for (const { id, q } of items) {
    for (const [k, v] of Object.entries(perkOf(ITEM_NAMES[id], q))) {
      if (typeof v === "object") { const sum = out[k] ??= {}; for (const [c, n] of Object.entries(v)) sum[c] = (sum[c] ?? 0) + n; }
      else if (typeof v === "boolean") out[k] = out[k] || v;
      else out[k] = (out[k] ?? 0) + v;
    }
  }
  return out;
}

export function newGame(name, price, difficulty = "easy", rng = Math.random, perks = {}) {
  const { patience: base, need } = DIFFICULTY[difficulty];
  const patience = base + (perks.patience ?? 0);
  const deck = shuffle(Object.entries(DECK).flatMap(([c, n]) => Array(n).fill(c)), rng);
  return {
    item: { name, price, target: Math.round(price * (100 - need) / 100) },
    price: price - Math.round(price * (perks.open ?? 0) / 100), patience, start: patience, diff: difficulty, trust: Math.min(3, perks.trust ?? 0), perks,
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
  const perks = s.perks ?? {};
  const drop = (pct) => { s.price -= Math.round((pct + (s.mood === "generous" ? 3 : 0) + (perks.boost?.[card] ?? 0)) * unit); };
  const pay = (n) => { s.patience -= Math.max(0, n - (perks.cost?.[card] ?? 0)); };
  const trust = (n) => { s.trust = Math.max(0, Math.min(3, s.trust + n)); };

  if (card === "small talk") { pay(1); trust((s.mood === "lonely" ? 2 : 1) + (perks.talkTrust ?? 0)); }
  else if (card === "plead") {
    const full = 3 + 3 * s.trust;
    drop(s.mood === "grumpy" && !perks.pleadGrumpy ? Math.floor(full / 2) : full);
    pay(1); s.trust = 0;
  } else if (card === "aggressive") { drop(8); pay(s.mood === "greedy" ? 6 : 3); }
  else if (card === "bluff") {
    if (s.trust > 0 && s.mood !== "suspicious") { drop(8); pay(1); trust(-1); }
    else pay(3 - (perks.bluffSave ?? 0));
  } else if (card === "flirtatious") {
    if (s.mood === "cheerful") { drop(8); pay(1); trust(1); }
    else pay(2);
  } else if (card === "counteroffer") { drop(s.mood === "proud" ? 2 : 4); pay(1); }
  else if (card === "walk away") { drop(s.mood === "greedy" ? 14 : 6); pay(2); }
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

// What playing `card` would do right now (mood and perks included), read off playCard itself so card text cannot drift from the rules.
// price = % drop, patience = patience spent, trust = trust change.
export function cardEffect(state, card) {
  const after = playCard({ ...state, hand: [card], deck: [], log: [], status: "playing" }, 0, () => 0);
  return { price: Math.round(100 * (state.price - after.price) / state.item.price), patience: state.patience - after.patience, trust: after.trust - state.trust };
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

// ---------- what a win pays ----------
export const WIN_BAR = { easy: 5, normal: 10, hard: 20 };
// Quality of the item you win: mostly skill (patience left), some luck, capped by the difficulty. 100% needs a near-perfect haggle and luck.
export function winPrize(s, rng = Math.random) {
  const skill = Math.min(1, Math.max(0, s.patience) / (s.start * 0.3));
  const base = 0.6 * skill + 0.4 * rng();
  return { q: Math.max(1, Math.round(DIFFICULTY[s.diff].ceil * base)), bar: WIN_BAR[s.diff] };
}
const ITEM_PRICES = Object.values(ITEMS).flat().map(([, price]) => price);
export const sellValue = (id, q) => Math.max(1, Math.round(ITEM_PRICES[id] / 20 * (0.5 + q / 100)));

// ---------- the player's save: BAR, item copies with quality, equipment slots ----------
export const START_SLOTS = 3, MAX_SLOTS = 6;
const SLOT_COST = [100, 250, 500]; // BAR for the 4th, 5th and 6th slot
export const newSave = () => ({ bar: 0, slots: START_SLOTS, inv: [], equipped: [], next: 1 });
export const slotCost = (save) => SLOT_COST[save.slots - START_SLOTS]; // undefined when all slots are bought
export const equippedItems = (save) => save.inv.filter((it) => save.equipped.includes(it.uid));
const edit = (save, fn) => { const s = structuredClone(save); fn(s); return s; };
export const addItem = (save, id, q) => edit(save, (s) => { s.inv.push({ uid: s.next++, id, q }); });
export const toggleEquip = (save, uid) => edit(save, (s) => {
  if (!s.inv.some((it) => it.uid === uid)) return;
  if (s.equipped.includes(uid)) s.equipped = s.equipped.filter((u) => u !== uid);
  else if (s.equipped.length < s.slots) s.equipped.push(uid);
});
export const sellItem = (save, uid) => edit(save, (s) => {
  const it = s.inv.find((i) => i.uid === uid);
  if (!it) return;
  s.bar += sellValue(it.id, it.q);
  s.inv = s.inv.filter((i) => i !== it);
  s.equipped = s.equipped.filter((u) => u !== uid);
});
export const buySlot = (save) => edit(save, (s) => {
  const cost = slotCost(s);
  if (cost === undefined || s.bar < cost) return;
  s.bar -= cost; s.slots++;
});

// Anything read from localStorage or a pasted save code goes through here: bad parts are dropped.
const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
export function cleanSave(raw) {
  const out = newSave();
  if (!raw || typeof raw !== "object") return out;
  if (int(raw.bar, 0, 1e9)) out.bar = raw.bar;
  if (int(raw.slots, START_SLOTS, MAX_SLOTS)) out.slots = raw.slots;
  const seen = new Set();
  for (const it of Array.isArray(raw.inv) ? raw.inv : []) {
    if (it && int(it.uid, 1, 1e9) && !seen.has(it.uid) && int(it.id, 0, ITEM_NAMES.length - 1) && int(it.q, 1, 100)) {
      seen.add(it.uid); out.inv.push({ uid: it.uid, id: it.id, q: it.q });
    }
  }
  out.equipped = (Array.isArray(raw.equipped) ? raw.equipped : []).filter((u, i, all) => seen.has(u) && all.indexOf(u) === i).slice(0, out.slots);
  out.next = Math.max(1, ...out.inv.map((it) => it.uid + 1));
  return out;
}
// The save code is the save as text (base64 of JSON) to copy to another device. Returns null if it is not one.
export const saveCode = (save, tutorialDone) => btoa(JSON.stringify({ v: 1, save, tutorialDone: !!tutorialDone }));
export function readCode(code) {
  try {
    const o = JSON.parse(atob(String(code).trim()));
    return o.v === 1 ? { save: cleanSave(o.save), tutorialDone: o.tutorialDone === true } : null;
  } catch { return null; }
}

// ---------- the shop's daily stock ----------
export const STOCK_SIZE = 3;
// Same text gives the same numbers, so the stock stays put all day and rerolling just changes the text
const seeded = (text) => {
  let a = [...text].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};
// { easy: [item index in ITEMS.easy, ...], normal: [...], hard: [...] }
export const dailyStock = (day, rerolls = 0) => Object.fromEntries(Object.entries(ITEMS).map(([d, list]) =>
  [d, shuffle(list.map((_, i) => i), seeded(`${day}|${rerolls}|${d}`)).slice(0, STOCK_SIZE)]));
