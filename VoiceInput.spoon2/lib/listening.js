// One listening: it connects the parts and knows the order of things.

"use strict"

const program = require("./host/program.js")
const { takeEscape } = require("./host/escape.js")
const { colorsFor, createDisplay } = require("./display.js")
const { createReader } = require("./messages.js")
const { createPause } = require("./pause.js")
const { createGuard } = require("./drawing/report.js")
const { readOptions } = require("./options.js")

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
    const held = { display: null, escape: null, timer: null, running: null }

    const show = () => guard("display", () => held.display?.show({ ...state }))

    function release() {
        state.phase = "over"
        if (current === handle) current = null
        held.timer?.stop()
        held.escape?.release()
        held.running?.stop()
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

    // --- What the program tells

    function onLive(text) {
        if (text === state.text) return
        state.text = text
        pause.hear(text, Date.now())
        show()
        guard("onText", () => options.onText?.(text))
    }

    function onMessage(message) {
        if (state.phase === "over") return
        if (message.kind === "listening") {
            if (state.phase === "starting") state.phase = "listening"
            show()
        }
        if (message.kind === "live") onLive(message.text)
        if (message.kind === "result") end("onResult", { text: message.text, guesses: message.guesses })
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
        if (options.escape) held.escape = takeEscape(handle.cancel)
        // Before the program: one that cannot start says so at once, and then all is given back.
        held.timer = hs.timer.doEvery(EVERY, look)
        held.running = program.run(options.languages, {
            onOutput: (piece) => read(piece).forEach(onMessage),
            onEnd: (reason) => end("onError", reason ?? "The listener stopped"),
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
