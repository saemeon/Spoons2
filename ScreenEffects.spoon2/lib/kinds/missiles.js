// Things that can be thrown, and what happens when they hit.

"use strict"

/** @typedef {import("../sprites/outline.js").Corner} Corner */

/**
 * One that `shatters` is gone when it hits, and any other bounces off. `burst` is what can be seen
 * of the hit.
 * @typedef {{ emoji: string, shatters: boolean, burst: import("../sprites/sprite.js").Look }} MissileKind
 */

/** A drop, nearly round. @returns {Corner[]} */
function drop(x, y, radius) {
    return [0, 60, 120, 180, 240, 300].map((degrees) => {
        const angle = degrees * Math.PI / 180
        return [x + radius * Math.cos(angle), y + radius * Math.sin(angle)]
    })
}

/**
 * Drops that fly apart from a point and get smaller until they are gone.
 * @param {string[]} colors
 * @param {{ angle: number, way: number, radius: number }[]} drops The angle is 0 for straight ahead, and 90 for up
 * @param {number} fall How far they fall meanwhile
 * @param {number} seconds
 * @returns {import("../sprites/sprite.js").Look}
 */
function burst(colors, drops, fall, seconds) {
    const at = (phase) => Object.fromEntries(drops.map(({ angle, way, radius }, index) => {
        // Fast at first
        const out = way * (1 - (1 - phase) ** 2)
        const x = out * Math.cos(angle * Math.PI / 180)
        const y = -out * Math.sin(angle * Math.PI / 180) + fall * phase * phase
        return [`drop${index}`, drop(x, y, radius * (1 - phase ** 3))]
    }))
    return {
        limbs: drops.map((_, index) => ({ name: `drop${index}`, color: colors[index % colors.length] })),
        size: 1, colors,
        animations: { burst: { frames: at, duration: seconds } },
    }
}

/** @type {Record<"tomato" | "stone", MissileKind>} */
const MISSILES = {
    tomato: {
        emoji: "🍅", shatters: true,
        // Mostly back to where it came from, as there is a shield behind
        burst: burst(["#d62718", "#b81d12", "#ef5a3c"], [
            { angle: 180, way: 8, radius: 15 }, { angle: 100, way: 44, radius: 6 }, { angle: 130, way: 58, radius: 7 }, { angle: 155, way: 46, radius: 9 },
            { angle: 180, way: 62, radius: 6 }, { angle: 210, way: 48, radius: 8 }, { angle: 245, way: 38, radius: 6 }, { angle: 80, way: 30, radius: 5 },
        ], 45, 0.7),
    },
    stone: {
        emoji: "🪨", shatters: false,
        burst: burst(["#c9c2b5", "#b3aca0"], [
            { angle: 110, way: 24, radius: 7 }, { angle: 150, way: 30, radius: 9 }, { angle: 190, way: 28, radius: 8 }, { angle: 230, way: 22, radius: 6 },
        ], -6, 0.45),
    },
}

module.exports = { MISSILES }
