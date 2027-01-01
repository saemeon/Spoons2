// The program that listens: it is built once on this Mac from the Swift files in `lib/listener`.

"use strict"

const FOLDER = `${__dirname}/../listener`
const SOURCES = ["output", "understood", "ear", "sound", "listen"].map((name) => `${FOLDER}/${name}.swift`)

// Without the tools, /usr/bin/swiftc opens a window of macOS, so they are looked for first. It is
// built beside its final name, so a build that was cut off is never run.
const BUILD = `
/usr/bin/xcode-select -p >/dev/null 2>&1 || { echo "The Xcode command line tools are missing. Run: xcode-select --install" >&2; exit 1; }
target="$1"; shift
mkdir -p "$(dirname "$target")" || exit 1
/usr/bin/swiftc -parse-as-library -O -swift-version 5 -suppress-warnings "$@" -o "$target.$$" && mv "$target.$$" "$target"
`

/** Its name has a hash of the sources, so new sources never run an old program. */
function path() {
    const sources = SOURCES.map((file) => hs.fs.read(file) ?? "").join("\n")
    return `${hs.fs.homeDirectory()}/Library/Caches/VoiceInput/listener-${hs.hashing.sha256(sources).slice(0, 12)}`
}

const isBuilt = () => hs.fs.exists(path())

/** What went wrong, from an error of `hs.task`. */
function reasonOf(error) {
    const lines = String(error?.stderr ?? "").trim().split("\n")
    return lines.find((line) => line.includes("error:")) || lines[0] || error?.message || "unknown"
}

/** Builds it. Rejects with what went wrong. */
async function build() {
    try {
        await hs.task.runAsync("/bin/sh", ["-c", BUILD, "sh", path(), ...SOURCES])
    } catch (error) {
        throw new Error(`VoiceInput: the listener could not be built. ${reasonOf(error)}`, { cause: error })
    }
}

/**
 * Runs it.
 * @param {{ languages: string[], words: string[] }} what
 * @param {{ onOutput: (piece: string) => void, onEnd: (reason?: string) => void }} calls
 * @returns {{ finish: () => void, stop: () => void }} `finish` lets it tell the text, `stop` does not
 */
function run({ languages, words }, { onOutput, onEnd }) {
    const ended = (_code, _why, error) => onEnd(error)
    const task = hs.task.create(path(), [...words.flatMap((word) => ["--word", word]), ...languages], ended, null, (stream, piece) => {
        if (stream === "stdout") onOutput(piece)
    })
    task.start()
    return {
        // The program listens until its input ends.
        finish() { task.closeInput() },
        stop() { if (task.isRunning) task.terminate() },
    }
}

module.exports = { isBuilt, build, run }
