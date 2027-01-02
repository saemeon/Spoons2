// A stand-in for the parts of Hammerspoon that RichChooser uses. The chooser follows
// HSChooser.swift of Hammerspoon 2.0.1: which callbacks come, and in which order.

"use strict"

function fakeChooser(world) {
    let choices = () => []
    let all = []
    let filtered = []
    let selected = 0
    let shown = false
    let query = ""
    let last = null
    // Whether the whole text is selected, so that the next letter replaces it. An empty text that
    // is replaced counts as selected, and a new text stays selected.
    let marked = false

    const report = () => {
        if (!shown) return
        const item = filtered[selected] ?? null
        const key = JSON.stringify([selected, item])
        if (key === last) return
        last = key
        native.onSelectionChange?.(selected, item)
    }
    const setSelected = (to) => { selected = to; report() }
    const load = () => { all = choices(query).filter((one) => typeof one.text === "string"); filtered = all; setSelected(0) }

    const native = {
        visibleRows: 10, querySize: 20, place: null,
        onSelect: null, onInvalid: null, onQueryChange: null, onSelectionChange: null, onHide: null,
        setChoices(run) { choices = run; load() },
        refreshChoices() { load() },
        get isVisible() { return shown },
        // The line below the field is only there with rows, even when none of them is shown.
        get frame() { return { x: 0, y: 0, w: 400, ...this.place, h: filtered.length ? 55 : 54 } },
        set frame(to) { this.place = { x: to.x, y: to.y, w: to.w } },
        get query() { return query },
        // Setting it filters the rows that are there by the text.
        set query(to) { marked ||= query === ""; query = to; filtered = all.filter((one) => one.text.toLowerCase().includes(to.trim().toLowerCase())); setSelected(0) },
        get selectedRow() { return selected },
        set selectedRow(to) { setSelected(Math.min(Math.max(0, to), Math.max(0, filtered.length - 1))) },
        show() {
            load()
            shown = true
            const before = world.focused
            world.focused = native
            marked = query !== ""
            // The one that loses the keyboard is dismissed.
            if (before !== native) before?.select(-1)
            report()
        },
        hide() {
            if (!shown) return
            shown = false
            last = null
            if (world.focused === native) world.focused = null
            this.onHide?.()
        },
        select(index) {
            // Without a number it takes the highlighted row.
            const item = filtered[typeof index === "number" ? index : selected]
            if (item && !item.valid) { this.onInvalid?.(item); return }
            this.hide()
            this.onSelect?.(item ?? null)
        },
        // What a person does
        type(text) { query = text; marked = false; load(); this.onQueryChange?.(text); if (!world.hurried) world.pass() },
        letter(one) { this.type(marked ? one : query + one) },
        press(key) {
            if (key === "right") marked = false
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
        elements: [], shown: false, size: null,
        setSize(size) { canvas.size = size; return canvas },
        // A picture tells what is on it.
        imageFromCanvas() { world.pictures++; return world.blind ? null : { of: canvas.elements, size: canvas.size } },
        minimumTextSize: (font, text) => { world.measured++; return { w: text.length * 10, h: font.textSize } },
        mouseCallback(run) { world.mouse = canvas.mouse = (message, x, y) => run(canvas, message, "_canvas", x, y); return canvas },
        replaceElements(elements) { canvas.elements = elements; world.draws++; return canvas },
        appendElements(elements) { return canvas.replaceElements([...canvas.elements, ...elements]) },
        show() { canvas.shown = true; return canvas },
        destroy() { world.canvases.delete(canvas) },
        frame: () => frame,
        setFrame(to) { frame = to; return canvas },
    }
    for (const name of ["levelValue", "behaviorList", "clickActivating", "canvasMouseEvents"]) canvas[name] = () => canvas
    world.canvases.add(canvas)
    return canvas
}

/**
 * Puts the stand-in in place.
 * @returns What the tests look at and act with
 */
function install({ permission = true, screen = { x: 0, y: 0, w: 1000, h: 800 }, scale = 1 } = {}) {
    const world = {
        natives: [], canvases: new Set(), keys: {}, taps: new Set(), draws: 0, measured: 0, bound: 0, errors: [], mouse: null, focused: null, modifiers: ["cmd", "capslock"],
        get native() { return world.natives.at(-1) },
        get canvas() { return [...world.canvases].at(-1) },
        get texts() { return (world.canvas?.elements ?? []).filter((one) => one.type === "text").map((one) => one.text) },
        posted: [], timers: new Set(), pictures: 0,
        repeating: new Set(), unfinished: "",
        /** Has letters on the screen that are not in the text yet, or none, and lets the chooser look. */
        compose(letters) { world.unfinished = letters; world.look() },
        look() { for (const run of [...world.repeating]) run() },
        /** Whether no picture can be made of a canvas. */
        blind: false,
        /** Whether the next letter comes before the timers. */
        hurried: false,
        /** Lets the time pass that the timers wait for. */
        pass() { for (const timer of [...world.timers]) { world.timers.delete(timer); timer.run() } },
        /** Lets the keys arrive that were posted. They go to the field that has the keyboard. */
        tick() { for (const key of world.posted.splice(0)) world.focused?.press(key) },
        /** What is still taken: nothing, once every chooser is closed. */
        get taken() { return [world.canvases.size, Object.keys(world.keys).length, world.taps.size + world.repeating.size] },
        wheel(lines, x, y) { for (const run of world.taps) run({ location: { x, y }, scrollingDeltaY: lines }) },
        click(x, y) { world.mouse("mouseDown", x, y); world.mouse?.("mouseUp", x, y) },
    }
    class HSImage { constructor() { this.size = { w: 32, h: 16 } } duplicate() { return Object.assign(new HSImage(), { copied: true }) } }
    class HSSize { constructor(w, h) { Object.assign(this, { w, h }) } }
    Object.assign(HSImage, { fromAppBundle: (app) => app.startsWith("none") ? null : new HSImage(), iconForFile: () => new HSImage(), fromPath: () => new HSImage(), fromSymbol: () => new HSImage() })
    class HSRect { constructor(x, y, w, h) { Object.assign(this, { x, y, w, h }) } }
    const { error } = console
    console.error = (message) => world.errors.push(message)
    Object.assign(globalThis, { HSImage, HSRect, HSSize, HSColor: { rgb: () => ({}), hex: () => ({}) } })
    globalThis.hs = {
        chooser: { create: () => { const native = fakeChooser(world); world.natives.push(native); return native } },
        canvas: { create: (frame) => fakeCanvas(frame, world), windowLevels: { floating: 3 } },
        timer: { doAfter: (_, run) => { const timer = { run, stop() { world.timers.delete(timer) } }; world.timers.add(timer); return timer }, doEvery: (_, run) => { const timer = { stop() { world.repeating.delete(run) } }; world.repeating.add(run); return timer } },
        // What accessibility reads in the field, with the letters that are unfinished.
        ax: { applicationElement: () => ({ attributeValue: () => permission && world.native.isVisible ? { attributeValue: () => world.native.query + world.unfinished } : null }) },
        hostinfo: { interfaceStyle: () => "dark" },
        screen: { main: () => ({ frame: screen, mode: { scale } }) },
        // No VS Code
        fs: { isDirectory: () => false, isFile: () => false },
        appinfo: { bundleIdentifier: "hammerspoon" },
        application: { matchingBundleID: (id) => id },
        // macOS refuses a hotkey that is taken already.
        hotkey: {
            bind(mods, name, onPressed) {
                // The app takes such a hotkey for the arrow, page and function keys, but a posted key never calls it.
                const deaf = !mods.length && (["up", "down", "pageup", "pagedown"].includes(name) || /^f\d+$/.test(name))
                const pressed = deaf ? () => {} : onPressed
                const key = [...mods, name].join("+")
                world.bound++
                if (world.keys[key]?.enabled) return null
                const hotkey = { pressed, enabled: true, enable() { this.enabled = true }, disable() { this.enabled = false }, destroy() { if (world.keys[key] === hotkey) delete world.keys[key] } }
                return (world.keys[key] = hotkey)
            },
        },
        eventtap: {
            eventTypes: { scrollWheel: 22 },
            currentModifiers: () => world.modifiers,
            // Only to ourselves: a key posted to the system could reach another app.
            makeKeyEvent: (key, down) => ({ post(app) { if (app !== "hammerspoon") throw new Error("posted to all"); if (down) world.posted.push(key) } }),
            bindHotkey: (mods, name, pressed, released) => {
                const key = [...mods, name].join("+")
                return permission ? (world.keys[key] = { pressed, released, key }) : null
            },
            removeHotkey: ({ key }) => { delete world.keys[key] },
            addWatcher: (_, run) => permission ? { run, start() { world.taps.add(run) } } : null,
            removeWatcher: ({ run }) => { world.taps.delete(run) },
        },
    }
    world.remove = () => {
        console.error = error
        for (const name of ["hs", "HSImage", "HSRect", "HSSize", "HSColor"]) delete globalThis[name]
    }
    return world
}

module.exports = { install }
