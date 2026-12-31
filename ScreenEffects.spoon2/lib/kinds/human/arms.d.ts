declare const _exports: {
    arm: typeof arm;
    walk: Gesture;
    wave: Gesture;
    cheer: Gesture;
    toss: Gesture;
    rest: Gesture;
    carry: Gesture;
    reach: Gesture;
    stoop: Gesture;
};
export = _exports;
export type Arm = [number, number];
export type Leg = [number, number, number];
export type Posture = {
    far: Arm;
    near: Arm;
    crouch?: number;
    legs?: {
        far: Leg;
        near: Leg;
    };
    lift?: number;
    lean?: number;
    turn?: number;
};
export type Gesture = (phase: number) => Posture;
/** The outline of an arm, and where its hand is. */
declare function arm(shoulder: any, [upper, lower]: [any, any], width?: number): {
    outline: import("../../sprites/outline.js").Corner[];
    hand: import("../../sprites/outline.js").Corner;
};
