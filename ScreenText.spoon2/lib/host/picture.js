// Takes pictures of the screen with macOS's own `screencapture`. A picture can show anything, so
// each one is deleted as soon as it was read.

"use strict"

const PROGRAM = "/usr/sbin/screencapture"
const NOT_ALLOWED = "ScreenText: Hammerspoon 2 may not record the screen. Allow Screen Recording in Hammerspoon's settings, under Permissions."

let count = 0
/** The pictures that may be on the disk now. @type {Set<string>} */
const paths = new Set()
/** The programs that run now. @type {Set<HSTask>} */
const tasks = new Set()
let isDrawing = false

function remove(path) {
    if (hs.fs.exists(path)) hs.fs.deletePath(path)
    paths.delete(path)
}

/** Runs `screencapture` and gives what it complained about, or "". */
function capture(args) {
    return new Promise((resolve) => {
        let said = ""
        const task = hs.task.create(PROGRAM, args, (_code, _reason, error) => {
            tasks.delete(task)
            resolve(error || said.trim())
        }, null, (stream, data) => { if (stream === "stderr") said += data })
        tasks.add(task)
        task.start()
    })
}

/** Takes a picture, reads it and deletes it. Gives null when no picture was made. */
async function withPicture(args, read) {
    if (!hs.permissions.checkScreenRecording()) throw new Error(NOT_ALLOWED)
    const path = `${hs.fs.tempDirectory()}/ScreenText-${Date.now()}-${++count}.png`
    paths.add(path)
    try {
        const complaint = await capture(["-x", ...args, path])
        if (hs.fs.exists(path)) return await read(path)
        if (complaint) throw new Error(`ScreenText: macOS made no picture of the screen. ${complaint}`)
        return null
    } finally {
        remove(path)
    }
}

/**
 * Lets the person draw an area.
 * @template T
 * @param {(path: string) => Promise<T>} read
 * @returns {Promise<T | null>} null after escape, and while another area is being drawn or read
 */
async function ofArea(read) {
    if (isDrawing) return null
    isDrawing = true
    try {
        // Escape can end the program with an error code, but without a word, so that is no complaint.
        return await withPicture(["-i"], read)
    } finally {
        isDrawing = false
    }
}

/**
 * Takes the screen with the focused window. `hs.screen.snapshot()` has one pixel for a point, too
 * few for small letters.
 * @template T
 * @param {(path: string) => Promise<T>} read
 * @returns {Promise<T>}
 */
async function ofScreen(read) {
    const { x, y, w, h } = hs.screen.main().fullFrame
    const text = await withPicture([`-R${x},${y},${w},${h}`], read)
    if (text === null) throw new Error("ScreenText: macOS made no picture of the screen.")
    return text
}

/** Ends what runs and deletes its pictures. */
function stopAll() {
    for (const task of [...tasks]) {
        task.terminate()
        task.blockUntilExit(1)
    }
    for (const path of [...paths]) remove(path)
}

module.exports = { ofArea, ofScreen, stopAll }
