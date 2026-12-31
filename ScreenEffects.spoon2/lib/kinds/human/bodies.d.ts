declare const _exports: {
    BODIES: Record<"child" | "man" | "paper" | "smallPaper" | "woman", Body>;
    STYLES: Record<string, {
        adults: (keyof typeof BODIES)[];
        children: (keyof typeof BODIES)[];
    }>;
    HAIR: Record<"bob" | "bun" | "hat" | "long" | "mop" | "short" | "spikes" | "tail", import("../../sprites/outline.js").Corner[]>;
    TALL: string[];
    SHAPES: Shapes;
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
    shapes?: Partial<Shapes>;
    details?: Record<string, {
        on: "head" | "body";
        color: string;
        outline: Corner[];
    }>;
    shoulders?: number;
    wobble?: number;
};
export type Shapes = {
    torso: Corner[];
    head: Corner[];
    eye: Corner[];
    helmet: Corner[];
    visor: Corner[];
    mouth: Corner;
};
/** @type {Record<"short" | "long" | "bun" | "tail" | "mop" | "bob" | "spikes" | "hat", Corner[]>} */
declare const HAIR: Record<"short" | "long" | "bun" | "tail" | "mop" | "bob" | "spikes" | "hat", Corner[]>;
/** @type {Record<"man" | "woman" | "child" | "paper" | "smallPaper", Body>} */
declare const BODIES: Record<"man" | "woman" | "child" | "paper" | "smallPaper", Body>;
