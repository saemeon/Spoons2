// A stand-in for the parts of Hammerspoon that WiiM uses, with made-up speakers behind it.

"use strict"

/** Lets everything that is ready run. */
const settle = async () => { for (let turn = 0; turn < 5; turn++) await new Promise((resolve) => setImmediate(resolve)) }

const PLAYER = { vol: "30", mute: "0", status: "play", mode: "31", loop: "4" }

/** A speaker that keeps what it is told. */
function fakeSpeaker(over = {}) {
    const speaker = {
        player: { ...PLAYER }, told: /** @type {string[]} */ ([]), asked: /** @type {string[]} */ ([]), silent: false,
        /** What it answers instead of doing what it is told. */
        refusal: "",
        answers: {
            getMetaInfo: '{"metaData":{"title":"So What","artist":"Miles Davis"}}', EQGetBand: '{"EQStat":"Off","Name":"Flat","source_name":"wifi"}',
            getNewAudioOutputHardwareMode: '{"hardware":"2"}', getShutdown: "0",
        },
        answer(question) {
            speaker.asked.push(question)
            if (question === "getPlayerStatus") return JSON.stringify(speaker.player)
            if (question in speaker.answers) return speaker.answers[question]
            if (/^(get|EQGet)/.test(question)) return "unknown command"
            speaker.told.push(question)
            if (speaker.refusal) return speaker.refusal
            const [, volume] = /vol:(\d+)/.exec(question) ?? []
            if (volume) speaker.player.vol = volume
            const [, mute] = /mute:(\d)/.exec(question) ?? []
            if (mute) speaker.player.mute = mute
            return "OK"
        },
        ...over,
    }
    return speaker
}

/**
 * Puts the stand-in in place.
 * @param {Record<string, ReturnType<typeof fakeSpeaker>>} [speakers] By address
 */
function install(speakers = {}) {
    const world = {
        speakers, searches: /** @type {any[]} */ ([]), tasks: /** @type {any[]} */ ([]), timers: new Set(), errors: /** @type {string[]} */ ([]),
        /** While true, a call waits in `held` until `release()`. */
        hold: false, held: /** @type {(() => void)[]} */ ([]),
        async release() { for (const run of world.held.splice(0)) run(); await settle() },
        /** Runs the timers that are due after so many seconds. */
        async pass(seconds) { for (const timer of [...world.timers]) if (timer.seconds <= seconds) { world.timers.delete(timer); timer.run() } await settle() },
        /** Tells the running searches about a device. */
        announce(name, addresses, outcome = "resolved") {
            const service = {
                name, addresses, resolves: 0,
                resolve(_, callback) { service.resolves++; service.callback = callback; if (outcome) callback(outcome); return service },
            }
            for (const search of world.searches) search.callback?.("serviceFound", service, false)
            return service
        },
        leave(name) { for (const search of world.searches) search.callback?.("serviceRemoved", { name }, false) },
        fail() { for (const search of world.searches) search.callback?.("error", "Bonjour search failed") },
        get searching() { return world.searches.filter((search) => search.callback).length },
    }
    const { error } = console
    console.error = (message) => world.errors.push(message)
    globalThis.hs = {
        bonjour: {
            createSearch: () => {
                const search = { callback: null, type: "", findServices(type, _, callback) { search.type = type; search.callback = callback; return search } }
                world.searches.push(search)
                return search
            },
            removeSearch: (search) => { search.callback = null },
        },
        timer: { doAfter: (seconds, run) => { const timer = { seconds, run, stop: () => { world.timers.delete(timer) } }; world.timers.add(timer); return timer } },
        task: {
            create(path, args, onEnd, _, onOutput) {
                const task = { path, args, ended: false, terminate() { task.end(15) }, end(code) { if (!task.ended) { task.ended = true; onEnd(code) } }, output: (text) => onOutput("stdout", text), start() { setImmediate(run); return task } }
                function run() {
                    const urls = args.filter((each) => each.startsWith("https://"))
                    const speaker = world.speakers[new URL(urls[0]).hostname]
                    // It answers with what it has now, also when the answer is held back.
                    const answers = !speaker || speaker.silent ? null : urls.map((url) => speaker.answer(url.split("command=")[1]))
                    const finish = () => {
                        if (task.ended) return
                        task.output(urls.map((_, index) => `${answers?.[index] ?? ""}\u001e`).join(""))
                        task.end(answers ? 0 : 28)
                    }
                    if (world.hold) world.held.push(finish)
                    else finish()
                }
                world.tasks.push(task)
                return task
            },
        },
    }
    world.remove = () => { console.error = error; delete globalThis.hs }
    return world
}

module.exports = { install, fakeSpeaker, settle }
