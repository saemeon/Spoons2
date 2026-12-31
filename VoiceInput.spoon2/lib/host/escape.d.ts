declare const _exports: {
    takeEscape: typeof takeEscape;
};
export = _exports;
/**
 * @param {() => void} onPress
 * @returns {{ release: () => void }}
 */
declare function takeEscape(onPress: () => void): {
    release: () => void;
};
