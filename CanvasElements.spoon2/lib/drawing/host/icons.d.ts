declare const _exports: {
    imageOf: typeof imageOf;
};
export = _exports;
/**
 * The image of an icon, or null when there is none.
 * @param {any} icon An `HSImage`, `{ app: bundleID }`, `{ file: path }`, `{ path: imageFile }` or `{ symbol: name }`
 */
declare function imageOf(icon: any): any;
