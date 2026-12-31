// A cat and a dog that run, made of pictures (see pictures/README.md for where they are from).

"use strict"

/**
 * @param {string} name
 * @param {number} width
 * @param {[number, number]} speed
 * @returns {import("../actors/actor.js").Kind}
 */
function pet(name, width, speed) {
    return {
        pictures: { run: { files: [1, 2, 3, 4, 5, 6, 7, 8].map((index) => `${name}-run-${index}.png`), duration: 0.55 } },
        width, height: 120,
        states: { run: { animation: "run", speed, lasts: [0.4, 1.2], next: ["run"] } },
    }
}

module.exports = { pet }
