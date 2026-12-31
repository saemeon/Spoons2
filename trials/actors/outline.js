// Outlines for limbs.

"use strict"

const radians = (degrees) => degrees * Math.PI / 180

/** A closed curve through points, as the coordinates of a `segments` element. */
function smooth(points) {
    const at = (index) => points[(index + points.length) % points.length]
    const curve = (index) => {
        // Catmull-Rom: at a point, the curve runs along the line between its neighbours.
        const [before, from, to, next] = [at(index - 2), at(index - 1), at(index), at(index + 1)]
        return {
            x: to[0], y: to[1],
            c1x: from[0] + (to[0] - before[0]) / 6, c1y: from[1] + (to[1] - before[1]) / 6,
            c2x: to[0] - (next[0] - from[0]) / 6, c2y: to[1] - (next[1] - from[1]) / 6,
        }
    }
    return [{ x: points[0][0], y: points[0][1] }, ...points.map((_, index) => curve(index + 1))]
}

/**
 * A leg or a tail: from a point along bones, each `[length, degrees, width at its end]`. 0 degrees
 * hangs down, more swings forward.
 */
function limb([x, y], width, bones) {
    const joints = [{ x, y, width, angle: bones[0][1] }]
    for (const [length, angle, end] of bones) {
        const last = joints.at(-1)
        joints.push({ x: last.x + length * Math.sin(radians(angle)), y: last.y + length * Math.cos(radians(angle)), width: end, angle })
    }
    const side = (sign) => joints.map((joint) => [joint.x + sign * joint.width / 2 * Math.cos(radians(joint.angle)), joint.y - sign * joint.width / 2 * Math.sin(radians(joint.angle))])
    return smooth([...side(1), ...side(-1).reverse()])
}

module.exports = { smooth, limb, radians }
