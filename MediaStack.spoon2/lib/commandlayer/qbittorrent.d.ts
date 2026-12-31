declare const _exports: {
    plugin: typeof plugin;
    describe: typeof describe;
};
export = _exports;
/** A torrent as a line: how far it is, how fast, and how long it still takes. */
declare function describe({ progress, state, downloadSpeed, uploadSpeed, secondsLeft }: {
    downloadSpeed: any;
    progress: any;
    secondsLeft: any;
    state: any;
    uploadSpeed: any;
}): string;
/**
 * @param {any} cl What the launcher gives a plugin
 * @param {(options: object) => any} create Makes the services
 */
declare function plugin(cl: any, create: (options: object) => any): {
    name: string;
    displayName: string;
    description: string;
    links: {
        qBittorrent: string;
    };
    configuration: {
        address: {
            type: string;
            format: string;
            default: string;
            description: string;
        };
    };
    configurationDefaults: {
        "qbittorrent.enabled": boolean;
    };
    context: {
        [x: string]: () => boolean;
    };
    commands: ({
        id: string;
        title: string;
        category: string;
        icon: {
            symbol: string;
        };
        when: string;
        run: () => any;
        args?: undefined;
    } | {
        id: string;
        title: string;
        category: string;
        icon: {
            symbol: string;
        };
        when: string;
        args: {
            torrent: {
                options: () => Promise<any>;
                placeholder: string;
                empty: string;
            };
        };
        run: ({ torrent }: {
            torrent: any;
        }) => any;
    })[];
    panel: {
        title: string;
        prefix: string;
        placeholder: string;
        every: number;
        refresh: () => Promise<void>;
        description: string;
        items: ({
            type: string;
            id: string;
            label: string;
            icon: {
                symbol: string;
            };
            when: () => boolean;
            get: () => string;
            entries?: undefined;
            key?: undefined;
            value?: undefined;
            run?: undefined;
            format?: undefined;
            options?: undefined;
            set?: undefined;
        } | {
            type: string;
            id: string;
            entries: () => any[];
            key: ({ id }: {
                id: any;
            }) => any;
            label: ({ name }: {
                name: any;
            }) => any;
            value: typeof describe;
            icon: ({ isPaused, progress }: {
                isPaused: any;
                progress: any;
            }) => {
                symbol: string;
            };
            run: (torrent: any) => Promise<any>;
            when?: undefined;
            get?: undefined;
            format?: undefined;
            options?: undefined;
            set?: undefined;
        } | {
            entries?: undefined;
            key?: undefined;
            value?: undefined;
            run?: undefined;
            type: string;
            id: string;
            label: string;
            icon: {
                symbol: string;
            };
            when: () => boolean;
            get: () => string;
            format: (filter: any) => any;
            options: () => {
                label: string;
                value: string;
                key: string;
            }[];
            set: (filter: any) => Promise<void>;
        })[];
    };
};
