declare const _exports: {
    flat: (thing: import("./objects.js").Thing, at: {
        x: number;
        y: number;
    } | import("./objects.js").Matrix) => any[];
    whole: ({ w, h, shadow }: import("./objects.js").Thing, canvas: any, matrix: import("./objects.js").Matrix) => {
        withShadow: boolean;
        shadow: {
            blurRadius: number;
            color: any;
            offset: {
                x: number;
                y: number;
            };
        };
        type: string;
        canvas: any;
        frame: {
            x: any;
            y: any;
            w: any;
            h: any;
        };
        transformation: import("./objects.js").Matrix;
    } | {
        withShadow?: undefined;
        shadow?: undefined;
        type: string;
        canvas: any;
        frame: {
            x: any;
            y: any;
            w: any;
            h: any;
        };
        transformation: import("./objects.js").Matrix;
    };
    changes: (before: any[], after: any[]) => [number, string, any][];
    matrix: ({ x, y, scale, facing }: {
        facing?: number | undefined;
        scale?: number | undefined;
        x: any;
        y: any;
    }) => {
        m11: number;
        m12: number;
        m21: number;
        m22: number;
        tX: any;
        tY: any;
    };
    framed: (content: import("./elements.js").Size | import("./elements.js").Thing, { padding, ...style }: {
        fill?: any;
        radius?: number;
        border?: string | null;
        borderWidth?: number;
        shadow?: import("./objects.js").Shadow;
        padding?: number | {
            x: number;
            y: number;
        };
    }) => import("./elements.js").Thing;
    text: (value: string, { size, w, height, align, font, ...style }: {
        size: number;
        color: string;
        w?: number;
        height?: number;
        align?: "left" | "center" | "right";
        font?: object;
    }, width?: import("./elements.js").Width) => import("./elements.js").Thing;
    icon: (image: any, { w, h }: import("./elements.js").Size, alpha?: number) => import("./elements.js").Thing;
    keycap: (value: string, { size, height, color, w, padding, font, ...style }: {
        size: number;
        height: number;
        color: string;
        w?: number;
        padding?: number;
        font?: object;
        radius?: number;
        fill?: any;
        border?: string | null;
        borderWidth?: number;
    }, width?: import("./elements.js").Width) => import("./elements.js").Thing;
    FAINT: number;
    row: (things: import("./elements.js").Thing[], { gap, align }?: {
        gap?: number;
        align?: "start" | "center" | "end";
    }) => import("./objects.js").Thing;
    column: (things: import("./elements.js").Thing[], { gap, align }?: {
        gap?: number;
        align?: "start" | "center" | "end";
    }) => import("./objects.js").Thing;
    chain: (first: any, find: (one: any) => Record<string, any>, what: string) => Record<string, any>[];
    layoutsOf: (layout: string | Record<string, any>, layouts: Record<string, any>, spoon: string) => Record<string, any>[];
    merge: (all: any[], appearance: "light" | "dark", inner?: string[]) => any;
    createGuard: (spoon: string, write?: (message: string) => void) => {
        guard: (part: string, run: () => any, fallback?: any) => any;
        report: (part: string, error: unknown) => void;
        reset: () => void;
    };
    imageOf: (icon: any, color?: string, size?: number) => any;
    createThings: () => {
        add(elements: any[], { w, h }: {
            w: number;
            h: number;
        }): HSCanvas;
        change(canvas: any, changes: any): void;
        destroy(): void;
    };
};
export = _exports;
