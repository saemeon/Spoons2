// A stand-in for the parts of Hammerspoon that AutoQuit uses, with made-up apps and a made-up clock.

"use strict"

const HAMMERSPOON = "org.example.hammerspoon"

/** Puts the stand-in in place and gives back what the tests look at and act with. */
function install() {
    const listeners = new Map()
    const timers = new Set()
    const emit = (event, app) => { for (const listener of [...listeners.get(event) ?? []]) listener(app) }
    let pids = 100

    const world = {
        /** Seconds on the clock that stands still in sleep, and on the one that does not. */
        awake: 0, wall: 0,
        apps: /** @type {any[]} */ ([]), assertions: /** @type {any[]} */ ([]), alerts: [], warnings: [],
        timers,
        get listening() { return [...listeners.values()].reduce((sum, each) => sum + each.size, 0) },

        /** Opens an app, behind the others or in front. An app that `stays` does not quit when it is asked. */
        open(bundleID, { front = false, stays = false } = {}) {
            const app = {
                bundleID, pid: pids++, name: bundleID.split(".").at(-1), isActive: false, asked: 0, forced: 0,
                kill() {
                    app.asked++
                    if (!stays) world.end(app)
                    return true
                },
                kill9() { app.forced++; return true },
            }
            world.apps.push(app)
            emit("didLaunch", app)
            if (front) world.front(app)
            return app
        },
        /** Brings an app to the front. */
        front(app) {
            const before = world.apps.find((each) => each.isActive)
            if (before === app) return
            if (before) before.isActive = false
            app.isActive = true
            if (before) emit("didDeactivate", before)
            emit("didActivate", app)
        },
        /** An app is gone. */
        end(app) {
            world.apps = world.apps.filter((each) => each !== app)
            app.isActive = false
            emit("didTerminate", app)
        },
        /** Lets minutes go by, second by second. */
        wait(minutes) {
            for (let second = 0; second < Math.round(minutes * 60); second++) {
                world.awake++
                world.wall++
                ring()
            }
        },
        /** The Mac sleeps. A timer whose time comes meanwhile rings when it wakes. */
        sleep(minutes) {
            world.wall += minutes * 60
            ring()
        },
        remove() {
            console.warn = warn
            delete globalThis.hs
        },
    }

    function ring() {
        for (const timer of [...timers]) if (world.wall >= timer.at && timers.delete(timer)) timer.run()
    }

    const { warn } = console
    console.warn = (message) => world.warnings.push(message)
    globalThis.hs = {
        appinfo: { bundleIdentifier: HAMMERSPOON },
        application: {
            runningApplications: () => [...world.apps],
            fromPID: (pid) => world.apps.find((app) => app.pid === pid) ?? null,
            frontmost: () => world.apps.find((app) => app.isActive) ?? null,
            pathForBundleID: (id) => id.startsWith("no.such") ? null : `/Applications/${id}.app`,
            on(event, listener) { listeners.set(event, (listeners.get(event) ?? new Set()).add(listener)) },
            off(event, listener) { listeners.get(event)?.delete(listener) },
        },
        power: { currentAssertions: () => world.assertions },
        timer: {
            absoluteTime: () => world.awake * 1e9,
            doAfter(seconds, run) {
                const timer = { run, at: world.wall + seconds, stop() { timers.delete(timer) } }
                timers.add(timer)
                return timer
            },
        },
        ui: { alert: (text) => ({ show() { world.alerts.push(text) } }) },
    }
    return world
}

module.exports = { install, HAMMERSPOON }
