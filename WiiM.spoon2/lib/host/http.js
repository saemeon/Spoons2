// Asks a speaker over HTTPS. It uses curl, since a speaker signs its own certificate and
// Hammerspoon's `fetch` cannot be told to accept that.

"use strict"

// curl writes it after each answer.
const BREAK = "\u001e"

function createHttp() {
    /** @type {Set<() => void>} Ends each call that is running */
    const running = new Set()

    /**
     * Puts several questions in one call.
     * @param {string} address
     * @param {string[]} questions
     * @param {number} seconds For all of them together: curl's own limit starts anew with each one
     * @returns {Promise<string[] | null>} An answer for each question, "" for one that has none; null
     *   when the speaker answers none of them
     */
    function ask(address, questions, seconds) {
        return new Promise((resolve) => {
            let output = ""
            const urls = questions.map((question) => `https://${address}/httpapi.asp?command=${question}`)
            const task = hs.task.create(
                "/usr/bin/curl",
                ["--silent", "--insecure", "--globoff", "--max-time", String(seconds), "--write-out", BREAK, ...urls],
                (code) => done(answers(code)),
                null,
                (stream, data) => { if (stream === "stdout") output += data },
            )
            const limit = hs.timer.doAfter(seconds, () => { done(answers(-1)); task.terminate() })

            // curl's code is that of the last question only. A command may be answered with nothing.
            function answers(code) {
                const parts = output.split(BREAK)
                const all = questions.map((_, index) => parts[index] ?? "")
                return code === 0 || all.some(Boolean) ? all : null
            }
            function done(result) {
                if (!running.delete(end)) return
                limit.stop()
                resolve(result)
            }
            function end() {
                done(null)
                task.terminate()
            }
            running.add(end)
            task.start()
        })
    }

    return { ask, stop: () => { for (const end of [...running]) end() } }
}

module.exports = { createHttp }
