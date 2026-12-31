"use strict"

// What the Spoon needs from its engine. These tests also hold for Yuka, if it takes the place of
// ours (see lib/engine/README.md); only the last group is about ours alone.

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")
const engine = require("../../ScreenEffects.spoon2/lib/engine/index.js")
const { near } = require("./help.js")

const { Vector, GameEntity, Vehicle, EntityManager, State, StateMachine, SteeringBehavior, SeparationBehavior, AlignmentBehavior, CohesionBehavior, SeekBehavior, FleeBehavior } = engine
const LIB = path.join(__dirname, "../../ScreenEffects.spoon2/lib")
const isOurs = !("z" in new Vector())

const place = ({ x, y }) => [x, y]

function vehicle(x = 0, y = 0, vx = 0, vy = 0) {
    const one = new Vehicle()
    one.position.copy(new Vector(x, y))
    one.velocity.copy(new Vector(vx, vy))
    one.maxSpeed = 100
    one.maxForce = 1000
    return one
}

/** The force of one behaviour on a vehicle. */
const force = (behavior, one) => place(behavior.calculate(one, new Vector(), 0.1))

/** A behaviour that always pushes the same way. */
class Push extends SteeringBehavior {
    constructor(x, y) {
        super()
        this.push = new Vector(x, y)
    }

    calculate(one, result) {
        return result.copy(this.push)
    }
}

describe("steering behaviours", () => {
    it("seek: turns the velocity into full speed to the target", () => {
        // 3-4-5: full speed is (60, 80), and 10 of it is there already.
        near(force(new SeekBehavior(new Vector(30, 40)), vehicle(0, 0, 10, 0)), [50, 80])
    })
    it("flee: turns the velocity into full speed away from the target, if it is near", () => {
        const flee = new FleeBehavior(new Vector(30, 40), 50)
        near(force(flee, vehicle(0, 0, 10, 0)), [-70, -80])
        near(force(flee, vehicle(-1, 0, 10, 0)), [0, 0])
    })
    it("separation: pushes away from each neighbour, by one over its distance", () => {
        const one = vehicle()
        one.neighbors = [vehicle(10, 0), vehicle(0, 20)]
        near(force(new SeparationBehavior(), one), [-0.1, -0.05])
    })
    it("alignment: gives the difference to the mean direction of the neighbours", () => {
        const [one, down, right] = [vehicle(0, 0, 5, 0), vehicle(0, 0, 0, 5), vehicle(0, 0, 5, 0)]
        for (const each of [one, down, right]) each.update(0.1)
        one.neighbors = [down, right]
        // The mean of (0, 1) and (1, 0), less (1, 0)
        near(force(new AlignmentBehavior(), one), [-0.5, 0.5])
    })
    it("cohesion: pulls to the middle of the neighbours with a force of 1", () => {
        const one = vehicle()
        one.neighbors = [vehicle(20, 40), vehicle(40, 40)]
        near(force(new CohesionBehavior(), one), [0.6, 0.8])
    })
    it("do nothing without neighbours", () => {
        for (const Behavior of [SeparationBehavior, AlignmentBehavior, CohesionBehavior]) near(force(new Behavior(), vehicle()), [0, 0])
    })
})

describe("a vehicle", () => {
    it("adds up its behaviours by their weight, and leaves out those that are not active", () => {
        const one = vehicle()
        const [first, second, third] = [new Push(10, 0), new Push(0, 10), new Push(500, 500)]
        second.weight = 3
        third.active = false
        one.steering.add(first).add(second).add(third)
        near(place(one.steering.calculate(0.1, new Vector())), [10, 30])
        one.steering.remove(first)
        near(place(one.steering.calculate(0.1, new Vector())), [0, 30])
    })
    it("gives its largest force to those that come first", () => {
        const one = vehicle()
        one.maxForce = 100
        one.steering.add(new Push(80, 0)).add(new Push(0, 60)).add(new Push(0, 60))
        // The first takes 80 and leaves 20 for the second. Together they are sqrt(80² + 20²) = 82.46
        // long, which leaves 17.54 for the third.
        near(place(one.steering.calculate(0.1, new Vector())), [80, 120 - Math.sqrt(6800)])
    })
    it("changes its velocity by the force, and its place by the velocity", () => {
        const one = vehicle(5, 5, 10, 0)
        one.mass = 2
        one.steering.add(new Push(40, 80))
        one.update(0.5)
        near([place(one.velocity), place(one.position)], [[20, 20], [15, 15]])
    })
    it("goes no faster than its maximum", () => {
        const one = vehicle(0, 0, 300, 400)
        one.update(1)
        near(place(one.position), [60, 80])
    })
    it("still looks where it went when it stops", () => {
        const one = vehicle(0, 0, 0, -50)
        one.update(0.1)
        one.velocity.copy(new Vector(0, 0))
        one.update(0.1)
        near(place(one.getDirection(new Vector())), [0, -1])
    })
})

