// The search field: a Hammerspoon Chooser that is clear and shows no rows. It keeps the keyboard,
// the caret and input methods, and tells which row the arrow keys are on. Everything that is odd
// about `hs.chooser` is in this file.

"use strict"

// What the native field has left of its text: a margin, the magnifying glass, a gap. Read off
// pictures at sizes 13 and 18.
const GLASS = { left: 28, perSize: 0.95 }

/**
 * @typedef {object} Events
 * @property {(text: string) => void} onText The person typed
 * @property {(index: number) => void} onHighlight The highlight is on another row
 * @property {(index: number) => void} onPick Return; the field is closed already
 * @property {() => void} onDismiss Escape, or a click elsewhere; the field is closed already
 * @property {() => void} onClose It closed, for whatever reason. Comes before the two above
 */

/** @param {Events} events */
function createField(events) {
    const native = hs.chooser.create()
    /** @type {{ text: string, valid: boolean, index: number }[]} */
    let choices = []
    // The highlighted row. The native one goes back to the first at every change.
    let selected = 0
    // The text that the native field had when we last knew.
    let known = ""
    // Set while we change the native field ourselves: what it reports then is not the person.
    let silent = false
    // The text to set once the native field is ready for it.
    /** @type {string | null} */
    let waiting = null
    /** @type {HSTimer | null} */
    let timer = null

    /** Changes the native field, and puts its highlight back. */
    function quietly(change) {
        silent = true
        try {
            change()
            if (native.selectedRow !== selected) native.selectedRow = selected
        } finally { silent = false }
    }

    function highlight(index) {
        if (index === selected || !choices[index]) return
        selected = index
        quietly(() => {})
        events.onHighlight(index)
    }

    function putText(text) {
        if (text === known) return
        known = text
        quietly(() => {
            native.query = text
            // Setting the text filters the rows, which is not wanted.
            native.refreshChoices()
        })
    }

    function stopWaiting() {
        timer?.stop()
        timer = null
        waiting = null
    }

    native.visibleRows = 0
    native.placeholder = ""
    native.setChoices(() => choices)
    native.onSelectionChange = (_, choice) => {
        // Typing sends the native highlight to the first of the old rows, before it tells the text.
        if (silent || !choice || native.query !== known) return
        highlight(/** @type {any} */ (choice).index)
    }
    native.onQueryChange = (text) => {
        stopWaiting()
        known = text
        quietly(() => {})
        events.onText(text)
    }
    native.onHide = () => {
        stopWaiting()
        events.onClose()
    }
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
            // Without the line below the field, which is there as soon as there are rows.
            const h = (native.frame?.h ?? 0) - (choices.length ? 1 : 0)
            const x = frame.x + look.fieldPadding - left
            const y = Math.round(frame.y + (frame.h - h) / 2)
            native.frame = new HSRect(x, y, frame.w - 2 * look.fieldPadding + left + 16, 0)
        },

        /** Hands the rows over, so that the arrow keys know them. */
        setRows(rows, index) {
            choices = rows.map((row, place) => ({ text: row.label, valid: row.enabled !== false, index: place }))
            selected = index
            quietly(() => native.refreshChoices())
        },

        setText(text) {
            if (waiting === null) putText(text)
            else waiting = text
        },

        /** Moves the highlight as an arrow key would: it is reported. */
        highlight,

        /** Picks a row as Return would. One that is not enabled stays unpicked and the field open. */
        pick(index) { native.select(/** @type {any} */ (index)) },

        /**
         * Opens it with a text. The native field selects a text that it has when it opens, and the
         * next key would replace it. So it opens empty and gets the text right after.
         */
        show(text = "") {
            stopWaiting()
            putText("")
            waiting = text
            timer = hs.timer.doAfter(0, () => {
                const late = waiting ?? ""
                stopWaiting()
                putText(late)
            })
            quietly(() => native.show())
        },

        /** Closes it. Only `onClose` is told. */
        hide() { native.hide() },
    }
}

module.exports = { createField }
