"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { Vector, EntityManager } = require("../../ScreenEffects.spoon2/lib/engine/index.js")
const { PictureSprite } = require("../../ScreenEffects.spoon2/lib/sprites/picture-sprite.js")
const { frameAt } = require("../../ScreenEffects.spoon2/lib/sprites/animation.js")
const { smooth, bones } = require("../../ScreenEffects.spoon2/lib/sprites/outline.js")
const { Sprite } = require("../../ScreenEffects.spoon2/lib/sprites/sprite.js")
const { Actor } = require("../../ScreenEffects.spoon2/lib/actors/actor.js")
const { crossing } = require("../../ScreenEffects.spoon2/lib/actors/crossing.js")
const { flock } = require("../../ScreenEffects.spoon2/lib/actors/flock.js")
const { human, acting, BODIES } = require("../../ScreenEffects.spoon2/lib/kinds/human/human.js")
const { stoop } = require("../../ScreenEffects.spoon2/lib/kinds/human/arms.js")
const { birdOf, LOOKS } = require("../../ScreenEffects.spoon2/lib/kinds/bird.js")
const { lead, bass, microphone, drums } = require("../../ScreenEffects.spoon2/lib/kinds/band.js")
const { decks } = require("../../ScreenEffects.spoon2/lib/kinds/decks.js")
const moves = require("../../ScreenEffects.spoon2/lib/kinds/human/moves.js")
const { sign, clothPole, trumpet, trombone, drum, placard, megaphone, flag, shield, HOLD } = require("../../ScreenEffects.spoon2/lib/kinds/things.js")
const { cloth } = require("../../ScreenEffects.spoon2/lib/kinds/cloth.js")
const { words, board } = require("../../ScreenEffects.spoon2/lib/sprites/things.js")
const { bunting } = require("../../ScreenEffects.spoon2/lib/kinds/bunting.js")
const { paletteOf, PALETTES } = require("../../ScreenEffects.spoon2/lib/kinds/palettes.js")
const { plane } = require("../../ScreenEffects.spoon2/lib/kinds/plane.js")
const { always, near, textOf } = require("./help.js")
const { BOX, KIND, seeded } = require("./box.js")

const LOOK = { ground: "#ffffff", ink: "#000000", rim: "#ff0000", tilt: 0 }
const STILL = { x: 0, y: 0 }

describe("an animation", () => {
    const { frames } = KIND.animations.walk

    it("blends between the frames of a list, and from the last one back to the first", () => {
        const left = (phase) => frameAt(frames, phase).box[0][0]
        // The second frame, 4 to the right, is at 0.5.
        near([0, 0.25, 0.5, 0.75].map(left), [0, 2, 4, 2])
    })
    it("keeps a limb that lies still as it is", () => {
        assert.equal(frameAt(frames, 0.3).hat, BOX)
    })
    it("asks a function for the frame at a phase", () => {
        assert.deepEqual(frameAt((phase) => ({ box: [[phase, 1]] }), 0.3), { box: [[0.3, 1]] })
    })
})

describe("outlines", () => {
    it("goes through all points and back to the first", () => {
        const curve = smooth(BOX)
        assert.deepEqual(curve.map(({ x, y }) => [x, y]), [...BOX, BOX[0]])
        // At (10, 0), it runs along the line from (0, 0) to (10, -10), a sixth of it to each side.
        near([curve[1].c2x, curve[1].c2y, curve[2].c1x, curve[2].c1y], [10 - 10 / 6, 10 / 6, 10 + 10 / 6, -10 / 6])
    })
    it("hangs a leg down at 0 degrees and swings it forward at 90", () => {
        near(bones([0, 0], 2, [[10, 0, 4]]), [[1, 0], [2, 10], [-2, 10], [-1, 0]])
        near(bones([0, 0], 2, [[10, 90, 4]]), [[0, -1], [10, -2], [10, 2], [0, 1]])
    })
})

