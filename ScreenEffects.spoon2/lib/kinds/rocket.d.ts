declare const _exports: {
    rocket: import("../sprites/sprite.js").Look & {
        states: Record<string, import("../actors/actor.js").Doing>;
        reach?: number;
    };
    TIMES: {
        rise: number;
        wait: number;
        shake: number;
    };
    HEIGHT: number;
};
export = _exports;
