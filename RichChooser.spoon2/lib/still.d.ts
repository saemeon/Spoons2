declare const _exports: {
    still: typeof still;
};
export = _exports;
/**
 * @param {Record<string, any>} given The options of `create()`, `text` for what is in the search field, and `selected`, the index of the highlighted row. `over` has those of the panel below this one, put over the others
 * @param {object} tools
 * @param {string} tools.appearance The one without an `appearance` in the options
 * @param {any} tools.files Reads the themes of VS Code
 * @param {{ guard: (part: string, run: () => any, fallback?: any) => any, report: (part: string, error: unknown) => void }} tools.guards
 * @param {(text: string, font: any) => number} tools.width Measures a text on one line
 * @param {(icon: any, color: string) => any} tools.image Makes the image of an icon
 * @param {boolean} tools.shadow Whether there is room for the shadow
 * @returns {{ elements: any[], look: any, field: any, size: { w: number, h: number }, geometry: any }}
 */
declare function still({ over, ...given }: Record<string, any>, tools: {
    appearance: string;
    files: any;
    guards: {
        guard: (part: string, run: () => any, fallback?: any) => any;
        report: (part: string, error: unknown) => void;
    };
    width: (text: string, font: any) => number;
    image: (icon: any, color: string) => any;
    shadow: boolean;
}): {
    elements: any[];
    look: any;
    field: any;
    size: {
        w: number;
        h: number;
    };
    geometry: any;
};
