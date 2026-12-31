declare const _exports: {
    frameAt: typeof frameAt;
};
export = _exports;
export type Frame = Record<string, import("./outline.js").Corner[]>;
export type Frames = ((phase: number) => Frame) | Frame[];
/**
 * The points of each limb, by its name.
 * @typedef {Record<string, import("./outline.js").Corner[]>} Frame
 *
 * Frames are a function of the phase, or a list of drawn frames, spread evenly over the phases.
 * @typedef {((phase: number) => Frame) | Frame[]} Frames
 */
/**
 * The frame at a phase. Between two frames of a list, it is a blend of them, and after the last
 * comes the first again.
 * @param {Frames} frames
 * @param {number} phase
 * @returns {Frame}
 */
declare function frameAt(frames: Frames, phase: number): Frame;
