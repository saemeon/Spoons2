// A place or a direction. The methods change the vector itself and return it, as Yuka's do.

"use strict"

class Vector {
    constructor(x = 0, y = 0) {
        this.x = x
        this.y = y
    }

    set(x, y) {
        this.x = x
        this.y = y
        return this
    }

    /** @param {Vector} other */
    copy(other) {
        return this.set(other.x, other.y)
    }

    clone() {
        return new Vector(this.x, this.y)
    }

    /** @param {Vector} other */
    add(other) {
        return this.set(this.x + other.x, this.y + other.y)
    }

    /**
     * Becomes a - b.
     * @param {Vector} a
     * @param {Vector} b
     */
    subVectors(a, b) {
        return this.set(a.x - b.x, a.y - b.y)
    }

    /** @param {number} number */
    multiplyScalar(number) {
        return this.set(this.x * number, this.y * number)
    }

    /** @param {number} number */
    divideScalar(number) {
        return this.set(this.x / number, this.y / number)
    }

    /** @param {Vector} other */
    dot(other) {
        return this.x * other.x + this.y * other.y
    }

    length() {
        return Math.hypot(this.x, this.y)
    }

    /** Gets the length 1. A vector without a length stays as it is. */
    normalize() {
        return this.divideScalar(this.length() || 1)
    }

    /** @param {Vector} other */
    distanceTo(other) {
        return Math.hypot(this.x - other.x, this.y - other.y)
    }
}

exports.Vector = Vector
