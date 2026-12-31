// The effects of a clock: which one is played at which time of the day.

"use strict"

const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/

/**
 * The times of a clock, in seconds since midnight.
 * @template T
 * @param {Record<string, T>} clock By the time, such as `"17:30"`
 * @returns {{ seconds: number, what: T }[]}
 */
function moments(clock) {
    return Object.entries(clock).map(([time, what]) => {
        const [, hours, minutes] = TIME.exec(time) ?? []
        if (!hours) throw new Error(`ScreenEffects: "${time}" is not a time of the clock, write it as "17:30"`)
        return { seconds: 3600 * Number(hours) + 60 * Number(minutes), what }
    })
}

module.exports = { moments }
