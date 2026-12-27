// The page: screens, drawing the shop, items, the walking world's input, dialogue and the wallet. Rules live in bargain.js.
import { DIFFICULTY, ITEMS, ITEM_NAMES, MOOD_HINT, CARD_HELP, SUUE_CARDS, UTILITY_LIMIT, DRAW_COST, REGEN, REGEN_TURNS, trustBoost, TONE, PUSH, LIKED, discover, knowsTaste, tasteOf, newGame, play, endDraw, buyDraw, canBuyDraw, waitTurn, choose as pickCard, endPeek, canPlay, cardEffect, isAction, gold, stirHints, perkText, winPrize, sellValue, newSave, addItem, toggleEquip, sellItem, buySlot, slotCost, equippedItems, cleanSave, saveCode, readCode, dailyStock } from "./bargain.js";
import { itemFile, cardFile, drawStage, drawWorld, portrait, pngSprite, showPng, firefly } from "./art.js";
import { delayAfter, paginate } from "./typing.js";
import { W, H, createWorld, enter, step, nearest, talk } from "./world.js";

// BargainItems on KUB Mainnet (chain 96)
const CONTRACT = "0x5557483cE567b0030E941cEA7634D0F08F3dDEcF";
const KUB_MAINNET = {
  chainId: "0x60", // 96
  chainName: "KUB Mainnet",
  rpcUrls: ["https://rpc.kubchain.io"],
  nativeCurrency: { name: "KUB", symbol: "KUB", decimals: 18 },
  blockExplorerUrls: ["https://kubscan.com"],
};
const ABI = [
  "function claim(uint8 item)",
  "function owned(address who) view returns (bool[])",
];

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids);
  return node;
};
let bob = 0, lastMood, lastItemFile, state, lastDiff = "easy", lastIdx = 0, contract, account, watching = false, claiming = false;

// ---------- saved in this browser: tutorial done, today's free rerolls, and the save (BAR, items, equipment) ----------
const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: nothing is saved */ } },
};
const FREE_REROLLS = 3;
const today = () => new Date().toLocaleDateString("en-CA"); // local date, so it resets at the player's midnight
const rerollsUsed = () => { const r = store.get("rerolls", {}); return r.day === today() ? r.used : 0; };
let save = cleanSave(store.get("save", null));
function commit(next) { save = next; store.set("save", save); showBar(); }
const showBar = () => { $("worldbar").textContent = `${save.bar} BAR`; };
showBar();

// ---------- screens ----------
function showMenu() { stopWorld(); $("shop").hidden = true; $("menu").hidden = false; $("menu").classList.remove("scene"); window.restartFlies?.(); closePicker(); }
function showShop() { stopWorld(); $("winfx").hidden = true; lastStatus = "playing"; lastSay = ""; lastMoodText = ""; lastPrice = ""; lastW = 0; busy = false; shown = null; $("bar").style.width = "0%"; void $("bar").offsetWidth; $("menu").hidden = true; $("shop").hidden = false; closePicker(); window.scrollTo(0, 0); }

const FLAVOUR = { easy: "A gentle haggle.", normal: "Suue digs in her heels.", hard: "Suue guards every coin." };
function drawPicker() {
  const stock = dailyStock(today(), rerollsUsed());
  const cards = Object.entries(DIFFICULTY).map(([d, { need, ceil }], n) => el("div", { className: "diffcard", style: `--i:${n}` },
    el("strong", { textContent: d[0].toUpperCase() + d.slice(1) }),
    el("small", { textContent: `${FLAVOUR[d]} Price must fall ${need}%. Item quality up to ${ceil}%.` }),
    el("div", { className: "stock" }, ...stock[d].map((idx) => {
      const [name, price] = ITEMS[d][idx];
      return el("button", { className: "stockitem", title: `Starting price ${price} gold`, onclick: () => startMatch(d, idx) },
        pngSprite(itemFile(name)), el("span", { textContent: name }));
    }))));
  $("cards").replaceChildren(...cards);
  const left = FREE_REROLLS - rerollsUsed();
  $("reroll").disabled = left <= 0;
  $("rerollnote").textContent = left > 0 ? `${left} free ${left === 1 ? "try" : "tries"} left today` : "No free tries left. Come back tomorrow.";
}
function openPicker() {
  $("overlay").hidden = false;
  drawPicker();
  $("cards").querySelector("button").focus();
}
function closePicker() { $("overlay").hidden = true; $("menu").classList.remove("enter"); $("doorwrap").classList.remove("open"); }
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("overlay").hidden) closePicker(); });
$("overlay").addEventListener("click", (e) => { if (e.target === $("overlay")) closePicker(); });
$("closepick").onclick = closePicker;
$("reroll").onclick = () => {
  if (rerollsUsed() >= FREE_REROLLS) return;
  store.set("rerolls", { day: today(), used: rerollsUsed() + 1 });
  drawPicker();
};

