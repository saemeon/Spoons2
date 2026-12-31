// The example in the documentation runs as it is written.

"use strict"

const { it } = require("node:test")
const assert = require("node:assert/strict")
const { readFileSync } = require("node:fs")
const { join } = require("node:path")
const { install, settle, ADDRESS, plexServer, qbittorrentServer } = require("./fake-hs.js")
const spoon = require("../../MediaStack.spoon2/init.js")

it("the example watches a series and tells the downloads", async () => {
    const source = readFileSync(join(__dirname, "../../MediaStack.spoon2/init.js"), "utf8")
    const example = source.split("@example\n")[1].split("*/")[0].replace(/^ \* ?/gm, "")
    const world = install({ [ADDRESS.plex]: plexServer(), [ADDRESS.qbittorrent]: qbittorrentServer() })
    world.keys[`MediaStack Plex ${ADDRESS.plex}`] = "t0k"
    const keys = {}, said = [], opened = []
    try {
        Object.assign(globalThis.hs, {
            spoons: { use: (name, { fn }) => { assert.equal(name, "MediaStack"); fn(spoon) } },
            hotkey: { bind: (_, key, run) => { keys[key] = run } },
            ui: { alert: (text) => ({ show: () => said.push(text) }) },
            urlevent: { openURL: (url) => opened.push(url) },
        })
        new Function("hs", example)(globalThis.hs)
        keys.w()
        await settle()
        keys.d()
        await settle()
        assert.match(opened[0], /metadata%2F15$/)
        assert.deepEqual(said, ["43 %  Debian\n99 %  Ubuntu"])
    } finally {
        world.remove()
    }
})
