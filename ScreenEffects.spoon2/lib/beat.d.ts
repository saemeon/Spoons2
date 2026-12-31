declare const _exports: {
    beatOf: typeof beatOf;
    untilBeat: typeof untilBeat;
    tapping: typeof tapping;
    COME: number;
    DANCE: number;
};
export = _exports;
/**
 * How many seconds a beat takes.
 * @param {number} bpm Beats per minute
 */
declare function beatOf(bpm: number): number;
/** Some seconds made longer, so that they end on a beat. */
declare const untilBeat: (seconds: any, beat: any) => number;
/**
 * Finds the tempo from taps on a key. The function it gives takes the seconds of a tap, and returns the
 * beats per minute at the eighth one, and null before. It gives whole numbers, as most songs have one.
 */
declare function tapping(): (now: any) => number | null;