// ---------- starting a match ----------
// shortcut: the old tutorial taught the old rules and is gone (see git 8e62459); rewrite it with card-locking.
function startMatch(diff, idx) {
  const [name, price] = ITEMS[diff][idx];
  const worn = equippedItems(save);
  state = newGame(name, price, diff, Math.random, worn);
  state.perkTexts = worn.map((it) => perkText(ITEM_NAMES[it.id], it.q));
  lastDiff = diff; lastIdx = idx;
  if (!claiming) $("chain").textContent = "";
  showShop(); draw();
  sfx("voice-hello");
}
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
// Sound effects and Suue's voice: mp3 files in sounds/ (see SOUNDS.md). A missing file stays silent.
let muted = store.get("muted", false);
const bank = {};
function sfx(name) {
  if (muted || bank[name] === false) return;
  const a = bank[name] ??= Object.assign(new Audio(`sounds/${name}.mp3`), { onerror: () => { bank[name] = false; } });
  a.currentTime = 0;
  a.play().catch(() => {});
}
const showMute = () => { $("mute").textContent = muted ? "Sound off" : "Sound on"; $("mute").setAttribute("aria-pressed", String(muted)); };
$("mute").onclick = () => { muted = !muted; store.set("muted", muted); showMute(); };
showMute();
// Start fades to black and wakes you up in your house
$("start").onclick = () => {
  $("start").disabled = true;
  fadeThen(() => { $("start").disabled = false; startWorld("house", "start"); });
};
document.addEventListener("click", (e) => {
  const b = e.target.closest(".btn");
  if (b && !b.disabled) { sfx("click"); b.classList.remove("clicked"); void b.offsetWidth; b.classList.add("clicked"); }
});
$("menuBtn").onclick = () => startWorld("shop", "counter");
$("choose").onclick = openPicker;
$("again").onclick = () => startMatch(lastDiff, lastIdx);

const MOOD_SAY = {
  calm: "Good day, traveller. What brings you to my shop?",
  cheerful: "Ha! The sun is bright and my purse is light. Let us trade!",
  greedy: "Gold, gold, gold... go on, tell me what you can pay.",
  grumpy: "Hmph. Be quick, I have no time for idle chatter.",
  suspicious: "I know that look. You are hiding something, are you not?",
  lonely: "The shop is so quiet today... stay a while, will you?",
  generous: "I feel kind today. Perhaps I can spare a little.",
  proud: "Only the finest wares stand in my shop. Mind your tone.",
};
function suueLine(s) {
  if (s.status === "won") return "Hmph. Fine, take it, and tell no one how little I got for it.";
  if (s.status === "lost") return "Away with you! Come back when you have learned to haggle.";
  return MOOD_SAY[s.mood];
}

// ---------- drawing the shop ----------
// Text types out letter by letter, pausing at punctuation; screen readers get the whole line at once.
// Returns { typing, finish() }: finish shows the rest of the line at once. blip = a tick sound per letter. done runs when the whole line is shown.
const typers = new Map();
function say(node, text, { blip = false, done } = {}) {
  clearTimeout(typers.get(node)?.timer);
  const shown = el("span", { ariaHidden: "true" });
  node.replaceChildren(el("span", { className: "sr", textContent: text }), shown);
  const t = { timer: 0, typing: true };
  t.finish = () => { clearTimeout(t.timer); shown.textContent = text; if (t.typing) { t.typing = false; done?.(); } };
  typers.set(node, t);
  if (reduced || !text) { t.finish(); return t; }
  let n = 0;
  const next = () => {
    shown.textContent = text.slice(0, ++n);
    if (blip && /\w/.test(text[n - 1])) sfx("blip");
    if (n >= text.length) return t.finish();
    t.timer = setTimeout(next, delayAfter(text, n));
  };
  next();
  return t;
}
let lastSay = "", lastMoodText = "", lastPrice = "";
function renderStage() { drawStage($("stage"), lastMood, lastItemFile, bob); }
// redraws every 150 ms for the candle flames; Suue bobs every 5th redraw (700 ms when motion is reduced)
let beat = 0;
setInterval(() => { if (!$("shop").hidden && lastMood) { if (++beat % 5 === 0 || reduced) bob = bob ? 0 : 1; renderStage(); } }, reduced ? 700 : 150);

