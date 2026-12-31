declare const _exports: {
    takeKeys: typeof takeKeys;
    heldModifiers: typeof heldModifiers;
    isSecureInput: typeof isSecureInput;
};
export = _exports;
/**
 * Asks `passes` for each event of the keyboard. Throws when macOS does not allow it.
 * @param {(event: any) => boolean} passes
 * @returns {() => void} Gives the keyboard back
 */
declare function takeKeys(passes: (event: any) => boolean): () => void;
declare const heldModifiers: () => string[];
declare const isSecureInput: () => boolean;
