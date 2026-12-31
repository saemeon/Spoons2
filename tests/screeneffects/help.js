"use strict"

const assert = require("node:assert/strict")

const SIZE = { w: 1000, h: 500 }

/** A `random` that always gives the same number. */
const always = (number) => () => number

/** Compares numbers in objects and lists, but not their last digits. */
function near(actual, expected) {
    const rounded = (value) => JSON.parse(JSON.stringify(value, (_, each) => typeof each === "number" ? Math.round(each * 1e6) / 1e6 : each))
    assert.deepEqual(rounded(actual), rounded(expected))
}

/** The elements of an effect as they are after its last step. */
function after(parts) {
    return parts.map(({ element, steps }) => Object.assign({}, element, ...[...steps].sort((a, b) => a.at - b.at).map(({ to }) => to)))
}

/** The elements that can be seen: they are not transparent, and not wholly above or below the screen. */
function inSight(elements) {
    return elements.filter(({ fillColor, strokeColor, fillGradientColors, frame, coordinates }) => {
        const colors = fillGradientColors ?? [fillColor ?? strokeColor ?? {}]
        const heights = coordinates ? coordinates.map(({ y }) => y) : frame ? [frame.y, frame.y + frame.h] : [0, SIZE.h]
        return colors.some(({ alpha = 1 }) => alpha > 0) && Math.max(...heights) > 0 && Math.min(...heights) < SIZE.h
    })
}

/** The text of an object of the shared core, or undefined. */
const textOf = (thing) => thing?.layers.find(({ text }) => text !== undefined)?.text

module.exports = { SIZE, always, near, after, inSight, textOf }
