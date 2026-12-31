declare const _exports: {
    effects: Record<string, Effect>;
};
export = _exports;
export type Options = {
    text: string;
    type?: string;
    band?: boolean;
    style?: string;
    colors?: string;
    bpm: number;
};
export type Effect = (size: {
    w: number;
    h: number;
}, random: () => number, options: Options) => import("./scene.js").Cast;
