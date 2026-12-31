// Puts objects on the screen, each on a canvas of its own, and removes them.

"use strict"

const { flat, whole, matrix } = require("./drawing/objects.js")
const { createThings } = require("./drawing/host/things.js")

const HOME = { x: 0, y: 0 }

/** How far a shadow reaches. Its blur fades out at one and a half times its number. */
const reach = ({ blur, x, y }) => 1.5 * blur + Math.max(Math.abs(x), Math.abs(y))

/** The room that an object needs at each side for its edges and shadows, or the canvas cuts them off. */
function roomFor(thing) {
    const each = flat(thing, HOME).map(({ strokeWidth = 0, shadow }) =>
        strokeWidth + (shadow ? reach({ blur: shadow.blurRadius, ...shadow.offset }) : 0))
    return Math.ceil(Math.max(0, ...each) + (thing.shadow ? reach(thing.shadow) : 0))
}

/** Where an object is in the middle of the main screen. */
function middle({ w, h }) {
    const screen = hs.screen.main()?.frame
    return screen ? { x: screen.x + (screen.w - w) / 2, y: screen.y + (screen.h - h) / 2 } : HOME
}

function createStage() {
    /** @type {Set<{ remove(): void }>} */
    const shown = new Set()
    /** @type {HSCanvas | null} */
    let ruler = null

    return {
        /**
         * @param {import("./drawing/objects.js").Thing} thing
         * @param {{ x: number, y: number }} [at]
         */
        show(thing, at) {
            if (!(thing?.w > 0 && thing.h > 0 && Array.isArray(thing.layers))) throw new Error("CanvasElements: an object needs w and h above 0, and a list of layers")
            const { x, y } = at ?? middle(thing)
            const room = roomFor(thing)
            const { shadow, w, h } = thing
            const roomy = { w: w + 2 * room, h: h + 2 * room, layers: [{ object: thing, x: room, y: room }], shadow }
            const elements = flat(roomy, HOME)

            const things = createThings()
            const canvas = hs.canvas.create({ x: x - room, y: y - room, w: roomy.w, h: roomy.h })
                .level("floating")
                .behaviorList(["canJoinAllSpaces", "fullScreenAuxiliary"])
                .ignoreMouseEvents(true)
            canvas.replaceElements(shadow ? [whole(roomy, things.add(elements, roomy), matrix(HOME))] : elements)
            canvas.show()

            const one = {
                remove() {
                    if (!shown.delete(one)) return
                    canvas.destroy()
                    things.destroy()
                },
            }
            shown.add(one)
            return one
        },

        /** The width of a text on one line. */
        width(text, font) {
            ruler ??= hs.canvas.create({ x: 0, y: 0, w: 1, h: 1 })
            const { w = 0 } = /** @type {any} */ (ruler.minimumTextSize(font, text))
            return w
        },

        clear() {
            for (const one of [...shown]) one.remove()
            ruler?.destroy()
            ruler = null
        },
    }
}

module.exports = { createStage, roomFor }
