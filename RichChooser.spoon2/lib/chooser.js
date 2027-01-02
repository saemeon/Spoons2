// One chooser: it connects the parts and knows the order of things. What it shows is in
// model.js, how that looks in layers/, and each piece of Hammerspoon has its file in host/.

"use strict"

const geometry = require("./geometry.js")
const { check: checkOptions } = require("./options.js")
const { clean } = require("./rows.js")
const { compose, placeText, typed } = require("./layers/index.js")
const { createGuard } = require("./drawing/report.js")
const { BUTTON, createMenu, withButton } = require("./menu.js")
const { createModel } = require("./model.js")
const { parse } = require("./shortcut.js")
const { resolve, overOf } = require("./looks.js")
const themeFiles = require("./drawing/host/themes.js")
const { createField } = require("./host/field.js")
const { createSurface } = require("./host/surface.js")
const { takeKeys, takeShortcuts, heldModifiers } = require("./host/keys.js")
const { watchWheel } = require("./host/wheel.js")
const { systemAppearance } = require("./host/page.js")
const { imageOf } = require("./drawing/host/icons.js")

/**
 * The chooser that is open, or none. This also keeps one alive that nobody else holds.
 * @type {Set<{ hide: () => void, dismiss: () => void }>}
 */
const opened = new Set()

/**
 * What puts a chooser to rest behind another one, for those that `create()` gave out.
 * @type {WeakMap<object, (onClick: () => void) => { places: any, look: any, frame: any, drop: () => void } | null>}
 */
const restOf = new WeakMap()

/**
 * Makes a chooser. It takes the options of the Spoon's `create()`.
 * @param {Record<string, any>} options
 */
