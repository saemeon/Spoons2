// The order of the phases of a Pomodoro. Pure: it never touches `hs`.

"use strict"

/** The phases with their names. Each is also the setting with its length. */
const PHASES = { work: "Work", shortBreak: "Short Break", longBreak: "Long Break" }

const FIRST = { phase: "work", round: 1 }

/**
 * What follows a phase. A round is one work phase with the break after it.
 * @param {{ phase: string, round: number }} current
 * @param {number} rounds How many rounds there are up to the long break
 * @returns {{ phase: string, round: number }}
 */
function following({ phase, round }, rounds) {
    if (phase === "work") return { phase: round >= rounds ? "longBreak" : "shortBreak", round }
    return phase === "longBreak" ? FIRST : { phase: "work", round: round + 1 }
}

module.exports = { PHASES, FIRST, following }
