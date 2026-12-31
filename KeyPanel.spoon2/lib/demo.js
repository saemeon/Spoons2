// Made-up rows that use every field, for `demo()`.

"use strict"

const MEDIA = [
    { label: "Previous", key: "s", icon: { symbol: "backward.fill" }, stay: true },
    { label: "Pause", key: "d", icon: { symbol: "pause.fill" }, stay: true },
    { label: "Next", key: "f", icon: { symbol: "forward.fill" }, stay: true },
    { label: "Quieter", key: "j", icon: { symbol: "speaker.wave.1.fill" }, stay: true, repeat: true },
    { label: "Louder", key: "k", icon: { symbol: "speaker.wave.3.fill" }, stay: true, repeat: true },
]

const HOME = [
    { label: "Media", key: "m", icon: { symbol: "play.fill" }, description: "Five keys", leads: true },
    { label: "Safari", icon: { app: "com.apple.Safari" }, description: "Browser" },
    { label: "Notes", icon: { app: "com.apple.Notes" } },
    { label: "Mail", icon: { app: "com.apple.mail" }, description: "No key: disabled", enabled: false },
    { label: "Settings", icon: { symbol: "gearshape" } },
    { label: "Lock Screen", icon: { symbol: "lock" } },
]

/**
 * The demo's options. They need the panel that is made from them, to show other rows in it.
 * @param {() => any} panel
 */
function optionsFor(panel) {
    let volume = 35
    let inMedia = false

    const home = () => {
        inMedia = false
        panel().update({ title: "Key Panel", lines: [], rows: HOME }).select(0)
    }
    const media = () => {
        inMedia = true
        panel().update({ title: "Media", lines: [`Volume: ${volume}`], rows: MEDIA }).select(1)
    }

    return {
        title: "Key Panel",
        rows: HOME,
        onPick(row) {
            if (row.leads) return media()
            if (row.repeat) {
                volume = Math.max(0, Math.min(100, volume + (row.key === "k" ? 5 : -5)))
                return panel().update({ lines: [`Volume: ${volume}`] })
            }
            hs.ui.alert(row.label).duration(1).show()
        },
        onBack: () => inMedia ? home() : panel().hide(),
    }
}

module.exports = { optionsFor }
