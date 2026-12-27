// Rules of one bargaining match. No DOM here, so node can test it.
// Price, patience and trust are percentages: price is percent of the item's starting price, so any item plays the same.
export const DIFFICULTY = {
  easy: { need: 39, ceil: 70 }, // need = percent the price must fall, ceil = best item quality a win can roll
  normal: { need: 45, ceil: 85 },
  hard: { need: 50, ceil: 100 },
};
// Numbers from the prototype, not playtested.
export const DRAIN = 8; // patience lost at the end of every turn
export const PUSHY = 8; // patience cost unit of the pushy cards
export const POWER = 1.2; // every price drop is multiplied by this
export const SWAY = 25; // chance each card adds to its mood
export const HAND_LIMIT = 7;
export const UTILITY_LIMIT = 3; // utility and trap cards per draw phase
export const DRAW_COST = 5; // patience for the Draw 1 button, once per turn
export const REGEN = 15; // patience Slow recover gives back at the end of each of its turns
export const REGEN_TURNS = 3;
// [name, price]. The order is the NFT item number in BargainItems.sol: easy 0-3, normal 4-7, hard 8-11.
export const ITEMS = {
  easy: [["Rusty sword", 150], ["Antidote", 130], ["Herb bundle", 120], ["Clay pot", 140]],
  normal: [["Iron dagger", 280], ["Wolf hide", 330], ["Blue dye", 300], ["Preserved plums", 240]],
  hard: [["Steel helmet", 520], ["Painted vase", 650], ["Crimson dye", 800], ["Fire resistant potion", 850]],
};
export const ITEM_NAMES = Object.values(ITEMS).flat().map(([name]) => name);
// Clues, not rules: the player works out what a mood does (Old Marta in the street gives the answers).
export const MOOD_HINT = {
  calm: "Suue rests her elbows on the counter and waits.",
  cheerful: "Suue hums, glad of friendly chat. Do not push her.",
  greedy: "Suue counts her coins. Talk business; sweet chat buys nothing.",
  grumpy: "Suue sighs. Stick to business, and do not push.",
  suspicious: "Suue's eyes narrow. A hard push may work; slick business will not.",
  lonely: "Suue eyes the empty door. Be friendly; business can wait.",
  generous: "Suue laughs, waving coins away. A bold push may win more.",
  proud: "Suue lifts her chin. Be friendly and admire her; talk no business.",
};
export const MOODS = Object.keys(MOOD_HINT);
// What the player is told about moods that are building up: which two, roughly how far, never the numbers.
export const stirHints = (s) => Object.entries(s.sway).map(([mood, n]) => (n >= 50 ? `Suue is very close to turning ${mood}.` : `Suue is getting ${mood}...`));

// Every bargaining card has a tone. A mood likes one tone and dislikes another: a liked card works
// better, a disliked one works worse and costs patience. Recovery cards have no tone.
export const TONE = { "small talk": "friendly", "warm words": "friendly", "kind words": "friendly", flirtatious: "friendly", plead: "pressure", aggressive: "pressure", "walk away": "pressure", counteroffer: "business", bluff: "business" };
export const TASTE = { // mood: [likes, dislikes]
  calm: [], cheerful: ["friendly", "pressure"], lonely: ["friendly", "business"], proud: ["friendly", "business"], greedy: ["business", "friendly"],
  grumpy: ["business", "pressure"], suspicious: ["pressure", "business"], generous: ["pressure"],
};
export const LIKED = 1.5, DISLIKED = 0.5; // times the price drop and trust gained
export const DISLIKE_COST = 6; // patience

