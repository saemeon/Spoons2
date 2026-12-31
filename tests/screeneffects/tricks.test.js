"use strict"

// The effects that are not a group that crosses the screen.

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { scene, LIMIT, TICK } = require("../../ScreenEffects.spoon2/lib/scene.js")
const { effects } = require("../../ScreenEffects.spoon2/lib/effects.js")
const { near, textOf } = require("./help.js")
const { seeded } = require("./box.js")

// As wide as the world, so that a point of the world is a point on the screen.
const SCREEN = { w: 1800, h: 1100 }
const WINDOWS = [{ x: 200, y: 420, w: 700, h: 500 }, { x: 750, y: 250, w: 800, h: 600 }]
const AWAY = { x: -5000, y: -5000 }

const cast = (name, seed = 1, options = {}) => {
    const all = effects[name](SCREEN, seeded(seed), options)
    return Array.isArray(all) ? { parts: all } : all
}

/** Plays a cast to its end. `look` gets the elements as they are after each move, and the time. */
function run(one, look = (() => {}), pointer = (() => AWAY)) {
    const act = scene([one], SCREEN)
    const all = act.elements.map((element) => ({ ...element }))
    look(all, -1)
    let last = 0
    for (let now = 0; now !== null;) {
        const { changes, again } = act.next(now, pointer(now))
        for (const { attributes } of changes) for (const [index, values] of attributes) Object.assign(all[index], values)
        look(all, now)
        last = now
        now = again
    }
    return { all, end: last }
}

