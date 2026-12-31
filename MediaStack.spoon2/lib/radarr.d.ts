declare const _exports: {
    createRadarr: (options: any) => {
        isOn: () => boolean;
        askKey(): Promise<boolean>;
        removeKey(): boolean;
        searchPage: (text: any) => string;
        search(text: any): Promise<any>;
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
export = _exports;
