#!/usr/bin/env node
// Tests RichChooser in the running Hammerspoon 2, on the built-in screen. It takes the keyboard
// and the mouse for some seconds, and says so on the screen first.
//
// Usage: npm run test:screen [-- <folder for the pictures>]

"use strict"

const fs = require("node:fs")
const os = require("node:os")
const path = require("node:path")
const { execFileSync } = require("node:child_process")

const LONGEST = 45_000

// Hammerspoon keeps the files it has loaded by their path, so each run gets a new one.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "richchooser-"))
fs.cpSync(path.join(__dirname, "../../RichChooser.spoon2"), path.join(dir, "RichChooser.spoon2"), { recursive: true })
fs.copyFileSync(path.join(__dirname, "check.js"), path.join(dir, "check.js"))

const result = path.join(dir, "result.json")
execFileSync("hs2", ["--no-prompt"], { input: `require(${JSON.stringify(path.join(dir, "check.js"))})\n`, stdio: ["pipe", "ignore", "inherit"] })

const started = Date.now()
const timer = setInterval(() => {
    const done = fs.existsSync(result)
    if (!done && Date.now() - started < LONGEST) return
    clearInterval(timer)
    if (!done) {
        console.error("No result. Is Hammerspoon 2 running?")
        process.exitCode = 1
        return
    }
    report(JSON.parse(fs.readFileSync(result, "utf8")))
}, 300)

function report({ checks, times }) {
    for (const { name, ok, got, wanted } of checks) {
        console.log(ok ? `ok    ${name}` : `FAIL  ${name}: got ${JSON.stringify(got)}, wanted ${JSON.stringify(wanted)}`)
    }
    for (const [name, ms] of Object.entries(times)) console.log(`time  ${name}: ${ms} ms`)
    const failed = checks.filter((one) => !one.ok).length
    console.log(`${checks.length - failed} passed, ${failed} failed`)
    if (failed) process.exitCode = 1
    const target = process.argv[2] ?? path.join(dir, "pictures")
    fs.mkdirSync(target, { recursive: true })
    for (const name of fs.readdirSync(dir).filter((one) => one.endsWith(".png"))) fs.copyFileSync(path.join(dir, name), path.join(target, name))
    console.log(`Pictures: ${target}`)
}
