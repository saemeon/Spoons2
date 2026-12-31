declare const _exports: {
    options: {
        title: string;
        logo: {
            symbol: string;
        };
        placeholder: string;
        rows: (text: any) => any[];
        hint: (text: any) => any;
        chips: (text: any) => {
            from: number;
            to: number;
        }[];
        footer: (row: any) => {
            text: string;
            buttons: {
                id: string;
                label: string;
                keys: string[];
            }[];
        };
        onPick: (row: any, modifiers: any) => void;
        onButton: (id: any, row: any) => void;
    };
    match: typeof match;
};
export = _exports;
/** Finds the letters of a text in a label, in their order. Null when one is missing. */
declare function match(text: any, label: any): any[] | null;
