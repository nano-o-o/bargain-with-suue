# Bargain with Suue

A turn-based bargaining card game, first built for the **AI Arcade on KUB Chain** hackathon. You haggle with a shopkeeper, Suue, until the price of an item drops low enough before she runs out of patience. Win, and you can claim the item as an NFT on **KUB Mainnet**.

## How to play
- Walk around a small town (arrow keys or WASD on a computer, an on-screen joystick on a phone). Your house, the street and Suue's shop are all there to explore; talk to people and to Suue with E, Space or Enter.
- Talking to Suue at her counter gives her opening story the first time, then lets you pick a difficulty (Easy, Normal, Hard) and an item from her daily stock.
- The price must fall 39%, 45% or 50%. **Patience** and **trust** are percentages; patience drains every turn.
- One 28-card deck. You draw 2 cards a turn and can hold 7. Used cards are shuffled back in.
- Each turn: a **draw phase** (up to 3 utility or trap cards, plus one extra draw for 5% patience; you can skip it), then an **action phase** (1 action card, or wait). The more Suue trusts you, the more every price drop is worth.
- Every other turn Suue answers with a card of her own, such as locking one of yours or raising the price. You are warned. Her own 3 cards sit face down; **Read** turns them over and marks the one she is about to play, and a **Block** trap stops the one she plays.
- What you play sways her mood. You get hints about where it is heading, never the numbers, and her current mood is only described, so you work out what it does. Once you have played a card, it shows which mood it stirs. Suue also nudges her own mood toward one that suits her cards (she "mutters to herself"). Every bargaining card is friendly, pressure or business: each mood likes one tone (it works better) and dislikes another (it works worse and costs patience). Cards show their plain numbers until you have found out how a mood takes their tone; after that they show the real ones, with an arrow.
- Get the price down to the target before patience hits 0.
- A win gives you a copy of the item with a quality (1-100%) and some BAR (the game's coins). Each item has a perk that scales with its quality; equip up to 3 items, one of each kind (more slots can be bought with BAR) or sell them.
- Your items, BAR and the card moods you have found are saved in the browser; the items screen has a save code you can copy and paste.
- The game needs no wallet. MetaMask is only asked for when you press **Claim as NFT on KUB Mainnet**.
- On a phone you can play upright or sideways. Upright, your hand stays at the bottom of the screen; swipe it to see all your cards.

## On-chain (KUB Mainnet, chain ID 96)
- Contract: [`0x5557483cE567b0030E941cEA7634D0F08F3dDEcF`](https://kubscan.com/address/0x5557483cE567b0030E941cEA7634D0F08F3dDEcF)
- `BargainItems.sol` is a standard OpenZeppelin ERC-721. Winning an item lets the player mint one NFT for it. The item name is stored in the contract and exposed through the token's built-in metadata, so no image or file hosting is needed.
- Each wallet can claim each of the 12 items once.
- **Known limit:** the browser decides whether you won, so anyone could claim an item without playing. Fixing it needs a small server that signs wins and a new contract that only accepts signed claims (not built).

## Built with AI
Built with Claude Code, starting at the hackathon: the game rules and balance simulation, the page, the smart contract and its compile check, and the tests.

## Run it locally
```
node serve.js
```
Then open http://localhost:8000 (set `PORT` to use another port). Run the rule tests with `node bargain.test.mjs`.

## Files
- `index.html`, `style.css`, `ui.js` the game page: markup, looks, and the code for screens, controls, dialogue box and wallet
- `bargain.js` the game rules, with no browser code so it can be tested
- `world.js` the walking world (maps, movement, townsfolk), also testable
- `typing.js` dialogue timing and paging
- `art.js` loads and draws the PNG art
- `art/` the game's PNG art (items, cards, Suue's moods, the shop, menu, world tileset, interface frames)
- `sounds/` sound effects and voice lines (made with ElevenLabs)
- `bargain.test.mjs` rule and world checks, that every PNG exists, and that the contract and the game list the same items
- `BargainItems.sol` the NFT contract
- `serve.js` tiny local server