// One 28-card deck. Action cards are played in the action phase, utility and trap cards in the draw phase.
export const ACTION_CARDS = { "small talk": 3, plead: 2, aggressive: 2, bluff: 2, flirtatious: 2, counteroffer: 2, "walk away": 1, recover: 1, "slow recover": 1, "warm words": 1, "kind words": 1 };
export const UTILITY_CARDS = { look: 2, sacrifice: 2, reroll: 1, read: 2, block: 2, double: 1 };
export const CARD_HELP = {
  "small talk": "A friendly word.", plead: "Beg. Stronger with trust, spends it all.", aggressive: "Bang the counter.", bluff: "Keep a straight face.",
  flirtatious: "A rose and a smile.", counteroffer: "Name your coin.", "walk away": "Turn for the door.",
  recover: "Calm her down. Single use.", "slow recover": `+${REGEN}% patience for ${REGEN_TURNS} turns. Single use.`,
  "warm words": "A kind remark.", "kind words": "A heartfelt remark.", "awkward silence": "Does nothing.",
  look: "See the top 3 cards, keep 1.", sacrifice: "Lose a random card. Next price drop +50%.",
  reroll: "Swap your whole hand.", read: "See the cards in Suue's hand.", block: "Trap: stops Suue's next card, whenever she plays it.",
  double: "Play 2 action cards. Costs 30% trust.",
};
export const SUUE_CARDS = {
  "clocks ticking": "Patience drains 1.5x for 3 turns.", "oh no you don't": "Locks a random card for 1 turn.",
  "changed my mind": "Price +10%, once per match.", hehe: "Swap one of your cards for Awkward silence.",
  "i see you~": "Removes your trap. With no trap set, she locks a card instead.",
};
// Her own deck. She holds SUUE_HAND of these, face down until the player reads them.
export const SUUE_DECK = { "clocks ticking": 2, "oh no you don't": 2, "changed my mind": 1, hehe: 2, "i see you~": 2 };
export const SUUE_HAND = 3;
// Each use of a card adds SWAY % chance of that mood. She adds too (steer), and has a habit: greedy every HABIT_EVERY turns.
export const PUSH = { "small talk": "lonely", plead: "generous", aggressive: "grumpy", bluff: "suspicious", flirtatious: "cheerful", counteroffer: "proud", "walk away": "greedy", recover: "calm", "slow recover": "calm", "warm words": "calm", "kind words": "calm" };
// Her mood picks between two cards: she plays one only if she holds it. Other moods: she does nothing.
const MOOD_CARDS = { grumpy: ["clocks ticking", "oh no you don't"], suspicious: ["oh no you don't", "i see you~"], cheerful: ["hehe", "clocks ticking"], greedy: ["changed my mind", "oh no you don't"] };
const HABIT_EVERY = 4;

const pick = (rng, list) => list[Math.floor(rng() * list.length)];

function shuffle(list, rng) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// Item perks: an equipped item changes the rules a little. [effect, number at quality 50%, text].
// Quality 1% gives about half the number, 100% one and a half times it.
export const PERKS = {
  "Rusty sword": ["swordCost", 3, "Aggressive costs {n}% less patience."],
  Antidote: ["cures", 1, "Cancels Suue's first {n} card(s) each match."],
  "Herb bundle": ["talkTrust", 10, "Small talk gives {n}% more trust."],
  "Clay pot": ["counterBoost", 2, "Counteroffer drops the price {n}% more."],
  "Iron dagger": ["aggressiveBoost", 2, "Aggressive drops the price {n}% more."],
  "Wolf hide": ["trust", 20, "Start with {n}% trust."],
  "Blue dye": ["open", 3, "The opening price is {n}% lower."],
  "Preserved plums": ["pleadKeep", 20, "After Plead you keep {n}% trust."],
  "Steel helmet": ["patience", 12, "Start with {n}% extra patience."],
  "Painted vase": ["walkCost", 3, "Walk away costs {n}% less patience."],
  "Crimson dye": ["trust", 35, "Start with {n}% trust."],
  "Fire resistant potion": ["pleadGrumpy", true, "A grumpy Suue no longer weakens Plead."],
};
export const FLAG_PERK_QUALITY = 50; // on/off perks switch on at this quality
// Antidote counts doses: 1, or 2 from quality 90%.
const perkValue = (key, n, q) => (key === "cures" ? (q >= 90 ? 2 : 1) : n === true ? q >= FLAG_PERK_QUALITY : Math.max(1, Math.round(n * (0.5 + q / 100))));
export function perkText(name, q) {
  const [key, n, text] = PERKS[name], v = perkValue(key, n, q);
  return text.replace("{n}", v) + (v === false ? ` Needs quality ${FLAG_PERK_QUALITY}%+.` : "");
}
// items = [{ id, q }]: the equipped copies. Perks of the same kind add up.
export function perksFor(items = []) {
  const out = {};
  for (const { id, q } of items) {
    const [key, n] = PERKS[ITEM_NAMES[id]], v = perkValue(key, n, q);
    out[key] = n === true ? out[key] || v : (out[key] ?? 0) + v;
  }
  return out;
}

// ---------- the match ----------
export const isAction = (name) => name in ACTION_CARDS || name === "awkward silence";
export const gold = (s, percent = s.price) => Math.round(s.item.price * percent / 100);
const newCard = (s, name) => ({ id: s.nextId++, name });
// log = the whole match, newest first. news = what happened since the player's last move.
const say = (s, text) => { s.log.unshift(`Turn ${s.turn}: ${text}`); s.news.push(text); };

