declare const _exports: {
    elephant: import("../sprites/sprite.js").Look & {
        states: Record<string, import("../actors/actor.js").Doing>;
        reach?: number;
    };
    calf: import("../sprites/sprite.js").Look & {
        states: Record<string, import("../actors/actor.js").Doing>;
        reach?: number;
    };
};
export = _exports;
