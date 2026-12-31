// Runs inside Hammerspoon 2. Started by run.js, which copies it next to the Spoon. It draws panels on a
// canvas of its own, and opens no chooser: the keyboard stays where it is.
/* global hs */

"use strict"

const LIB = `${__dirname}/RichChooser.spoon2/lib`
const geometry = require(`${LIB}/geometry.js`)
const { compose } = require(`${LIB}/layers/index.js`)
const { resolve } = require(`${LIB}/looks.js`)
const { createMenu } = require(`${LIB}/menu.js`)
const { createSurface } = require(`${LIB}/host/surface.js`)
const { imageOf } = require(`${LIB}/drawing/host/icons.js`)
const { variants, stateOf } = require(`${__dirname}/variants.js`)

const NOTICE = 3
// How long each is drawn in one round, and how often.
const ROUND = 0.75
const ROUNDS = 2
const EVERY = 0.02

const { frame: screen, mode } = hs.screen.all().find((one) => one.name.startsWith("Built-in")) ?? hs.screen.main()
const now = () => hs.timer.absoluteTime() / 1e6
const middle = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)]
const run = (_, work) => work()
// Counts the labels that were never there before.
let labels = 0

const total = Math.ceil(NOTICE + (variants.length + 1) * ROUNDS * (ROUND + 0.1))
const notice = hs.canvas.create({ x: screen.x + screen.w / 2 - 400, y: screen.y + 60, w: 800, h: 40 }).clickActivating(false)
notice.replaceElements([
    { type: "rectangle", action: "fill", fillColor: "#8FA3B8" },
    { type: "text", text: `RichChooser: measuring for ${total} seconds. You can go on typing.`, textSize: 18, textColor: "#FFFFFF", textAlignment: "center", frame: { x: 0, y: 8, w: 800, h: 28 } },
]).show()

function prepare(variant) {
    const look = resolve(variant.look, "dark")
    const state = stateOf(variant)
    const stacked = geometry.stack(state.rows, look)
    const menu = variant.menu ? createMenu(look, ["Open", "Copy", "Move", "Delete"].map((label) => ({ label })), state.rows[0]) : null
    return {
        name: variant.name, first: 0, count: 0, build: [], give: [], draws: 0, spans: [],
        open() {
            const surface = createSurface(geometry.placeOn(look, screen), () => {}, mode.scale === 2)
            surface.show()
            return surface
        },
        /** One draw as chooser.js does it, with the highlight on the next row, as after an arrow key. */
        draw(surface, index) {
            state.selected = index % 8
            if (variant.fresh) state.rows = state.rows.map((row, place) => ({ ...row, label: `Row number ${place} ${++labels}` }))
            const tools = { width: surface.width, image: imageOf }
            const start = now()
            const places = geometry.measure(state, look, stacked)
            const elements = compose({ geometry: places, state, look, ...tools }, run).elements
            if (menu) elements.push(...compose({ geometry: menu.placeIn(places), state: menu.model.state, look: menu.look, ...tools }, run).elements)
            const built = now()
            surface.draw(elements)
            return { build: built - start, give: now() - built, count: elements.length }
        },
    }
}

const results = [{ name: "nothing drawn", first: 0, count: 0, build: [], give: [], draws: 0, spans: [] }, ...variants.map(prepare)]

function finish(error = null) {
    notice.destroy()
    hs.fs.write(`${__dirname}/result.json`, JSON.stringify({
        error,
        results: results.map(({ name, first, count, build, give, draws, spans }) => ({ name, first, count, build: middle(build) ?? 0, give: middle(give) ?? 0, draws, spans })),
    }))
}

function measure(one, done) {
    const surface = one.open?.()
    // The first draw measures its texts and loads its images.
    if (surface) { const { build, count } = one.draw(surface, 0); if (!one.first) one.first = build; one.count = count }
    hs.timer.doAfter(0.1, () => {
        const start = Date.now()
        const tick = (index) => {
            if (Date.now() - start >= ROUND * 1000) {
                one.spans.push([start / 1000, Date.now() / 1000])
                surface?.destroy()
                done()
                return
            }
            if (surface) {
                const { build, give } = one.draw(surface, index)
                one.build.push(build)
                one.give.push(give)
            }
            one.draws++
            hs.timer.doAfter(EVERY, () => tick(index + 1))
        }
        tick(1)
    })
}

// The second round goes backwards, so that what gets slower with time does not fall on the same ones.
const plan = Array.from({ length: ROUNDS }, (_, round) => round % 2 ? [...results].reverse() : results).flat()
const next = (index) => {
    if (index === plan.length) { finish(); return }
    try { measure(plan[index], () => next(index + 1)) } catch (error) { finish(`${plan[index].name}: ${error}`) }
}
hs.timer.doAfter(NOTICE, () => next(0))
