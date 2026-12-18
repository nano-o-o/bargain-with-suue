# Bargain with Suue

A turn-based bargaining card game for **AI Arcade on KUB Chain**. You haggle with a shopkeeper, Suue, until the price of an item drops low enough before she runs out of patience. Win, and you can claim the item as an NFT on **KUB Mainnet**.

## How to play
- Walk around a small town (arrow keys or WASD on a computer, an on-screen joystick on a phone). Your house, the street and Suue's shop are all there to explore; talk to people and to Suue with E, Space or Enter.
- Talking to Suue at her counter starts a tutorial the first time, then lets you pick a difficulty (Easy, Normal, Hard) and an item from her daily stock.
- You hold 4 cards and play one per turn, then draw one. Cards lower the price, build or spend **trust**, and cost **patience**.
- Suue's mood changes every turn, and the next mood is shown ahead of time. Moods change what your cards do, so reading them is the strategy.
- Get the price down to the target before patience hits 0.
- A win gives you a copy of the item with a quality (1-100%) and some BAR (the game's coins). Each item has a perk that scales with its quality; equip up to 3 items (more slots can be bought with BAR) or sell them.
- Your items and BAR are saved in the browser; the items screen has a save code you can copy and paste.
- The game needs no wallet. MetaMask is only asked for when you press **Claim as NFT on KUB Mainnet**.

## On-chain (KUB Mainnet, chain ID 96)
- Contract: [`0x5557483cE567b0030E941cEA7634D0F08F3dDEcF`](https://kubscan.com/address/0x5557483cE567b0030E941cEA7634D0F08F3dDEcF)
- `BargainItems.sol` is a standard OpenZeppelin ERC-721. Winning an item lets the player mint one NFT for it. The item name is stored in the contract and exposed through the token's built-in metadata, so no image or file hosting is needed.
- Each wallet can claim each of the 12 items once.
- **Known limit:** the browser decides whether you won, so anyone could claim an item without playing. Next step: a small server that signs wins, and the contract only accepts signed claims.

## Built with AI
Built with Claude Code during the hackathon: the game rules and balance simulation, the page, the smart contract and its compile check, and the tests.

## Run it locally
```
node serve.js
```
Then open http://localhost:8000 (set `PORT` to use another port). Run the rule tests with `node bargain.test.mjs`.

## Files
- `index.html` the game page, controls, dialogue box and wallet code
- `bargain.js` the game rules, with no browser code so it can be tested
- `world.js` the walking world (maps, movement, townsfolk), also testable
- `typing.js` dialogue timing and paging
- `art.js` pixel art drawn in code and the loader for the PNG files
- `art/` the game's PNG art (items, cards, Suue's moods, the shop, menu, world tileset, interface frames), exported from `art.js`
- `export-art.html` rewrites those PNGs from the code art (start the server with `EXPORT_ART=1`)
- `sounds/` sound effects and voice lines (prompts in `SOUNDS.md`)
- `bargain.test.mjs` rule, art and world checks, plus a check that the contract and the game list the same items
- `BargainItems.sol` the NFT contract
- `serve.js` tiny local server
