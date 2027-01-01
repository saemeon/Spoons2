declare const _exports: {
    ask: typeof ask;
};
export = _exports;
/**
 * Asks it once.
 * @param {{ instructions: string, prompt: string }} question
 * @returns {{ answer: Promise<string>, stop: () => void }} The answer rejects with the reason when there is none, also after `stop`
 */
declare function ask({ instructions, prompt }: {
    instructions: string;
    prompt: string;
}): {
    answer: Promise<string>;
    stop: () => void;
};
