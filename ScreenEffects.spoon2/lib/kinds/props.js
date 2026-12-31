// The things that can go from hand to hand (see ../actors/prop.js). Any emoji can. One that is
// larger or smaller than the others, or that is not held in its middle, has an entry here.

"use strict"

/**
 * `size` is in points of the world, and `hold` where its middle is from the hand, ahead and down.
 * @typedef {{ emoji: string, size: number, hold: [number, number] }} PropKind
 */

/** @type {Record<string, { size?: number, hold?: [number, number] }>} */
const PROPS = {
    "🌹": { hold: [3, -10] },
    "💐": { size: 38, hold: [3, -12] },
    "🎈": { size: 44, hold: [0, -22] },
    "🎂": { size: 40, hold: [6, -14] },
    "🏆": { size: 38, hold: [2, -8] },
    "☕️": { size: 26, hold: [4, -4] },
}

/**
 * @param {string} emoji
 * @returns {PropKind}
 */
function propOf(emoji) {
    return { emoji, size: 34, hold: [0, 0], ...PROPS[emoji] }
}

module.exports = { propOf, PROPS }
