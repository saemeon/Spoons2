# The engine

A small game AI in two dimensions: entities, steering behaviours, state machines and messages. It is written after [Yuka](https://github.com/Mugen87/yuka) 0.7.8 and has its names, methods and formulas, as far as they go. Only `index.js` is used from outside; a test checks that.

## Put Yuka in its place

Copy Yuka's `build/yuka.min.js` and its `LICENSE` into this folder, and let `index.js` be:

```js
const YUKA = require("./yuka.min.js")

// Yuka has three dimensions. We use x and y: a vehicle looks along x, and "up" is out of the screen.
class Vehicle extends YUKA.Vehicle {
    constructor() {
        super()
        this.forward.set(1, 0, 0)
        this.up.set(0, 0, 1)
    }
}

// Yuka 0.7.8 loses delayed messages: when one is due, it takes the last one off its list, whichever
// that is. It also writes a warning for each message that nobody needs.
class EntityManager extends YUKA.EntityManager {
    constructor() {
        super()
        const waiting = []
        this._messageDispatcher = {
            dispatch(sender, receiver, message, delay, data) {
                const telegram = { sender, receiver, message, delay, data }
                if (delay > 0) waiting.push(telegram)
                else receiver.handleMessage(telegram)
            },
            dispatchDelayedMessages(delta) {
                for (const telegram of waiting) telegram.delay -= delta
                const due = waiting.filter(({ delay }) => delay <= 0)
                waiting.splice(0, waiting.length, ...waiting.filter(({ delay }) => delay > 0))
                for (const telegram of due) telegram.receiver.handleMessage(telegram)
            },
        }
    }
}

module.exports = { ...YUKA, Vector: YUKA.Vector3, Vehicle, EntityManager }
```

Then run `npm test`. The tests in `tests/screeneffects/engine.test.js` check what the rest of the Spoon needs from an engine, so they hold for both. Both passed in full with Yuka 0.7.8 on 2026-12-31.

## Where the two differ

- Here, all vehicles decide before the first one moves. In Yuka, each one decides and moves in turn.
- Only what the effects need is here. Yuka also has more steering behaviours, path finding, perception, goals and fuzzy logic.
- An unknown state gives an error that names it.
- `set()` takes two numbers here and three in Yuka, so the rest of the Spoon uses `copy()`.
- Delayed messages all arrive, once each. In Yuka 0.7.8, some get lost and others come twice (tried on 2026-12-31).
- A message that nobody handles is ignored; Yuka writes a warning.

A new steering behaviour should have the name, the options and the formula that it has in Yuka.
