declare const _exports: {
    createMenuBar: typeof createMenuBar;
};
export = _exports;
declare function createMenuBar(): {
    /**
     * @param {string} title
     * @param {string} symbol The name of an SF Symbol
     * @param {() => HSMenuItem[]} menu Asked each time the menu opens
     */
    show(title: string, symbol: string, menu: () => HSMenuItem[]): void;
    remove(): void;
};
