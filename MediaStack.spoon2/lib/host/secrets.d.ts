declare const _exports: {
    createSecrets: typeof createSecrets;
};
export = _exports;
/**
 * The keys of one service, one for each address, so that another address never gets it.
 * @param {string} service Such as "MediaStack Plex"
 */
declare const createSecrets: (service: string) => {
    /** @returns {Promise<string>} "" when there is none */
    get(address: any): Promise<string>;
    /**
     * Asks the person for the key and keeps it.
     * @returns {Promise<boolean>} Whether a key was saved
     */
    ask(address: any, question: any): Promise<boolean>;
    /** @returns {boolean} Whether there was one */
    remove: (address: any) => boolean;
};
