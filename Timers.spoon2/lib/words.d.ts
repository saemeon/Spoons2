declare const _exports: {
    notice: typeof notice;
    describe: typeof describe;
    menu: typeof menu;
};
export = _exports;
/** What the notification at the end of a timer says. */
declare function notice(ended: any, next: any, isLate: any, rounds: any): {
    title: any;
    body: string;
};
/** What a timer does now, as one line. */
declare const describe: ({ left, isPaused, end }: {
    end: any;
    isPaused: any;
    left: any;
}) => string;
/** The menu of the menu bar item: each timer with what can be done to it, and what can be started. */
declare function menu(timers: any, spoon: any): any[];
