declare const _exports: {
    createService: typeof createService;
    problem: typeof problem;
};
export = _exports;
/**
 * An error with a message for a person and a `code` for the caller.
 * @param {"off" | "silent" | "noKey" | "refused" | "failed" | "other"} code
 * @param {string} message
 */
declare const problem: (code: "off" | "silent" | "noKey" | "refused" | "failed" | "other", message: string) => Error & {
    code: "failed" | "noKey" | "off" | "other" | "refused" | "silent";
};
/**
 * @param {object} about
 * @param {string} about.name Such as "Plex"
 * @param {string} about.keyName What the service calls its key, such as "token"
 * @param {(key: string) => Record<string, string>} about.headers Those that carry the key
 * @param {{ address: string | (() => string), timeout: number }} options
 */
declare function createService({ name, keyName, headers }: {
    name: string;
    keyName: string;
    headers: (key: string) => Record<string, string>;
}, { address: given, timeout }: {
    address: string | (() => string);
    timeout: number;
}): {
    where: () => string;
    /**
     * Asks the service.
     * @param {string} path Begins with a slash
     * @param {{ form?: Record<string, string>, json?: object, seconds?: number }} [more] `form` or `json` is
     *   sent as a POST, `seconds` is for one that takes longer than others
     * @returns {Promise<string>} The text of the answer
     */
    request(path: string, { form, json, seconds }?: {
        form?: Record<string, string>;
        json?: object;
        seconds?: number;
    }): Promise<string>;
    /**
     * The same for an answer in JSON.
     * @param {string} path
     * @param {(content: any) => any} pick Gives the part that is wanted, or undefined when this is not the service
     * @param {{ form?: Record<string, string>, json?: object, seconds?: number }} [more] As for `request`
     */
    read(path: string, pick: (content: any) => any, more?: {
        form?: Record<string, string>;
        json?: object;
        seconds?: number;
    }): Promise<any>;
    /** What every service gives its caller. */
    shared: {
        isOn: () => boolean;
        askKey(): Promise<boolean>;
        removeKey(): boolean;
    };
};
