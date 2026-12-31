// A copy. Change drawing/looks.js and run `npm run drawing`.
// How looks are put over each other. A look is an object that can name another one in `extends`, and
// then has only what differs. Pure.

"use strict"

/**
 * A look and all that it extends, with the one that the others are put over first.
 * @param {string | Record<string, any>} look A name, or an object
 * @param {Record<string, any>} looks The looks by name
 * @param {string} spoon The name that stands before a mistake
 * @returns {any[]}
 */
function chain(look, looks, spoon) {
    const found = []
    for (let next = look; next !== undefined;) {
        const one = typeof next === "string" ? looks[next] : next
        if (!one) throw new Error(`${spoon}: there is no look "${next}". There are: ${Object.keys(looks).join(", ")}`)
        if (found.includes(one)) throw new Error(`${spoon}: a look extends itself`)
        found.unshift(one)
        next = one.extends
    }
    return found
}

/**
 * Puts looks over each other, the last one on top.
 * @param {any[]} all
 * @param {"light" | "dark"} appearance Colours are one set, or one for light and one for dark
 * @param {string[]} [inner] Settings that are objects, and are put over each other too
 * @returns {any}
 */
function merge(all, appearance, inner = []) {
    return Object.assign({}, ...all, {
        colors: Object.assign({}, ...all.map(({ colors = {} }) => colors.light || colors.dark ? colors[appearance] : colors)),
        ...Object.fromEntries(inner.map((name) => [name, Object.assign({}, ...all.map((one) => one[name]))])),
    })
}

module.exports = { chain, merge }
