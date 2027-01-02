declare const _exports: {
    BUTTON: {
        id: symbol;
        label: string;
        keys: string[];
    };
    withButton: typeof withButton;
    createMenu: typeof createMenu;
};
export = _exports;
/** A footer with the button at its right end, when there are actions. `own` has another label or keys. */
declare function withButton(footer: any, actions: any, own: any): any;
/**
 * @param {any} look That of the chooser, which has the menu's look in `menu`
 * @param {any[]} actions
 * @param {any} row The row they are for
 */
declare function createMenu(look: any, actions: any[], row: any): {
    look: any;
    model: {
        state: {
            text: string;
            title: string;
            logo: any;
            placeholder: string;
            fieldButtons: any[];
            rowKeys: boolean;
            empty: string;
            rows: any[];
            selected: number;
            scroll: number;
            origin: {
                x: number;
                y: number;
            } | null;
            hovered: number;
            hoveredButton: any;
            composing: boolean;
            hint: string;
            chips: any[];
            footer: any;
        };
        readonly row: any;
        readonly places: {
            header: {
                x: any;
                y: any;
                w: any;
                h: any;
            } | null;
            field: {
                x: any;
                y: any;
                w: any;
                h: any;
            };
            message: {
                x: any;
                y: any;
                w: any;
                h: any;
            } | null;
            list: {
                x: any;
                y: any;
                w: any;
                h: any;
            };
            footer: {
                x: any;
                y: any;
                w: any;
                h: any;
            } | null;
            scroll: number;
            panel: {
                x: any;
                y: any;
                w: any;
                h: number;
            };
            contentHeight: number;
            rows: {
                index: number;
                row: any;
                frame: {
                    y: number;
                    h: any;
                    x: any;
                    w: any;
                };
                starts: boolean;
                selected: boolean;
                hovered: boolean;
            }[];
            headings: {
                text: string;
                frame: {
                    y: number;
                    h: any;
                    x: any;
                    w: any;
                };
            }[];
        };
        setText(value: any): void;
        setRows(rows: any[], keep?: boolean): void;
        clamp: (index: any) => number;
        step: (arrow: any, wrap?: boolean) => number;
        page(direction: any): number;
        highlight(index: any): boolean;
        scrollBy(points: any): boolean;
        hover({ row, button }: {
            row?: number;
            button?: any;
        }): boolean;
        dress({ completion, chips, footer }: {
            chips: any;
            completion: any;
            footer: any;
        }): void;
    };
    actions: any[];
    row: any;
    /** Puts it into the panel. Returns the rectangles of the menu. */
    placeIn(places: any): {
        header: {
            x: any;
            y: any;
            w: any;
            h: any;
        } | null;
        field: {
            x: any;
            y: any;
            w: any;
            h: any;
        };
        message: {
            x: any;
            y: any;
            w: any;
            h: any;
        } | null;
        list: {
            x: any;
            y: any;
            w: any;
            h: any;
        };
        footer: {
            x: any;
            y: any;
            w: any;
            h: any;
        } | null;
        scroll: number;
        panel: {
            x: any;
            y: any;
            w: any;
            h: number;
        };
        contentHeight: number;
        rows: {
            index: number;
            row: any;
            frame: {
                y: number;
                h: any;
                x: any;
                w: any;
            };
            starts: boolean;
            selected: boolean;
            hovered: boolean;
        }[];
        headings: {
            text: string;
            frame: {
                y: number;
                h: any;
                x: any;
                w: any;
            };
        }[];
    };
    /** Goes on with a new row when it is the same one. Returns whether it is. */
    follow(next: any): boolean;
};
