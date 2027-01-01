// Reads what the program prints. The output comes in pieces that can end in the middle of a line.

"use strict"

/**
 * One line of the program as a message, or null when it is none.
 * @param {string} line
 * @returns {{ kind: "listening" } | { kind: "live", text: string } | { kind: "result", text: string, guesses: string[], language: string } | { kind: "error", message: string } | null}
 */
function readLine(line) {
    let said
    try {
        said = JSON.parse(line)
    } catch {
        return null
    }
    if (said?.listening) return { kind: "listening" }
    if (typeof said?.live === "string") return { kind: "live", text: said.live.trim() }
    if (typeof said?.text === "string") return { kind: "result", text: said.text.trim(), guesses: said.guesses ?? [], language: said.language ?? "" }
    if (typeof said?.error === "string") return { kind: "error", message: said.error }
    return null
}

/** Makes a reader. It takes a piece of output and gives the messages that are complete. */
function createReader() {
    let rest = ""
    return function read(piece) {
        const lines = (rest + piece).split("\n")
        rest = lines.pop() ?? ""
        return lines.map(readLine).filter((message) => message !== null)
    }
}

module.exports = { createReader }
