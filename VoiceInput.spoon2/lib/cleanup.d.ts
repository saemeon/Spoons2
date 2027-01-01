declare const _exports: {
    cleanUp: typeof cleanUp;
    withoutFillers: typeof withoutFillers;
    questionFor: typeof questionFor;
    readAnswer: typeof readAnswer;
    isFaithful: typeof isFaithful;
    MOST_CHARACTERS: number;
};
export = _exports;
/**
 * Takes out the filler words, with the commas around them.
 * @param {string} text
 * @param {string} language Such as `de_CH`
 */
declare function withoutFillers(text: string, language: string): string;
/**
 * What the model is told, and the text between tags that it does not have itself.
 * @param {string} text
 * @param {string} language
 * @param {() => number} [random]
 */
declare function questionFor(text: string, language: string, random?: () => number): {
    instructions: string;
    prompt: string;
    tag: string;
};
/**
 * The text in an answer.
 * @param {string} answer
 * @param {string} tag
 * @param {string} language
 */
declare function readAnswer(answer: string, tag: string, language: string): string;
/**
 * Whether an answer is the text cleaned up, and not a reply, a translation or a part of it.
 * @param {string} answer
 * @param {string} text
 */
declare function isFaithful(answer: string, text: string): boolean;
/**
 * Cleans up a text.
 * @param {string} text
 * @param {string} language
 * @param {(question: { instructions: string, prompt: string }) => Promise<string>} ask Asks the model. Rejects with the reason when it has no answer
 * @returns {Promise<{ text: string, problem?: string }>} `problem` says why only the filler words are out
 */
declare function cleanUp(text: string, language: string, ask: (question: {
    instructions: string;
    prompt: string;
}) => Promise<string>): Promise<{
    text: string;
    problem?: string;
}>;
