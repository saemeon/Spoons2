declare const _exports: {
    FRUIT: Record<string, Fruit>;
    whole: typeof whole;
    cut: typeof cut;
};
export = _exports;
export type Corner = import("../sprites/outline.js").Corner;
export type Shape = {
    points: Corner[];
    color: string;
    sharp?: boolean;
};
export type Fruit = {
    radius: number;
    skin: string;
    rind: string;
    flesh: string;
    tall?: number;
    marks: Shape[];
    inside: (radius: number) => Shape[];
};
/** @param {Fruit} fruit @returns {Shape[]} */
declare const whole: ({ radius, tall, skin, marks }: Fruit) => Shape[];
/** One of the two halves: the one below the cut at 1, the one above it at -1. @param {Fruit} fruit @param {1 | -1} side @returns {Shape[]} */
declare const cut: ({ radius, tall, skin, rind, flesh, inside }: Fruit, side: 1 | -1) => Shape[];
