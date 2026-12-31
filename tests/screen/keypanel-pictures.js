// Draws the pictures of KeyPanel for the README, with the demo's rows. Runs inside Hammerspoon 2: give
// `require("<this file>")` to its console. Nothing is opened, and no keys are taken: the panels are
// drawn on canvases that are never shown.
/* global hs */

"use strict"

const lib = `${__dirname}/../../KeyPanel.spoon2/lib`
const { compose } = require(`${lib}/layers/index.js`)
const { resolve } = require(`${lib}/looks.js`)
const { measure } = require(`${lib}/geometry.js`)
const { createModel } = require(`${lib}/model.js`)
const { imageOf, enlarge } = require(`${lib}/drawing/host/icons.js`)
const themeFiles = require(`${lib}/drawing/host/themes.js`)
const { optionsFor } = require(`${lib}/demo.js`)

const fail = (part, error) => { throw new Error(`${part}: ${error instanceof Error ? error.message : error}`) }
const guard = (part, run) => { try { return run() } catch (error) { return fail(part, error) } }

/** The demo's rows: those it opens with, or those behind its first tile. */
function contentOf(behind) {
    const model = createModel(fail)
    const panel = { update(content) { model.update(content); return panel }, select(index) { model.select(index); return panel } }
    const { title, rows, onPick } = optionsFor(() => panel)
    model.update({ title, rows })
    if (behind) onPick(rows[0])
    return model.state
}

function draw(name, options, behind) {
    const filled = resolve(options, options.appearance ?? "dark", themeFiles)
    const state = contentOf(behind)
    const places = measure(state, filled, { x: 0, y: 0, w: 1440, h: 900 })
    // The icons of apps are HDR, and most programs show such a picture pale.
    const image = (icon, color = filled.colors.symbol) => {
        const found = imageOf(icon, color)
        return found && icon.app ? enlarge(found) : found
    }
    const { w, h } = places.canvas
    const canvas = hs.canvas.create({ x: 0, y: 0, w, h })
    try {
        canvas.replaceElements(compose({ places, state, look: filled, image }, guard))
        const file = `${__dirname}/../../pictures/${name}.png`
        if (!canvas.imageFromCanvas()?.saveToFile(file)) fail(name, "it was not saved")
    } finally { canvas.destroy() }
}

draw("keypanel-tiles", { layout: "tiles" }, false)
draw("keypanel-guide", { layout: "guide", theme: "Violet" }, true)

module.exports = "KeyPanel: two pictures saved"
