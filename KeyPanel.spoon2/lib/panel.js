// One key panel: it connects the parts and knows the order of things. What it shows is in
// model.js, how that looks in layers/, and each piece of Hammerspoon has its file in host/.

"use strict"

const geometry = require("./geometry.js")
const { LETTERS, OTHERS } = require("./keys.js")
const { checkOptions, checkContent } = require("./options.js")
const { compose } = require("./layers/index.js")
const { createGuard } = require("./drawing/report.js")
const { createModel } = require("./model.js")
const { resolve } = require("./looks.js")
const { createSurface } = require("./host/surface.js")
const { takeKeys } = require("./host/keys.js")
const { watchClicks } = require("./host/clicks.js")
const { imageOf } = require("./drawing/host/icons.js")
const { tint } = require("./host/tint.js")

/**
 * The panel that is open, or none. This also keeps one alive that nobody else holds.
 * @type {Set<{ hide: () => any, dismiss: (reason: string) => void }>}
 */
const opened = new Set()

const MOVES = ["left", "right", "up", "down"]
const KEYS = [...LETTERS, ...OTHERS]

/** Whether a pick of this row leaves the panel open. */
const stays = (row) => Boolean(row.stay || row.leads)

const systemAppearance = () => hs.hostinfo.interfaceStyle() === "dark" ? "dark" : "light"

/**
 * Makes a key panel. It takes the options of the Spoon's `create()`.
 * @param {Record<string, any>} options
 */
