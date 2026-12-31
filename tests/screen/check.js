// Runs inside Hammerspoon 2. Started by run.js, which copies it next to the Spoon.
/* global hs, HSImage, HSRect */

"use strict"

const spoon = require(`${__dirname}/RichChooser.spoon2/init.js`)

const NOTICE = 3
const screen = hs.screen.all().find((one) => one.name.startsWith("Built-in")) ?? hs.screen.main()
const F = screen.frame
const middle = F.x + F.w / 2
const area = { x: middle - 560, y: F.y + 80, w: 1120, h: 780 }

const checks = []
const times = {}
let events = []
let chooser = null
let first = null
let asked = 0

const expect = (name, got, wanted) => checks.push({ name, got, wanted, ok: JSON.stringify(got) === JSON.stringify(wanted) })
const now = () => hs.timer.absoluteTime() / 1e6
function time(name, run) {
    const before = now()
    run()
    times[name] = Math.round((now() - before) * 10) / 10
}

const other = hs.chooser.create()
const mouseBefore = hs.mouse.absolutePosition()
const front = () => hs.application.frontmost()?.name
const frontBefore = front()
// --- What a person does. Nothing is sent once the chooser is closed, or it would go elsewhere.
const guarded = (run) => { if (chooser?.isVisible) run(); else checks.push({ name: "the chooser is open for the next step", got: false, wanted: true, ok: false }) }
const key = (name, modifiers = []) => guarded(() => hs.eventtap.keyStroke(modifiers, name))
const click = (x, y) => guarded(() => hs.eventtap.leftClick(x, y))
const picture = (name) => { hs.task.create("/usr/sbin/screencapture", ["-x", `-R${area.x},${area.y},${area.w},${area.h}`, `${__dirname}/${name}.png`], () => {}).start() }

// --- Rows without sections and titles, so that their places are easy to work out.
const names = ["alpha", "beta", "gamma", "delta", "epsilon", "zeta"]
const plain = {
    appearance: "dark", screen: () => screen,
    rows: (text) => [...names, ...Array.from({ length: 24 }, (_, index) => `row ${index + 6}`)].map((label) => ({ label, enabled: label !== "beta" })).filter((row) => row.label.includes(text)),
    hint: (text) => names.find((name) => name.startsWith(text)),
    footer: { text: "test", buttons: [{ id: "more", label: "More", keys: ["⌘", "K"] }] },
    onPick: (row, modifiers) => events.push(["pick", row.label, ...modifiers]),
    onButton: (id) => events.push(["button", id]),
    onDismiss: () => events.push(["dismiss"]),
}
const actions = () => [{ id: "open", label: "Open" }, { id: "copy", label: "Copy", keys: ["⌥", "C"] }]
const LOOK = { top: F.h * 0.2, field: 54, padding: 6, row: 40, list: 400, footer: 40, width: 680 }
const rowAt = (index) => F.y + LOOK.top + LOOK.field + LOOK.padding + LOOK.row * (index + 0.5)
const open = (options, text) => {
    chooser?.hide()
    events = []
    chooser = spoon.create({ ...plain, ...options })
    chooser.show(text)
}
const selected = () => chooser.selected?.label ?? null

/**
 * The parts of the test. Each opens its own chooser, so that it can run alone. A step has the
 * seconds to wait and what to do.
 * @type {Record<string, [number, () => void][]>}
 */
const parts = {}

parts.typing = [
    [0, () => time("open, 30 rows, first time", () => open({}))],
    [0.4, () => expect("opens on the first row", [chooser.isVisible, selected()], [true, "alpha"])],

    [0, () => { key("g"); key("a") }],
    [0.3, () => { expect("typing asks for the rows", [chooser.text, selected()], ["ga", "gamma"]); picture("1-completion") }],
    [0.4, () => key("tab")],
    [0.3, () => { expect("tab takes the completion", chooser.text, "gamma"); key("x") }],
    [0.3, () => { expect("the caret is behind the completion", chooser.text, "gammax"); picture("2-empty") }],
    [0.4, () => { key("a", ["cmd"]); key("delete") }],
    [0.3, () => expect("the text can be emptied", [chooser.text, selected()], ["", "alpha"])],
]

