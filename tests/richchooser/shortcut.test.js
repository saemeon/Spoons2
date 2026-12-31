"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { parse } = require("../../RichChooser.spoon2/lib/shortcut.js")

describe("a shortcut", () => {
    it("is read from symbols or names, in any order", () => {
        assert.deepEqual(parse(["⌘", "K"]), { mods: ["cmd"], key: "k" })
        assert.deepEqual(parse(["⇧", "⌃", "↩"]), { mods: ["ctrl", "shift"], key: "return" })
        assert.deepEqual(parse(["Shift", "cmd", "delete"]), { mods: ["shift", "cmd"], key: "delete" })
        assert.deepEqual(parse(["F5"]), { mods: [], key: "f5" })
    })
    it("is none when the search field needs the key", () => {
        for (const keys of [["↩"], ["K"], ["⇧", "K"], ["⎋"]]) assert.equal(parse(keys), null, keys.join())
    })
    it("is none without exactly one key", () => {
        for (const keys of [undefined, [], ["⌘"], ["⌘", "K", "S"], "⌘K", [null, "⌘"]]) assert.equal(parse(keys), null)
    })
})
