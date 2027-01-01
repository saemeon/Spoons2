declare const _exports: {
    createReader: typeof createReader;
};
export = _exports;
/** Makes a reader. It takes a piece of output and gives the messages that are complete. */
declare function createReader(): (piece: any) => ({
    kind: "listening";
} | {
    kind: "live";
    text: string;
} | {
    kind: "result";
    text: string;
    guesses: string[];
    language: string;
} | {
    kind: "error";
    message: string;
})[];