parts.list = [
    [0, () => open({})],
    [0.4, () => { key("down"); key("down") }],
    [0.3, () => { expect("down moves by a row", selected(), "gamma"); key("up") }],
    [0.3, () => { expect("up moves back", selected(), "beta"); key("return") }],
    [0.3, () => { expect("return does not pick a row that is not enabled", [chooser.isVisible, events], [true, []]); key("pagedown") }],
    [0.3, () => { expect("page down moves by nine rows", selected(), "row 10"); key("pageup") }],
    [0.3, () => expect("page up moves back", selected(), "beta")],

    [0, () => { hs.mouse.setAbsolutePosition(middle, rowAt(3)); hs.eventtap.scrollWheel(0, -8, middle, rowAt(3)) }],
    [0.5, () => { expect("the wheel leaves the highlight", selected(), "beta"); picture("3-scrolled") }],
    // Page down and page up left the list 40 points down, and the wheel added 80: three rows.
    [0.4, () => click(middle, rowAt(3))],
    [0.4, () => expect("a click after scrolling picks the row under the mouse", [chooser.isVisible, events], [false, [["pick", "row 6"]]])],
]

parts.buttons = [
    [0, () => open({})],
    [0.4, () => click(middle, rowAt(1))],
    [0.3, () => expect("a click on a row that is not enabled does nothing", [chooser.isVisible, events], [true, []])],
    [0, () => key("k", ["cmd"])],
    [0.3, () => { expect("the keys of a button run it and stay open", [chooser.isVisible, events], [true, [["button", "more"]]]); events = [] }],
    [0, () => click(middle + LOOK.width / 2 - 40, F.y + LOOK.top + LOOK.field + LOOK.list + LOOK.footer / 2)],
    [0.3, () => { expect("a click on a button runs it and stays open", [chooser.isVisible, events], [true, [["button", "more"]]]); key("d") }],
    [0.3, () => { expect("the field has the keyboard after a click", chooser.text, "d"); key("return", ["alt"]) }],
    [0.4, () => expect("return reports the modifiers", events.at(-1), ["pick", "delta", "alt"])],

    [0, () => open({ onButton: () => chooser.hide() })],
    [0.3, () => key("k", ["cmd"])],
    [0.3, () => { expect("the keys of a button may close it", chooser.isVisible, false); open({}) }],
    [0.3, () => key("k", ["cmd"])],
    [0.3, () => expect("and are taken again the next time", events, [["button", "more"]])],
]

parts.menu = [
    [0, () => open({ footer: { text: "test" }, actions, onAction: (id, row) => events.push(["action", id, row.label]) })],
    [0.3, () => { key("down"); key("k", ["cmd"]) }],
    [0.3, () => key("down")],
    [0.3, () => { expect("the arrow keys move in the menu, not in the list", [chooser.isVisible, selected()], [true, "beta"]); picture("14-menu") }],
    [0.5, () => key("escape")],
    [0.3, () => { expect("escape closes the menu only", [chooser.isVisible, events], [true, []]); key("down") }],
    [0.3, () => { expect("then the arrow keys move in the list", selected(), "gamma"); key("k", ["cmd"]) }],
    [0.3, () => { key("down"); key("return") }],
    [0.4, () => { expect("return runs an action for the row", [chooser.isVisible, events], [false, [["action", "copy", "gamma"]]]); open({ actions, footer: {} }) }],
    [0.3, () => key("k", ["cmd"])],
    [0.3, () => { key("d"); key("e") }],
    [0.3, () => { expect("typing goes to the list", [chooser.text, selected()], ["de", "delta"]); key("k", ["cmd"]) }],
    [0.3, () => key("escape")],
    [0.3, () => key("l")],
    [0.3, () => { expect("the text and its caret outlast the menu", chooser.text, "del"); key("escape") }],
    [0.3, () => expect("escape without the menu dismisses", [chooser.isVisible, events], [false, [["dismiss"]]])],
]