describe("a manager", () => {
    it("lets its entities go on, until they are taken out", () => {
        const manager = new EntityManager()
        const [stays, leaves] = [vehicle(0, 0, 10, 0), vehicle(0, 0, 10, 0)]
        manager.add(stays).add(leaves).update(1)
        manager.remove(leaves).update(1)
        near([stays.position.x, leaves.position.x], [20, 10])
        assert.deepEqual([stays.manager, leaves.manager], [manager, null])
    })
    it("finds the active neighbours in reach, for those that want them", () => {
        const manager = new EntityManager()
        const [one, edge, out, asleep] = [vehicle(), vehicle(0, 50), vehicle(51, 0), vehicle(1, 0)]
        one.updateNeighborhood = true
        one.neighborhoodRadius = edge.neighborhoodRadius = 50
        asleep.active = false
        for (const each of [one, edge, out, asleep]) manager.add(each)
        manager.update(0.1)
        assert.equal(one.neighbors.length, 1)
        assert.equal(one.neighbors[0], edge)
        assert.equal(edge.neighbors.length, 0)
    })
    it("brings a message at once, or after a delay", () => {
        const got = []
        class Listener extends GameEntity {
            handleMessage({ sender, message, data }) {
                got.push([sender, message, data])
                return true
            }
        }
        const manager = new EntityManager()
        const [from, to] = [new GameEntity(), new Listener()]
        manager.add(from).add(to)
        from.sendMessage(to, "now")
        from.sendMessage(to, "later", 0.5, 7)
        assert.equal(got.length, 1)
        manager.update(0.4)
        assert.equal(got.length, 1)
        manager.update(0.2)
        manager.update(1)
        assert.deepEqual(got.map(([sender, ...rest]) => [sender === from, ...rest]), [[true, "now", null], [true, "later", 7]])
    })
})

describe("a state machine", () => {
    const machine = () => {
        const calls = []
        const state = (name) => Object.assign(new State(), {
            enter: (owner) => calls.push(`${owner} enters ${name}`),
            execute: (owner) => calls.push(`${owner} does ${name}`),
            exit: (owner) => calls.push(`${owner} leaves ${name}`),
            onMessage: (owner, { message }) => message === name,
        })
        return { calls, one: new StateMachine("Ann").add("walk", state("walk")).add("sit", state("sit")) }
    }

    it("enters, does and leaves its states, also when the next is the same", () => {
        const { one, calls } = machine()
        one.changeTo("walk")
        one.update()
        one.changeTo("sit")
        one.changeTo("sit")
        assert.deepEqual(calls, ["Ann enters walk", "Ann does walk", "Ann leaves walk", "Ann enters sit", "Ann leaves sit", "Ann enters sit"])
        assert.deepEqual([one.in("sit"), one.in("walk")], [true, false])
    })
    it("gives messages to the state it is in", () => {
        const { one } = machine()
        const telegram = (message) => ({ sender: null, receiver: null, message, delay: 0, data: null })
        assert.equal(one.handleMessage(telegram("walk")), false)
        one.changeTo("walk")
        assert.deepEqual(["walk", "sit"].map((message) => one.handleMessage(telegram(message))), [true, false])
    })
})

describe("the door of the engine", () => {
    it("is the only file that the rest of the Spoon requires", () => {
        const files = fs.readdirSync(LIB, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".js") && !file.startsWith("engine"))
        const used = files.flatMap((file) => [...fs.readFileSync(path.join(LIB, file), "utf8").matchAll(/(?:require|import)\("([^"]*engine[^"]*)"\)/g)].map(([, name]) => name.replace(/^[./]+/, "")))
        assert.ok(used.length >= 5)
        assert.deepEqual([...new Set(used)], ["engine/index.js"])
    })
})

describe("our own engine", { skip: isOurs ? false : "another engine is in its place" }, () => {
    it("lets all decide before the first one moves, so that their order does not matter", () => {
        const run = (turn) => {
            const manager = new EntityManager()
            const all = [vehicle(0, 0, 90, 0), vehicle(10, 0, -90, 0), vehicle(5, 8, 0, 9)]
            for (const one of all) {
                one.updateNeighborhood = true
                one.neighborhoodRadius = 100
                const behavior = new SeparationBehavior()
                behavior.weight = 1000
                one.steering.add(behavior)
            }
            for (const one of turn([...all])) manager.add(one)
            manager.update(0.1)
            return all.map(({ position }) => place(position))
        }
        near(run((all) => all), run((all) => all.reverse()))
    })
    it("brings only the messages that are due", () => {
        const got = []
        const to = Object.assign(new GameEntity(), { handleMessage: ({ message }) => got.push(message) })
        const manager = new EntityManager().add(to)
        to.sendMessage(to, "soon", 0.1).sendMessage(to, "late", 1)
        manager.update(0.2)
        assert.deepEqual(got, ["soon"])
    })
    it("names a state that it does not know", () => {
        assert.throws(() => new StateMachine().changeTo("fly"), /no state "fly"/)
    })
})
