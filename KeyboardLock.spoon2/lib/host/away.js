// Tells when nobody can see the message any more: sleep, a locked screen, another user.

"use strict"

/** @type {HSPowerEvent[]} */
const EVENTS = ["systemWillSleep", "screensDidSleep", "screensDidLock", "sessionDidResignActive"]

/** @param {() => void} run @returns {() => void} Stops watching */
function onAway(run) {
    for (const event of EVENTS) hs.power.on(event, run)
    return () => { for (const event of EVENTS) hs.power.off(event, run) }
}

module.exports = { onAway }
