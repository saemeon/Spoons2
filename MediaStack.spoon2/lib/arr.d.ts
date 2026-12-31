declare const _exports: {
    arr: typeof arr;
    secondsOf: typeof secondsOf;
};
export = _exports;
/** Seconds from "1.02:03:04" or "02:03:04", or null. */
declare function secondsOf(time: any): number | null;
/**
 * @param {object} app
 * @param {string} app.name "Radarr" or "Sonarr"
 * @param {string} app.lookup The path of the search
 * @param {string} app.include What the lists have to add to an entry, as part of a URL
 * @param {string} app.newest The order that has the newest missing ones first
 * @param {number} app.days How far ahead `upcoming` looks
 * @param {boolean} [app.hidesSome] Whether its missing ones have some that are not out yet
 * @param {(entry: any) => any} app.found A title of the search
 * @param {(entry: any) => string} app.path Its page in the app
 * @param {(entry: any) => string} app.term What the app's search finds exactly this title with
 * @param {(entries: any[]) => { title: string, detail: string, path: string }} app.download The rows of one download
 * @param {(entry: any, from: number, to: number) => any} app.release One that comes or is missing
 */
declare const arr: (app: {
    name: string;
    lookup: string;
    include: string;
    newest: string;
    days: number;
    hidesSome?: boolean;
    found: (entry: any) => any;
    path: (entry: any) => string;
    term: (entry: any) => string;
    download: (entries: any[]) => {
        title: string;
        detail: string;
        path: string;
    };
    release: (entry: any, from: number, to: number) => any;
}) => (options: any) => {
    isOn: () => boolean;
    askKey(): Promise<boolean>;
    removeKey(): boolean;
    searchPage: (text: any) => string;
    search(text: any): Promise<any>;
    queue(): Promise<{
        title: string;
        detail: string;
        id: string;
        state: any;
        problem: any;
        secondsLeft: number | null;
        progress: number;
        page: string;
    }[]>;
    upcoming(days?: number): Promise<any>;
    missing(limit?: number): Promise<any>;
    status(): Promise<{
        version: any;
        problems: any;
    }>;
};
