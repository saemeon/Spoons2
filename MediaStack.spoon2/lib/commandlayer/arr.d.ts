declare const _exports: {
    radarr: (cl: any, create: (options: object) => any) => any;
    sonarr: (cl: any, create: (options: object) => any) => any;
    imdbTitle: typeof imdbTitle;
    describeDownload: typeof describeDownload;
    describeRelease: typeof describeRelease;
};
export = _exports;
/**
 * The film or series of an IMDb page.
 * @param {any} item A tab or a link, whose label is the page's title
 * @returns {{ id: string, finds: string[] } | null} `finds` has both when the title does not say
 */
declare function imdbTitle(item: any): {
    id: string;
    finds: string[];
} | null;
declare const describeDownload: ({ detail, progress, state, secondsLeft, problem }: {
    detail: any;
    problem: any;
    progress: any;
    secondsLeft: any;
    state: any;
}) => string;
declare function describeRelease({ date, release, detail, state }: {
    date: any;
    detail: any;
    release: any;
    state: any;
}): string;
