// A stand-in for the parts of Hammerspoon that KeyboardLock uses, with a clock and a keyboard of its own.

"use strict"

function fakeCanvas(frame, world) {
    const canvas = {
        at: frame, elements: [], shown: false,
        replaceElements(elements) {
            if (world.fails === "draw") throw new Error("no drawing")
            canvas.elements = elements
            return canvas
        },
        mouseCallback(run) { canvas.click = () => run(canvas, "mouseDown", 1, 5, 5); return canvas },
        show() {
            if (world.fails === "show") throw new Error("no window")
            canvas.shown = world.fails !== "hidden"
            return canvas
        },
        isShowing: () => canvas.shown,
        destroy() { world.canvases.delete(canvas) },
    }
    for (const name of ["level", "behaviorList", "clickActivating", "canvasMouseEvents"]) canvas[name] = () => canvas
    world.canvases.add(canvas)
    return canvas
}

function fakeTap(types, run, world) {
    const tap = {
        types, enabled: false,
        start() { tap.enabled = world.allowed; return tap },
        isEnabled: () => tap.enabled,
        // As in Hammerspoon: a callback that throws lets the event pass.
        ask(event) { try { return run(event) !== false } catch (error) { world.thrown.push(error); return true } },
    }
    world.taps.add(tap)
    return tap
}

/** Puts the stand-in in place. @returns What the tests look at and act with */
function install() {
    const world = {
        now: 1_000_000, allowed: true, screen: true, secure: false, held: [], fails: "", stuck: false,
        canvases: new Set(), taps: new Set(), timers: new Set(), power: new Map(), alerts: [], errors: [], thrown: [],
        get canvas() { return [...world.canvases].at(-1) },
        get tap() { return [...world.taps].at(-1) },
        get texts() { return world.canvas.elements.filter(({ type }) => type === "text").map(({ text }) => text) },
        /** What is still taken: taps, canvases, timers, power events. Nothing, once it is over. */
        get taken() { return [world.taps.size, world.canvases.size, world.timers.size, [...world.power.values()].filter((set) => set.size).length] },
        /** Sends an event of the keyboard. @returns Whether an app would get it */
        send(name, more = {}) {
            const event = { name, flags: [], keyCode: 0, systemKey: null, ...more }
            return [...world.taps].filter(({ enabled, types }) => enabled && types.includes(name)).every((tap) => tap.ask(event))
        },
        /** Whether a pressed key is blocked. */
        blocks: () => !world.send("keyDown"),
        /** Lets time go by, in steps of 0.1 seconds. `timers` says which come: all, once, repeating or none. */
        wait(seconds, { timers = "all" } = {}) {
            for (let step = 0; step < Math.round(seconds * 10); step++) {
                world.now += 100
                for (const timer of [...world.timers]) {
                    if (!world.timers.has(timer) || world.now < timer.next) continue
                    if (timers !== "all" && timers !== (timer.every ? "repeating" : "once")) continue
                    if (timer.every) timer.next += timer.every
                    else world.timers.delete(timer)
                    timer.run()
                }
            }
        },
        /** Something happens to the Mac, such as `systemWillSleep`. */
        happens(event) { for (const run of [...world.power.get(event) ?? []]) run() },
    }
    const addTimer = (seconds, run, every) => {
        const timer = { run, every, next: world.now + seconds * 1000, stop() { world.timers.delete(timer) } }
        world.timers.add(timer)
        return timer
    }
    const { error } = console
    const { now } = Date
    console.error = (message) => world.errors.push(message)
    Date.now = () => world.now
    globalThis.hs = {
        canvas: { create: (frame) => fakeCanvas(frame, world) },
        eventtap: {
            // The tests send names, so the types are names here.
            eventTypes: { keyDown: "keyDown", keyUp: "keyUp", flagsChanged: "flagsChanged", systemDefined: "systemDefined" },
            emit: true, consume: false,
            addWatcher: (types, run) => world.fails === "tap" ? null : fakeTap(types, run, world),
            removeWatcher(tap) {
                if (world.stuck) throw new Error("the tap is stuck")
                tap.enabled = false
                world.taps.delete(tap)
            },
            currentModifiers: () => world.held,
            isSecureInputEnabled: () => world.secure,
        },
        power: {
            on(event, run) { if (!world.power.has(event)) world.power.set(event, new Set()); world.power.get(event).add(run) },
            off(event, run) { world.power.get(event)?.delete(run) },
        },
        screen: { main: () => world.screen ? { frame: { x: 100, y: 0, w: 1000, h: 800 } } : null },
        timer: {
            doAfter: (seconds, run) => addTimer(seconds, run, 0),
            doEvery: (seconds, run) => addTimer(seconds, run, seconds * 1000),
        },
        ui: { alert: (text) => ({ show() { world.alerts.push(text) } }) },
    }
    world.remove = () => {
        console.error = error
        Date.now = now
        delete globalThis.hs
    }
    return world
}

module.exports = { install }