/** Whether something of an element can be seen on the screen. */
function isSeen({ type, fillColor, strokeColor, fillGradientColors, frame, coordinates, transformation: { m11, m12, m21, m22, tX, tY } = { m11: 1, m12: 0, m21: 0, m22: 1, tX: 0, tY: 0 } }) {
    const colors = fillGradientColors ?? [fillColor ?? strokeColor ?? {}]
    if (colors.every(({ alpha = 1 }) => alpha === 0)) return false
    const box = frame ?? { x: 0, y: 0, ...SCREEN }
    const corners = (coordinates ?? [[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => ({ x: box.x + x * box.w, y: box.y + y * box.h }))).map(({ x, y }) => ({ x: m11 * x + m21 * y + tX, y: m12 * x + m22 * y + tY }))
    const [xs, ys] = [corners.map(({ x }) => x), corners.map(({ y }) => y)]
    const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
    // A line can have no width, but no area is so thin.
    const isLarge = strokeColor ? Math.max(right - left, bottom - top) > 1 : Math.min(right - left, bottom - top) > 0.5
    return type !== undefined && isLarge && right > 0 && left < SCREEN.w && bottom > 0 && top < SCREEN.h
}

describe("each trick", () => {
    const options = { glass: {}, "glass of paper": { style: "paper" }, "spider corner": {}, "spider screen": { type: "screen" }, insects: {}, termites: {}, mower: {}, toasters: {}, balloons: {}, hearts: {}, fruit: {}, spotlight: {}, lasers: {}, blizzard: {}, "blizzard on windows": { windows: () => WINDOWS }, beer: {}, cat: {}, rooftops: {}, "rooftops on windows": { windows: () => WINDOWS } }
    for (const [title, option] of Object.entries(options)) {
        it(`${title}: shows nothing at first, something later, and leaves nothing`, () => {
            for (let seed = 1; seed <= 4; seed++) {
                let most = 0
                const { all, end } = run(cast(title.split(" ")[0], seed, option), (now, time) => {
                    if (time < 0) assert.deepEqual(now.filter(isSeen), [], `seed ${seed} starts in sight`)
                    most = Math.max(most, now.filter(isSeen).length)
                })
                assert.ok(most > 0, "never came")
                assert.deepEqual(all.filter(isSeen), [], `seed ${seed} leaves something`)
                assert.ok(end < 60 && end < LIMIT, `${end}`)
            }
        })
    }
})

describe("broken glass", () => {
    it("lets each piece fall under the screen, and come back to where it was", () => {
        const { parts } = cast("glass")
        const pieces = parts.filter(({ steps }) => steps.length === 4)
        // 15 rays with 3 rings that fall
        assert.equal(pieces.length, 45)
        for (const { element, steps: [, falls, home] } of pieces) {
            const { m12, m22, tY } = falls.to.transformation
            assert.ok(element.coordinates.every(({ x, y }) => m12 * x + m22 * y + tY > SCREEN.h))
            near(home.to.transformation, { m11: 1, m12: 0, m21: 0, m22: 1, tX: 0, tY: 0 })
            assert.ok(home.at >= falls.at + falls.seconds)
        }
    })
    it("breaks when the stone, which someone has thrown, is there", () => {
        const { parts, actors: [thrower] } = cast("glass", 2)
        const [out, flight] = parts.at(-1).steps
        const cracks = Math.min(...parts.slice(0, -1).flatMap(({ steps }) => steps[0].at))
        near(cracks, flight.at + flight.seconds)
        // The stone leaves the hand, not the middle of nowhere.
        let hand = null
        run({ parts, actors: [thrower] }, (_, now) => { if (now >= out.at && !hand) hand = { ...thrower.position } })
        assert.ok(Math.abs(out.to.transformation.tX - hand.x) < 60, `${out.to.transformation.tX} and ${hand.x}`)
    })
})

describe("a spider", () => {
    for (const type of ["corner", "screen"]) {
        it(`${type}: is at both ends of each thread when it is spun`, () => {
            const { parts, actors: [spider] } = cast("spider", 3, { type })
            assert.ok(parts.length > 100)
            const where = (time) => {
                const after = spider.stops.findIndex(({ at }) => at > time)
                const [from, to] = [spider.stops[after - 1], spider.stops[after]]
                const share = (time - from.at) / (to.at - from.at)
                return { x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share }
            }
            for (const { steps: [first, second] } of parts) {
                const ends = [[first.at + 1e-9, 0], [second.at + second.seconds - 1e-9, 2]]
                for (const [time, end] of ends) {
                    const [at, thread] = [where(time), second.to.coordinates[end]]
                    assert.ok(Math.hypot(at.x - thread.x, at.y - thread.y) < 0.01)
                }
            }
        })
    }
    it("spins its web in peace, and then runs from the mouse, but not twice", () => {
        const { parts, actors: [spider], others, pointer } = cast("spider", 3)
        const done = others[0].from
        const hub = { x: spider.stops.find(({ at }) => at === done).x, y: 280 }
        let hasLeft = 0
        run({ parts, actors: [spider], others, pointer }, (_, now) => {
            if (!hasLeft && others[0].hasRun) hasLeft = now
        }, () => hub)
        assert.ok(hasLeft >= done && hasLeft < done + 3 * TICK, `${hasLeft} and ${done}`)
        const { others: [calm], ...rest } = cast("spider", 3)
        run({ ...rest, others: [calm] }, undefined, () => ({ x: hub.x + 200, y: hub.y }))
        assert.equal(calm.hasRun, false)
    })
    it("refuses a web that it does not know", () => {
        assert.throws(() => cast("spider", 1, { type: "attic" }), /no web "attic", only corner, screen/)
    })
})

describe("insects", () => {
    it("has ants on one road, one behind the other, and ladybirds that run from the mouse", () => {
        const { actors } = cast("insects")
        const ants = actors.filter((one) => "stops" in one)
        assert.deepEqual([ants.length, actors.length], [26, 31])
        // All on the same way, but for 9 to each side
        for (const { stops } of ants) stops.forEach(({ x, y }, index) => assert.ok(Math.abs(y - ants[0].stops[index].y) <= 18 && x === ants[0].stops[index].x))
        for (let index = 1; index < ants.length; index++) assert.ok(ants[index].stops[0].at > ants[index - 1].stops[0].at)

        const nearest = (mouse) => {
            let least = Infinity
            const one = cast("insects", 5)
            run(one, () => { for (const { position, stops } of one.actors) if (!stops) least = Math.min(least, Math.hypot(position.x - 900, position.y - 550)) }, () => mouse)
            return least
        }
        const [free, shy] = [nearest(AWAY), nearest({ x: 900, y: 550 })]
        assert.ok(shy > free && shy > 60, `${free} and ${shy}`)
    })
})

describe("termites", () => {
    it("eat each hole where they are, and it closes when all have left", () => {
        const { parts, actors } = cast("termites")
        // 14 with 4 meals each, and an edge around each hole
        assert.equal(parts.length, 2 * 14 * 4)
        const eating = actors.flatMap(({ stops }) => stops.filter(({ animation }) => animation === "eat"))
        const left = Math.max(...actors.map(({ stops }) => stops.at(-1).at))
        for (const { steps } of parts) {
            const { tX, tY } = steps[0].to.transformation
            assert.ok(eating.some(({ at, x, y }) => at === steps[0].at && x === tX && y === tY))
            assert.ok(steps.at(-1).at >= left)
        }
    })
})

describe("a lawn", () => {
    it("is cut where the mower is, in both rows, and only once it has grown", () => {
        for (const seed of [1, 2]) {
            const one = cast("mower", seed)
            const tufts = one.parts.filter(({ steps, element }) => steps.length === 4 && element.coordinates.length === 15)
            assert.equal(tufts.length, 160)
            const places = one.actors.map(() => new Map())
            run(one, (_, now) => one.actors.forEach(({ position }, row) => places[row].set(now, position.x)))
            tufts.forEach(({ element, steps: [grows, cut] }, index) => {
                assert.ok(cut.at >= grows.at + grows.seconds, "is cut while it grows")
                const row = index < 80 ? 0 : 1
                const [, x] = [...places[row]].findLast(([time]) => time <= cut.at)
                const way = one.actors[row].sprite.facing
                // The blade is 75 ahead, and a tick is 18 long.
                assert.ok(Math.abs(x + way * 75 - element.transformation.tX) < 25, `row ${row}: ${x} and ${element.transformation.tX}`)
            })
            assert.notEqual(one.actors[0].sprite.facing, one.actors[1].sprite.facing)
        }
    })
})

describe("toasters and balloons", () => {
    it("lets toasters fly down to one side, all at the same slope", () => {
        const { actors } = cast("toasters")
        for (const { stops: [from, to] } of actors) near((to.y - from.y) / Math.abs(to.x - from.x), 0.42)
        assert.equal(new Set(actors.map(({ stops: [from, to] }) => Math.sign(to.x - from.x))).size, 1)
    })
    it("lets the balloon burst that the mouse touches, and no other", () => {
        const one = cast("balloons")
        const [touched, ...others] = one.actors
        let time = 0
        // The mouse waits for the first one in the middle of the screen, until it has burst.
        run(one, (_, now) => { time ||= touched.left < Infinity ? now : 0 }, () => time || touched.position.y > 600 ? AWAY : { ...touched.position })
        assert.ok(time > 0)
        assert.ok(touched.position.y > 400 && touched.position.y < 620, `${touched.position.y}`)
        for (const { left, position } of others) if (left === Infinity) assert.ok(position.y < -160)
        assert.ok(others.filter(({ left }) => left === Infinity).length > 20)
        // It has to be on the balloon, not only near it: they are up to 1.45 times 34 wide on each side.
        const calm = cast("balloons")
        run(calm, undefined, () => ({ x: calm.actors[0].position.x + 90, y: calm.actors[0].position.y }))
        assert.equal(calm.actors[0].left, Infinity)
    })
})

describe("fruit", () => {
    /** Throws the fruit of a seed, and moves the mouse to and fro on the way of the first one, always as high, with a speed. */
    const swipe = (seed, speed) => {
        const one = cast("fruit", seed)
        const first = one.actors[0]
        // Where it is on its way up at 700: it has to rise by 510, and is slower by 900 each second.
        const { x: aside, y: up } = first.velocity
        const middle = first.position.x + aside * (-up - Math.sqrt(up * up - 2 * 900 * 510)) / 900
        const seen = []
        run(one, () => { if (first.halves && !seen.length) seen.push({ halves: first.halves.map((half) => ({ ...half })) }) },
            (now) => ({ x: middle + ((Math.round(now / TICK) % 2) - 0.5) * speed * TICK, y: 700 }))
        return { first, seen: seen[0] }
    }
    it("is cut by a quick move, into halves that fly apart on both sides of the blade", () => {
        for (const seed of [1, 2, 3]) {
            const { first, seen } = swipe(seed, 3000)
            assert.ok(seen, `seed ${seed} was not cut`)
            const [below, above] = seen.halves
            // The mouse goes level, so they part up and down: 170 each way.
            near(Math.abs(below.dy - above.dy), 340)
            near(below.dx, above.dx)
            assert.ok(first.isGone())
        }
    })
    it("is not cut by a slow move, nor by a mouse that rests or has just come", () => {
        // At least 28 in a tick of 1 / 15, which is 420 a second
        for (const [speed, isCut] of [[0, false], [410, false], [430, true]]) assert.equal(Boolean(swipe(1, speed).seen), isCut, `${speed}`)
    })
    it("is not cut by a quick move that misses it", () => {
        // No middle gets higher than 220, and the largest is 64 * 1.35 = 86 around it.
        const one = cast("fruit", 2)
        run(one, undefined, (now) => ({ x: Math.round(now / TICK) % 2 * 1500, y: 100 }))
        assert.ok(one.actors.slice(0, -2).every(({ halves }) => halves === null))
    })
    it("tells at the end how many were cut, and nothing when none was", () => {
        /** The texts of the sign while it can be seen, and what was cut. `isIn` says whether the mouse is quick at a time. */
        const play = (isIn) => {
            const one = cast("fruit", 2)
            const score = one.actors.length - 2
            const sign = one.actors.slice(0, score).reduce((sum, { sprite }) => sum + sprite.elements().length, 0)
            const texts = new Map()
            run(one, (all) => { if (all[sign].transformation.m11 > 0.01) texts.set(textOf(all[sign].thing), (texts.get(textOf(all[sign].thing)) ?? 0) + TICK) }, (now) => isIn(now) ? { x: Math.round(now / TICK) % 2 * 1799, y: 700 } : AWAY)
            const fruit = one.actors.slice(0, score)
            return { texts: [...texts], cuts: fruit.filter(({ halves }) => halves).length, count: fruit.length }
        }
        assert.deepEqual(play(() => false).texts, [])
        const some = play((now) => now < 6)
        assert.ok(some.cuts > 0 && some.cuts < some.count)
        const [[text, seconds], ...more] = some.texts
        assert.deepEqual([text, more], [`${some.cuts} of ${some.count}`, []])
        assert.ok(Math.abs(seconds - 3) < 0.2, `${seconds}`)
        // The mouse goes over the whole width at 700, and all get higher than that.
        const all = play(() => true)
        assert.equal(all.cuts, all.count)
        assert.equal(all.texts[0][0], `All ${all.count}!`)
    })
    it("goes up into the screen, and comes down again on it", () => {
        for (const seed of [1, 2, 3, 4]) {
            const one = cast("fruit", seed)
            const all = one.actors.slice(0, -2)
            assert.ok(all.length >= 9 && all.length <= 36)
            const highest = all.map(() => Infinity)
            run(one, () => all.forEach((each, index) => {
                highest[index] = Math.min(highest[index], each.position.y)
                assert.ok(each.isGone() || each.position.x > 0 && each.position.x < SCREEN.w)
            }))
            // Its middle rises by 0.55 to 0.9 of 1100, from 110 under the edge.
            for (const y of highest) assert.ok(y >= 1210 - 990 - 1 && y <= 1210 - 605 + 3, `${y}`)
        }
    })
})

describe("light in the dark", () => {
    it("follows the mouse, and stays on the screen", () => {
        const one = cast("spotlight")
        const [{ position }] = one.actors
        run(one, (_, now) => {
            if (Math.abs(now - 4) < TICK / 2) near([Math.round(position.x), Math.round(position.y)], [300, 200])
        }, (now) => now < 5 ? { x: 300, y: 200 } : { x: 9000, y: 200 })
        near([Math.round(position.x), Math.round(position.y)], [1800, 200])
    })
    it("changes slowly, so that nothing flashes", () => {
        let last = 0
        run(cast("spotlight"), ([{ fillGradientColors }]) => {
            const { alpha } = fillGradientColors.at(-1)
            // 0.82 in 0.8 seconds, in ticks of 1 / 15
            assert.ok(Math.abs(alpha - last) < 0.82 / 0.8 / 15 + 1e-6)
            last = alpha
        })
        for (const seed of [1, 2, 3]) {
            for (const { steps } of cast("lasers", seed).parts) {
                for (const { to, seconds } of steps) if (to.fillColor) assert.ok(seconds >= 0.8)
                const turns = steps.filter(({ to }) => to.transformation).map(({ seconds, to: { transformation: { m11, m12 } } }) => ({ seconds, angle: Math.atan2(m12, m11) * 180 / Math.PI }))
                // Less than 15 degrees a second
                turns.slice(1).forEach(({ angle, seconds }, index) => assert.ok(Math.abs(angle - turns[index].angle) / seconds < 15))
            }
        }
    })
})

describe("what fills the screen", () => {
    it("lets snow lie on each window, and all melt at the end", () => {
        const { parts } = cast("blizzard", 1, { windows: () => WINDOWS })
        // Two of 300 flakes and 3 layers more; the upper edge of the first covers nothing of the second.
        assert.equal(parts.length, 305)
        const caps = parts.slice(0, 2)
        assert.deepEqual(caps.map(({ element }) => element.transformation.tY), [250, 420])
        const widths = caps.map(({ element }) => [Math.min(...element.coordinates.map(({ x }) => x)), Math.max(...element.coordinates.map(({ x }) => x))])
        assert.deepEqual(widths, [[745, 1555], [195, 905]])
        assert.equal(cast("blizzard").parts.length, 303)
    })
    it("lets beer rise and sink without a jump, with its bubbles in it", () => {
        for (const seed of [1, 2, 3]) {
            const { parts } = cast("beer", seed)
            // The surface: the first of the two liquids, after the stream
            const [, , { element, steps }] = parts
            const places = [{ at: steps[0].at, y: element.transformation.tY }, ...steps.map(({ at, seconds, to }) => ({ at: at + seconds, y: to.transformation.tY }))]
            places.slice(1).forEach(({ y }, index) => assert.ok(Math.abs(y - places[index].y) < 330, `${y} after ${places[index].y}`))
            assert.ok(Math.min(...places.map(({ y }) => y)) < 0.18 * SCREEN.h)
            const surface = (time) => {
                const next = places.findIndex(({ at }) => at >= time)
                if (next <= 0) return SCREEN.h * 1.12
                const [a, b] = [places[next - 1], places[next]]
                return a.y + (b.y - a.y) * (time - a.at) / (b.at - a.at)
            }
            const bubbles = parts.filter(({ element: { type } }) => type === "oval")
            assert.equal(bubbles.length, 150)
            for (const { steps: rises } of bubbles) for (const { at, seconds, to } of rises) if (to.frame) assert.ok(to.frame.y + to.frame.h > surface(at + seconds), `bubble at ${to.frame.y} over ${surface(at + seconds)} at ${at + seconds}`)
        }
    })
})

describe("a cat", () => {
    it("runs to the mouse, sits down beside it, runs again when it moves, and goes home", () => {
        const one = cast("cat")
        const [cat] = one.actors
        const seen = new Map()
        run(one, (_, now) => seen.set(now, { x: cat.position.x, y: cat.position.y, state: cat.mind.current }), (now) => now < 10 ? { x: 500, y: 400 } : { x: 1400, y: 800 })
        const at = (time) => [...seen].findLast(([now]) => now <= time)[1]
        const isBeside = ({ x, y }, mouse) => Math.hypot(x - mouse.x, y - mouse.y) < 120
        assert.ok(isBeside(at(9), { x: 500, y: 400 }), JSON.stringify(at(9)))
        near([at(8).x, at(8).y], [at(9).x, at(9).y])
        assert.ok(isBeside(at(18), { x: 1400, y: 800 }), JSON.stringify(at(18)))
        // It goes home after 24 seconds, whatever the mouse does.
        const last = [...seen].at(-1)
        assert.ok(last[0] > 24 && last[0] < 35, `${last[0]}`)
    })
})

describe("animals on windows", () => {
    // The parts of the two upper edges that can be seen, and the lower edge of the screen
    const FLOORS = [{ y: 250, left: 750, right: 1550 }, { y: 420, left: 200, right: 900 }, { y: 1094, left: -Infinity, right: Infinity }]
    it("walk only on an edge, and fall only beside it", () => {
        for (let seed = 1; seed <= 12; seed++) {
            for (const { stops } of cast("rooftops", seed, { windows: () => WINDOWS }).actors) {
                stops.slice(1).forEach((to, index) => {
                    const from = stops[index]
                    if (Math.abs(to.y - from.y) < 1e-6) {
                        const floor = FLOORS.find(({ y }) => Math.abs(y - to.y) < 1e-6)
                        assert.ok(floor, `seed ${seed}: walks at ${to.y}`)
                        // One goes 26 over the end before it falls.
                        for (const { x } of [from, to]) assert.ok(x >= floor.left - 26.001 && x <= floor.right + 26.001, `seed ${seed}: at ${x} on ${floor.y}`)
                    } else assert.ok(to.y > from.y, "climbs")
                })
                near(stops.at(-1).y, 1094)
                assert.ok(stops.at(-1).x < 0 || stops.at(-1).x > SCREEN.w)
            }
        }
    })
    it("come down from a window as wide as the screen, too", () => {
        const { end } = run(cast("rooftops", 2, { windows: () => [{ x: 0, y: 200, w: 1800, h: 900 }] }))
        assert.ok(end < 60, `${end}`)
    })
})