// A small chooser over the list, for the row that is highlighted.
const openOver = () => {
    const list = chooser
    const words = ["copy", "cut", "move", "open", "share"]
    chooser = spoon.create({
        appearance: "dark", screen: () => screen, over: list, placeholder: "Do", rows: (text) => words.filter((one) => one.includes(text)),
        onPick: (row) => events.push(["small", row.label]), onDismiss: () => { events.push(["small left"]); chooser = list; list.show("a") },
    }).show()
}
parts.over = [
    [0, () => open({}, "a")],
    [0.3, () => key("down")],
    [0.3, () => time("open a small one over it", openOver)],
    [0.4, () => { expect("the small one has the keyboard, and nobody is told", [chooser.isVisible, selected(), events], [true, "copy", []]); key("c") }],
    [0.3, () => key("down")],
    [0.3, () => { expect("typing and the arrow keys go to the small one", [chooser.text, selected()], ["c", "cut"]); key("escape") }],
    [0.4, () => { expect("escape leaves it, and the list can open again", [chooser.isVisible, chooser.text, events], [true, "a", [["small left"]]]); openOver() }],
    [0.4, () => click(middle - 200, rowAt(4))],
    [0.4, () => { expect("a click on the list leaves it too", [chooser.isVisible, chooser.text, events.length], [true, "a", 2]); openOver() }],
    [0.4, () => key("down")],
    [0.3, () => key("return")],
    [0.4, () => expect("return picks, and both are closed", [chooser.isVisible, events.at(-1)], [false, ["small", "cut"]])],
]

parts.opening = [
    [0, () => open({}, "ze")],
    [0.4, () => { expect("opens with a text", [chooser.text, selected()], ["ze", "zeta"]); picture("4-given-text"); key("t") }],
    [0.4, () => { expect("typing goes on behind a given text", chooser.text, "zet"); key("escape") }],
    [0.3, () => expect("escape dismisses", [chooser.isVisible, events], [false, [["dismiss"]]])],

    [0, () => open({})],
    // The backdrop does not take the keyboard, so a click on it would prove nothing.
    [0.4, () => { other.frame = new HSRect(area.x + 20, area.y + 80, 300, 0); other.show() }],
    [0.3, () => { expect("another window that takes the keyboard dismisses", [chooser.isVisible, events], [false, [["dismiss"]]]); other.hide() }],

    [0, () => { open({}); chooser.setText("ze") }],
    [0.3, () => key("t")],
    [0.3, () => expect("typing goes on behind a text set right after opening", chooser.text, "zet")],

    [0, () => { open({ hint: () => "zeta" }, "ze"); first = chooser; chooser = spoon.create(plain).show("ga") }],
    [0.3, () => { expect("a second one dismisses the first", [first.isVisible, chooser.isVisible, events], [false, true, [["dismiss"]]]); key("tab") }],
    [0.3, () => expect("and takes tab from it", chooser.text, "gamma")],

    [0, () => { asked = 0; open({ rows: (text) => { asked++; return new Promise((done) => { hs.timer.doAfter(text ? 0.5 : 0, () => done(plain.rows(""))) }) } }) }],
    [0.3, () => { expect("opens when the rows come late", [chooser.isVisible, selected(), asked], [true, "alpha", 1]); key("down"); key("down") }],
    [0.2, () => { expect("moves in rows that came late", selected(), "gamma"); key("r") }],
    [0.2, () => { expect("the highlight stays while rows are on their way", [chooser.text, selected()], ["r", "gamma"]); key("return") }],
    [0.3, () => expect("and return picks it", events, [["pick", "gamma"]])],
]

