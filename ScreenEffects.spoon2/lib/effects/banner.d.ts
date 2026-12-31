export = banner;
export type Place = {
    kind: import("../actors/actor.js").Kind;
    x: number;
    y: number;
};
/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ text: string, type?: string, band?: boolean, style?: string, colors?: string }} options
 * @returns {import("../scene.js").Cast}
 */
declare function banner(size: {
    w: number;
    h: number;
}, random: () => number, { text, type, band, style, colors }: {
    text: string;
    type?: string;
    band?: boolean;
    style?: string;
    colors?: string;
}): import("../scene.js").Cast;
