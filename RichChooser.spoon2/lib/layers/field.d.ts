declare const _exports: {
    fieldBox: typeof fieldBox;
    placeholder: typeof placeholder;
    hint: typeof hint;
    chips: typeof chips;
};
export = _exports;
/** The frame around the field. */
declare function fieldBox({ geometry: { field }, look }: {
    geometry: {
        field: any;
    };
    look: any;
}): ({
    type: string;
    frame: any;
    roundedRectRadii: number;
    fillGradient: string;
    fillGradientColors: any[];
    action: string;
    strokeColor: any;
    strokeWidth: number;
} | {
    type: string;
    frame: any;
    roundedRectRadii: number;
    fillColor: any;
    action: string;
    strokeColor: any;
    strokeWidth: number;
})[];
declare function placeholder(context: any): {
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
/** The rest of a completion, right behind the text. */
declare function hint(context: any): {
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
/** A tint behind parts of the text. */
declare function chips(context: any): any;
