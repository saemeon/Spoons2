declare const _exports: {
    find: typeof find;
};
export = _exports;
/**
 * Looks for devices until `stop()`. macOS asks the person once whether it may.
 * @param {string} type Such as "_http._tcp."
 * @param {() => void} changed Runs when a device came, went or has another address
 */
declare function find(type: string, changed: () => void): {
    /** The devices whose address is known. */
    list: () => {
        name: string;
        address: string;
    }[];
    /** Searches again after an error, and asks again for the addresses that did not come. */
    retry(): void;
    stop(): void;
};
