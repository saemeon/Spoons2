declare const _exports: {
    arm: typeof arm;
    walk: Gesture;
    wave: Gesture;
    cheer: Gesture;
    toss: Gesture;
    rest: Gesture;
};
export = _exports;
export type Arm = [number, number];
export type Gesture = (phase: number) => {
    far: Arm;
    near: Arm;
};
/** The outline of an arm, and where its hand is. */
declare function arm(shoulder: any, [upper, lower]: [any, any], width?: number): {
    outline: import("../../sprites/outline.js").Corner[];
    hand: import("../../sprites/outline.js").Corner;
};
