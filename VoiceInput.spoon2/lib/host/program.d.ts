declare const _exports: {
    isBuilt: typeof isBuilt;
    build: typeof build;
    run: typeof run;
};
export = _exports;
declare const isBuilt: () => boolean;
/** Builds it. Rejects with what went wrong. */
declare function build(): Promise<void>;
/**
 * Runs it.
 * @param {string[]} languages
 * @param {{ onOutput: (piece: string) => void, onEnd: (reason?: string) => void }} calls
 * @returns {{ finish: () => void, stop: () => void }} `finish` lets it tell the text, `stop` does not
 */
declare function run(languages: string[], { onOutput, onEnd }: {
    onOutput: (piece: string) => void;
    onEnd: (reason?: string) => void;
}): {
    finish: () => void;
    stop: () => void;
};
