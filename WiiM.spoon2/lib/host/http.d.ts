declare const _exports: {
    createHttp: typeof createHttp;
};
export = _exports;
declare function createHttp(): {
    ask: (address: string, questions: string[], seconds: number) => Promise<string[] | null>;
    stop: () => void;
};
