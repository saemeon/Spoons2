// Timers. Each gives back a function that stops it.

"use strict"

/** @param {number} seconds @param {() => void} run @returns {() => void} */
function after(seconds, run) {
    const timer = hs.timer.doAfter(seconds, run)
    return () => { timer.stop() }
}

/** @param {number} seconds @param {() => void} run @returns {() => void} */
function every(seconds, run) {
    const timer = hs.timer.doEvery(seconds, run)
    return () => { timer.stop() }
}

module.exports = { after, every }
