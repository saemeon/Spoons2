declare const _exports: {
    panel: typeof panel;
    title: typeof title;
    lines: typeof lines;
};
export = _exports;
declare function panel({ places, look }: {
    look: any;
    places: any;
}): any[];
declare const title: ({ places, state, look }: {
    look: any;
    places: any;
    state: any;
}) => any[];
declare const lines: ({ places, look }: {
    look: any;
    places: any;
}) => any;
