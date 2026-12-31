// How something light flies that is thrown, such as a spark or a piece of paper: the air slows it
// down, and then it only sinks.

"use strict"

// After 0.65 seconds it has flown 0.9 of its way.
const DRAG = 3.5

/** The share of its way that it has flown after some seconds. */
const flown = (seconds) => 1 - Math.exp(-DRAG * seconds)

/** For how many seconds of falling at full speed it has sunk: at first it falls slowly. */
const sunk = (seconds) => seconds - flown(seconds) / DRAG

module.exports = { flown, sunk }
