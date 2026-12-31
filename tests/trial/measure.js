// Runs inside Hammerspoon 2. Started by run.js, which copies it next to what it needs. It only
// draws: it takes neither the keyboard nor the mouse.
/* global hs */

"use strict"

const { flat, whole, changes, matrix } = require(`${__dirname}/RichChooser.spoon2/lib/drawing/objects.js`)
const { keycap, row } = require(`${__dirname}/RichChooser.spoon2/lib/drawing/elements.js`)
const { button } = require(`${__dirname}/RichChooser.spoon2/lib/layers/composed.js`)
const { createThings } = require(`${__dirname}/RichChooser.spoon2/lib/drawing/host/things.js`)
const { sign, shaded, SHADOW, SHADE } = require(`${__dirname}/sign.js`)

const NOTICE = 3
const SECONDS = 2.5     // each way of drawing
const TICK = 1 / 15     // as in ScreenEffects
const PROBE = 0.02      // as in ScreenEffects
const SCALE = 1.2
const TEXTS = ["No Mondays", "More cake!", "Free coffee"]

const screen = hs.screen.all().find((one) => one.name.startsWith("Built-in"))
if (!screen) throw new Error("There is no built-in screen")
const F = screen.frame
const now = () => hs.timer.absoluteTime() / 1e6
const HOME = { x: 0, y: 0 }

/** The ways to draw a sign: how it begins, and what changes at a phase. */
const ways = {
    flat: { make: (text) => sign(text) },
    dark: { make: (text) => shaded(sign(text), SHADE) },
    nested: { nested: true, make: (text) => sign(text) },
    shadow: { nested: true, make: (text) => sign(text, { shadow: SHADOW }) },
    "flat, waves": { make: (text, phase) => sign(text, { phase }), waves: true },
    "shadow, waves": { nested: true, make: (text, phase) => sign(text, { phase, shadow: SHADOW }), waves: true },
}
const plan = [
    { name: "nothing moves", count: 0, way: ways.flat },
    ...Object.entries(ways).flatMap(([name, way]) => [1, 30].map((count) => ({ name: `${name}, ${count}`, count, way }))),
]

const canvas = hs.canvas.create(F).level("floating").clickActivating(false).ignoreMouseEvents(true)
const notice = {
    type: "text", textSize: 18, textColor: "#FFFFFF", textAlignment: "center", frame: { x: 0, y: 60, w: F.w, h: 40 },
    text: `A test draws moving signs for ${Math.ceil(plan.length * SECONDS + 4)} seconds. You can go on working, but on this screen it will be in the way.`,
}
const back = { type: "rectangle", action: "fill", fillColor: "#8FA3B8", frame: { x: 0, y: 0, w: F.w, h: F.h } }

/** Where sign `index` is after some seconds. */
const place = (index, seconds) => matrix({
    x: ((index * 97 + 165 * seconds) % (F.w + 200)) - 100, y: 330 + (index % 3) * 190, scale: SCALE,
})

const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)] ?? 0
const rounded = (value) => Math.round(value * 10) / 10

/** Draws some signs in one way for some seconds, and says how long Hammerspoon was held up. */
function run({ name, count, way }, done) {
    const things = createThings()
    const signs = Array.from({ length: count }, (_, index) => {
        const text = TEXTS[index % TEXTS.length]
        const elements = flat(way.make(text, 0), way.nested ? HOME : place(index, 0))
        return { index, text, elements, inner: way.nested ? things.add(elements, way.make(text, 0)) : null }
    })
    const drawn = signs.flatMap((one) => one.inner ? [whole(way.make(one.text, 0), one.inner, place(one.index, 0))] : one.elements)
    canvas.replaceElements([back, notice, ...drawn])

    const begin = now()
    const wall = hs.timer.secondsSinceEpoch()
    let ticks = 0
    let spent = 0
    function tick() {
        const before = now()
        const seconds = (before - begin) / 1000 + TICK
        hs.canvas.animate({ duration: TICK, curve: "linear" }, () => {
            // Behind the background and the notice
            let at = 2
            for (const one of signs) {
                const to = place(one.index, seconds)
                if (way.waves) {
                    const next = flat(way.make(one.text, seconds % 1), way.nested ? HOME : to)
                    const found = changes(one.elements, next)
                    if (one.inner) things.change(one.inner, found)
                    else for (const [index, key, value] of found) canvas.setElementAttribute(at + index, key, value)
                    one.elements = next
                }
                const own = one.inner ? 1 : one.elements.length
                if (one.inner || !way.waves) for (let n = 0; n < own; n++) canvas.setElementAttribute(at + n, "transformation", to)
                at += own
            }
        })
        ticks++
        spent += now() - before
    }
    const gaps = []
    let last = now()
    const probe = hs.timer.doEvery(PROBE, () => { const at = now(); gaps.push(at - last); last = at })
    const ticker = hs.timer.doEvery(TICK, tick)
    hs.timer.doAfter(SECONDS, () => {
        probe.stop()
        ticker.stop()
        // The first gap has the change to the new elements in it, which is not movement.
        const moving = gaps.slice(1)
        const result = {
            name, median: rounded(median(moving)), longest: rounded(Math.max(...moving)), over50: moving.filter((gap) => gap > 50).length,
            start: rounded(gaps[0]), tick: rounded(spent / Math.max(1, ticks)), from: wall, to: hs.timer.secondsSinceEpoch(),
        }
        // First the canvas that shows them, then the canvases in it
        canvas.replaceElements([back, notice])
        things.destroy()
        done(result)
    })
}

