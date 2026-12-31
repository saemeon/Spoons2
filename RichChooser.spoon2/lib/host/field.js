// The search field: a Hammerspoon Chooser that is clear and shows no rows. It keeps the keyboard,
// the caret and input methods, and tells which row the arrow keys are on. Everything that is odd
// about `hs.chooser` is in this file.

"use strict"

// What the native field has left of its text: a margin, the magnifying glass, a gap. Its text is
// `drop` points lower than one centred by us. Read off pictures at sizes 13 and 18.
const GLASS = { left: 28, perSize: 0.95, drop: 1 }

/**
 * @typedef {object} Events
 * @property {(text: string) => void} onText The person typed
 * @property {(index: number) => void} onHighlight An arrow key moved the highlight
 * @property {(index: number) => void} onPick Return; the field is closed already
 * @property {() => void} onDismiss Escape, or a click elsewhere; the field is closed already
 * @property {() => void} onClose It closed, for whatever reason. Comes before the two above
 */

/** @param {Events} events */
function createField(events) {
    const native = hs.chooser.create()
    /** @type {{ text: string, valid: boolean, index: number }[]} */
    let choices = []
    // Set while we change the native rows ourselves: what it reports then is not the person.
    let silent = false

    function silently(run) {
        silent = true
        try { run() } finally { silent = false }
    }

    native.visibleRows = 0
    native.placeholder = ""
    native.setChoices(() => choices)
    native.onQueryChange = (text) => events.onText(text)
    native.onSelectionChange = (_, choice) => { if (!silent && choice) events.onHighlight(/** @type {any} */ (choice).index) }
    native.onHide = () => events.onClose()
    native.onSelect = (choice) => {
        if (choice) events.onPick(/** @type {any} */ (choice).index)
        else events.onDismiss()
    }

    return {
        /**
         * Puts the field over a frame drawn by us, with its text where ours would be.
         * @param {{ x: number, y: number, w: number, h: number }} frame On the screen
         * @param {any} look
         */
        place(frame, look) {
            const clear = HSColor.rgb(0, 0, 0, 0)
            native.querySize = look.fieldSize
            native.backgroundColor = clear
            native.placeholderColor = clear
            native.queryColor = HSColor.hex(look.colors.text)
            const left = GLASS.left + GLASS.perSize * look.fieldSize
            // Without the line below the field.
            const h = (native.frame?.h ?? 0) - 1
            const x = frame.x + look.fieldPadding - left
            const y = Math.round(frame.y + (frame.h - h) / 2) - GLASS.drop
            native.frame = new HSRect(x, y, frame.w - 2 * look.fieldPadding + left + 16, 0)
        },

        /** Hands the rows over, so that the arrow keys know them. */
        setRows(rows, selected) {
            choices = rows.map((row, index) => ({ text: row.label, valid: row.enabled !== false, index }))
            silently(() => {
                native.refreshChoices()
                native.selectedRow = selected
            })
        },

        setText(text) {
            silently(() => {
                native.query = text
                // Setting the text filters the rows, which is not wanted.
                native.refreshChoices()
            })
        },

        /** Moves the highlight as an arrow key would: it is reported. */
        highlight(index) { native.selectedRow = index },

        /** Picks a row as Return would. One that is not enabled stays unpicked and the field open. */
        pick(index) { native.select(/** @type {any} */ (index)) },

        show() { silently(() => native.show()) },

        /** Closes it. Only `onClose` is told. */
        hide() { native.hide() },
    }
}

module.exports = { createField }
