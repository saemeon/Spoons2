// How one actor looks: its limbs, its size and colours, and the animation it plays. It gives
// attributes for the elements of an `hs.canvas`, and does not know where the actor goes or why.

"use strict"

const { frameAt } = require("./animation.js")
const { flat } = require("../drawing/objects.js")
const { smooth, sharp, radians } = require("./outline.js")
const { pick, choose } = require("../shapes.js")

/**
 * A limb is an outline with a colour, drawn in the order of the list. The colour is that of the
 * sprite, or its own `color`, or one of a list of them, made darker by `shade` (0 is black). Its
 * corners are round, unless it is `sharp`. A limb with a `thing` shows that object of the shared core
 * as a picture, with its middle at the one point of the limb, `scale` times as large. It is never
 * mirrored, so that it can be read, unless it `mirrors`. The point can have a third number, how many
 * degrees the thing is turned, to the right in the look.
 * @typedef {{ name: string, shade?: number, color?: string | string[], sharp?: boolean, thing?: import("../drawing/objects.js").Thing, scale?: number, mirrors?: boolean }} Limb
 *
 * `duration` is how many seconds one round takes. An animation that `keepsPhase` begins where the
 * last one was, and not at its first frame, so that a walk goes on.
 * @typedef {{ frames: import("./animation.js").Frames, duration: import("../shapes.js").Range, keepsPhase?: boolean }} Animation
 *
 * A look is drawn around 0, 0 and turned to the right. One that `tilts` points its nose up when it
 * climbs. One that `heads`, such as a spider seen from above, points it wherever it goes.
 * @typedef {{ limbs: Limb[], size: import("../shapes.js").Range, colors: string[], tilts?: boolean, heads?: boolean, animations: Record<string, Animation> }} Look
 */

// The size of a sprite that is not to be seen. At 0, its matrix could not be blended back.
const HIDDEN = 0.001
// So far one that heads somewhere turns at most in a second, in degrees.
const TURNS = 900
// Lengths that differ by less are the same, as they are computed.
const SAME = 1e-6

/** A colour made darker: 1 leaves it, 0 is black. */
function shaded(hex, share) {
    const channel = (from) => Math.round(parseInt(hex.slice(from, from + 2), 16) * share).toString(16).padStart(2, "0")
    return `#${channel(1)}${channel(3)}${channel(5)}`
}

/**
 * How far an outline has moved, or null if its shape has changed.
 * @param {import("./outline.js").Corner[] | undefined} before
 * @param {import("./outline.js").Corner[]} now
 * @returns {[number, number] | null}
 */
function shift(before, now) {
    if (before === now) return [0, 0]
    if (before?.length !== now.length) return null
    const [x, y] = [now[0][0] - before[0][0], now[0][1] - before[0][1]]
    const isSame = now.every((point, index) => Math.abs(point[0] - before[index][0] - x) < SAME && Math.abs(point[1] - before[index][1] - y) < SAME)
    return isSame ? [x, y] : null
}

/** A matrix that moves by `x` and `y` first. */
const moved = (matrix, [x, y]) => ({ ...matrix, tX: matrix.tX + matrix.m11 * x + matrix.m21 * y, tY: matrix.tY + matrix.m12 * x + matrix.m22 * y })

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
        /** Where it heads, in radians, down from the right or the left that it faces */
        this.heading = 0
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
     * @param {{ x: number, y: number }} velocity
     */
    update(delta, velocity) {
        this.phase = (this.phase + delta / this.duration) % 1
        if (this.look.heads) return this._head(delta, velocity)
        // Only when it clearly goes the other way
        if (Math.abs(velocity.x) > 40) this.facing = velocity.x > 0 ? 1 : -1
    }

    /** Turns to where it goes, the short way round. It never mirrors, and stays as it is when it stops. */
    _head(delta, { x, y }) {
        if (Math.hypot(x, y) < 1) return
        const wanted = Math.atan2(y, this.facing * x)
        const way = Math.atan2(Math.sin(wanted - this.heading), Math.cos(wanted - this.heading))
        const most = radians(TURNS) * delta
        this.heading += Math.max(-most, Math.min(most, way))
    }

    /** The elements as they are at first, without what `draw` gives. */
    elements() {
        return this.look.limbs.map(({ shade = 1, color, thing, scale = 1 }) => {
            if (thing) return { thing, frame: { x: -thing.w * scale / 2, y: -thing.h * scale / 2, w: thing.w * scale, h: thing.h * scale } }
            const own = shaded(Array.isArray(color) ? choose(this.random, color) : color ?? this.color, shade)
            return flat({ w: 0, h: 0, layers: [{ outline: [], fill: own }] }, { x: 0, y: 0 })[0]
        })
    }

    /**
     * The attributes that put each limb in its place. An outline of the same shape as the last time
     * is left out and only moved, as a body does in a walk: a new outline costs much more.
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
            if (limb.thing) return { transformation: this._thingMatrix(points[0], position, scale, limb.mirrors ? this.facing : 1) }
            const way = shift(this._drawn[index], points)
            if (way) return { transformation: moved(matrix, way) }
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
        const tilt = this.look.heads ? this.facing * this.heading : this.look.tilts ? this.facing * Math.atan2(velocity.y, Math.abs(velocity.x)) * 0.7 : 0
        const [cos, sin] = [Math.cos(tilt) * size, Math.sin(tilt) * size]
        return { m11: cos * this.facing, m12: sin * this.facing, m21: -sin, m22: cos, tX: position.x * scale, tY: position.y * scale }
    }

    /** The matrix of a thing at its point of the sprite. With `facing` 1, it can be read. */
    _thingMatrix(point, position, scale, facing) {
        const [x, y, degrees = 0] = point
        const size = this.size * scale
        const [cos, sin] = [Math.cos(radians(degrees)) * size, Math.sin(this.facing * radians(degrees)) * size]
        return { m11: cos * facing, m12: sin * facing, m21: -sin, m22: cos, tX: position.x * scale + this.facing * x * size, tY: position.y * scale + y * size }
    }
}

exports.Sprite = Sprite
exports.HIDDEN = HIDDEN
