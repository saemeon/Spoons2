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
 * @param {number[]} middles The same for the middle sounds alone
 * @param {number} step The seconds from one to the next
 * @returns {{ bpm: number, first: number } | null} The beats per minute, and the seconds from the first number to the first beat; or null if there is no clear beat or less than 8 seconds
 */
function beatIn(hits, middles, step) {
    if (hits.length * step < ENOUGH) return null
    const waves = wavesOf(hits)
    const power = waves.reduce((sum, wave) => sum + wave * wave, 0) / waves.length

    // How alike the sound is to itself this many numbers later
    const alike = Array.from({ length: Math.ceil(8 * 60 / FROM / step) + 2 }, (_, lag) => {
        let sum = 0
        for (let index = lag; index < waves.length; index++) sum += waves[index] * waves[index - lag]
        return sum / (waves.length - lag) / power
    })

    let found = { score: 0, bpm: 0, clear: 0 }
    for (let count = 0; count <= Math.round((TO - FROM) / STEP); count++) {
        const bpm = Math.round((FROM + count * STEP) * 10) / 10
        const beat = 60 / bpm / step
        const clear = BEATS.reduce((sum, beats) => sum + between(alike, beats * beat), 0) / BEATS.length
        const score = clear * Math.exp(-((Math.log2(bpm / USUAL) / 0.9) ** 2) / 2)
        if (score > found.score) found = { score, bpm, clear }
    }
    if (found.clear < CLEAR) return null
    return { bpm: found.bpm, first: firstBeat(waves, wavesOf(middles), 60 / found.bpm / step) * step }
}

/**
 * Where the first beat is. All hits together tell exactly where a beat can be, but often as well between
 * two beats, on a high sound such as a cymbal. So the middle sounds choose among four places in a beat.
 */
function firstBeat(waves, middles, beat) {
    const places = Array.from({ length: Math.ceil(2 * beat) }, (_, index) => index / 2)
    const exact = best(places, (place) => along(waves, place, beat))
    return best([0, 1, 2, 3].map((quarter) => (exact + quarter * beat / 4) % beat), (place) => along(middles, place, beat))
}

const best = (places, worth) => places.reduce((one, other) => worth(other) > worth(one) ? other : one)

/** How high the waves are on average, at a place in each beat. */
function along(waves, place, beat) {
    let [sum, count] = [0, 0]
    for (let at = place; at <= waves.length - 1; at += beat, count++) sum += between(waves, at)
    return sum / count
}

/** Up and down around 0, and a little wider, as people do not play exactly on the beat. */
function wavesOf(hits) {
    const mean = hits.reduce((sum, hit) => sum + hit, 0) / hits.length
    const waves = hits.map((hit) => hit - mean)
    return waves.map((wave, index) => ((waves[index - 1] ?? wave) + 2 * wave + (waves[index + 1] ?? wave)) / 4)
}

/** The value between two numbers of a list. */
function between(list, at) {
    const index = Math.floor(at)
    return list[index] + (at - index) * ((list[index + 1] ?? list[index]) - list[index])
}

module.exports = { beatIn }
