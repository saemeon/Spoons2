// A look of small round numbers, so that the expected values can be worked out by hand.

"use strict"

const { resolve } = require("../../RichChooser.spoon2/lib/looks.js")

const LOOK = {
    ...resolve({}, "dark"), margin: 10, width: 200, headerHeight: 20, fieldHeight: 50, listHeight: 100, listPadding: 5,
    rowHeight: 30, headingHeight: 15, inset: 4, footerHeight: 25,
}
const ROWS = [{ label: "a", section: "one" }, { label: "b", section: "one" }, { label: "c", section: "two" }, { label: "d", section: "two" }]

module.exports = { LOOK, ROWS }