// Conditions the effect list hides: [text, text when it cannot work now, test for that]
const needTrust = (n, fail) => [`needs ${n}% trust`, fail, (s) => s.trust < n];
const CARD_COND = {
  bluff: ["needs 34% trust", "caught now", (s) => s.trust < 34 || (s.mood === "suspicious" && knowsTaste(save, s.mood, "bluff"))],
  recover: needTrust(20, "needs 20% trust"),
  "slow recover": needTrust(20, "needs 20% trust"),
  double: ["needs 2 action cards", "needs 2 action cards", (s) => s.hand.filter((c) => isAction(c.name) && c.id !== s.locked).length < 2],
};
// The numbers come from the rules (cardEffect), so perks show up on the cards. They are read as if she were calm, so the mood
// is not given away, until the player has found out how this mood takes the card's tone.
function cardFx(s, name) {
  if (!isAction(name)) return [];
  const effect = (mood) => cardEffect({ ...s, mood }, name), signed = (n) => `${n > 0 ? "+" : ""}${n}%`;
  const lines = (e, patience) => [
    e.price && ["price", `-${e.price}% price`],
    e.trust && ["trust", `${signed(e.trust)} trust`],
    patience || e.patience ? ["patience", patience ?? `${signed(e.patience)} patience`] : ["patience free", "no patience cost"],
  ].filter(Boolean);
  const calm = effect("calm"), known = knowsTaste(save, s.mood, name);
  // Flirtatious does nothing good in the wrong mood, so show both outcomes. Neither depends on her mood now.
  if (name === "flirtatious" && !known) { const hit = effect("cheerful"); return [["warn", "right mood:"], ...lines(hit).filter(([k]) => !k.startsWith("patience")), ["patience", `else ${signed(calm.patience)} patience`]]; }
  if (name === "recover" && !calm.patience) return lines(calm, "patience full");
  if (name === "slow recover") return lines(calm, `+${REGEN}% patience x${REGEN_TURNS} turns`);
  return lines(known ? effect(s.mood) : calm);
}
// The tone under a card's title, with an arrow once the player knows this mood likes or dislikes it
function toneTag(s, name) {
  const taste = knowsTaste(save, s.mood, name) ? tasteOf(s, name) : 1;
  const arrow = taste === 1 ? [] : [el("span", { className: taste === LIKED ? "liked" : "disliked", ariaHidden: "true", textContent: taste === LIKED ? " \u25b2" : " \u25bc" }),
    el("span", { className: "sr", textContent: taste === LIKED ? ", she likes this" : ", she dislikes this" })];
  return el("span", { className: `ctone tone-${TONE[name]}` }, TONE[name], ...arrow);
}
let busy = false, lastW = 0, lastStatus = "playing", shown = null;   // shown = ids of the cards on screen, so only new ones slide in

// Every move goes through here. With a card node, the card burns up first.
function act(move, node) {
  if (busy) return;
  busy = true;
  const match = state;
  const run = () => {
    if (state !== match) return;   // a new match started while the card was burning
    move(state);
    if (state.status === "won" && !state.prize) {   // a win pays once: BAR and one copy of the item with its rolled quality
      state.prize = winPrize(state);
      commit(addItem({ ...save, bar: save.bar + state.prize.bar }, ITEM_NAMES.indexOf(state.item.name), state.prize.q));
    }
    busy = false; draw();
  };
  if (!node) return run();
  node.classList.add("burn");
  sfx("burn");
  setTimeout(() => { run(); sfx("slide"); }, reduced ? 0 : 520);
}

function cardButton(s, c, i, count) {
  const picking = s.phase === "keep" || s.phase === "hehe";
  const enabled = s.status === "playing" && (picking || canPlay(s, c));
  const cond = CARD_COND[c.name], fails = cond?.[2](s), mid = (count - 1) / 2;
  const locked = c.id === s.locked ? " (locked)" : "";
  const fresh = !shown ? " deal" : shown.has(c.id) ? "" : " fresh";
  return el("button", {
    className: "card" + (isAction(c.name) ? "" : " utility") + fresh,
    disabled: !enabled, title: CARD_HELP[c.name], style: `--i:${i};--rot:${(i - mid) * 4}deg;--drop:${Math.abs(i - mid) * 6}px`,
    onclick: (e) => act((m) => {
      if (picking) return pickCard(m, c.id);
      const mood = m.mood;   // playing the card may end the turn and change it
      play(m, c.id);
      commit(discover(save, c.name, mood));   // what it stirred, and how she took it, show on cards from now on
    }, s.phase === "keep" ? null : e.currentTarget),
  }, el("span", { className: "ctitle" }, c.name + locked, ...(TONE[c.name] ? [toneTag(s, c.name)] : [])), el("span", { className: "cart" }, pngSprite(cardFile(c.name))),
  el("span", { className: "cdesc", textContent: CARD_HELP[c.name] }), el("span", { className: "cfx" }, ...cardFx(s, c.name).map(([k, t]) => el("span", { className: `fx fx-${k}`, textContent: t })),
    ...(cond ? [el("span", { className: `fx ${fails ? "fx-fail" : "fx-warn"}`, textContent: fails ? cond[1] : cond[0] })] : []),
    ...(save.seen.includes(c.name) ? [el("span", { className: "fx fx-stir", textContent: `stirs ${PUSH[c.name]}` })] : [])));
}

// What just happened, what Suue is up to, and what the player can do now
function turnText(s) {
  const lines = [...s.news];
  lines.push(s.coming ? "Suue is preparing something. It lands after your action." : "Suue is not preparing anything this turn.");
  if (s.trap) lines.push("Trap set: Block is waiting for her next card.");
  if (s.trust > 1) lines.push(`Trust: your price drops are +${Math.round(100 * trustBoost(s.trust))}%.`);
  if (s.boost) lines.push("Sacrifice: your next price drop is +50%.");
  if (s.clocks) lines.push(`Clocks ticking: ${s.clocks} turns left.`);
  if (s.cures) lines.push(`Antidote doses left: ${s.cures}.`);
  const left = UTILITY_LIMIT - s.utilityUsed;
  lines.push({
    draw: `Draw phase: up to ${left} more trap or utility ${left === 1 ? "card" : "cards"}.`,
    action: s.actions === 2 ? "Action phase: play 2 action cards." : "Action phase: play an action card.",
    keep: "Look: choose one card to keep.",
    peek: `Read: these are Suue's cards${s.coming ? ", and the marked one is next" : ""}. Press Confirm when done.`,
    hehe: "Hehe: choose a card to swap for Awkward silence.",
  }[s.phase]);
  return lines.join("\n");
}
function phaseButtons(s) {
  const btn = (label, move, props = {}) => el("button", { className: "btn", onclick: () => act(move), ...props }, ...[].concat(label));
  const long = (textContent) => el("span", { className: "long", textContent });
  if (s.phase === "draw") return [btn([long("Go to "), "action", long(" phase")], endDraw), btn(["Draw ", long("1 ("), `-${DRAW_COST}%`, long(" patience)")], buyDraw, { className: "btn quiet", disabled: !canBuyDraw(s) })];
  if (s.phase === "action") return [btn("Wait", waitTurn, { className: "btn quiet" })];
  return [];
}

