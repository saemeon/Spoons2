/**
 * Blocks the keyboard for some seconds, so that you can clean it. A message in the middle of the
 * screen counts down. The keyboard comes back when the time is over, or when you click the message:
 * the mouse and the trackpad go on working.
 *
 * It needs the Accessibility permission. Every keyboard is blocked, not only the built-in one.
 *
 * ### When it unlocks
 *
 * - The time is over: after 30 seconds, or what you set, and never later than after 2 minutes.
 * - You click the message, or your code calls `unlock()`.
 * - The Mac or its screen goes to sleep, the screen is locked, or another user takes over.
 * - Your config is reloaded, or Hammerspoon quits.
 * - Something goes wrong, such as a message that can no longer be drawn.
 * - An app turns on Secure Input (see below).
 *
 * It does not lock at all when the message cannot be shown or macOS does not let it block keys. An
 * alert then says why.
 *
 * ### What it cannot block
 *
 * - **The power button and Touch ID.** A long press still turns the Mac off, and a short one can
 *   lock the screen.
 * - **Caps Lock** can still change, with its light.
 * - **Secure Input.** While you are in a password field, macOS hides the keys from Hammerspoon, and
 *   they go on to the app. The Spoon could not stop them, so it does not lock then, and it unlocks
 *   when Secure Input comes on later. Some terminals and password managers leave it on.
 * - **Keys that macOS or another program takes earlier**, such as a tool that remaps the keyboard.
 * - **The trackpad.** Clean it with the Mac turned off.
 *
 * The release of a key is not blocked, so that no app thinks that a key is still held. A key that is
 * still down when the lock ends starts to type.
 *
 * @example
 * hs.spoons.use("KeyboardLock", {
 *     hotkeys: { lock: [["cmd", "alt", "ctrl"], "k"] },
 * })
 *
 * // or, for another time:
 * hs.spoons.use("KeyboardLock", {
 *     config: { seconds: 60 },
 *     hotkeys: { lock: [["cmd", "alt", "ctrl"], "k"] },
 * })
 */

const keyboard = require("./lib/lock.js")

const spoon = module.exports = {
    /**
     * How long `lock()` blocks the keyboard when you give it no time, in seconds. More than 120
     * counts as 120.
     * @type {number}
     */
    seconds: 30,

    // `icon`, an SF Symbol, and `keywords`, other words that find the action, are for a launcher.
    bindings: {
        /** Blocks the keyboard for the time in `seconds`. */
        lock: {
            pressed: () => { lock() }, message: "Lock Keyboard for Cleaning",
            icon: { symbol: "keyboard" }, keywords: ["clean", "wipe", "block", "disable", "keys"],
        },
    },

    lock, unlock, stop, shutdown,
}

/**
 * Blocks the keyboard and shows the message. While it is locked, another call changes nothing, so
 * the time cannot be made longer.
 * @param {number} [seconds] How long, up to 120. Without it, the setting `seconds`
 * @returns {boolean} False when it could not lock. An alert says why
 */
function lock(seconds = spoon.seconds) {
    return keyboard.lock(seconds)
}

/**
 * Gives the keyboard back and removes the message. It does nothing when the keyboard is not locked.
 */
function unlock() {
    keyboard.unlock()
}

/**
 * The same as `unlock()`, for code that stops all its Spoons.
 */
function stop() {
    keyboard.unlock()
}

/**
 * Gives the keyboard back. Called by Hammerspoon 2 when your config is reloaded or it quits.
 */
function shutdown() {
    keyboard.unlock()
}
