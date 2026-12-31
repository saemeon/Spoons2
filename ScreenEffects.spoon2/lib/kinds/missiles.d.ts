declare const _exports: {
    MISSILES: Record<"stone" | "tomato", MissileKind>;
};
export = _exports;
export type Corner = import("../sprites/outline.js").Corner;
export type MissileKind = {
    emoji: string;
    shatters: boolean;
    burst: import("../sprites/sprite.js").Look;
};
