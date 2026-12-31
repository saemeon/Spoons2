declare const _exports: {
    commands: {
        playPause: () => string;
        next: () => string;
        previous: () => string;
        volume: (volume: any) => string;
        muted: (muted: any) => string;
        input: (input: any) => string;
        preset: (number: any) => string;
        equaliser: (name: any) => string;
        repeat: (word: any) => string;
        output: (word: any) => string;
        sleepMinutes: (minutes: any) => string;
        restart: () => string;
    };
    volumeWithin: typeof volumeWithin;
};
export = _exports;
/** The nearest volume that a speaker can have. */
declare const volumeWithin: (volume: any) => number;
