// Made-up rows that use every field, for `demo()`.

"use strict"

/** @type {[string, string][]} */
const APPS = [["Safari", "com.apple.Safari"], ["System Settings", "com.apple.systempreferences"], ["Notes", "com.apple.Notes"], ["Calendar", "com.apple.iCal"], ["Mail", "com.apple.mail"], ["Preview", "com.apple.Preview"]]
/** @type {[string, string, string[]?][]} */
const COMMANDS = [
    ["Search Files", "Files", ["⌘", "P"]], ["Show Clipboard History", "Clipboard", ["⌘", "⇧", "V"]], ["Toggle Dark Mode", "System"], ["Open Recent Project", "Projects", ["⌃", "R"]],
    ["Move Window to the Left", "Windows", ["⌃", "⌥", "←"]], ["Move Window to the Right", "Windows", ["⌃", "⌥", "→"]], ["Lock Screen", "System"], ["Empty Trash", "System"], ["Take a Screenshot", "System", ["⌘", "⇧", "4"]],
]
/** @type {any[]} */
const all = [
    ...APPS.map(([label, app], index) => ({ label, icon: { app }, accessory: "Application", section: index < 2 ? "recently used" : "applications" })),
    ...COMMANDS.map(([label, description, keys]) => ({ label, description, keys, icon: { app: "com.apple.finder" }, accessory: "Command", section: "commands", enabled: label !== "Empty Trash" })),
]

/** Finds the letters of a text in a label, in their order. */
function match(text, label) {
    const positions = []
    let from = 0
    for (const letter of text.toLowerCase()) {
        const at = label.toLowerCase().indexOf(letter, from)
        if (at < 0) return null
        positions.push(at)
        from = at + 1
    }
    return positions
}

const PREFIX = "files "
const options = {
    title: "Rich Chooser", placeholder: "Search for apps and commands…",
    rows(text) {
        const typed = text.startsWith(PREFIX) ? text.slice(PREFIX.length) : text
        return all.map((row) => ({ ...row, positions: match(typed, row.label) })).filter((row) => row.positions)
    },
    hint: (text) => [PREFIX, ...all.map((row) => row.label)].find((name) => name.toLowerCase().startsWith(text.toLowerCase())),
    chips: (text) => text.startsWith(PREFIX) ? [{ from: 0, to: PREFIX.length - 1 }] : [],
    footer: (row) => ({ text: "Rich Chooser", buttons: [...row ? [{ id: "open", label: "Open", keys: ["↩"] }] : [], { id: "actions", label: "Actions", keys: ["⌘", "K"] }] }),
    onPick: (row, modifiers) => { hs.ui.alert([...modifiers, row.label].join(" + ")).duration(2).show() },
    onButton: (id, row) => { hs.ui.alert(`${id}: ${row?.label ?? "nothing"}`).duration(2).show() },
}

module.exports = { options, match }