// A match is changed in place by play, endDraw, buyDraw, choose, startDiscard, cancelDiscard and endPeek.
export function newGame(name, price, difficulty = "easy", rng = Math.random, items = []) {
  const perks = perksFor(items);
  const s = {
    item: { name, price, target: Math.round(price * (100 - DIFFICULTY[difficulty].need) / 100) }, diff: difficulty, rng, perks, nextId: 1,
    price: 100 - (perks.open ?? 0), trust: Math.min(100, perks.trust ?? 0), turn: 0, hand: [], used: [], sway: {}, trap: null,
    clocks: 0, regen: 0, boost: 0, draws: 0, utility: 0, cures: perks.cures ?? 0, log: [], news: [], status: "playing",
  };
  s.patience = s.max = 100 + (perks.patience ?? 0); // recovery cannot go above the start
  s.deck = shuffle(Object.entries({ ...ACTION_CARDS, ...UTILITY_CARDS }).flatMap(([n, k]) => Array(k).fill(n)), rng).map((n) => newCard(s, n));
  s.mood = pick(rng, MOODS);
  s.suueUsed = [];
  s.suueDeck = shuffle(Object.entries(SUUE_DECK).flatMap(([n, k]) => Array(k).fill(n)), rng);
  s.suueHand = s.suueDeck.splice(0, SUUE_HAND);
  // opening hand: 3 action cards and 2 utility cards
  for (const action of [true, true, true, false, false]) s.hand.push(...s.deck.splice(s.deck.findLastIndex((c) => isAction(c.name) === action), 1));
  startTurn(s);
  return s;
}

function top(s) {
  if (!s.deck.length) s.deck = shuffle(s.used.splice(0), s.rng);
  return s.deck.pop();
}
function take(s) {
  const c = s.hand.length < HAND_LIMIT && top(s);
  if (c) s.hand.push(c);
}
function remove(s, c, keep = true) {
  s.hand.splice(s.hand.indexOf(c), 1);
  if (keep && c.name !== "awkward silence") s.used.push(c);
}

function startTurn(s) {
  s.turn++;
  s.utilityUsed = 0; s.actions = 1; s.discarded = false; s.drew = false; s.read = false;
  const fits = s.turn % 2 === 0 ? s.suueHand.filter((c) => MOOD_CARDS[s.mood]?.includes(c)) : []; // she charges for 2 turns
  s.coming = fits.length ? pick(s.rng, fits) : null;
  take(s);
  s.phase = "draw";
}

// How the current mood takes a card: LIKED, DISLIKED or 1 (no difference).
export function tasteOf(s, name) {
  const [likes, dislikes] = TASTE[s.mood], tone = TONE[name];
  if (!tone || (name === "plead" && s.mood === "grumpy" && s.perks.pleadGrumpy)) return 1;
  return tone === likes ? LIKED : tone === dislikes ? DISLIKED : 1;
}

// Changes price, patience and trust for one action card.
function apply(s, name) {
  const perks = s.perks;
  const taste = tasteOf(s, name);
  const drop = (pct) => { s.price = Math.round(s.price - pct * taste * (1 + s.boost) * POWER); }; // whole numbers only
  const trust = (n) => { s.trust = Math.max(0, Math.min(100, s.trust + (n > 0 ? Math.round(n * taste) : n))); };
  const pay = (n) => { s.patience -= Math.max(0, Math.round(n)); };
  if (taste === DISLIKED) pay(DISLIKE_COST);
  if (name === "small talk") trust(34 + (perks.talkTrust ?? 0));
  else if (name === "plead") { drop(3 + 9 * s.trust / 100); s.trust = Math.min(100, perks.pleadKeep ?? 0); }
  else if (name === "aggressive") { drop(8 + (perks.aggressiveBoost ?? 0)); pay(PUSHY - (perks.swordCost ?? 0)); }
  else if (name === "bluff") { if (s.trust >= 34 && s.mood !== "suspicious") { drop(8); trust(-34); } else pay(PUSHY * 2); }
  else if (name === "flirtatious") { if (s.mood === "cheerful") { drop(8); trust(34); } else pay(PUSHY); }
  else if (name === "counteroffer") drop(4 + (perks.counterBoost ?? 0));
  else if (name === "walk away") { drop(6); pay(PUSHY / 2 - (perks.walkCost ?? 0)); }
  else if (name === "recover") { trust(-20); s.patience = Math.min(s.max, s.patience + 20); }
  else if (name === "slow recover") { trust(-50); s.regen = REGEN_TURNS; }
  else if (name === "warm words") trust(20);
  else if (name === "kind words") trust(35);
}
// What playing `name` would do right now, run on a copy through the rules themselves so card text cannot drift from them.
// price = % drop, patience and trust = change.
export function cardEffect(state, name) {
  const t = { ...state };
  apply(t, name);
  return { price: state.price - t.price, patience: t.patience - state.patience, trust: t.trust - state.trust };
}

