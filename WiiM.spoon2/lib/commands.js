// Builds what a speaker is told. Pure: it never touches `hs`.
// A value that no speaker can take throws, since that is a mistake in the caller.

"use strict"

const { REPEATS, OUTPUTS } = require("./words.js")

function numberOf(table, word, what) {
    const number = Object.hasOwn(table, word) ? table[word].command : undefined
    if (number === undefined) throw new Error(`[WiiM] "${word}" cannot be set as the ${what}`)
    return number
}

function wholeNumber(value, what) {
    if (!Number.isFinite(value)) throw new Error(`[WiiM] ${what} must be a number, not ${value}`)
    return Math.round(value)
}

/** The nearest volume that a speaker can have. */
const volumeWithin = (volume) => Math.min(100, Math.max(0, wholeNumber(volume, "the volume")))

const commands = {
    playPause: () => "setPlayerCmd:onepause",
    next: () => "setPlayerCmd:next",
    previous: () => "setPlayerCmd:prev",
    volume: (volume) => `setPlayerCmd:vol:${volumeWithin(volume)}`,
    muted: (muted) => `setPlayerCmd:mute:${muted ? 1 : 0}`,
    input: (input) => `setPlayerCmd:switchmode:${encodeURIComponent(input)}`,
    preset: (number) => `MCUKeyShortClick:${wholeNumber(number, "the preset")}`,
    equaliser: (name) => name ? `EQLoad:${encodeURIComponent(name)}` : "EQOff",
    repeat: (word) => `setPlayerCmd:loopmode:${numberOf(REPEATS, word, "repeat")}`,
    output: (word) => `setAudioOutputHardwareMode:${numberOf(OUTPUTS, word, "output")}`,
    sleepMinutes: (minutes) => {
        const seconds = wholeNumber(minutes * 60, "the sleep timer")
        return `setShutdown:${seconds > 0 ? seconds : -1}`
    },
    restart: () => "reboot",
}

module.exports = { commands, volumeWithin }
