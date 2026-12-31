// One actor in a scene: a vehicle of the engine that has a sprite and a mind. Its kind says what
// all actors like it share; the actor has only what is its own.

"use strict"

const { Vector, Vehicle, State, StateMachine, FleeBehavior } = require("../engine/index.js")
const { Sprite } = require("../sprites/sprite.js")
const { PictureSprite } = require("../sprites/picture-sprite.js")
const { pick, choose } = require("../shapes.js")

/**
 * What an actor can do: the animation it shows, how fast it wants to go, and after how many
 * seconds it does something else. That is one of `next`; a name that is in it twice is twice as
 * likely.
 *
 * Actors can react to each other. What one `tells` when it begins, all others get that are not
 * further away than `within`, after `delay` seconds. `on` says what one does when it gets a
 * message. With `flees`, it goes away from the one who sent it, and with `turns`, it goes back to
 * where it came from.
 * @typedef {{ animation: string, speed: import("../shapes.js").Range, lasts: import("../shapes.js").Range, next: string[],
 *     tells?: { message: string, within?: number, delay?: number }, on?: Record<string, string>, flees?: boolean, turns?: boolean }} Doing
 *
 * A kind of actor. It begins with the first of its states. Lengths are for a screen of 1,800
 * points across. `reach` is how far from its place it can still be seen, if that is more than 170.
 * @typedef {(import("../sprites/sprite.js").Look | import("../sprites/picture-sprite.js").PictureLook) & { states: Record<string, Doing>, reach?: number }} Kind
 */

// How quickly an actor gets to a new speed. At 6, most of it is done after a third of a second.
const EASE = 6
const REACH = 170
// So far one flees from what frightened it.
const FRIGHT = 1200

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
        actor.fright.active = this.doing.flees === true
        if (this.doing.turns) actor.target.copy(new Vector(2 * actor.position.x - actor.target.x, actor.target.y))
        if (this.doing.tells) actor.tell(this.doing.tells)
    }

    /** @param {Actor} actor */
    execute(actor) {
        if (actor.time >= actor.until) actor.mind.changeTo(choose(actor.random, this.doing.next))
    }

    /**
     * @param {Actor} actor
     * @param {{ sender: any, message: string }} telegram
     */
    onMessage(actor, { sender, message }) {
        const next = this.doing.on?.[message]
        if (!next) return false
        actor.fright.target.copy(sender.position)
        actor.mind.changeTo(next)
        return true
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
        /** @type {any} */
        this.sprite = "pictures" in kind ? new PictureSprite(kind, facing, random) : new Sprite(kind, facing, random)
        this.maxForce = 3000
        this.fright = new FleeBehavior(new Vector(), FRIGHT)
        this.fright.weight = 5
        this.steering.add(this.fright)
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

    /**
     * Sends a message to all others that are near enough.
     * @param {{ message: string, within?: number, delay?: number }} news
     */
    tell({ message, within = Infinity, delay = 0 }) {
        for (const other of [...this.manager?.entities ?? []]) {
            if (other !== this && other.position.distanceTo(this.position) <= within) this.sendMessage(other, message, delay)
        }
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
