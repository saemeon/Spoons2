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
    windows?: () => import("./ledges.js").Frame[];
};
export type Effect = (size: {
    w: number;
    h: number;
}, random: () => number, options: Options) => import("./scene.js").Cast;
