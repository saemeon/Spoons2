// Outlines of limbs. A limb is a list of points `[x, y]` around it.

"use strict"

/** @typedef {number[]} Corner */

const radians = (degrees) => degrees * Math.PI / 180

/**
 * A closed curve through points, as the coordinates of a `segments` element.
 * @param {Corner[]} points
 */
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
 * A closed line with corners through points.
 * @param {Corner[]} points
 */
function sharp(points) {
    return points.map(([x, y]) => ({ x, y }))
}

/**
 * The points of a leg or a tail: from a place along bones, each `[length, degrees, width at its
 * end]`. 0 degrees hangs down, more swings forward.
 * @param {Corner} from
 * @param {number} width
 * @param {number[][]} bones
 * @returns {Corner[]}
 */
function bones([x, y], width, bones) {
    const joints = [{ x, y, width, angle: bones[0][1] }]
    for (const [length, angle, end] of bones) {
        const last = joints[joints.length - 1]
        joints.push({ x: last.x + length * Math.sin(radians(angle)), y: last.y + length * Math.cos(radians(angle)), width: end, angle })
    }
    /** @returns {Corner[]} */
    const side = (sign) => joints.map((joint) => {
        const half = sign * joint.width / 2
        return [joint.x + half * Math.cos(radians(joint.angle)), joint.y - half * Math.sin(radians(joint.angle))]
    })
    return [...side(1), ...side(-1).reverse()]
}

/**
 * Where the last of some bones ends, such as a hand.
 * @param {Corner} from
 * @param {[number, number, number][]} bones As for `bones`
 * @returns {Corner}
 */
function end(from, bones) {
    return bones.reduce(([x, y], [length, angle]) => [x + length * Math.sin(radians(angle)), y + length * Math.cos(radians(angle))], from)
}

/**
 * A board with round corners around a point, turned to the right by some degrees.
 * @param {Corner} middle
 * @param {number} w
 * @param {number} h
 * @param {number} radius
 * @param {number} [degrees]
 * @returns {Corner[]}
 */
function board([x, y], w, h, radius, degrees = 0) {
    const [cos, sin] = [Math.cos(radians(degrees)), Math.sin(radians(degrees))]
    const corners = [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]]
    return corners.flatMap(([across, down, from]) => [0, 30, 60, 90].map((more) => {
        const angle = radians(from + more)
        const right = across * (w / 2 - radius) + radius * Math.cos(angle)
        const below = down * (h / 2 - radius) + radius * Math.sin(angle)
        return [x + right * cos - below * sin, y + right * sin + below * cos]
    }))
}

module.exports = { smooth, sharp, end, bones, board, radians }
