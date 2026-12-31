// What humans look like. All are drawn for the same skeleton, with the feet at y = 0; a body says
// how large it is, and how long its legs and how large its head are against that.

"use strict"

/** @typedef {import("../../sprites/outline.js").Corner} Corner */

/**
 * `size` is that of the sprite. `legs` and `head` are 1 for a man.
 * `shapes` are outlines in place of those below, and `details` are more of them, on the head or on
 * the body. `shoulders` is how far they are ahead of the usual place, and `wobble` how many degrees
 * one leans from side to side. `colors` and `trousers` are those of one who always wears the same, and
 * `cuff` is how wide the trousers are at the foot, half of it, in a dance.
 * @typedef {{ size: number, legs: number, head: number, hair: (keyof typeof HAIR)[], hairColors: string[], clothes: ("trousers" | "dress")[],
 *     shapes?: Partial<Shapes>, details?: Record<string, { on: "head" | "body", color: string, outline: Corner[], sharp?: boolean }>, colors?: string[], trousers?: string, cuff?: number, shoulders?: number, wobble?: number }} Body
 *
 * @typedef {{ torso: Corner[], head: Corner[], eye: Corner[], helmet: Corner[], visor: Corner[], mouth: Corner, ear: Corner }} Shapes
 */

/** @type {Corner[]} */
const TORSO = [[-7, -41], [-9, -58], [-8, -73], [0, -78], [8, -73], [9, -58], [7, -41], [0, -39]]
/** @type {Corner[]} */
const HEAD = [[2, -98], [8, -96], [11, -89], [8, -82], [2, -80], [-4, -82], [-7, -89], [-4, -96]]
/** @type {Corner[]} */
const EYE = [[7, -92], [8.5, -90], [7, -88], [5.5, -90]]

/** @type {Record<"short" | "long" | "bun" | "tail" | "mop" | "bob" | "spikes" | "hat" | "afro" | "largeAfro", Corner[]>} */
const HAIR = {
    short: [[-8, -88], [-8, -96], [0, -102], [9, -99], [11, -93], [4, -95], [-2, -92], [-4, -84]],
    long: [[-13, -68], [-11, -94], [0, -103], [9, -99], [11, -93], [4, -95], [-1, -90], [-4, -68]],
    bun: [[-8, -86], [-14, -96], [-10, -104], [-3, -101], [9, -99], [11, -93], [3, -95], [-4, -84]],
    tail: [[-16, -74], [-13, -94], [-2, -102], [9, -99], [11, -93], [3, -95], [-6, -90], [-12, -78]],
    afro: [[-6, -82], [-16, -87], [-20, -99], [-13, -112], [1, -117], [14, -111], [17, -100], [10, -95], [3, -96], [-1, -90]],
    // For the round heads of paper
    mop: [[-22, -98], [-22, -116], [-8, -127], [12, -126], [25, -114], [24, -107], [12, -112], [0, -108], [-10, -111], [-15, -98]],
    bob: [[-25, -80], [-26, -112], [-10, -127], [12, -126], [25, -113], [23, -107], [4, -112], [-10, -106], [-13, -80]],
    spikes: [[-22, -100], [-27, -116], [-16, -115], [-15, -130], [-4, -121], [4, -134], [10, -121], [22, -127], [23, -110], [6, -112], [-12, -109]],
    largeAfro: [[-19, -86], [-35, -98], [-36, -122], [-18, -141], [8, -144], [32, -132], [38, -113], [27, -107], [12, -113], [-4, -110], [-13, -98]],
    hat: [[-20, -110], [-8, -122], [6, -152], [16, -121], [24, -109], [2, -114]],
}

/** What does not fit under a helmet. @type {string[]} */
const TALL = ["spikes", "hat"]

const COLORS = ["#2a1c14", "#5a3a22", "#b5813f", "#a8431f"]
const GREY = "#8c8c8c"

/** @type {Corner[]} */
const HELMET = [[-10, -88], [-10, -98], [0, -106], [10, -102], [13, -94], [5, -93], [-1, -91], [-5, -84]]
/** @type {Corner[]} */
const VISOR = [[3, -103], [12, -99], [15, -92], [8, -95]]

/** @type {Shapes} */
const SHAPES = { torso: TORSO, head: HEAD, eye: EYE, helmet: HELMET, visor: VISOR, mouth: [10, -85], ear: [0, -89] }

/** An oval. @returns {Corner[]} */
const oval = (x, y, across, down) => [0, 45, 90, 135, 180, 225, 270, 315].map((degrees) => {
    const angle = degrees * Math.PI / 180
    return [x + across * Math.cos(angle), y + down * Math.sin(angle)]
})