function meter(id, value, max) {
  const n = Math.max(0, value);
  $(id).style.width = `${Math.min(100, 100 * n / max)}%`;
  $(`${id}text`).textContent = `${n}%`;
  $(`${id}bar`).setAttribute("aria-valuenow", n);
  if (id === "patience") $(`${id}bar`).setAttribute("aria-valuemax", max);
}
function draw() {
  const s = state;
  const playing = s.status === "playing", price = gold(s);
  lastMood = s.status === "won" ? "cheerful" : s.status === "lost" ? "grumpy" : s.mood;   // she has no won/lost images, so she borrows two moods
  lastItemFile = itemFile(s.item.name); renderStage();
  $("stage").setAttribute("aria-label", `Suue behind her counter, ${playing ? s.mood : s.status === "won" ? "pleased" : "annoyed"}`);
  $("goal").textContent = `Turn ${s.turn}. ${s.item.name}: get it down to ${s.item.target} gold or less.`;
  if (lastPrice !== "" && Number(lastPrice) > price) sfx("coins");
  if (s.status !== lastStatus && !playing) { sfx(s.status === "won" ? "win" : "lose"); setTimeout(() => sfx(s.status === "won" ? "voice-win" : "voice-lose"), 900); }
  if (s.status === "won") { if (lastStatus !== "won") $("winitem").replaceChildren(pngSprite(lastItemFile)); $("winfx").hidden = false; }
  else $("winfx").hidden = true;
  lastStatus = s.status;
  if (lastPrice !== "" && lastPrice !== String(price)) { $("price").classList.remove("bump"); void $("price").offsetWidth; $("price").classList.add("bump"); }
  lastPrice = $("price").textContent = String(price);   // a string, so the compare above only sees real changes
  const w = Math.max(0, Math.min(100, 100 * (s.item.price - price) / (s.item.price - s.item.target)));
  if (w > lastW) { $("bar").classList.remove("grow"); void $("bar").offsetWidth; $("bar").classList.add("grow"); }
  lastW = w; $("bar").style.width = w + "%";
  meter("patience", s.patience, s.max);
  meter("trust", s.trust, 100);
  const line = suueLine(s);
  if (line !== lastSay) { lastSay = line; say($("say"), line); $("saywrap").classList.remove("pop"); void $("saywrap").offsetWidth; $("saywrap").classList.add("pop"); }
  const mood = !playing ? "* The haggling is over." : [MOOD_HINT[s.mood], ...stirHints(s)].map((t) => `* ${t}`).join("\n");
  if (mood !== lastMoodText) { lastMoodText = mood; say($("mood"), mood); }   // only retype when it changes
  $("turn").hidden = !playing;
  $("turn").textContent = playing ? turnText(s) : "";
  $("perkbox").hidden = !playing || !s.perkTexts.length;
  $("perksum").textContent = `Your perks (${s.perkTexts.length})`;
  $("perks").textContent = s.perkTexts.join(" ");
  $("deck").replaceChildren(el("span", { className: "long", textContent: "Cards left in " }), `deck: ${s.deck.length}`);
  $("result").className = playing ? "" : s.status;
  $("result").textContent = { won: `Sold! The ${s.item.name} is yours for ${price} gold. Quality ${s.prize?.q}%, +${s.prize?.bar} BAR${s.prize?.bonus ? ` (${s.prize.bonus} bonus for high trust)` : ""}.`,
    lost: "Suue throws you out of the shop. Try another match.", playing: "" }[s.status];
  $("tally").hidden = playing;
  $("tally").textContent = `Turns: ${s.turn}. Draw 1 pressed: ${s.draws}. Utility and trap cards played: ${s.utility}. Cards left in hand: ${s.hand.length}.`;
  $("claim").hidden = s.status !== "won";
  $("after").hidden = playing;
  if (!playing) $("result").scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });   // on a phone the result may be scrolled out of sight

  // redrawing drops keyboard focus, so put it back on something usable
  const hadFocus = ["hand", "acts", "suuehand"].some((id) => $(id).contains(document.activeElement));
  const peek = s.phase === "peek", next = s.suueHand.indexOf(s.coming);   // Read marks the card she is about to play
  $("suuehand").hidden = !playing;
  $("suuehand").classList.toggle("peek", peek);
  $("suuehand").setAttribute("aria-label", peek ? "Suue's cards" : "Suue's hand: 3 cards, face down");
  $("suuehand").replaceChildren(...s.suueHand.map((name, i) => (peek
    ? el("div", { className: i === next ? "scard next" : "scard", style: `--i:${i}` }, el("span", { className: "ctitle", textContent: name }), ...(i === next ? [el("b", { textContent: "Next" })] : []), el("span", { textContent: SUUE_CARDS[name] }))
    : el("div", { className: "scard" }))), ...(peek ? [el("button", { className: "btn", textContent: "Confirm", onclick: () => act(endPeek) })] : []));
  const cards = s.phase === "keep" ? s.seen : s.hand;
  $("hand").replaceChildren(...cards.map((c, i) => cardButton(s, c, i, cards.length)));
  shown = new Set(s.hand.map((c) => c.id));
  $("acts").replaceChildren(...(playing ? phaseButtons(s) : []));
  if (peek) $("suuehand").querySelector("button").focus({ preventScroll: true });
  else if (hadFocus) (document.querySelector("#hand button:enabled, #acts button:enabled") ?? $("again")).focus({ preventScroll: true });
  $("log").replaceChildren(...s.log.map((t) => el("li", { textContent: t })));
}

