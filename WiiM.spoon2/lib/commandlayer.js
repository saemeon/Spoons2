/**
 * ## Before you start
 *
 * - Allow Local Network when macOS asks, to find the speakers.
 *
 * ## How to use it
 *
 * `wiim ` lists the speakers on your network with what they play. Pick one for its volume, source, presets, equaliser, repeat, output and sleep timer.
 *
 * Each option is a command too, such as "WiiM: Play or Pause". With more than one speaker it asks which one. `wiim.defaultSpeaker` sets the one that is meant. A key can name a speaker:
 *
 * ```json
 * { "key": "ctrl+alt+up", "global": true, "command": "wiim.volume.increase", "args": { "entry": "Kitchen" } }
 * ```
 */

// How the speakers appear in the launcher Command Layer: a list with the prefix `wiim `, a panel for
// each speaker and commands. It only asks the client and tells it; the launcher calls it.

"use strict"

const { INPUTS, REPEATS, OUTPUTS, labels } = require("./words.js")

const SECONDS = 5
// A state older than this, in seconds, is read again before a command changes it.
const FRESH = 3
const MINUTES = [0, 15, 30, 45, 60, 90, 120]
const OFF = "Off"

const options = (table) => Object.entries(table).map(([value, label]) => ({ label, value, key: value }))

/** What a speaker does now, as one line. */
function describe({ state }) {
    if (state === undefined) return "…"
    if (!state) return "Does not answer"
    const what = [state.title, state.artist].filter(Boolean).join(" – ")
    return [state.playing ? what || "Playing" : "Paused", state.source, state.muted ? "Muted" : `Volume ${state.volume}`].join(" · ")
}

/**
 * @param {any} cl What the launcher gives a plugin
 * @param {(options: object) => any} create Makes a client
 * @returns {any} The plugin
 */
