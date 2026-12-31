declare const _exports: {
    request: typeof request;
    config: typeof config;
};
export = _exports;
/** The options as text for curl's `--config`. */
declare const config: (options: any) => any;
/**
 * @param {string} url
 * @param {{ headers?: Record<string, string>, form?: Record<string, string>, seconds: number }} more
 *   With `form` it is sent as a POST
 * @returns {Promise<{ status: number, body: string } | null>} null without an answer
 */
declare function request(url: string, { headers, form, seconds }: {
    headers?: Record<string, string>;
    form?: Record<string, string>;
    seconds: number;
}): Promise<{
    status: number;
    body: string;
} | null>;
