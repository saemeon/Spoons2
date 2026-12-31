declare const _exports: {
    listen: typeof listen;
    stopAll: typeof stopAll;
};
export = _exports;
/**
 * Starts to listen. It takes the options of the Spoon's `listen()`.
 * @param {Record<string, any>} given
 */
declare function listen(given: Record<string, any>): {
    /** Stops the microphone. The text follows in `onResult`. */
    finish: () => void;
    /** Stops at once, without a text, and calls `onCancel`. */
    cancel(): void;
    /** Stops at once and calls nothing. */
    stop(): void;
    /** What was heard so far. */
    readonly text: string;
    /** Whether it still runs, also while it finishes. */
    readonly isListening: boolean;
};
/** Ends what runs and calls nothing. */
declare function stopAll(): void;
