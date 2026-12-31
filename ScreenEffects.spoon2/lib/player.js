// Plays an act on a canvas of its own. Only this file, `init.js` and the folders `host` touch `hs`.

"use strict"

/**
 * What the player plays. It asks `next` with the seconds since the start and the place of the mouse
 * on the canvas, and gets the changes that begin now, and when to ask again, or null when it is over.
 *
 * So there is one timer for each act. A timer for each change held Hammerspoon up for half a
 * second when there were 2,500.
 * @typedef {{ seconds: number, curve: import("./timeline.js").Curve, attributes: Map<number, Record<string, any>> }} Move
 *
 * Beside what `hs.canvas` knows, an element can have a `file`, a picture in the folder `pictures`, or
 * a `thing`, an object of the shared core that is drawn once and then moved as a picture. 70 texts
 * that moved held Hammerspoon up 56 times in five seconds, and 70 pictures never.
 * @typedef {{ elements: Record<string, any>[], next: (now: number, pointer?: { x: number, y: number }) => { changes: Move[], again: number | null } }} Act
 */

const { flat, matrix } = require("./drawing/objects.js")
const { createThings } = require("./drawing/host/things.js")

const PICTURES = `${__dirname}/../pictures/`
// So many times larger a thing is drawn than it is shown, so that it is sharp on each screen.
const SHARP = 2

/** What finds each picture, and makes it only once. */
function album() {
    /** @type {Map<string, HSImage>} */
    const images = new Map()
    const once = (key, make) => {
        if (!images.has(key)) images.set(key, make())
        return images.get(key)
    }
    return {
        file: (name) => once(name, () => HSImage.fromPath(PICTURES + name)),
        /** @param {import("./drawing/objects.js").Thing} thing */
        thing: (thing) => once(JSON.stringify(thing), () => {
            const things = createThings()
            const image = things.add(flat(thing, matrix({ x: 0, y: 0, scale: SHARP })), { w: thing.w * SHARP, h: thing.h * SHARP }).imageFromCanvas()
            things.destroy()
            return image
        }),
    }
}

/**
 * An element, or changes of one, as `hs.canvas` takes them.
 * @param {Record<string, any>} given
 * @param {ReturnType<typeof album>} pictures
 */
function drawable(given, pictures) {
    const { file, thing, ...values } = given
    if (file) return { ...values, image: pictures.file(file) }
    if (thing) return { ...values, type: "image", image: pictures.thing(thing), imageScaling: "scaleProportionally" }
    return values
}

/**
 * Plays an act once, and removes its canvas afterwards.
 * @param {Act} act
 * @param {{ x: number, y: number, w: number, h: number }} frame Where on the screens
 * @param {() => void} onEnd Called when it is over or was stopped, but not if this function throws
 * @returns {() => void} Stops it at once
 */
function play(act, frame, onEnd) {
    const pictures = album()
    const canvas = hs.canvas.create(frame)
    const begin = hs.timer.secondsSinceEpoch()
    /** @type {HSTimer | null} */
    let timer = null

    function clean() {
        timer?.stop()
        canvas.destroy()
    }
    function end() {
        clean()
        onEnd()
    }
    function tick() {
        const { x, y } = hs.eventtap.mouseLocation()
        const { changes, again } = act.next(hs.timer.secondsSinceEpoch() - begin, { x: x - frame.x, y: y - frame.y })
        if (again === null) return end()
        for (const change of changes) animate(canvas, change, pictures)
        const wait = again - (hs.timer.secondsSinceEpoch() - begin)
        timer = hs.timer.doAfter(Math.max(0.001, wait), tick)
    }

    try {
        canvas.level("screenSaver").clickActivating(false).ignoreMouseEvents(true)
        canvas.appendElements(/** @type {HSCanvasElement[]} */ (act.elements.map((element) => drawable(element, pictures))))
        canvas.show()
        tick()
    } catch (error) {
        clean()
        throw error
    }
    return end
}

/**
 * @param {HSCanvas} canvas
 * @param {Move} change
 * @param {ReturnType<typeof album>} pictures
 */
function animate(canvas, { seconds, curve, attributes }, pictures) {
    hs.canvas.animate({ duration: seconds, curve }, () => {
        for (const [index, values] of attributes) {
            for (const [key, value] of Object.entries(drawable(values, pictures))) canvas.setElementAttribute(index, key, value)
        }
    })
}

module.exports = { play }
