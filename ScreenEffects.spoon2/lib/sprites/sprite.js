// How one actor looks: its limbs, its size and colours, and the animation it plays. It gives
// attributes for the elements of an `hs.canvas`, and does not know where the actor goes or why.

"use strict"

const { frameAt } = require("./animation.js")
const { smooth, sharp, radians } = require("./outline.js")
const { pick, choose } = require("../shapes.js")

/**
 * A limb is an outline with a colour, drawn in the order of the list. The colour is that of the
 * sprite, or its own `color`, or one of a list of them, made darker by `shade` (0 is black). Its
 * corners are round, unless it is `sharp`. A limb with a `text` shows that around its one point,
 * in a box of `width`; it is never mirrored, unless it is an `emoji`. The point can have a third
 * number, how many degrees the text is turned, to the right in the look.
 * @typedef {{ name: string, shade?: number, color?: string | string[], sharp?: boolean, text?: string, textSize?: number, width?: number, emoji?: boolean }} Limb
 *
 * `duration` is how many seconds one round takes. An animation that `keepsPhase` begins where the
 * last one was, and not at its first frame, so that a walk goes on.
 * @typedef {{ frames: import("./animation.js").Frames, duration: import("../shapes.js").Range, keepsPhase?: boolean }} Animation
 *
 * A look is drawn around 0, 0 and turned to the right. One that `tilts` points its nose up when it
 * climbs.
 * @typedef {{ limbs: Limb[], size: import("../shapes.js").Range, colors: string[], tilts?: boolean, animations: Record<string, Animation> }} Look
 */

// The size of a sprite that is not to be seen. At 0, its matrix could not be blended back.
const HIDDEN = 0.001

/** A colour made darker: 1 leaves it, 0 is black. */
function shaded(hex, share) {
    const channel = (from) => Math.round(parseInt(hex.slice(from, from + 2), 16) * share).toString(16).padStart(2, "0")
    return `#${channel(1)}${channel(3)}${channel(5)}`
}

class Sprite {
    /**
     * @param {Look} look
     * @param {1 | -1} facing 1 for the right
     * @param {() => number} random
     */
    constructor(look, facing, random) {
        this.look = look
        this.facing = facing
        this.random = random
        this.size = pick(random, look.size)
        this.color = choose(random, look.colors)
        this.playing = ""
        this.duration = 1
        // Not all in step
        this.phase = random()
        /** @type {import("./outline.js").Corner[][]} What was drawn last of each limb */
        this._drawn = []
    }

    /**
     * Plays an animation again and again. One that is playing already goes on.
     * @param {string} name
     */
    play(name) {
        if (name === this.playing) return
        const { duration, keepsPhase } = this.look.animations[name]
        if (this.playing && !keepsPhase) this.phase = 0
        this.playing = name
        this.duration = pick(this.random, duration)
    }

    /**
     * Goes on by some seconds, and turns to where the actor goes.
     * @param {number} delta
     * @param {{ x: number }} velocity
     */
    update(delta, velocity) {
        this.phase = (this.phase + delta / this.duration) % 1
        // Only when it clearly goes the other way
        if (Math.abs(velocity.x) > 40) this.facing = velocity.x > 0 ? 1 : -1
    }

    /** The elements as they are at first, without what `draw` gives. */
    elements() {
        return this.look.limbs.map(({ shade = 1, color, text, textSize, width, emoji }) => {
            const own = shaded(Array.isArray(color) ? choose(this.random, color) : color ?? this.color, shade)
            if (text === undefined) return { type: "segments", action: "fill", closed: true, fillColor: own }
            return {
                // Texts that move hold Hammerspoon up, pictures do not.
                ...emoji ? { asPicture: true } : {},
                type: "text", text, textSize, textWeight: "bold", textDesign: "rounded", textColor: own, textAlignment: "center",
                // A line is 1.2 times as high as its size.
                frame: { x: -width / 2, y: -0.6 * textSize, w: width, h: 1.3 * textSize },
            }
        })
    }

    /**
     * The attributes that put each limb in its place. An outline that is the same as the last time
     * is left out.
     * @param {{ x: number, y: number }} position
     * @param {{ x: number, y: number }} velocity
     * @param {number} scale Points on the screen for one point of the world
     * @returns {Record<string, any>[]}
     */
    draw(position, velocity, scale) {
        const frame = frameAt(this.look.animations[this.playing].frames, this.phase)
        const matrix = this._matrix(position, velocity, scale)
        return this.look.limbs.map((limb, index) => {
            const points = frame[limb.name]
            if (limb.text !== undefined) return { transformation: this._textMatrix(points[0], position, scale, limb.emoji ? this.facing : 1) }
            if (points === this._drawn[index]) return { transformation: matrix }
            this._drawn[index] = points
            return { transformation: matrix, coordinates: limb.sharp ? sharp(points) : smooth(points) }
        })
    }

    /**
     * Where the first point of a limb is now, from the place of the actor. It can be a point that is
     * not drawn, such as a hand.
     * @param {string} name
     * @returns {[number, number]}
     */
    pointOf(name) {
        const [[x, y]] = frameAt(this.look.animations[this.playing].frames, this.phase)[name]
        return [this.facing * x * this.size, y * this.size]
    }

    _matrix(position, velocity, scale) {
        const size = this.size * scale
        const tilt = this.look.tilts ? this.facing * Math.atan2(velocity.y, Math.abs(velocity.x)) * 0.7 : 0
        const [cos, sin] = [Math.cos(tilt) * size, Math.sin(tilt) * size]
        return { m11: cos * this.facing, m12: sin * this.facing, m21: -sin, m22: cos, tX: position.x * scale, tY: position.y * scale }
    }

    /** The matrix of a text at its point of the sprite. With `facing` 1, it can be read. */
    _textMatrix(point, position, scale, facing) {
        const [x, y, degrees = 0] = point
        const size = this.size * scale
        const [cos, sin] = [Math.cos(radians(degrees)) * size, Math.sin(this.facing * radians(degrees)) * size]
        return { m11: cos * facing, m12: sin * facing, m21: -sin, m22: cos, tX: position.x * scale + this.facing * x * size, tY: position.y * scale + y * size }
    }
}

exports.Sprite = Sprite
exports.HIDDEN = HIDDEN
