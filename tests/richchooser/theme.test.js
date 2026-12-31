"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { lookFromTheme, themeNames, contrast } = require("../../RichChooser.spoon2/lib/theme.js")
const { resolve } = require("../../RichChooser.spoon2/lib/looks.js")

// Two extensions: one as VS Code has them, with a name for translations, and one of a person.
const FILES = {
    "/app/one/package.json": JSON.stringify({ contributes: { themes: [
        { id: "Night", label: "%night%", uiTheme: "vs-dark", path: "./themes/night.json" },
        { id: "Day", label: "Day", uiTheme: "vs", path: "./themes/day.json" },
    ] } }),
    "/app/one/package.nls.json": '{ "night": "Night Sky" }',
    "/app/one/themes/base.json": '{ "colors": { "quickInput.background": "#101010", "foreground": "#eee" } }',
    "/app/one/themes/night.json": `{
        // A comment, "with quotes", and an address in a text
        "$schema": "vscode://schemas/color-theme",
        "include": "./base.json", /* and
        another */
        "colors": { "quickInput.background": "#202020", "list.activeSelectionBackground": "#0060C0", "list.highlightForeground": "#0060C1", "input.background": null, },
    }`,
    "/app/one/themes/day.json": '{ "colors": { "editor.background": "#FFFFFF", "editor.foreground": "#222222", "descriptionForeground": "#FAFAFA", "list.hoverBackground": "#00000010" } }',
    "/app/two/package.json": '{ "contributes": { "commands": [] } }',
    "/mine/new/package.json": JSON.stringify({ contributes: { themes: [{ label: "Day", uiTheme: "vs", path: "day.json" }] } }),
    "/mine/new/day.json": '{ "colors": { "editor.background": "#FFFFF0" } }',
    "/loop.json": '{ "include": "loop.json" }',
    "/broken.json": "<plist>",
}
const from = (...folders) => ({ extensions: () => folders, read: (path) => FILES[path] ?? null })
const files = from("/app/one", "/app/two")
const colorsOf = (name, given = files) => resolve(lookFromTheme(name, "compact", given), "light").colors

describe("a theme", () => {
    it("is found by its id or the name that is shown, in any case", () => {
        for (const name of ["Night", "night sky"]) assert.equal(colorsOf(name).background, "#202020")
        assert.deepEqual(themeNames(files), [{ name: "Day", type: "light" }, { name: "Night Sky", type: "dark" }])
    })
    it("of a person goes before one of VS Code", () => {
        assert.equal(colorsOf("Day", from("/app/one", "/mine/new")).background, "#FFFFF0")
        assert.equal(themeNames(from("/app/one", "/mine/new")).length, 2)
    })
    it("is read with comments, commas at the end and the file that it includes", () => {
        const { background, text, selection, field } = colorsOf("/app/one/themes/night.json")
        assert.deepEqual([background, text, selection, field], ["#202020", "#EEEEEE", "#0060C0", "#202020"])
    })
    it("stays as it is when macOS is light or dark, or has one for each", () => {
        const one = lookFromTheme("Night", "compact", files)
        assert.deepEqual(resolve(one, "light").colors, resolve(one, "dark").colors)
        const both = lookFromTheme({ dark: "Night", light: "Day" }, "standard", files)
        assert.deepEqual(["dark", "light"].map((appearance) => resolve(both, /** @type {any} */ (appearance)).colors.background), ["#202020", "#FFFFFF"])
        assert.equal(resolve(both, "dark").fieldHeight, resolve("standard", "dark").fieldHeight)
        assert.equal(resolve(both, "dark").menu.colors.background, "#202020")
    })
    it("gets a text that can be read where its own cannot", () => {
        const night = colorsOf("Night")
        // Blue on blue: the letters take the colour of the text.
        assert.deepEqual([night.selectedText, night.selectedMatch], ["#EEEEEE", "#EEEEEE"])
        const day = colorsOf("Day")
        assert.notEqual(day.dim, "#FAFAFA")
        assert.ok(contrast(day.dim, day.background) >= 3)
    })
    it("says what is wrong", () => {
        assert.throws(() => colorsOf("Nope"), /no theme "Nope".*one of: Day, Night Sky/)
        assert.throws(() => colorsOf("Nope", from()), /VS Code was not found/)
        assert.throws(() => colorsOf("/none.json"), /cannot be read/)
        assert.throws(() => colorsOf("/broken.json"), /not a theme in JSON/)
        assert.throws(() => colorsOf("/loop.json"), /includes itself/)
        assert.throws(() => lookFromTheme(/** @type {any} */ ({ dark: "Night" }), "compact", files), /{ dark, light }/)
    })
})
