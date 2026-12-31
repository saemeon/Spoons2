// The speakers of one caller: those that were found and those that were given by address.

"use strict"

const { createSpeaker } = require("./speaker.js")
const bonjour = require("./host/bonjour.js")
const { createHttp } = require("./host/http.js")

const TYPE = "_linkplay._tcp."
const DEFAULTS = { speakers: [], timeout: 5, onSpeakers: () => {}, onState: () => {} }

/** @type {Set<{ stop: () => void }>} */
const clients = new Set()

function checked(options) {
    const unknown = Object.keys(options).filter((key) => !Object.hasOwn(DEFAULTS, key))
    if (unknown.length) throw new Error(`[WiiM] unknown option: ${unknown.join(", ")}`)
    return { ...DEFAULTS, ...options }
}

function createClient(options = {}) {
    const { speakers: own, timeout, onSpeakers, onState } = checked(options)
    const http = createHttp()
    /** @type {Map<string, ReturnType<typeof createSpeaker>>} Kept by name, so a speaker keeps its state */
    const known = new Map()
    /** @type {ReturnType<typeof bonjour.find> | null} */
    let search = null
    /** @type {Set<() => void>} */
    const waiting = new Set()
    let stopped = false

    // A mistake in a callback must not stop what called it.
    function call(name, callback, ...args) {
        if (stopped) return
        try {
            callback(...args)
        } catch (error) {
            console.error(`[WiiM] ${name}: ${error instanceof Error ? error.message : error}`)
        }
    }

    function listChanged() {
        if (places().length) for (const ready of [...waiting]) ready()
        call("onSpeakers", onSpeakers)
    }

    /** Name and address of each speaker. The caller's own win over a found one of the same name. */
    function places() {
        const given = typeof own === "function" ? own() : own
        // It starts with the first use, since macOS asks the person for it.
        if (!stopped) search ??= bonjour.find(TYPE, listChanged)
        const found = search?.list() ?? []
        return [...given, ...found.filter(({ name }) => !given.some((each) => each.name === name))]
    }

    const addressOf = (name) => places().find((each) => each.name === name)?.address ?? null

    function handle(name) {
        const kept = known.get(name)
        if (kept) return kept
        const made = createSpeaker(name, {
            address: () => addressOf(name),
            ask: async (address, questions) => stopped ? null : http.ask(address, questions, timeout),
            onState: (change) => call("onState", onState, made, change),
        })
        known.set(name, made)
        return made
    }

    const speakers = () => places().map(({ name }) => handle(name)).sort((a, b) => a.name.localeCompare(b.name))

    const client = {
        speakers,

        speaker: (name) => addressOf(name) ? handle(name) : null,

        /** Resolves with the speakers as soon as there is one, or after some seconds. */
        async waitForSpeakers(seconds = 2) {
            if (!speakers().length && !stopped) {
                await new Promise((resolve) => {
                    const ready = () => { waiting.delete(ready); limit.stop(); resolve(undefined) }
                    const limit = hs.timer.doAfter(seconds, ready)
                    waiting.add(ready)
                })
            }
            return speakers()
        },

        /** Reads the state of every speaker, and looks again for those without an address. */
        async refresh() {
            const all = speakers()
            search?.retry()
            await Promise.all(all.map((speaker) => speaker.read()))
        },

        /** Ends the search and everything that waits. The client cannot be used again. */
        stop() {
            stopped = true
            search?.stop()
            search = null
            http.stop()
            for (const ready of [...waiting]) ready()
            clients.delete(client)
        },
    }
    clients.add(client)
    return client
}

function stopAll() {
    for (const client of [...clients]) client.stop()
}

module.exports = { createClient, stopAll }
