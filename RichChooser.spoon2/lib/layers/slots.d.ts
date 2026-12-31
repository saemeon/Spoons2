declare const _exports: {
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
    applies: typeof applies;
    arrange: typeof arrange;
    drawFound: typeof drawFound;
    drawSlots: typeof drawSlots;
    edges: typeof edges;
    hasContent: typeof hasContent;
};
export = _exports;
declare const applies: ({ when }: {
    when: any;
}, place: any) => any;
/** Whether one of the marks has a value in `row`. */
declare const hasContent: (slots: any, row: any) => any;
/** Where the slots of a line begin and end. A button has room inside its box, so it goes nearer to the edge. */
declare function edges(slots: any, frame: any, look: any, padding: any): {
    left: any;
    right: number;
};
/**
 * Finds the places of all slots but the middle. A `gap` is the room towards the middle. At the right it
 * stays when the slot is empty.
 * @param {any[]} slots
 * @param {any} place `row` is what the marks take their values from, `frame` where they go
 * @param {any} context
 * @param {{ left: number, right: number }} ends
 * @param {string} part Whose mistake it is when something fails
 * @returns {{ found: { piece: any, frame: any }[], left: number, right: number }} The pieces with their frames, and the room for the middle
 */
declare function arrange(slots: any[], place: any, context: any, { left, right }: {
    left: number;
    right: number;
}, part: string): {
    found: {
        piece: any;
        frame: any;
    }[];
    left: number;
    right: number;
};
/** Draws what `arrange` found. */
declare const drawFound: (found: any, context: any, part: any) => any;
/** Draws all slots, with the lines in the middle. */
declare function drawSlots(slots: any, place: any, context: any, ends: any, part: any): any[];
