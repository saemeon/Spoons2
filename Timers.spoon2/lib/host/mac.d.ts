declare const _exports: {
    now: () => number;
    after: (seconds: any, run: any) => HSTimer;
    load: () => any;
    save(timers: any): void;
    /** The sound is not that of the notification, so that a Focus does not silence it. */
    notify(title: any, body: any, sound: any): void;
    /** Asks for a text; `answer` is called only when one is given. */
    ask(question: any, hint: any, text: any, answer: any): void;
};
export = _exports;
