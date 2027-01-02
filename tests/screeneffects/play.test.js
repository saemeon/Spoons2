"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const effects = require("../../ScreenEffects.spoon2/init.js")
const { effects: known } = require("../../ScreenEffects.spoon2/lib/effects.js")
const { fakeHs, FakeImage } = require("./fake-hs.js")
const { near, always } = require("./help.js")
const { seeded } = require("./box.js")

/** Calls `action` with a random number that is always 0.5, so that all pieces of confetti move together. */
function evenly(action) {
    const { random } = Math
    Math.random = always(0.5)
    try { action() } finally { Math.random = random }
}

describe("playing an effect", () => {
    let world
    beforeEach(() => {
        world = fakeHs()
        globalThis.hs = world.hs
        globalThis.HSImage = FakeImage
        effects.emoji = "🎉"
    })
    afterEach(() => {
        effects.stop()
        delete globalThis.hs
        delete globalThis.HSImage
    })

    it("draws on the screen with the keyboard, over everything, and takes no clicks", () => {
        effects.play("confetti")
        const [canvas] = world.canvases
        assert.deepEqual(canvas.frame, { x: 0, y: 0, w: 1000, h: 500 })
        assert.deepEqual([canvas.shown, canvas.levelName, canvas.activates, canvas.ignoresMouse], [true, "screenSaver", false, true])
        assert.equal(canvas.elements.length, 170)
    })
    it("plays on another screen when it is given one", () => {
        effects.play("confetti", { screen: world.screen(1000, 50, 400, 300) })
        const [canvas] = world.canvases
        assert.deepEqual(canvas.frame, { x: 1000, y: 50, w: 400, h: 300 })
        // Places are inside the canvas, so the drawing does not begin at 1000.
        assert.ok(canvas.elements.every(({ transformation: { tX } }) => tX >= 0 && tX <= 400))
    })
    it("starts each change at its time", () => {
        evenly(() => effects.play("confetti").play("snow"))
        world.advance(0.15)
        near(world.animations, [{ at: 0, duration: 0.13, curve: "linear" }, { at: 0, duration: 8, curve: "linear" }, { at: 0.1, duration: 0.13, curve: "linear" }])
    })
    it("has one timer for each effect, as many timers hold Hammerspoon up", () => {
        effects.play("fireworks").play("birds")
        assert.equal(world.waiting(), 2)
        world.advance(2)
        assert.equal(world.waiting(), 2)
    })
    it("removes the canvas and all timers of each effect when it is over", () => {
        for (const name of Object.keys(known)) {
            effects.play(name)
            assert.equal(world.open().length, 1, name)
            world.advance(121)
            assert.equal(world.open().length, 0, name)
            assert.equal(world.waiting(), 0, name)
        }
        assert.deepEqual(world.canvases.map(({ destroyed }) => destroyed), Array(37).fill(1))
    })
    it("plays two at once, and each ends at its own time", () => {
        evenly(() => effects.play("confetti").play("confetti").play("rain"))
        assert.equal(world.open().length, 3)
        // Rain takes 3.5 seconds. This confetti is back after 3.12, so its last blend is from 3.1 to
        // 3.23. Both get 0.1 more.
        world.advance(3.25)
        assert.equal(world.open().length, 3)
        world.advance(0.15)
        assert.equal(world.open().length, 1)
        world.advance(0.3)
        assert.equal(world.open().length, 0)
    })
    it("plays thunder once at a time, so that lightning never flashes fast", () => {
        effects.play("thunder").play("thunder").play("rain")
        assert.equal(world.open().length, 2)
        world.advance(6.4)
        effects.play("thunder")
        assert.equal(world.open().length, 1)
    })
    it("plays a scene on one canvas, each effect at its time", () => {
        evenly(() => effects.play([{ name: "snow" }, { name: "confetti", at: 3 }]))
        assert.equal(world.canvases.length, 1)
        world.advance(3.15)
        near(world.animations, [{ at: 0, duration: 8, curve: "linear" }, { at: 3, duration: 0.13, curve: "linear" }, { at: 3.1, duration: 0.13, curve: "linear" }])
    })
    it("draws each emoji once, and lets its picture fall in place of the text", () => {
        effects.play("emoji", { text: "🍕🍦" })
        const { elements } = world.canvases[0]
        assert.equal(new Set(elements.map(({ image }) => image)).size, 2)
        for (const { type, thing, image, frame } of elements) {
            assert.deepEqual([type, thing, image.w >= frame.w], ["image", undefined, true])
            near(frame.w, frame.h)
        }
        // Those on which they were drawn are gone.
        assert.equal(world.open().length, 1)
    })
    it("finds all files of the pictures, and changes them while they run", () => {
        effects.play("chase")
        const [dog] = world.canvases[0].elements
        const seen = new Set()
        for (let count = 0; count < 30; count++) {
            world.advance(1 / 15)
            assert.ok(dog.image.exists, dog.image.path)
            seen.add(dog.image)
        }
        assert.equal(seen.size, 8)
        assert.equal(dog.file, undefined)
    })
    it("tells a scene where the mouse is on the canvas", () => {
        // Birds that fly over the whole screen, against the same with the mouse in their way
        const { random } = Math
        const path = (mouse) => {
            Object.assign(world.mouse, mouse)
            Math.random = seeded(1)
            effects.play("birds", { screen: world.screen(1000, 50, 1800, 1100) })
            Math.random = random
            const { elements } = world.canvases.at(-1)
            world.advance(4)
            const places = elements.map(({ transformation: { tX, tY } }) => ({ x: tX, y: tY }))
            effects.stop()
            return places
        }
        const free = path({ x: -5000, y: -5000 })
        const [bird] = free
        const shy = path({ x: 1000 + bird.x, y: 50 + bird.y })
        const nearest = (places) => Math.min(...places.map(({ x, y }) => Math.hypot(x - bird.x, y - bird.y)))
        assert.equal(nearest(free), 0)
        assert.ok(nearest(shy) > 60, `${nearest(shy)}`)
    })
    it("refuses a time to wait for that it does not know", () => {
        assert.throws(() => effects.play([{ name: "snow" }, { name: "rain", when: "later" }]), /"later" is not a time to wait for, only middle, end/)
    })
    it("lets an effect wait in a scene", () => {
        effects.play([{ name: "rain" }, { name: "rain", when: "end", at: 1 }])
        world.advance(5)
        // Rain is over after 3.6 seconds.
        const times = world.animations.map(({ at }) => at)
        assert.equal(times.length, 2)
        assert.ok([0, 4.6].every((time, index) => Math.abs(times[index] - time) < 0.01), `${times}`)
    })
    it("plays thunder once in a scene, and not in one while it plays", () => {
        const skies = () => world.canvases.at(-1).elements.length
        effects.play("thunder")
        const one = skies()
        effects.play([{ name: "thunder" }, { name: "snow" }])
        const snow = skies()
        effects.stop()
        effects.play([{ name: "thunder" }, { name: "snow" }, { name: "thunder", at: 1 }])
        assert.equal(skies(), one + snow)
        effects.play("thunder")
        assert.equal(world.canvases.length, 3)
    })
    it("shows the given text on the banner, or else the setting", () => {
        const letters = () => world.canvases.at(-1).elements.flatMap(({ image }) => image?.text ?? []).join("")
        effects.play("banner")
        assert.equal(letters(), "HappyBirthday")
        effects.play([{ name: "banner", text: "Well done", type: "cloth" }])
        assert.equal(letters(), "Well done")
    })
    it("shows people in the given style, in each effect that has some", () => {
        // Only the people of paper have cheeks.
        const cheeks = () => world.canvases.at(-1).elements.filter(({ fillColor }) => fillColor === "#e58b7b").length
        for (const name of ["people", "protest", "gift", "banner"]) {
            effects.play(name)
            assert.equal(cheeks(), 0, name)
            effects.play(name, { style: "paper" })
            const all = cheeks()
            assert.ok(all >= 2, `${name}: ${all}`)
            effects.play([{ name, style: "paper" }])
            assert.ok(cheeks() >= 2, name)
        }
        effects.play("banner", { text: "Hi you", style: "paper" })
        assert.equal(cheeks(), 5 + 3)
    })
    it("shows the banner in the given colours", () => {
        const isGold = () => world.canvases.at(-1).elements.some(({ image }) => image?.textColor === "#f2c14e")
        effects.play("banner")
        assert.equal(isGold(), false)
        effects.play("banner", { colors: "gold" })
        assert.equal(isGold(), true)
        effects.play([{ name: "banner", colors: "gold" }])
        assert.equal(isGold(), true)
    })
    it("leaves out the band when told so", () => {
        const count = () => world.canvases.at(-1).elements.filter(({ fillColor }) => fillColor === "#b03a2e").length
        effects.play("banner")
        assert.equal(count(), 1)
        effects.play("banner", { band: false })
        assert.equal(count(), 0)
        effects.play([{ name: "banner", band: false }])
        assert.equal(count(), 0)
    })
    it("plays the effects of the clock each day, and those of a link, from start() to shutdown()", () => {
        effects.clock = { "00:10": "rain", "17:30": [{ name: "snow" }, { name: "rain", at: 1 }] }
        effects.start()
        // A second start does not make two of each.
        effects.start()
        assert.deepEqual([world.waiting(), world.links.size], [2, 0])
        world.advance(599)
        assert.equal(world.canvases.length, 0)
        world.advance(2)
        assert.equal(world.canvases.length, 1)
        effects.stop()
        // Until the next day at 0:11
        world.advance(86400 + 60)
        assert.equal(world.canvases.length, 3)

        effects.links = true
        effects.start()
        world.links.get("screeneffects")("screeneffects", { play: "emoji", text: "🍕" })
        assert.equal(world.canvases.at(-1).elements[0].image.text, "🍕")
        world.links.get("screeneffects")("screeneffects", {})
        assert.equal(world.canvases.length, 4)
        effects.shutdown()
        assert.deepEqual([world.waiting(), world.links.size], [0, 0])
        effects.links = false
        effects.clock = {}
    })
    it("refuses a clock with a wrong time or effect, before anything is set", () => {
        for (const [clock, message] of [[{ "24:00": "rain" }, /"24:00" is not a time/], [{ "9:00": "rain" }, /"9:00" is not a time/], [{ "09:00": "rain", "10:00": "hail" }, /no effect "hail"/], [{ "09:00": [{ name: "hail" }] }, /no effect "hail"/]]) {
            effects.clock = clock
            assert.throws(() => effects.start(), message)
            assert.equal(world.waiting(), 0)
        }
        effects.clock = {}
    })
    it("lets snow lie on the windows of the screen it plays on, but not on panels", () => {
        world.windows.push({ isStandard: false, frame: { x: 1000, y: 100, w: 300, h: 50 } }, { isStandard: true, frame: null }, { isStandard: true, frame: { x: 1100, y: 150, w: 200, h: 100 } })
        const caps = (screen) => { effects.play("blizzard", { screen }); return world.canvases.at(-1).elements.slice(0, 3).filter(({ type }) => type === "segments").map(({ transformation: { tY } }) => tY) }
        // The screen begins at 1000, 50. The first elements are the snow on the windows.
        assert.deepEqual(caps(world.screen(1000, 50, 400, 300)), [100])
        assert.deepEqual(caps(world.screen(0, 0, 400, 300)), [])
    })
    it("plays any effect as a surprise, but not the same twice in a row, also in a scene and from a link", () => {
        const { random } = Math
        const kinds = () => world.canvases.at(-1).elements.length
        try {
            // Always the first one: confetti, then the first of the others, fireworks, then confetti again
            Math.random = always(0)
            effects.play("confetti")
            const confetti = kinds()
            effects.play("fireworks")
            const fireworks = kinds()
            assert.notEqual(confetti, fireworks)
            // What was played before in this file is not known, so the first one is left out.
            effects.play("surprise")
            const seen = [1, 2, 3].map(() => { effects.bindings.surprise.pressed(); return kinds() })
            assert.equal(seen[0], seen[2])
            assert.deepEqual([...seen.slice(0, 2)].sort(), [confetti, fireworks].sort())
            // Options that fit only some effects are left out.
            Math.random = seeded(1)
            for (let count = 0; count < 60; count++) effects.play("surprise", { type: "none", style: "none" }).stop()
            Math.random = always(0)
            effects.play("confetti")
            effects.play([{ name: "surprise" }, { name: "surprise", at: 1 }])
            assert.equal(kinds(), confetti + fireworks)
        } finally { Math.random = random }
    })
    it("ends everything at once with stop() and shutdown()", () => {
        for (const end of [effects.stop, effects.shutdown]) {
            effects.play("confetti").play("fireworks")
            world.advance(1)
            end()
            assert.equal(world.open().length, 0)
            assert.equal(world.waiting(), 0)
            end()
        }
        assert.deepEqual(world.canvases.map(({ destroyed }) => destroyed), [1, 1, 1, 1])
    })
    it("leaves nothing behind when the canvas refuses the drawing", () => {
        const { create } = world.hs.canvas
        world.hs.canvas.create = (frame) => Object.assign(create(frame), { appendElements() { throw new Error("bad element") } })
        assert.throws(() => effects.play("thunder"), { message: "bad element" })
        assert.equal(world.open().length, 0)
        // It does not count as playing either.
        world.hs.canvas.create = create
        effects.play("thunder")
        assert.equal(world.open().length, 1)
    })
    it("lets the given text fall, or else the setting", () => {
        const signs = (index) => [...new Set(world.canvases[index].elements.map(({ image }) => image.text))]
        effects.emoji = "🥳"
        effects.play("emoji").play("emoji", { text: "🍕🍦" })
        assert.deepEqual([signs(0), signs(1)], [["🥳"], ["🍕", "🍦"]])
    })
    it("draws nothing without a sign or without a screen", () => {
        effects.play("emoji", { text: " " })
        world.hs.screen.main = () => null
        effects.play("snow")
        assert.equal(world.canvases.length, 0)
    })
    it("names the effects when it does not know one", () => {
        assert.throws(() => effects.play("hail"), /no effect "hail", only confetti, fireworks, snow, rain, thunder, emoji, birds, horses, horserace, dograce, beaver, people, runners, disco, concert, dancers, protest, chase, gift, zoo, rocket, balloons, hearts, fruit, blizzard, cat, rooftops, insects, spider, glass, termites, beer, mower, toasters, lasers, spotlight, banner, surprise/)
        assert.throws(() => effects.play("toString"), /no effect/)
        assert.throws(() => effects.play([{ name: "snow" }, { name: "hail" }]), /no effect "hail"/)
        assert.equal(world.canvases.length, 0)
    })
    it("has each effect in the table of its documentation, and the right number of them", () => {
        const [overview] = fs.readFileSync(require.resolve("../../ScreenEffects.spoon2/init.js"), "utf8").split("*/")
        const rows = overview.split("\n").filter((line) => line.startsWith(" * | `"))
        const named = rows.flatMap((row) => [...row.split(" | ")[1].matchAll(/`([a-z]+)`/g)].map(([, name]) => name))
        assert.deepEqual(named.sort(), Object.keys(known).sort())
        assert.match(overview, new RegExp(`all ${named.length} effects`))
        assert.match(require("../../ScreenEffects.spoon2/spoon.json").description, new RegExp(`^${named.length} effects`))
    })
    it("shows pictures of real effects in the README, and has no others", () => {
        const root = `${__dirname}/../..`
        const shown = [...fs.readFileSync(`${root}/README.md`, "utf8").matchAll(/pictures\/effects\/([a-z]+)\.jpg/g)].map(([, name]) => name)
        assert.ok(shown.includes("confetti"))
        assert.deepEqual(shown.filter((name) => !Object.hasOwn(known, name)), [])
        assert.deepEqual(fs.readdirSync(`${root}/ScreenEffects.spoon2/pictures/effects`).sort(), shown.sort().map((name) => `${name}.jpg`))
    })
    it("gives each action a title of its own, for a launcher", () => {
        const titles = Object.values(effects.bindings).map(({ message }) => message)
        assert.equal(new Set(titles).size, 41)
        assert.ok(titles.every((title) => /^[A-Z]/.test(title)), titles.join())
        assert.equal(effects.bindings.emoji.message, "Emoji Rain")
    })
    it("gives each action a symbol and search words, for a launcher", () => {
        const actions = Object.entries(effects.bindings)
        for (const [name, { icon, keywords }] of actions) {
            assert.match(icon.symbol, /^[a-z0-9.]+$/, name)
            assert.ok(keywords.length && keywords.every((word) => word && word === word.toLowerCase()), name)
        }
        // The words that found the effects in CommandLayer
        const found = (word) => actions.filter(([, { keywords }]) => keywords.includes(word)).map(([name]) => name)
        assert.deepEqual(["hooray", "new year", "christmas", "storm", "valentine"].map(found), [["confetti"], ["fireworks"], ["snow"], ["thunder"], ["hearts"]])
    })
    it("sets the tempo with eight taps, and starts a disco with the last one", () => {
        effects.bpm = 100
        const tap = () => effects.bindings.tap.pressed()
        for (let count = 0; count < 7; count++) {
            tap()
            world.advance(0.5)
        }
        assert.deepEqual([effects.bpm, world.canvases.length], [100, 0])
        tap()
        assert.deepEqual([effects.bpm, world.open().length], [120, 1])
        // It takes the setting, and an option goes before it.
        assert.throws(() => effects.play("disco", { bpm: 400 }), /400 is not a tempo, only 40 to 220/)
        effects.bpm = 10
        assert.throws(() => effects.play("dancers"), /10 is not a tempo/)
        effects.play("dancers", { bpm: 90 })
        assert.equal(world.open().length, 2)
        effects.bpm = 120
    })
    it("has a hotkey action for each effect", () => {
        const names = Object.keys(effects.bindings).filter((name) => !["tap", "listen", "listenConcert", "surprise"].includes(name))
        assert.deepEqual(names, Object.keys(known))
        for (const name of names) effects.bindings[name].pressed()
        // The banner asks first.
        world.prompts[0].press(0, "Well done")
        assert.deepEqual(world.canvases.map(({ elements }) => elements[0].type), ["rectangle", "rectangle", "oval", "segments", "rectangle", "image", "segments", "segments", "segments", "segments", "segments", "segments", "segments", "rectangle", "rectangle", "segments", "segments", "image", "segments", "segments", "oval", "segments", "segments", "segments", "oval", "segments", "segments", "segments", "segments", "segments", "segments", "segments", "rectangle", "segments", "rectangle", "oval", "segments"])
    })
})
