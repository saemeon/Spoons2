// Finds the beat in what is heard: how fast it is, and when it comes.

"use strict"

// Most songs are in this range. One that is slower or faster is counted twice as fast or half as fast,
// and people dance to that as well.
const FROM = 70
const TO = 180
const STEP = 0.1

// Between two tempos that fit, such as 70 and 140, the one nearer to this wins.
const USUAL = 120

// How alike the sound has to be to itself some beats later, on average, 0 to 1. Speech and noise are below it.
const CLEAR = 0.2

// Parts of a beat and whole ones. Music divides a beat into halves and quarters: without them, ten hits a
// second would fit 120 as well as 150, with five hits to a beat.
const BEATS = [0.25, 0.5, 1, 2, 4, 8]

// So many seconds are needed: eight beats of the slowest tempo, and some more to compare.
const ENOUGH = 8

/**
 * @param {number[]} hits How hard something is hit, at equal distances in time
 * @param {number} step The seconds from one to the next
 * @returns {{ bpm: number, first: number } | null} The beats per minute, and the seconds from the first number to the first beat; or null if there is no clear beat or less than 8 seconds
 */
function beatIn(hits, step) {
    if (hits.length * step < ENOUGH) return null
    const mean = hits.reduce((sum, hit) => sum + hit, 0) / hits.length
    const waves = smooth(hits.map((hit) => hit - mean))
    const power = waves.reduce((sum, wave) => sum + wave * wave, 0) / waves.length

    // How alike the sound is to itself this many numbers later
    const alike = Array.from({ length: Math.ceil(8 * 60 / FROM / step) + 2 }, (_, lag) => {
        let sum = 0
        for (let index = lag; index < waves.length; index++) sum += waves[index] * waves[index - lag]
        return sum / (waves.length - lag) / power
    })

    let best = { score: 0, bpm: 0, clear: 0 }
    for (let count = 0; count <= Math.round((TO - FROM) / STEP); count++) {
        const bpm = Math.round((FROM + count * STEP) * 10) / 10
        const beat = 60 / bpm / step
        const clear = BEATS.reduce((sum, beats) => sum + between(alike, beats * beat), 0) / BEATS.length
        const score = clear * Math.exp(-((Math.log2(bpm / USUAL) / 0.9) ** 2) / 2)
        if (score > best.score) best = { score, bpm, clear }
    }
    if (best.clear < CLEAR) return null
    return { bpm: best.bpm, first: firstBeat(waves, 60 / best.bpm / step) * step }
}

/** Where the first beat is, so that as many hits as possible are on a beat. */
function firstBeat(waves, beat) {
    let best = { sum: -Infinity, first: 0 }
    for (let first = 0; first < beat; first += 0.5) {
        let sum = 0
        for (let at = first; at <= waves.length - 1; at += beat) sum += between(waves, at)
        if (sum > best.sum) best = { sum, first }
    }
    return best.first
}

/** Makes a hit a little wider, as people do not play exactly on the beat. */
const smooth = (waves) => waves.map((wave, index) => ((waves[index - 1] ?? wave) + 2 * wave + (waves[index + 1] ?? wave)) / 4)

/** The value between two numbers of a list. */
function between(list, at) {
    const index = Math.floor(at)
    return list[index] + (at - index) * ((list[index + 1] ?? list[index]) - list[index])
}

module.exports = { beatIn }
