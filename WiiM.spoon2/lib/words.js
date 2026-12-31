// The words of the state and of the commands, with a label to show for each and the speaker's own
// number. Pure: it never touches `hs`.

"use strict"

/** The inputs, by the speaker's own word. */
const INPUTS = { wifi: "Wi-Fi", bluetooth: "Bluetooth", "line-in": "Line In", optical: "Optical", HDMI: "HDMI", udisk: "USB Disk" }

// The state has other numbers than the command that sets it. "shuffleOnce" can only be read.
const REPEATS = {
    off: { label: "Off", state: 4, command: 0 },
    all: { label: "Repeat All", state: 0, command: -1 },
    one: { label: "Repeat One", state: 1, command: 1 },
    shuffle: { label: "Shuffle", state: 2, command: 2 },
    shuffleOnce: { label: "Shuffle Once", state: 3, command: undefined },
}

// Other models have outputs that WiiM's document has no number for.
const OUTPUTS = {
    optical: { label: "Optical", state: 1, command: 1 },
    lineOut: { label: "Line Out", state: 2, command: 2 },
    coaxial: { label: "Coaxial", state: 3, command: 3 },
}

/** Only the labels of a table, by word. */
const labels = (table) => Object.fromEntries(Object.entries(table).map(([word, { label }]) => [word, label]))

module.exports = { INPUTS, REPEATS, OUTPUTS, labels }