/**
 * Someone cut out of paper: a large round head on a coat, with short legs.
 * @type {Omit<Body, "size">}
 */
const PAPER = {
    legs: 0.45, head: 1, shoulders: 11, wobble: 4,
    hair: ["mop", "bob", "spikes", "hat"], hairColors: ["#33231a", "#7a4a26", "#d9822b", "#e8bf4a", "#5f7f3a"], clothes: ["trousers"],
    shapes: {
        torso: [[-15, -39], [-14, -60], [-9, -77], [2, -79], [12, -76], [16, -60], [17, -39], [1, -37]],
        head: oval(2, -101, 24, 23), eye: oval(9, -102, 2.4, 3.6), mouth: [20, -90], ear: [-3, -101],
        helmet: [[-24, -98], [-23, -115], [-9, -128], [11, -128], [25, -116], [29, -106], [4, -110], [-14, -106]],
        visor: [[10, -126], [24, -118], [32, -102], [22, -109]],
    },
    details: {
        otherEye: { on: "head", color: "#1a1a1a", outline: oval(19, -102, 2.2, 3.6) },
        cheek: { on: "head", color: "#e58b7b", outline: oval(4, -93, 4, 2.8) },
        smile: { on: "head", color: "#7a2b22", outline: [[9, -92], [14, -90], [20, -92], [15, -86]] },
        scarf: { on: "body", color: "#f4ecd8", outline: [[-11, -79], [2, -76], [14, -79], [14, -73], [2, -70], [-11, -73]] },
    },
}

/** A star with five points. @returns {Corner[]} */
const star = (x, y, size) => Array.from({ length: 10 }, (_, index) => {
    const [angle, length] = [Math.PI * (index / 5 - 0.5), index % 2 ? size * 0.5 : size]
    return [x + length * Math.cos(angle), y + length * Math.sin(angle)]
})

/** The star of a disco: a white suit, much hair, and glasses like stars. */
const WHITE = { colors: ["#fbf6ea"], trousers: "#f1ead9", hairColors: ["#2a1c14", "#5a3a22"], clothes: /** @type {("trousers")[]} */ (["trousers"]) }
const PINK = "#ff4fa3"
const GOLD = "#e0a526"

/** @type {Record<"man" | "woman" | "child" | "paper" | "smallPaper" | "star" | "paperStar", Body>} */
const BODIES = {
    man: { size: 1.35, legs: 1, head: 1, hair: ["short"], hairColors: [...COLORS, GREY], clothes: ["trousers"] },
    woman: { size: 1.28, legs: 1, head: 1, hair: ["long", "bun", "tail"], hairColors: [...COLORS, GREY], clothes: ["dress", "trousers"] },
    child: { size: 1, legs: 0.8, head: 1.25, hair: ["short", "tail", "long"], hairColors: COLORS, clothes: ["trousers", "dress"] },
    paper: { size: 1.2, ...PAPER },
    smallPaper: { size: 0.92, ...PAPER },
    star: {
        size: 1.5, legs: 1, head: 1, hair: ["afro"], cuff: 10, ...WHITE,
        details: {
            shirt: { on: "body", color: "#7b3fa0", outline: [[1, -78], [8, -74], [9, -60], [5, -66]] },
            chain: { on: "body", color: GOLD, outline: oval(7.5, -64, 2.4, 2.4) },
            glasses: { on: "head", color: PINK, sharp: true, outline: star(7.5, -90, 6) },
        },
    },
    paperStar: {
        size: 1.3, ...PAPER, hair: ["largeAfro"], ...WHITE,
        details: {
            smile: PAPER.details.smile,
            shirt: { on: "body", color: "#7b3fa0", outline: [[-2, -78], [12, -77], [8, -58]] },
            chain: { on: "body", color: GOLD, outline: oval(7, -62, 3.4, 3.4) },
            glasses: { on: "head", color: PINK, sharp: true, outline: star(9, -102, 9) },
            otherGlass: { on: "head", color: PINK, sharp: true, outline: star(22, -102, 7.5) },
        },
    },
}

/**
 * The bodies that go together. The `star` never comes by chance.
 * @type {Record<string, { star: keyof typeof BODIES, adults: (keyof typeof BODIES)[], children: (keyof typeof BODIES)[] }>}
 */
const STYLES = {
    drawn: { star: "star", adults: ["man", "woman"], children: ["child"] },
    paper: { star: "paperStar", adults: ["paper"], children: ["smallPaper"] },
}

module.exports = { BODIES, STYLES, HAIR, TALL, SHAPES }
