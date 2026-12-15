// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts@5.1.0/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts@5.1.0/utils/Base64.sol";

// One NFT per item a player wins from Suue; the item number matches bargain.js.
// shortcut: anyone can call claim(), so a win is not verified; have a server sign wins before real prizes.
contract BargainItems is ERC721Enumerable {
    string[] public names;
    mapping(uint256 => uint8) public itemOf;                     // token id => item number
    mapping(address => mapping(uint8 => bool)) public claimed;   // one claim per item per wallet
    uint256 private nextId = 1;

    constructor() ERC721("Bargain Items", "BARG") {
        // Easy
        names.push("Rusty sword");
        names.push("Antidote");
        names.push("Herb bundle");
        names.push("Clay pot");
        // Normal
        names.push("Iron dagger");
        names.push("Wolf hide");
        names.push("Blue dye");
        names.push("Preserved plums");
        // Hard
        names.push("Steel helmet");
        names.push("Painted vase");
        names.push("Crimson dye");
        names.push("Fire resistant potion");
    }

    function claim(uint8 item) external {
        require(item < names.length, "no such item");
        require(!claimed[msg.sender][item], "already claimed");
        claimed[msg.sender][item] = true;
        itemOf[nextId] = item;
        _mint(msg.sender, nextId++);
    }

    // flags[i] is true if `who` currently owns item i (empty if they transferred it away)
    function owned(address who) external view returns (bool[] memory flags) {
        flags = new bool[](names.length);
        for (uint256 i = 0; i < balanceOf(who); i++) flags[itemOf[tokenOfOwnerByIndex(who, i)]] = true;
    }

    // Built-in metadata, so no image or file hosting is needed.
    function tokenURI(uint256 id) public view override returns (string memory) {
        _requireOwned(id);
        string memory json = string.concat(
            '{"name":"', names[itemOf[id]], '","description":"Won by bargaining with Suue."}'
        );
        return string.concat("data:application/json;base64,", Base64.encode(bytes(json)));
    }
}
