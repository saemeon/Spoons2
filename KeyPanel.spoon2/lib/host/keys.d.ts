declare const _exports: {
    takeKeys: typeof takeKeys;
};
export = _exports;
/**
 * Takes the keys until `release()`. A key that is a hotkey already stays with its owner.
 * @param {string[]} names
 * @param {{ onDown: (name: string) => void, onHeld: (name: string) => void, onUp: (name: string) => void }} events
 *   `onHeld` is called again and again while the key is held down
 */
declare function takeKeys(names: string[], { onDown, onHeld, onUp }: {
    onDown: (name: string) => void;
    onHeld: (name: string) => void;
    onUp: (name: string) => void;
}): {
    release(): void;
};
