// What the four services share: the address, the key, a request and the ways it can fail.

"use strict"

const http = require("./host/http.js")
const { createSecrets } = require("./host/secrets.js")

/**
 * An error with a message for a person and a `code` for the caller.
 * @param {"off" | "silent" | "noKey" | "refused" | "failed" | "other"} code
 * @param {string} message
 */
const problem = (code, message) => Object.assign(new Error(message), { code })

/**
 * @param {object} about
 * @param {string} about.name Such as "Plex"
 * @param {string} about.keyName What the service calls its key, such as "token"
 * @param {(key: string) => Record<string, string>} about.headers Those that carry the key
 * @param {{ address: string | (() => string), timeout: number }} options
 */
function createService({ name, keyName, headers }, { address: given, timeout }) {
    const secrets = createSecrets(`MediaStack ${name}`)
    /** @type {{ address: string, key: string } | null} The key, once it was read */
    let known = null

    const address = () => String((typeof given === "function" ? given() : given) ?? "").trim().replace(/\/+$/, "")

    /** The address, or an error that says what is wrong with it. */
    function where() {
        const now = address()
        if (!now) throw problem("off", `${name} has no address`)
        if (!/^https?:\/\/[^/]/i.test(now)) throw problem("off", `The address of ${name} must start with http:// or https://`)
        return now
    }

    async function keyFor(place) {
        if (known?.address === place) return known.key
        const key = await secrets.get(place)
        known = { address: place, key }
        return key
    }

    return {
        where,

        /**
         * Asks the service.
         * @param {string} path Begins with a slash
         * @param {Record<string, string>} [form] Sent as a POST
         * @returns {Promise<string>} The text of the answer
         */
        async request(path, form) {
            const place = where()
            const key = await keyFor(place)
            const answer = await http.request(`${place}${path}`, { headers: { Accept: "application/json", ...(key ? headers(key) : {}) }, form, seconds: timeout })
            if (!answer) throw problem("silent", `No answer from ${name} at ${place}`)
            const { status, body } = answer
            if (status === 401 || status === 403) {
                // It may have been set meanwhile.
                known = null
                throw key ? problem("refused", `${name} refused the ${keyName}`) : problem("noKey", `${name} asks for ${/^[aeiou]/i.test(keyName) ? "an" : "a"} ${keyName}`)
            }
            if (status < 200 || status > 299) throw problem("failed", `${name} answered with the error ${status}`)
            return body
        },

        /**
         * The same for an answer in JSON.
         * @param {string} path
         * @param {(content: any) => any} pick Gives the part that is wanted, or undefined when this is not the service
         */
        async read(path, pick) {
            const body = await this.request(path)
            let content
            try { content = pick(JSON.parse(body)) } catch { /* another page */ }
            if (content === undefined || content === null) throw problem("other", `${where()} is not ${name}`)
            return content
        },

        /** What every service gives its caller. */
        shared: {
            isOn: () => address() !== "",
            async askKey() {
                const place = where()
                const saved = await secrets.ask(place, `The ${keyName} of ${name} at ${place}. It is kept in the macOS Keychain.`)
                if (saved) known = null
                return saved
            },
            removeKey() {
                known = null
                return secrets.remove(where())
            },
        },
    }
}

module.exports = { createService, problem }
