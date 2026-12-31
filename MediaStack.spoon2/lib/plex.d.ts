declare const _exports: {
    createPlex: typeof createPlex;
    meant: typeof meant;
};
export = _exports;
/**
 * The titles that were meant: the ones with this very name, else with all these words, else with
 * no other words than these, as "House" for "Dr. House".
 * @param {string} text
 * @param {{ title: string }[]} titles
 */
declare function meant(text: string, titles: {
    title: string;
}[]): {
    title: string;
}[];
declare function createPlex(options: any): {
    isOn: () => boolean;
    askKey(): Promise<boolean>;
    removeKey(): boolean;
    find(text: any): Promise<any>;
    next(title: any): Promise<any>;
    page({ id }: {
        id: any;
    }): Promise<string>;
    playing(): Promise<any>;
};
