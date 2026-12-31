// Knows when the person has stopped speaking: something was heard, and since then nothing new.

"use strict"

function createPause() {
    let last = ""
    let changed = 0
    return {
        /**
         * @param {string} text All that was heard so far
         * @param {number} now In milliseconds
         */
        hear(text, now) {
            if (text === last) return
            last = text
            changed = now
        },
        /**
         * @param {number} silence In seconds. With 0 it never ends
         * @param {number} now In milliseconds
         */
        isOver(silence, now) {
            return silence > 0 && last !== "" && now - changed >= silence * 1000
        },
    }
}

module.exports = { createPause }
