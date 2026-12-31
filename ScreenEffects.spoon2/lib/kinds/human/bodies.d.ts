declare const _exports: {
    BODIES: Record<"child" | "man" | "paper" | "paperStar" | "smallPaper" | "star" | "woman", Body>;
    STYLES: Record<string, {
        star: keyof typeof BODIES;
        adults: (keyof typeof BODIES)[];
        children: (keyof typeof BODIES)[];
    }>;
    HAIR: Record<"afro" | "bob" | "bun" | "hat" | "largeAfro" | "long" | "mop" | "short" | "spikes" | "tail", import("../../sprites/outline.js").Corner[]>;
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
        sharp?: boolean;
    }>;
    colors?: string[];
    trousers?: string;
    cuff?: number;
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
    ear: Corner;
};
/** @type {Record<"short" | "long" | "bun" | "tail" | "mop" | "bob" | "spikes" | "hat" | "afro" | "largeAfro", Corner[]>} */
declare const HAIR: Record<"short" | "long" | "bun" | "tail" | "mop" | "bob" | "spikes" | "hat" | "afro" | "largeAfro", Corner[]>;
/** @type {Record<"man" | "woman" | "child" | "paper" | "smallPaper" | "star" | "paperStar", Body>} */
declare const BODIES: Record<"man" | "woman" | "child" | "paper" | "smallPaper" | "star" | "paperStar", Body>;
