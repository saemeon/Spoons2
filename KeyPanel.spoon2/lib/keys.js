// Which keys there are, and which row gets which. Pure.

"use strict"

/** The keys that can stand for a row. The ones under the fingers come first. */
const LETTERS = "asdfghjklqwertyuiopzxcvbnm1234567890"

/** The keys that do the same in every panel. `delete` is backspace. */
const OTHERS = ["left", "right", "up", "down", "return", "delete", "escape"]

const isLetter = (key) => key.length === 1 && LETTERS.includes(key)

/**
 * Gives each row its key: the one it asks for, else a free letter of its label, else the next
 * free one.
 * @param {{ label: string, key?: string, enabled?: boolean }[]} rows
 * @param {(part: string, error: unknown) => void} [report] Gets a key that cannot be used
 * @returns {(string | undefined)[]} One for each row. None for a row that cannot be picked, and
 *   none when all keys are used
 */
function assign(rows, report = () => {}) {
    const taken = new Set()

    // All wishes come first, so that no row gets a letter that a later one asks for.
    const keys = rows.map(({ label, key, enabled }) => {
        if (enabled === false || !key) return undefined
        const wanted = key.toLowerCase()
        if (!isLetter(wanted)) {
            report("keys", `"${key}" of "${label}" is not a letter or a digit`)
            return undefined
        }
        if (taken.has(wanted)) {
            report("keys", `"${key}" is asked for twice`)
            return undefined
        }
        taken.add(wanted)
        return wanted
    })

    rows.forEach(({ label, enabled }, index) => {
        if (enabled === false || keys[index]) return
        const free = [...label.toLowerCase(), ...LETTERS].find((letter) => isLetter(letter) && !taken.has(letter))
        if (!free) return
        taken.add(free)
        keys[index] = free
    })
    return keys
}

module.exports = { LETTERS, OTHERS, assign }
