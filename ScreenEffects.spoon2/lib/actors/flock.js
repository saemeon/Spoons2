// A flock without a leader. Each member looks only at those near it: it keeps its distance, goes
// the way they go, and stays with them. All want to go to the same place, which changes a few
// times until they leave.

"use strict"

const { Vector, GameEntity, SeparationBehavior, AlignmentBehavior, CohesionBehavior, SeekBehavior, FleeBehavior } = require("../engine/index.js")

/** @typedef {import("./actor.js").Actor} Actor */

const SIGHT = 130      // how far one sees others
const ARRIVED = 200    // how near the middle of the flock must come to a place
const SHY = 170        // how near the mouse may come
const PATIENCE = 4     // seconds until they give up on a place

/** The way of a flock. It cannot be seen; it moves the target when the flock has reached it. */
class Route extends GameEntity {
    /**
     * @param {Actor[]} members
     * @param {import("../engine/index.js").Vector} target The target of all members
     * @param {import("../engine/index.js").Vector[]} places The last one is far out of sight
     */
    constructor(members, target, places) {
        super()
        // Far away, so that nobody takes it for a neighbour
        this.position.copy(new Vector(-1e9, -1e9))
        this.members = members
        this.target = target
        this.places = places
        this.waited = 0
        target.copy(places[0])
    }

    /** @param {number} delta */
    update(delta) {
        this.waited += delta
        const middle = new Vector()
        for (const { position } of this.members) middle.add(position)
        middle.divideScalar(this.members.length)
        const arrived = middle.distanceTo(this.target) < ARRIVED
        if (this.places.length > 1 && (arrived || this.waited > PATIENCE)) {
            this.places.shift()
            this.target.copy(this.places[0])
            this.waited = 0
        }
        return this
    }
}

/**
 * Lets actors fly together along some places.
 * @param {Actor[]} members They all have `target` as their target
 * @param {import("../engine/index.js").Vector} target
 * @param {import("../engine/index.js").Vector[]} places
 * @param {import("../engine/index.js").Vector} pointer Where the mouse is
 * @returns {Route} It has to be in the scene too
 */
function flock(members, target, places, pointer) {
    for (const member of members) {
        member.neighborhoodRadius = SIGHT
        member.updateNeighborhood = true
        // Those that come first matter most when the force is used up.
        for (const [behavior, weight] of /** @type {const} */ ([
            [new FleeBehavior(pointer, SHY), 4],
            [new SeparationBehavior(), 2800],
            [new AlignmentBehavior(), 320],
            [new CohesionBehavior(), 180],
            [new SeekBehavior(target), 1.1],
        ])) {
            behavior.weight = weight
            member.steering.add(behavior)
        }
    }
    return new Route(members, target, places)
}

exports.flock = flock
