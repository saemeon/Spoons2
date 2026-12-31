declare const _exports: {
    lead: import("./things.js").Thing;
    bass: import("./things.js").Thing;
    microphone: import("./things.js").Thing;
    drums: typeof drums;
    RISER: number;
    STAGE: {
        left: number;
        right: number;
        high: number;
        wheels: number;
        truss: number;
    };
};
export = _exports;
export type Corner = import("../sprites/outline.js").Corner;
export type Thing = import("./things.js").Thing;
/**
 * Drums, and the stage under all of the band.
 * @param {string} name What stands on the front of the stage
 * @returns {Thing}
 */
declare function drums(name: string): Thing;
