declare const _exports: {
    createClient: typeof createClient;
};
export = _exports;
declare function createClient(options?: {}): {
    plex: {
        isOn: () => boolean;
        askKey(): Promise<boolean>;
        removeKey(): boolean;
        find(text: any): Promise<any>;
        next(title: any): Promise<any>;
        page({ id }: {
            id: any;
        }): Promise<string>;
        playing(): Promise<any>;
    };
    qbittorrent: {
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
    radarr: {
        isOn: () => boolean;
        askKey(): Promise<boolean>;
        removeKey(): boolean;
        searchPage: (text: any) => string;
        search(text: any): Promise<any>;
        choices(): Promise<{
            qualities: any;
            folders: any;
            episodes: string[];
        }>;
        add({ id, title }: {
            id: any;
            title: any;
        }, { quality, folder, searchNow, episodes }: {
            episodes?: string | undefined;
            folder: any;
            quality: any;
            searchNow?: boolean | undefined;
        }): Promise<{
            title: any;
            page: string;
        }>;
        queue(): Promise<{
            title: string;
            detail: string;
            id: string;
            state: any;
            problem: any;
            secondsLeft: number | null;
            progress: number;
            page: string;
        }[]>;
        upcoming(days?: number): Promise<any>;
        missing(limit?: number): Promise<any>;
        status(): Promise<{
            version: any;
            problems: any;
        }>;
    };
    sonarr: {
        isOn: () => boolean;
        askKey(): Promise<boolean>;
        removeKey(): boolean;
        searchPage: (text: any) => string;
        search(text: any): Promise<any>;
        choices(): Promise<{
            qualities: any;
            folders: any;
            episodes: string[];
        }>;
        add({ id, title }: {
            id: any;
            title: any;
        }, { quality, folder, searchNow, episodes }: {
            episodes?: string | undefined;
            folder: any;
            quality: any;
            searchNow?: boolean | undefined;
        }): Promise<{
            title: any;
            page: string;
        }>;
        queue(): Promise<{
            title: string;
            detail: string;
            id: string;
            state: any;
            problem: any;
            secondsLeft: number | null;
            progress: number;
            page: string;
        }[]>;
        upcoming(days?: number): Promise<any>;
        missing(limit?: number): Promise<any>;
        status(): Promise<{
            version: any;
            problems: any;
        }>;
    };
};
