// One chooser on screen. The Hammerspoon Chooser is the search field: it keeps the keyboard, the
// caret and input methods, and tells which row the arrow keys are on. It is clear, and shows no
// rows. A canvas right below it draws everything else, behind the field's text too.

"use strict"

const geometry = require("./geometry.js")
const { compose } = require("./layers.js")
const { resolve } = require("./looks.js")

const MODIFIERS = ["ctrl", "alt", "shift", "cmd"]
// What the native field has left of its text: a margin, the magnifying glass, a gap. Its text is
// `drop` points lower than one centred by us. Read off pictures at sizes 13 and 18.
const FIELD = { left: 28, glass: 0.95, drop: 1 }

/** @type {Map<string, any>} */
const images = new Map()

/**
 * The image of an icon.
 * @param {any} icon An `HSImage`, `{ app: bundleID }`, `{ file: path }`, `{ path: imageFile }` or `{ symbol: name }`
 */
function imageOf(icon) {
    if (icon instanceof HSImage) return icon
    const key = JSON.stringify(icon)
    if (!images.has(key)) {
        images.set(key, icon.app ? HSImage.fromAppBundle(icon.app) : icon.file ? HSImage.iconForFile(icon.file)
            : icon.path ? HSImage.fromPath(icon.path) : icon.symbol ? HSImage.fromSymbol(icon.symbol) : null)
    }
    return images.get(key)
}

/**
 * The part of a completion that is not typed yet.
 * @param {string} text
 * @param {string | null | undefined} completion
 * @returns {string}
 */
function rest(text, completion) {
    return text && completion?.toLowerCase().startsWith(text.toLowerCase()) ? completion.slice(text.length) : ""
}

/**
 * Makes a chooser. It takes the options of the Spoon's `create()`.
 * @param {Record<string, any>} options
 */
