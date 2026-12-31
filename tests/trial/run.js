#!/usr/bin/env node
// A trial: how well do objects move that are drawn flat, or as a whole with a shadow? It draws
// on the built-in screen for about 40 seconds, and takes neither the keyboard nor the mouse.
//
// Usage: node tests/trial/run.js [<file for the picture>]

"use strict"

const fs = require("node:fs")
const os = require("node:os")
const path = require("node:path")
const { execFileSync } = require("node:child_process")

const LONGEST = 90_000

// Hammerspoon keeps the files it has loaded by their path, so each run gets a new one.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "objects-"))
fs.cpSync(path.join(__dirname, "../../RichChooser.spoon2"), path.join(dir, "RichChooser.spoon2"), { recursive: true })
for (const name of ["measure.js", "sign.js"]) fs.copyFileSync(path.join(__dirname, name), path.join(dir, name))
const result = path.join(dir, "result.json")
execFileSync("hs2", ["--no-prompt"], { input: `require(${JSON.stringify(path.join(dir, "measure.js"))})\n`, stdio: ["pipe", "ignore", "inherit"] })

/** The seconds of processor time that Hammerspoon has used, from `ps`: [[days-]hours:]minutes:seconds */
function used() {
    const lines = execFileSync("ps", ["-axo", "time=,comm="], { encoding: "utf8" }).split("\n")
    const line = lines.find((one) => one.endsWith("/Hammerspoon 2")) ?? ""
    return (line.trim().split(/\s/)[0] ?? "").split(/[:-]/).reduce((sum, part) => sum * 60 + Number(part), 0)
}

const samples = []
const started = Date.now()
const timer = setInterval(() => {
    samples.push([Date.now() / 1000, used()])
    const done = fs.existsSync(result)
    if (!done && Date.now() - started < LONGEST) return
    clearInterval(timer)
    if (!done) {
        console.error("No result. Hammerspoon 2 is not running, or its config was reloaded meanwhile, perhaps by another session.")
        process.exitCode = 1
        return
    }
    report(JSON.parse(fs.readFileSync(result, "utf8")))
}, 200)

/** How much of one processor core was used between two times. */
function share(from, to) {
    const inside = samples.filter(([at]) => at >= from && at <= to)
    if (inside.length < 2) return null
    const [first, last] = [inside[0], inside.at(-1)]
    return Math.round(100 * (last[1] - first[1]) / (last[0] - first[0]))
}

function report({ results, error }) {
    console.log("way                  median  longest  over 50  a tick  start  processor")
    for (const one of results) {
        const cells = [one.median, one.longest, one.over50, one.tick, one.start, share(one.from, one.to)]
        console.log(`${one.name.padEnd(20)} ${cells.map((cell) => String(cell).padStart(7)).join(" ")} %`)
    }
    if (error) { console.error(error); process.exitCode = 1 }
    const picture = path.join(dir, "objects.png")
    if (fs.existsSync(picture)) {
        const target = process.argv[2] ?? picture
        if (target !== picture) fs.copyFileSync(picture, target)
        console.log(`Picture: ${target}`)
    }
}
