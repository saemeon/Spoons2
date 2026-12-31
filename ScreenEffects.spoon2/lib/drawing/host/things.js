// A copy. Change drawing/host/things.js and run `npm run drawing`.
// Objects that are drawn as a whole: each needs a canvas that is never shown itself, but inside
// another. Whoever makes them has to call `destroy`, after the canvas that shows them is gone.

"use strict"

function createThings() {
    /** @type {HSCanvas[]} */
    const canvases = []
    return {
        /**
         * A canvas for one object.
         * @param {any[]} elements
         * @param {{ w: number, h: number }} size
         */
        add(elements, { w, h }) {
            const canvas = hs.canvas.create({ x: 0, y: 0, w, h }).replaceElements(elements)
            canvases.push(canvas)
            return canvas
        },

        /** Takes over what differs. The canvas around it has to change too, or nothing is drawn anew. */
        change(canvas, changes) {
            for (const [index, key, value] of changes) canvas.setElementAttribute(index, key, value)
        },

        destroy() { for (const canvas of canvases.splice(0)) canvas.destroy() },
    }
}

module.exports = { createThings }
