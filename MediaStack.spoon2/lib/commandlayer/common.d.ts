declare const _exports: {
    common: typeof common;
    sizeOf: typeof sizeOf;
    timeLeft: typeof timeLeft;
    percent: typeof percent;
    dayOf: typeof dayOf;
    line: typeof line;
};
export = _exports;
declare function sizeOf(bytes: any): string;
declare function timeLeft(seconds: any): string;
/** Not 100 % while something is missing. */
declare const percent: (progress: any) => string;
/** "Today", "Friday" or "14 Jan", with the year when it is another one. */
declare function dayOf(date: any, now?: Date): any;
declare const line: (...parts: any[]) => string;
/**
 * What a plugin has because it is about a service with an address and a key.
 * @param {any} cl What the launcher gives a plugin
 * @param {{ name: string, displayName: string, port: number, keyTitle: string, keyCommand: string }} about
 * @param {() => { isOn: () => boolean, askKey: () => Promise<boolean> }} service
 */
declare function common(cl: any, { name, displayName, port, keyTitle, keyCommand }: {
    name: string;
    displayName: string;
    port: number;
    keyTitle: string;
    keyCommand: string;
}, service: () => {
    isOn: () => boolean;
    askKey: () => Promise<boolean>;
}): {
    address: () => any;
    textOf: ({ code, message }: {
        code: any;
        message: any;
    }) => any;
    attempt: (work: any) => Promise<any>;
    page: (url: any) => {
        command: string;
        args: {
            page: {
                kind: string;
                id: any;
                url: any;
                label: any;
            };
        };
    };
    open: (url: any) => any;
    configuration: {
        address: {
            type: string;
            format: string;
            default: string;
            description: string;
        };
    };
    keyCommand: {
        id: string;
        title: string;
        category: string;
        icon: {
            symbol: string;
        };
        when: string;
        run: () => Promise<any>;
    };
    context: {
        [x: string]: () => boolean;
    };
};
