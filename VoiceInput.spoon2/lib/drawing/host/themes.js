// A copy. Change drawing/host/themes.js and run `npm run drawing`.
// Where VS Code keeps its extensions, and the text of their files.

"use strict"

// Those of the person come last, since a later one goes before an earlier one.
const PLACES = [
    "/Applications/Visual Studio Code.app/Contents/Resources/app/extensions",
    "~/Applications/Visual Studio Code.app/Contents/Resources/app/extensions",
    "~/.vscode/extensions",
]

/** The folders of all extensions. */
const extensions = () => PLACES.filter((place) => hs.fs.isDirectory(place)).flatMap((place) => (hs.fs.list(place) ?? []).map((name) => `${place}/${name}`))

/** The text of a file, or null when there is none. */
const read = (path) => hs.fs.isFile(path) ? hs.fs.read(path) : null

module.exports = { extensions, read }
