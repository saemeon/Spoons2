declare const _exports: {
    clean: typeof clean;
};
export = _exports;
/**
 * The rows that can be shown.
 * @param {any} rows What was given
 * @param {(part: string, error: unknown) => void} report
 * @returns {any[]}
 */
declare function clean(rows: any, report: (part: string, error: unknown) => void): any[];
