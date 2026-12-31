// Hears what the Mac plays, with a small program that is built once on this Mac from `lib/listener`.

"use strict"

const SOURCES = ["hits", "listen"].map((name) => `${__dirname}/../listener/${name}.swift`)

// Without the tools, /usr/bin/swiftc opens a window of macOS, so they are looked for first. It is
// built beside its final name, so a build that was cut off is never run.
const BUILD = `
/usr/bin/xcode-select -p >/dev/null 2>&1 || { echo "The Xcode command line tools are missing. Run: xcode-select --install" >&2; exit 1; }
target="$1"; shift
mkdir -p "$(dirname "$target")" || exit 1
/usr/bin/swiftc -parse-as-library -O -swift-version 5 -suppress-warnings "$@" -o "$target.$$" && mv "$target.$$" "$target"
`

/** The seconds from one number to the next. */
const STEP = 0.01

const NOT_ALLOWED = "ScreenEffects: Hammerspoon 2 may not hear what the Mac plays. Allow it in System Settings, Privacy & Security, Screen & System Audio Recording"

/** Its name has a hash of the sources, so new sources never run an old program. */
function program() {
    const sources = SOURCES.map((file) => hs.fs.read(file) ?? "").join("\n")
    return `${hs.fs.homeDirectory()}/Library/Caches/ScreenEffects/listener-${hs.hashing.sha256(sources).slice(0, 12)}`
}

/**
 * Listens for some seconds. Rejects with what went wrong.
 * @param {number} seconds
 * @returns {Promise<{ at: number, hits: number[], middles: number[] }>} How hard something was hit, a hundred times a second, in all sounds and in the middle ones, and the time of the first number in seconds since 1970
 */
async function hear(seconds) {
    if (!hs.permissions.checkScreenRecording()) throw new Error(NOT_ALLOWED)
    const path = program()
    try {
        if (!hs.fs.exists(path)) await hs.task.runAsync("/bin/sh", ["-c", BUILD, "sh", path, ...SOURCES])
        const { stdout } = await hs.task.runAsync(path, [String(seconds)], { timeout: seconds + 10 })
        return JSON.parse(stdout)
    } catch (error) {
        const lines = String(/** @type {any} */ (error).stderr ?? "").trim().split("\n")
        const reason = lines.find((line) => line.includes("error:")) || lines[0] || /** @type {Error} */ (error).message
        throw new Error(`ScreenEffects: could not listen. ${reason}`, { cause: error })
    }
}

module.exports = { hear, STEP }
