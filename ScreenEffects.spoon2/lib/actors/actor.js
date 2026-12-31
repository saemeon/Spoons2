// One actor in a scene: a vehicle of the engine that has a sprite and a mind. Its kind says what
// all actors like it share; the actor has only what is its own.

"use strict"

const { Vector, Vehicle, State, StateMachine } = require("../engine/index.js")
const { Sprite } = require("../sprites/sprite.js")
const { pick, choose } = require("../shapes.js")

/**
 * What an actor can do: the animation it shows, how fast it wants to go, and after how many
 * seconds it does something else. That is one of `next`; a name that is in it twice is twice as
 * likely.
 * @typedef {{ animation: string, speed: import("../shapes.js").Range, lasts: import("../shapes.js").Range, next: string[] }} Doing
 *
 * A kind of actor. It begins with the first of its states. Lengths are for a screen of 1,800
 * points across. `reach` is how far from its place it can still be seen, if that is more than 170.
 * @typedef {import("../sprites/sprite.js").Look & { states: Record<string, Doing>, reach?: number }} Kind
 */

// How quickly an actor gets to a new speed. At 6, most of it is done after a third of a second.
const EASE = 6
const REACH = 170

class DoingState extends State {
    /** @param {Doing} doing */
    constructor(doing) {
        super()
        this.doing = doing
    }

    /** @param {Actor} actor */
    enter(actor) {
        actor.speed = pick(actor.random, this.doing.speed)
        actor.until = actor.time + pick(actor.random, this.doing.lasts)
        actor.sprite.play(this.doing.animation)
    }

    /** @param {Actor} actor */
    execute(actor) {
        if (actor.time >= actor.until) actor.mind.changeTo(choose(actor.random, this.doing.next))
    }
}

class Actor extends Vehicle {
    /**
     * @param {Kind} kind
     * @param {{ x: number, y: number, facing: 1 | -1, target: import("../engine/index.js").Vector }} start `target` is where it goes, and may move
     * @param {() => number} random
     */
    constructor(kind, { x, y, facing, target }, random) {
        super()
        this.random = random
        this.target = target
        this.sprite = new Sprite(kind, facing, random)
        this.maxForce = 3000
        this.reach = kind.reach ?? REACH

        // Seconds it has lived, and until when it does what it does
        this.time = 0
        this.until = 0
        this.speed = 0
        this.mind = new StateMachine(this)
        for (const [name, doing] of Object.entries(kind.states)) this.mind.add(name, new DoingState(doing))
        this.mind.changeTo(Object.keys(kind.states)[0])

        this.position.copy(new Vector(x, y))
        this.maxSpeed = this.speed
        this.velocity.copy(new Vector(facing * this.speed, 0))
    }

    /** @param {number} delta */
    update(delta) {
        this.time += delta
        this.maxSpeed += (this.speed - this.maxSpeed) * Math.min(1, EASE * delta)
        super.update(delta)
        this.mind.update()
        this.sprite.update(delta, this.velocity)
        return this
    }

    /** @param {any} telegram */
    handleMessage(telegram) {
        return this.mind.handleMessage(telegram)
    }

    /**
     * Whether it has left for good: it is out of sight, and its target is not on the way back.
     * @param {{ w: number, h: number }} size
     */
    isGone({ w, h }) {
        const { x, y } = this.position
        if (x > -this.reach && x < w + this.reach && y > -this.reach && y < h + this.reach) return false
        const toTarget = new Vector().subVectors(this.target, this.position)
        const toMiddle = new Vector().subVectors(new Vector(w / 2, h / 2), this.position)
        return toTarget.dot(toMiddle) < 0
    }
}

exports.Actor = Actor
