declare const _exports: {
    propOf: typeof propOf;
    PROPS: Record<string, {
        size?: number;
        hold?: [number, number];
    }>;
};
export = _exports;
export type PropKind = {
    emoji: string;
    size: number;
    hold: [number, number];
};
/**
 * @param {string} emoji
 * @returns {PropKind}
 */
declare function propOf(emoji: string): PropKind;
