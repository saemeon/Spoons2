// Sets of colours for the banner: what a text stands on, the text, and what goes around it. A new
// set is a new entry here.

"use strict"

/**
 * @typedef {{ grounds: string[], ink: string, trim: string }} Palette
 */

/** @type {Record<string, Palette>} */
const PALETTES = {
    party: { grounds: ["#d6336c", "#1c7ed6", "#2b8a3e", "#d9480f", "#7048c6"], ink: "#ffffff", trim: "#ffd43b" },
    pastel: { grounds: ["#ffd6e0", "#d0ebff", "#d3f9d8", "#fff3bf", "#e5dbff"], ink: "#40455c", trim: "#ffffff" },
    gold: { grounds: ["#1f2430", "#2c3347"], ink: "#f2c14e", trim: "#c9962b" },
    forest: { grounds: ["#2f5d3a", "#8a4b2a", "#5a6e2f"], ink: "#fbf3dc", trim: "#d9b46a" },
}

/**
 * @param {string} [name]
 * @returns {Palette}
 */
function paletteOf(name = "party") {
    if (!Object.hasOwn(PALETTES, name)) throw new Error(`ScreenEffects: there are no colours "${name}", only ${Object.keys(PALETTES).join(", ")}`)
    return PALETTES[name]
}

module.exports = { paletteOf, PALETTES }