function create(options) {
    checkOptions(options)
    const lookFor = (appearance) => resolve(options.look ?? "tiles", appearance, options.layers)
    // A mistake in the look shows now, not when it is opened.
    lookFor(options.appearance ?? "light")

    const { guard, report, reset } = createGuard("KeyPanel")
    const call = (name, ...values) => guard(name, () => options[name]?.(...values))
    const model = createModel(report)
    model.update({ title: options.title, lines: options.lines, rows: options.rows })

    /**
     * Everything that exists only while it is open. `pressed` is the tile where the mouse went
     * down, and `down` the key that does something once it is let go.
     * @type {{ look: any, screen: any, places: ReturnType<typeof geometry.measure>, surface: ReturnType<typeof createSurface>, keys?: ReturnType<typeof takeKeys>, clicks?: ReturnType<typeof watchClicks>, waiting?: HSTimer | null, pressed: number, paused: boolean, down: { key: string, row?: any } | null } | null}
     */
    let open = null

    // --- Drawing

    /** The image of an icon. A symbol gets the colour of the look. */
    function imageFor(icon, look) {
        const image = imageOf(icon)
        return image && icon.symbol ? tint(image, icon.symbol, look.colors.symbol) : image
    }

    function draw() {
        if (!open) return
        const { look, screen, surface } = open
        const { state } = model
        const places = geometry.measure(state, look, screen)
        open.places = places
        surface.place(places.canvas)
        surface.draw(compose({ places, state, look, image: (icon) => guard("icon", () => imageFor(icon, look), null) }, guard))
    }

    // --- What a person does

    function pick(index) {
        const row = model.state.rows[index]
        if (!open || !row || row.enabled === false) return
        const moved = model.select(index)
        if (!stays(row)) release()
        else if (moved) draw()
        call("onPick", row)
    }

    // What closes the panel waits until the key is let go. If the keys were given back while it is
    // still down, it would go on repeating in the app in front.

    function onDown(key) {
        if (!open) return
        open.down = null
        if (MOVES.includes(key)) {
            onMove(key)
            return
        }
        if (key === "escape" || key === "delete") {
            open.down = { key }
            return
        }
        const index = key === "return" ? model.state.selected : model.find(key)
        const row = model.state.rows[index]
        if (!row || row.enabled === false) return
        if (stays(row)) {
            pick(index)
            return
        }
        open.down = { key, row }
        if (model.select(index)) draw()
    }

    function onUp(key) {
        const down = open?.down
        if (!open || down?.key !== key) return
        open.down = null
        if (key === "escape") dismiss("escape")
        else if (key === "delete") onBack()
        else if (model.isHighlighted(down.row)) pick(model.state.selected)
    }

    function onHeld(key) {
        if (MOVES.includes(key)) {
            onMove(key)
            return
        }
        const index = model.find(key)
        const row = model.state.rows[index]
        if (row?.repeat && stays(row)) pick(index)
    }

    function onMove(direction) {
        if (!open) return
        const { columns } = open.places
        const step = { left: -1, right: 1, up: -columns, down: columns }[direction]
        if (model.select(model.state.selected + step)) draw()
    }

    function onBack() {
        if (options.onBack) call("onBack")
        else dismiss("escape")
    }

    function onMouse(message, x, y) {
        if (!open || open.paused) return
        const index = geometry.at(open.places, x, y)
        if (message === "mouseDown") open.pressed = index
        if (message !== "mouseUp") return
        const { pressed } = open
        open.pressed = -1
        if (pressed === index) pick(index)
    }

    /** A click beside the panel closes it, and so does any click while it is not drawn yet. */
    function onClick(screenX, screenY) {
        if (!open) return
        const { canvas, panel } = open.places
        if (open.waiting || !geometry.inside(panel, screenX - canvas.x, screenY - canvas.y)) dismiss("away")
    }

    // --- Opening and closing

    function listen() {
        if (!open) return
        // Somebody else may have escape, and Hammerspoon logs an error for a key that is taken.
        const keys = options.escape === false ? KEYS.filter((key) => key !== "escape") : KEYS
        open.keys = takeKeys(keys, { onDown, onHeld, onUp })
        open.clicks = watchClicks(onClick)
    }

    function stopListening() {
        open?.clicks?.release()
        open?.keys?.release()
    }

    function start() {
        const screen = (call("screen") ?? hs.screen.main())?.frame
        if (!screen) throw new Error("KeyPanel: there is no screen")
        const look = lookFor(options.appearance ?? systemAppearance())
        const places = geometry.measure(model.state, look, screen)
        open = { look, screen, places, surface: createSurface(places.canvas, onMouse), pressed: -1, paused: false, down: null }
        // The keys work before it is drawn, so a person who knows them sees nothing.
        listen()
        draw()
        if (options.delay) open.waiting = hs.timer.doAfter(options.delay, appear)
        else appear()
    }

    function appear() {
        if (!open) return
        open.waiting = null
        open.surface.show()
    }

    /** Gives back all that was taken. Can be called twice. */
    function release() {
        stopListening()
        const was = open
        open = null
        was?.waiting?.stop()
        was?.surface.destroy()
        opened.delete(handle)
    }

    /** Closes it as if the person had left it. */
    function dismiss(reason) {
        release()
        call("onDismiss", reason)
    }

    const handle = { hide: release, dismiss }

    const panel = {
        /** Opens the panel, or does nothing when it is open. */
        show() {
            if (open) return panel
            // Two panels cannot have the same keys.
            for (const other of [...opened]) other.dismiss("away")
            reset()
            opened.add(handle)
            try {
                start()
            } catch (error) {
                release()
                throw error
            }
            return panel
        },
        /** Closes the panel and reports nothing. */
        hide() { release(); return panel },
        /**
         * Gives the keys back and ignores clicks, but stays on the screen: for a chooser or a
         * text prompt, which would not get the keys that the panel has.
         */
        pause() {
            if (!open || open.paused) return panel
            stopListening()
            open.paused = true
            open.down = null
            return panel
        },
        /** Takes the keys again after `pause()`. */
        resume() {
            if (!open?.paused) return panel
            open.paused = false
            listen()
            return panel
        },
        /**
         * Changes the title, the lines or the rows, also while it is closed. What is not given stays.
         * @param {{ title?: string, lines?: any[], rows?: any[] }} content
         */
        update(content) {
            checkContent(content)
            model.update(content)
            draw()
            return panel
        },
        /** Highlights a row by its place in the list. */
        select(index) {
            if (model.select(index)) draw()
            return panel
        },
        get selected() { return model.row },
        get isVisible() { return open !== null },
    }
    return panel
}

/** Closes the panel that is open. */
function closeAll() {
    for (const one of [...opened]) one.hide()
}

module.exports = { create, closeAll }
