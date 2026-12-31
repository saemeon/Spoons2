declare const _exports: {
    panel: typeof panel;
    header: typeof header;
    divider: typeof divider;
    empty: typeof empty;
};
export = _exports;
declare function panel({ geometry, look }: {
    geometry: any;
    look: any;
}): any[];
/** The logo and the title. The logo is above the beginning of the field's text. */
declare function header(context: any): any[];
/** The line between the field and the list. */
declare function divider({ geometry: { field, list, message }, look }: {
    geometry: {
        field: any;
        list: any;
        message: any;
    };
    look: any;
}): ({
    type: string;
    action: string;
    frame: any;
    roundedRectRadii: number;
    fillGradient: string;
    fillGradientColors: any[];
} | {
    type: string;
    action: string;
    frame: any;
    roundedRectRadii: number;
    fillColor: any;
})[];
/** The message in place of an empty list. */
declare function empty({ geometry: { message }, state, look }: {
    geometry: {
        message: any;
    };
    look: any;
    state: any;
}): any[];