describe("a sprite", () => {
    const sprite = (more = {}, facing = 1, random = always(0)) => {
        const one = new Sprite({ ...KIND, ...more }, facing, random)
        one.play("walk")
        return one
    }

    it("draws each limb in the colour of the actor, its own, or one of its own", () => {
        const limbs = [{ name: "box" }, { name: "box", shade: 0.5 }, { name: "hat", color: "#ff0000" }, { name: "hat", color: ["#111111", "#222222"] }, { name: "hat", color: "#404040", shade: 0.5 }]
        assert.deepEqual(sprite({ limbs }, 1, always(0.9)).elements().map(({ fillColor }) => fillColor), ["#406080", "#203040", "#ff0000", "#222222", "#202020"])
    })
    it("goes on with an animation that plays already, and starts another one from its first frame", () => {
        const one = sprite()
        one.update(0.5, STILL)
        one.play("walk")
        near(one.phase, 0.25)
        one.play("stop")
        assert.equal(one.phase, 0)
    })
    it("leaves out an outline that is the same as the last time", () => {
        const one = sprite()
        assert.deepEqual(one.draw(STILL, STILL, 1).map((values) => "coordinates" in values), [true, true])
        one.update(0.1, STILL)
        const [box, hat] = one.draw(STILL, STILL, 1)
        // 0.05 of the way through the frames: a tenth of the way to the second, 4 to the right
        near([box.transformation.tX, hat.transformation.tX], [0.4, 0])
        assert.deepEqual(["coordinates" in box, "coordinates" in hat], [false, false])
    })
    it("only moves an outline that keeps its shape", () => {
        const box = (x, y) => ({ box: [[x, y], [x + 10, y], [x, y + 10]] })
        const look = (second) => ({ limbs: [{ name: "box" }], animations: { walk: { frames: [box(0, 0), second], duration: 1 } } })
        const second = (frame) => {
            const one = sprite(look(frame), -1)
            one.draw(STILL, STILL, 2)
            one.phase = 0.5
            return one.draw({ x: 100, y: 50 }, STILL, 2)[0]
        }
        // 3 to the right in the look is 6 to the left on the screen, as it goes left and is twice as large.
        near(second(box(3, 4)), { transformation: { m11: -2, m12: 0, m21: 0, m22: 2, tX: 194, tY: 108 } })
        const wider = second({ box: [[0, 0], [12, 0], [0, 10]] })
        near(wider.transformation.tX, 200)
        assert.equal(wider.coordinates.length, 4)
    })
    it("is mirrored when it goes left, and points its nose up when it climbs", () => {
        const matrix = (facing, velocity, tilts = false) => sprite({ tilts }, facing).draw({ x: 10, y: 20 }, velocity, 2)[0].transformation
        near(matrix(1, STILL), { m11: 2, m12: 0, m21: 0, m22: 2, tX: 20, tY: 40 })
        near(matrix(-1, STILL), { m11: -2, m12: 0, m21: 0, m22: 2, tX: 20, tY: 40 })
        // The nose is on the x axis, so m12 is how far down it goes: up is less than 0.
        assert.ok(matrix(1, { x: 100, y: -100 }, true).m12 < -1)
        assert.ok(matrix(-1, { x: -100, y: -100 }, true).m12 < -1)
        near(matrix(1, { x: 100, y: -100 }).m12, 0)
    })
    it("turns to where the actor goes", () => {
        const one = sprite()
        one.update(0.1, { x: -30, y: 0 })
        assert.equal(one.facing, 1)
        one.update(0.1, { x: -50, y: 0 })
        assert.equal(one.facing, -1)
    })
    it("never mirrors a text, but puts it at its mirrored place", () => {
        const look = { limbs: [{ name: "sign", thing: words("R", { size: 40, w: 60, color: "#000000" }), scale: 0.5 }], animations: { walk: { frames: [{ sign: [[15, -100]] }], duration: 1 } } }
        const at = (facing) => sprite(look, facing).draw({ x: 500, y: 300 }, STILL, 2)[0]
        near(at(1), { transformation: { m11: 2, m12: 0, m21: 0, m22: 2, tX: 1030, tY: 400 } })
        near(at(-1), { transformation: { m11: 2, m12: 0, m21: 0, m22: 2, tX: 970, tY: 400 } })
        // Turned by 90 degrees: what was to the right is below, and, on the way to the left, above.
        const turned = (facing) => sprite({ ...look, animations: { walk: { frames: [{ sign: [[15, -100, 90]] }], duration: 1 } } }, facing).draw({ x: 500, y: 300 }, STILL, 2)[0].transformation
        near([turned(1).m11, turned(1).m12, turned(1).m21, turned(1).m22], [0, 2, -2, 0])
        near([turned(-1).m11, turned(-1).m12, turned(-1).m21, turned(-1).m22], [0, -2, 2, 0])
        const [{ thing, frame }] = sprite(look).elements()
        // 60 wide and 52 high, half as large, around the point
        near([textOf(thing), frame], ["R", { x: -15, y: -13, w: 30, h: 26 }])
    })
})

describe("a sprite of pictures", () => {
    it("stands on its lower edge, shows its files in turn, and is mirrored when it goes left", () => {
        const one = new PictureSprite({ pictures: { run: { files: ["a", "b"], duration: 1 } }, width: 40, height: 60 }, 1, always(0))
        one.play("run")
        near(one.elements()[0].frame, { x: -20, y: -60, w: 40, h: 60 })
        near(one.draw({ x: 10, y: 20 }, STILL, 2), [{ file: "a", transformation: { m11: 2, m12: 0, m21: 0, m22: 2, tX: 20, tY: 40 } }])
        one.update(0.4, { x: -50 })
        // Still the first file, so it is not set again.
        near(one.draw(STILL, STILL, 2), [{ transformation: { m11: -2, m12: 0, m21: 0, m22: 2, tX: 0, tY: 0 } }])
        one.update(0.2, STILL)
        assert.equal(one.draw(STILL, STILL, 2)[0].file, "b")
    })
})

