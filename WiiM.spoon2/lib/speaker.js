// One speaker: its last known state, and the commands that change it. It never touches `hs`:
// `ask` is given to it.

"use strict"

const { STATE_QUESTIONS, stateOf, unknownCommand, refused, modelOf, tellsPresets, inputsOf, equalisersOf, presetsOf } = require("./answers.js")
const { commands, volumeWithin } = require("./commands.js")

// A state older than this, in seconds, is read again before a command that depends on it.
const FRESH = 3

// The models that answer `reboot` with "unknown command", although WiiM's document has it.
const CANNOT_RESTART = ["WiiM_Pro_Plus"]

/**
 * @param {string} name
 * @param {object} world
 * @param {() => string | null} world.address Its address now, or null when it is not on the network
 * @param {(address: string, questions: string[]) => Promise<string[] | null>} world.ask null when it does not answer
 * @param {(change: Record<string, any> | null) => void} world.onState
 * @param {() => number} [world.now] In milliseconds
 */
function createSpeaker(name, { address, ask, onState, now = Date.now }) {
    /** @type {ReturnType<typeof stateOf> | undefined} undefined until it was read, null when it does not answer */
    let state
    let readAt = -Infinity
    /** @type {Promise<void> | null} */
    let reading = null
    // Counts the commands. A state that was asked for before a command is dropped.
    let changes = 0

    let model = ""
    /** @type {Set<string>} What the speaker did not know. It is not sent again. */
    const unknown = new Set()

    async function askNow(questions) {
        const place = address()
        return place ? ask(place, questions) : null
    }

    function keep(next, change) {
        const same = JSON.stringify(next) === JSON.stringify(state)
        state = next
        readAt = now()
        // A command is always told, also when the volume was at its end already.
        if (change || !same) onState(change)
    }

    async function readNow() {
        const at = changes
        let answers = await askNow(STATE_QUESTIONS)
        // While it changes its input, a speaker can drop the first question and answer the others.
        if (answers && !stateOf(answers) && at === changes) answers = await askNow(STATE_QUESTIONS)
        if (at === changes) keep(answers && stateOf(answers), null)
        // Whoever waits for the first state still needs one.
        else if (!state) await readNow()
    }

    /** Reads the state, unless it is younger than `maxAge` seconds. Reads at the same time are one. */
    async function read(maxAge = 0) {
        if (state && now() - readAt < maxAge * 1000) return state
        if (!reading) {
            const job = readNow().finally(() => { if (reading === job) reading = null })
            reading = job
        }
        await reading
        return state ?? null
    }

    /** Sends a command and shows its value at once. Resolves with whether the speaker took it. */
    async function send(command, change) {
        if (unknown.has(command)) return false
        const at = ++changes
        // What it brings is not known, such as the volume of another input: the state is old now.
        if (!change) readAt = -Infinity
        // What is being read now was asked for before the command.
        reading = null
        if (state && change) keep({ ...state, ...change }, change)
        const answers = await askNow([command])
        const taken = Boolean(answers) && !refused(answers[0])
        if (answers && unknownCommand(answers[0])) unknown.add(command)
        if (!taken && at === changes) {
            if (answers) await read() // The value that was shown is not the speaker's.
            else keep(null, null)
        }
        return taken
    }

    /** Sends a command, and reads the state again when the speaker has it. */
    async function tell(command, change) {
        const at = changes + 1
        const taken = await send(command, change)
        if (taken && at === changes) await read()
        return taken
    }

    // Steps can come faster than the speaker answers: those in the meantime are added up.
    let steps = 0
    /** @type {Promise<boolean> | null} */
    let stepping = null

    async function takeSteps() {
        try {
            do {
                await read(FRESH)
                const by = steps
                steps = 0
                if (!state) return false
                const volume = volumeWithin(state.volume + by)
                if (!await send(commands.volume(volume), { volume })) return false
            } while (steps !== 0)
            return true
        } finally {
            stepping = null
            steps = 0
        }
    }

    async function changeVolume(by) {
        if (!Number.isFinite(by)) throw new Error(`[WiiM] the step must be a number, not ${by}`)
        steps += by
        stepping ??= takeSteps()
        const taken = await stepping
        if (taken && !stepping) await read()
        return taken
    }

    /** Flips a value that is on or off. */
    async function flip(key, commandFor) {
        await read(FRESH)
        // Another press may have changed the state since it was read.
        return state ? tell(commandFor(!state[key]), { [key]: !state[key] }) : false
    }

    const answerTo = async (question) => (await askNow([question]))?.[0] ?? ""

    // What a speaker can say about a command before it is sent. One that does not tell gets the command.
    const checks = {
        restart: async () => {
            model ||= modelOf(await answerTo("getStatusEx"))
            return !CANNOT_RESTART.includes(model) && !unknown.has(commands.restart())
        },
        setInput: async (input) => inputsOf(await answerTo("getAudioInputCapbility")).some((each) => each.toLowerCase() === String(input).toLowerCase()),
        setEqualiser: async (equaliser) => {
            const names = equaliser ? equalisersOf(await answerTo("EQGetList")) : []
            return !names.length || names.includes(equaliser)
        },
        playPreset: async (number) => {
            const answer = await answerTo("getPresetInfo")
            return !tellsPresets(answer) || presetsOf(answer).some((each) => each.number === Math.round(number))
        },
    }

    /** Sends a command, unless the speaker says that it cannot do it. */
    const tellIf = async (check, command, change) => await check ? tell(command, change) : false

    const orders = {
        playPause: () => flip("playing", commands.playPause),
        next: () => tell(commands.next()),
        previous: () => tell(commands.previous()),
        playPreset: (number) => tellIf(checks.playPreset(number), commands.preset(number)),

        setVolume: (volume) => tell(commands.volume(volume), { volume: volumeWithin(volume) }),
        changeVolume,
        setMuted: (muted) => tell(commands.muted(muted), { muted: Boolean(muted) }),
        toggleMuted: () => flip("muted", commands.muted),

        // Not shown at once: the speaker takes a while, and what plays changes with it.
        setInput: (input) => tellIf(checks.setInput(input), commands.input(input)),
        setEqualiser: (equaliser) => tellIf(checks.setEqualiser(equaliser), commands.equaliser(equaliser), { equaliser: equaliser || "" }),
        setRepeat: (repeat) => tell(commands.repeat(repeat), { repeat }),
        setOutput: (output) => tell(commands.output(output), { output }),
        setSleepTimer: (minutes) => tell(commands.sleepMinutes(minutes), { sleepMinutes: Math.ceil(Math.max(0, minutes)) }),
        restart: () => tellIf(checks.restart(), commands.restart()),
    }

    return {
        name,
        get address() { return address() },
        get state() { return state },
        read,
        ...orders,

        /** Whether the speaker can do a command. True when nothing speaks against it. */
        async supports(command, value) {
            if (!Object.hasOwn(orders, command)) throw new Error(`[WiiM] there is no command "${command}"`)
            return checks[command]?.(value) ?? true
        },

        inputs: async () => inputsOf(await answerTo("getAudioInputCapbility")),
        presets: async () => presetsOf(await answerTo("getPresetInfo")),
        equalisers: async () => equalisersOf(await answerTo("EQGetList")),
    }
}

module.exports = { createSpeaker }
