// Fruit is thrown up from below. A quick move of the mouse through one cuts it in two.

"use strict"

const { Vector, MovingEntity } = require("../engine/index.js")
const { many, between, choose, color } = require("../shapes.js")
const { smooth } = require("../sprites/outline.js")
const { board } = require("../sprites/things.js")
const { worldOn } = require("../scene.js")
const { FRUIT, whole, cut } = require("../kinds/fruit.js")

const THROWS = 9
const PAUSE = 1.35
const GRAVITY = 900
// How far the mouse has to go in a tick to cut, and what is too far to be a move: it has just come.
const QUICK = 28
const FAR = 2000
// How fast the halves go apart
const APART = 170
const DROPS = 9
// So many times larger the fruit is than its drawing
const LARGE = 1.35
const DRIES = 0.7
const TINY = 0.001
// Seconds that the sign with the score is there, and that it takes to come and to go
const SHOWS = 3
const COMES = 0.25
// Under the lower edge by so much, nothing of one can be seen.
const UNDER = 110

/** How near a way from one point to another comes to a place. */
function distanceTo({ x, y }, from, to) {
    const [dx, dy] = [to.x - from.x, to.y - from.y]
    const share = Math.max(0, Math.min(1, ((x - from.x) * dx + (y - from.y) * dy) / (dx * dx + dy * dy || 1)))
    return Math.hypot(x - from.x - dx * share, y - from.y - dy * share)
}

const turned = ({ x, y }, angle, size, scale) => {
    const [cos, sin] = [Math.cos(angle) * size * scale, Math.sin(angle) * size * scale]
    return { transformation: { m11: cos, m12: sin, m21: -sin, m22: cos, tX: x * scale, tY: y * scale } }
}
const drawn = (coordinates, hex) => ({ type: "segments", action: "fill", closed: true, coordinates, fillColor: color(hex, 1) })
const shapes = (all) => all.map(({ points, color: hex, sharp }) => drawn(sharp ? points.map(([x, y]) => ({ x, y })) : smooth(points), hex))

/** Knows where the mouse is and was, and draws the blade: a white trail behind it. */
class Blade extends MovingEntity {
    /** @param {Vector} pointer */
    constructor(pointer) {
        super()
        this.pointer = pointer
        /** The last places of the mouse, the newest first */
        this.places = many(5, () => ({ x: pointer.x, y: pointer.y }))
        /** @type {any} */
        this.sprite = { elements: () => [drawn(this._trail(1), "#ffffff")].map((one) => ({ ...one, withShadow: true, shadow: { blurRadius: 5, color: { alpha: 0.5 }, offset: { x: 0, y: 0 } } })), draw: (_position, _velocity, scale) => [{ coordinates: this._trail(scale) }] }
    }

    update() {
        const { x, y } = this.pointer
        const [last] = this.places
        const hasCome = Math.hypot(x - last.x, y - last.y) > FAR
        this.places = hasCome ? this.places.map(() => ({ x, y })) : [{ x, y }, ...this.places.slice(0, -1)]
        return this
    }

    /** Whether it has just gone through a circle, and at which angle. */
    cuts(place, radius) {
        const [to, from] = this.places
        if (Math.hypot(to.x - from.x, to.y - from.y) < QUICK || distanceTo(place, from, to) > radius) return null
        return Math.atan2(to.y - from.y, to.x - from.x)
    }

    /** Nobody waits for it. */
    isGone() {
        return true
    }

    /** Out along one side of the way, and back on the other. It is widest at the mouse. */
    _trail(scale) {
        const { places } = this
        const sides = places.map(({ x, y }, index) => {
            const [before, after] = [places[Math.max(0, index - 1)], places[Math.min(places.length - 1, index + 1)]]
            const [dx, dy] = [after.x - before.x, after.y - before.y]
            const wide = 6 * (1 - index / (places.length - 1)) / (Math.hypot(dx, dy) || 1)
            return [1, -1].map((side) => ({ x: (x - side * dy * wide) * scale, y: (y + side * dx * wide) * scale }))
        })
        return [...sides.map(([one]) => one), ...sides.map(([, other]) => other).reverse()]
    }
}

class Fruit extends MovingEntity {
    /**
     * @param {import("../kinds/fruit.js").Fruit} fruit
     * @param {{ at: number, x: number, y: number, rise: number, aside: number }} start How high it goes, and how far to the side in a second
     * @param {Blade} blade
     * @param {() => number} random
     */
    constructor(fruit, { at, x, y, rise, aside }, blade, random) {
        super()
        this.radius = LARGE * fruit.radius
        this.floor = y
        this.blade = blade
        this.waits = at
        this.angle = random() * 2 * Math.PI
        this.spin = between(random, -2.5, 2.5)
        this.position.copy(new Vector(x, y))
        this.velocity.copy(new Vector(aside, -Math.sqrt(2 * GRAVITY * rise)))
        /** The two halves, once it is cut @type {{ x: number, y: number, dx: number, dy: number, angle: number, spin: number }[] | null} */
        this.halves = null
        this.dries = 0
        /** Where each drop of juice goes, as an angle and a distance */
        this.drops = many(DROPS, () => ({ angle: random() * 2 * Math.PI, far: between(random, 50, 170), size: between(random, 6, 15) }))
        this.wound = { x, y }
        const parts = [shapes(whole(fruit)), shapes(cut(fruit, 1)), shapes(cut(fruit, -1)), this.drops.map(({ size }) => drawn(smooth([[size, 0], [0, size], [-size, 0], [0, -size]]), fruit.flesh))]
        const counts = parts.map(({ length }) => length)
        /** @type {any} */
        this.sprite = { elements: () => parts.flat().map((one) => ({ ...one, ...turned(this.position, 0, TINY, 1) })), draw: (_position, _velocity, scale) => this._draw(counts, scale) }
    }

