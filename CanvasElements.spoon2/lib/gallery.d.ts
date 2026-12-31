declare const _exports: {
    gallery: typeof gallery;
};
export = _exports;
/**
 * @param {"light" | "dark"} appearance
 * @param {{ width: (text: string, font: object) => number, image: any }} from How to measure a text, and an image to show
 * @returns {import("./drawing/objects.js").Thing}
 */
declare function gallery(appearance: "light" | "dark", { width, image }: {
    width: (text: string, font: object) => number;
    image: any;
}): import("./drawing/objects.js").Thing;
