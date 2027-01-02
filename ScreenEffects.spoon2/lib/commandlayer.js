/**
 * An effect can end a command of your own, here on a key:
 *
 * ```json
 * { "key": "ctrl+alt+f", "global": true, "command": "runCommands", "args": { "commands": [
 *     "system.emptyTrash",
 *     { "command": "spoons.run", "args": { "spoon": "ScreenEffects", "action": "fireworks" } }
 * ] } }
 * ```
 *
 * **ScreenEffects: Banner…** asks what the banner says. Type a text, or pick a preset. The presets are the setting `screeneffects.banners`:
 *
 * ```json
 * "screeneffects.banners": ["Happy Birthday", "Well done", "Ship it"]
 * ```
 *
 * For a key that always shows the same text, give it: `{ "command": "screeneffects.banner", "args": { "text": "Ship it" } }`.
 */

// The banner in the launcher Command Layer: a question that takes a typed text or one of the presets.
// It only tells the Spoon; the launcher calls it.

"use strict"

const PRESETS = ["Happy Birthday", "Congratulations", "Well done", "Thank you", "Welcome", "Good luck"]

/**
 * @param {any} cl What the launcher gives a plugin
 * @param {any} spoon
 * @param {(ask: () => void) => () => void} connect Gets what asks for the text, and gives what takes that back
 * @returns {any} The plugin
 */
function commandLayer(cl, spoon, connect) {
    return {
        name: "screeneffects", displayName: "Screen Effects",
        description: "Asks what a banner over the screen says: type a text, or pick one of your presets. The other effects are among the actions of the Spoon.",
        configuration: {
            banners: { type: "array", items: { type: "string" }, default: PRESETS, description: "The texts that Banner offers, beside the one you type." },
        },
        commands: [{
            // The Spoon's own action is in the palette already, and runs this.
            id: "screeneffects.banner", title: "Banner", category: "Screen Effects", icon: { symbol: "flag" }, palette: false,
            args: { text: { text: true, title: "Text", placeholder: "What the banner says", options: () => cl.setting("banners") } },
            run: ({ text }) => { spoon.play("banner", { text }) },
        }],
        dispose: connect(() => { cl.executeCommand("screeneffects.banner") }),
    }
}

module.exports = { commandLayer }
