// A stand-in for the parts of Hammerspoon that ScreenText uses. It takes no picture of the screen:
// a picture is only a name in `files`.

"use strict"

/** Lets everything that is ready run. */
const settle = async () => { for (let turn = 0; turn < 5; turn++) await new Promise((resolve) => setImmediate(resolve)) }

/** Puts the stand-in in place. */
function install() {
    const world = {
        allowed: true, clipboard: "before", clipboardFails: false,
        files: /** @type {Set<string>} */ (new Set()),
        /** What was read: each picture, with the options. */
        read: /** @type {{ path: string, options: any }[]} */ ([]),
        /** What macOS finds in a picture. An error in its place is thrown. */
        text: /** @type {string | Error} */ (""), codes: /** @type {string[] | Error} */ ([]),
        alerts: /** @type {string[]} */ ([]), tasks: /** @type {any[]} */ ([]), errors: /** @type {string[]} */ ([]),
        get task() { return world.tasks.at(-1) },
    }
    const { error } = console
    console.error = (message) => world.errors.push(message)
    globalThis.hs = {
        permissions: { checkScreenRecording: () => world.allowed },
        fs: {
            tempDirectory: () => "/tmp-of-the-test", exists: (path) => world.files.has(path), isFile: (path) => world.files.has(path),
            deletePath: (path) => world.files.delete(path),
            pathToAbsolute: (path) => { const full = path.replace("~", "/home"); return world.files.has(full) ? full : null },
        },
        screen: { main: () => ({ fullFrame: { x: -1920, y: 0, w: 1920, h: 1080 } }) },
        ocr: {
            async recognizeText(path, options) {
                if (!world.files.has(path)) throw new Error("no such picture")
                world.read.push({ path, options })
                if (world.text instanceof Error) throw world.text
                return { text: world.text }
            },
        },
        pasteboard: { writeString: (text) => { if (world.clipboardFails) return false; world.clipboard = text; return true } },
        ui: { alert: (message) => ({ show: () => world.alerts.push(message) }) },
        task: {
            create(path, args, onEnd, _, onOutput) {
                const task = {
                    path, args, terminated: false, start: () => task,
                    /** The person has drawn, or macOS took the screen. */
                    draws() { world.files.add(args.at(-1)); onEnd(0, "exit") },
                    /** It ends without a picture. */
                    ends(complaint = "", code = 1) { if (complaint) onOutput("stderr", `${complaint}\n`); onEnd(code, "exit") },
                    /** Its picture is there when it is told to end. */
                    terminate() { task.terminated = true; world.files.add(args.at(-1)) },
                    blockUntilExit: () => { onEnd(15, "uncaughtSignal"); return true },
                }
                world.tasks.push(task)
                return task
            },
            async runAsync(path, args) {
                if (world.codes instanceof Error) throw world.codes
                if (!world.files.has(args.at(-1))) throw new Error("no such picture")
                return { exitCode: 0, stdout: `${JSON.stringify(world.codes)}\n`, stderr: "" }
            },
        },
    }
    return Object.assign(world, { remove: () => { console.error = error; delete globalThis.hs } })
}

module.exports = { install, settle }
