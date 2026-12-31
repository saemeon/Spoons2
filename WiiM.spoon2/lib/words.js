// The words of the state and of the commands, with a label to show for each and the speaker's own
// number. Pure: it never touches `hs`.

"use strict"

/** The inputs, by the speaker's own word. */
const INPUTS = { wifi: "Wi-Fi", bluetooth: "Bluetooth", "line-in": "Line In", optical: "Optical", HDMI: "HDMI", udisk: "USB Disk" }

// The number of the state also sets it. WiiM's document has others for setting (off 0, all -1), but a
// WiiM Pro Plus takes 0 as "all" and answers -1 with -1.
const REPEATS = {
    off: { label: "Off", number: 4 },
    all: { label: "Repeat All", number: 0 },
    one: { label: "Repeat One", number: 1 },
    shuffle: { label: "Shuffle", number: 2 },
    shuffleOnce: { label: "Shuffle Once", number: 3 },
}

// Other models have outputs that WiiM's document has no number for.
const OUTPUTS = {
    optical: { label: "Optical", number: 1 },
    lineOut: { label: "Line Out", number: 2 },
    coaxial: { label: "Coaxial", number: 3 },
}

/** Only the labels of a table, by word. */
const labels = (table) => Object.fromEntries(Object.entries(table).map(([word, { label }]) => [word, label]))

module.exports = { INPUTS, REPEATS, OUTPUTS, labels }