// ---------- your items: equip, sell, buy slots, save code ----------
const ITEM_INFO = {
  "Rusty sword": "Pitted and dull, but it still remembers a hundred small fights.",
  Antidote: "A bitter green draught that sends most poisons packing.",
  "Herb bundle": "Dried herbs tied with twine. Smells like a calmer day.",
  "Clay pot": "A sturdy pot, fired in a village kiln. Holds stew or secrets.",
  "Iron dagger": "A plain, honest blade with a worn leather grip.",
  "Wolf hide": "A thick grey pelt. Warm, heavy and a little proud.",
  "Blue dye": "Deep blue, ground from rare flowers. It stains everything it loves.",
  "Preserved plums": "Sweet, sticky and sealed in a jar since last autumn.",
  "Steel helmet": "Polished steel with a dent from a story its owner never tells.",
  "Painted vase": "Hand-painted with tiny birds. Suue pretends not to care about it.",
  "Crimson dye": "A red so rich that nobles argue over it.",
  "Fire resistant potion": "Drink it and flames lose interest in you for a while.",
};
function drawInv() {
  const worn = new Set(save.equipped), cost = slotCost(save);
  $("collstatus").textContent = `${save.bar} BAR. Equipped ${save.equipped.length} of ${save.slots} slots; equipped items change the rules in your haggles, one of each kind.`;
  $("buyslot").hidden = cost === undefined;
  $("buyslot").textContent = `Buy a slot (${cost} BAR)`;
  $("buyslot").disabled = save.bar < cost;
  const rows = [...save.inv].sort((a, b) => worn.has(b.uid) - worn.has(a.uid) || b.q - a.q).map((it) => {
    const name = ITEM_NAMES[it.id], on = worn.has(it.uid), price = sellValue(it.id, it.q);
    const twin = !on && equippedItems(save).some((w) => w.id === it.id);   // another copy is equipped: this one would replace it
    const sell = el("button", { className: "btn quiet", textContent: `Sell +${price}`, onclick: () => {
      if (sell.dataset.sure) { commit(sellItem(save, it.uid)); drawInv(); return; }
      sell.dataset.sure = "1"; sell.textContent = "Sure?";
    } });
    return el("li", { className: on ? "on" : "" }, pngSprite(itemFile(name)),
      el("div", { className: "what", title: ITEM_INFO[name] }, el("b", { textContent: `${name} ${it.q}%` }), el("span", { textContent: perkText(name, it.q) })),
      el("div", { className: "acts" },
        el("button", { className: "btn", textContent: on ? "Unequip" : twin ? "Swap in" : "Equip", disabled: !on && !twin && save.equipped.length >= save.slots, onclick: () => { commit(toggleEquip(save, it.uid)); drawInv(); } }), sell));
  });
  $("inv").replaceChildren(...(rows.length ? rows : [el("li", { textContent: "No items yet. Win one from Suue." })]));
}
$("buyslot").onclick = () => { commit(buySlot(save)); drawInv(); };
$("copycode").onclick = async () => {
  $("code").value = saveCode(save, store.get("tutorialDone", false));
  $("code").select();
  try { await navigator.clipboard.writeText($("code").value); $("codemsg").textContent = "Copied. Keep it somewhere safe."; }
  catch { $("codemsg").textContent = "Select the code above and copy it yourself."; }
};
let loadArmed = false;
$("loadcode").onclick = () => {
  const got = readCode($("code").value);
  if (!got) { loadArmed = false; $("codemsg").textContent = "That is not a save code."; return; }
  if (!loadArmed) { loadArmed = true; $("codemsg").textContent = "This replaces your current items and BAR. Press Load again to confirm."; return; }
  loadArmed = false;
  store.set("tutorialDone", got.tutorialDone);
  commit(got.save); drawInv();
  $("codemsg").textContent = "Loaded.";
};
$("code").oninput = () => { loadArmed = false; };
// Reset needs two presses. It keeps only the sound setting.
let resetArmed = false;
const disarmReset = () => { resetArmed = false; $("resetbtn").textContent = "Reset progress"; };
$("resetbtn").onclick = () => {
  if (!resetArmed) { resetArmed = true; $("resetbtn").textContent = "Press again to erase everything"; return; }
  disarmReset();
  store.set("tutorialDone", false); store.set("rerolls", {});
  commit(newSave());
  introShown = false;
  closeColl();
  fadeThen(() => startWorld("house", "start"));
};

