declare const _exports: {
    createClient: typeof createClient;
    stopAll: typeof stopAll;
};
export = _exports;
declare function createClient(options?: {}): {
    speakers: () => {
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
        supports(command: any, value: any): Promise<any>;
        inputs: () => Promise<any[]>;
        presets: () => Promise<{
            number: number;
            name: any;
            source: string;
        }[]>;
        equalisers: () => Promise<any[]>;
    }[];
    speaker: (name: any) => {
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
        supports(command: any, value: any): Promise<any>;
        inputs: () => Promise<any[]>;
        presets: () => Promise<{
            number: number;
            name: any;
            source: string;
        }[]>;
        equalisers: () => Promise<any[]>;
    } | null;
    /** Resolves with the speakers as soon as there is one, or after some seconds. */
    waitForSpeakers(seconds?: number): Promise<{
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
        supports(command: any, value: any): Promise<any>;
        inputs: () => Promise<any[]>;
        presets: () => Promise<{
            number: number;
            name: any;
            source: string;
        }[]>;
        equalisers: () => Promise<any[]>;
    }[]>;
    /** Reads the state of every speaker, and looks again for those without an address. */
    refresh(): Promise<void>;
    /** Ends the search and everything that waits. The client cannot be used again. */
    stop(): void;
};
declare function stopAll(): void;