function create(options) {
    const native = hs.chooser.create()
    /** @type {HSCanvas | null} */
    let canvas = null
    /** @type {HSEventTap | null} */
    let wheel = null
    /** @type {any[]} */
    let hotkeys = []
    /** @type {any} */
    let tab = null
    /** @type {any} */
    let look = null
    /** @type {any} */
    let drawn = null
    let asked = 0
    // Set while the chooser hides itself or picks, so the native report is not a dismissal.
    let quiet = false
    let pressedRow = null
    const widths = new Map()
    const state = { text: "", rows: [], selected: 0, scroll: 0, hovered: -1, hoveredButton: null, hint: "", chips: [], title: "", placeholder: "", empty: "", footer: null }

    const width = (text, font) => {
        const key = `${font.textSize} ${font.textWeight ?? ""} ${text}`
        if (!widths.has(key)) widths.set(key, /** @type {any} */ (canvas)?.minimumTextSize(font, text).w ?? 0)
        return widths.get(key)
    }

    // The rows can come later. An answer to an older text is dropped.
    function ask() {
        const mine = ++asked
        const answer = typeof options.rows === "function" ? options.rows(state.text) : options.rows
        if (typeof answer?.then === "function") {
            answer.then((rows) => { if (mine === asked && native.isVisible) take(rows) }, (error) => console.error(`[RichChooser] rows: ${error}`))
        } else take(answer)
    }

    function take(rows) {
        state.rows = rows ?? []
        state.selected = 0
        state.scroll = 0
        state.hovered = -1
        native.refreshChoices()
        draw()
    }

    function draw() {
        if (!canvas) return
        const row = state.rows[state.selected] ?? null
        const completion = options.hint?.(state.text, row)
        state.hint = rest(state.text, completion)
        state.chips = options.chips?.(state.text) ?? []
        state.footer = (typeof options.footer === "function" ? options.footer(row) : options.footer) ?? null
        if (state.hint) tab.enable()
        else tab.disable()
        const places = geometry.measure(state, look)
        state.scroll = places.scroll
        const { elements, buttons } = compose({ geometry: places, state, look, width, image: imageOf })
        canvas.replaceElements(elements)
        drawn = { places, buttons }
    }

    function select(index) {
        if (index === state.selected || !state.rows[index]) return
        state.selected = index
        state.scroll = geometry.reveal(state, look)
        draw()
        options.onHighlight?.(state.rows[index])
    }

    const move = (by) => { native.selectedRow = Math.max(0, Math.min(state.rows.length - 1, state.selected + by)) }

    function setText(text) {
        native.query = text
        state.text = text
        ask()
    }

    native.visibleRows = 0
    native.setChoices(() => state.rows.map((row, index) => ({ text: row.label, valid: row.enabled !== false, index })))
    native.onQueryChange = (text) => { state.text = text; ask() }
    native.onSelectionChange = (index) => select(index)
    native.onSelect = (choice) => {
        if (quiet) return
        if (!choice) { options.onDismiss?.(); return }
        options.onPick?.(state.rows[choice.index], hs.eventtap.currentModifiers().filter((name) => MODIFIERS.includes(name)))
    }
    native.onHide = () => {
        canvas?.destroy()
        canvas = null
        if (wheel) hs.eventtap.removeWatcher(wheel)
        wheel = null
        for (const key of hotkeys) hs.eventtap.removeHotkey(key)
        hotkeys = []
        tab?.destroy()
        tab = null
        asked++
    }

    function mouse(_canvas, message, _id, x, y) {
        if (!drawn) return
        const hit = geometry.at(drawn.places, drawn.buttons, x, y)
        if (message === "mouseMove" || message === "mouseExit") {
            const hovered = message === "mouseExit" ? -1 : hit.row ?? -1
            const button = message === "mouseExit" ? null : hit.button ?? null
            if (hovered === state.hovered && button === state.hoveredButton) return
            state.hovered = hovered
            state.hoveredButton = button
            draw()
        } else if (message === "mouseDown") pressedRow = hit
        else if (message === "mouseUp" && pressedRow) {
            const same = pressedRow.row === hit.row && pressedRow.button === hit.button
            pressedRow = null
            if (!same) return
            if (hit.button !== undefined) options.onButton?.(hit.button, state.rows[state.selected] ?? null)
            else if (hit.row !== undefined) native.select(/** @type {any} */ (hit.row))
        }
    }

    // A canvas does not report the wheel, so it is watched while the chooser is open.
    function watchWheel() {
        wheel = hs.eventtap.addWatcher([hs.eventtap.eventTypes.scrollWheel], (event) => {
            const at = canvas?.frame()
            const { x, y } = event.location
            if (at && drawn && geometry.inside(drawn.places.list, x - at.x, y - at.y)) {
                const before = state.scroll
                state.scroll -= event.scrollingDeltaY
                state.scroll = geometry.measure(state, look).scroll
                if (state.scroll !== before) draw()
            }
            return true
        }, true)
        wheel?.start()
    }

    function placeOn(screen) {
        const size = geometry.canvasSize(look)
        const x = Math.round(screen.x + (screen.w - size.w) / 2)
        const y = Math.round(screen.y + screen.h * 0.2 - look.margin)
        native.querySize = look.fieldSize
        native.backgroundColor = HSColor.rgb(0, 0, 0, 0)
        native.placeholderColor = HSColor.rgb(0, 0, 0, 0)
        native.queryColor = HSColor.hex(look.colors.text)
        native.placeholder = ""
        const { field } = geometry.measure(state, look)
        const left = FIELD.left + FIELD.glass * look.fieldSize
        // Without the line below the field
        const h = native.frame.h - 1
        native.frame = new HSRect(x + field.x + look.fieldPadding - left, Math.round(y + field.y + (field.h - h) / 2) - FIELD.drop, field.w - 2 * look.fieldPadding + left + 16, 0)
        canvas = hs.canvas.create({ x, y, ...size }).levelValue(hs.canvas.windowLevels.floating - 1).behaviorList(["canJoinAllSpaces", "fullScreenAuxiliary"]).clickActivating(false)
        canvas.canvasMouseEvents(true, true, true, true)
        canvas.mouseCallback(mouse)
    }

    const chooser = {
        /**
         * Opens the chooser, or does nothing when it is open.
         * @param {string} [text] What stands in the field
         */
        show(text = "") {
            if (native.isVisible) return chooser
            const appearance = options.appearance ?? (hs.hostinfo.interfaceStyle() === "dark" ? "dark" : "light")
            look = resolve(options.look ?? "raycast", appearance, options.layers)
            Object.assign(state, { text, rows: [], selected: 0, scroll: 0, hovered: -1, hoveredButton: null, title: options.title ?? "", placeholder: options.placeholder ?? "", empty: options.empty ?? "No results" })
            const screen = options.screen?.() ?? hs.screen.main()
            placeOn(screen.frame)
            // hs.hotkey does not see the page keys. Without the permission there is no such hotkey,
            // and the native field moves by one row.
            const page = geometry.pageSize(look)
            hotkeys = [["pageup", -page], ["pagedown", page]].map(([key, by]) => hs.eventtap.bindHotkey([], key, () => move(by), null)).filter(Boolean)
            tab = hs.hotkey.bind([], "tab", () => { if (state.hint) setText(state.text + state.hint) })
            native.query = text
            ask()
            canvas?.show()
            native.show()
            watchWheel()
            return chooser
        },
        /** Closes the chooser and reports nothing. */
        hide() {
            quiet = true
            try { native.hide() } finally { quiet = false }
            return chooser
        },
        /** Asks for the rows again, for the text in the field. */
        refresh() { if (native.isVisible) ask(); return chooser },
        /** Puts a text in the field, as if it was typed. */
        setText(text) { if (native.isVisible) setText(text); return chooser },
        /** Highlights a row by its place in the list. */
        select(index) { native.selectedRow = index; return chooser },
        get text() { return state.text },
        get selected() { return state.rows[state.selected] ?? null },
        get isVisible() { return native.isVisible },
    }
    return chooser
}

module.exports = { create, rest }
