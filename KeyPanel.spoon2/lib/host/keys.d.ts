declare const _exports: {
    takeKeys: typeof takeKeys;
};
export = _exports;
/**
 * Takes the keys until `release()`. A key that is a hotkey already stays with its owner.
 * @param {string} letters The letters and digits to take
 * @param {{
 *   onLetter: (letter: string, held: boolean) => void, onMove: (direction: "left" | "right" | "up" | "down") => void,
 *   onReturn: () => void, onBack: () => void, onEscape: () => void,
 * }} events `held` is true when the key is held down and repeats
 */
declare function takeKeys(letters: string, { onLetter, onMove, onReturn, onBack, onEscape }: {
    onLetter: (letter: string, held: boolean) => void;
    onMove: (direction: "left" | "right" | "up" | "down") => void;
    onReturn: () => void;
    onBack: () => void;
    onEscape: () => void;
}): {
    release(): void;
};
