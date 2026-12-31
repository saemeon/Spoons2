// How the built-in display looks: its place on the screen, and its elements for a state.

"use strict"

const WIDTH = 560
const HEIGHT = 64
const FROM_EDGE = 120
const DOT = 12
const TEXT_SIZE = 20
const TEXT_LEFT = 50
const TEXT_HEIGHT = 30

/**
 * The frame of the display: in the middle, near the lower edge.
 * @param {{ x: number, y: number, w: number, h: number }} screen
 */
function frameOn(screen) {
    return {
        x: screen.x + (screen.w - WIDTH) / 2,
        y: screen.y + screen.h - HEIGHT - FROM_EDGE,
        w: WIDTH,
        h: HEIGHT,
    }
}

/** What is written before something was heard. */
const waitingText = (phase) => phase === "listening" ? "Speak now" : "…"

/**
 * The canvas elements. The dot is red only while the microphone is on.
 * @param {{ phase: string, text: string }} state
 * @returns {any[]}
 */
function draw({ phase, text }) {
    return [
        {
            type: "rectangle", action: "fill", roundedRectRadii: 16,
            frame: { x: 0, y: 0, w: WIDTH, h: HEIGHT },
            fillColor: { hex: "#1c1c1e", alpha: 0.92 },
        },
        {
            type: "oval", action: "fill",
            frame: { x: 22, y: (HEIGHT - DOT) / 2, w: DOT, h: DOT },
            fillColor: phase === "listening" ? "#ff453a" : "#8e8e93",
        },
        {
            type: "text", text: text || waitingText(phase),
            textSize: TEXT_SIZE, textColor: "#ffffff", textLineBreak: "truncateHead",
            frame: { x: TEXT_LEFT, y: 18, w: WIDTH - TEXT_LEFT - 20, h: TEXT_HEIGHT },
        },
    ]
}

module.exports = { frameOn, draw }
