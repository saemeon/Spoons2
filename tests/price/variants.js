// What is measured: a small look, and one thing more at a time. Pure, so that a test can draw them all.

"use strict"

const LABEL = { text: "label", size: "labelSize" }
const SELECTION = { when: "selected", fill: "selection", radius: "rowRadius" }
const ALPHA = "abcdefghij"

/** A look with a highlight and labels, and nothing else. */
const SMALL = {
    extends: "standard", shadow: 0, headerHeight: 0, footerHeight: 0, headingHeight: 0,
    layers: ["panel", "rows"],
    row: { behind: [SELECTION], slots: [{ lines: [[LABEL]] }] },
}
const APPS = ["com.apple.Safari", "com.apple.finder", "com.apple.mail", "com.apple.Notes", "com.apple.iCal"]
const BUTTONS = [{ id: 1, label: "Open", keys: ["↩"] }, { id: 2, label: "Actions", keys: ["⌘", "K"] }]

const slots = (...more) => ({ row: { slots: [{ lines: [[LABEL]] }, ...more] } })
const rowsWith = (fields) => Array.from({ length: 30 }, (_, index) => ({ label: `Row number ${index} ${ALPHA}`, ...fields?.(index) }))
const full = (index) => ({ icon: { app: APPS[index % 5] }, description: "Folder", keys: ["⌘", "K"], section: `Section ${index >> 2}` })
const STATE = { title: "Rich Chooser", logo: { symbol: "sparkles" }, placeholder: "Search", footer: { text: "30 rows", buttons: BUTTONS } }

/**
 * Each has a name, a look and the state. The others are compared with "small".
 * @type {{ name: string, look: any, rows?: any[], state?: any, menu?: boolean, fresh?: boolean }[]}
 */
const variants = [
    { name: "small", look: SMALL },
    { name: "a shadow", look: { ...SMALL, shadow: 26 } },
    { name: "a gradient behind", look: { ...SMALL, colors: { background: ["#1C1C1F", "#3A2A1A"] } } },
    { name: "header: logo and title", look: { ...SMALL, headerHeight: 28, layers: ["panel", "header", "rows"] }, state: { title: STATE.title, logo: STATE.logo } },
    { name: "a placeholder", look: { ...SMALL, layers: ["panel", "placeholder", "rows"] }, state: { placeholder: "Search" } },
    { name: "a completion and a tint", look: { ...SMALL, layers: ["panel", "chips", "hint", "rows"] }, state: { text: "ro", hint: "w", chips: [{ from: 0, to: 2 }] } },
    { name: "a divider", look: { ...SMALL, layers: ["panel", "divider", "rows"] } },
    { name: "a scroll bar", look: { ...SMALL, layers: ["panel", "rows", "scrollbar"] } },
    { name: "headings of sections", look: { ...SMALL, headingHeight: 28, layers: ["panel", "headings", "rows"] }, rows: rowsWith((index) => ({ section: `Section ${index >> 2}` })) },
    { name: "footer: text, 2 buttons", look: { ...SMALL, footerHeight: 40, layers: ["panel", "rows", "footer"] }, state: { footer: STATE.footer } },
    { name: "layers with nothing in them", look: { ...SMALL, layers: ["panel", "header", "fieldSlots", "chips", "placeholder", "hint", "empty", "headings", "rows", "footer"] } },
    { name: "rows: an app icon", look: { ...SMALL, row: { slots: [{ image: "icon", size: "iconSize", gap: 10 }, { lines: [[LABEL]] }] } }, rows: rowsWith((index) => ({ icon: { app: APPS[index % 5] } })) },
    { name: "rows: a symbol", look: { ...SMALL, row: { slots: [{ image: "icon", size: "iconSize", gap: 10 }, { lines: [[LABEL]] }] } }, rows: rowsWith(() => ({ icon: { symbol: "star" } })) },
    { name: "rows: a description", look: { ...SMALL, row: { slots: [{ lines: [[LABEL, { text: "description", size: 12.5, color: "dim", gap: 8 }]] }] } }, rows: rowsWith(() => ({ description: "Folder" })) },
    { name: "rows: a text at the right", look: { ...SMALL, ...slots({ text: "accessory", size: 12.5, color: "dim" }) }, rows: rowsWith(() => ({ accessory: "Application" })) },
    { name: "rows: 2 key caps", look: { ...SMALL, ...slots({ keys: "keys" }) }, rows: rowsWith(() => ({ keys: ["⌘", "K"] })) },
    { name: "rows: a badge", look: { ...SMALL, ...slots({ badge: "badge" }) }, rows: rowsWith(() => ({ badge: "New" })) },
    { name: "rows: 3 matched letters", look: { ...SMALL, row: { slots: [{ lines: [[{ ...LABEL, matched: true }]] }] } }, rows: rowsWith(() => ({ positions: [0, 4, 11] })) },
    { name: "the menu with 4 actions", look: SMALL, menu: true },
    { name: "5 rows more", look: { ...SMALL, listHeight: 600 } },
    { name: "look large, all used", look: "large", rows: rowsWith(full), state: STATE },
    { name: "look compact, all used", look: "compact", rows: rowsWith(full), state: STATE },
    { name: "look standard, all used", look: "standard", rows: rowsWith(full), state: STATE },
    // As when each letter brings other rows: no label was ever drawn before.
    { name: "small, all labels new", look: SMALL, fresh: true },
    { name: "standard, all labels new", look: "standard", rows: rowsWith((index) => ({ ...full(index), positions: [0, 4, 11] })), state: STATE, fresh: true },
]

/** What the layers need, as chooser.js gives it. */
const stateOf = ({ rows, state }) => ({
    text: "", rows: rows ?? rowsWith(), selected: 0, scroll: 0, hovered: -1, hoveredButton: null, hint: "", chips: [],
    title: "", logo: null, placeholder: "", empty: "", footer: null, fieldButtons: [], origin: null, ...state,
})

module.exports = { variants, stateOf }
