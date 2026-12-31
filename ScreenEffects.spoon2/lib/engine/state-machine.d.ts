export { State };
export { StateMachine };
/** The methods are to be overridden. */
declare class State {
    /** Called once when the owner gets into the state. */
    enter(owner: any): void;
    /** Called at each step while the owner is in the state. */
    execute(owner: any): void;
    /** Called once when the owner leaves the state. */
    exit(owner: any): void;
    /**
     * Gets a message for the owner.
     * @param {any} owner
     * @param {import("./game-entity.js").Telegram} telegram
     * @returns {boolean} Whether it did something with it
     */
    onMessage(owner: any, telegram: import("./game-entity.js").Telegram): boolean;
}
declare class StateMachine {
    owner: any;
    /** @type {State | null} */
    currentState: State | null;
    /** @type {State | null} */
    previousState: State | null;
    /** @type {Map<string, State>} */
    states: Map<string, State>;
    /** @param {any} owner */
    constructor(owner?: any);
    /**
     * @param {string} id
     * @param {State} state
     */
    add(id: string, state: State): this;
    /** @param {string} id */
    get(id: string): State | undefined;
    /**
     * Leaves the state and gets into another one, which may be the same again.
     * @param {string} id
     */
    changeTo(id: string): this;
    /**
     * Whether the owner is in a state.
     * @param {string} id
     */
    in(id: string): boolean;
    update(): this;
    /** @param {import("./game-entity.js").Telegram} telegram */
    handleMessage(telegram: import("./game-entity.js").Telegram): boolean;
}
