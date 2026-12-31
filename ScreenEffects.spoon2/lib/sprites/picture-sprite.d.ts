export { PictureSprite };
export type PictureLook = {
    pictures: Record<string, {
        files: string[];
        duration: import("../shapes.js").Range;
    }>;
    width: number;
    height: number;
};
/**
 * The files of an animation are its frames. All pictures have the same size, look to the right and
 * have their feet on the lower edge.
 * @typedef {{ pictures: Record<string, { files: string[], duration: import("../shapes.js").Range }>, width: number, height: number }} PictureLook
 */
declare class PictureSprite {
    look: PictureLook;
    facing: -1 | 1;
    random: () => number;
    size: number;
    playing: string;
    duration: number;
    phase: number;
    _drawn: string;
    /**
     * @param {PictureLook} look
     * @param {1 | -1} facing 1 for the right
     * @param {() => number} random
     */
    constructor(look: PictureLook, facing: 1 | -1, random: () => number);
    /** @param {string} name */
    play(name: string): void;
    /**
     * @param {number} delta
     * @param {{ x: number }} velocity
     */
    update(delta: number, velocity: {
        x: number;
    }): void;
    elements(): {
        type: string;
        file: string;
        imageScaling: string;
        frame: {
            x: number;
            y: number;
            w: number;
            h: number;
        };
    }[];
    /**
     * @param {{ x: number, y: number }} position
     * @param {{ x: number, y: number }} velocity
     * @param {number} scale Points on the screen for one point of the world
     * @returns {Record<string, any>[]}
     */
    draw(position: {
        x: number;
        y: number;
    }, velocity: {
        x: number;
        y: number;
    }, scale: number): Record<string, any>[];
    _file(): string;
}
