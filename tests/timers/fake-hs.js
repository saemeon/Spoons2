// A stand-in for the parts of Hammerspoon that Timers uses, with a clock that only the test moves.

"use strict"

const assert = require("node:assert/strict")

// A Thursday, at 14:00 in the time zone of this machine.
const START = new Date(2026, 0, 15, 14, 0, 0).getTime()

function install() {
    const world = {
        time: START, timers: /** @type {any[]} */ ([]), notices: /** @type {string[][]} */ ([]), sounds: /** @type {string[]} */ ([]), errors: /** @type {string[]} */ ([]),
        prompts: /** @type {any[]} */ ([]), items: /** @type {any[]} */ ([]), kept: /** @type {Record<string, any>} */ ({}),
        /** What the menu bar shows, or null. */
        get bar() { return world.items.at(-1) ?? null },
        get menu() { return world.bar.menu() },
        /** Lets time pass, and each timer fire at its own moment. */
        pass(seconds) {
            const until = world.time + seconds * 1000
            for (let count = 0; ; count++) {
                assert.ok(count < 100_000, "timers without an end")
                const [next] = world.timers.toSorted((a, b) => a.at - b.at)
                if (!next || next.at > until) break
                world.time = Math.max(world.time, next.at)
                next.stop()
                next.run()
            }
            world.time = until
        },
        /** The Mac sleeps: the clock goes on, and the timers of Hammerspoon stand still. */
        sleep(seconds) {
            world.time += seconds * 1000
            for (const timer of world.timers) timer.at += seconds * 1000
        },
    }
    const { error } = console
    console.error = (message) => { world.errors.push(message) }
    const symbolOf = (name) => ({ symbol: name })
    globalThis.HSImage = /** @type {any} */ ({ fromSymbol: symbolOf })
    globalThis.hs = /** @type {any} */ ({
        timer: {
            secondsSinceEpoch: () => world.time / 1000,
            doAfter(seconds, run) {
                assert.ok(seconds >= 0 && seconds <= 1, `waits ${seconds} s`)
                const timer = { at: world.time + seconds * 1000, run, stop: () => { world.timers = world.timers.filter((each) => each !== timer) } }
                world.timers.push(timer)
                return timer
            },
        },
        userdefaults: {
            get: (key) => key in world.kept ? structuredClone(world.kept[key]) : null,
            // It takes only what a property list can hold.
            set(key, value) {
                assert.equal(JSON.stringify(value).includes("null"), false)
                for (const each of value) assert.equal(Object.values(each).includes(undefined), false)
                world.kept[key] = structuredClone(value)
            },
            clear: (key) => delete world.kept[key],
        },
        notify: { create: ({ title, body, sound }) => ({ send: () => { assert.equal(sound, false); world.notices.push([title, body]) } }) },
        sound: { named: (name) => name === "Nope" ? null : { play: () => world.sounds.push(name) }, systemSounds: () => ["Glass"] },
        menubar: {
            create(hidden, name) {
                assert.deepEqual([hidden, name], [false, "Timers"])
                const item = { title: "", symbol: "", menu: null, setIcon: (image) => { item.symbol = image.symbol }, setMenu: (menu) => { item.menu = menu }, destroy: () => { world.items = world.items.filter((each) => each !== item) } }
                world.items.push(item)
                return item
            },
        },
        ui: {
            textPrompt(question) {
                const prompt = { question, text: "", informativeText: () => prompt, defaultText: (text) => { prompt.text = text; return prompt }, buttons: () => prompt, onButton: (run) => { prompt.press = run; return prompt }, show: () => { world.prompts.push(prompt) } }
                return prompt
            },
        },
    })
    return Object.assign(world, { remove() { console.error = error; delete globalThis.hs; delete globalThis.HSImage } })
}

/** Loads the Spoon anew, as a reload of the config does. */
function load() {
    for (const file of Object.keys(require.cache)) if (file.includes("Timers.spoon2")) delete require.cache[file]
    return require("../../Timers.spoon2/init.js")
}

module.exports = { install, load, START }