function commandLayer(cl, create) {
    const client = create({ speakers: () => cl.setting("speakers"), onSpeakers: () => refresh(), onState: () => cl.invalidate() })

    const answers = (speaker) => Boolean(speaker.state)
    /** @type {Set<string>} The speakers that cannot restart, by name. `when` needs it at once. */
    const cannotRestart = new Set()

    async function refresh() {
        await client.refresh()
        const before = cannotRestart.size
        await Promise.all(client.speakers().filter(answers).map(async (speaker) => {
            if (!await speaker.supports("restart")) cannotRestart.add(speaker.name)
        }))
        if (cannotRestart.size !== before) cl.invalidate()
    }

    // A command also gives false when the speaker answers but cannot do it.
    async function tell(speaker, taken) {
        if (!await taken) cl.alert(`${speaker.name} ${answers(speaker) ? "cannot do that" : "does not answer"}`)
    }

    const panel = {
        title: "WiiM", description: "Your WiiM speakers and streamers, with what each one plays.", prefix: "wiim ", placeholder: "Choose a speaker",
        root: true, icon: { symbol: "hifispeaker" }, every: SECONDS, refresh,
        value: () => client.speakers().map(({ name }) => name).join(", ") || "No speaker found yet",
        items: [
            {
                type: "each", id: "speaker", icon: { symbol: "hifispeaker" }, entries: client.speakers, key: ({ name }) => name, label: ({ name }) => name, value: describe,
                palette: { title: "Speaker", placeholder: "Which speaker", empty: "No speaker found", current: "wiimSpeaker", before: async (speaker) => { await speaker.read(FRESH) } },
                items: [
                    { type: "status", id: "now", label: "Now", get: (speaker) => speaker, format: describe },
                    { type: "action", id: "playPause", label: "Play or Pause", icon: { symbol: "playpause" }, when: answers, run: (speaker) => tell(speaker, speaker.playPause()) },
                    { type: "action", id: "next", label: "Next Track", icon: { symbol: "forward.end" }, when: answers, run: (speaker) => tell(speaker, speaker.next()) },
                    { type: "action", id: "previous", label: "Previous Track", icon: { symbol: "backward.end" }, when: answers, run: (speaker) => tell(speaker, speaker.previous()) },
                    { type: "stepper", id: "volume", label: "Volume", icon: [{ symbol: "speaker.wave.3" }, { symbol: "speaker.wave.2" }], when: answers,
                        min: 0, max: 100, step: () => cl.setting("volumeStep"), get: ({ state }) => state?.volume ?? 0,
                        // The speaker adds up steps that come faster than it answers.
                        set: (volume, speaker) => tell(speaker, speaker.changeVolume(volume - (speaker.state?.volume ?? volume))),
                    },
                    { type: "toggle", id: "mute", label: "Mute", icon: { symbol: "speaker.slash" }, when: answers, get: ({ state }) => state?.muted, set: (muted, speaker) => tell(speaker, speaker.setMuted(muted)) },
                    { type: "choice", id: "source", label: "Source", icon: { symbol: "arrow.triangle.branch" }, when: answers,
                        get: ({ state }) => state?.source, set: (input, speaker) => tell(speaker, speaker.setInput(input)),
                        options: async (speaker) => (await speaker.inputs()).map((input) => ({ label: INPUTS[input] ?? input, value: input, key: input })),
                    },
                    { type: "choice", id: "preset", label: "Preset", icon: { symbol: "star" }, when: answers,
                        get: () => "", set: (number, speaker) => tell(speaker, speaker.playPreset(number)),
                        options: async (speaker) => (await speaker.presets()).map(({ number, name, source }) => ({ label: name, value: number, key: String(number), description: source })),
                    },
                    { type: "choice", id: "equaliser", label: "Equaliser", icon: { symbol: "slider.horizontal.3" }, when: answers,
                        get: ({ state }) => state?.equaliser || OFF, set: (name, speaker) => tell(speaker, speaker.setEqualiser(name === OFF ? "" : name)),
                        options: async (speaker) => [OFF, ...await speaker.equalisers()],
                    },
                    { type: "choice", id: "repeat", label: "Repeat and Shuffle", icon: { symbol: "repeat" }, when: answers,
                        get: ({ state }) => state?.repeat, format: (repeat) => REPEATS[repeat]?.label ?? "", set: (repeat, speaker) => tell(speaker, speaker.setRepeat(repeat)),
                        options: () => options(labels(REPEATS)),
                    },
                    // Not for a model with outputs that WiiM's document does not name.
                    { type: "choice", id: "output", label: "Output", icon: { symbol: "cable.connector" },
                        when: ({ state }) => Boolean(state?.output), get: ({ state }) => state?.output, format: (output) => OUTPUTS[output]?.label ?? "",
                        options: () => options(labels(OUTPUTS)), set: (output, speaker) => tell(speaker, speaker.setOutput(output)),
                    },
                    { type: "choice", id: "sleepTimer", label: "Sleep Timer", icon: { symbol: "timer" }, when: answers,
                        get: ({ state }) => state?.sleepMinutes ?? 0, format: (minutes) => minutes ? `${minutes} min` : OFF, options: () => MINUTES,
                        set: (minutes, speaker) => tell(speaker, speaker.setSleepTimer(minutes)),
                    },
                    { type: "action", id: "restart", label: "Restart Speaker", icon: { symbol: "arrow.clockwise" }, when: (speaker) => answers(speaker) && !cannotRestart.has(speaker.name), confirm: ({ name }) => `Restart ${name}?`, run: (speaker) => tell(speaker, speaker.restart()) },
                ],
            },
        ],
    }

    // The speaker that a command means: the chosen one, or the only one. Else the person is asked.
    async function current() {
        const all = await client.waitForSpeakers()
        return (all.find(({ name }) => name === cl.setting("defaultSpeaker")) ?? (all.length === 1 ? all[0] : undefined))?.name
    }

    async function input() {
        const name = await current()
        return name === undefined ? undefined : (await client.speaker(name)?.read(FRESH))?.input
    }

    return {
        name: "wiim", displayName: "WiiM",
        description: "Steers WiiM speakers and streamers: play, volume, source, presets, equaliser and sleep timer. It finds them on your network by itself and uses WiiM's HTTP API.",
        links: { WiiM: "https://www.wiimhome.com", "HTTP API": "https://www.wiimhome.com/pdf/HTTP%20API%20for%20WiiM%20Products.pdf" },
        configuration: {
            defaultSpeaker: { type: "string", default: "", description: "The name of the speaker that the commands and keys mean. Without one they ask, if there is more than one speaker." },
            volumeStep: { type: "number", default: 5, minimum: 1, maximum: 50, description: "How far one step of the volume goes, of 100." },
            speakers: {
                type: "array", default: [], description: "Speakers that are not found by themselves, such as in another network.",
                items: { type: "object", additionalProperties: false, required: ["name", "address"], properties: { name: { type: "string", description: "What to call it." }, address: { type: "string", description: "Its IP address or host name." } } },
            },
        },
        panel,
        context: {
            wiimSpeaker: current,
            // The same word as `wiim.source` takes: wifi, bluetooth, line-in, optical, HDMI or udisk.
            wiimSource: { title: "WiiM Source", command: "wiim.source", hint: "is the speaker on, and named in wiim.defaultSpeaker?", get: input },
        },
        dispose: client.stop,
    }
}

module.exports = { commandLayer, describe }
