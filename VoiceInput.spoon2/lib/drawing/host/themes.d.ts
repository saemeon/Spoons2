declare const _exports: {
    extensions: typeof extensions;
    read: typeof read;
};
export = _exports;
/** The folders of all extensions. */
declare const extensions: () => string[];
/** The text of a file, or null when there is none. */
declare const read: (path: any) => string | null;