parts.speed = [
    [0, () => {
        const icon = HSImage.fromSymbol("star")
        open({ rows: () => [{ label: "two\nlines", icon }, { label: "no such app", icon: { app: "none.such" } }, { label: "👩‍👩‍👧 family", positions: [0], icon: { file: "/Applications" } }] })
    }],
    [0.4, () => { expect("takes odd rows", chooser.selected?.label, "two\nlines"); picture("11-odd-rows") }],

    [0.5, () => {
        const thousands = Array.from({ length: 5000 }, (_, index) => ({ label: `file ${index}`, description: "folder" }))
        time("open, 5000 rows", () => open({ rows: () => thousands }))
        time("new rows, 5000", () => chooser.refresh())
        time("move by a row, 5000", () => chooser.select(2500))
    }],
    [0.4, () => { expect("goes far down", selected(), "file 2500"); time("close", () => chooser.hide()) }],
    [0, () => {
        // One opening alone can take twice as long as the next.
        const spent = []
        for (let n = 0; n < 9; n++) {
            chooser?.hide()
            chooser = spoon.create(plain)
            const before = now()
            chooser.show()
            spent.push(now() - before)
        }
        times["open, 30 rows, median of 9"] = Math.round(spent.sort((a, b) => a - b)[4] * 10) / 10
        time("new rows, 30", () => chooser.refresh())
        time("move by a row, 30", () => chooser.select(1))
        chooser.hide()
    }],
    // What opening costs: the chooser of Hammerspoon alone, then ours with little and with much in it.
    [0.3, () => {
        const { variants, stateOf } = require(`${__dirname}/variants.js`)
        const native = hs.chooser.create()
        native.setChoices(stateOf({}).rows.map(({ label }) => ({ text: label })))
        const ways = { "hs.chooser itself": { show: () => native.show(), hide: () => native.hide() } }
        for (const name of ["small", "layout large, all used", "layout standard, all used"]) {
            const one = variants.find((variant) => variant.name === name)
            const { rows, title, logo, placeholder, footer } = stateOf(one)
            const own = spoon.create({ layout: one.layout, appearance: "dark", screen: () => screen, rows, title, placeholder, ...logo ? { logo } : {}, ...footer ? { footer } : {} })
            ways[name] = { show: () => own.show(), hide: () => own.hide() }
        }
        for (const [name, { show, hide }] of Object.entries(ways)) {
            const spent = []
            for (let n = 0; n < 9; n++) {
                const before = now()
                show()
                spent.push(now() - before)
                hide()
            }
            times[`open, median of 9: ${name}`] = Math.round(spent.sort((a, b) => a - b)[4] * 10) / 10
        }
    }],
]

