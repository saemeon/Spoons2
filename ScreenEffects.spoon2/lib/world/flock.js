// A flock without a leader. Each bird looks only at the birds near it: it keeps its distance,
// flies the way they fly, and stays with them. All want to go to the same place, which changes a
// few times until they leave. (Craig Reynolds' boids)

"use strict"

const { between, many } = require("../shapes.js")

/** @typedef {import("./animal.js").Animal} Animal */

const SIGHT = 130      // how far a bird sees others
const TOO_CLOSE = 48
const ARRIVED = 200    // how near the middle of the flock must come to a place
const PATIENCE = 4     // seconds until they give up on a place
const OUT = 80         // so far out, a bird cannot be seen

/**
 * How a bird wants to change its speed because of the birds near it, in points per second, per
 * second.
 * @param {Animal} bird
 * @param {Animal[]} others
 */
function neighbours(bird, others) {
    let [count, x, y, vx, vy, awayX, awayY] = [0, 0, 0, 0, 0, 0, 0]
    for (const other of others) {
        const [dx, dy] = [other.x - bird.x, other.y - bird.y]
        const distance = Math.hypot(dx, dy)
        if (other === bird || distance > SIGHT) continue
        count += 1
        x += dx
        y += dy
        vx += other.vx - bird.vx
        vy += other.vy - bird.vy
        if (distance > 0 && distance < TOO_CLOSE) {
            const push = 1 - distance / TOO_CLOSE
            awayX -= dx / distance * push
            awayY -= dy / distance * push
        }
    }
    if (!count) return { x: 0, y: 0 }
    return {
        x: 0.8 * x / count + 1.2 * vx / count + 700 * awayX,
        y: 0.8 * y / count + 1.2 * vy / count + 700 * awayY,
    }
}

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {1 | -1} heading In which direction they come in
 * @returns {import("./world.js").Group}
 */
function flock({ w, h }, random, heading) {
    // Some places in sight, and then one far away.
    const angle = between(random, -0.5, 0.5) + (random() < 0.7 ? 0 : Math.PI)
    const places = [
        ...many(2 + Math.floor(random() * 2), () => ({ x: w * between(random, 0.2, 0.8), y: h * between(random, 0.15, 0.7) })),
        { x: w / 2 + heading * 20 * w * Math.cos(angle), y: h / 2 - 20 * w * Math.abs(Math.sin(angle)) },
    ]
    let since = 0

    return {
        update(birds, now) {
            const middle = (key) => birds.reduce((sum, bird) => sum + bird[key], 0) / birds.length
            const arrived = Math.hypot(places[0].x - middle("x"), places[0].y - middle("y")) < ARRIVED
            if (places.length > 1 && (arrived || now - since > PATIENCE)) {
                places.shift()
                since = now
            }
        },
        steer(bird, birds) {
            const [dx, dy] = [places[0].x - bird.x, places[0].y - bird.y]
            const distance = Math.hypot(dx, dy) || 1
            const near = neighbours(bird, birds)
            return {
                x: near.x + 1.1 * (dx / distance * bird.speed - bird.vx),
                y: near.y + 1.1 * (dy / distance * bird.speed - bird.vy),
            }
        },
        over: (birds) => places.length === 1 && birds.every(({ x, y }) => x < -OUT || x > w + OUT || y < -OUT || y > h + OUT),
    }
}

module.exports = { flock, neighbours }
