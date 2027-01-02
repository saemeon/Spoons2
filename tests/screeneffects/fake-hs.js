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
    /** The windows from the front to the back, and the functions for links by their host */
    const windows = []
    const links = new Map()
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

    /** The dialogs that were shown, each with the text in its field and `press(button, typed)` */
    const prompts = []
    function textPrompt(question) {
        const prompt = { question, text: "", press: /** @type {any} */ (null), defaultText: (text) => { prompt.text = text; return prompt }, buttons: () => prompt, onButton: (run) => { prompt.press = run; return prompt }, show: () => { prompts.push(prompt) } }
        return prompt
    }

    const hs = {
        ui: { textPrompt },
        screen: { main: () => focused },
        canvas: {
            create: createCanvas,
            animate(options, change) { animations.push({ at: now, ...options }); change() },
        },
        window: { orderedWindows: () => windows },
        urlevent: { bind(name, callback) { if (callback) links.set(name, callback); else links.delete(name) } },
        eventtap: { mouseLocation: () => mouse },
        timer: {
            secondsSinceEpoch: () => 1000 + now,
            doAfter(seconds, callback) {
                const timer = { due: now + seconds, callback, waiting: true, stop() { timer.waiting = false } }
                timers.push(timer)
                return timer
            },
            // The clock of this Hammerspoon starts at midnight.
            doAt(seconds, every, callback) {
                const timer = { due: seconds, every, callback, waiting: true, stop() { timer.waiting = false } }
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
            if (next.every) next.due += next.every
            else next.waiting = false
            next.callback()
        }
        now = until
    }

    return { hs, screen, mouse, windows, links, prompts, get canvases() { return canvases.filter(({ shown }) => shown) }, animations, advance, waiting: () => timers.filter((timer) => timer.waiting).length, open: () => canvases.filter((canvas) => !canvas.destroyed) }
}

module.exports = { fakeHs, FakeImage }
