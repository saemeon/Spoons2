// Apple's language model on this Mac, through its command line tool, which comes with macOS 27.

"use strict"

const FM = "/usr/bin/fm"
const MOST_SECONDS = 20
const COLOUR = new RegExp(`${String.fromCharCode(27)}\\[[\\d;]*m`, "g")

// hs.task drops a piece of output that ends in the middle of a letter such as "ä", so the answer
// comes as base64. The guardrails are Apple's own for changing a text that exists.
const COMMAND = `set -o pipefail; ${FM} respond --model system --greedy --no-stream --guardrails permissive-content-transformations --instructions "$1" | /usr/bin/base64`

function reasonOf(stderr) {
    if (/agree|license|terms/i.test(stderr)) return "Apple's model needs its terms accepted: run sudo fm license in a terminal"
    return "Apple's model gave no answer"
}

/**
 * Asks it once.
 * @param {{ instructions: string, prompt: string }} question
 * @returns {{ answer: Promise<string>, stop: () => void }} The answer rejects with the reason when there is none, also after `stop`
 */
function ask({ instructions, prompt }) {
    if (!hs.fs.exists(FM)) return { answer: Promise.reject(new Error("Apple's model is not on this Mac: it comes with macOS 27")), stop() {} }
    /** @type {(reason?: string) => void} */
    let stop = () => {}
    const answer = new Promise((resolve, reject) => {
        let output = ""
        let problems = ""
        const task = hs.task.create("/bin/sh", ["-c", COMMAND, "sh", instructions], (code) => {
            late.stop()
            if (code === 0) resolve((hs.hashing.base64Decode(output.replace(/\s/g, "")) ?? "").replace(COLOUR, ""))
            else reject(new Error(reasonOf(problems)))
        }, null, (stream, piece) => { if (stream === "stdout") output += piece; else problems += piece })
        const late = hs.timer.doAfter(MOST_SECONDS, () => stop("Apple's model took too long"))
        stop = (reason = "stopped") => {
            late.stop()
            reject(new Error(reason))
            if (task.isRunning) task.terminateProcessGroup()
        }
        task.start()
        // The text goes in as input: in the arguments other programs could see it.
        task.sendInput(prompt)
        task.closeInput()
    })
    return { answer, stop: () => stop() }
}

module.exports = { ask }
