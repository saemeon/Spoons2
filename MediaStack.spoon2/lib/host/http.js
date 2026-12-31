// Asks a server over HTTP. It uses curl: macOS lets Hammerspoon's own `hs.http` send plain http only
// to private addresses and names without a dot, not to Tailscale's, and it has no time limit.

"use strict"

const { run } = require("./run.js")

// hs.task drops a piece of output that ends in the middle of a letter such as "é", so the answer
// comes as base64. curl reads its options from its input: a key in its arguments could be seen by
// other programs. `--disable` leaves out the person's ~/.curlrc.
const COMMAND = "/usr/bin/curl --disable --silent --globoff --config - | /usr/bin/base64"

const quoted = (value) => `"${String(value).replace(/[\r\n]/g, "").replace(/["\\]/g, "\\$&")}"`

/** The options as text for curl's `--config`. */
const config = (options) => options.map(([name, value]) => `${name} = ${quoted(value)}`).join("\n")

/**
 * @param {string} url
 * @param {{ headers?: Record<string, string>, form?: Record<string, string>, json?: object, seconds: number }} more
 *   With `form` or `json` it is sent as a POST
 * @returns {Promise<{ status: number, body: string } | null>} null without an answer
 */
async function request(url, { headers = {}, form, json, seconds }) {
    const input = config([
        ["url", url], ["proto", "=http,https"], ["max-time", seconds], ["write-out", "\\n%{http_code}"],
        ...Object.entries(headers).map(([name, value]) => ["header", `${name}: ${value}`]),
        ...Object.entries(form ?? {}).map(([name, value]) => ["data-urlencode", `${name}=${value}`]),
        // `data-raw`, since `data` reads a file when the text begins with "@".
        ...json ? [["header", "Content-Type: application/json"], ["data-raw", JSON.stringify(json)]] : [],
    ])
    const { output } = await run("/bin/sh", ["-c", COMMAND], input)
    const text = hs.hashing.base64Decode(output.replace(/\s/g, "")) ?? ""
    const end = text.lastIndexOf("\n")
    const status = Number(text.slice(end + 1))
    // curl writes 000 when nothing answered.
    return status ? { status, body: text.slice(0, end) } : null
}

module.exports = { request, config }
