declare const _exports: {
    optionsFor: typeof optionsFor;
};
export = _exports;
/**
 * The demo's options. They need the panel that is made from them, to show other rows in it.
 * @param {() => any} panel
 */
declare function optionsFor(panel: () => any): {
    title: string;
    rows: ({
        label: string;
        key: string;
        icon: {
            symbol: string;
            app?: undefined;
        };
        description: string;
        leads: boolean;
        enabled?: undefined;
    } | {
        key?: undefined;
        leads?: undefined;
        label: string;
        icon: {
            app: string;
            symbol?: undefined;
        };
        description: string;
        enabled?: undefined;
    } | {
        key?: undefined;
        leads?: undefined;
        label: string;
        icon: {
            app: string;
            symbol?: undefined;
        };
        description?: undefined;
        enabled?: undefined;
    } | {
        key?: undefined;
        leads?: undefined;
        label: string;
        icon: {
            app: string;
            symbol?: undefined;
        };
        description: string;
        enabled: boolean;
    } | {
        key?: undefined;
        leads?: undefined;
        description?: undefined;
        enabled?: undefined;
        label: string;
        icon: {
            app?: undefined;
            symbol: string;
        };
    })[];
    onPick(row: any): any;
    onBack: () => any;
};