/** Key caps, badges and signs, large and next to each other, as a picture. */
function still() {
    const things = createThings()
    const page = hs.canvas.create({ x: 0, y: 0, w: 1100, h: 620 })
    const width = (text, font) => /** @type {any} */ (page.minimumTextSize(font, text)).w
    const cap = { size: 11, height: 18, padding: 5, radius: 4, color: "#F2F2F2", fill: "#FFFFFF1C" }
    const plain = { size: 12.5, height: 32, padding: 10, gap: 8, radius: 16, color: "#F2F2F2", fill: "#FFFFFF14", border: "#48484C", keycap: { ...cap, gap: 3 } }
    const badge = { size: 10.5, height: 16, padding: 7, radius: 8, color: "#4DAAFC", fill: "#4DAAFC40" }
    const rows = [
        row(["⌘", "⇧", "Space"].map((key) => keycap(key, cap, width)), { gap: 3 }),
        row(["⌘", "⇧", "Space"].map((key) => keycap(key, { ...cap, fill: null, border: "#97979D", radius: 5 }, width)), { gap: 3 }),
        row(["⌘", "⇧", "Space"].map((key) => keycap(key, { ...cap, radius: 9 }, width)), { gap: 3 }),
        row(["Pro", "New", "Beta"].map((text) => keycap(text, badge, width)), { gap: 6 }),
        row(["Pro", "New", "Beta"].map((text) => keycap(text, { ...badge, fill: null, border: "#4DAAFC" }, width)), { gap: 6 }),
        button("Actions", ["⌘", "K"], plain, width),
    ]
    const at = (x) => matrix({ x, y: 560, scale: 1.2 })
    const nested = (thing, x, more = {}) => ({ ...whole(thing, things.add(flat(thing, HOME), thing), at(x)), ...more })
    const says = (text, x) => ({ type: "text", text, textSize: 14, textColor: "#222222", textAlignment: "center", frame: { x: x - 90, y: 575, w: 180, h: 30 } })
    page.replaceElements([
        { type: "rectangle", action: "fill", fillColor: "#1C1C1F", frame: { x: 0, y: 0, w: 1100, h: 300 } },
        { type: "rectangle", action: "fill", fillColor: "#8FA3B8", frame: { x: 0, y: 300, w: 1100, h: 320 } },
        ...rows.flatMap((thing, index) => flat(thing, matrix({ x: 40 + (index % 3) * 350, y: 60 + Math.floor(index / 3) * 110, scale: 2.4 }))),
        ...flat(sign("Flat"), at(100)), says("flat", 100),
        ...flat(shaded(sign("Dark"), SHADE), at(280)), says("flat, dark copy", 280),
        nested(sign("One", { shadow: SHADOW }), 460), says("whole, one shadow", 460),
        nested(sign("Waves", { shadow: SHADOW, phase: 0.2 }), 640), says("whole, waves", 640),
        nested(sign("Half"), 820, { canvasAlpha: 0.5 }), says("whole, half faded", 820),
        nested(sign("Half", { shadow: SHADOW }), 1000, { canvasAlpha: 0.5 }), says("faded, with shadow", 1000),
    ])
    const saved = page.imageFromCanvas()?.saveToFile(`${__dirname}/objects.png`)
    page.destroy()
    things.destroy()
    return saved === true
}

function finish(results, error = null) {
    canvas.destroy()
    hs.fs.write(`${__dirname}/result.json`, JSON.stringify({ results, error }))
}

canvas.replaceElements([back, notice]).show()
hs.timer.doAfter(NOTICE, () => {
    const results = []
    try {
        if (!still()) throw new Error("no picture was saved")
    } catch (error) { finish(results, String(error)); return }
    const next = (index) => {
        if (index === plan.length) { finish(results); return }
        try {
            run(plan[index], (result) => { results.push(result); next(index + 1) })
        } catch (error) { finish(results, `${plan[index].name}: ${error}`) }
    }
    next(0)
})