// ---------- the walking world ----------
let world, raf = 0, lastT = 0, fading = false, talking = null, introShown = false, joy = { x: 0, y: 0 };
const keys = new Set(), bubbles = {}, touch = matchMedia("(pointer: coarse)").matches;
const overlayOpen = () => !$("collview").hidden || !$("overlay").hidden;

function fadeThen(fn) {   // fade to black, switch, fade back
  if (fading) return;
  fading = true;
  $("fade").classList.add("on");
  setTimeout(() => { fn(); $("fade").classList.remove("on"); fading = false; }, reduced ? 0 : 550);
}
function startWorld(mapId, spawn) {
  world = world ? enter(world, mapId, spawn) : createWorld(mapId, spawn);
  $("bubbles").replaceChildren();
  for (const k of Object.keys(bubbles)) delete bubbles[k];
  $("map").setAttribute("aria-label", { house: "Your house", street: "The street outside your house", shop: "Inside Suue's shop" }[mapId]);
  $("menu").hidden = true; $("menu").classList.remove("scene"); $("shop").hidden = true; $("world").hidden = false;
  closePicker(); showBar(); window.scrollTo(0, 0);
  lastT = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
  if (mapId === "house" && spawn === "start" && !introShown && !store.get("tutorialDone", false)) {
    introShown = true;
    dialogue([{ who: "", text: "Another quiet morning. Suue's shop is just down the street from your front door. Maybe she has something worth haggling for." }]);
  }
}
// Leaving the world also ends any open dialogue, or its box would stay over the menu and its end-of-talk step would still run
function stopWorld() { cancelAnimationFrame(raf); $("world").hidden = true; talking = null; $("talk").hidden = true; }

// Put a label over the map at x,y (map pixels), kept inside the screen even on a narrow phone
function place(node, x, y) {
  const w = $("map").clientWidth, half = node.offsetWidth / 2;
  node.style.left = Math.max(half, Math.min(w - half, (x / W) * w)) + "px";
  node.style.top = (y / H) * 100 + "%";
}
function tick(now) {
  const dt = (now - lastT) / 1000; lastT = now;
  const paused = !!talking || fading || overlayOpen();
  const k = (...names) => names.some((n) => keys.has(n));
  const dx = (k("d", "arrowright") - k("a", "arrowleft")) || joy.x, dy = (k("s", "arrowdown") - k("w", "arrowup")) || joy.y;
  step(world, { dx, dy }, dt, Math.random, paused);
  drawWorld($("map"), world);
  for (const n of world.npcs) {
    const b = bubbles[n.id] ??= $("bubbles").appendChild(el("div", { className: "bubble", hidden: true }));
    const text = n.hold ? "" : n.say;
    b.hidden = !text;
    if (text && b.textContent !== text) b.textContent = text;
    place(b, n.x, n.y - 16);
  }
  const near = paused ? null : nearest(world), p = $("prompt");
  p.hidden = !near;
  if (near) { p.textContent = (touch ? "" : "E: ") + near.prompt; place(p, near.x, near.y - 14); }
  raf = requestAnimationFrame(tick);
}

// A box of lines at the bottom of the screen. A line is { who, text, face } (who "" is narration; a face adds the portrait box),
// { choice: [{ text, then: [lines] }] } (the player answers) or { run: fn }. Click, E, Space or Enter moves on or picks;
// while a line is typing it shows the rest at once; up and down move between answers.
function dialogue(lines, done = () => {}) {
  talking = { queue: [...lines], done, typing: null, opts: null, pick: 0 };
  $("talk").hidden = false;
  nextLine();
}
const markPick = () => [...$("choices").children].forEach((li, i) => li.classList.toggle("sel", i === talking.pick));
function nextLine() {
  const l = talking.queue.shift();
  if (!l) { const { done } = talking; talking = null; $("talk").hidden = true; return done(); }
  if (l.run) { l.run(); return nextLine(); }
  const who = l.choice ? "You" : l.who;
  $("more").hidden = true;
  $("talkwho").textContent = who; $("talkwho").hidden = !who;
  $("portrait").hidden = !l.face;
  if (l.face) portrait($("face"), l.face); // shortcut: only Suue has portraits, give each shopkeeper theirs when they arrive
  $("choices").hidden = !l.choice; $("talktext").hidden = !!l.choice;
  talking.opts = l.choice ?? null; talking.pick = 0;
  if (l.choice) {
    $("choices").replaceChildren(...l.choice.map((o, i) => el("li", { textContent: o.text,
      onpointerenter: () => { talking.pick = i; markPick(); }, onclick: (e) => { e.stopPropagation(); talking.pick = i; choose(); } })));
    markPick();
  } else {
    // The box never grows: text that does not fit in 2 lines (3 for narration) goes on to the next page, which ends this one with "-"
    const box = $("talktext"), rows = who ? 2 : 3, lh = parseFloat(getComputedStyle(box).lineHeight);
    const fits = (s) => { box.textContent = s; return Math.round(box.offsetHeight / lh) <= rows; };
    const [first, ...rest] = paginate(l.text, fits);
    talking.queue.unshift(...rest.map((text) => ({ ...l, text })));
    talking.typing = say(box, first, { blip: true, done: () => { if (talking) $("more").hidden = false; } });
  }
}
function choose() {
  const o = talking.opts[talking.pick];
  talking.opts = null; talking.queue.unshift(...(o.then ?? []));
  nextLine();
}
function advance() {
  if (talking.opts) return choose();
  if (talking.typing?.typing) return talking.typing.finish();
  nextLine();
}
$("talk").onclick = advance;

