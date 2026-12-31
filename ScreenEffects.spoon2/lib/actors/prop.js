// A thing of its own, which goes from hand to hand. It hears two messages: "take", after which the
// one who said it holds it, and "drop" from the one who holds it, after which it lies on the ground.

"use strict"

const { Vector, MovingEntity } = require("../engine/index.js")
const { glyph, glyphScale } = require("../sprites/things.js")
const { Sprite } = require("../sprites/sprite.js")

// How quickly it gets to a new hand. At 9, most of it is done after a quarter of a second.
const EASE = 9
// How high its middle is when it lies on the ground, as a share of its size
const LIES = 0.42

class Prop extends MovingEntity {
    /**
     * @param {import("../kinds/props.js").PropKind} kind
     * @param {import("./actor.js").Actor} holder Who has it at first. Its sprite has a `hand`.
     * @param {() => number} random
     */
    constructor(kind, holder, random) {
        super()
        this.kind = kind
        this.sprite = new Sprite({
            limbs: [{ name: "it", thing: glyph(kind.emoji), scale: glyphScale(kind.size), mirrors: true }],
            size: 1, colors: ["#000000"],
            animations: { still: { frames: [{ it: [[0, 0]] }], duration: 1 } },
        }, holder.sprite.facing, random)
        this.sprite.play("still")
        /** @type {import("./actor.js").Actor | null} */
        this.holder = holder
        /** Where it lies when nobody holds it */
        this.place = new Vector()
        this.position.copy(this._home())
        /** How far it still is from where it belongs */
        this.away = new Vector()
    }

    /** @param {{ sender: any, message: string }} telegram */
    handleMessage({ sender, message }) {
        if (message === "take" && sender !== this.holder) {
            this.holder = sender
        } else if (message === "drop" && sender === this.holder) {
            this.place.copy(new Vector(this.position.x, sender.position.y - LIES * this.kind.size))
            this.holder = null
        } else {
            return false
        }
        this.away.subVectors(this.position, this._home())
        return true
    }

    /** @param {number} delta */
    update(delta) {
        this.away.multiplyScalar(Math.max(0, 1 - EASE * delta))
        this.position.copy(this._home()).add(this.away)
        return this
    }

    /** The scene does not wait for it, but for the one who holds it. */
    isGone() {
        return true
    }

    _home() {
        if (!this.holder) return new Vector().copy(this.place)
        const { position, sprite } = this.holder
        const [x, y] = sprite.pointOf("hand")
        const [ahead, down] = this.kind.hold
        return new Vector(position.x + x + sprite.facing * ahead, position.y + y + down)
    }
}

exports.Prop = Prop
