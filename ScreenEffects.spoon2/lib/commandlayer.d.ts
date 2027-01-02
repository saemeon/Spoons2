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
declare const _exports: {
    commandLayer: typeof commandLayer;
};
export = _exports;
/**
 * @param {any} cl What the launcher gives a plugin
 * @param {any} spoon
 * @param {(ask: () => void) => () => void} connect Gets what asks for the text, and gives what takes that back
 * @returns {any} The plugin
 */
declare function commandLayer(cl: any, spoon: any, connect: (ask: () => void) => () => void): any;
