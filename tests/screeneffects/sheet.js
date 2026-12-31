// Draws the animations of all kinds, to look at them without Hammerspoon:
// node tests/screeneffects/sheet.js > sheet.svg

"use strict"

const { frameAt } = require("../../ScreenEffects.spoon2/lib/sprites/animation.js")
const { smooth, sharp } = require("../../ScreenEffects.spoon2/lib/sprites/outline.js")
const { person } = require("../../ScreenEffects.spoon2/lib/kinds/person.js")
const { cloth } = require("../../ScreenEffects.spoon2/lib/kinds/cloth.js")
const { plane } = require("../../ScreenEffects.spoon2/lib/kinds/plane.js")

const COUNT = 8
const line = (points) => points.map(({ x, y }, index) => `${index ? "L" : "M"}${x} ${y}`).join("") + "Z"
const curve = (points) => points.map(({ x, y, c1x, c1y, c2x, c2y }, index) => index ? `C${c1x} ${c1y} ${c2x} ${c2y} ${x} ${y}` : `M${x} ${y}`).join("") + "Z"

const animals = ["bird", "horse", "beaver"].map((name) => require(`../../ScreenEffects.spoon2/lib/kinds/${name}.js`))
const kinds = [...animals, person(1, "B"), person(1), plane(1, 1), cloth(1, "Hi!", 130, 1)]

function drawn(frame, { name, shade = 1, color, text, textSize, sharp: corners }, own) {
    const fill = Array.isArray(color) ? color[0] : color ?? own
    if (text !== undefined) return `<text x="${frame[name][0][0]}" y="${frame[name][0][1] + textSize * 0.35}" font-size="${textSize}" font-family="Helvetica" font-weight="bold" text-anchor="middle" fill="${fill}">${text}</text>`
    const path = corners ? line(sharp(frame[name])) : curve(smooth(frame[name]))
    return `<path d="${path}" fill="${fill}"/><path d="${path}" fill="#000" fill-opacity="${color ? 0 : 1 - shade}"/>`
}

let top = 0
const rows = kinds.flatMap(({ limbs, colors, animations }) => Object.values(animations).map(({ frames }) => {
    const height = limbs.some(({ name }) => name === "pole") ? 210 : 110
    top += height
    return Array.from({ length: COUNT }, (_, index) => {
        const frame = frameAt(frames, index / COUNT)
        return `<g transform="translate(${90 + index * 160} ${top - (limbs.some(({ name }) => name === "cloth" || name === "wing") ? 40 : 5)})">${limbs.map((limb) => drawn(frame, limb, colors[0])).join("")}</g>`
    }).join("")
}))
const side = Math.max(1300, top + 20)
console.log(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${side} ${side}" width="${side}" height="${side}"><rect width="${side}" height="${side}" fill="#eee"/>${rows.join("")}</svg>`)
