// The finish of a race. It comes up from the ground, sees who gets to it first, shows the number, and goes
// down again when all have passed. The winner gets the message "won", and `burst` the message "hit".

"use strict"

const { MovingEntity } = require("../engine/index.js")
const { Sprite } = require("../sprites/sprite.js")

// How quickly it comes up and goes down. At 4, most of it is done after half a second.
const EASE = 4
// How long it stays after the last one
const STAYS = 1.2

class Finish extends MovingEntity {
    /**
     * @param {import("../sprites/sprite.js").Look & { height: number }} look Its animations are `waits` and, for each number, `won1` and so on. `height` is how far it has to go down
     * @param {{ x: number, y: number, facing: 1 | -1, nose: number }} place `nose` is how far the nose of a runner is ahead of its place
     * @param {import("./actor.js").Actor[]} runners In the order of their numbers
     * @param {import("./burst.js").Burst} burst
     * @param {() => number} random
     */
    constructor(look, { x, y, facing, nose }, runners, burst, random) {
        super()
        this.sprite = new Sprite(look, facing, random)
        this.sprite.play("waits")
        this.runners = runners
        this.burst = burst
        this.ground = y
        this.under = y + look.height
        this.position.x = x
        this.position.y = this.under
        this.nose = nose
        this.left = STAYS
        /** @type {import("./actor.js").Actor | null} */
        this.winner = null
    }

    /** @param {number} delta */
    update(delta) {
        // How far each nose is past the line
        const past = this.runners.map(({ position }) => (position.x - this.position.x) * this.sprite.facing + this.nose)
        const first = past.indexOf(Math.max(...past))
        if (!this.winner && past[first] >= 0) {
            this.winner = this.runners[first]
            this.sprite.play(`won${first + 1}`)
            this.sendMessage(this.winner, "won")
            this.sendMessage(this.burst, "hit")
        }
        if (past.every((way) => way > 0)) this.left -= delta
        const goal = this.left > 0 ? this.ground : this.under
        this.position.y += (goal - this.position.y) * Math.min(1, EASE * delta)
        return this
    }

    isGone() {
        return this.left <= 0 && this.under - this.position.y < 1
    }
}

exports.Finish = Finish
