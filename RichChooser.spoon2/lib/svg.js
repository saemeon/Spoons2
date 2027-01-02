// Writes a panel as an SVG, simpler than it is on the screen unless it gets the drawings of the icons and is asked for the shadow. It is pure, so a
// script in Node can use it without Hammerspoon, to draw the pictures of a documentation.

"use strict"

const { createGuard } = require("./drawing/report.js")
const { still } = require("./still.js")
const { LETTERS, WIDTHS } = require("./widths.js")

const WEIGHTS = { ultraLight: 400, thin: 400, light: 400, regular: 400, medium: 500, semibold: 600, bold: 700, heavy: 700, black: 700 }
const FONT = '-apple-system,BlinkMacSystemFont,"SF Pro Text",Inter,"Segoe UI",Roboto,sans-serif'
const NO_THEMES = { extensions: () => [], read: () => null }
// Where the letters stand, as a share of the font size below the middle of the line.
const BASELINE = 0.35

const PLACES = new Map([...LETTERS].map((letter, index) => [letter, index]))
const weightOf = ({ textWeight = 400 }) => { const weight = WEIGHTS[textWeight] ?? Number(textWeight); return WIDTHS[weight] ? weight : 400 }
// The font sets large letters closer: the size, and how wide a text is then.
const TIGHTER = [[17, 1], [20, 0.972], [22, 0.937], [24, 0.902], [28, 0.88]]
function tightness(size) {
    const next = TIGHTER.findIndex(([at]) => at >= size)
    if (next < 1) return next === 0 ? 1 : 0.88
    const [[low, from], [high, to]] = [TIGHTER[next - 1], TIGHTER[next]]
    return from + (to - from) * (size - low) / (high - low)
}
/** The width of a text on one line. A letter that is not in the table, such as an emoji, counts as wide as it is high. */
const width = (text, font) => [...text].reduce((sum, letter) => sum + (WIDTHS[weightOf(font)][PLACES.get(letter) ?? -1] ?? 1000), 0) / 1000 * font.textSize * tightness(font.textSize)

const escape = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
const short = (value) => String(Math.round(value * 100) / 100)

/** Attributes as text. Numbers are short, and one without a value is left out. */
const attributes = (given) => Object.entries(given).filter(([, value]) => value !== undefined)
    .map(([name, value]) => ` ${name}="${escape(typeof value === "number" ? short(value) : value)}"`).join("")
const tag = (name, given, inside) => `<${name}${attributes(given)}${inside === undefined ? "/>" : `>${inside}</${name}>`}`

