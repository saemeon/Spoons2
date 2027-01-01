// One listening: it connects the parts and knows the order of things.

"use strict"

const program = require("./host/program.js")
const model = require("./host/model.js")
const { takeEscape } = require("./host/escape.js")
const { mute } = require("./host/sound.js")
const { cleanUp } = require("./cleanup.js")
const { colorsFor, createDisplay } = require("./display.js")
const { createReader } = require("./messages.js")
const { createPause } = require("./pause.js")
const { createGuard } = require("./drawing/report.js")
const { readOptions } = require("./options.js")
const { createReplacer } = require("./replace.js")

/** How often it looks whether the person has stopped speaking, in seconds. */
const EVERY = 0.2

/**
 * The listening that runs, or null. There is one microphone and one escape key.
 * @type {{ cancel: () => void, stop: () => void } | null}
 */
let current = null

/**
 * What makes the display. A mistake in the theme throws here, before anything is taken.
 * @param {Record<string, any>} options
 * @returns {() => any}
 */
function displayFor({ display, theme }) {
    if (typeof display === "function") return () => display()
    if (!display) return () => null
    const colors = colorsFor(theme)
    return () => createDisplay(colors)
}

/**
 * Starts to listen. It takes the options of the Spoon's `listen()`.
 * @param {Record<string, any>} given
 */
function listen(given) {
    const options = readOptions(given)
    if (!program.isBuilt()) throw new Error("VoiceInput: the listener is not built yet. Call build() first")
    const makeDisplay = displayFor(options)
    const replace = createReplacer(options.replace)
    current?.cancel()
    // Its onCancel may have started another one.
    current?.stop()

    const { guard } = createGuard("VoiceInput")
    const read = createReader()
    const pause = createPause()
    const began = Date.now()
    /** @type {{ phase: "starting" | "listening" | "finishing" | "over", text: string }} */
    const state = { phase: "starting", text: "" }

    /** What is taken while it listens, and given back in `release`. */
    const held = { display: null, escape: null, timer: null, running: null, sound: null, model: null }
    /** Whether the program gave its text. What follows is the clean-up, without the microphone. */
    let isHeard = false

    const show = () => guard("display", () => held.display?.show({ ...state }))

    function releaseEar() {
        held.timer?.stop()
        held.running?.stop()
        guard("mute", () => held.sound?.release())
    }

    function release() {
        state.phase = "over"
        if (current === handle) current = null
        releaseEar()
        held.escape?.release()
        held.model?.stop()
        guard("display", () => held.display?.remove())
    }

    /** Ends it, and tells how: once, and after everything was given back. */
    function end(name, ...values) {
        if (state.phase === "over") return
        release()
        guard(name, () => options[name]?.(...values))
    }

    function finish() {
        if (state.phase === "over" || state.phase === "finishing") return
        state.phase = "finishing"
        held.running?.finish()
        show()
    }

    // --- What becomes of the text

    /** Cleans it up, with the person's own function or Apple's model. */
    async function cleaned(text, language) {
        if (typeof options.cleanUp !== "function") {
            return cleanUp(text, language, (question) => {
                held.model = model.ask(question)
                return held.model.answer
            })
        }
        try {
            const own = await options.cleanUp(text, { language })
            return typeof own === "string" ? { text: own } : { text, problem: "cleanUp gave no text" }
        } catch (error) {
            return { text, problem: error instanceof Error ? error.message : String(error) }
        }
    }

    async function onHeard({ text: heard, guesses, language }) {
        isHeard = true
        const result = { text: replace(heard), heard, guesses: [...new Set(guesses.map(replace))], language }
        if (!options.cleanUp || !heard) return end("onResult", result)
        releaseEar()
        state.phase = "finishing"
        state.text = result.text
        show()
        const { text, problem } = await cleaned(result.text, language)
        // The model can write a word its own way again. A pair such as "Zotero" → "Zotero 7" would grow.
        const isStable = replace(result.text) === result.text
        return end("onResult", { ...result, text: isStable ? replace(text) : text, ...problem ? { problem } : {} })
    }

    // --- What the program tells

    function onLive(text) {
        if (text === state.text) return
        state.text = text
        pause.hear(text, Date.now())
        show()
        guard("onText", () => options.onText?.(text))
    }

    function onMessage(message) {
        if (state.phase === "over" || isHeard) return
        if (message.kind === "listening") {
            if (state.phase === "starting") state.phase = "listening"
            show()
        }
        if (message.kind === "live") onLive(message.text)
        if (message.kind === "result") void onHeard(message)
        if (message.kind === "error") end("onError", message.message)
    }

    // --- What time tells

    const silence = () => typeof options.silence === "function" ? guard("silence", options.silence) ?? 0 : options.silence

    function look() {
        const now = Date.now()
        if (now - began >= options.longest * 1000 || pause.isOver(silence(), now)) finish()
    }

    const handle = {
        /** Stops the microphone. The text follows in `onResult`. */
        finish,
        /** Stops at once, without a text, and calls `onCancel`. */
        cancel() { end("onCancel") },
        /** Stops at once and calls nothing. */
        stop() { if (state.phase !== "over") release() },
        /** What was heard so far. */
        get text() { return state.text },
        /** Whether it still runs, also while it finishes. */
        get isListening() { return state.phase !== "over" },
    }

    current = handle
    try {
        held.display = guard("display", makeDisplay)
        show()
        if (options.mute) held.sound = guard("mute", mute)
        if (options.escape) held.escape = takeEscape(handle.cancel)
        // Before the program: one that cannot start says so at once, and then all is given back.
        held.timer = hs.timer.doEvery(EVERY, look)
        held.running = program.run({ languages: options.languages, words: options.words }, {
            onOutput: (piece) => read(piece).forEach(onMessage),
            onEnd: (reason) => { if (!isHeard) end("onError", reason ?? "The listener stopped") },
        })
    } catch (error) {
        release()
        throw error
    }
    return handle
}

/** Ends what runs and calls nothing. */
function stopAll() {
    current?.stop()
}

module.exports = { listen, stopAll }
