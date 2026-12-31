"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const fireworks = require("../../ScreenEffects.spoon2/lib/effects/fireworks.js")
const { directions } = require("../../ScreenEffects.spoon2/lib/sparks.js")
const { duration } = require("../../ScreenEffects.spoon2/lib/timeline.js")
const { SIZE, always, near, after, inSight } = require("./help.js")
const { seeded } = require("./box.js")

const rockets = (parts) => parts.filter(({ element }) => element.strokeColor?.hex === "#ffe2a8")

const middle = ({ element: { frame }, steps }, step) => {
    const { x, y, w, h } = step === undefined ? frame : steps.at(step).to.frame
    return { x: x + w / 2, y: y + h / 2 }
}
/** The heads of the sparks that start at a time. */
const heads = (parts, at) => parts.filter(({ element, steps }) => element.type === "oval" && element.fillColor?.hex === "#ffffff" && Math.abs(steps[0].at - at) < 1e-6)
const isNear = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < 0.01

describe("fireworks", () => {
    it("starts six rockets one after the other, and four nearly at once", () => {
        const starts = rockets(fireworks(SIZE, always(0.5))).map(({ steps }) => steps[0].at)
        near(starts, [0.3, 1.08, 1.86, 2.64, 3.42, 4.2, 5.2, 5.36, 5.52, 5.68])
    })
    it("lets a rocket climb from below the screen to the place of its burst, slower and slower", () => {
        const [first] = rockets(fireworks(SIZE, always(0.5)))
        near(first.element.coordinates, [{ x: 500, y: 560 }, { x: 500, y: 560 }])
        // From 560 to 175, 0.35 of the height. After a fifth of the time, 0.36 of the way is done, and
        // 0.1536 after 0.08 of it.
        near(first.steps[0].to.coordinates, [{ x: 500, y: 500.864 }, { x: 500, y: 421.4 }])
        near(first.steps[4].to.coordinates, [{ x: 500, y: 180.544 }, { x: 500, y: 175 }])
    })
    it("lets a rocket lose embers on its way, each where the rocket is then", () => {
        const embers = fireworks(SIZE, always(0.5)).filter(({ element }) => element.fillColor?.hex === "#ffc56b")
        assert.equal(embers.length, 90)
        // An eleventh of the 0.75 seconds is 21/121 of the way; after nine of them, 4/121 are left.
        near([embers[0].steps[0].at, middle(embers[0]).y], [0.3 + 0.75 / 11, 560 - 385 * 21 / 121])
        near(middle(embers[8]).y, 175 + 385 * 4 / 121)
    })
    it("slows its sparks down and lets them sink, and those of a split burst again on their way", () => {
        const parts = fireworks(SIZE, always(0.5))
        // The fourth rocket starts at 2.64, bursts after 0.75, and its sparks fly for 0.65 seconds.
        const [first, second] = [heads(parts, 3.39), heads(parts, 4.04)]
        assert.deepEqual([first.length, second.length], [9, 72])
        // The first spark flies 0.9 of 120, half a radian below the horizontal. After 0.65 seconds the
        // air has let it do 0.8972 of that: 85.04 to the right and 46.45 down. It has sunk by 25.59.
        assert.ok(isNear(middle(second[0]), { x: 585.04, y: 247.04 }), JSON.stringify(middle(second[0])))
        for (let index = 0; index < 72; index++) near(middle(second[index]), middle(second[index - index % 8]))
    })
    it("gives each spark its own way and end, on a curve", () => {
        const wild = fireworks(SIZE, seeded(5))
        const tails = (width) => wild.filter(({ element }) => element.type === "segments" && element.strokeWidth === width)
        assert.ok(new Set(tails(1.8).map(({ steps }) => steps.length)).size >= 3)
        // The tail of a willow after 0.6 seconds is its whole way. By how much of its length it bends:
        const isBent = ({ steps }) => {
            const line = steps[4].to.coordinates
            const [from, to, half] = [line[0], line.at(-1), line[Math.floor(line.length / 2)]]
            const across = (to.x - from.x) * (half.y - from.y) - (to.y - from.y) * (half.x - from.x)
            return Math.abs(across) / Math.hypot(to.x - from.x, to.y - from.y) ** 2 > 0.03
        }
        const willows = tails(2)
        assert.equal(willows.length, 80)
        assert.ok(willows.filter(isBent).length > 40, `${willows.filter(isBent).length}`)
    })
    it("bends a spark to its side, more and more", () => {
        // The eleventh of the 40 sparks of a willow flies down, turned by 0.08. It would fly 0.9375 x 1.14
        // of 137.5, so 146.95, and goes aside by 0.12 of its way for each second.
        const willow = fireworks(SIZE, always(0.75)).filter(({ element }) => element.strokeWidth === 2)[10]
        const start = willow.element.coordinates[0].x
        const aside = (step, seconds) => (willow.steps[step].to.coordinates[0].x - start) / (1 - Math.exp(-3.5 * seconds))
        // Between 0.25 and 0.6 seconds: 0.35 x 0.12 x 146.95 x cos 0.08
        assert.ok(Math.abs(aside(4, 0.6) - aside(2, 0.25) + 6.152) < 0.01, `${aside(4, 0.6) - aside(2, 0.25)}`)
    })
    it("changes a heart so little that it stays one", () => {
        // Only the heart has 44 heads as large as 8.
        const parts = fireworks(SIZE, seeded(5))
        const all = rockets(parts).map(({ steps }) => heads(parts, steps[0].at + 0.75)).find((found) => found.length === 44 && found.every(({ element }) => element.frame.w === 8))
        const [first, half] = [middle(all[0], 4), middle(all[22], 4)]
        // From its notch to its tip it is 22/16 of its reach, and all of it is about as wide as 2.
        const reach = (half.y - first.y) * 16 / 22
        const exact = directions("heart", always(0))
        const off = all.map((part, index) => Math.hypot((middle(part, 4).x - first.x) / reach - exact[index].x, (middle(part, 4).y - first.y) / reach - exact[index].y + exact[0].y))
        assert.ok(Math.max(...off) < 0.15, `${Math.max(...off)}`)
    })
    it("shows the kinds in another order each time", () => {
        // Where the 40 dots of the star, after its palm of 11 with heads as large, are among the rockets
        const orders = [1, 2, 3, 4, 5, 6].map((seed) => {
            const parts = fireworks(SIZE, seeded(seed))
            return rockets(parts).slice(0, 6).map(({ steps }) => heads(parts, steps[0].at + 0.75).length).join()
        })
        assert.ok(new Set(orders).size >= 4, orders.join(" "))
        for (const order of orders) assert.deepEqual(order.split(",").map(Number).sort((a, b) => a - b), [9, 11, 40, 44, 44, 60])
    })
    it("lays a tail on the way that its spark has come", () => {
        const parts = fireworks(SIZE, seeded(5))
        const index = parts.findIndex(({ element }) => element.strokeWidth === 4.5)
        const [tail, head] = parts.slice(index, index + 2)
        tail.steps.forEach(({ to }, step) => near(to.coordinates[0], middle(head, step)))
        // Its other end is where the spark was 0.5 seconds before, or still in the middle of the burst.
        near(tail.steps[3].to.coordinates.at(-1), middle(head))
    })
    it("never lights up the whole screen", () => {
        const covers = fireworks(SIZE, always(0.5)).filter(({ element }) => element.type === "rectangle")
        assert.deepEqual(covers.map(({ element }) => element.fillColor.hex), ["#050714"])
    })
    it("ends after 9.2 seconds with nothing left to see", () => {
        for (const random of [always(0), always(0.5), always(0.999), seeded(1), seeded(2), seeded(3)]) {
            const parts = fireworks(SIZE, random)
            near(duration(parts), 9.2)
            assert.deepEqual(inSight(after(parts)), [])
        }
    })
})