function interact() {
  if (talking) return advance();
  if ($("world").hidden || fading || overlayOpen()) return;
  const t = nearest(world);
  if (!t) return;
  if (t.id === "suue" && t.kind === "npc") return talkToSuue();
  if (t.kind === "npc") {
    const n = world.npcs.find((o) => o.id === t.id);
    Object.assign(n, { hold: true, say: "", mode: n.mode === "chat" ? "idle" : n.mode, cool: 10 });
    dialogue([{ choice: [{ text: `Greet ${n.name}`, then: [{ who: n.name, text: talk(n) }] }] }], () => { n.hold = false; n.timer = 1; });
  } else if (t.id === "chest") openItems();
  else if (t.id === "leave") fadeThen(() => startWorld("street", "home"));
  else if (t.id === "home") fadeThen(() => startWorld("house", "door"));
  else if (t.id === "suue") enterShop();
  else if (t.id === "outshop") fadeThen(() => startWorld("street", "shop"));
}

// Suue's speech and your lines. face = the mood whose portrait is shown.
const S = (text, face = "calm") => ({ who: "Suue", text, face }), Y = (text) => ({ who: "You", text });
const OPENING = [
  S("Welcome, traveller! My name is Suue, nice to meet you! Anything catch your eye?", "cheerful"),
  { choice: [
    { text: "Greet her", then: [Y("Hello, I would like-")] },
    { text: "Say nothing", then: [S("Cat got your tongue? Never mind, I know just what you need.", "greedy")] },
  ] },
  S("Looking at your outfit, here is my recommendation: a legendary sword forged from the fangs of the dragon of the south!", "greedy"),
  S("I will cut you a deal since you are a first-time customer. You can have it for only 9,999 gold coins! That is a steal, right?!", "cheerful"),
  Y("Err... I will take it?"),
  S("How are you this gullible... Do you not know how to bargain with a vendor?", "grumpy"),
  Y("Bargain..?"),
  S("Did you get born yesterday or something? ...Fine. I will teach you how to bargain, so you do not get scammed elsewhere.", "grumpy"),
  { choice: [
    { text: "Teach me", then: [S("Another day. I have changed my ways of late, so watch the cards and learn as you go.")] },
    { text: "I can haggle already", then: [Y("I can haggle already, thank you."), S("Oh? We shall see. Do not come crying to me when you lose.", "grumpy")] },
  ] },
  S("You better buy something afterwards, okay?!"),
];
// Walking up to Suue: the first time she gives her opening speech; after that a greeting, and you choose to browse or not
const GREETINGS = ["Welcome back! What shall we haggle over today?", "Ah, my favourite customer. Or my most stubborn one.", "Have a look around. Nothing here is cheap, mind you."];
function talkToSuue() {
  if (!store.get("tutorialDone", false)) {
    return dialogue(OPENING, () => { store.set("tutorialDone", true); openPicker(); });   // the key now means "opening story seen"
  }
  dialogue([S(GREETINGS[Math.floor(Math.random() * GREETINGS.length)], "cheerful"), { choice: [
    { text: "Browse the shop", then: [{ run: openPicker }] },
    { text: "Just looking around", then: [S("Suit yourself. Call out if something catches your eye.")] },
  ] }]);
}
// Through Suue's door: it swings open on the shop front, then you are standing just inside
function enterShop() {
  stopWorld();
  $("menu").classList.remove("enter"); $("doorwrap").classList.remove("open"); $("menu").classList.add("scene"); $("menu").hidden = false;
  const inside = () => fadeThen(() => startWorld("shop", "door"));
  sfx("door");
  if (reduced) return inside();
  $("doorwrap").classList.add("open");
  setTimeout(() => $("menu").classList.add("enter"), 700);
  setTimeout(inside, 1350);
}

