// Animals on the ground go straight across the screen, each at the speed of what it does.

"use strict"

const OUT = 160   // so far out, no animal can be seen

/**
 * @param {{ w: number, h: number }} size
 * @returns {import("./world.js").Group}
 */
function walk({ w }) {
    return {
        update() {},
        // It is at its speed after about a quarter of a second.
        steer: ({ facing, speed, vx }) => ({ x: 5 * (facing * speed - vx), y: 0 }),
        over: (animals) => animals.every(({ x, facing }) => facing > 0 ? x > w + OUT : x < -OUT),
    }
}

module.exports = { walk, OUT }
