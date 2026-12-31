declare const _exports: {
    sign: typeof sign;
    clothPole: Thing;
    trumpet: Thing;
    trombone: Thing;
    drum: Thing;
    SIGN: {
        height: number;
        w: number;
        h: number;
        letter: number;
    };
    HOLD: number;
};
export = _exports;
export type Corner = import("../sprites/outline.js").Corner;
export type Arm = import("./human/arms.js").Arm;
export type Pose = {
    size: number;
    far: Corner;
    near: Corner;
    mouth: Corner;
};
export type Thing = {
    limbs: (size: number) => import("../sprites/sprite.js").Limb[];
    use: (phase: number, pose: Pose) => {
        far: Arm;
        near: Arm;
        frame: import("../sprites/animation.js").Frame;
    };
};
/**
 * A sign that is held up, with a letter on it.
 * @param {string} letter
 * @returns {Thing}
 */
declare const sign: (letter: string) => Thing;
