declare const _exports: {
    lineOf: typeof lineOf;
    layers: {
        fieldBox: typeof fieldBox;
        fieldSlots: typeof fieldSlots;
        placeholder: typeof placeholder;
        hint: typeof hint;
        chips: typeof chips;
    };
};
export = _exports;
/** The slots beside the field with their places, and the room for its text. */
declare function lineOf(context: any): {
    found: {
        piece: any;
        frame: any;
    }[];
    text: {
        x: any;
        y: any;
        w: any;
        h: any;
    };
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
