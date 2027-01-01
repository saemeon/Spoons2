// A stand-in for the parts of Hammerspoon that VoiceInput uses.

"use strict"

const fs = require("node:fs")
const crypto = require("node:crypto")

function fakeCanvas(frame, world) {
    const canvas = {
        at: frame, elements: [], shown: false,
        replaceElements(elements) { canvas.elements = elements; return canvas },
        show() { canvas.shown = true; return canvas },
        destroy() { world.canvases.delete(canvas) },
    }
    for (const name of ["level", "behaviorList", "clickActivating", "ignoreMouseEvents"]) canvas[name] = () => canvas
    world.canvases.add(canvas)
    return canvas
}

function fakeTask(world, [path, args, onEnd, , onOutput]) {
    const task = {
        path, args, isRunning: false, inputClosed: false, terminated: false, input: "",
        start() {
            if (world.launchFails) onEnd(-1, "launchFailed", "no such file")
            else task.isRunning = true
        },
        sendInput(text) { task.input += text },
        closeInput() { task.inputClosed = true },
        terminateProcessGroup() { task.terminate() },
        terminate() { task.terminated = true; task.isRunning = false },
        /** What the program prints, as it is. */
        out(text) { onOutput("stdout", text) },
        err(text) { onOutput("stderr", text) },
        tell(...lines) { for (const line of lines) task.out(`${JSON.stringify(line)}\n`) },
        end(code = 0) { task.isRunning = false; onEnd(code, "exit") },
        /** Answers as the language model does, in base64. */
        answer(text) { task.out(`${Buffer.from(text).toString("base64")}\n`); task.end() },
    }
    world.tasks.push(task)
    return task
}

/**
 * Puts the stand-in in place.
 * @param {{ built?: boolean, screen?: boolean, model?: boolean }} [options]
 * @returns What the tests look at and act with
 */
function install({ built = true, screen = true, model = true } = {}) {
    const world = {
        built, launchFails: false, now: 0, canvases: new Set(), timers: new Set(), tasks: [], builds: [], alerts: [], errors: [], escape: null, output: { muted: false }, style: "light",
        get canvas() { return [...world.canvases].at(-1) },
        get task() { return world.tasks.at(-1) },
        /** What the display shows: its text, and the colour of its dot. */
        get shows() { const [, dot, text] = world.canvas.elements; return [text.text, dot.fillColor] },
        /** What is still taken: nothing, once it is over. */
        get taken() { return [world.canvases.size, world.timers.size, world.escape ? 1 : 0, world.tasks.filter((task) => task.isRunning).length] },
        /** Lets time go by, in steps of 0.1 seconds. */
        wait(seconds) {
            for (let step = 0; step < Math.round(seconds * 10); step++) {
                world.now += 100
                for (const timer of [...world.timers]) if (world.now >= timer.next) { timer.next += timer.every; timer.run() }
            }
        },
    }
    const { error } = console
    const { now } = Date
    console.error = (message) => world.errors.push(message)
    Date.now = () => world.now
    globalThis.hs = {
        audiodevice: { defaultOutputDevice: () => world.output },
        canvas: { create: (frame) => fakeCanvas(frame, world) },
        fs: { read: (path) => fs.readFileSync(path, "utf8"), exists: (path) => { if (path === "/usr/bin/fm") return model; world.asked = path; return world.built }, homeDirectory: () => "/home", isDirectory: () => false, isFile: () => false },
        hashing: { sha256: (text) => crypto.createHash("sha256").update(text).digest("hex"), base64Decode: (text) => Buffer.from(text, "base64").toString("utf8") },
        hostinfo: { interfaceStyle: () => world.style },
        hotkey: {
            create: (_, name, pressed) => {
                const hotkey = { name, pressed, enable() { world.escape = hotkey }, destroy() { if (world.escape === hotkey) world.escape = null } }
                return hotkey
            },
        },
        screen: { main: () => screen ? { frame: { x: 100, y: 0, w: 1000, h: 800 } } : null },
        task: {
            create: (...given) => fakeTask(world, given),
            runAsync: (path, args) => new Promise((resolve, reject) => { world.builds.push({ path, args, done() { world.built = true; resolve({}) }, fail: reject }) }),
        },
        timer: {
            doAfter(seconds, run) {
                const timer = globalThis.hs.timer.doEvery(seconds, () => { timer.stop(); run() })
                return timer
            },
            doEvery(seconds, run) {
                const timer = { run, every: seconds * 1000, next: world.now + seconds * 1000, stop() { world.timers.delete(timer) } }
                world.timers.add(timer)
                return timer
            },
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