    /** @param {number} delta */
    update(delta) {
        this.waits -= delta
        if (this.waits > 0) return this
        this.dries = Math.max(0, this.dries - delta)
        if (this.halves) {
            for (const one of this.halves) {
                one.x += one.dx * delta
                one.y += one.dy * delta + GRAVITY * delta * delta / 2
                one.dy += GRAVITY * delta
                one.angle += one.spin * delta
            }
            return this
        }
        const { position, velocity } = this
        position.copy(new Vector(position.x + velocity.x * delta, position.y + velocity.y * delta + GRAVITY * delta * delta / 2))
        velocity.y += GRAVITY * delta
        this.angle += this.spin * delta
        const angle = this.blade.cuts(position, this.radius)
        if (angle !== null) this._cut(angle)
        return this
    }

    /** @param {number} angle Of the blade */
    _cut(angle) {
        const { x, y } = this.position
        // It goes on, but each half also away from the blade: the one at 1 is on the side to which y points.
        this.halves = [1, -1].map((side) => ({
            x, y, angle, spin: side * 2.2, dx: this.velocity.x - side * APART * Math.sin(angle), dy: Math.max(-350, this.velocity.y) + side * APART * Math.cos(angle),
        }))
        this.wound = { x, y }
        this.dries = DRIES
    }

    isGone() {
        if (this.waits > 0) return false
        return this.halves ? this.dries === 0 && this.halves.every(({ y, dy }) => dy > 0 && y > this.floor) : this.velocity.y > 0 && this.position.y > this.floor
    }

    /** @param {number[]} counts How many elements the whole one, each half and the juice have @param {number} scale */
    _draw([body, ...halves], scale) {
        const isThere = this.waits <= 0
        const wholeAt = turned(this.position, this.angle, isThere && !this.halves ? LARGE : TINY, scale)
        const at = (one) => one ? turned(one, one.angle, LARGE, scale) : turned(this.position, 0, TINY, scale)
        const time = 1 - this.dries / DRIES
        return [
            ...many(body, () => wholeAt), ...[0, 1].flatMap((index) => { const place = at(this.halves?.[index]); return many(halves[index], () => place) }),
            ...this.drops.map(({ angle, far }) => {
                const flies = far * (1 - (1 - time) ** 2)
                const { x, y } = this.wound
                return this.dries ? turned({ x: x + flies * Math.cos(angle), y: y + flies * Math.sin(angle) + 90 * time ** 2 }, 0, Math.max(TINY, 1 - time ** 2), scale) : turned(this.halves ? { x, y } : this.position, 0, TINY, scale)
            }),
        ]
    }
}

/** @param {string} text */
const sign = (text) => board(text, { w: 460, h: 130, radius: 30, ground: "#ffffff", rim: "#ec4a48", width: 8, size: 64, ink: "#2b2d35" })

/** A sign that tells at the end how many were cut. It does not come when none was. */
class Score extends MovingEntity {
    /**
     * @param {Fruit[]} all
     * @param {{ w: number, h: number }} world
     */
    constructor(all, { w, h }) {
        super()
        this.all = all
        this.time = 0
        this.isDone = false
        this.text = ""
        this.position.copy(new Vector(w / 2, h * 0.4))
        const { w: wide, h: high } = sign("")
        /** @type {any} */
        this.sprite = {
            elements: () => [{ thing: sign(""), frame: { x: -wide / 2, y: -high / 2, w: wide, h: high }, ...turned(this.position, 0, TINY, 1) }],
            draw: (_position, _velocity, scale) => {
                const size = Math.max(TINY, Math.min(1, this.time / COMES, (SHOWS - this.time) / COMES))
                // The new text goes with it only once, as it is drawn as a picture.
                const isNew = this.time > 0 && !this.text
                if (isNew) this.text = this._words()
                return [{ ...isNew ? { thing: sign(this.text) } : {}, ...turned(this.position, 0, size, scale) }]
            },
        }
    }

    _words() {
        const cuts = this.all.filter(({ halves }) => halves).length
        return cuts === this.all.length ? `All ${cuts}!` : `${cuts} of ${this.all.length}`
    }

    /** @param {number} delta */
    update(delta) {
        if (!this.all.every((one) => one.isGone())) return this
        if (this.all.some(({ halves }) => halves)) this.time += delta
        this.isDone = this.time === 0 || this.time > SHOWS + 0.1
        return this
    }

    isGone() {
        return this.isDone
    }
}

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {import("../scene.js").Cast}
 */
function fruit(size, random) {
    const world = worldOn(size)
    const { w, h } = world
    // Far away until the scene knows where the mouse is
    const pointer = new Vector(-1e6, -1e6)
    const blade = new Blade(pointer)
    const all = many(THROWS, (index) => many(1 + Math.floor(random() * 4), (number) => {
        const x = w * between(random, 0.12, 0.88)
        return new Fruit(choose(random, Object.values(FRUIT)), {
            at: 0.3 + index * PAUSE + number * 0.14, x, y: h + UNDER, rise: h * between(random, 0.55, 0.9), aside: (w / 2 - x) * between(random, 0, 0.35),
        }, blade, random)
    })).flat()
    // Drawn on top. So it moves last too, and the fruit knows it as it was a tick ago.
    return { actors: [...all, new Score(all, world), blade], pointer }
}

module.exports = fruit
