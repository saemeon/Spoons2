declare const _exports: {
    BASE: {
        top: number;
        width: number;
        margin: number;
        radius: number;
        borderWidth: number;
        shadow: number;
        shadowDrop: number;
        inset: number;
        headerHeight: number;
        logoSize: number;
        titleSize: number;
        fieldHeight: number;
        fieldSize: number;
        fieldPadding: number;
        fieldRadius: number;
        fieldAtEnd: boolean;
        listHeight: number;
        listPadding: number;
        rowHeight: number;
        rowRadius: number;
        rowPadding: number;
        columns: number;
        headingHeight: number;
        sectionSize: number;
        iconSize: number;
        labelSize: number;
        labelWeight: string;
        descriptionSize: number;
        footerHeight: number;
        textDesign: string;
        keycap: {
            size: number;
            height: number;
            gap: number;
            padding: number;
            radius: number;
            color: string;
            fill: string;
            border: null;
            borderWidth: number;
        };
        badge: {
            size: number;
            height: number;
            padding: number;
            radius: number;
            color: string;
            fill: string;
            border: null;
            borderWidth: number;
        };
        checkbox: {
            size: number;
            radius: number;
            gap: number;
        };
        button: {
            size: string;
            height: number;
            padding: number;
            gap: number;
            space: number;
            radius: number;
            iconSize: number;
            color: string;
            fill: null;
            hover: string;
            border: null;
            borderWidth: number;
        };
        layers: string[];
        row: {
            behind: {
                when: string;
                fill: string;
                radius: string;
            }[];
            slots: ({
                image: string;
                size: string;
                gap: number;
            } | {
                lines: ({
                    text: string;
                    size: string;
                    weight: string;
                    matched: boolean;
                } | {
                    text: string;
                    size: string;
                    color: string;
                    gap: number;
                })[][];
                first?: undefined;
                gap?: undefined;
            } | {
                lines?: undefined;
                first: ({
                    keys: string;
                } | {
                    text: string;
                    size: string;
                    color: string;
                })[];
                gap: number;
            })[];
        };
        header: {
            slots: ({
                lines?: undefined;
                image: string;
                size: string;
                gap: number;
                align?: undefined;
            } | {
                gap?: undefined;
                image?: undefined;
                size?: undefined;
                lines: {
                    text: string;
                    size: string;
                }[][];
                align: string;
            })[];
        };
        field: {
            slots: {
                input: boolean;
            }[];
        };
        footer: {
            floating: boolean;
            width: number;
            radius: number;
            fill: string;
            border: string;
            borderWidth: number;
            slots: ({
                gap?: undefined;
                lines: {
                    text: string;
                    size: string;
                    color: string;
                }[][];
                buttons?: undefined;
            } | {
                lines?: undefined;
                buttons: string;
                gap: number;
            })[];
        };
        menu: {
            place: string;
            shift: {
                x: number;
                y: number;
            };
            width: number;
            radius: number;
            shadow: number;
            shadowDrop: number;
            inset: number;
            columns: number;
            headerHeight: number;
            fieldHeight: number;
            footerHeight: number;
            headingHeight: number;
            listHeight: number;
            listPadding: number;
            rowHeight: number;
            rowRadius: number;
            rowPadding: number;
            iconSize: number;
            labelSize: number;
            layers: string[];
            row: {
                behind: ({
                    when: string;
                    fill: string;
                    radius: string;
                } | {
                    when: string;
                    line: string;
                })[];
                slots: ({
                    image: string;
                    size: string;
                    gap: number;
                    lines?: undefined;
                    when: (row: any) => boolean;
                } | {
                    lines: {
                        text: string;
                        size: string;
                        weight: string;
                        matched: boolean;
                    }[][];
                } | {
                    keys: string;
                    lines?: undefined;
                    gap: number;
                })[];
            };
            over: {
                fieldAtEnd: boolean;
                fieldHeight: number;
                fieldSize: number;
                fieldPadding: number;
                layers: string[];
            };
        };
    };
    layouts: Record<string, any>;
};
export = _exports;
