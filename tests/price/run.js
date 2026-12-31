#!/usr/bin/env node
// What does each part of a RichChooser cost? It draws panels in the running Hammerspoon 2, on the
// built-in screen, for about 45 seconds, and takes neither the keyboard nor the mouse.
//
// Usage: npm run price
// "a draw" is the processor time that Hammerspoon uses for one draw, on all its threads, without what it
// uses anyway. The window server, which puts the canvas on the screen, is not in it.

"use strict"

const fs = require("node:fs")
const os = require("node:os")
const path = require("node:path")
const { execFileSync } = require("node:child_process")
const { variants } = require("./variants.js")

const LONGEST = 80_000

// Hammerspoon keeps the files it has loaded by their path, so each run gets a new one.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "price-"))
fs.cpSync(path.join(__dirname, "../../RichChooser.spoon2"), path.join(dir, "RichChooser.spoon2"), { recursive: true })
for (const name of ["measure.js", "variants.js"]) fs.copyFileSync(path.join(__dirname, name), path.join(dir, name))
const result = path.join(dir, "result.json")
execFileSync("hs2", ["--no-prompt"], { input: `require(${JSON.stringify(path.join(dir, "measure.js"))})\n`, stdio: ["pipe", "ignore", "inherit"] })

const pid = execFileSync("ps", ["-axo", "pid=,comm="], { encoding: "utf8" }).split("\n").find((one) => one.endsWith("/Hammerspoon 2"))?.trim().split(/\s/)[0] ?? ""

/** The seconds of processor time that Hammerspoon has used, from `ps`: [[days-]hours:]minutes:seconds */
const used = () => execFileSync("ps", ["-o", "time=", "-p", pid], { encoding: "utf8" }).trim().split(/[:-]/).reduce((sum, part) => sum * 60 + Number(part), 0)

/** @type {[number, number][]} */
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
}, 50)

/** The processor time at a moment between two samples. */
function usedAt(time) {
    const after = samples.findIndex(([at]) => at >= time)
    if (after < 1) return samples.at(after)?.[1] ?? 0
    const [[t0, u0], [t1, u1]] = [samples[after - 1], samples[after]]
    return u0 + (u1 - u0) * (time - t0) / (t1 - t0)
}

function report({ results, error }) {
    if (error) { console.error(error); process.exitCode = 1; return }
    const share = ({ spans }) => spans.map(([from, to]) => (usedAt(to) - usedAt(from)) / (to - from))
    const idle = share(results[0]).reduce((sum, one) => sum + one, 0) / results[0].spans.length
    const costs = new Map(results.slice(1).map((one) => {
        const rounds = share(one).map((load, index) => (load - idle) * (one.spans[index][1] - one.spans[index][0]) * 1000 / (one.draws / one.spans.length))
        return [one.name, { ...one, rounds, draw: rounds.reduce((sum, ms) => sum + ms, 0) / rounds.length }]
    }))
    const small = costs.get("small")
    console.log(`Hammerspoon without a draw: ${(idle * 100).toFixed(0)} % of a core. All times in ms; "more" is against "small".\n`)
    console.log(`${"".padEnd(30)}elements   a draw     more   both rounds       build   hand over   first build`)
    for (const { name } of variants) {
        const one = costs.get(name)
        const cells = [
            String(one.count).padStart(8), one.draw.toFixed(1).padStart(8), (name === "small" ? "" : (one.draw - small.draw).toFixed(1)).padStart(8),
            one.rounds.map((ms) => ms.toFixed(1)).join(" / ").padStart(13), one.build.toFixed(2).padStart(11), one.give.toFixed(2).padStart(11), one.first.toFixed(1).padStart(13),
        ]
        console.log(name.padEnd(30) + cells.join(" "))
    }
}
