// Holds the entities of a world, and lets all of them go on together.

"use strict"

const { Vehicle } = require("./vehicle.js")

/** @typedef {import("./game-entity.js").GameEntity} GameEntity */

class EntityManager {
    constructor() {
        /** @type {GameEntity[]} */
        this.entities = []
        /** @type {import("./game-entity.js").Telegram[]} */
        this._delayed = []
    }

    /** @param {GameEntity} entity */
    add(entity) {
        this.entities.push(entity)
        entity.manager = this
        return this
    }

    /** @param {GameEntity} entity */
    remove(entity) {
        this.entities = this.entities.filter((each) => each !== entity)
        entity.manager = null
        return this
    }

    /**
     * Lets all entities go on by some seconds. First all look and decide, and then all move, so
     * that none reacts to one that has already moved.
     * @param {number} delta
     */
    update(delta) {
        // One that is added while they move goes on from the next time.
        const all = [...this.entities]
        for (const entity of all) this.updateNeighborhood(entity)
        for (const entity of all) if (entity instanceof Vehicle) entity._decide(delta)
        for (const entity of all) entity.update(delta)
        this._deliverDelayed(delta)
        return this
    }

    /** @param {GameEntity} entity */
    updateNeighborhood(entity) {
        if (!entity.updateNeighborhood) return this
        entity.neighbors = this.entities.filter((other) => other !== entity && other.active && other.position.distanceTo(entity.position) <= entity.neighborhoodRadius)
        return this
    }

    /**
     * @param {GameEntity} sender
     * @param {GameEntity} receiver
     * @param {string} message
     * @param {number} delay In seconds
     * @param {any} data
     */
    sendMessage(sender, receiver, message, delay, data) {
        const telegram = { sender, receiver, message, delay, data }
        if (delay > 0) this._delayed.push(telegram)
        else receiver.handleMessage(telegram)
        return this
    }

    _deliverDelayed(delta) {
        for (const telegram of this._delayed) telegram.delay -= delta
        const due = this._delayed.filter(({ delay }) => delay <= 0)
        this._delayed = this._delayed.filter(({ delay }) => delay > 0)
        for (const telegram of due) telegram.receiver.handleMessage(telegram)
    }
}

exports.EntityManager = EntityManager
