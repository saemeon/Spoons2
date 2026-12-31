#!/usr/bin/env node
// Copies the shared folder drawing/ into `lib/drawing/` of each Spoon that uses it. A Spoon is
// installed alone, so it cannot use a file outside its own directory.
//
// Usage: npm run drawing          makes the copies
//        npm run drawing:check    only says which are out of date

"use strict"

const fs = require("node:fs")
const path = require("node:path")

const ROOT = path.join(__dirname, "..")
const SOURCE = "drawing"

/** The Spoons that have a copy. */
const USERS = ["CanvasElements", "KeyPanel", "RichChooser", "ScreenEffects", "VoiceInput"]

/** The Spoons that have themes. The others do not get these files. */
const THEMED = ["KeyPanel", "RichChooser", "VoiceInput"]
const THEMES = ["themes.js", "theming.js", "vscode.js", path.join("host", "themes.js")]

const scriptsIn = (dir) => fs.existsSync(dir)
    ? fs.readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((name) => name.endsWith(".js")).sort()
    : []

const read = (file) => fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null

/** A file as it stands in a Spoon: the source, with a line above it that says so. */
const copyOf = (name, root = ROOT) => `// A copy. Change ${SOURCE}/${name.split(path.sep).join("/")} and run \`npm run drawing\`.\n${read(path.join(root, SOURCE, name))}`

/**
 * The copies that differ from the source, are missing, or have none.
 * @param {string} [root]
 * @returns {{ file: string, wanted: string | null }[]}
 */
function outdated(root = ROOT) {
    const names = scriptsIn(path.join(root, SOURCE))
    return USERS.flatMap((spoon) => {
        const dir = path.join(root, `${spoon}.spoon2`, "lib", SOURCE)
        const wanted = names.filter((name) => !THEMES.includes(name) || THEMED.includes(spoon)).map((name) => ({ file: path.join(dir, name), wanted: copyOf(name, root) }))
        const left = scriptsIn(dir).map((name) => path.join(dir, name)).filter((file) => !wanted.some((one) => one.file === file)).map((file) => ({ file, wanted: null }))
        return [...wanted, ...left].filter((one) => read(one.file) !== one.wanted)
    })
}

function main() {
    const found = outdated()
    const named = found.map(({ file }) => path.relative(ROOT, file))
    if (process.argv.includes("--check")) {
        if (!found.length) return
        console.error(`These copies are out of date. Run \`npm run drawing\`:\n${named.map((name) => `  ${name}`).join("\n")}`)
        process.exitCode = 1
        return
    }
    for (const [index, { file, wanted }] of found.entries()) {
        if (wanted === null) {
            // Its built declaration goes with it.
            for (const old of [file, file.replace(/\.js$/, ".d.ts")]) fs.rmSync(old, { force: true })
        } else {
            fs.mkdirSync(path.dirname(file), { recursive: true })
            fs.writeFileSync(file, wanted)
        }
        console.log(`${wanted === null ? "Removed" : "Copied"} ${named[index]}`)
    }
}

if (require.main === module) main()

module.exports = { outdated, USERS }
