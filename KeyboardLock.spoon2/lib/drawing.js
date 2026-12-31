// How the message looks: its place on the screen, and its elements for the time that is left.

"use strict"

const WIDTH = 380
const HEIGHT = 130

/**
 * The frame of the message, in the middle.
 * @param {{ x: number, y: number, w: number, h: number }} screen
 */
function frameOn(screen) {
    return {
        x: Math.round(screen.x + (screen.w - WIDTH) / 2),
        y: Math.round(screen.y + (screen.h - HEIGHT) / 2),
        w: WIDTH,
        h: HEIGHT,
    }
}

const line = (text, textSize, y, textColor) => ({
    type: "text", text, textSize, textColor, textAlignment: "center",
    frame: { x: 0, y, w: WIDTH, h: Math.ceil(textSize * 1.2) },
})

/**
 * The canvas elements.
 * @param {number} seconds That are left
 * @returns {any[]}
 */
function draw(seconds) {
    return [
        {
            type: "rectangle", action: "fill", roundedRectRadii: 16,
            frame: { x: 0, y: 0, w: WIDTH, h: HEIGHT },
            fillColor: { hex: "#1c1c1e", alpha: 0.94 },
        },
        line("Keyboard locked", 24, 22, "#ffffff"),
        line(`Unlocks in ${Math.ceil(seconds)} s`, 17, 58, "#ffffff"),
        line("Click here to unlock now", 15, 88, "#aeaeb2"),
    ]
}

module.exports = { frameOn, draw }
