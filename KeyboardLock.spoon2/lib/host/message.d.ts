declare const _exports: {
    showMessage: typeof showMessage;
};
export = _exports;
/**
 * Shows an empty message on the main screen. Throws when it cannot, and leaves nothing behind.
 * @param {(screen: any) => { x: number, y: number, w: number, h: number }} place Its frame for that of the screen
 * @param {() => void} onClick
 */
declare function showMessage(place: (screen: any) => {
    x: number;
    y: number;
    w: number;
    h: number;
}, onClick: () => void): {
    draw(elements: any): void;
    isShown: () => boolean;
    remove(): void;
};
