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
}): any[];
declare function placeholder(context: any): any[];
/** The rest of a completion, right behind the text. */
declare function hint(context: any): any[];
/** A tint behind parts of the text. */
declare function chips(context: any): any;
