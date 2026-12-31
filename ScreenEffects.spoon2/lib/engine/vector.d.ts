export { Vector };
declare class Vector {
    x: number;
    y: number;
    constructor(x?: number, y?: number);
    set(x: any, y: any): this;
    /** @param {Vector} other */
    copy(other: Vector): this;
    clone(): Vector;
    /** @param {Vector} other */
    add(other: Vector): this;
    /**
     * Becomes a - b.
     * @param {Vector} a
     * @param {Vector} b
     */
    subVectors(a: Vector, b: Vector): this;
    /** @param {number} number */
    multiplyScalar(number: number): this;
    /** @param {number} number */
    divideScalar(number: number): this;
    /** @param {Vector} other */
    dot(other: Vector): number;
    length(): number;
    /** Gets the length 1. A vector without a length stays as it is. */
    normalize(): this;
    /** @param {Vector} other */
    distanceTo(other: Vector): number;
}