/** A colour, `#RRGGBB` or `#RRGGBBAA`, as the attributes of `fill`, `stroke` or `stop`. */
function paint(name, color) {
    const [, solid, alpha] = /^(#[0-9a-f]{6})([0-9a-f]{2})$/i.exec(color) ?? []
    return { [name === "stop" ? "stop-color" : name]: solid ?? color, [`${name}-opacity`]: alpha && parseInt(alpha, 16) / 255 }
}

/** An icon without a drawing: a ring for a symbol, and for an app or a file a tile in a colour of its own with its first letter. */
function plain(icon, color, { x, y, side }, opacity) {
    if (icon.symbol) return tag("circle", { cx: x + side / 2, cy: y + side / 2, r: side * 0.42, fill: "none", opacity, ...paint("stroke", color), "stroke-width": side * 0.09 })
    // `com.apple.Safari` and `/Applications/Safari.app` are both Safari.
    const name = String(icon.app ?? icon.file ?? icon.path ?? "").replace(/\.app$/, "").split(/[./]/).filter(Boolean).at(-1) ?? ""
    const hue = [...name].reduce((sum, letter) => sum + (letter.codePointAt(0) ?? 0), 0) * 47 % 360
    return tag("g", { opacity }, tag("rect", { x, y, width: side, height: side, rx: side * 0.24, fill: `hsl(${hue} 52% 48%)` })
        + tag("text", { x: x + side / 2, y: y + side * 0.7, "font-size": side * 0.56, "font-weight": 600, "text-anchor": "middle", fill: "#FFFFFF" }, escape(name.slice(0, 1).toUpperCase())))
}

/**
 * The shadow of a rectangle, as a shape of its own behind it: a filter on the rectangle itself changes a dark colour
 * a little in WebKit. A canvas blurs with twice the deviation.
 */
function shadowOf({ shadow: { blurRadius, color, offset }, frame: { x, y, w, h } }, rx, define) {
    const at = { x: x + offset.x, y: y + offset.y, width: w, height: h }
    const room = 2 * blurRadius
    const area = { filterUnits: "userSpaceOnUse", x: at.x - room, y: at.y - room, width: w + 2 * room, height: h + 2 * room }
    const filter = define("f", (id) => tag("filter", { id, ...area }, tag("feGaussianBlur", { stdDeviation: blurRadius / 2 })))
    return tag("rect", { ...at, rx, filter: `url(#${filter})`, ...paint("fill", color) })
}

/** The elements as SVG. `define` keeps what is named by others, such as a gradient, and gives its name. */
function shapes(elements, define, hasShadow) {
    const colors = (one) => ({
        ...one.action === "stroke" || one.action === "skip" ? { fill: "none" }
            : one.fillGradientColors ? { fill: `url(#${define("g", (id) => tag("linearGradient", { id }, one.fillGradientColors.map((color, index, all) => tag("stop", { offset: index / (all.length - 1), ...paint("stop", color) })).join("")))})` }
                : paint("fill", one.fillColor),
        ...one.action?.toLowerCase().includes("stroke") ? { ...paint("stroke", one.strokeColor), "stroke-width": one.strokeWidth } : {},
    })
    const kinds = {
        rectangle: (one) => {
            const { x, y, w, h } = one.frame
            if (one.action === "clip") return `<g clip-path="url(#${define("c", (id) => tag("clipPath", { id }, tag("rect", { x, y, width: w, height: h })))})">`
            const radius = Math.min(one.roundedRectRadii?.xRadius ?? one.roundedRectRadii ?? 0, h / 2)
            const rx = radius || undefined
            const shadow = hasShadow && one.withShadow ? shadowOf(one, rx, define) : ""
            return one.action === "skip" ? "" : shadow + tag("rect", { x, y, width: w, height: h, rx, class: one.name, ...colors(one) })
        },
        resetClip: () => "</g>",
        segments: (one) => {
            const points = one.coordinates.map(({ x, y, c1x, c1y, c2x, c2y }, index) => `${index === 0 ? "M" : c1x === undefined ? "L" : `C${[c1x, c1y, c2x, c2y].map(short).join(" ")} `}${short(x)} ${short(y)}`)
            return one.action === "skip" ? "" : tag("path", { d: `${points.join("")}${one.closed ? "Z" : ""}`, ...colors(one) })
        },
        text: (one) => {
            const { x, y, w, h } = one.frame
            const weight = weightOf(one)
            let text = one.text
            // Cut as on the screen, where it is too long.
            if (width(text, one) > w + 1) {
                while (text && width(`${text}…`, one) > w) text = [...text].slice(0, -1).join("")
                text = `${text.trimEnd()}…`
            }
            if (!text.trim()) return ""
            const long = width(text, one)
            const left = { center: x + (w - long) / 2, right: x + w - long }[one.textAlignment] ?? x
            // Its length is given, so that another font takes the same room.
            return tag("text", { x: left, y: y + h / 2 + one.textSize * BASELINE, "font-size": one.textSize, "font-weight": weight === 400 ? undefined : weight, textLength: PLACES.has([...text][0]) ? long : undefined, ...paint("fill", one.textColor) }, escape(text))
        },
        image: ({ frame: { x, y, w, h }, image: { icon, color, drawn }, imageAlpha = 1 }) => {
            const size = Math.min(w, h)
            const at = { x: x + (w - size) / 2, y: y + (h - size) / 2 }
            const opacity = imageAlpha === 1 ? undefined : imageAlpha
            if (drawn?.text) return tag("text", { x: x + w / 2, y: at.y + size * 0.84, "font-size": size * 0.9, "text-anchor": "middle", opacity, ...paint("fill", color) }, escape(drawn.text))
            if (!drawn) return plain(icon, color, { x: at.x + size * 0.1, y: at.y + size * 0.1, side: size * 0.8 }, opacity)
            if (drawn.image) return tag("use", { href: `#${define("i", (id) => tag("image", { id, width: 100, height: 100, href: drawn.image }), drawn.image)}`, transform: `translate(${short(at.x)} ${short(at.y)}) scale(${(size / 100).toFixed(4)})`, opacity })
            const name = define("i", (id) => tag("path", { id, d: drawn.path }), drawn.path)
            return tag("use", { href: `#${name}`, transform: `translate(${short(at.x)} ${short(at.y)}) scale(${(size / drawn.size).toFixed(4)})`, opacity, ...paint("fill", color) })
        },
    }
    return elements.map((one) => {
        if (!kinds[one.type]) throw new Error(`RichChooser: an SVG cannot have the element "${one.type}"`)
        return kinds[one.type](one)
    }).filter(Boolean).join("\n")
}

/** The steps one after the other, without end. Who wants no movement sees the last one. */
function film(seconds) {
    if (seconds.length < 2) return ""
    const all = seconds.reduce((sum, each) => sum + each, 0)
    const last = seconds.length - 1
    let at = 0
    const moves = seconds.map((each, index) => {
        const [from, to] = [at, at += each].map((time) => short(time / all * 100))
        return `.s${index}{opacity:0;animation:s${index} ${short(all)}s step-end infinite}@keyframes s${index}{0%{opacity:${index ? 0 : 1}}${index ? `${from}%{opacity:1}` : ""}${index < last ? `${to}%{opacity:0}` : ""}}`
    })
    return `${moves.join("")}@media(prefers-reduced-motion:reduce){${seconds.map((_, index) => `.s${index}{animation:none;opacity:${index === last ? 1 : 0}}`).join("")}}`
}

/**
 * `steps` are options that are put over the others, one after the other, each shown for its `seconds`, with `press`, the key that is pressed next, below the panel. `label` says what
 * the picture shows, for those who cannot see it. `drawing` gives the drawing of an icon: a path in a square from 0, 0 with this side, a text, such as an emoji, or an image as a `data:` address. `shadow` draws the shadow of the panel too, and without `caret` nothing blinks.
 * @param {Record<string, any> & { steps?: Record<string, any>[], label?: string, shadow?: boolean, caret?: boolean, drawing?: (icon: any, color: string) => { path?: string, size?: number, text?: string, image?: string } | null | undefined }} given The options of `create()`, `text`, `selected`, and these
 * @param {any} [files] Reads the themes of VS Code
 * @returns {string}
 */
function draw({ steps = [{}], label = "", drawing, shadow = false, caret: hasCaret = true, ...options }, files = NO_THEMES) {
    /** @type {Map<string, { id: string, text: string }>} */
    const defined = new Map()
    function define(letter, make, key = make("")) {
        if (!defined.has(key)) { const id = `${letter}${defined.size}`; defined.set(key, { id, text: make(id) }) }
        return defined.get(key)?.id
    }
    // A part that fails would be missing in the picture, and nobody would see it.
    const guards = createGuard("RichChooser", (message) => { throw new Error(message) })
    const image = (icon, color) => ({ icon, color, drawn: drawing?.(icon, color) })
    const sheets = (options.appearance ? [options.appearance] : ["light", "dark"]).map((appearance) => {
        const views = steps.map(({ seconds, press, ...step }) => {
            const { elements, look, field, size } = still({ ...options, ...step }, { appearance, files, guards, width, image, shadow })
            // On the screen the field of macOS draws the caret.
            const caret = { type: "rectangle", action: "fill", name: "caret", fillColor: look.colors.accent, roundedRectRadii: 0.75, frame: { x: field.x + (step.text ?? options.text ? width(step.text ?? options.text, { textSize: look.fieldSize }) + 1 : 0), y: field.y + field.h / 2 - look.fieldSize * 0.62, w: 1.5, h: look.fieldSize * 1.24 } }
            // The key that is pressed next, below the panel.
            const long = press && width(press, { textSize: 13 }) + 20
            const key = press ? [
                { type: "rectangle", action: "strokeAndFill", fillColor: [look.colors.background].flat()[0], strokeColor: look.colors.accent, strokeWidth: 1, roundedRectRadii: 6, frame: { x: (size.w - long) / 2, y: size.h + 9, w: long, h: 24 } },
                { type: "text", text: press, textSize: 13, textColor: look.colors.text, textAlignment: "center", frame: { x: (size.w - long) / 2, y: size.h + 9, w: long, h: 24 } },
            ] : []
            return { size: { w: size.w, h: size.h + (press ? 34 : 0) }, body: shapes([...elements, ...(hasCaret ? [caret] : []), ...key], define, shadow) }
        })
        return { appearance, views }
    })
    const sizes = sheets.flatMap(({ views }) => views.map(({ size }) => size))
    const [w, h] = [Math.max(...sizes.map((size) => size.w)), Math.max(...sizes.map((size) => size.h))]
    const style = `text{font-family:${FONT};white-space:pre}.caret{animation:caret 1.1s step-end infinite}@keyframes caret{50%{opacity:0}}@media(prefers-reduced-motion:reduce){.caret{animation:none}}`
        + (sheets.length > 1 ? ".dark{display:none}@media(prefers-color-scheme:dark){.light{display:none}.dark{display:inline}}" : "") + film(steps.map(({ seconds = 1 }) => seconds))
    const body = sheets.map(({ appearance, views }) => tag("g", { class: appearance }, views.map((view, index) => tag("g", { class: `s${index}` }, `\n${view.body}\n`)).join("\n"))).join("\n")
    return `${tag("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: `0 0 ${w} ${h}`, width: w, height: h, role: "img" }, `${tag("title", {}, escape(label))}${tag("style", {}, style)}${tag("defs", {}, [...defined.values()].map(({ text }) => text).join(""))}\n${body}\n`)}\n`
}

module.exports = { draw, width }
