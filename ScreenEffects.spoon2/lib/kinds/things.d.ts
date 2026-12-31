declare const _exports: {
    sign: typeof sign;
    clothPole: Thing;
    trumpet: Thing;
    trombone: Thing;
    drum: Thing;
    placard: typeof placard;
    held: typeof held;
    megaphone: Thing;
    flag: Thing;
    shield: typeof shield;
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
    ear: Corner;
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
 * A sign that is held up, with a letter on it. It has a rim, and `tilt` is how many degrees it is
 * turned, as if made by hand.
 * @param {string} letter
 * @param {{ ground: string, ink: string, rim: string, tilt?: number }} look
 * @returns {Thing}
 */
declare const sign: (letter: string, { ground, ink, rim, tilt }: {
    ground: string;
    ink: string;
    rim: string;
    tilt?: number;
}) => Thing;
/**
 * A broad sign with a slogan, which goes up and down while one shouts.
 * @param {string} text
 * @param {number} height Of its middle, in points of the world
 * @param {number} [beat] How far it goes up and down
 * @param {string} [ground] The colour of the sign
 * @returns {Thing}
 */
declare const placard: (text: string, height: number, beat?: number, ground?: string) => Thing;
/**
 * Something small that is shown as an emoji, in the near hand.
 * @param {string} emoji
 * @param {Arm} near How the arm is held
 * @param {[number, number]} off From the hand to the middle of the emoji
 * @returns {Thing}
 */
declare const held: (emoji: string, near: Arm, [x, y]: [number, number]) => Thing;
/**
 * A shield before the body, or raised against what comes.
 * @param {boolean} isRaised
 * @returns {Thing}
 */
declare const shield: (isRaised: boolean) => Thing;