const MOVE_KEYS = ["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"];
document.addEventListener("keydown", (e) => {
  if ((!talking && $("world").hidden) || overlayOpen() || e.target.closest?.("textarea, input")) return;
  const key = e.key.toLowerCase();
  if (talking?.opts && ["w", "s", "arrowup", "arrowdown"].includes(key)) {
    e.preventDefault();
    talking.pick = (talking.pick + (key === "s" || key === "arrowdown" ? 1 : talking.opts.length - 1)) % talking.opts.length;
    markPick();
  } else if (["e", " ", "enter"].includes(key)) { e.preventDefault(); if (!e.repeat) interact(); }
  else if (MOVE_KEYS.includes(key)) { e.preventDefault(); keys.add(key); }
});
document.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
addEventListener("blur", () => keys.clear());
$("worldmenu").onclick = showMenu;
$("act").addEventListener("pointerdown", (e) => { e.preventDefault(); interact(); });
const moveJoy = (e) => {
  const r = $("joy").getBoundingClientRect();
  let x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
  const len = Math.hypot(x, y);
  if (len > 1) { x /= len; y /= len; }
  joy = len < 0.25 ? { x: 0, y: 0 } : { x, y };
  $("knob").style.transform = `translate(${x * 40}px, ${y * 40}px)`;
};
const endJoy = () => { joy = { x: 0, y: 0 }; $("knob").style.transform = ""; };
$("joy").addEventListener("pointerdown", (e) => { $("joy").setPointerCapture(e.pointerId); moveJoy(e); });
$("joy").addEventListener("pointermove", (e) => { if ($("joy").hasPointerCapture(e.pointerId)) moveJoy(e); });
$("joy").addEventListener("pointerup", endJoy);
$("joy").addEventListener("pointercancel", endJoy);

// Connect MetaMask to KUB Mainnet the first time it is needed
async function connect() {
  if (contract) return;
  if (!window.ethereum) throw new Error("MetaMask not found in this browser.");
  const { BrowserProvider, Contract } = await import("https://cdn.jsdelivr.net/npm/ethers@6.13.5/+esm");
  await ethereum.request({ method: "eth_requestAccounts" });
  await ethereum.request({ method: "wallet_addEthereumChain", params: [KUB_MAINNET] }); // adds and switches
  const signer = await new BrowserProvider(ethereum).getSigner();
  contract = new Contract(CONTRACT, ABI, signer);
  account = signer.address;
  if (!watching) { // a different account or network means the old signer is wrong: connect again on the next claim
    watching = true;
    for (const ev of ["accountsChanged", "chainChanged"]) ethereum.on(ev, () => { contract = account = undefined; });
  }
}

// Run a wallet or chain action and show any failure on the page
async function run(message, action) {
  $("chain").textContent = message;
  try { $("chain").textContent = await action(); }
  catch (e) { $("chain").textContent = "Failed: " + (e.reason || e.shortMessage || e.message); }
}

// ---------- opening and closing the items screen, and claiming ----------
const closeColl = () => { $("collview").hidden = true; };
function openItems() { disarmReset(); $("collview").hidden = false; $("codemsg").textContent = ""; loadArmed = false; drawInv(); $("closecoll").focus(); }
$("collect").onclick = openItems;
$("closecoll").onclick = closeColl;
$("collview").addEventListener("click", (e) => { if (e.target === $("collview")) closeColl(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("collview").hidden) closeColl(); });

$("claim").onclick = async () => {
  if (claiming) return;
  claiming = true; $("claim").disabled = true;
  const match = state, item = match.item.name;   // a new match may start while we wait, so remember which one this claim is for
  await run("Confirm in MetaMask, then wait a few seconds...", async () => {
    await connect();
    const id = ITEM_NAMES.indexOf(item);
    if ((await contract.owned(account))[id]) { if (state === match) $("claim").hidden = true; return `This wallet has already claimed the ${item}.`; }
    const tx = await contract.claim(id);
    await tx.wait();
    if (state === match) $("claim").hidden = true;
    return `Claimed the ${item}! See it on KUB Scan: https://kubscan.com/tx/${tx.hash}`;
  });
  claiming = false; $("claim").disabled = false;
};

showPng($("door"), "art/ui/door.png", 42, 52);
showPng($("title"), "art/ui/title.png", 59, 14); showPng($("ribbon"), "art/ui/ribbon.png", 92, 17);
showPng($("backdrop"), "art/ui/backdrop.png", 160, 90);

// Fireflies drifting and blinking around the two wall lanterns (menu only; one still frame if motion is reduced)
{
  const c = $("flies"), ctx = c.getContext("2d");
  c.width = 160; c.height = 90;
  const lamps = [[34, 38], [126, 38]];
  const flies = lamps.flatMap(([x, y], l) => Array.from({ length: 7 }, (_, i) => ({ x, y, rx: 9 + (i * 5) % 8, ry: 7 + (i * 3) % 7, sp: 0.35 + ((i + l) % 4) * 0.12, ph: i * 1.9 + l, ph2: i * 2.7 })));
  const frame = (ms) => {
    ctx.clearRect(0, 0, 160, 90);
    const t = ms / 1000;
    for (const f of flies) {
      const x = Math.round(f.x + f.rx * Math.sin(t * f.sp + f.ph)), y = Math.round(f.y + f.ry * Math.cos(t * f.sp * 1.3 + f.ph2));
      const glow = 0.5 + 0.5 * Math.sin(t * 2.2 + f.ph * 3);
      firefly(ctx, x, y, glow);
    }
    if (!reduced && !$("menu").hidden) requestAnimationFrame(frame);
  };
  frame(0);
  window.restartFlies = () => { if (!reduced) requestAnimationFrame(frame); };
}
