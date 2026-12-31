// Draws the views of the creatures, to look at them without Hammerspoon:
// node tests/screeneffects/sheet.js > sheet.svg

"use strict"

const views = require("../../ScreenEffects.spoon2/lib/world/views.js")
const { smooth } = require("../../ScreenEffects.spoon2/lib/world/outline.js")

const COUNT = 8
const path = (points) => points.map(({ x, y, c1x, c1y, c2x, c2y }, index) => index ? `C${c1x} ${c1y} ${c2x} ${c2y} ${x} ${y}` : `M${x} ${y}`).join("") + "Z"

const rows = ["bird", "horse", "beaver"].flatMap((name) => {
    const { limbs, colors, behaviours } = require(`../../ScreenEffects.spoon2/lib/creatures/${name}.js`)
    return Object.values(behaviours).map((behaviour) => Array.from({ length: COUNT }, (_, index) => {
        const view = views.at(behaviour.views, index / COUNT)
        return limbs.map(({ name: limb, shade = 1, color }) => `<path d="${path(smooth(view[limb]))}" fill="${color ?? colors[0]}"/><path d="${path(smooth(view[limb]))}" fill="#000" fill-opacity="${color ? 0 : 1 - shade}"/>`).join("")
    }))
})
const drawn = rows.map((row, y) => row.map((one, x) => `<g transform="translate(${80 + x * 150} ${110 + y * 130})">${one}</g>`).join("")).join("")
console.log(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1220 1220" width="1220" height="1220"><rect width="1220" height="1220" fill="#eee"/>${drawn}</svg>`)
