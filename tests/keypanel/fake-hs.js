// A stand-in for the parts of Hammerspoon that KeyPanel uses.

"use strict"

function fakeCanvas(frame, world) {
    const canvas = {
        at: frame, elements: [], shown: false,
        mouseCallback(run) { world.mouse = (message, x, y) => run(canvas, message, "_canvas", x, y); return canvas },
        replaceElements(elements) { canvas.elements = elements; return canvas },
        appendElements(elements) { canvas.elements.push(...elements); return canvas },
        setFrame(to) { canvas.at = to; return canvas },
        show() { canvas.shown = true; return canvas },
        destroy() { world.canvases.delete(canvas) },
        imageFromCanvas() { world.tints.push(canvas.elements[0].image.size); return new globalThis.HSImage(canvas.elements[1].fillColor) },
    }
    for (const name of ["level", "behaviorList", "clickActivating", "canvasMouseEvents"]) canvas[name] = () => canvas
    world.canvases.add(canvas)
    return canvas
}

/**
 * Puts the stand-in in place.
 * @param {{ permission?: boolean, owned?: string[] }} [options] `owned` are keys that somebody else has as hotkeys
 * @returns What the tests look at and act with
 */
function install({ permission = true, owned = [] } = {}) {
    const world = {
        canvases: new Set(), keys: {}, taps: new Set(), timers: new Set(), tints: [], errors: [], mouse: null,
        get canvas() { return [...world.canvases].at(-1) },
        get texts() { return world.canvas.elements.filter((one) => one.type === "text").map((one) => one.text) },
        /** What is still taken: nothing, once every panel is closed. */
        get taken() { return [world.canvases.size, Object.keys(world.keys).length, world.taps.size + world.timers.size] },
        down(name) { world.keys[name].pressed() },
        hold(name) { world.keys[name]?.repeated?.() },
        up(name) { world.keys[name]?.released?.() },
        press(...names) { for (const name of names) { world.down(name); world.up(name) } },
        /** Lets the timers fire that are due. */
        tick() { for (const timer of [...world.timers]) { world.timers.delete(timer); timer.run() } },
        /** A click at a point of the screen: everybody who listens hears of it first. */
        click(x, y) {
            for (const run of [...world.taps]) run({ location: { x, y } })
            const { at } = world.canvas ?? {}
            if (!at || x < at.x || y < at.y || x >= at.x + at.w || y >= at.y + at.h) return
            world.mouse("mouseDown", x - at.x, y - at.y)
            world.mouse("mouseUp", x - at.x, y - at.y)
        },
    }
    class HSSize { constructor(w, h) { Object.assign(this, { w, h }) } }
    class HSImage {
        constructor(shows, size = new HSSize(20, 10)) { Object.assign(this, { shows, size }) }
        duplicate() { return new HSImage(this.shows, this.size) }
    }
    Object.assign(HSImage, { fromAppBundle: (app) => new HSImage(app), iconForFile: (file) => new HSImage(file), fromPath: (path) => new HSImage(path), fromSymbol: (name) => name === "none" ? null : new HSImage(name) })
    const { error } = console
    console.error = (message) => world.errors.push(message)
    const hs = {
        canvas: { create: (frame) => fakeCanvas(frame, world) },
        // No VS Code
        fs: { isDirectory: () => false, isFile: () => false },
        hostinfo: { interfaceStyle: () => "dark" },
        screen: { main: () => ({ frame: { x: 0, y: 0, w: 1400, h: 900 } }) },
        timer: { doAfter(seconds, run) { const timer = { seconds, run, stop() { world.timers.delete(timer) } }; world.timers.add(timer); return timer } },
        hotkey: {
            create: (_, name, pressed, released, repeated) => ({
                enable() {
                    if (owned.includes(name) || world.keys[name]) return false
                    world.keys[name] = { pressed, released, repeated, owner: this }
                    return true
                },
                destroy() { if (world.keys[name]?.owner === this) delete world.keys[name] },
            }),
        },
        eventtap: {
            eventTypes: { leftMouseDown: 1 },
            addWatcher: (_, run) => permission ? { run, start() { world.taps.add(run) } } : null,
            removeWatcher: ({ run }) => { world.taps.delete(run) },
        },
    }
    Object.assign(globalThis, { HSImage, HSSize, hs })
    world.remove = () => {
        console.error = error
        for (const name of ["hs", "HSImage", "HSSize"]) delete globalThis[name]
    }
    return world
}

module.exports = { install }
