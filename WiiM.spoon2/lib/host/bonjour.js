// Finds the devices of one type that announce themselves on the local network with Bonjour.

"use strict"

const RESOLVE_SECONDS = 5
const IPV4 = /^\d+\.\d+\.\d+\.\d+$/

/**
 * Looks for devices until `stop()`. macOS asks the person once whether it may.
 * @param {string} type Such as "_http._tcp."
 * @param {() => void} changed Runs when a device came, went or has another address
 */
function find(type, changed) {
    /** @type {Map<string, { service: HSBonjourService, address: string | null, resolving: boolean }>} */
    const found = new Map()
    /** @type {HSBonjourSearch | null} */
    let search = null

    function resolve(name, entry) {
        entry.resolving = true
        entry.service.resolve(RESOLVE_SECONDS, (outcome) => {
            // "resolved" can come more than once; "stopped" and "error" are the end.
            if (outcome !== "resolved") { entry.resolving = false; return }
            const address = entry.service.addresses.find((each) => IPV4.test(each))
            if (found.get(name) !== entry || !address || address === entry.address) return
            entry.address = address
            changed()
        })
    }

    function start() {
        search = hs.bonjour.createSearch()
        search.findServices(type, "local.", (event, service) => {
            if (event === "error") close()
            if (event === "serviceRemoved" && found.delete(service.name)) changed()
            if (event !== "serviceFound") return
            // A device that is found again keeps its address until it tells a new one.
            const entry = { service, address: found.get(service.name)?.address ?? null, resolving: false }
            found.set(service.name, entry)
            resolve(service.name, entry)
        })
    }

    // Ends the questions for addresses too, without telling.
    function close() {
        if (search) hs.bonjour.removeSearch(search)
        search = null
        for (const entry of found.values()) entry.resolving = false
    }

    start()
    return {
        /** The devices whose address is known. */
        list: () => [...found].flatMap(([name, { address }]) => address ? [{ name, address }] : []),

        /** Searches again after an error, and asks again for the addresses that did not come. */
        retry() {
            if (!search) start()
            for (const [name, entry] of found) if (!entry.address && !entry.resolving) resolve(name, entry)
        },

        stop() {
            close()
            found.clear()
        },
    }
}

module.exports = { find }
