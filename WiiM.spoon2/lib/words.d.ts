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
            number: number;
        };
        all: {
            label: string;
            number: number;
        };
        one: {
            label: string;
            number: number;
        };
        shuffle: {
            label: string;
            number: number;
        };
        shuffleOnce: {
            label: string;
            number: number;
        };
    };
    OUTPUTS: {
        optical: {
            label: string;
            number: number;
        };
        lineOut: {
            label: string;
            number: number;
        };
        coaxial: {
            label: string;
            number: number;
        };
    };
    labels: typeof labels;
};
export = _exports;
/** Only the labels of a table, by word. */
declare const labels: (table: any) => {
    [k: string]: any;
};
