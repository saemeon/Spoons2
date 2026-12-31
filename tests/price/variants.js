// What is measured: a small layout, and one thing more at a time. Pure, so that a test can draw them all.

"use strict"

const LABEL = { text: "label", size: "labelSize" }
const SELECTION = { when: "selected", fill: "selection", radius: "rowRadius" }
const ALPHA = "abcdefghij"

/** A layout with a highlight and labels, and nothing else. */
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
 * Each has a name, a layout and the state. The others are compared with "small".
 * @type {{ name: string, layout: any, theme?: any, rows?: any[], state?: any, menu?: boolean, fresh?: boolean }[]}
 */
const variants = [
    { name: "small", layout: SMALL },
    { name: "a shadow", layout: { ...SMALL, shadow: 26 } },
    { name: "a gradient behind", layout: SMALL, theme: { colors: { background: ["#1C1C1F", "#3A2A1A"] } } },
    { name: "header: logo and title", layout: { ...SMALL, headerHeight: 28, layers: ["panel", "header", "rows"] }, state: { title: STATE.title, logo: STATE.logo } },
    { name: "a placeholder", layout: { ...SMALL, layers: ["panel", "placeholder", "rows"] }, state: { placeholder: "Search" } },
    { name: "a completion and a tint", layout: { ...SMALL, layers: ["panel", "chips", "hint", "rows"] }, state: { text: "ro", hint: "w", chips: [{ from: 0, to: 2 }] } },
    { name: "a divider", layout: { ...SMALL, layers: ["panel", "divider", "rows"] } },
    { name: "a scroll bar", layout: { ...SMALL, layers: ["panel", "rows", "scrollbar"] } },
    { name: "headings of sections", layout: { ...SMALL, headingHeight: 28, layers: ["panel", "headings", "rows"] }, rows: rowsWith((index) => ({ section: `Section ${index >> 2}` })) },
    { name: "footer: text, 2 buttons", layout: { ...SMALL, footerHeight: 40, layers: ["panel", "rows", "footer"] }, state: { footer: STATE.footer } },
    { name: "layers with nothing in them", layout: { ...SMALL, layers: ["panel", "header", "fieldSlots", "chips", "placeholder", "hint", "empty", "headings", "rows", "footer"] } },
    { name: "rows: an app icon", layout: { ...SMALL, row: { slots: [{ image: "icon", size: "iconSize", gap: 10 }, { lines: [[LABEL]] }] } }, rows: rowsWith((index) => ({ icon: { app: APPS[index % 5] } })) },
    { name: "rows: a symbol", layout: { ...SMALL, row: { slots: [{ image: "icon", size: "iconSize", gap: 10 }, { lines: [[LABEL]] }] } }, rows: rowsWith(() => ({ icon: { symbol: "star" } })) },
    { name: "rows: a description", layout: { ...SMALL, row: { slots: [{ lines: [[LABEL, { text: "description", size: 12.5, color: "dim", gap: 8 }]] }] } }, rows: rowsWith(() => ({ description: "Folder" })) },
    { name: "rows: a text at the right", layout: { ...SMALL, ...slots({ text: "accessory", size: 12.5, color: "dim" }) }, rows: rowsWith(() => ({ accessory: "Application" })) },
    { name: "rows: 2 key caps", layout: { ...SMALL, ...slots({ keys: "keys" }) }, rows: rowsWith(() => ({ keys: ["⌘", "K"] })) },
    { name: "rows: a badge", layout: { ...SMALL, ...slots({ badge: "badge" }) }, rows: rowsWith(() => ({ badge: "New" })) },
    { name: "rows: 3 matched letters", layout: { ...SMALL, row: { slots: [{ lines: [[{ ...LABEL, matched: true }]] }] } }, rows: rowsWith(() => ({ positions: [0, 4, 11] })) },
    { name: "the menu with 4 actions", layout: SMALL, menu: true },
    { name: "5 rows more", layout: { ...SMALL, listHeight: 600 } },
    { name: "layout large, all used", layout: "large", rows: rowsWith(full), state: STATE },
    { name: "layout compact, all used", layout: "compact", rows: rowsWith(full), state: STATE },
    { name: "layout standard, all used", layout: "standard", rows: rowsWith(full), state: STATE },
    // As when each letter brings other rows: no label was ever drawn before.
    { name: "small, all labels new", layout: SMALL, fresh: true },
    { name: "standard, all labels new", layout: "standard", rows: rowsWith((index) => ({ ...full(index), positions: [0, 4, 11] })), state: STATE, fresh: true },
]

/** What the layers need, as chooser.js gives it. */
const stateOf = ({ rows, state }) => ({
    text: "", rows: rows ?? rowsWith(), selected: 0, scroll: 0, hovered: -1, hoveredButton: null, hint: "", chips: [],
    title: "", logo: null, placeholder: "", empty: "", footer: null, fieldButtons: [], origin: null, ...state,
})

module.exports = { variants, stateOf }
