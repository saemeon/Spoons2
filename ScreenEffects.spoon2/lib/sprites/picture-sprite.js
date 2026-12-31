// How an actor looks that is made of pictures from files. Its frames switch and do not blend. It
// does the same as a sprite (see sprite.js) for the actor and the scene.

"use strict"

const { pick } = require("../shapes.js")

/**
 * The files of an animation are its frames. All pictures have the same size, look to the right and
 * have their feet on the lower edge.
 * @typedef {{ pictures: Record<string, { files: string[], duration: import("../shapes.js").Range }>, width: number, height: number }} PictureLook
 */

class PictureSprite {
    /**
     * @param {PictureLook} look
     * @param {1 | -1} facing 1 for the right
     * @param {() => number} random
     */
    constructor(look, facing, random) {
        this.look = look
        this.facing = facing
        this.random = random
        this.size = 1
        this.playing = ""
        this.duration = 1
        this.phase = random()
        this._drawn = ""
    }

    /** @param {string} name */
    play(name) {
        if (name === this.playing) return
        this.playing = name
        this.duration = pick(this.random, this.look.pictures[name].duration)
    }

    /**
     * @param {number} delta
     * @param {{ x: number }} velocity
     */
    update(delta, velocity) {
        this.phase = (this.phase + delta / this.duration) % 1
        if (Math.abs(velocity.x) > 40) this.facing = velocity.x > 0 ? 1 : -1
    }

    elements() {
        const { width, height } = this.look
        return [{ type: "image", file: this._file(), imageScaling: "scaleProportionally", frame: { x: -width / 2, y: -height, w: width, h: height } }]
    }

    /**
     * @param {{ x: number, y: number }} position
     * @param {{ x: number, y: number }} velocity
     * @param {number} scale Points on the screen for one point of the world
     * @returns {Record<string, any>[]}
     */
    draw(position, velocity, scale) {
        const transformation = { m11: this.facing * scale, m12: 0, m21: 0, m22: scale, tX: position.x * scale, tY: position.y * scale }
        const file = this._file()
        if (file === this._drawn) return [{ transformation }]
        this._drawn = file
        return [{ transformation, file }]
    }

    _file() {
        const { files } = this.look.pictures[this.playing]
        return files[Math.floor(this.phase * files.length) % files.length]
    }
}

exports.PictureSprite = PictureSprite
