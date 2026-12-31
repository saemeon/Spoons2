declare const _exports: {
    commandLayer: typeof commandLayer;
    describe: typeof describe;
};
export = _exports;
/** What a speaker does now, as one line. */
declare function describe({ state }: {
    state: any;
}): string;
/**
 * @param {any} cl What the launcher gives a plugin
 * @param {(options: object) => any} create Makes a client
 * @returns {any} The plugin
 */
declare function commandLayer(cl: any, create: (options: object) => any): any;
