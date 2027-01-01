// Writes fixed words in place of what the recogniser makes of them.

"use strict"

const escaped = (text) => text.replace(/[\\^$.*+?()[\]{}|/-]/g, "\\$&")

/**
 * Makes the function that replaces. It looks for whole words, and capitals do not matter.
 * @param {Record<string, string>} pairs What is heard, and what is written for it
 * @returns {(text: string) => string}
 */
function createReplacer(pairs) {
    const written = new Map(Object.entries(pairs).map(([heard, text]) => [heard.trim().toLowerCase(), text]))
    if (!written.size) return (text) => text
    // The longest first, so that "new paragraph" wins over "new".
    const all = [...written.keys()].sort((a, b) => b.length - a.length).map(escaped).join("|")
    const pattern = new RegExp(`(?<![\\p{L}\\p{N}])(?:${all})(?![\\p{L}\\p{N}])`, "giu")
    return (text) => text.replace(pattern, (heard) => written.get(heard.toLowerCase()) ?? heard)
}

module.exports = { createReplacer }
