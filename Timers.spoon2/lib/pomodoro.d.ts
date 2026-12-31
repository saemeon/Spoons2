declare const _exports: {
    PHASES: {
        work: string;
        shortBreak: string;
        longBreak: string;
    };
    FIRST: {
        phase: string;
        round: number;
    };
    following: typeof following;
};
export = _exports;
/**
 * What follows a phase. A round is one work phase with the break after it.
 * @param {{ phase: string, round: number }} current
 * @param {number} rounds How many rounds there are up to the long break
 * @returns {{ phase: string, round: number }}
 */
declare function following({ phase, round }: {
    phase: string;
    round: number;
}, rounds: number): {
    phase: string;
    round: number;
};
