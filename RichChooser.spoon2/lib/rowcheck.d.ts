declare const _exports: {
    checkRow: typeof checkRow;
    checkSlots: typeof checkSlots;
};
export = _exports;
/**
 * Checks the slots of a part of the panel.
 * @param {any} slots
 * @param {any} look A look with all that it extends
 * @param {"row" | "header" | "footer" | "field"} name
 */
declare function checkSlots(slots: any, look: any, name: "row" | "header" | "footer" | "field"): void;
/** @param {any} look A look with all that it extends */
declare function checkRow(look: any): void;
