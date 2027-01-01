/**
 * Listens to one sentence and gives back its text, with other readings of what was said. It can
 * listen for several languages at once, and keeps the one that it is surest of. A small display at
 * the lower edge of the screen shows what it hears, in the theme that you choose; you can switch it off or
 * draw your own.
 *
 * It is a building block for a config or another Spoon: what the text means is up to you. The app
 * in front stays in front. Your voice stays on this Mac: the Spoon stores no sound and no text and opens
 * no connection, and Apple says that the recognisers it uses send no sound to its servers.
 *
 * For dictation it can know your names and terms, write fixed words for others, clean up the text
 * with Apple's language model on this Mac, and mute the sound while you speak. All of that is off
 * until you ask for it.
 *
 * It needs macOS 26, and once the Xcode command line tools (`xcode-select --install`): the part
 * that listens is a small Swift program, which `build()` makes on your Mac in some seconds.
 *
 * ### What macOS asks for
 *
 * - **Microphone**, at the first listening, on behalf of Hammerspoon 2, which starts the program.
 *   If you refuse, `onError` says so. You can change it in System Settings, Privacy & Security,
 *   Microphone. The microphone is on only while it listens.
 * - **Speech recognition**: nothing. macOS asks that for an older part of its Speech library, which
 *   can send sound to Apple. This Spoon does not use that part.
 *
 * ### Languages
 *
 * A language needs its model on your Mac. macOS has it when the language is one of Dictation in
 * System Settings, Keyboard. For a language that is missing, `onError` names those that are there.
 *
 * ### Dictation
 *
 * ```js
 * spoon.listen({
 *     languages: ["en_US"],
 *     words: ["Zotero", "Typst"],
 *     replace: { "new line": "\n", "cordo": "Quarto" },
 *     cleanUp: true,
 *     mute: true,
 *     onResult: ({ text, problem }) => {
 *         hs.pasteboard.writeString(text)
 *         if (problem) hs.ui.alert(problem).show()
 *     },
 * })
 * ```
 *
 * `cleanUp: true` needs macOS 27 with Apple Intelligence, and its terms accepted once with
 * `sudo fm license`. It takes about a second. The model can change a word now and then, so the
 * text as it was heard is in `heard`. When the model gives no answer, or one that has lost or
 * added too much, you get the text with only the filler words taken out, and `problem` says why.
 *
 * @example
 * hs.spoons.use("VoiceInput", {
 *     fn: async (spoon) => {
 *         await spoon.build()
 *         // Hold the keys, speak, and let them go.
 *         let listening
 *         const press = () => {
 *             listening = spoon.listen({
 *                 languages: ["en_US"],
 *                 silence: 0,
 *                 onResult: ({ text }) => hs.ui.alert(text || "Nothing heard").show(),
 *                 onError: (message) => hs.ui.alert(message).show(),
 *             })
 *         }
 *         hs.hotkey.bind(["cmd", "alt"], "v", press, () => listening?.finish())
 *     },
 * })
 *
 * // or, to try it once:
 * hs.spoons.use("VoiceInput", { fn: (spoon) => spoon.demo() })
 */

const program = require("./lib/host/program.js")
const { listen: startListening, stopAll } = require("./lib/listening.js")

/** The build that runs, so that two calls do not build twice. @type {Promise<void> | null} */
let building = null

module.exports = { isBuilt, build, listen, demo, shutdown }

/**
 * Whether the program that listens is there. After an update of this Spoon it may have to be built
 * again.
 * @returns {boolean} False when `build()` has work to do
 */
function isBuilt() {
    return program.isBuilt()
}

/**
 * Builds the program that listens, into `~/Library/Caches/VoiceInput`. It takes some seconds the
 * first time, and does nothing when the program is there.
 * @returns {Promise<void>} Rejects with the reason when it cannot be built, such as missing tools
 */
async function build() {
    if (program.isBuilt()) return
    building ??= program.build().finally(() => { building = null })
    await building
}

/**
 * Listens to one sentence. A listening that still runs is cancelled first.
 *
 * **How it listens:**
 * - `languages`: such as `["en_US", "de_CH"]`. All are listened for at once
 * - `silence`: it finishes when nothing new was heard for so many seconds, but not before the
 *   first word. 0 waits for `finish()`. A function is asked again and again, for a pause that may
 *   be longer while a key is held
 * - `longest`: the seconds after which it finishes in any case
 * - `escape`: `false` leaves the escape key alone, for a program that has it as a hotkey and calls
 *   `cancel()` itself
 * - `display`: `false` for none, or a function that returns your own, `{ show(state), remove() }`.
 *   `state` is `{ phase, text }`, and `phase` is `"starting"`, `"listening"` (the microphone is on)
 *   or `"finishing"`
 * - `theme`: the colours of the built-in display, `"Amber"` by default. It takes what RichChooser and KeyPanel
 *   take: `"Amber"`, `"Violet"`, `"Graphite"`, the name or the path of a theme for VS Code on your Mac,
 *   `{ dark, light }` with one for each, or an object with `extends` and `colors`
 *
 * **What it does for dictation:**
 * - `words`: names and terms it should know, such as `["Zotero"]`, 100 at most. Short ones of one or
 *   two words work best
 * - `replace`: what is heard and what is written for it, such as `{ "cordo": "Quarto" }`. It looks for
 *   whole words, and capitals do not matter
 * - `cleanUp`: `true` takes out filler words, and corrects spelling and punctuation with Apple's model.
 *   A text of more than 2,000 characters only loses its filler words. Or a function
 *   `(text, { language })` of your own, which returns the text or a promise of it
 * - `mute`: `true` mutes the sound of the Mac while the microphone is on
 *
 * **What it calls:**
 * - `onText(text)`, with all that was heard so far, each time that changes
 *
 * and then one of these, once:
 * - `onResult({ text, heard, guesses, language, problem })`. `heard` is the text before `replace` and
 *   `cleanUp`, `guesses` are other readings, best first, and `language` is the one it was surest of.
 *   `problem` is there only when the clean-up did not work. The text is empty when nothing was heard
 * - `onError(message)`
 * - `onCancel()`, after escape, `cancel()` or another `listen()`
 *
 * It throws for an unknown option or theme, and when the program is not built yet. A callback or display
 * that throws later is named in the console, and the rest goes on.
 * @param {Record<string, any>} [options] How it listens and what it calls
 * @returns {ReturnType<typeof startListening>} The listening: `finish()`, `cancel()`, `text` and `isListening`
 */
function listen(options = {}) {
    return startListening(options)
}

/**
 * Builds the program if needed, listens once and shows the text.
 * @param {Record<string, any>} [options] Options put over those of the demo
 * @returns {Promise<ReturnType<typeof startListening>>} The listening
 */
async function demo(options = {}) {
    const say = (text) => hs.ui.alert(text).show()
    if (!isBuilt()) say("Preparing the listener once. This takes some seconds…")
    try {
        await build()
    } catch (error) {
        say(error.message)
        throw error
    }
    return listen({ onResult: ({ text }) => say(text || "Nothing heard"), onError: say, ...options })
}

/**
 * Ends a running listening, removes the display and frees escape. Called by Hammerspoon 2 when your
 * config is reloaded or it quits.
 */
function shutdown() {
    stopAll()
}
