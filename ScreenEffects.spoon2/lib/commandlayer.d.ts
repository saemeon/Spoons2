declare const _exports: {
    commandLayer: typeof commandLayer;
};
export = _exports;
/**
 * @param {any} cl What the launcher gives a plugin
 * @param {any} spoon
 * @param {(ask: () => void) => () => void} connect Gets what asks for the text, and gives what takes that back
 * @returns {any} The plugin
 */
declare function commandLayer(cl: any, spoon: any, connect: (ask: () => void) => () => void): any;
