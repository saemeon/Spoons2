declare const _exports: {
    scene: typeof scene;
    worldOn: typeof worldOn;
    TICK: number;
    LIMIT: number;
};
export = _exports;
export type Figure = import("./engine/index.js").MovingEntity & {
    sprite: import("./sprites/sprite.js").Sprite | import("./sprites/picture-sprite.js").PictureSprite;
    isGone: (size: {
        w: number;
        h: number;
    }) => boolean;
};
export type Cast = {
    parts?: import("./timeline.js").Part[];
    actors?: Figure[];
    others?: import("./engine/index.js").GameEntity[];
    pointer?: import("./engine/index.js").Vector;
};
export type Entry = Cast & {
    at?: number;
    when?: "middle" | "end";
};
/**
 * The size of the world of the actors on a screen of a size.
 * @param {{ w: number, h: number }} size
 */
declare function worldOn({ w, h }: {
    w: number;
    h: number;
}): {
    w: number;
    h: number;
};
/**
 * @param {Entry[]} entries The first one is drawn first
 * @param {{ w: number, h: number }} size The screen's
 * @returns {import("./player.js").Act}
 */
declare function scene(entries: Entry[], size: {
    w: number;
    h: number;
}): import("./player.js").Act;
