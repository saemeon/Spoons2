// The beat of a song. What is in time with it lasts a number of beats, so that several effects that
// begin together stay together.

"use strict"

const SLOWEST = 40
const FASTEST = 220

// A dance: the seconds that the dancers have to come, at least, and for how many beats they dance.
const COME = 4.6
const DANCE = 32

/**
 * How many seconds a beat takes.
 * @param {number} bpm Beats per minute
 */
function beatOf(bpm) {
    if (!(bpm >= SLOWEST && bpm <= FASTEST)) throw new Error(`ScreenEffects: ${bpm} is not a tempo, only ${SLOWEST} to ${FASTEST} beats per minute`)
    return 60 / bpm
}

/** Some seconds made longer, so that they end on a beat. */
const untilBeat = (seconds, beat) => Math.ceil(seconds / beat - 1e-9) * beat

// So many taps give the tempo. Who waits longer than this begins anew.
const TAPS = 8
const PAUSE = 1.6

/**
 * Finds the tempo from taps on a key. The function it gives takes the seconds of a tap, and returns the
 * beats per minute at the eighth one, and null before. It gives whole numbers, as most songs have one.
 */
function tapping() {
    /** @type {number[]} */
    let taps = []
    return (now) => {
        if (now - taps.at(-1) > PAUSE) taps = []
        taps.push(now)
        if (taps.length < TAPS) return null
        const bpm = Math.round(60 * (TAPS - 1) / (now - taps[0]))
        taps = []
        return bpm <= FASTEST ? bpm : null
    }
}

module.exports = { beatOf, untilBeat, tapping, COME, DANCE }