export function canPlay(s, c) {
  if (c.id === s.locked || s.phase !== (isAction(c.name) ? "action" : "draw")) return false;
  if (isAction(c.name)) return s.actions > 0 && !(c.name === "recover" && s.trust < 20) && !(c.name === "slow recover" && s.trust < 50);
  if (s.utilityUsed >= UTILITY_LIMIT) return false;
  if (c.name === "block") return !s.trap; // one trap on the board at a time
  if (c.name === "read") return !s.read;
  if (c.name === "double") return s.trust >= 30 && s.actions === 1 && s.hand.filter((h) => isAction(h.name) && h.id !== s.locked).length >= 2;
  if (c.name === "sacrifice") return s.hand.length > 1 && !s.boost;
  return true;
}

export function play(s, id) {
  const c = s.hand.find((h) => h.id === id);
  if (!c || !canPlay(s, c)) return;
  s.news = [];
  if (isAction(c.name)) playAction(s, c);
  else playUtility(s, c);
}

function playUtility(s, c) {
  remove(s, c, c.name !== "block"); // a set trap stays on the board, not in the used pile
  s.utilityUsed++; s.utility++;
  say(s, `you use ${c.name}`);
  if (c.name === "look") { s.seen = [top(s), top(s), top(s)].filter(Boolean); s.phase = "keep"; }
  else if (c.name === "read") { s.read = true; s.phase = "peek"; }
  else if (c.name === "block") s.trap = c;
  else if (c.name === "double") { s.trust -= 30; s.actions = 2; }
  else if (c.name === "sacrifice") { remove(s, pick(s.rng, s.hand)); s.boost = 0.5; }
  else if (c.name === "reroll") {
    const old = [...s.hand];
    for (const h of old) remove(s, h);
    for (let i = 0; i < old.length; i++) take(s);
    s.locked = null;
  }
  if (s.patience <= 0) s.status = s.phase = "lost";
}

function playAction(s, c) {
  const before = s.price;
  apply(s, c.name);
  say(s, `${c.name}: price ${gold(s)}, patience ${s.patience}%, trust ${s.trust}%`);
  remove(s, c, !c.name.includes("recover")); // recovery cards leave the match
  if (PUSH[c.name]) feedMood(s, PUSH[c.name]);
  if (s.price < before) s.boost = 0; // Sacrifice waits for a card that drops the price
  s.actions--;
  if (s.price <= 100 - DIFFICULTY[s.diff].need) { s.status = s.phase = "won"; return; }
  skipIfStuck(s);
}

export const canBuyDraw = (s) => s.phase === "draw" && !s.drew && s.hand.length < HAND_LIMIT;
// Pay patience for one card. Not one of the draw phase's utility or trap cards.
export function buyDraw(s) {
  if (!canBuyDraw(s)) return;
  s.news = [];
  s.drew = true; s.draws++; s.patience -= DRAW_COST;
  take(s);
  say(s, `you draw a card for ${DRAW_COST}% patience`);
  if (s.patience <= 0) s.status = s.phase = "lost";
}

// Ends the draw phase, used or not.
export function endDraw(s) {
  if (s.phase !== "draw") return;
  s.news = [];
  s.phase = "action";
  skipIfStuck(s);
}
// The action phase ends by itself when there is nothing (left) to play.
function skipIfStuck(s) {
  if (s.actions && s.hand.some((h) => canPlay(s, h))) return;
  if (s.actions) say(s, "no action card to play, action phase skipped");
  suueActs(s);
}

// She plays or swaps one card: the new one takes its place in her hand.
function suueDiscard(s, name) {
  const i = s.suueHand.indexOf(name);
  if (i < 0) return;
  if (!s.suueDeck.length) s.suueDeck = shuffle(s.suueUsed.splice(0), s.rng);
  s.suueHand[i] = s.suueDeck.pop();
  s.suueUsed.push(name);
}

