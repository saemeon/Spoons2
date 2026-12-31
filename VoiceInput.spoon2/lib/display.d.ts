declare const _exports: {
    createDisplay: typeof createDisplay;
};
export = _exports;
/** @returns {{ show: (state: { phase: string, text: string }) => void, remove: () => void } | null} Null without a screen */
declare function createDisplay(): {
    show: (state: {
        phase: string;
        text: string;
    }) => void;
    remove: () => void;
} | null;
