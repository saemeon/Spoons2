declare const _exports: {
    panel: typeof panel;
    title: typeof title;
    lines: typeof lines;
};
export = _exports;
declare function panel({ places, look }: {
    look: any;
    places: any;
}): ({
    type: string;
    frame: any;
    roundedRectRadii: number;
    fillGradient: string;
    fillGradientColors: any[];
    action: string;
    strokeColor: any;
    strokeWidth: number;
    withShadow: boolean;
    shadow: {
        blurRadius: any;
        color: {
            red: number;
            green: number;
            blue: number;
            alpha: number;
        };
        offset: {
            x: number;
            y: number;
        };
    };
} | {
    type: string;
    frame: any;
    roundedRectRadii: number;
    fillColor: any;
    action: string;
    strokeColor: any;
    strokeWidth: number;
    withShadow: boolean;
    shadow: {
        blurRadius: any;
        color: {
            red: number;
            green: number;
            blue: number;
            alpha: number;
        };
        offset: {
            x: number;
            y: number;
        };
    };
})[];
declare const title: ({ places, state, look }: {
    look: any;
    places: any;
    state: any;
}) => {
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
declare const lines: ({ places, look }: {
    look: any;
    places: any;
}) => any;