describe("the sparks of a burst", () => {
    it("make a heart with its notch above and its tip below", () => {
        const heart = directions("heart", always(0.5))
        // At 0: 13 - 5 - 2 - 1 = 5. At half a turn: -13 - 5 + 2 - 1 = -17.
        near([heart[0], heart[22]], [{ x: 0, y: -5 / 16, inner: false }, { x: 0, y: 17 / 16, inner: false }])
    })
    it("make a star with a point above and four sparks on each edge", () => {
        const star = directions("star", always(0.5))
        // Its corners are 1.1 and 0.45 from the middle in turns, 36 degrees apart.
        near([star[0], star[20]], [{ x: 0, y: -1.1, inner: false }, { x: 0, y: 0.45, inner: false }])
        near([star[4], star[8]].map(({ x, y }) => Math.hypot(x, y)), [0.45, 1.1])
        near(star[2].x, star[4].x / 2)
        assert.equal(star.length, 40)
    })
    it("are few for a palm, and for one that bursts again", () => {
        assert.deepEqual(["palm", "split", "small"].map((kind) => directions(kind, always(0)).length), [11, 9, 8])
        near(directions("palm", always(0)).map(({ x, y }) => Math.hypot(x, y)), Array(11).fill(0.8))
    })
    it("make a flat ring around a small ball", () => {
        const ring = directions("ring", always(0.5))
        near([ring[0], ring[15], ring[30]], [{ x: 1.15, y: 0, inner: false }, { x: -1.15, y: 0, inner: false }, { x: 0.5, y: 0, inner: true }])
        assert.equal(ring.length, 44)
    })
    it("make a ball in which every third spark stays near the middle", () => {
        const ball = directions("ball", always(0))
        near(ball.slice(0, 4).map(({ x, y }) => Math.hypot(x, y)), [0.35, 0.75, 0.75, 0.35])
        assert.deepEqual([ball.length, directions("willow", always(0)).length], [60, 40])
    })
})
