declare const _exports: {
    effects: Record<string, Effect>;
};
export = _exports;
export type Options = {
    text: string;
    type?: string;
};
export type Effect = (size: {
    w: number;
    h: number;
}, random: () => number, options: Options) => import("./scene.js").Cast;
