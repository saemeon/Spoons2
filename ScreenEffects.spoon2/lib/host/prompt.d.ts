declare const _exports: {
    ask: typeof ask;
};
export = _exports;
/**
 * Asks for a text; `answer` is called only when one is given.
 * @param {string} question
 * @param {string} text What stands in the field
 * @param {(text: string) => void} answer
 */
declare function ask(question: string, text: string, answer: (text: string) => void): void;
