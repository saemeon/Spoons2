// What can be seen where something hits, for a moment. It waits for the message "hit".

"use strict"

const { MovingEntity } = require("../engine/index.js")
const { Sprite, HIDDEN } = require("../sprites/sprite.js")

class Burst extends MovingEntity {
    /**
     * @param {import("../sprites/sprite.js").Look} look Its animation is `burst`, and is played once
     * @param {1 | -1} facing
     * @param {() => number} random
     */
    constructor(look, facing, random) {
        super()
        this.sprite = new Sprite(look, facing, random)
        this.sprite.play("burst")
        this.sprite.size = HIDDEN
        this.left = 0
    }

    /**
     * Lets it wait at a place, unless it can be seen. What is drawn is blended from its last place, so
     * it has to be near before it is shown.
     * @param {import("../engine/index.js").Vector} position
     */
    waitAt(position) {
        if (this.left <= 0) this.position.copy(position)
    }

    /** @param {{ sender: any, message: string }} telegram */
    handleMessage({ sender, message }) {
        if (message !== "hit") return false
        this.position.copy(sender.position)
        this.sprite.phase = 0
        this.sprite.size = this.sprite.look.size
        this.left = this.sprite.duration
        return true
    }

    /** @param {number} delta */
    update(delta) {
        if (this.left <= 0) return this
        this.left -= delta
        if (this.left <= 0) this.sprite.size = HIDDEN
        else this.sprite.update(delta, this.velocity)
        return this
    }

    isGone() {
        return this.left <= 0
    }
}

exports.Burst = Burst
