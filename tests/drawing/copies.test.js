// The rules of the shared folder, and that each Spoon has it as it is.

"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const os = require("node:os")
const path = require("node:path")
const { outdated, USERS } = require("../../tools/copy-drawing.js")
const { findSpoons } = require("../../tools/lib/discover.js")

const ROOT = path.join(__dirname, "../..")
const SOURCE = path.join(ROOT, "drawing")
const code = (file) => fs.readFileSync(path.join(SOURCE, file), "utf8").replace(/^\s*(\/\/|\/?\*).*$/gm, "")
const pure = fs.readdirSync(SOURCE).filter((name) => name.endsWith(".js"))
const host = fs.readdirSync(path.join(SOURCE, "host")).map((name) => `host/${name}`)
const requires = (file) => [...code(file).matchAll(/require\("(.+?)"\)/g)].map(([, name]) => name)

describe("the shared folder", () => {
    it("is the same in each Spoon that uses it", () => {
        assert.deepEqual(outdated().map(({ file }) => path.relative(ROOT, file)), [], "run `npm run drawing`")
    })
    it("knows none of the Spoons", () => {
        for (const file of [...pure, ...host]) for (const { name } of findSpoons()) assert.equal(code(file).includes(name), false, `${file} names ${name}`)
    })
    it("touches Hammerspoon only in host/, whose files require nothing", () => {
        assert.ok(pure.length > 0 && host.length > 0)
        for (const file of pure) assert.doesNotMatch(code(file), /\bhs\.|\bHS[A-Z]\w+/, file)
        for (const file of host) assert.deepEqual(requires(file), [], file)
    })
    it("has a format that does not know the ready-made elements", () => {
        assert.deepEqual([requires("objects.js"), requires("elements.js")], [["./shapes.js"], ["./shapes.js"]])
    })
})

describe("the entry", () => {
    it("offers all that the page for authors names, and nothing else", () => {
        const page = fs.readFileSync(path.join(ROOT, "devdocs/drawing.md"), "utf8")
        const table = page.slice(page.indexOf("## What it offers"), page.indexOf("## What is in it")).split("\n").filter((row) => row.startsWith("| `"))
        const named = table.flatMap((row) => [...row.split("|")[1].matchAll(/`(\w+)`/g)].map(([, name]) => name))
        const entry = require("../../drawing/index.js")
        assert.deepEqual(Object.keys(entry).sort(), named.sort())
        for (const [name, value] of Object.entries(entry)) assert.notEqual(value, undefined, name)
    })
})

describe("the check of the copies", () => {
    it("finds one that was changed, one that is missing and one without a source", () => {
        const root = fs.mkdtempSync(path.join(os.tmpdir(), "drawing-"))
        try {
            fs.cpSync(SOURCE, path.join(root, "drawing"), { recursive: true })
            for (const spoon of USERS) fs.cpSync(path.join(ROOT, `${spoon}.spoon2/lib/drawing`), path.join(root, `${spoon}.spoon2/lib/drawing`), { recursive: true })
            assert.deepEqual(outdated(root), [])
            const copy = path.join(root, `${USERS[0]}.spoon2/lib/drawing`)
            fs.appendFileSync(path.join(copy, "shapes.js"), "// mine")
            fs.rmSync(path.join(copy, "objects.js"))
            fs.writeFileSync(path.join(copy, "old.js"), "")
            assert.deepEqual(outdated(root).map(({ file, wanted }) => [path.basename(file), wanted === null]).sort(), [["objects.js", false], ["old.js", true], ["shapes.js", false]])
        } finally {
            fs.rmSync(root, { recursive: true, force: true })
        }
    })
})
