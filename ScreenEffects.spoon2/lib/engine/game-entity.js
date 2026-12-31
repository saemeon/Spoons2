// A thing in the world. It has a place, can look at its neighbours, and can get messages.

"use strict"

const { Vector } = require("./vector.js")

/**
 * A message from one entity to another.
 * @typedef {{ sender: GameEntity, receiver: GameEntity, message: string, delay: number, data: any }} Telegram
 */

class GameEntity {
    constructor() {
        this.name = ""
        /** One that is not active is no neighbour of others. */
        this.active = true
        this.position = new Vector()
        /** @type {import("./entity-manager.js").EntityManager | null} */
        this.manager = null

        /** @type {GameEntity[]} Those within `neighborhoodRadius`, if `updateNeighborhood` is true */
        this.neighbors = []
        this.neighborhoodRadius = 1
        this.updateNeighborhood = false
    }

    /**
     * Goes on by some seconds. To be overridden.
     * @param {number} delta
     */
    update(delta) {
        return this
    }

    /**
     * Sends a message, which arrives after `delay` seconds.
     * @param {GameEntity} receiver
     * @param {string} message
     * @param {number} [delay]
     * @param {any} [data]
     */
    sendMessage(receiver, message, delay = 0, data = null) {
        if (!this.manager) throw new Error("An entity needs a manager to send a message")
        this.manager.sendMessage(this, receiver, message, delay, data)
        return this
    }

    /**
     * Gets a message. To be overridden.
     * @param {Telegram} telegram
     * @returns {boolean} Whether it did something with it
     */
    handleMessage(telegram) {
        return false
    }
}

exports.GameEntity = GameEntity
