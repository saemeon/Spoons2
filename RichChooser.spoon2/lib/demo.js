// Made-up rows that use every field, for `demo()`.

"use strict"

/** @type {[string, string][]} */
const APPS = [
    ["Safari", "com.apple.Safari"],
    ["System Settings", "com.apple.systempreferences"],
    ["Notes", "com.apple.Notes"],
    ["Calendar", "com.apple.iCal"],
    ["Mail", "com.apple.mail"],
    ["Preview", "com.apple.Preview"],
]
/** @type {[string, string, string[]?][]} */
const COMMANDS = [
    ["Search Files", "Files", ["⌘", "P"]],
    ["Show Clipboard History", "Clipboard", ["⌘", "⇧", "V"]],
    ["Toggle Dark Mode", "System"],
    ["Open Recent Project", "Projects", ["⌃", "R"]],
    ["Move Window to the Left", "Windows", ["⌃", "⌥", "←"]],
    ["Move Window to the Right", "Windows", ["⌃", "⌥", "→"]],
    ["Lock Screen", "System"],
    ["Empty Trash", "System"],
    ["Take a Screenshot", "System", ["⌘", "⇧", "4"]],
]

const apps = APPS.map(([label, app], index) => ({
    label, icon: { app }, accessory: "Application", section: index < 2 ? "recently used" : "applications",
}))
const commands = COMMANDS.map(([label, description, keys]) => ({
    label, description, keys, icon: { app: "com.apple.finder" }, accessory: "Command", section: "commands",
    enabled: label !== "Empty Trash",
}))
/** @type {any[]} */
const all = [...apps, ...commands]

/** Finds the letters of a text in a label, in their order. Null when one is missing. */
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

// Typed in front, it is tinted.
const PREFIX = "files "
const typedIn = (text) => text.startsWith(PREFIX) ? text.slice(PREFIX.length) : text

const say = (text) => { hs.ui.alert(text).duration(2).show() }

const options = {
    title: "Rich Chooser",
    logo: { symbol: "sparkles" },
    placeholder: "Search for apps and commands…",
    rows: (text) => all.map((row) => ({ ...row, positions: match(typedIn(text), row.label) })).filter((row) => row.positions),
    hint: (text) => [PREFIX, ...all.map((row) => row.label)].find((name) => name.toLowerCase().startsWith(text.toLowerCase())),
    chips: (text) => text.startsWith(PREFIX) ? [{ from: 0, to: PREFIX.length - 1 }] : [],
    footer: (row) => ({
        text: "Rich Chooser",
        buttons: [
            ...row ? [{ id: "open", label: "Open", keys: ["↩"] }] : [],
        ],
    }),
    actions: (row) => [
        { id: "open", label: `Open ${row.label}`, icon: row.icon, section: "open" },
        { id: "copy", label: "Copy Name", icon: { symbol: "doc.on.doc" }, keys: ["⌥", "C"], section: "more" },
        { id: "favourite", label: "Add to Favourites", icon: { symbol: "star" }, section: "more" },
        { id: "delete", label: "Move to Trash", icon: { symbol: "trash" }, section: "end", enabled: false },
    ],
    onPick: (row, modifiers) => say([...modifiers, row.label].join(" + ")),
    onAction: (id, row) => say(`${id}: ${row.label}`),
    onButton: (id, row) => say(`${id}: ${row?.label ?? "nothing"}`),
}

module.exports = { options, match }
