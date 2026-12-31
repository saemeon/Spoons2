declare const _exports: {
    createSpeaker: typeof createSpeaker;
};
export = _exports;
/**
 * @param {string} name
 * @param {object} world
 * @param {() => string | null} world.address Its address now, or null when it is not on the network
 * @param {(address: string, questions: string[]) => Promise<string[] | null>} world.ask null when it does not answer
 * @param {(change: Record<string, any> | null) => void} world.onState
 * @param {() => number} [world.now] In milliseconds
 */
declare function createSpeaker(name: string, { address, ask, onState, now }: {
    address: () => string | null;
    ask: (address: string, questions: string[]) => Promise<string[] | null>;
    onState: (change: Record<string, any> | null) => void;
    now?: () => number;
}): {
    playPause: () => Promise<boolean>;
    next: () => Promise<boolean>;
    previous: () => Promise<boolean>;
    playPreset: (number: any) => Promise<boolean>;
    setVolume: (volume: any) => Promise<boolean>;
    changeVolume: (by: any) => Promise<boolean>;
    setMuted: (muted: any) => Promise<boolean>;
    toggleMuted: () => Promise<boolean>;
    setInput: (input: any) => Promise<boolean>;
    setEqualiser: (equaliser: any) => Promise<boolean>;
    setRepeat: (repeat: any) => Promise<boolean>;
    setOutput: (output: any) => Promise<boolean>;
    setSleepTimer: (minutes: any) => Promise<boolean>;
    restart: () => Promise<boolean>;
    name: string;
    address: string | null;
    state: {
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
    } | null | undefined;
    read: (maxAge?: number) => Promise<{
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
    } | null>;
    /** Whether the speaker can do a command. True when nothing speaks against it. */
    supports(command: any, value: any): Promise<any>;
    inputs: () => Promise<any[]>;
    presets: () => Promise<{
        number: number;
        name: any;
        source: string;
    }[]>;
    equalisers: () => Promise<any[]>;
};
