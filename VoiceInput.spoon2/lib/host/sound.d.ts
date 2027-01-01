declare const _exports: {
    mute: typeof mute;
};
export = _exports;
/**
 * Mutes the device that plays. One that is muted already, or that cannot be, is left alone.
 * @returns {{ release: () => void }}
 */
declare function mute(): {
    release: () => void;
};