function suueActs(s) {
  s.locked = null;
  // with no trap to remove she uses the other suspicious card
  const c = s.coming === "i see you~" && !s.trap ? "oh no you don't" : s.coming;
  if (s.coming) suueDiscard(s, s.coming);
  else if (s.turn % 2 === 0) suueDiscard(s, pick(s.rng, s.suueHand)); // her turn, but nothing fits: she swaps a card
  if (c && s.trap && c !== "i see you~") { say(s, `your trap blocks ${c}`); s.used.push(s.trap); s.trap = null; }
  else if (c && s.cures > 0) { s.cures--; say(s, `your Antidote cancels ${c}`); }
  else if (c) {
    const played = (what) => say(s, `Suue plays ${c}: ${what}`);
    if (c === "i see you~") { s.used.push(s.trap); s.trap = null; played("your trap is gone"); }
    else if (c === "clocks ticking") { s.clocks = 3; played("patience drains faster for 3 turns"); }
    else if (c === "oh no you don't") { const hit = s.hand.length ? pick(s.rng, s.hand) : null; s.locked = hit?.id ?? null; played(hit ? `your ${hit.name} is locked for a turn` : "you have no card to lock"); }
    else if (c === "changed my mind") { s.price = Math.min(100, s.price + 10); s.suueUsed.pop(); played(`the price goes back up to ${gold(s)}`); } // once a match: it leaves her deck
    else if (c === "hehe" && s.hand.length) { played("one of your cards becomes Awkward silence"); s.phase = "hehe"; return; }
    else played("nothing happens");
  }
  endTurn(s);
}

function endTurn(s) {
  if (s.regen) { const had = s.patience; s.patience = Math.min(s.max, s.patience + REGEN); s.regen--; say(s, `slow recover: patience +${s.patience - had}%`); }
  const drain = Math.round(DRAIN * (s.clocks ? 1.5 : 1));
  s.patience -= drain;
  say(s, `the turn ends: patience -${drain}%`);
  if (s.clocks) s.clocks--;
  steer(s);
  changeMood(s);
  if (s.patience <= 0) { s.status = s.phase = "lost"; return; }
  startTurn(s);
}

// Only two moods can be building. A third one pushes both down instead, and gets in only if that empties a slot.
function feedMood(s, mood) {
  const list = s.sway;
  if (!(mood in list) && Object.keys(list).length >= 2) {
    for (const m of Object.keys(list)) if ((list[m] -= SWAY) <= 0) delete list[m];
    if (Object.keys(list).length >= 2) return;
  }
  const now = Math.min(100, (list[mood] ?? 0) + SWAY);
  delete list[mood]; // re-added so the latest fed mood is last, which settles ties
  list[mood] = now;
}

// On her quiet (odd) turns, if no card she holds fits the mood, she pushes toward the mood that fits most of them.
function steer(s) {
  const fit = (mood) => s.suueHand.filter((c) => MOOD_CARDS[mood]?.includes(c)).length;
  if (s.turn % 2 === 0 || fit(s.mood)) return;
  feedMood(s, Object.keys(MOOD_CARDS).sort((a, b) => fit(b) - fit(a))[0]); // ties go to the first listed, so Read predicts it
  say(s, "Suue mutters to herself...");
}

// Every built-up chance is rolled at the end of the turn. If several hit, the likeliest wins. The winner's chance resets.
function changeMood(s) {
  const hit = Object.keys(s.sway).reverse().filter((m) => s.rng() * 100 < s.sway[m]).sort((a, b) => s.sway[b] - s.sway[a])[0];
  const mood = hit ?? (s.turn % HABIT_EVERY === 0 ? "greedy" : null);
  if (mood) { s.mood = mood; delete s.sway[mood]; }
}

// Every "now pick something" step: a card seen with Look, the discard, or the card Hehe swaps away.
export function choose(s, id) {
  if (s.phase === "keep") {
    const kept = s.seen.find((c) => c.id === id);
    if (!kept) return;
    s.news = [];
    s.deck.push(...s.seen.filter((c) => c !== kept).reverse());
    s.hand.push(kept); s.phase = "draw";
  } else if (s.phase === "discard" || s.phase === "hehe") {
    const c = s.hand.find((h) => h.id === id);
    if (!c || (s.phase === "discard" && c.id === s.locked)) return;
    s.news = [];
    remove(s, c);
    if (s.phase === "discard") { s.discarded = true; take(s); s.phase = "draw"; }
    else { s.hand.push(newCard(s, "awkward silence")); endTurn(s); }
  }
}
export function endPeek(s) {
  if (s.phase === "peek") s.phase = "draw";
}
export function cancelDiscard(s) {
  if (s.phase === "discard") s.phase = "draw";
}
export function startDiscard(s) {
  if (s.phase === "draw" && !s.discarded && s.hand.some((c) => c.id !== s.locked)) s.phase = "discard";
}

