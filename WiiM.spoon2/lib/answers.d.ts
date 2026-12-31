declare const _exports: {
    STATE_QUESTIONS: string[];
    stateOf: typeof stateOf;
    refused: typeof refused;
    inputsOf: typeof inputsOf;
    equalisersOf: typeof equalisersOf;
    presetsOf: typeof presetsOf;
};
export = _exports;
/**
 * A speaker's state from its answers to STATE_QUESTIONS, or null when it did not tell its volume.
 * @param {string[]} answers
 */
declare function stateOf(answers: string[]): {
    volume: number;
    muted: boolean;
    playing: boolean;
    title: string;
    artist: string;
    source: any;
    input: any;
    repeat: string;
    equaliser: any;
    output: string;
    sleepMinutes: number;
} | null;
/** Whether the answer to a command says that the speaker did not take it. */
declare function refused(answer: any): boolean;
/** The inputs a speaker has. One that does not tell may have any of them. */
declare function inputsOf(answer: any): any[];
/** The names of the equaliser's settings. */
declare function equalisersOf(answer: any): any[];
/** The presets: `{ number, name, source }`. */
declare function presetsOf(answer: any): {
    number: number;
    name: any;
    source: string;
}[];
