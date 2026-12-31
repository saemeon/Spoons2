// A stand-in for the parts of Hammerspoon that RichChooser uses. The chooser follows
// HSChooser.swift of Hammerspoon 2.0.1: which callbacks come, and in which order.

"use strict"

function fakeChooser() {
    let choices = () => []
    let filtered = []
    let selected = 0
    let shown = false
    let query = ""
    let last = null

    const report = () => {
        if (!shown) return
        const item = filtered[selected] ?? null
        const key = JSON.stringify([selected, item])
        if (key === last) return
        last = key
        native.onSelectionChange?.(selected, item)
    }
    const setSelected = (to) => { selected = to; report() }
    const load = () => { filtered = choices(query); setSelected(0) }

    const native = {
        visibleRows: 10, querySize: 20, place: null,
        onSelect: null, onQueryChange: null, onSelectionChange: null, onHide: null,
        setChoices(run) { choices = run; load() },
        refreshChoices() { load() },
        get isVisible() { return shown },
        get frame() { return this.place ?? { x: 0, y: 0, w: 400, h: 55 } },
        set frame(to) { this.place = { ...to, h: 55 } },
        get query() { return query },
        // Setting it filters the rows that are there by the text.
        set query(to) { query = to; filtered = filtered.filter((one) => one.text.toLowerCase().includes(to.trim().toLowerCase())); setSelected(0) },
        get selectedRow() { return selected },
        set selectedRow(to) { setSelected(Math.min(Math.max(0, to), Math.max(0, filtered.length - 1))) },
        show() { load(); shown = true; report() },
        hide() { if (shown) { shown = false; this.onHide?.() } },
        select(index) {
            // Without a number it takes the highlighted row.
            const item = filtered[typeof index === "number" ? index : selected]
            if (item && !item.valid) return
            this.hide()
            this.onSelect?.(item ?? null)
        },
        // What a person does
        type(text) { query = text; load(); this.onQueryChange?.(text) },
        press(key) {
            if (key === "down") this.selectedRow = selected + 1
            if (key === "up") this.selectedRow = selected - 1
            if (key === "return") this.select(filtered.length ? selected : -1)
            if (key === "escape") this.select(-1)
        },
        get items() { return filtered },
    }
    return native
}

function fakeCanvas(frame, world) {
    const canvas = {
        elements: [], shown: false,
        minimumTextSize: (font, text) => { world.measured++; return { w: text.length * 10, h: font.textSize } },
        mouseCallback(run) { world.mouse = (message, x, y) => run(canvas, message, "_canvas", x, y); return canvas },
        replaceElements(elements) { canvas.elements = elements; world.draws++; return canvas },
        show() { canvas.shown = true; return canvas },
        destroy() { world.canvases.delete(canvas) },
        frame: () => frame,
    }
    for (const name of ["levelValue", "behaviorList", "clickActivating", "canvasMouseEvents"]) canvas[name] = () => canvas
    world.canvases.add(canvas)
    return canvas
}

/**
 * Puts the stand-in in place.
 * @returns What the tests look at and act with
 */
function install({ permission = true, screen = { x: 0, y: 0, w: 1000, h: 800 } } = {}) {
    const world = {
        natives: [], canvases: new Set(), keys: {}, taps: new Set(), draws: 0, measured: 0, errors: [], mouse: null, modifiers: ["cmd", "capslock"],
        get native() { return world.natives.at(-1) },
        get canvas() { return [...world.canvases].at(-1) },
        get texts() { return (world.canvas?.elements ?? []).filter((one) => one.type === "text").map((one) => one.text) },
        /** What is still taken: nothing, once every chooser is closed. */
        get taken() { return [world.canvases.size, Object.keys(world.keys).length, world.taps.size] },
        wheel(lines, x, y) { for (const run of world.taps) run({ location: { x, y }, scrollingDeltaY: lines }) },
        click(x, y) { world.mouse("mouseDown", x, y); world.mouse?.("mouseUp", x, y) },
    }
    class HSImage {}
    Object.assign(HSImage, { fromAppBundle: (app) => app.startsWith("none") ? null : new HSImage(), iconForFile: () => new HSImage(), fromPath: () => new HSImage(), fromSymbol: () => new HSImage() })
    class HSRect { constructor(x, y, w, h) { Object.assign(this, { x, y, w, h }) } }
    const { error } = console
    console.error = (message) => world.errors.push(message)
    Object.assign(globalThis, { HSImage, HSRect, HSColor: { rgb: () => ({}), hex: () => ({}) } })
    globalThis.hs = {
        chooser: { create: () => { const native = fakeChooser(); world.natives.push(native); return native } },
        canvas: { create: (frame) => fakeCanvas(frame, world), windowLevels: { floating: 3 } },
        hostinfo: { interfaceStyle: () => "dark" },
        screen: { main: () => ({ frame: screen }) },
        hotkey: { bind: (_, key, pressed) => (world.keys[key] = { pressed, enabled: true, enable() { this.enabled = true }, disable() { this.enabled = false }, destroy() { delete world.keys[key] } }) },
        eventtap: {
            eventTypes: { scrollWheel: 22 },
            currentModifiers: () => world.modifiers,
            bindHotkey: (_, key, pressed) => permission ? (world.keys[key] = { pressed, key }) : null,
            removeHotkey: ({ key }) => { delete world.keys[key] },
            addWatcher: (_, run) => permission ? { run, start() { world.taps.add(run) } } : null,
            removeWatcher: ({ run }) => { world.taps.delete(run) },
        },
    }
    world.remove = () => {
        console.error = error
        for (const name of ["hs", "HSImage", "HSRect", "HSColor"]) delete globalThis[name]
    }
    return world
}

module.exports = { install }
