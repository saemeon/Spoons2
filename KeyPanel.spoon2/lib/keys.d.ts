declare const _exports: {
    LETTERS: string;
    OTHERS: string[];
    assign: typeof assign;
};
export = _exports;
/**
 * Gives each row its key: the one it asks for, else a free letter of its label, else the next
 * free one.
 * @param {{ label: string, key?: string, enabled?: boolean }[]} rows
 * @param {(part: string, error: unknown) => void} [report] Gets a key that cannot be used
 * @returns {(string | undefined)[]} One for each row. None for a row that cannot be picked, and
 *   none when all keys are used
 */
declare function assign(rows: {
    label: string;
    key?: string;
    enabled?: boolean;
}[], report?: (part: string, error: unknown) => void): (string | undefined)[];
