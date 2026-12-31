"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const effects = require("../../ScreenEffects.spoon2/init.js")
const { effects: known } = require("../../ScreenEffects.spoon2/lib/effects.js")
const { fakeHs } = require("./fake-hs.js")
const { near } = require("./help.js")

describe("playing an effect", () => {
    let world
    beforeEach(() => {
        world = fakeHs()
        globalThis.hs = world.hs
        effects.emoji = "🎉"
    })
    afterEach(() => {
        effects.stop()
        delete globalThis.hs
    })

    it("draws on the screen with the keyboard, over everything, and takes no clicks", () => {
        effects.play("confetti")
        const [canvas] = world.canvases
        assert.deepEqual(canvas.frame, { x: 0, y: 0, w: 1000, h: 500 })
        assert.deepEqual([canvas.shown, canvas.levelName, canvas.activates, canvas.ignoresMouse], [true, "screenSaver", false, true])
        assert.equal(canvas.elements.length, 140)
    })
    it("plays on another screen when it is given one", () => {
        effects.play("confetti", { screen: world.screen(1000, 50, 400, 300) })
        const [canvas] = world.canvases
        assert.deepEqual(canvas.frame, { x: 1000, y: 50, w: 400, h: 300 })
        // Places are inside the canvas, so the drawing does not begin at 1000.
        assert.ok(canvas.elements.every(({ frame }) => frame.x >= 0 && frame.x <= 400))
    })
    it("starts each change at its time", () => {
        effects.play("confetti").play("snow")
        world.advance(3)
        near(world.animations, [{ at: 0, duration: 0.7, curve: "easeOut" }, { at: 0, duration: 8, curve: "linear" }, { at: 0.7, duration: 2.2, curve: "easeIn" }])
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
        assert.deepEqual(world.canvases.map(({ destroyed }) => destroyed), Array(11).fill(1))
    })
    it("plays two at once, and each ends at its own time", () => {
        effects.play("confetti").play("confetti").play("rain")
        assert.equal(world.open().length, 3)
        // Confetti takes 0.7 + 2.2 seconds, rain 3.5; both get 0.1 more
        world.advance(2.95)
        assert.equal(world.open().length, 3)
        world.advance(0.1)
        assert.equal(world.open().length, 1)
        world.advance(0.6)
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
        effects.play([{ name: "snow" }, { name: "confetti", at: 3 }])
        assert.equal(world.canvases.length, 1)
        world.advance(4)
        near(world.animations, [{ at: 0, duration: 8, curve: "linear" }, { at: 3, duration: 0.7, curve: "easeOut" }, { at: 3.7, duration: 2.2, curve: "easeIn" }])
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
        const letters = () => world.canvases.at(-1).elements.flatMap(({ text }) => text ?? []).join("")
        effects.play("banner")
        assert.equal(letters(), "HappyBirthday")
        effects.play([{ name: "banner", text: "Well done", type: "cloth" }])
        assert.equal(letters(), "Well done")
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
        const signs = (index) => [...new Set(world.canvases[index].elements.map(({ text }) => text))]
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
        assert.throws(() => effects.play("hail"), /no effect "hail", only confetti, fireworks, snow, rain, thunder, emoji, birds, horses, beaver, people, banner/)
        assert.throws(() => effects.play("toString"), /no effect/)
        assert.throws(() => effects.play([{ name: "snow" }, { name: "hail" }]), /no effect "hail"/)
        assert.equal(world.canvases.length, 0)
    })
    it("has a hotkey action for each effect", () => {
        assert.deepEqual(Object.keys(effects.bindings), Object.keys(known))
        for (const action of Object.values(effects.bindings)) action()
        assert.deepEqual(world.canvases.map(({ elements }) => elements[0].type), ["rectangle", "rectangle", "oval", "segments", "rectangle", "text", "segments", "segments", "segments", "segments", "segments"])
    })
})
