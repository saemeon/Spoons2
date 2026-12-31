// One chooser: it connects the parts and knows the order of things. What it shows is in
// model.js, how that looks in layers/, and each piece of Hammerspoon has its file in host/.

"use strict"

const geometry = require("./geometry.js")
const { check } = require("./options.js")
const { clean } = require("./rows.js")
const { compose } = require("./layers/index.js")
const { createGuard } = require("./report.js")
const { createModel } = require("./model.js")
const { parse } = require("./shortcut.js")
const { resolve } = require("./looks.js")
const { createField } = require("./host/field.js")
const { createSurface } = require("./host/surface.js")
const { takeKeys, takeShortcuts, heldModifiers } = require("./host/keys.js")
const { watchWheel } = require("./host/wheel.js")
const { imageOf } = require("./host/icons.js")

/**
 * The chooser that is open, or none. This also keeps one alive that nobody else holds.
 * @type {Set<{ hide: () => void, dismiss: () => void }>}
 */
const opened = new Set()

const systemAppearance = () => hs.hostinfo.interfaceStyle() === "dark" ? "dark" : "light"

/**
 * Makes a chooser. It takes the options of the Spoon's `create()`.
 * @param {Record<string, any>} options
 */
function create(options) {
    check(options)
    const lookFor = (appearance) => resolve(options.look ?? "raycast", appearance, options.layers)
    // A mistake in the look shows now, not when it is opened.
    lookFor(options.appearance ?? "light")

    const { guard, report, reset } = createGuard()
    const call = (name, ...values) => guard(name, () => options[name]?.(...values))

    /**
     * Everything that exists only while it is open.
     * @type {{ look: any, model: ReturnType<typeof createModel>, surface: ReturnType<typeof createSurface>, keys?: ReturnType<typeof takeKeys>, shortcuts?: ReturnType<typeof takeShortcuts>, wheel?: ReturnType<typeof watchWheel>, places?: any, buttons: any[], pressed: any } | null}
     */
    let open = null
    // Counts the questions for rows, so that an answer to an older one is dropped.
    let asked = 0
    let telling = false
    // The rows in the list. They outlive the closing, which comes before the pick.
    /** @type {any[]} */
    let rows = []

    const field = createField({
        onText(text) {
            open?.model.setText(text)
            ask()
        },
        onHighlight(index) {
            if (open?.model.highlight(index)) changed()
        },
        onClose: release,
        onPick: (index) => call("onPick", rows[index], guard("modifiers", heldModifiers, [])),
        onDismiss: () => call("onDismiss"),
    })

    // --- Rows

    function ask(keep = false) {
        if (!open) return
        const mine = ++asked
        const take = (given) => { if (mine === asked && open) setRows(given, keep) }
        const answer = guard("rows", () => typeof options.rows === "function" ? options.rows(open?.model.state.text) : options.rows, [])
        if (typeof answer?.then !== "function") {
            take(answer)
            return
        }
        answer.then(take, (error) => {
            report("rows", error)
            take([])
        }).catch((error) => report("drawing", error))
    }

    function setRows(answer, keep) {
        if (!open) return
        const { model } = open
        rows = clean(answer, report)
        model.setRows(rows, keep)
        field.setRows(rows, model.state.selected)
        changed()
    }

    // --- Drawing

    /** After the highlighted row is another one. */
    function changed() {
        draw()
        // A callback that asks for the rows again would call itself without end.
        if (telling || !open) return
        telling = true
        try { call("onHighlight", open.model.row) } finally { telling = false }
    }

    function draw() {
        if (!open) return
        const { model, look, surface, keys } = open
        const { text } = model.state
        const footer = typeof options.footer === "function" ? call("footer", model.row) : options.footer
        model.dress({ completion: call("hint", text, model.row), chips: call("chips", text), footer })
        // One of these may have closed it.
        if (!open) return
        keys?.setTab(model.state.hint !== "")
        guard("footer", () => setShortcuts(model.state.footer?.buttons ?? []))
        open.places = model.places
        const drawn = compose({ geometry: open.places, state: model.state, look, width: surface.width, image: (icon) => guard("icon", () => imageOf(icon), null) }, guard)
        open.buttons = drawn.buttons
        surface.draw(drawn.elements)
    }

    // --- Mouse

    /**
     * What is at a point of the canvas.
     * @type {(x: number, y: number) => { button?: any, row?: number }}
     */
    const at = (x, y) => open?.places ? geometry.at(open.places, open.buttons, x, y) : {}

    /**
     * The row itself and not its number, since the rows can change under the mouse.
     * @type {(hit: { button?: any, row?: number }) => any}
     */
    const target = ({ button, row }) => button ?? (row === undefined ? null : rows[row])

    function onMouse(message, x, y) {
        if (!open) return
        const hit = at(x, y)
        if (message === "mouseExit") {
            if (open.model.hover({})) draw()
        } else if (message === "mouseMove") {
            if (open.model.hover(hit)) draw()
        } else if (message === "mouseDown") {
            open.pressed = target(hit)
        } else if (message === "mouseUp") {
            const { pressed } = open
            open.pressed = null
            if (pressed === null || pressed !== target(hit)) return
            if (hit.button !== undefined) call("onButton", hit.button, open.model.row)
            else field.pick(hit.row)
        }
    }

    function onWheel(points, screenX, screenY) {
        if (!open?.places) return
        const x = screenX - open.surface.frame.x
        const y = screenY - open.surface.frame.y
        if (!geometry.inside(open.places.list, x, y) || !open.model.scrollBy(points)) return
        draw()
        // Another row is under the mouse now.
        if (open?.model.hover(at(x, y))) draw()
    }

    // --- Keys

    function movePage(direction) {
        if (!open) return
        const { model, look } = open
        field.highlight(model.clamp(model.state.selected + direction * geometry.pageSize(look)))
    }

    /** Takes the keys of the buttons. Of two buttons with the same keys the first one gets them. */
    function setShortcuts(buttons) {
        const name = ({ keys }) => keys.join(" ")
        const wanted = []
        for (const { id, keys } of buttons) {
            const hotkey = parse(keys)
            if (!hotkey) continue
            const same = wanted.some((one) => one.key === hotkey.key && one.mods.join() === hotkey.mods.join())
            if (same) report("footer", `two buttons have the keys ${name({ keys })}`)
            else wanted.push({ id, keys, ...hotkey })
        }
        for (const index of open?.shortcuts?.set(wanted) ?? []) report("footer", `the keys ${name(wanted[index])} are taken already`)
    }

    function takeHint() {
        const hint = open?.model.state.hint
        if (hint) setText(open?.model.state.text + hint)
    }

    function setText(text) {
        if (!open) return
        open.model.setText(text)
        field.setText(text)
        ask()
    }

    // --- Opening and closing

    function start(text) {
        const screen = (call("screen") ?? hs.screen.main())?.frame
        if (!screen) throw new Error("RichChooser: there is no screen")
        const look = geometry.fit(lookFor(options.appearance ?? systemAppearance()), screen)
        const model = createModel(look, { text, title: options.title, logo: options.logo, placeholder: options.placeholder, empty: options.empty ?? "No results" })
        const frame = geometry.placeOn(look, screen)
        open = { look, model, surface: createSurface(frame, onMouse), buttons: [], pressed: null }
        open.keys = takeKeys({ onPage: movePage, onTab: takeHint })
        open.shortcuts = takeShortcuts((id) => { if (open) call("onButton", id, open.model.row) })
        open.wheel = watchWheel(onWheel)
        // The rows come before the place: once the field has a window, each change lays it out.
        ask()
        // The callbacks may have closed it.
        if (!open) return
        // The answer is late, so the panel opens without rows.
        if (!open.places) draw()
        if (!open) return
        const { field: place } = model.places
        field.place({ ...place, x: frame.x + place.x, y: frame.y + place.y }, look)
        open.surface.show()
        field.show(text)
    }

    /** Gives back all that was taken. Can be called twice. */
    function release() {
        const was = open
        open = null
        asked++
        was?.wheel?.release()
        was?.keys?.release()
        was?.shortcuts?.release()
        was?.surface.destroy()
        opened.delete(handle)
    }

    const handle = {
        hide() {
            release()
            field.hide()
        },
        /** Closes it as if the person had left it. */
        dismiss() {
            handle.hide()
            call("onDismiss")
        },
    }

    const chooser = {
        /**
         * Opens the chooser, or does nothing when it is open.
         * @param {string} [text] What stands in the field
         */
        show(text = "") {
            if (open) return chooser
            // Another one would lose the keyboard anyway, but only after we failed to get Tab.
            for (const other of [...opened]) other.dismiss()
            reset()
            opened.add(handle)
            try {
                start(String(text))
            } catch (error) {
                chooser.hide()
                throw error
            }
            return chooser
        },
        /** Closes the chooser and reports nothing. */
        hide() { handle.hide(); return chooser },
        /** Asks for the rows again, for the text in the field. The highlighted row stays. */
        refresh() { ask(true); return chooser },
        /** Puts a text in the field, as if it was typed. */
        setText(text) { setText(String(text)); return chooser },
        /** Highlights a row by its place in the list. */
        select(index) {
            if (open) field.highlight(open.model.clamp(index))
            return chooser
        },
        get text() { return open?.model.state.text ?? "" },
        get selected() { return open?.model.row ?? null },
        get isVisible() { return open !== null },
    }
    return chooser
}

/** Closes the chooser that is open. */
function closeAll() {
    for (const one of [...opened]) one.hide()
}

module.exports = { create, closeAll }
