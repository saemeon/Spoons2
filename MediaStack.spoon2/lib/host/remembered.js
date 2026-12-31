// Small things that are kept when Hammerspoon starts again, such as the last choice in a question.
// Never a key: any program of the person can read them.

"use strict"

const PREFIX = "MediaStack."

module.exports = {
    /** @returns {any} null when there is nothing */
    get: (name) => hs.userdefaults.get(PREFIX + name) ?? null,
    set: (name, value) => { hs.userdefaults.set(PREFIX + name, value) },
}
