declare const _exports: {
    parse: typeof parse;
};
export = _exports;
/**
 * The hotkey, or null when it is none that we may take. A key without ⌘, ⌥ or ⌃ belongs to the
 * search field, unless it is a function key.
 * @param {any} keys
 * @returns {{ mods: string[], key: string } | null}
 */
declare function parse(keys: any): {
    mods: string[];
    key: string;
} | null;
