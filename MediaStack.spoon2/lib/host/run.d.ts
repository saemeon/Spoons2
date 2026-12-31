declare const _exports: {
    run: typeof run;
};
export = _exports;
/**
 * @param {string} path
 * @param {string[]} args Other programs can see them, so no key goes here
 * @param {string} [input] Goes to the program's input, which no other program can see
 * @returns {Promise<{ code: number, output: string }>}
 */
declare function run(path: string, args: string[], input?: string): Promise<{
    code: number;
    output: string;
}>;
