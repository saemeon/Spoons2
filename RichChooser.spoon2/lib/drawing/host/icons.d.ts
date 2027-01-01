declare const _exports: {
    imageOf: typeof imageOf;
    enlarge: typeof enlarge;
};
export = _exports;
/**
 * A large copy of an image. A canvas draws an image at the resolution it has, and a symbol is small, so it
 * would be blurred. The copy is drawn anew in ordinary colours, also when the image is HDR.
 * @param {any} image
 */
declare function enlarge(image: any): any;
/**
 * The image of an icon, or null when there is none.
 * @param {any} icon An `HSImage`, `{ app: bundleID }`, `{ file: path }`, `{ path: imageFile }` or `{ symbol: name }`
 * @param {string} [color] The colour of a symbol. Without one it is black or white, as macOS is light or dark
 * @param {number} [size] How large it is drawn, in points. The icon of an app or a file is then sharp above 32 too
 */
declare function imageOf(icon: any, color?: string, size?: number): any;