parts.looks = [
    [0, () => { chooser?.hide(); chooser = spoon.demo({ layout: "compact", theme: "Graphite", screen: () => screen, appearance: "light" }).setText("files se") }],
    [0.4, () => picture("5-compact-light")],
    // A picture is taken by another program, so it needs some time before the next change.
    [0.5, () => chooser.setText("a text that is much longer than the field, to see that the completion and the tint go away and nothing else breaks")],
    [0.3, () => picture("6-long-text")],
    [0.4, () => { chooser.hide(); chooser = spoon.demo({ layout: "standard", screen: () => screen, appearance: "dark" }).setText("files s") }],
    [0.4, () => picture("7-standard-dark")],
    [0.5, () => { chooser.hide(); chooser = spoon.demo({ layout: "compact", theme: "Graphite", screen: () => screen, appearance: "dark" }).setText("s") }],
    [0.4, () => picture("8-compact-dark")],
    [0.5, () => { chooser.hide(); chooser = spoon.demo({ layout: "standard", screen: () => screen, appearance: "light" }) }],
    [0.4, () => { picture("9-standard-light") }],
    [0.5, () => { chooser.setText("files s") }],
    [0.3, () => picture("10-standard-light-text")],
    ...["dark", "light"].flatMap((appearance) => /** @type {[number, () => void][]} */ ([
        [0.5, () => { chooser.hide(); chooser = spoon.demo({ layout: "spacious", theme: "Violet", screen: () => screen, appearance }).setText("s") }],
        [0.4, () => picture(`25-spacious-${appearance}`)],
    ])),
    [0.5, () => { chooser.hide(); chooser = spoon.demo({ layout: "plain", screen: () => screen, appearance: "dark" }) }],
    [0.4, () => picture("26-plain-dark")],
    [0.5, () => { chooser.hide(); chooser = spoon.demo({ layout: "large", theme: "Graphite", screen: () => screen, appearance: "dark" }).setText("s") }],
    [0.4, () => picture("12-large-dark")],
    [0.5, () => { chooser.hide(); chooser = spoon.demo({ layout: "large", theme: "Graphite", screen: () => screen, appearance: "light" }) }],
    [0.4, () => picture("13-large-light")],
    [0.5, () => key("k", ["cmd"])],
    [0.4, () => picture("15-large-light-menu")],
    [0.5, () => { chooser.hide(); chooser = spoon.demo({ layout: "compact", theme: "Graphite", screen: () => screen, appearance: "light" }) }],
    [0.3, () => key("k", ["cmd"])],
    [0.4, () => picture("16-compact-light-menu")],
    [0.5, () => { chooser.hide(); chooser = spoon.demo({ layout: "standard", screen: () => screen, appearance: "dark" }) }],
    [0.3, () => key("k", ["cmd"])],
    [0.4, () => picture("17-standard-dark-menu")],
    [0.5, () => { chooser.setText("notes") }],
    [0.3, () => key("k", ["cmd"])],
    [0.4, () => picture("18-short-panel-menu")],
    // The next part may start at once.
    [0.5, () => {}],
]

// The completion before and after Tab, for whoever compares the pictures: no letter may move.
parts.completion = ["standard", "compact", "large", "spacious"].flatMap((layout) => /** @type {[number, () => void][]} */ ([
    [0.3, () => { chooser?.hide(); chooser = spoon.demo({ layout, screen: () => screen, appearance: "dark", title: "" }).setText("sys") }],
    [0.4, () => { expect(`${layout}: has a text to complete`, chooser.text, "sys"); picture(`27-${layout}-completion`) }],
    [0.3, () => key("tab")],
    [0.4, () => { expect(`${layout}: tab completes it`, chooser.text, "system Settings"); picture(`27-${layout}-taken`) }],
    [0.3, () => key("k", ["cmd"])],
    [0.4, () => picture(`28-${layout}-menu`)],
]))

// The pictures of the README, without a row under the mouse.
parts.readme = [
    [0, () => { hs.mouse.setAbsolutePosition(area.x + 5, area.y + area.h - 5); chooser?.hide(); chooser = spoon.demo({ layout: "standard", screen: () => screen, appearance: "dark" }).setText("files s") }],
    [0.5, () => picture("readme-standard")],
    [0.4, () => key("k", ["cmd"])],
    [0.5, () => picture("menu-standard")],
    [0.4, () => { chooser.hide(); chooser = spoon.demo({ layout: "large", theme: "Graphite", screen: () => screen, appearance: "light" }) }],
    [0.4, () => key("k", ["cmd"])],
    [0.5, () => picture("readme-large")],
    [0.4, () => { chooser.hide(); chooser = spoon.demo({ layout: "compact", theme: "Graphite", screen: () => screen, appearance: "dark" }).setText("s") }],
    [0.5, () => { picture("readme-compact"); expect("the pictures of the README are of open choosers", chooser.isVisible, true) }],
    [0.4, () => {}],
]