function create(options) {
    checkOptions(options)
    const lookFor = (appearance) => resolve(options, appearance, themeFiles)
    // A mistake in the layout or the theme shows now, not when it is opened.
    lookFor(options.appearance ?? "light")
    if (options.over && !restOf.has(options.over)) throw new Error('RichChooser: the option "over" must be a chooser that create() returned')

    const { guard, report, reset } = createGuard("RichChooser")
    const call = (name, ...values) => guard(name, () => options[name]?.(...values))

    /**
     * Everything that exists only while it is open.
     * @type {{ look: any, model: ReturnType<typeof createModel>, surface: ReturnType<typeof createSurface>, keys?: ReturnType<typeof takeKeys>, shortcuts?: ReturnType<typeof takeShortcuts>, wheel?: ReturnType<typeof watchWheel>, places?: any, drawn?: any, buttons: any[], pressed: any } | null}
     */
    let open = null
    // Counts the questions for rows, so that an answer to an older one is dropped.
    let asked = 0
    let telling = false
    // Set while a typed letter is dealt with: the search field shows it before the panel is drawn.
    let typing = false
    // The rows in the list. They outlive the closing, which comes before the pick.
    /** @type {any[]} */
    let rows = []
    // Set while a row is picked by its number: ⌘ belongs to that key, and says nothing about the pick.
    let byNumber = false
    // The menu of actions, or none. While it is there, the field has its rows and not those of the
    // list, so that the arrow keys, Return and a click work in it. It outlives the closing too.
    /** @type {ReturnType<typeof createMenu> | null} */
    let menu = null
    // The panel, while another chooser is over this one: it is only drawn.
    /** @type {{ surface: ReturnType<typeof createSurface>, onClick: () => void } | null} */
    let resting = null
    // The chooser that this one is over.
    /** @type {ReturnType<typeof rest>} */
    let below = null

    const field = createField({
        onText(text) {
            typing = true
            try {
                open?.model.setText(text)
                closeMenu()
                ask()
            } finally { typing = false }
        },
        onCompose(on) {
            if (!open) return
            open.model.state.composing = on
            open.keys?.setPages(!on)
            if (menu) closeMenu()
            else draw()
        },
        onHighlight(index) {
            if (menu) {
                if (menu.model.highlight(index)) draw()
            } else if (open?.model.highlight(index)) changed()
        },
        onClose: release,
        onPick(index) {
            if (menu) call("onAction", idOf(menu.actions[index]), menu.row)
            else call("onPick", rows[index], modifiersNow())
        },
        onCheck: check,
        onDismiss: () => call("onDismiss"),
    }, options.stayOpenWhenEmpty ?? true)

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
        // The menu stays when it is still about the highlighted row.
        if (menu && !menu.follow(model.row)) dropMenu()
        if (!menu) field.setRows(rows, model.state.selected)
        changed()
    }

    const modifiersNow = () => byNumber ? [] : guard("modifiers", heldModifiers, [])

    /** Picks a row by its number, as Return alone would. */
    function pickNumber(index) {
        if (!front()?.model.state.rows[index]) return
        byNumber = true
        try { field.pick(index) } finally { byNumber = false }
    }

    /**
     * Whether ⌘1 to ⌘0 are ours. The native field has them too, but tells them from ⌘Return no more than we can,
     * and that would pick a row with a checkbox in place of ticking it.
     */
    const takesNumbers = () => options.rowKeys ?? rows.slice(0, 10).some(({ checked }) => typeof checked === "boolean")

    /** Tells of a tick. With a modifier the row is picked, so that one can go on with all that are ticked. */
    function check(index) {
        const row = rows[index]
        const modifiers = modifiersNow()
        if (modifiers.length) {
            handle.hide()
            call("onPick", row, modifiers)
            return
        }
        const before = asked
        call("onCheck", row, !row.checked)
        // Whoever keeps the ticks may have asked for the rows already.
        if (asked === before) ask(true)
    }

    // --- Menu

    const idOf = (action) => action.id ?? action.label

    /** The actions for the highlighted row. */
    function actionsNow() {
        const row = open?.model.row
        return row && options.actions ? clean(call("actions", row), (_, error) => report("actions", error)).map(({ checked, ...action }) => action) : []
    }

    function toggleMenu() {
        if (menu) { closeMenu(); return }
        const actions = actionsNow()
        if (!open || !actions.length) return
        menu = createMenu(open.look, actions, open.model.row)
        open.model.hover({})
        field.setRows(actions, 0)
        open.keys?.setEscape(true)
        draw()
    }

    /** Forgets the menu. The field needs other rows after it. */
    function dropMenu() {
        menu = null
        open?.keys?.setEscape(false)
    }

    function closeMenu() {
        if (!menu || !open) return
        dropMenu()
        field.setRows(rows, open.model.state.selected)
        draw()
    }

    /** Runs an action by its keys. It closes the chooser, as Return in the menu does. */
    function runAction(action) {
        const row = open?.model.row
        handle.hide()
        call("onAction", idOf(action), row)
    }

    function runButton(id) {
        if (id === BUTTON.id) toggleMenu()
        else call("onButton", id, open?.model.row)
    }

    // --- Drawing

    /** What the layers need of Hammerspoon. */
    const toolsFor = (surface, look) => ({ width: surface.width, image: (icon, color = look.colors.text, size) => guard("icon", () => imageOf(icon, color, size), null) })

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
        const actions = actionsNow()
        model.dress({ completion: call("hint", text, model.row), chips: call("chips", text), footer: withButton(footer, actions, options.actionsButton) })
        // One of these may have closed it.
        if (!open) return
        keys?.setTab(model.state.hint !== "" && (options.takesTab ?? true))
        // An input method has uses of its own for keys such as F6 while a letter is unfinished.
        guard("footer", () => model.state.composing ? setShortcuts([], []) : setShortcuts([...model.state.footer?.buttons ?? [], ...model.state.fieldButtons], actions))
        keys?.setArrows(arrowsNow())
        open.places = model.places
        const tools = toolsFor(surface, look)
        const drawn = compose({ geometry: open.places, state: model.state, look, ...tools }, guard)
        open.buttons = drawn.buttons
        const onTop = menu ? compose({ geometry: menu.placeIn(open.places), state: menu.model.state, look: menu.look, ...tools }, guard).elements : []
        open.drawn = drawn.elements
        surface.draw([...drawn.elements, ...onTop], typing)
    }

    // --- Mouse

    /**
     * What is at a point of the canvas. While the menu is open there is only the menu.
     * @type {(x: number, y: number) => { button?: any, row?: number, outside?: boolean }}
     */
    function at(x, y) {
        if (!open?.places) return {}
        if (!menu) return geometry.at(open.places, open.buttons, x, y)
        const { places } = menu.model
        return geometry.inside(places.panel, x, y) ? geometry.at(places, [], x, y) : { outside: true }
    }

    /** The list that keys and the mouse are for, with its look: the menu, or the big one. */
    const front = () => menu ?? open

    /**
     * The row itself and not its number, since the rows can change under the mouse.
     * @type {(hit: { button?: any, row?: number, outside?: boolean }) => any}
     */
    const target = ({ button, row, outside }) => button ?? outside ?? (row === undefined ? null : (menu?.actions ?? rows)[row])

    function onMouse(message, x, y) {
        if (resting && message === "mouseUp") resting.onClick()
        if (!open) return
        const hit = at(x, y)
        if (message === "mouseExit") {
            if (front()?.model.hover({})) draw()
        } else if (message === "mouseMove") {
            if (front()?.model.hover(hit)) draw()
        } else if (message === "mouseDown") {
            open.pressed = target(hit)
        } else if (message === "mouseUp") {
            const { pressed } = open
            open.pressed = null
            if (pressed === null || pressed !== target(hit)) return
            if (hit.outside) closeMenu()
            else if (hit.button !== undefined) runButton(hit.button)
            else field.pick(hit.row)
        }
    }

    function onWheel(points, screenX, screenY) {
        if (!open?.places) return
        const x = screenX - open.surface.frame.x
        const y = screenY - open.surface.frame.y
        const list = menu ? menu.model.places.list : open.places.list
        if (!geometry.inside(list, x, y) || !front()?.model.scrollBy(points)) return
        draw()
        // Another row is under the mouse now.
        if (front()?.model.hover(at(x, y))) draw()
    }

    // --- Keys

    function movePage(direction) {
        const list = front()
        if (list) field.highlight(list.model.page(direction))
    }

    function moveBy(arrow) {
        const list = front()
        if (list) field.highlight(list.model.step(arrow, options.wrap))
    }

    /** The native field moves by one row with up and down. So a grid needs all arrow keys, and a list those that wrap. */
    function arrowsNow() {
        const list = front()
        if (!list || open?.model.state.composing) return []
        const { rows: { length }, selected } = list.model.state
        if (length < 2) return []
        if (list.look.columns > 1) return ["up", "down", "left", "right"]
        return options.wrap ? [...selected === 0 ? ["up"] : [], ...selected === length - 1 ? ["down"] : []] : []
    }

    /** Takes the keys of buttons and actions. Of two with the same keys the first one gets them. */
    function setShortcuts(buttons, actions) {
        const name = ({ keys }) => keys.join(" ")
        const wanted = []
        const all = [
            ...buttons.map(({ id, keys }) => ({ keys, run: () => runButton(id) })),
            ...actions.filter(({ enabled }) => enabled !== false).map((action) => ({ keys: action.keys, run: () => runAction(action) })),
        ]
        for (const { run, keys } of all) {
            const hotkey = parse(keys)
            if (!hotkey) continue
            const same = wanted.some((one) => one.key === hotkey.key && one.mods.join() === hotkey.mods.join())
            if (same) report("footer", `two buttons or actions have the keys ${name({ keys })}`)
            else wanted.push({ id: run, keys, ...hotkey })
        }
        // A button or an action can have such a key for itself.
        if (open && !open.model.state.composing && takesNumbers()) {
            for (let index = 0; index < 10; index++) {
                const key = String((index + 1) % 10)
                if (!wanted.some((one) => one.key === key && one.mods.join() === "cmd")) wanted.push({ id: () => pickNumber(index), keys: ["⌘", key], mods: ["cmd"], key })
            }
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
        closeMenu()
        field.setText(text)
        ask()
    }

    // --- Opening and closing

    function start(text) {
        menu = null
        const { frame: screen, mode } = call("screen") ?? hs.screen.main() ?? {}
        if (!screen) throw new Error("RichChooser: there is no screen")
        const fitted = geometry.fit(lookFor(options.appearance ?? systemAppearance()), screen)
        const look = below ? overOf(fitted) : fitted
        const model = createModel(look, { text, title: options.title, logo: options.logo, placeholder: options.placeholder, empty: options.empty ?? "No results", fieldButtons: options.fieldButtons ?? [], rowKeys: Boolean(options.rowKeys) })
        open = { look, model, surface: createSurface(geometry.placeOn(look, screen), onMouse, mode?.scale === 2), buttons: [], pressed: null }
        open.keys = takeKeys({ onPage: movePage, onTab: takeHint, onEscape: closeMenu, onArrow: moveBy })
        open.shortcuts = takeShortcuts((run) => { if (open) run() })
        open.wheel = watchWheel(onWheel, options.scrollSpeed ?? undefined)
        // The rows come before the place: once the field has a window, each change lays it out.
        ask()
        // The callbacks may have closed it.
        if (!open) return
        // The answer is late, so the panel opens without rows.
        if (!open.places) draw()
        if (!open) return
        // Its place depends on how many rows there are.
        if (below) open.surface.move(geometry.placeOver(below, look, model.places.panel.h))
        const { frame } = open.surface
        const place = placeText({ geometry: model.places, state: model.state, look, ...toolsFor(open.surface) }, guard)
        field.place({ ...place, x: frame.x + place.x, y: frame.y + place.y }, look)
        open.surface.show()
        field.show(text)
    }

    /** Gives back all that was taken but the panel, which it returns. */
    function letGo() {
        const was = open
        open = null
        asked++
        was?.wheel?.release()
        was?.keys?.release()
        was?.shortcuts?.release()
        opened.delete(handle)
        return was
    }

    /** Gives back all that was taken, with the chooser behind it. Can be called twice. */
    function release() {
        letGo()?.surface.destroy()
        resting?.surface.destroy()
        resting = null
        below?.drop()
        below = null
    }

    /**
     * Leaves the panel on the screen behind another chooser, and gives back all else.
     * @param {() => void} onClick Runs for a click on the panel
     * @returns {{ places: any, look: any, frame: any, drop: () => void } | null} Where it is, and what takes it away; null when it is not open
     */
    function rest(onClick) {
        closeMenu()
        const was = letGo()
        if (!was) return null
        field.hide()
        const { places, look, surface, model, drawn } = was
        // The native field took its text with it.
        surface.draw([...drawn, ...typed({ geometry: places, state: model.state, look, ...toolsFor(surface, look) }, guard)])
        resting = { surface, onClick }
        return { places, look, frame: surface.frame, drop: release }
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
            below = (options.over && restOf.get(options.over)?.(() => handle.dismiss())) ?? null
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
            closeMenu()
            if (open) field.highlight(open.model.clamp(index))
            return chooser
        },
        get text() { return open?.model.state.text ?? "" },
        get selected() { return open?.model.row ?? null },
        get isVisible() { return open !== null },
    }
    restOf.set(chooser, rest)
    return chooser
}

/** Closes the chooser that is open. */
function closeAll() {
    for (const one of [...opened]) one.hide()
}

module.exports = { create, closeAll }
