// Writes the views of the creatures as one SVG: node trials/actors/sheet.js > sheet.svg

"use strict"

const path = (points) => points.map(({ x, y, c1x, c1y, c2x, c2y }, index) => index ? `C${c1x} ${c1y} ${c2x} ${c2y} ${x} ${y}` : `M${x} ${y}`).join("") + "Z"

function row(creature, count, top, scale, color) {
    return Array.from({ length: count }, (_, index) => {
        const outlines = creature.draw(index / count)
        const limbs = creature.limbs.map(({ name, shade }) => `<path d="${path(outlines[name])}" fill="${color}" fill-opacity="${shade}"/>`)
        return `<g transform="translate(${100 + index * 175} ${top}) scale(${scale})">${limbs.join("")}</g>`
    }).join("")
}

console.log(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1430 400" width="1430" height="400"><rect width="1430" height="400" fill="#eee"/>${row(require("./horse.js"), 8, 190, 1.3, "#7a4a26")}${row(require("./bird.js"), 8, 320, 2, "#333333")}</svg>`)
