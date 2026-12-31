// Runs a program and gives what it printed.

"use strict"

/**
 * @param {string} path
 * @param {string[]} args Other programs can see them, so no key goes here
 * @param {string} [input] Goes to the program's input, which no other program can see
 * @returns {Promise<{ code: number, output: string }>}
 */
function run(path, args, input) {
    return new Promise((resolve) => {
        let output = ""
        const task = hs.task.create(
            path, args,
            (code) => resolve({ code, output }),
            null,
            (stream, data) => { if (stream === "stdout") output += data },
        )
        task.start()
        if (input === undefined) return
        task.sendInput(input)
        task.closeInput()
    })
}

module.exports = { run }
