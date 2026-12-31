declare const _exports: {
    effects: Record<string, Effect>;
};
export = _exports;
export type Effect = (size: {
    w: number;
    h: number;
}, random: () => number, text: string) => import("./player.js").Act | null;
