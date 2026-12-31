// Reads what a speaker answers. Pure: it never touches `hs`.
// The answers are described in https://www.wiimhome.com/pdf/HTTP%20API%20for%20WiiM%20Products.pdf;
// `EQGetBand` and `getAudioInputCapbility` are not in it, so everything works without them.

"use strict"

const { INPUTS, REPEATS, OUTPUTS } = require("./words.js")

// The questions whose answers make a state, in the order that `stateOf` takes them.
const STATE_QUESTIONS = ["getPlayerStatus", "getMetaInfo", "EQGetBand", "getNewAudioOutputHardwareMode", "getShutdown"]

// The input that a `mode` stands for. The others come in by the network, or are named by the equaliser.
const INPUT_OF_MODE = { 11: "udisk", 40: "line-in", 41: "bluetooth", 42: "udisk", 43: "optical" }
// What plays, by `mode`. The numbers that are missing are Wi-Fi's own playlists.
const SOURCE_OF_MODE = {
    1: "AirPlay", 2: "DLNA", 11: "USB Disk", 31: "Spotify", 32: "TIDAL", 40: "Line In", 41: "Bluetooth",
    42: "USB Disk", 43: "Optical", 99: "In a group",
}

function parse(text) {
    try {
        return JSON.parse(text)
    } catch {
        return null
    }
}

/** A text that the speaker knows, or "". Speakers write "unknow" for a missing one. */
function known(text) {
    if (typeof text !== "string") return ""
    const trimmed = text.trim()
    return /^unknown?$/i.test(trimmed) ? "" : trimmed
}

const wordOf = (table, number) => Object.keys(table).find((word) => table[word].number === Number(number)) ?? ""

/**
 * A speaker's state from its answers to STATE_QUESTIONS, or null when it did not tell its volume.
 * @param {string[]} answers
 */
function stateOf(answers) {
    const [player, meta, equaliser, output, timer] = answers.map(parse)
    if (!/^\d+$/.test(player?.vol ?? "")) return null
    const named = Object.hasOwn(INPUTS, equaliser?.source_name ?? "") ? equaliser.source_name : "wifi"
    return {
        volume: Number(player.vol),
        muted: String(player.mute) === "1",
        playing: player.status === "play" || player.status === "loading",
        title: known(meta?.metaData?.title),
        artist: known(meta?.metaData?.artist),
        source: SOURCE_OF_MODE[player.mode] ?? INPUTS[named],
        input: INPUT_OF_MODE[player.mode] ?? named,
        // WiiM's document sets "all" with -1, and a speaker may answer with it.
        repeat: String(player.loop) === "-1" ? "all" : wordOf(REPEATS, player.loop),
        equaliser: equaliser?.EQStat === "On" ? equaliser.Name ?? "On" : "",
        output: wordOf(OUTPUTS, output?.hardware),
        sleepMinutes: Math.ceil(Math.max(0, Number(timer) || 0) / 60),
    }
}

const unknownCommand = (answer) => answer.trim().toLowerCase() === "unknown command"

/** Whether the answer to a command says that the speaker did not take it. */
const refused = (answer) => unknownCommand(answer) || parse(answer)?.status === "Failed"

/** The model, as the speaker calls it, or "". */
const modelOf = (answer) => known(parse(answer)?.project)

/** Whether the speaker told which presets it has. It may have told that there are none. */
const tellsPresets = (answer) => Array.isArray(parse(answer)?.preset_list)

/** The inputs a speaker has. One that does not tell may have any of them. */
function inputsOf(answer) {
    const inputs = parse(answer)?.audioInput
    const names = Array.isArray(inputs) ? inputs.map((each) => each?.mode).filter(Boolean) : []
    return names.length ? names : Object.keys(INPUTS)
}

/** The names of the equaliser's settings. */
function equalisersOf(answer) {
    const names = parse(answer)
    return Array.isArray(names) ? names : []
}

/** The presets: `{ number, name, source }`. */
function presetsOf(answer) {
    const presets = parse(answer)?.preset_list
    return Array.isArray(presets) ? presets.map(({ number, name, source }) => ({ number: Number(number), name, source: known(source) })) : []
}

module.exports = { STATE_QUESTIONS, stateOf, unknownCommand, refused, modelOf, tellsPresets, inputsOf, equalisersOf, presetsOf }
