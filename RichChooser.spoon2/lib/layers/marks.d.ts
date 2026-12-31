declare const _exports: {
    kindOf: typeof kindOf;
    sizeOf: typeof sizeOf;
    colorOf: typeof colorOf;
    heightOf: typeof heightOf;
    kinds: {
        text: {
            width: (mark: any, { row }: {
                row: any;
            }, context: any) => number;
            draw: typeof drawText;
        };
        image: {
            width: (mark: any, _place: any, { look }: {
                look: any;
            }) => any;
            draw(mark: any, { row }: {
                row: any;
            }, frame: any, { look, image }: {
                image: any;
                look: any;
            }): {
                type: string;
                image: any;
                imageAlpha: number;
                frame: {
                    x: any;
                    y: any;
                    w: any;
                    h: any;
                };
            }[];
        };
        keys: {
            width(mark: any, { row }: {
                row: any;
            }, context: any): number;
            draw: (mark: any, { row }: {
                row: any;
            }, frame: any, context: any) => ({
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
            } | {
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
            })[];
        };
    };
};
export = _exports;
/** A size of the look by its name, or a number as it is. */
declare const sizeOf: (size: any, look: any) => any;
/** A colour of the look by its name, or a colour as it is. */
declare const colorOf: (color: any, look: any) => any;
/** A text is cut where the frame ends. */
declare function drawText(mark: any, { row }: {
    row: any;
}, frame: any, context: any): {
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
declare const kindOf: (mark: any) => any;
/** The height of a line that holds a mark. */
declare const heightOf: (mark: any, look: any) => any;
