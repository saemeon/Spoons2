/**
 * Copies the text in an area of the screen that you draw, also from pictures, videos and apps that
 * let you select nothing. A QR code or barcode in the area is read too.
 *
 * macOS draws the area: drag a box, or press Space for a whole window. Escape cancels. The text is
 * read on this Mac, and the picture is deleted as soon as it was read.
 *
 * It works alone on a hotkey, and it can give the text to your own code. It needs the Screen
 * Recording permission, which you give in Hammerspoon's settings, under Permissions.
 *
 * ### Good to know
 *
 * - When there is a code in the area, you get what the code says, and not the text beside it.
 *   `readScreen()` and `readFile()` read no codes.
 * - The first reading can take some seconds, while macOS loads what it needs.
 * - Letters that look alike can be mixed up, such as O and 0. Check a text in which each one counts.
 * - Let go of Control before you let go of the mouse. With Control held, macOS copies the picture
 *   itself, and no text is read.
 *
 * @example
 * hs.spoons.use("ScreenText", {
 *     hotkeys: { copyArea: [["cmd", "alt"], "t"] },
 * })
 *
 * // or, from your own code:
 * hs.spoons.use("ScreenText", {
 *     config: { languages: ["de-DE", "en-US"], keepLineBreaks: false },
 *     fn: (spoon) => {
 *         const search = async () => {
 *             const text = await spoon.readArea()
 *             if (text) hs.urlevent.openURL(`https://duckduckgo.com/?q=${encodeURIComponent(text)}`)
 *         }
 *         hs.hotkey.bind(["cmd", "alt"], "s", () => search().catch((error) => hs.ui.alert(error.message).show()))
 *     },
 * })
 */

const picture = require("./lib/host/picture.js")
const reading = require("./lib/host/reading.js")

/** How many letters of a copied text are shown. */
const SHOWN = 60

const spoon = module.exports = {
    /**
     * The languages to look for, the most likely first, such as `["de-DE", "en-US"]`. An empty list
     * lets macOS find out. `hs.ocr.supportedLanguages()` lists what your Mac can read; another one
     * is ignored.
     * @type {string[]}
     */
    languages: [],

    /**
     * Whether each line stays a line. Otherwise a space takes the place of each line break.
     * @type {boolean}
     */
    keepLineBreaks: true,

    // `icon`, an SF Symbol, and `keywords`, other words that find the action, are for a launcher.
    bindings: {
        /** Lets you draw an area and copies its text. */
        copyArea: {
            pressed: () => copyArea(), message: "Copy Text from Screen",
            icon: { symbol: "text.viewfinder" }, keywords: ["ocr", "recognise", "recognize", "read", "scan", "screenshot", "area", "qr code", "barcode"],
        },
    },

    copyArea, readArea, readScreen, readFile, shutdown,
}

/** The settings, with those of one call put over them. */
function settings(options) {
    const { languages, keepLineBreaks } = spoon
    const known = { languages, keepLineBreaks }
    const unknown = Object.keys(options).find((name) => !(name in known))
    if (unknown) throw new Error(`ScreenText: there is no option "${unknown}"`)
    return { ...known, ...options }
}

/**
 * Lets you draw an area, copies its text and shows how it begins. Without a text, or after Escape,
 * the clipboard stays as it is. What goes wrong is shown too, so it never rejects.
 * @param {{ languages?: string[], keepLineBreaks?: boolean }} [options] Settings for this call only
 * @returns {Promise<string | null>} The copied text, or null when nothing was copied
 */
async function copyArea(options = {}) {
    const say = (message) => { hs.ui.alert(message).show() }
    try {
        const text = await readArea(options)
        if (text === "") say("No text found")
        if (!text) return null
        if (!hs.pasteboard.writeString(text)) throw new Error("ScreenText: the text could not be copied.")
        const line = text.replace(/\s+/g, " ")
        say(`Copied: ${line.length > SHOWN ? `${line.slice(0, SHOWN)}…` : line}`)
        return text
    } catch (error) {
        say(error.message)
        return null
    }
}

/**
 * Lets you draw an area and reads it: what a QR code or barcode in it says, or else the text. While
 * one area is being drawn or read, another call gives null.
 * @param {{ languages?: string[], keepLineBreaks?: boolean }} [options] Settings for this call only
 * @returns {Promise<string | null>} The text, `""` when there is none, or null after Escape. Rejects
 *   with the reason, such as a missing permission
 */
async function readArea(options = {}) {
    const chosen = settings(options)
    return picture.ofArea(async (path) => await reading.codes(path) || reading.text(path, chosen))
}

/**
 * Reads all text on the screen that has the focused window.
 * @param {{ languages?: string[], keepLineBreaks?: boolean }} [options] Settings for this call only
 * @returns {Promise<string>} The text, or `""`. Rejects with the reason, such as a missing permission
 */
async function readScreen(options = {}) {
    const chosen = settings(options)
    return picture.ofScreen((path) => reading.text(path, chosen))
}

/**
 * Reads the text in a picture file. The file stays, and no permission for the screen is needed.
 * @param {string} path Such as `"~/Desktop/receipt.png"`
 * @param {{ languages?: string[], keepLineBreaks?: boolean }} [options] Settings for this call only
 * @returns {Promise<string>} The text, or `""`. Rejects when the file cannot be read
 */
async function readFile(path, options = {}) {
    const chosen = settings(options)
    const file = hs.fs.pathToAbsolute(path)
    if (!file || !hs.fs.isFile(file)) throw new Error(`ScreenText: there is no file ${path}`)
    return reading.text(file, chosen)
}

/**
 * Ends an unfinished drawing and deletes its picture. Called by Hammerspoon 2 when your config is
 * reloaded or it quits.
 */
function shutdown() {
    picture.stopAll()
}