parts.settings = [
    [0, () => open({ wrap: true, footer: { buttons: [{ id: "f", label: "F", keys: ["F6"] }] } })],
    [0.3, () => key("up")],
    [0.3, () => { expect("up wraps to the last row", selected(), "row 29"); key("down") }],
    [0.3, () => { expect("down wraps to the first row", selected(), "alpha"); key("q") }],
    [0.3, () => key("return")],
    [0.3, () => { expect("return without rows leaves it open", [chooser.isVisible, events], [true, []]); key("f6") }],
    [0.3, () => expect("a function key runs its button", events, [["button", "f"]])],

    [0, () => {
        chooser?.hide()
        const edge = { borderWidth: 1.5, radius: 18, shadow: 32, shadowDrop: 0 }
        const theme = { extends: "Graphite", colors: { border: "#FF9500", shadow: "#FF950099" } }
        chooser = spoon.demo({ layout: { extends: "standard", ...edge }, theme, screen: () => screen, appearance: "dark" })
    }],
    [0.4, () => picture("19-orange-edge")],
    [0.5, () => {
        chooser.hide()
        const own = { textDesign: "monospaced", keycap: { radius: 9 } }
        const theme = { extends: "Graphite", colors: { background: ["#1C1C1F", "#3A2A1A"], selection: ["#FF950066", "#FF950011"] } }
        chooser = spoon.demo({ layout: { extends: "standard", ...own }, theme, screen: () => screen, appearance: "dark" })
    }],
    [0.4, () => picture("20-gradient-monospaced")],
]

// Key caps with an outline only, and badges, as in the launchers that the owner showed.
parts.objects = [
    [0, () => {
        const LABEL = { text: "label", size: "labelSize", weight: "labelWeight" }
        const layout = {
            extends: "standard", keycap: { fill: null, border: "dim", radius: 5 }, badge: {},
            row: { slots: [{ lines: [[LABEL, { badge: "badge", gap: 8 }]] }, { keys: "keys", gap: 10 }] },
        }
        const rows = [{ label: "Quick note", badge: "Pro", keys: ["⌘", "N"] }, { label: "Clipboard", badge: "New", keys: ["⌥", "Space"] }, { label: "Without a badge", keys: ["F6"] }]
        open({ layout, rows: () => rows, hint: undefined })
    }],
    [0.5, () => { expect("opens with badges and outlined key caps", selected(), "Quick note"); picture("21-badges") }],
    [0.4, () => { chooser.hide() }],
]

// A layout with a logo and round buttons beside the text, and a footer that floats over the list.
parts.slots = [
    [0, () => open({
        layout: {
            extends: "large", radius: 18, footerHeight: 44, keycap: { radius: 9, fill: null, border: "dim" },
            layers: ["panel", "fieldSlots", "chips", "placeholder", "hint", "divider", "empty", "headings", "rows", "scrollbar", "footer"],
            button: { height: 28, radius: 99, fill: "keycap" },
            field: { slots: [{ image: "logo", size: 24, gap: 12 }, { input: true }, { buttons: "buttons", gap: 6 }] },
            footer: { floating: true, radius: 99, slots: [{ lines: [[{ text: "text", size: "descriptionSize", color: "dim" }]] }, { buttons: "buttons" }] },
        },
        logo: { app: "com.apple.finder" }, placeholder: "Search",
        fieldButtons: [{ id: "add", icon: { symbol: "plus" } }, { id: "settings", icon: { symbol: "gearshape" } }],
        footer: { text: "30 rows", buttons: [{ id: "open", label: "Open", keys: ["↩"] }, { id: "more", icon: { symbol: "ellipsis" } }] },
    })],
    [0.5, () => picture("22-slots")],
    // The last button ends at the inset of 8, and is 28 wide; the one before it is 6 further left.
    [0.5, () => click(middle + LOOK.width / 2 - 8 - 14, F.y + LOOK.top + 30)],
    [0.3, () => { expect("a click on a button beside the field runs it", [chooser.isVisible, events], [true, [["button", "settings"]]]); events = []; click(middle + LOOK.width / 2 - 8 - 28 - 6 - 14, F.y + LOOK.top + 30) }],
    [0.3, () => { expect("and on the one nearest to the text", events, [["button", "add"]]); events = []; key("g") }],
    [0.3, () => { expect("the field has the keyboard after that", chooser.text, "g"); picture("23-slots-typed") }],
    [0.5, () => { key("delete") }],
    [0.3, () => chooser.select(29)],
    [0.3, () => { expect("goes to the last row", selected(), "row 29"); picture("24-slots-last-row") }],
    [0.5, () => click(middle, F.y + LOOK.top + 61 + 420 - 8 - 22)],
    [0.3, () => expect("a click on the floating footer picks no row under it", [chooser.isVisible, events], [true, []])],
]

