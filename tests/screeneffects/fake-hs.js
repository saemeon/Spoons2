// A stand-in for the parts of Hammerspoon that the effects use, with a clock that the test moves.

"use strict"

const fs = require("node:fs")

/** `HSImage` of Hammerspoon, for the tests that need one. */
const FakeImage = { fromPath: (path) => ({ path, exists: fs.existsSync(path) }) }

function fakeHs() {
    let now = 0
    const canvases = []
    const mouse = { x: -5000, y: -5000 }
    const timers = []
    const animations = []
    const screen = (x, y, w, h) => ({ fullFrame: { x, y, w, h } })
    const focused = screen(0, 0, 1000, 500)

    function createCanvas(frame) {
        const canvas = { frame, elements: [], shown: false, destroyed: 0 }
        const chained = (name, action) => { canvas[name] = (...args) => { action(...args); return canvas } }
        chained("level", (name) => { canvas.levelName = name })
        chained("clickActivating", (flag) => { canvas.activates = flag })
        chained("ignoreMouseEvents", (flag) => { canvas.ignoresMouse = flag })
        chained("appendElements", (elements) => canvas.elements.push(...elements.map((element) => ({ ...element }))))
        chained("replaceElements", (elements) => { canvas.elements = elements.map((element) => ({ ...element })) })
        chained("show", () => { canvas.shown = true })
        chained("setElementAttribute", (index, key, value) => {
            if (canvas.destroyed) throw new Error("a destroyed canvas was changed")
            canvas.elements[index][key] = value
        })
        canvas.imageFromCanvas = () => {
            if (canvas.destroyed) return null
            const { text, textColor } = canvas.elements.find((element) => element.text) ?? {}
            return { text, textColor, w: canvas.frame.w, h: canvas.frame.h }
        }
        canvas.destroy = () => { canvas.destroyed += 1 }
        canvases.push(canvas)
        return canvas
    }

    const hs = {
        screen: { main: () => focused },
        canvas: {
            create: createCanvas,
            animate(options, change) { animations.push({ at: now, ...options }); change() },
        },
        eventtap: { mouseLocation: () => mouse },
        timer: {
            secondsSinceEpoch: () => 1000 + now,
            doAfter(seconds, callback) {
                const timer = { due: now + seconds, callback, waiting: true, stop() { timer.waiting = false } }
                timers.push(timer)
                return timer
            },
        },
    }

    /** Moves the clock and runs the timers that are due, in order. */
    function advance(seconds) {
        const until = now + seconds
        for (;;) {
            const [next] = timers.filter(({ waiting, due }) => waiting && due <= until).sort((a, b) => a.due - b.due)
            if (!next) break
            now = next.due
            next.waiting = false
            next.callback()
        }
        now = until
    }

    return { hs, screen, mouse, get canvases() { return canvases.filter(({ shown }) => shown) }, animations, advance, waiting: () => timers.filter((timer) => timer.waiting).length, open: () => canvases.filter((canvas) => !canvas.destroyed) }
}

module.exports = { fakeHs, FakeImage }
