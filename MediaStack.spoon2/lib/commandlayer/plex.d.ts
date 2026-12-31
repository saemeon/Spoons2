declare const _exports: {
    plugin: typeof plugin;
    nameOf: typeof nameOf;
};
export = _exports;
/** What is playing, as a name. */
declare const nameOf: ({ title, series, season, episode, artist }: {
    artist: any;
    episode: any;
    season: any;
    series: any;
    title: any;
}) => string;
/**
 * @param {any} cl What the launcher gives a plugin
 * @param {(options: object) => any} create Makes the services
 */
declare function plugin(cl: any, create: (options: object) => any): {
    name: string;
    displayName: string;
    description: string;
    links: {
        Plex: string;
        token: string;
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
        "plex.enabled": boolean;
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
        run: () => Promise<any>;
    } | {
        id: string;
        title: string;
        category: string;
        icon: {
            symbol: string;
        };
        prefix: string;
        when: string;
        args: {
            title: {
                text: boolean;
                placeholder: string;
            };
        };
        run: ({ title }: {
            title: any;
        }) => Promise<any>;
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
            command?: undefined;
        } | {
            when?: undefined;
            get?: undefined;
            type: string;
            id: string;
            entries: () => any;
            key: ({ key }: {
                key: any;
            }) => any;
            label: typeof nameOf;
            value: ({ user, device, progress, isPaused }: {
                device: any;
                isPaused: any;
                progress: any;
                user: any;
            }) => string;
            icon: ({ isPaused }: {
                isPaused: any;
            }) => {
                symbol: string;
            };
            command: (session: any) => {
                command: string;
                args: {
                    page: {
                        kind: string;
                        id: any;
                        url: any;
                        label: any;
                    };
                };
            };
        })[];
    };
};
