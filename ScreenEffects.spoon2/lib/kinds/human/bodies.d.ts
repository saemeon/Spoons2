declare const _exports: {
    BODIES: Record<"child" | "man" | "woman", Body>;
    HELMET: import("../../sprites/outline.js").Corner[];
    VISOR: import("../../sprites/outline.js").Corner[];
    HAIR: Record<"bun" | "long" | "short" | "tail", import("../../sprites/outline.js").Corner[]>;
    HEAD: import("../../sprites/outline.js").Corner[];
    EYE: import("../../sprites/outline.js").Corner[];
    TORSO: import("../../sprites/outline.js").Corner[];
};
export = _exports;
export type Corner = import("../../sprites/outline.js").Corner;
export type Body = {
    size: number;
    legs: number;
    head: number;
    hair: (keyof typeof HAIR)[];
    hairColors: string[];
    clothes: ("trousers" | "dress")[];
};
/** @type {Record<"short" | "long" | "bun" | "tail", Corner[]>} */
declare const HAIR: Record<"short" | "long" | "bun" | "tail", Corner[]>;
