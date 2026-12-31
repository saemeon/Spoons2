declare const _exports: {
    createQbittorrent: typeof createQbittorrent;
    FILTERS: string[];
};
export = _exports;
declare function createQbittorrent(options: any): {
    isOn: () => boolean;
    askKey(): Promise<boolean>;
    removeKey(): boolean;
    torrents(filter?: string): Promise<any>;
    pause: ({ id }: {
        id: any;
    }) => Promise<void>;
    resume: ({ id }: {
        id: any;
    }) => Promise<void>;
};
