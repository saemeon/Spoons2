declare const _exports: {
    textFrame: typeof textFrame;
    layers: {
        fieldBox: typeof fieldBox;
        fieldSlots: typeof fieldSlots;
        placeholder: typeof placeholder;
        hint: typeof hint;
        chips: typeof chips;
    };
};
export = _exports;
/** Where the text of the field is. */
declare const textFrame: (context: any) => {
    x: any;
    y: any;
    w: any;
    h: any;
};
/** What is beside the text: a logo, buttons. */
declare function fieldSlots(context: any): any;
/** The frame around the field. */
declare function fieldBox({ geometry: { field }, look }: {
    geometry: {
        field: any;
    };
    look: any;
}): any[];
declare function placeholder(context: any): any[];
/** The rest of a completion, right behind the text. */
declare function hint(context: any): any[];
/** A tint behind parts of the text. */
declare function chips(context: any): any;
