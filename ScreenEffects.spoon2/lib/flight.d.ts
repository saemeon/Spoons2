declare const _exports: {
    flown: typeof flown;
    sunk: typeof sunk;
};
export = _exports;
/** The share of its way that it has flown after some seconds. */
declare const flown: (seconds: any) => number;
/** For how many seconds of falling at full speed it has sunk: at first it falls slowly. */
declare const sunk: (seconds: any) => number;
