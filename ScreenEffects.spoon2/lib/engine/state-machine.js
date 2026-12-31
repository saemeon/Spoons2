// What an entity does now. It is in one state at a time, and each state says what comes next.

"use strict"

/** The methods are to be overridden. */
class State {
    /** Called once when the owner gets into the state. */
    enter(owner) {}

    /** Called at each step while the owner is in the state. */
    execute(owner) {}

    /** Called once when the owner leaves the state. */
    exit(owner) {}

    /**
     * Gets a message for the owner.
     * @param {any} owner
     * @param {import("./game-entity.js").Telegram} telegram
     * @returns {boolean} Whether it did something with it
     */
    onMessage(owner, telegram) {
        return false
    }
}

class StateMachine {
    /** @param {any} owner */
    constructor(owner = null) {
        this.owner = owner
        /** @type {State | null} */
        this.currentState = null
        /** @type {State | null} */
        this.previousState = null
        /** @type {Map<string, State>} */
        this.states = new Map()
    }

    /**
     * @param {string} id
     * @param {State} state
     */
    add(id, state) {
        this.states.set(id, state)
        return this
    }

    /** @param {string} id */
    get(id) {
        return this.states.get(id)
    }

    /**
     * Leaves the state and gets into another one, which may be the same again.
     * @param {string} id
     */
    changeTo(id) {
        const next = this.get(id)
        if (!next) throw new Error(`There is no state "${id}"`)
        this.previousState = this.currentState
        this.currentState?.exit(this.owner)
        this.currentState = next
        next.enter(this.owner)
        return this
    }

    /**
     * Whether the owner is in a state.
     * @param {string} id
     */
    in(id) {
        return this.get(id) === this.currentState
    }

    update() {
        this.currentState?.execute(this.owner)
        return this
    }

    /** @param {import("./game-entity.js").Telegram} telegram */
    handleMessage(telegram) {
        return this.currentState?.onMessage(this.owner, telegram) === true
    }
}

exports.State = State
exports.StateMachine = StateMachine
