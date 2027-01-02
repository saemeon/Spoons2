/**
 * ## Before you start
 *
 * - Set the address of each service that you have, such as `"plex.address": "http://localhost:32400"`. For the key of a service, run its command Set Token… or Set API Key…: it is kept in the macOS Keychain.
 *
 * ## How to use it
 *
 * | You type | What you get |
 * | --- | --- |
 * | `watch ` and a title | Its page in Plex, for a series that of the next episode |
 * | `plex ` | What is playing on your server |
 * | `qbittorrent ` | The downloads with their speed. Pick one to pause or resume it |
 * | `radarr `, `sonarr ` | What is downloading, what comes next and what is missing. Type a title to see whether you have it, or to add it |
 *
 * On an IMDb page, `cmd+.` finds the title in Radarr or Sonarr.
 */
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
