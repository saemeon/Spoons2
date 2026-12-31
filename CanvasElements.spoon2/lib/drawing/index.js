// A copy. Change drawing/index.js and run `npm run drawing`.
// What the core offers to whoever builds with it. What is not here is an inner helper and can change.

"use strict"

const { flat, whole, changes, matrix } = require("./objects.js")
const { framed, line, icon, keycap, FAINT } = require("./elements.js")
const { chain, merge } = require("./looks.js")
const { createGuard } = require("./report.js")
const { imageOf } = require("./host/icons.js")
const { createThings } = require("./host/things.js")

module.exports = {
    flat, whole, changes, matrix,
    framed, line, icon, keycap, FAINT,
    chain, merge,
    createGuard, imageOf, createThings,
}
