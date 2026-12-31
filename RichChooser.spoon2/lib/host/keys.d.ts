declare const _exports: {
    takeKeys: typeof takeKeys;
    heldModifiers: typeof heldModifiers;
};
export = _exports;
/**
 * Takes the keys until `release()`.
 * @param {{ onPage: (direction: -1 | 1) => void, onTab: () => void }} events
 */
declare function takeKeys({ onPage, onTab }: {
    onPage: (direction: -1 | 1) => void;
    onTab: () => void;
}): {
    /** Tab is only ours while there is a completion to take. */
    setTab(on: any): void;
    release(): void;
};
/** The modifiers that are held down. */
declare const heldModifiers: () => string[];
