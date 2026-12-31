export { GameEntity };
import { Vector } from "./vector.js";
export type Telegram = {
    sender: GameEntity;
    receiver: GameEntity;
    message: string;
    delay: number;
    data: any;
};
/**
 * A message from one entity to another.
 * @typedef {{ sender: GameEntity, receiver: GameEntity, message: string, delay: number, data: any }} Telegram
 */
declare class GameEntity {
    name: string;
    /** One that is not active is no neighbour of others. */
    active: boolean;
    position: Vector;
    /** @type {import("./entity-manager.js").EntityManager | null} */
    manager: import("./entity-manager.js").EntityManager | null;
    /** @type {GameEntity[]} Those within `neighborhoodRadius`, if `updateNeighborhood` is true */
    neighbors: GameEntity[];
    neighborhoodRadius: number;
    updateNeighborhood: boolean;
    constructor();
    /**
     * Goes on by some seconds. To be overridden.
     * @param {number} delta
     */
    update(delta: number): this;
    /**
     * Sends a message, which arrives after `delay` seconds.
     * @param {GameEntity} receiver
     * @param {string} message
     * @param {number} [delay]
     * @param {any} [data]
     */
    sendMessage(receiver: GameEntity, message: string, delay?: number, data?: any): this;
    /**
     * Gets a message. To be overridden.
     * @param {Telegram} telegram
     * @returns {boolean} Whether it did something with it
     */
    handleMessage(telegram: Telegram): boolean;
}
