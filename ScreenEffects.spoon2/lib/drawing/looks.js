// A copy. Change drawing/looks.js and run `npm run drawing`.
// How layouts and themes are put over each other. Each is an object that can name another one in `extends`, and
// then has only what differs. Pure.

"use strict"

/**
 * What a layout or a theme extends, with the one that the others are put over first.
 * @param {any} first
 * @param {(one: any) => Record<string, any>} find Gives the object, and throws when there is none
 * @param {string} what What a mistake calls it
 */
function chain(first, find, what) {
    /** @type {Record<string, any>[]} */
    const found = []
    const seen = []
    for (let next = first; next !== undefined;) {
        if (seen.includes(next)) throw new Error(`${what} extends itself`)
        seen.push(next)
        const one = find(next)
        found.unshift(one)
        next = one.extends
    }
    return found
}

/**
 * A layout and all that it extends.
 * @param {string | Record<string, any>} layout A name, or an object
 * @param {Record<string, any>} layouts The layouts by name
 * @param {string} spoon The name that stands before a mistake
 */
function layoutsOf(layout, layouts, spoon) {
    return chain(layout, (next) => {
        const one = typeof next === "string" ? layouts[next] : next
        if (!one) throw new Error(`${spoon}: there is no layout "${next}". There are: ${Object.keys(layouts).join(", ")}`)
        if (one.colors || one.menu?.colors) throw new Error(`${spoon}: a layout has no "colors". They go into the option "theme"`)
        return one
    }, `${spoon}: a layout`)
}

/**
 * Puts layouts or themes over each other, the last one on top.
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

module.exports = { chain, layoutsOf, merge }