// ---------- what a win pays ----------
export const WIN_BAR = { easy: 5, normal: 10, hard: 20 };
export const BONUS_TRUST = 80; // win with this much trust: half the win's BAR again
// Quality of the item you win: mostly skill (patience left), some luck, capped by the difficulty. 100% needs a near-perfect haggle and luck.
export function winPrize(s, rng = Math.random) {
  const skill = Math.min(1, Math.max(0, s.patience) / (s.max * 0.3));
  const base = 0.6 * skill + 0.4 * rng();
  const bonus = s.trust >= BONUS_TRUST ? Math.round(WIN_BAR[s.diff] / 2) : 0;
  return { q: Math.max(1, Math.round(DIFFICULTY[s.diff].ceil * base)), bar: WIN_BAR[s.diff] + bonus, bonus };
}
const ITEM_PRICES = Object.values(ITEMS).flat().map(([, price]) => price);
export const sellValue = (id, q) => Math.max(1, Math.round(ITEM_PRICES[id] / 20 * (0.5 + q / 100)));

// ---------- the player's save: BAR, item copies with quality, equipment slots ----------
export const START_SLOTS = 3, MAX_SLOTS = 6;
const SLOT_COST = [100, 250, 500]; // BAR for the 4th, 5th and 6th slot
export const newSave = () => ({ bar: 0, slots: START_SLOTS, inv: [], equipped: [], next: 1, seen: [], tastes: [] });
// What the player has found out by playing cards: seen = which mood a card stirs, tastes = how a mood takes a tone ("greedy:friendly").
const tasteKey = (mood, name) => `${mood}:${TONE[name]}`;
const TASTE_KEYS = MOODS.filter((m) => m !== "calm").flatMap((m) => Object.keys(TONE).map((name) => tasteKey(m, name)));
export const knowsTaste = (save, mood, name) => save.tastes.includes(tasteKey(mood, name));
// mood = her mood when the card was played
export function discover(save, name, mood) {
  let out = save;
  if (Object.hasOwn(PUSH, name) && !out.seen.includes(name)) out = { ...out, seen: [...out.seen, name] };
  const key = tasteKey(mood, name);
  if (TASTE_KEYS.includes(key) && !out.tastes.includes(key)) out = { ...out, tastes: [...out.tastes, key] };
  return out;
}
export const slotCost = (save) => SLOT_COST[save.slots - START_SLOTS]; // undefined when all slots are bought
export const equippedItems = (save) => save.inv.filter((it) => save.equipped.includes(it.uid));
const edit = (save, fn) => { const s = structuredClone(save); fn(s); return s; };
export const addItem = (save, id, q) => edit(save, (s) => { s.inv.push({ uid: s.next++, id, q }); });
export const toggleEquip = (save, uid) => edit(save, (s) => {
  const it = s.inv.find((i) => i.uid === uid);
  if (!it) return;
  if (s.equipped.includes(uid)) { s.equipped = s.equipped.filter((u) => u !== uid); return; }
  // one copy of each item: another copy of this one makes way, even with every slot full
  const rest = s.equipped.filter((u) => s.inv.find((i) => i.uid === u).id !== it.id);
  if (rest.length < s.slots) s.equipped = [...rest, uid];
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
  const best = new Map(); // item id -> the best equipped copy: older saves may wear several of one item
  for (const uid of Array.isArray(raw.equipped) ? raw.equipped : []) {
    const it = out.inv.find((i) => i.uid === uid);
    if (it && !(best.get(it.id)?.q >= it.q)) best.set(it.id, it);
  }
  out.equipped = [...best.values()].map((it) => it.uid).slice(0, out.slots);
  out.next = Math.max(1, ...out.inv.map((it) => it.uid + 1));
  out.seen = [...new Set(Array.isArray(raw.seen) ? raw.seen : [])].filter((n) => Object.hasOwn(PUSH, n));
  out.tastes = [...new Set(Array.isArray(raw.tastes) ? raw.tastes : [])].filter((k) => TASTE_KEYS.includes(k));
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
