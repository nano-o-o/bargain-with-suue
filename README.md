# Bargain with Suue

A turn-based bargaining card game for **AI Arcade on KUB Chain**. You haggle with a shopkeeper, Suue, until the price of an item drops low enough before she runs out of patience. Win, and you can claim the item as an NFT on **KUB Mainnet**.

## How to play
- Pick a difficulty (Easy, Normal, Hard) and an item.
- You hold 4 cards and play one per turn, then draw one. Cards lower the price, build or spend **trust**, and cost **patience**.
- Suue's mood changes every turn, and the next mood is shown ahead of time. Moods change what your cards do, so reading them is the strategy.
- Get the price down to the target before patience hits 0.
- The game needs no wallet. MetaMask is only asked for when you press **Claim as NFT on KUB Mainnet**.

## On-chain (KUB Mainnet, chain ID 96)
- Contract: [`0x5557483cE567b0030E941cEA7634D0F08F3dDEcF`](https://kubscan.com/address/0x5557483cE567b0030E941cEA7634D0F08F3dDEcF)
- `BargainItems.sol` is a standard OpenZeppelin ERC-721. Winning an item lets the player mint one NFT for it. The item name is stored in the contract and exposed through the token's built-in metadata, so no image or file hosting is needed.
- Each wallet can claim each of the 12 items once.
- The collection list in the game is read from the chain.
- **Known limit:** the browser decides whether you won, so anyone could claim an item without playing. Next step: a small server that signs wins, and the contract only accepts signed claims.

## Built with AI
Built with Claude Code during the hackathon: the game rules and balance simulation, the page, the smart contract and its compile check, and the tests.

## Run it locally
```
node serve.js
```
Then open http://localhost:8000 (set `PORT` to use another port). Run the rule tests with `node bargain.test.mjs`.

## Files
- `index.html` the game page and wallet code
- `bargain.js` the game rules, with no browser code so it can be tested
- `bargain.test.mjs` rule checks, plus a check that the contract and the game list the same items
- `BargainItems.sol` the NFT contract
- `serve.js` tiny local server
