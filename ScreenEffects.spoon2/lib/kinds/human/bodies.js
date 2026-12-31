// What humans look like. All are drawn for the same skeleton, with the feet at y = 0; a body says
// how large it is, and how long its legs and how large its head are against that.

"use strict"

/** @typedef {import("../../sprites/outline.js").Corner} Corner */

/**
 * `size` is that of the sprite. `legs` and `head` are 1 for a man.
 * @typedef {{ size: number, legs: number, head: number, hair: (keyof typeof HAIR)[], hairColors: string[], clothes: ("trousers" | "dress")[] }} Body
 */

/** @type {Corner[]} */
const TORSO = [[-7, -41], [-9, -58], [-8, -73], [0, -78], [8, -73], [9, -58], [7, -41], [0, -39]]
/** @type {Corner[]} */
const HEAD = [[2, -98], [8, -96], [11, -89], [8, -82], [2, -80], [-4, -82], [-7, -89], [-4, -96]]
/** @type {Corner[]} */
const EYE = [[7, -92], [8.5, -90], [7, -88], [5.5, -90]]

/** @type {Record<"short" | "long" | "bun" | "tail", Corner[]>} */
const HAIR = {
    short: [[-8, -88], [-8, -96], [0, -102], [9, -99], [11, -93], [4, -95], [-2, -92], [-4, -84]],
    long: [[-13, -68], [-11, -94], [0, -103], [9, -99], [11, -93], [4, -95], [-1, -90], [-4, -68]],
    bun: [[-8, -86], [-14, -96], [-10, -104], [-3, -101], [9, -99], [11, -93], [3, -95], [-4, -84]],
    tail: [[-16, -74], [-13, -94], [-2, -102], [9, -99], [11, -93], [3, -95], [-6, -90], [-12, -78]],
}

const COLORS = ["#2a1c14", "#5a3a22", "#b5813f", "#a8431f"]
const GREY = "#8c8c8c"

/** @type {Record<"man" | "woman" | "child", Body>} */
const BODIES = {
    man: { size: 1.35, legs: 1, head: 1, hair: ["short"], hairColors: [...COLORS, GREY], clothes: ["trousers"] },
    woman: { size: 1.28, legs: 1, head: 1, hair: ["long", "bun", "tail"], hairColors: [...COLORS, GREY], clothes: ["dress", "trousers"] },
    child: { size: 1, legs: 0.8, head: 1.25, hair: ["short", "tail", "long"], hairColors: COLORS, clothes: ["trousers", "dress"] },
}

/** @type {Corner[]} */
const HELMET = [[-10, -88], [-10, -98], [0, -106], [10, -102], [13, -94], [5, -93], [-1, -91], [-5, -84]]
/** @type {Corner[]} */
const VISOR = [[3, -103], [12, -99], [15, -92], [8, -95]]

module.exports = { BODIES, HELMET, VISOR, HAIR, HEAD, EYE, TORSO }
