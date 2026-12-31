declare const _exports: {
    crossing: typeof crossing;
};
export = _exports;
import { Actor } from "./actor.js";
/**
 * @param {import("./actor.js").Kind} kind
 * @param {{ x: number, y: number, facing: 1 | -1 }} start
 * @param {() => number} random
 */
declare function crossing(kind: import("./actor.js").Kind, { x, y, facing }: {
    x: number;
    y: number;
    facing: 1 | -1;
}, random: () => number): Actor;
