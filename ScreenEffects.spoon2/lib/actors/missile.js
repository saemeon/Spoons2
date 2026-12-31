// Something that someone throws: it is in their hand until a message says that it flies, and goes in
// a bow to its target. When it gets the message "hit", or is on the ground, it shatters; or it bounces
// off and stays on the ground.

"use strict"

const { Vector, MovingEntity } = require("../engine/index.js")
const { glyph, glyphScale } = require("../sprites/things.js")
const { Sprite, HIDDEN } = require("../sprites/sprite.js")
const { between } = require("../shapes.js")

const GRAVITY = 900     // points per second, each second
const FLIGHT = 1.1      // seconds to the target
// Where it leaves the hand, and where it hits, from the feet of the one and the other.
const HAND = { x: 20, y: -125 }
const HIT = { x: 38, y: -95 }
// A meeting of a missile and its target is a hit. In a tick it flies up to 50 points.
const HITS = { message: "hit", within: 36, at: HIT }

class Missile extends MovingEntity {
    /**
     * @param {import("../kinds/missiles.js").MissileKind} kind
     * @param {import("./actor.js").Actor} thrower
     * @param {import("./actor.js").Actor[]} targets It flies to the first, and warns them all
     * @param {import("./burst.js").Burst} burst It gets a message when this hits
     * @param {number} turn How many throws come before it
     * @param {() => number} random
     */
    constructor(kind, thrower, targets, burst, turn, random) {
        super()
        this.kind = kind
        this.burst = burst
        this.thrower = thrower
        this.targets = targets
        this.turn = turn
        this.random = random
        /** @type {"waits" | "flies" | "falls" | "lies" | "shattered"} */
        this.state = "waits"
        this.sprite = new Sprite({
            limbs: [{ name: "it", thing: glyph(kind.emoji), scale: glyphScale(24), mirrors: true }],
            size: HIDDEN, colors: ["#000000"],
            animations: { still: { frames: [{ it: [[0, 0]] }], duration: 1 } },
        }, thrower.sprite.facing, random)
        this.sprite.play("still")
        this._follow()
    }

    /** @param {{ sender: any, message: string }} telegram */
    handleMessage({ sender, message }) {
        if (message === "hit" && this.state === "flies") return this._hit()
        if (message !== "throw" || sender !== this.thrower || this.state !== "waits") return false
        if (this.turn-- > 0) return true
        this._follow()
        this.state = "flies"
        this.sprite.size = 1
        const facing = this.thrower.sprite.facing
        const way = new Vector().subVectors(this.targets[0].position, this.position).add(new Vector(-facing * HIT.x, HIT.y))
        this.velocity.copy(new Vector(way.x / FLIGHT, way.y / FLIGHT - GRAVITY * FLIGHT / 2))
        // In time to raise the shields
        for (const target of this.targets) this.sendMessage(target, "look out", FLIGHT - 0.5)
        return true
    }

    /** @param {number} delta */
    update(delta) {
        if (this.state === "waits") this._follow()
        if (this.state !== "flies" && this.state !== "falls") return this
        this._fall(delta)
        this.burst.waitAt(this.position)
        const ground = this.thrower.position.y - 8
        if (this.position.y < ground) return this
        this.position.copy(new Vector(this.position.x, ground))
        this.velocity.copy(new Vector())
        this.state = "lies"
        if (this.kind.shatters) this._shatter()
        return this
    }

    /** The scene does not wait for it, unless it moves. */
    isGone() {
        return this.state !== "flies" && this.state !== "falls"
    }

    _follow() {
        const { position, sprite } = this.thrower
        this.position.copy(new Vector(position.x + sprite.facing * HAND.x, position.y + HAND.y))
    }

    _fall(time) {
        const { x, y } = this.velocity
        this.position.add(new Vector(x * time, y * time + GRAVITY * time * time / 2))
        this.velocity.copy(new Vector(x, y + GRAVITY * time))
    }

    _hit() {
        if (this.kind.shatters) return this._shatter()
        this.state = "falls"
        this.velocity.copy(new Vector(-this.velocity.x * between(this.random, 0.15, 0.4), -between(this.random, 120, 260)))
        this.sendMessage(this.burst, "hit")
        return true
    }

    _shatter() {
        this.state = "shattered"
        this.sprite.size = HIDDEN
        this.sendMessage(this.burst, "hit")
        return true
    }
}

exports.Missile = Missile
exports.HITS = HITS