// For the owner's own fingers: the same list at three speeds. It counts what the trackpad sends.
const wheel = { events: 0, without: 0, lines: {} }
/** @type {any} */
let counter = null
const SPEEDS = [10, 20, 30]
parts.scroll = [
    [0, () => {
        counter = hs.eventtap.addWatcher([hs.eventtap.eventTypes.scrollWheel], ({ scrollingDeltaY: lines }) => {
            wheel.events++
            if (!lines) wheel.without++
            wheel.lines[Math.abs(lines)] = (wheel.lines[Math.abs(lines)] ?? 0) + 1
            return true
        }, true)
        counter?.start()
    }],
    ...SPEEDS.map((scrollSpeed, index) => /** @type {[number, () => void]} */ ([index ? 8 : 0, () => {
        chooser?.hide()
        const rows = Array.from({ length: 100 }, (_, place) => `row ${place + 1}`)
        chooser = spoon.create({ appearance: "dark", screen: () => screen, rows, scrollSpeed, title: `Please scroll here, slowly and fast: ${index + 1} of 3, scrollSpeed ${scrollSpeed}` }).show()
    }])),
    [8, () => { if (counter) hs.eventtap.removeWatcher(counter); Object.assign(times, { "scroll events": wheel.events, "of these without a line": wheel.without, "events by lines": JSON.stringify(wheel.lines) }) }],
]
// Only run by their names: one needs a person, the other tests nothing.
const BY_NAME = ["scroll", "readme"]

/** @type {string[]} */
const chosen = require(`${__dirname}/parts.json`)
const plan = [
    /** @type {[number, () => void]} */ ([NOTICE, () => {}]),
    ...(chosen.length ? chosen : Object.keys(parts).filter((name) => !BY_NAME.includes(name))).flatMap((name) => parts[name]),
    /** @type {[number, () => void]} */ ([0.5, () => { chooser?.hide(); expect("the app in front stayed there", front(), frontBefore) }]),
]

const seconds = Math.ceil(plan.reduce((sum, [wait]) => sum + wait, 0)) - NOTICE

// --- A backdrop, which also keeps clicks and the pictures away from what is behind it.
const backdrop = hs.canvas.create(area).levelValue(1).clickActivating(false)
backdrop.replaceElements([
    { type: "rectangle", action: "fill", fillColor: "#8FA3B8" },
    {
        type: "text", text: `RichChooser test: please leave the keyboard and the mouse for ${seconds} seconds, starting in ${NOTICE}`,
        textSize: 18, textColor: "#FFFFFF", textAlignment: "center", frame: { x: 0, y: 20, w: area.w, h: 40 },
    },
])
backdrop.show()

function finish() {
    // What a failure left behind: a text that nobody sent, a closed chooser, another app in front
    const left = { open: chooser?.isVisible, text: chooser?.text, events, front: front(), frontBefore }
    chooser?.hide()
    other.hide()
    backdrop.destroy()
    hs.mouse.setAbsolutePosition(mouseBefore.x, mouseBefore.y)
    hs.fs.write(`${__dirname}/result.json`, JSON.stringify({ checks, times, steps: [step, plan.length], left }))
}

let step = 0
function next(index) {
    step = index
    // After a mistake the rest proves little. Mostly somebody typed, and wants the keyboard back.
    if (index === plan.length || checks.some(({ ok }) => !ok)) { finish(); return }
    const [wait, run] = plan[index]
    hs.timer.doAfter(Math.max(0.02, wait), () => {
        try {
            run()
        } catch (error) {
            checks.push({ name: `step ${index} throws`, got: String(error), wanted: null, ok: false })
        }
        next(index + 1)
    })
}
next(0)
