declare const _exports: {
    panel: typeof panel;
    title: typeof title;
    logo: typeof logo;
    divider: typeof divider;
    empty: typeof empty;
};
export = _exports;
declare function panel({ geometry, look }: {
    geometry: any;
    look: any;
}): ({
    type: string;
    frame: any;
    roundedRectRadii: number;
    fillGradient: string;
    fillGradientColors: any[];
    action: string;
    strokeColor: any;
    strokeWidth: any;
    withShadow: boolean;
    shadow: {
        blurRadius: any;
        color: any;
        offset: {
            x: number;
            y: any;
        };
    };
} | {
    type: string;
    frame: any;
    roundedRectRadii: number;
    fillColor: any;
    action: string;
    strokeColor: any;
    strokeWidth: any;
    withShadow: boolean;
    shadow: {
        blurRadius: any;
        color: any;
        offset: {
            x: number;
            y: any;
        };
    };
})[];
declare function title({ geometry: { header }, state, look }: {
    geometry: {
        header: any;
    };
    look: any;
    state: any;
}): {
    type: string;
    text: string;
    textSize: any;
    textColor: any;
    textAlignment: string;
    textLineBreak: string;
    frame: {
        x: any;
        y: any;
        w: any;
        h: any;
    };
}[];
/** The logo in the header, above the beginning of the field's text. */
declare function logo({ geometry: { header }, state, look, image }: {
    geometry: {
        header: any;
    };
    image: any;
    look: any;
    state: any;
}): {
    type: string;
    image: any;
    frame: {
        x: any;
        y: any;
        w: any;
        h: any;
    };
}[];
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
}): {
    type: string;
    text: string;
    textSize: any;
    textColor: any;
    textAlignment: string;
    textLineBreak: string;
    frame: {
        x: any;
        y: any;
        w: any;
        h: any;
    };
}[];
