"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { themeNames, contrast } = require("../../RichChooser.spoon2/lib/vscode.js")
const { resolve, themeNames: allNames } = require("../../RichChooser.spoon2/lib/looks.js")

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
const colorsOf = (theme, given = files) => resolve({ theme }, "light", given).colors

describe("a theme for VS Code", () => {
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
        const at = (theme, appearance) => resolve({ theme }, appearance, files)
        assert.deepEqual(at("Night", "light").colors, at("Night", "dark").colors)
        const both = { dark: "Night", light: "Day" }
        assert.deepEqual([at(both, "dark").colors.background, at(both, "light").colors.background], ["#202020", "#FFFFFF"])
        assert.equal(at(both, "dark").menu.colors.background, "#202020")
    })
    it("comes after those of our own, and another can extend it", () => {
        assert.deepEqual(allNames(files).map(({ name, type }) => `${name} ${type}`), ["Amber both", "Violet both", "Graphite both", "Day light", "Night Sky dark"])
        const { background, text } = colorsOf({ extends: "Night", colors: { text: "#ABCDEF" } })
        assert.deepEqual([background, text], ["#202020", "#ABCDEF"])
    })
    it("is found beside an extension whose files are broken", () => {
        const broken = { "/bad/package.json": '{ "themes" oops', "/odd/package.json": '{ "contributes": { "themes": [{ "label": "No path" }] } }' }
        const given = { extensions: () => ["/bad", "/odd", "/app/one"], read: (path) => broken[path] ?? files.read(path) }
        assert.deepEqual(themeNames(given).map(({ name }) => name), ["Day", "Night Sky"])
        assert.equal(colorsOf("Night", given).background, "#202020")
    })
    it("is read once", () => {
        let count = 0
        const counting = { ...files, read: (path) => { count++; return files.read(path) } }
        colorsOf("Night", counting)
        const first = count
        colorsOf("Night", counting)
        assert.ok(first > 0 && count === first)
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
        assert.throws(() => colorsOf("Nope"), /no theme "Nope".*one of: Amber, Violet, Graphite, Day, Night Sky/)
        assert.throws(() => colorsOf("Nope", from()), /one of: Amber, Violet, Graphite$/)
        assert.throws(() => colorsOf("/none.json"), /cannot be read/)
        assert.throws(() => colorsOf("/broken.json"), /not a theme in JSON/)
        assert.throws(() => colorsOf("/loop.json"), /includes itself/)
    })
})
