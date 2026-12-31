declare const _exports: {
    INPUTS: {
        wifi: string;
        bluetooth: string;
        "line-in": string;
        optical: string;
        HDMI: string;
        udisk: string;
    };
    REPEATS: {
        off: {
            label: string;
            state: number;
            command: number;
        };
        all: {
            label: string;
            state: number;
            command: number;
        };
        one: {
            label: string;
            state: number;
            command: number;
        };
        shuffle: {
            label: string;
            state: number;
            command: number;
        };
        shuffleOnce: {
            label: string;
            state: number;
            command: undefined;
        };
    };
    OUTPUTS: {
        optical: {
            label: string;
            state: number;
            command: number;
        };
        lineOut: {
            label: string;
            state: number;
            command: number;
        };
        coaxial: {
            label: string;
            state: number;
            command: number;
        };
    };
    labels: typeof labels;
};
export = _exports;
/** Only the labels of a table, by word. */
declare const labels: (table: any) => {
    [k: string]: any;
};
