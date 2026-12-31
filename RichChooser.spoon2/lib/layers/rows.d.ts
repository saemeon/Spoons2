declare const _exports: {
    rows: ((context: any) => any) & {
        area: string;
    };
    STATES: {
        selected: ({ selected }: {
            selected: any;
        }) => any;
        hovered: ({ hovered, selected }: {
            hovered: any;
            selected: any;
        }) => any;
        starts: ({ starts }: {
            starts: any;
        }) => any;
        divides: ({ starts, index }: {
            index: any;
            starts: any;
        }) => any;
    };
};
export = _exports;
