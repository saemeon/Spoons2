declare const _exports: {
    commandLayer: typeof commandLayer;
};
export = _exports;
/**
 * @param {any} cl What the launcher gives a plugin
 * @param {any} spoon
 * @param {{ now: () => number, watch: (changed: () => void) => () => void }} inside
 * @returns {any} The plugin
 */
declare function commandLayer(cl: any, spoon: any, { now, watch }: {
    now: () => number;
    watch: (changed: () => void) => () => void;
}): any;
