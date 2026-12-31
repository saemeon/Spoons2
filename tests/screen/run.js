#!/usr/bin/env node
// Tests RichChooser in the running Hammerspoon 2, on the built-in screen. It takes the keyboard
// and the mouse for some seconds, and says so on the screen first.
//
// Usage: npm run test:screen [-- <part> ... <folder for the pictures>]
// The parts are typing, list, buttons, menu, opening, speed, looks, completion, settings, objects, slots, scroll and readme. Without one,
// all are run but scroll, in which a person scrolls for 24 seconds and compares three speeds, and readme,
// which takes the pictures of the README: cut out 750 x 590 points from 185, 113, or
// 862 x 678 from 195, 75 for the one with a menu, and make them 1000 wide.
// It stops at the first check that fails.

"use strict"

const fs = require("node:fs")
const os = require("node:os")
const path = require("node:path")
const { execFileSync } = require("node:child_process")

const LONGEST = 60_000
const PARTS = ["typing", "list", "buttons", "menu", "opening", "speed", "looks", "completion", "settings", "objects", "slots", "scroll", "readme"]

const given = process.argv.slice(2)
const folder = given.find((one) => one.includes("/"))
const parts = given.filter((one) => one !== folder)
const unknown = parts.filter((one) => !PARTS.includes(one))
if (unknown.length) {
    console.error(`There is no part ${unknown.join(", ")}. There are: ${PARTS.join(", ")}. A folder needs a "/".`)
    process.exit(1)
}

// Hammerspoon keeps the files it has loaded by their path, so each run gets a new one.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "richchooser-"))
fs.cpSync(path.join(__dirname, "../../RichChooser.spoon2"), path.join(dir, "RichChooser.spoon2"), { recursive: true })
fs.copyFileSync(path.join(__dirname, "check.js"), path.join(dir, "check.js"))
fs.copyFileSync(path.join(__dirname, "../price/variants.js"), path.join(dir, "variants.js"))
fs.writeFileSync(path.join(dir, "parts.json"), JSON.stringify(parts))

const result = path.join(dir, "result.json")
execFileSync("hs2", ["--no-prompt"], { input: `require(${JSON.stringify(path.join(dir, "check.js"))})\n`, stdio: ["pipe", "ignore", "inherit"] })

const started = Date.now()
const timer = setInterval(() => {
    const done = fs.existsSync(result)
    if (!done && Date.now() - started < LONGEST) return
    clearInterval(timer)
    if (!done) {
        console.error("No result. Hammerspoon 2 is not running, or its config was reloaded meanwhile, perhaps by another session.")
        process.exitCode = 1
        return
    }
    report(JSON.parse(fs.readFileSync(result, "utf8")))
}, 300)

function report({ checks, times, steps: [step, all], left }) {
    for (const { name, ok, got, wanted } of checks) {
        console.log(ok ? `ok    ${name}` : `FAIL  ${name}: got ${JSON.stringify(got)}, wanted ${JSON.stringify(wanted)}`)
    }
    for (const [name, ms] of Object.entries(times)) console.log(name.includes("events") || name.includes("without") ? `count ${name}: ${ms}` : `time  ${name}: ${ms} ms`)
    const failed = checks.filter((one) => !one.ok).length
    console.log(`${checks.length - failed} passed, ${failed} failed`)
    if (failed) {
        process.exitCode = 1
        console.log(`Stopped at step ${step} of ${all}. Did somebody type or click? ${JSON.stringify(left)}`)
    }
    const target = folder ?? path.join(dir, "pictures")
    fs.mkdirSync(target, { recursive: true })
    for (const name of fs.readdirSync(dir).filter((one) => one.endsWith(".png"))) fs.copyFileSync(path.join(dir, name), path.join(target, name))
    console.log(`Pictures: ${target}`)
}
