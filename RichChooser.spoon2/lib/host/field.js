// The search field: a Hammerspoon Chooser that is clear and shows no rows. It keeps the keyboard,
// the caret and input methods, and tells which row the arrow keys are on. Everything that is odd
// about `hs.chooser` is in this file.

"use strict"

// What the native field has left of its text: 16 of margin, the magnifying glass, a gap of 10, and 2 in the
// field itself. The glass has steps of its own, here for the sizes of a text from 9 on: read from the
// same bar, built in Swift (macOS 27.2).
const BESIDE = 28
const SMALLEST = 9
const GLASS = [
    7.5, 8.5, 9.5, 10, 11, 12.5, 13.5, 14.5, 15, 16, 18, 18.5, 19.5, 20.5, 21, 23, 23.5, 24.5, 25.5, 26,
    28, 29, 29.5, 30.5, 31.5, 32, 34, 34.5, 35.5, 36.5, 37, 39, 40, 40.5, 41.5, 42.5, 44, 45, 46, 46.5,
]
/** How far the text of the native field is from its left edge. */
const leftOf = (size) => BESIDE + (GLASS[Math.round(size) - SMALLEST] ?? Math.round(size * 1.95) / 2)

/**
 * @typedef {object} Events
 * @property {(text: string) => void} onText The person typed
 * @property {(on: boolean) => void} onCompose A letter is unfinished, as with Japanese or an accent, or no longer
 * @property {(index: number) => void} onHighlight The highlight is on another row
 * @property {(index: number) => void} onPick Return; the field is closed already
 * @property {(index: number) => void} onCheck Return on a row with a checkbox; the field stays open
 * @property {() => void} onDismiss Escape, or a click elsewhere; the field is closed already
 * @property {() => void} onClose It closed, for whatever reason. Comes before the two above
 */

// The only choice when there are no rows and Return shall not close: one that cannot be picked.
const NOTHING = { text: "", valid: false, index: 0 }

/** Whether Return ticks a row in place of picking it. */
const canCheck = (row) => row.enabled !== false && typeof row.checked === "boolean"

// Seconds between two looks at the text on the screen. One takes about 0.1 ms.
const LOOK = 0.05

/** Our application, as macOS knows it. */
const ourselves = () => hs.application.matchingBundleID(hs.appinfo.bundleIdentifier)

/**
 * @param {Events} events
 * @param {boolean} [stay] Whether Return leaves it open when there are no rows
 */
function createField(events, stay = false) {
    const native = hs.chooser.create()
    /** @type {{ text: string, valid: boolean, index: number }[]} */
    let choices = stay ? [NOTHING] : []
    /** @type {Set<number>} The rows with a checkbox */
    let checkable = new Set()
    // The highlighted row. The native one goes back to the first at every change.
    let selected = 0
    // The text that the native field had when we last knew.
    let known = ""
    // Set while we change the native field ourselves: what it reports then is not the person.
    let silent = false
    // The native field does not tell about unfinished letters, but accessibility sees them in its text.
    let composing = false
    /** @type {HSTimer | null} */
    let looking = null
    /** @type {HSAXElement | null} */
    let seen = null
    // Set while a text of ours is on its way to the screen: until then the old one is there.
    let late = false

    function setComposing(on) {
        if (on === composing) return
        composing = on
        events.onCompose(on)
    }

    function lookForLetters() {
        if (late) {
            late = false
            return
        }
        if (!seen) {
            const app = ourselves()
            seen = (app && hs.ax.applicationElement(app)?.attributeValue("AXFocusedUIElement")) ?? null
        }
        const text = seen?.attributeValue("AXValue")
        setComposing(typeof text === "string" && text !== known)
    }

    function stopLooking() {
        looking?.stop()
        looking = null
        seen = null
        composing = false
    }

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
        late = true
        quietly(() => {
            native.query = text
            // Setting the text filters the rows, which is not wanted.
            native.refreshChoices()
        })
    }

    /**
     * Puts the caret behind the text. The native field selects a text that it has when it opens or
     * that replaces an empty one, and the next key would replace it. A right arrow ends that. It is
     * posted to ourselves only, and lost without the Accessibility permission.
     */
    function caretToEnd() {
        const app = ourselves()
        if (!app) return
        for (const down of [true, false]) hs.eventtap.makeKeyEvent("right", down, [])?.post(app)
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
        known = text
        quietly(() => {})
        events.onText(text)
        // After the text, or the placeholder would be there for a moment.
        setComposing(false)
    }
    native.onHide = () => {
        stopLooking()
        events.onClose()
    }
    // A row that cannot be picked, natively, is the one way for Return to leave it open.
    native.onInvalid = (choice) => {
        const { index } = /** @type {any} */ (choice)
        if (checkable.has(index)) events.onCheck(index)
    }
    native.onSelect = (choice) => {
        if (choice) events.onPick(/** @type {any} */ (choice).index)
        else events.onDismiss()
    }

    return {
        /**
         * Puts the field over a frame drawn by us, with its text where ours would be.
         * @param {{ x: number, y: number, w: number, h: number }} frame Of the text, on the screen
         * @param {any} look
         */
        place(frame, look) {
            const clear = HSColor.rgb(0, 0, 0, 0)
            native.querySize = look.fieldSize
            native.backgroundColor = clear
            native.placeholderColor = clear
            native.queryColor = HSColor.hex(look.colors.text)
            const left = leftOf(look.fieldSize)
            // Without the line below the field, which is there as soon as there are rows.
            const h = (native.frame?.h ?? 0) - (choices.length ? 1 : 0)
            const x = frame.x - left
            // Down, since its text is half a point lower than ours already.
            const y = Math.floor(frame.y + (frame.h - h) / 2)
            native.frame = new HSRect(x, y, frame.w + left + 16, 0)
        },

        /** Hands the rows over, so that the arrow keys know them. */
        setRows(rows, index) {
            choices = rows.map((row, place) => ({ text: row.label, valid: row.enabled !== false && !canCheck(row), index: place }))
            checkable = new Set(rows.flatMap((row, place) => canCheck(row) ? [place] : []))
            if (stay && !choices.length) choices = [NOTHING]
            selected = index
            quietly(() => native.refreshChoices())
        },

        setText(text) {
            putText(text)
            if (text && native.isVisible) caretToEnd()
        },

        /** Moves the highlight as an arrow key would: it is reported. */
        highlight,

        /** Picks a row as Return would. One that is not enabled stays unpicked and the field open. */
        pick(index) { native.select(/** @type {any} */ (index)) },

        /** Opens it with a text. */
        show(text = "") {
            putText(text)
            quietly(() => native.show())
            if (text) caretToEnd()
            if (native.isVisible) looking ??= hs.timer.doEvery(LOOK, lookForLetters)
        },

        /** Closes it. Only `onClose` is told. */
        hide() { native.hide() },
    }
}

module.exports = { createField }
