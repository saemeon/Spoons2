declare const _exports: {
    takeKeys: typeof takeKeys;
    takeShortcuts: typeof takeShortcuts;
    heldModifiers: typeof heldModifiers;
};
export = _exports;
/**
 * Takes the keys until `release()`.
 * @param {{ onPage: (direction: -1 | 1) => void, onTab: () => void, onEscape: () => void, onArrow: (arrow: "up" | "down" | "left" | "right") => void }} events
 */
declare function takeKeys({ onPage, onTab, onEscape, onArrow }: {
    onPage: (direction: -1 | 1) => void;
    onTab: () => void;
    onEscape: () => void;
    onArrow: (arrow: "up" | "down" | "left" | "right") => void;
}): {
    /**
     * Tab is only ours while there is a completion to take. When somebody else has it, it is asked for
     * once for each completion, since Hammerspoon reports every refusal.
     */
    setTab(on: any): void;
    /** Escape is only ours while the menu is open. Otherwise it closes the native field. */
    setEscape(on: any): void;
    /** The arrow keys that are ours, by their names: only those with which the native field would do something else. */
    setArrows: (wanted: any) => void;
    /** The page keys are ours, but not while a list of candidates of an input method needs them. */
    setPages: (on: any) => void;
    release(): void;
};
/**
 * Takes the keys of buttons and actions, which change with the highlighted row. A key that stays is not
 * given back in between.
 * @param {(id: any) => void} onPress
 */
declare function takeShortcuts(onPress: (id: any) => void): {
    /**
     * @param {{ id: any, mods: string[], key: string }[]} shortcuts
     * @returns {number[]} The places of those that somebody else has
     */
    set(shortcuts: {
        id: any;
        mods: string[];
        key: string;
    }[]): number[];
    release(): void;
};
/** The modifiers that are held down. */
declare const heldModifiers: () => string[];
