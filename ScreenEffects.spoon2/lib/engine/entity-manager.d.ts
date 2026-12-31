export { EntityManager };
export type GameEntity = import("./game-entity.js").GameEntity;
/** @typedef {import("./game-entity.js").GameEntity} GameEntity */
declare class EntityManager {
    /** @type {GameEntity[]} */
    entities: GameEntity[];
    /** @type {import("./game-entity.js").Telegram[]} */
    _delayed: import("./game-entity.js").Telegram[];
    constructor();
    /** @param {GameEntity} entity */
    add(entity: GameEntity): this;
    /** @param {GameEntity} entity */
    remove(entity: GameEntity): this;
    /**
     * Lets all entities go on by some seconds. First all look and decide, and then all move, so
     * that none reacts to one that has already moved.
     * @param {number} delta
     */
    update(delta: number): this;
    /** @param {GameEntity} entity */
    updateNeighborhood(entity: GameEntity): this;
    /**
     * @param {GameEntity} sender
     * @param {GameEntity} receiver
     * @param {string} message
     * @param {number} delay In seconds
     * @param {any} data
     */
    sendMessage(sender: GameEntity, receiver: GameEntity, message: string, delay: number, data: any): this;
    _deliverDelayed(delta: any): void;
}