describe("an actor", () => {
    const actor = (more = {}) => new Actor(KIND, { x: 0, y: 0, facing: 1, target: new Vector(1000, 0), ...more }, always(0))

    it("does one thing after the other", () => {
        const one = actor()
        const doing = [2.9, 0.2, 0.8, 0.2].map((delta) => {
            one.update(delta)
            return [one.sprite.playing, one.speed]
        })
        assert.deepEqual(doing, [["walk", 100], ["stop", 0], ["stop", 0], ["walk", 100]])
    })
    it("slows down for a new speed, and does not jump to it", () => {
        const one = actor()
        one.mind.changeTo("stop")
        one.update(0.1)
        // 6 a second for a tenth: 60% of the way from 100 to 0
        near([one.maxSpeed, one.position.x], [40, 4])
    })
    it("goes straight on when it crosses the screen", () => {
        const one = crossing(KIND, { x: 50, y: 7, facing: -1 }, always(0))
        for (let count = 0; count < 10; count++) one.update(0.1)
        near([one.position.x, one.position.y], [-50, 7])
    })
    it("tells the others that are near, and they do what they do then", () => {
        const kind = { ...KIND, states: { ...KIND.states, walk: { ...KIND.states.walk, on: { boo: "run" } }, shout: { ...KIND.states.stop, tells: { message: "boo", within: 100, delay: 0.3 } }, run: { ...KIND.states.walk, speed: 500, flees: true } } }
        const [one, close, far] = [0, 90, 120].map((x) => new Actor(kind, { x, y: 0, facing: 1, target: new Vector(-9000, 0) }, always(0)))
        const manager = new EntityManager().add(one).add(close).add(far)
        for (const each of [one, close, far]) each.mind.changeTo("walk")
        one.mind.changeTo("shout")
        manager.update(0.2)
        assert.deepEqual([close.mind.in("walk"), far.mind.in("walk")], [true, true])
        manager.update(0.2)
        assert.deepEqual([one, close, far].map(({ mind }) => mind.in("run")), [false, true, false])
        for (let count = 0; count < 10; count++) manager.update(0.1)
        // Away from the one who shouted, though its own way goes to the left
        assert.ok(close.velocity.x > 300, `${close.velocity.x}`)
        close.mind.changeTo("walk")
        assert.equal(close.fright.active, false)
    })
    it("turns back when told so", () => {
        const kind = { ...KIND, states: { ...KIND.states, back: { ...KIND.states.walk, turns: true } } }
        const one = crossing(kind, { x: 300, y: 7, facing: 1 }, always(0))
        one.mind.changeTo("back")
        for (let count = 0; count < 20; count++) one.update(0.1)
        near(one.velocity.y, 0)
        assert.ok(one.position.x < 250, `${one.position.x}`)
        assert.equal(one.sprite.facing, -1)
    })
    it("is gone when it is out of sight, unless its target is on the way back", () => {
        const size = { w: 1000, h: 500 }
        const isGone = (x, target, more = {}) => new Actor({ ...KIND, ...more }, { x, y: 100, facing: 1, target: new Vector(target, 100) }, always(0)).isGone(size)
        assert.deepEqual([isGone(1100, 9000), isGone(1171, 9000), isGone(1171, 500), isGone(-171, 9000)], [false, true, false, false])
        assert.deepEqual([isGone(1300, 9000, { reach: 400 }), isGone(1401, 9000, { reach: 400 })], [false, true])
    })
})

describe("a flock", () => {
    const birds = (count, target) => Array.from({ length: count }, (_, index) => new Actor(KIND, { x: index % 5 * 60, y: Math.floor(index / 5) * 60, facing: 1, target }, seeded(index + 1)))

    it("goes on to its next place when its middle is near, or after a time, and stays at the last", () => {
        const target = new Vector()
        const [one] = birds(1, target)
        const route = flock([one], target, [new Vector(500, 0), new Vector(100, 0), new Vector(800, 0), new Vector(9000, 0)], new Vector())
        const targets = [0.1, 0.1, 3.8, 0.2, 0.1, 5].map((delta) => {
            route.update(delta)
            return target.x
        })
        // 500 is too far; it waits there until 4 seconds are over. 100 is near, so it goes on at once.
        assert.deepEqual(targets, [500, 500, 500, 100, 800, 9000])
    })
    it("is not seen by the birds as one of them", () => {
        const target = new Vector()
        assert.ok(flock(birds(2, target), target, [new Vector()], new Vector()).position.x < -1e6)
    })
})

describe("the kinds of actors", () => {
    const PHASES = Array.from({ length: 16 }, (_, index) => index / 16)
    const load = (name) => require(`../../ScreenEffects.spoon2/lib/kinds/${name}.js`)
    const kinds = { bird: birdOf(), "bird of paper": birdOf("paper"), parrot: birdOf("parrot"), gull: birdOf("gull"), swan: birdOf("swan"), goose: birdOf("goose"), horse: load("horse"), racehorse: load("racers").racehorse(1), greyhound: load("racers").greyhound(1), lure: load("racers").lure, beaver: load("beaver"), elephant: load("elephant").elephant, calf: load("elephant").calf, rocket: load("rocket").rocket, giraffe: load("giraffe"), lion: load("lion"), kangaroo: load("kangaroo"), crocodile: load("crocodile"), rabbit: load("rabbit"), penguin: load("penguin"), fish: load("fish"), cloth: cloth(1, "Hi", 100, 1, paletteOf()), "cloth that flies": cloth(1, "Hi", 100, 1, paletteOf(), true), bunting: bunting(1, ["H", " ", "i"], 1, paletteOf()), plane: plane(1, 1) }

    for (const [name, uses] of Object.entries({ nothing: undefined, sign: sign("A", LOOK), clothPole, trumpet, trombone, drum, placard: placard("Yes", 200), megaphone, flag, shield: shield(false), "raised shield": shield(true) })) {
        for (const body of /** @type {(keyof typeof BODIES)[]} */ (Object.keys(BODIES))) {
            // One in a dress and one in trousers
            for (const [index, number] of [0, 0.9].entries()) kinds[`${body} ${index + 1} with ${name}`] = human(always(number), { body, uses, waves: !uses, speed: 1 })
        }
    }

    for (const [name, { limbs, animations, states }] of Object.entries(kinds)) {
        it(`${name}: has every limb in every frame, always with as many points`, () => {
            const shapes = Object.values(animations).flatMap(({ frames }) => PHASES.map((phase) => {
                const frame = frameAt(frames, phase)
                assert.ok(Object.values(frame).flat(2).every(Number.isFinite))
                return limbs.map((limb) => `${limb.name} ${frame[limb.name].length}`).join()
            }))
            assert.equal(new Set(shapes).size, 1)
        })
        it(`${name}: does only things that it knows`, () => {
            for (const { animation, next } of Object.values(states)) {
                assert.ok(animation in animations)
                assert.ok(next.length && next.every((each) => each in states))
            }
        })
    }

    const extent = (points) => [0, 1].map((axis) => points.map((point) => point[axis])).map((all) => [Math.min(...all), Math.max(...all)])

    it("bird: flies the same way in each look, and beats its wings as fast as the look says", () => {
        const small = birdOf()
        for (const [style, { beat }] of Object.entries(LOOKS)) {
            const { states, animations } = birdOf(style)
            const same = ({ flap, glide, startled }) => [flap, glide, startled].map((state) => ({ ...state, speed: null }))
            assert.deepEqual(same(states), same(small.states), style)
            near(animations.flap.duration, [0.32 * beat, 0.46 * beat])
            near(animations.flutter.duration, [0.2 * beat, 0.26 * beat])
        }
        assert.throws(() => birdOf("duck"), /there are no birds "duck", only drawn, paper, parrot, gull, swan, goose/)
    })
    it("bird: lifts its wings and brings them down in each look, and only they move", () => {
        for (const style of Object.keys(LOOKS)) {
            const { limbs, animations } = birdOf(style)
            const [up, down] = [0, 0.5].map((phase) => frameAt(animations.flap.frames, phase))
            for (const { name } of limbs) {
                // The highest and the lowest point: the wing is 64 degrees up, and 40 down.
                const [[high], [, low]] = [extent(up[name])[1], extent(down[name])[1]]
                if (/Wing|Feathers|band|Tip/.test(name)) assert.ok(high < -15 && low > 7, `${style} ${name}: ${high} ${low}`)
                else assert.equal(up[name], down[name], `${style} ${name}`)
            }
        }
    })
    it("bird: bends its wings, whose tips lag behind", () => {
        // Both times the wing is 12 degrees up. On the way down its tip is still at 47.60 degrees, and on
        // the way up at -23.60: 3 + 13 sin 12 + 19 sin 47.60 up, and 3 + 2.70 - 7.61.
        const tip = (phase) => frameAt(birdOf().animations.flap.frames, phase).nearWing[3][1]
        assert.ok(Math.abs(tip(0.25) + 19.73) < 0.02 && Math.abs(tip(0.75) - 1.9) < 0.02, `${tip(0.25)} ${tip(0.75)}`)
    })
    it("animals: have their feet on the ground, but for a rabbit and a kangaroo that hop", () => {
        const lowest = ({ limbs, animations }, name) => PHASES.map((phase) => Math.max(...limbs.map((limb) => extent(frameAt(animations[name].frames, phase)[limb.name])[1][1])))
        for (const [name, animation] of [["elephant", "walk"], ["elephant", "trumpet"], ["penguin", "waddle"], ["penguin", "slide"], ["rabbit", "sit"], ["giraffe", "walk"], ["giraffe", "look"], ["lion", "walk"], ["lion", "roar"], ["kangaroo", "stand"], ["crocodile", "crawl"], ["crocodile", "snap"]]) {
            for (const y of lowest(kinds[name], animation)) assert.ok(Math.abs(y) < 4.5, `${name} ${animation}: ${y}`)
        }
        // A crocodile crawls so low that one foot is always down.
        for (const phase of PHASES) {
            const { farHind, farFront, nearHind, nearFront } = frameAt(kinds.crocodile.animations.crawl.frames, phase)
            near(extent([...farHind, ...farFront, ...nearHind, ...nearFront])[1][1], 0)
        }
        for (const [name, high] of /** @type {const} */ ([["rabbit", 15], ["kangaroo", 25]])) {
            const hop = lowest(kinds[name], "hop")
            assert.ok(Math.min(...hop) < -high && Math.max(...hop) > -3 && Math.max(...hop) < 4.5, `${name}: ${hop.join(" ")}`)
        }
    })
    it("penguin: looks ahead when it stands and when it slides", () => {
        for (const [animation, height] of [["waddle", 61], ["slide", 25]]) {
            // The second point of the beak is its tip, and the first and the third are at the head.
            const { beak: [upper, tip, lower] } = frameAt(kinds.penguin.animations[animation].frames, 0)
            assert.ok(tip[0] - upper[0] > 11 && tip[0] - lower[0] > 11, animation)
            assert.ok(Math.abs(-tip[1] - height) < 8, `${animation}: ${tip[1]}`)
        }
    })
    it("penguin: lies down and gets up without a jump, and does neither twice", () => {
        const { animations, states } = kinds.penguin
        const at = (name, phase) => frameAt(animations[name].frames, phase).body
        near(at("drop", 0.8), at("slide", 0))
        near(at("rise", 0), at("slide", 0))
        near(at("rise", 0.8), at("waddle", 0))
        // A state ends at the first tick after its time.
        for (const name of ["drop", "rise"]) assert.ok(states[name].lasts + 1 / 15 < animations[name].duration)
    })
    it("elephant: lifts its trunk over its head to trumpet, and has it down before and after", () => {
        const { trumpet, walk } = kinds.elephant.animations
        const heights = (frame) => [extent(frame.trunk)[1], extent(frame.head)[1]]
        const [trunk, head] = heights(frameAt(trumpet.frames, 0.5))
        assert.ok(trunk[0] < head[0] + 15, `${trunk[0]} ${head[0]}`)
        for (const frame of [frameAt(trumpet.frames, 0), frameAt(walk.frames, 0)]) assert.ok(extent(frame.trunk)[1][1] > -30)
        assert.ok(kinds.elephant.states.trumpet.lasts + 1 / 15 < trumpet.duration)
    })
    it("giraffe, lion and crocodile: stop for what they do, and are as before when they go on", () => {
        const middle = (points) => extent(points).map(([low, high]) => (low + high) / 2)
        const gap = (frame, upper, lower) => middle(frame[lower])[1] - middle(frame[upper])[1]
        // How far down the head comes, and how much further open a mouth is, halfway
        for (const [name, action, much, before] of /** @type {const} */ ([
            ["giraffe", "look", (frame) => middle(frame.head)[1], [-185, -125]], ["lion", "roar", (frame) => frame.jaw[2][1] - middle(frame.nose)[1], [14, 20]], ["crocodile", "snap", (frame) => gap(frame, "nostril", "lowTooth4"), [10, 30]],
        ])) {
            const { animations, states } = kinds[name]
            const at = (phase) => much(frameAt(animations[action].frames, phase))
            const [start, half, end] = [at(0), at(0.45), at(0.999)]
            assert.ok(Math.abs(start - end) < 1.5 && start < before[0] && half > before[1], `${name}: ${start} ${half} ${end}`)
            assert.ok(states[action].speed === 0 && states[action].lasts + 1 / 15 < animations[action].duration)
        }
    })
    it("kangaroo: has a young one in the pouch, which moves with the body", () => {
        for (const animation of ["hop", "stand"]) for (const phase of PHASES) {
            const { joey, pouch } = frameAt(kinds.kangaroo.animations[animation].frames, phase)
            const [[left, right], [top, bottom]] = extent(joey)
            const [[from, to], [high, low]] = extent(pouch)
            assert.ok(right > from && left < to && bottom > high && top < low, `${animation} at ${phase}`)
        }
    })
    it("fish: moves its tail much, and its nose hardly", () => {
        const range = (limb, index) => extent(PHASES.map((phase) => frameAt(kinds.fish.animations.swim.frames, phase)[limb][index]))[1]
        const [nose, tail] = [range("body", 5), range("tail", 4)].map(([low, high]) => high - low)
        assert.ok(nose < 0.1 && tail > 8, `${nose} ${tail}`)
    })
    it("human: has a sign at the same height and as large, letter and all, whoever holds it", () => {
        const signs = /** @type {(keyof typeof BODIES)[]} */ (Object.keys(BODIES)).map((body) => {
            const { size, limbs, animations } = human(always(0), { body, uses: sign("A", LOOK), speed: 1 })
            const { board: [[x, y]] } = frameAt(animations.walk.frames, 0.2)
            assert.equal(x, HOLD + (BODIES[body].shoulders ?? 0))
            const { thing, scale } = limbs.find(({ name }) => name === "board")
            assert.equal(textOf(thing), "A")
            return [y, thing.w * scale, thing.h * scale, thing.layers.at(-1).size * scale].map((length) => length * size)
        })
        assert.equal(signs.length, 7)
        for (const sign of signs) near(sign, [-208, 84, 78, 59])
    })
    it("human: a child is smaller than the others, with a larger head for its size", () => {
        const [man, child] = /** @type {(keyof typeof BODIES)[]} */ (["man", "child"]).map((body) => {
            const { size, animations } = human(always(0), { body, speed: 1 })
            const heights = frameAt(animations.walk.frames, 0).head.map(([, y]) => y * size)
            return { top: Math.min(...heights), head: Math.max(...heights) - Math.min(...heights) }
        })
        assert.ok(child.top > man.top * 0.8, `${child.top} and ${man.top}`)
        assert.ok(child.head / child.top < man.head / man.top)
    })
    it("human: goes down to the ground with its hand, and keeps its feet there", () => {
        for (const body of /** @type {(keyof typeof BODIES)[]} */ (Object.keys(BODIES))) {
            const { animations, size } = acting(always(0), { body, does: { stoop: { gesture: stoop, seconds: 1, stands: true, speed: 0, lasts: 1, next: ["stoop"] } } })
            const at = (phase) => frameAt(animations.stoop.frames, phase)
            const lowest = (limb) => Math.max(...limb.map(([, y]) => y))
            for (const phase of [0, 0.1, 0.3, 0.5, 0.9]) for (const leg of ["farLeg", "nearLeg"]) {
                assert.ok(Math.abs(lowest(at(phase)[leg])) < 5, `${body} ${leg} at ${phase}: ${lowest(at(phase)[leg])}`)
            }
            assert.ok(at(0).hand[0][1] * size < at(0.5).hand[0][1] * size - 15, `${body} ${at(0).hand}`)
            assert.ok(at(0.5).hand[0][1] * size > -45, `${body} ${at(0.5).hand}`)
        }
    })
    /** The frame of a move at a phase, for a body. */
    const moving = (body, move, phase) => {
        const { animations } = acting(always(0), { body, does: { move: { gesture: moves[move], seconds: 1, speed: 0, lasts: 1, next: ["move"] } } })
        return frameAt(animations.move.frames, phase)
    }
    it("human: a move works for each body, and has the lower foot on the ground but for a jump", () => {
        // How high the lower foot is: a jump is 34 high in its middle, a run 7, and a kick 4.
        const heights = { run: [[0, 7], [0.25, 0]], disco: [[0, 0], [0.25, 0], [0.5, 0]], kick: [[0, 0], [0.25, 4]], spin: [[0, 0], [0.5, 0]], jump: [[0, 0], [0.15, 0], [0.575, 34]], step: [[0, 0], [0.25, 0]], sway: [[0, 0], [0.4, 0]], pump: [[0, 0], [0.5, 0]], twist: [[0, 0], [0.25, 0]] }
        assert.deepEqual(Object.keys(heights), Object.keys(moves))
        for (const body of /** @type {(keyof typeof BODIES)[]} */ (Object.keys(BODIES))) for (const [move, places] of Object.entries(heights)) for (const [phase, height] of places) {
            const { farLeg, nearLeg } = moving(body, move, phase)
            const lowest = Math.max(...[...farLeg, ...nearLeg].map(([, y]) => y))
            // Paper people lean from side to side as well.
            assert.ok(Math.abs(lowest + height) < (BODIES[body].wobble ? 1 : 1e-9), `${body} ${move} at ${phase}: ${lowest}`)
        }
    })
    it("human: kicks ahead with one leg and then with the other", () => {
        const ahead = (limb) => Math.max(...limb.map(([x]) => x))
        const [near, far] = [0.25, 0.75].map((phase) => moving("man", "kick", phase))
        // Legs of 20 and 19 that point ahead
        assert.ok(ahead(near.nearLeg) > 35 && ahead(near.farLeg) < 15, `${ahead(near.nearLeg)} ${ahead(near.farLeg)}`)
        assert.ok(ahead(far.farLeg) > 35 && ahead(far.nearLeg) < 15, `${ahead(far.nearLeg)} ${ahead(far.farLeg)}`)
    })
    it("human: turns around, and looks ahead again at the end", () => {
        const eye = (phase) => moving("man", "spin", phase).eye.reduce((sum, [x]) => sum + x, 0) / 4
        near([0, 0.25, 0.5, 1].map(eye), [7, 0, -7, 7])
    })
    it("human: bends the knees before it jumps, and leans ahead when it runs", () => {
        const top = (phase) => Math.min(...moving("man", "jump", phase).head.map(([, y]) => y))
        assert.ok(top(0.15) > top(0) + 5 && top(0.575) < top(0) - 20, [0, 0.15, 0.575].map(top).join())
        // The eye is 7 ahead when one stands; 9 degrees over the 48 from the hip are 7.5 more.
        const eye = moving("man", "run", 0.25).eye.reduce((sum, [x]) => sum + x, 0) / 4
        assert.ok(Math.abs(eye - 14.5) < 1.2, `${eye}`)
    })
    it("human: dances from one move to the next without a jump", () => {
        const { torso, head } = moving("man", "spin", 0)
        for (const move of ["disco", "kick", "jump", "step", "sway", "pump", "twist"]) for (const phase of [0, 1]) {
            const other = moving("man", move, phase)
            for (const [limb, points] of Object.entries({ torso, head })) {
                for (const [index, [x, y]] of points.entries()) assert.ok(Math.hypot(other[limb][index][0] - x, other[limb][index][1] - y) < 6, `${move} ${limb}`)
            }
        }
    })
    it("greyhound: touches the ground twice in a round and never goes into it, and flies in between", () => {
        const { greyhound } = require("../../ScreenEffects.spoon2/lib/kinds/racers.js")
        const { frames } = greyhound(1).animations.sprint
        const lowest = (phase) => {
            const { nearHind, farHind, nearFront, farFront } = frameAt(frames, phase)
            return Math.max(...[nearHind, farHind, nearFront, farFront].flat().map(([, y]) => y))
        }
        const all = Array.from({ length: 100 }, (_, index) => lowest(index / 100))
        assert.ok(all.every((y) => y < 1e-9), `${Math.max(...all)}`)
        // It is stretched at 0 and gathered at 0.5. Between them, it stands on the front legs, and then on the hind legs.
        assert.ok(lowest(0) < -4 && lowest(0.5) < -4, `${lowest(0)}, ${lowest(0.5)}`)
        assert.ok(lowest(0.25) > -0.5 && lowest(0.75) > -0.5, `${lowest(0.25)}, ${lowest(0.75)}`)
    })
    it("human: pumps a fist over the head, and steps with one knee up and then the other", () => {
        const top = (limb) => Math.min(...limb.map(([, y]) => y))
        assert.ok(top(moving("man", "pump", 0.5).nearArm) < -88 && top(moving("man", "pump", 0).nearArm) > -80)
        const [near, far] = [0.25, 0.75].map((phase) => moving("man", "step", phase))
        const foot = (limb) => Math.max(...limb.map(([, y]) => y))
        // The upper leg of 20 is 70 degrees up, which is 13 higher. The foot points down again by 2 of it.
        assert.ok(foot(near.nearLeg) < -10 && Math.abs(foot(near.farLeg)) < 1e-9, `${foot(near.nearLeg)}`)
        assert.ok(foot(far.farLeg) < -10 && Math.abs(foot(far.nearLeg)) < 1e-9, `${foot(far.farLeg)}`)
    })
    it("human: a DJ wears headphones on the ear, and the loudspeakers go with each beat", () => {
        for (const [body, ear] of /** @type {const} */ ([["man", [0, -89]], ["paper", [-3, -101]]])) {
            const { animations } = acting(always(0), { body, has: decks, does: { play: { stands: true, seconds: 1, speed: 0, lasts: 1, next: ["play"] } } })
            const at = (phase) => frameAt(animations.play.frames, phase)
            const { cup } = at(0)
            const down = 39 * (1 - BODIES[body].legs)
            near([0, 1].map((axis) => cup.reduce((sum, point) => sum + point[axis], 0) / cup.length), [ear[0], ear[1] + down])
            const wide = (phase) => { const [left, right] = extent(at(phase).low0)[0]; return right - left }
            // 11 and 2.5 more to each side on the beat, which is at 0 and in the middle of the round
            near([0, 0.25, 0.5, 0.75].map(wide), [27, 22, 27, 22])
        }
    })
    it("human: a band moves with its instruments, and hits the drums on the beat", () => {
        const middle = (points) => [0, 1].map((axis) => points.reduce((sum, point) => sum + point[axis], 0) / points.length)
        const away = ([x, y], [a, b]) => Math.hypot(x - a, y - b)
        const plays = (body, has) => {
            const { animations } = acting(always(0), { body, has, does: { play: { stands: true, seconds: 1, speed: 0, lasts: 1, next: ["play"] } } })
            return (phase) => frameAt(animations.play.frames, phase)
        }
        for (const body of /** @type {const} */ (["man", "woman", "child", "paper"])) {
            const [guitar, low, sings, drum] = [lead, bass, microphone, drums("Us")].map((has) => plays(body, has))
            for (let step = 0; step < 16; step++) {
                const phase = step / 16
                // All stand on the ground, and the instrument leans with the body.
                for (const at of [guitar, low, sings]) assert.ok(Math.abs(Math.max(...[...at(phase).farLeg, ...at(phase).nearLeg].map(([, y]) => y))) < 1e-9)
                for (const at of [guitar, low]) assert.ok(away(middle(at(phase)["g-guitar"]), middle(at(phase).torso)) < 28, `${body} at ${phase}`)
                const face = middle(sings(phase).head)
                const mouth = away(middle(sings(phase).ball), face)
                assert.ok(mouth > 8 && mouth < 32, `${body} at ${phase}: ${mouth}`)
            }
            // The snare comes on the second beat of a round, and the cymbal on the first: there the stick is on it.
            const tip = (points) => points.reduce((all, one) => one[0] > all[0] ? one : all)
            const snare = (phase) => away(tip(drum(phase).nearStick), middle(drum(phase).snare.slice(0, 2)))
            const crash = (phase) => away(tip(drum(phase).farStick), middle(drum(phase).crash))
            assert.ok(snare(0.5) < 7 && snare(0) > 18, `${body}: ${snare(0.5)} ${snare(0)}`)
            assert.ok(crash(0) < 9 && crash(0.5) > 18, `${body}: ${crash(0)} ${crash(0.5)}`)
        }
        // The guitarist leans to both sides.
        const lean = (phase) => middle(plays("man", lead)(phase).head)[0]
        assert.ok(Math.abs(lean(0.25) - lean(0.75)) > 8, `${lean(0.25)} ${lean(0.75)}`)
    })
    it("human: a paper one leans from side to side when it walks, but not when it holds something", () => {
        // The head is 80 up: 101, less the 21 that the legs are shorter. 2 * 80 * sin(4°) = 11
        const aside = (kind, phase) => frameAt(kind.animations.walk.frames, phase).head.reduce((sum, [x]) => sum + x, 0) / 8
        const free = human(always(0), { body: "paper", speed: 1 })
        assert.ok(aside(free, 0.25) - aside(free, 0.75) > 8)
        const holds = human(always(0), { body: "paper", uses: flag, speed: 1 })
        near(aside(holds, 0.25), aside(holds, 0.75))
    })
    it("human: nothing stands out from the helmet of the police", () => {
        for (let seed = 1; seed <= 20; seed++) {
            const { animations } = acting(seeded(seed), { body: "paper", inUniform: true, does: { walk: { speed: 1, lasts: 1, next: ["walk"] } } })
            const { hair, helmet } = frameAt(animations.walk.frames, 0)
            const top = (limb) => Math.min(...limb.map(([, y]) => y))
            assert.ok(top(hair) > top(helmet) - 8, `${top(hair)} and ${top(helmet)}`)
        }
    })
    it("human: goes on walking when it starts to wave", () => {
        const one = new Sprite(human(always(0), { body: "man", waves: true, speed: 1 }), 1, always(0.3))
        one.play("walk")
        one.play("wave")
        assert.equal(one.phase, 0.3)
    })
    it("a board: lies within its picture, rim and all", () => {
        const { w, h, layers: [rim, inner, { frame }] } = board("A", { w: 84, h: 78, radius: 14, ground: "#ffffff", rim: "#ff0000", width: 4, size: 59, ink: "#000000" })
        assert.deepEqual([w, h], [84, 78])
        assert.deepEqual(rim, { box: { x: 0, y: 0, w: 84, h: 78 }, radius: 14, fill: "#ff0000" })
        assert.deepEqual(inner, { box: { x: 4, y: 4, w: 76, h: 70 }, radius: 10, fill: "#ffffff" })
        assert.deepEqual(frame, { x: 0, y: 0, w: 84, h: 78 })
    })
    it("human: has a sign that is turned as told", () => {
        const { animations } = human(always(0), { body: "man", uses: sign("A", { ...LOOK, tilt: 5 }), speed: 1 })
        assert.equal(frameAt(animations.walk.frames, 0.2).board[0][2], 5)
    })
    it("bunting: hangs down in the middle, with each letter on its flag", () => {
        const { animations, limbs } = bunting(1, ["H", " ", "i"], 1, paletteOf())
        assert.deepEqual(limbs.map(({ thing }) => textOf(thing)), [undefined, "H", undefined, "i", undefined, undefined])
        for (const phase of PHASES) {
            const frame = frameAt(animations.swing.frames, phase)
            const places = [0, 1, 2, 3, 4].map((index) => {
                // Up from the middle of a flag of 62 to its upper edge, which is on the string.
                const [[x, y, degrees]] = frame[`flag${index}`]
                const angle = degrees * Math.PI / 180
                return [x + 31 * Math.sin(angle), y - 31 * Math.cos(angle)]
            })
            near(places.map(([x]) => x), [-108, -54, 0, 54, 108])
            const down = places.map(([, y]) => y)
            assert.ok(down[0] < down[1] && down[1] < down[2] && down[2] > down[3] && down[3] > down[4], down.join())
        }
    })
    it("cloth: has a fringe between people, and two tails behind a plane", () => {
        const names = (isFlying) => cloth(1, "Hi", 100, 1, paletteOf(), isFlying).limbs.map(({ name }) => name)
        assert.deepEqual([names(false).includes("fringe"), names(true).includes("fringe")], [true, false])
        const back = (isFlying) => Math.min(...frameAt(cloth(1, "Hi", 100, 1, paletteOf(), isFlying).animations.wave.frames, 0.3).cloth.map(([x]) => x))
        near([back(false), back(true)], [-50, -90])
    })
    it("the palettes: each text can be read on each of its grounds", () => {
        // The contrast after WCAG 2, which asks for 3 for large texts
        const light = (hex) => [1, 3, 5].map((from) => parseInt(hex.slice(from, from + 2), 16) / 255)
            .map((share) => share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4)
            .reduce((sum, share, index) => sum + share * [0.2126, 0.7152, 0.0722][index], 0)
        for (const [name, { grounds, ink }] of Object.entries(PALETTES)) {
            for (const ground of grounds) {
                const [low, high] = [light(ground), light(ink)].sort((a, b) => a - b)
                assert.ok((high + 0.05) / (low + 0.05) >= 3, `${name}: ${ink} on ${ground}`)
            }
        }
    })
    it("beaver: shows its face each time it slaps its tail", () => {
        const { animations, states } = kinds.beaver
        const apart = ({ eye, otherEye }) => Math.abs(eye[0][0] - otherEye[0][0])
        for (const phase of PHASES) {
            assert.equal(apart(frameAt(animations.slap.frames, phase)), 14)
            assert.equal(apart(frameAt(animations.walk.frames, phase)), 0)
        }
        // It turns before it slaps, wherever it comes from.
        const before = Object.entries(states).filter(([, { next }]) => next.includes("slap")).map(([name]) => name)
        assert.deepEqual(before, ["turn"])
        assert.equal(states.turn.animation, "face")
    })
})
