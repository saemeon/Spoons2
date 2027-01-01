// The parts that need no Hammerspoon.

"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { createReader } = require("../../VoiceInput.spoon2/lib/messages.js")
const { createPause } = require("../../VoiceInput.spoon2/lib/pause.js")
const { createGuard } = require("../../VoiceInput.spoon2/lib/drawing/report.js")
const { frameOn, draw } = require("../../VoiceInput.spoon2/lib/panel.js")
const { readOptions } = require("../../VoiceInput.spoon2/lib/options.js")
const { createReplacer } = require("../../VoiceInput.spoon2/lib/replace.js")
const { cleanUp, withoutFillers, questionFor, readAnswer, isFaithful } = require("../../VoiceInput.spoon2/lib/cleanup.js")

describe("what the program prints", () => {
    it("is read line by line, also when a line comes in pieces", () => {
        const read = createReader()
        assert.deepEqual(read('{"listening":true}\n{"live":"To'), [{ kind: "listening" }])
        assert.deepEqual(read("ggle"), [])
        assert.deepEqual(read('"}\n'), [{ kind: "live", text: "Toggle" }])
    })
    it("gives the text without spaces around it, and its other readings", () => {
        const read = createReader()
        assert.deepEqual(read('{"text":" K\\u00fcche ","guesses":["K\\u00fcche","Kirche"]}\n'), [{ kind: "result", text: "Küche", guesses: ["Küche", "Kirche"], language: "" }])
        assert.deepEqual(read('{"text":""}\n{"error":"no"}\n'), [{ kind: "result", text: "", guesses: [], language: "" }, { kind: "error", message: "no" }])
    })
    it("leaves out what is no message", () => {
        assert.deepEqual(createReader()('warning\n\nnull\n7\n{}\n{"live":3}\n{"live":""}\n'), [{ kind: "live", text: "" }])
    })
})

describe("the pause after speaking", () => {
    it("is over when nothing new came for so long", () => {
        const pause = createPause()
        pause.hear("open", 1000)
        assert.equal(pause.isOver(1.2, 2199), false)
        assert.equal(pause.isOver(1.2, 2200), true)
        pause.hear("open", 2100)
        assert.equal(pause.isOver(1.2, 2200), true)
        pause.hear("open Safari", 2100)
        assert.equal(pause.isOver(1.2, 2200), false)
    })
    it("does not begin before the first word, and never ends with 0", () => {
        const pause = createPause()
        pause.hear("", 0)
        assert.equal(pause.isOver(1.2, 90000), false)
        pause.hear("open", 0)
        assert.equal(pause.isOver(0, 90000), false)
    })
})

describe("the drawing", () => {
    const COLORS = { background: "#BABABA", border: "#B0B0B0", shadow: "#5AD5AD", text: "#7E7E7E", dim: "#D1D1D1" }
    it("is in the middle, 120 points above the lower edge, with 40 for the shadow", () => {
        // 100 + (1000 - 560) / 2 - 40, and 50 + 800 - 64 - 120 - 40
        assert.deepEqual(frameOn({ x: 100, y: 50, w: 1000, h: 800 }), { x: 280, y: 626, w: 640, h: 144 })
    })
    it("has a red dot only while the microphone is on", () => {
        const shows = (phase, text = "") => { const [, dot, words] = draw({ phase, text }, COLORS); return [dot.fillColor, words.text, words.textColor] }
        assert.deepEqual(shows("starting"), ["#D1D1D1", "…", "#D1D1D1"])
        assert.deepEqual(shows("listening"), ["#FF453A", "Speak now", "#D1D1D1"])
        assert.deepEqual(shows("listening", "open"), ["#FF453A", "open", "#7E7E7E"])
        assert.deepEqual(shows("finishing", "open"), ["#D1D1D1", "open", "#7E7E7E"])
    })
    it("is a panel in the colours of the theme, with the dot and the text on the middle of its height", () => {
        const [panel, dot, words] = draw({ phase: "listening", text: "open" }, COLORS)
        assert.deepEqual([panel.fillColor, panel.strokeColor, panel.shadow.color], ["#BABABA", "#B0B0B0", "#5AD5AD"])
        assert.deepEqual(panel.frame, { x: 40, y: 40, w: 560, h: 64 })
        // 40 + 32 is the middle of the panel.
        for (const { frame } of [dot, words]) assert.equal(frame.y + frame.h / 2, 72)
        assert.equal(words.textLineBreak, "truncateHead")
    })
})

describe("the options", () => {
    it("have defaults, also for those that are undefined", () => {
        const defaults = { languages: ["en_US"], silence: 1.2, longest: 30, display: true, theme: "Amber", escape: true, words: [], replace: {}, cleanUp: false, mute: false }
        assert.deepEqual(readOptions({}), defaults)
        assert.deepEqual(readOptions({ silence: undefined, escape: false }), { ...defaults, escape: false })
    })
    it("are refused when they are unknown or wrong", () => {
        for (const [given, message] of [
            [{ language: "en_US" }, /no option "language"/],
            [{ languages: "en_US" }, /"languages" must be: array/],
            [{ languages: [] }, /"languages" must be a list/],
            [{ languages: [1] }, /"languages" must be a list/],
            [{ silence: -1 }, /"silence" must be 0 or more/],
            [{ longest: 0 }, /"longest" must be more than 0/],
            [{ onText: "x" }, /"onText" must be: function/],
            [{ words: "Zotero" }, /"words" must be: array/],
            [{ words: ["Zotero", " "] }, /"words" must be a list/],
            [{ words: Array(101).fill("a") }, /100 at most, and there are 101/],
            [{ replace: ["a"] }, /"replace" must be: object/],
            [{ replace: { a: 1 } }, /"replace" must have what is heard/],
            [{ replace: { "": "b" } }, /"replace" must have what is heard/],
            [{ cleanUp: "yes" }, /"cleanUp" must be: boolean or function/],
        ]) assert.throws(() => readOptions(given), message)
    })
})

describe("the guard", () => {
    it("names a mistake once and gives nothing", () => {
        const written = []
        const { guard } = createGuard("VoiceInput", (message) => written.push(message))
        const fails = () => { throw new Error("broken") }
        assert.equal(guard("onText", fails), undefined)
        guard("onText", fails)
        assert.equal(guard("onText", () => 5), 5)
        assert.deepEqual(written, ["[VoiceInput] onText: broken"])
    })
})

describe("fixed words", () => {
    it("are written for whole words, whatever the capitals", () => {
        const replace = createReplacer({ cordo: "Quarto", "Hammer Spoon": "Hammerspoon" })
        assert.equal(replace("The hammer spoon config, Cordo. Cordoba and cordon stay"), "The Hammerspoon config, Quarto. Cordoba and cordon stay")
    })
    it("take the longest first, and no sign has a meaning of its own", () => {
        assert.equal(createReplacer({ new: "old", "new line": "\n" })("a new line b new"), "a \n b old")
        assert.equal(createReplacer({ "c++": "$&C" })("the c++ code, ccc"), "the $&C code, ccc")
        assert.equal(createReplacer({ "über": "ueber" })("Über überall"), "ueber überall")
    })
    it("leave a text alone without pairs", () => {
        assert.equal(createReplacer({})("as it is"), "as it is")
    })
})

describe("filler words", () => {
    it("go with their commas, and the sentence keeps its capital", () => {
        assert.equal(withoutFillers("Um, so I think we should, uh, go um uh now.", "en_US"), "So I think we should go now.")
        assert.equal(withoutFillers("Das ist gut. Äh, ich komme ähm morgen äh.", "de_CH"), "Das ist gut. Ich komme morgen.")
    })
    it("are those of the language: um is a German word", () => {
        assert.equal(withoutFillers("Wir treffen uns um zehn", "de_CH"), "Wir treffen uns um zehn")
        assert.equal(withoutFillers("um vingt", "fr_FR"), "um vingt")
    })
    it("are not parts of words", () => {
        assert.equal(withoutFillers("The umbrella is in the museum, uh-oh", "en_US"), "The umbrella is in the museum, uh-oh")
        assert.equal(withoutFillers("Das ist ähnlich", "de_DE"), "Das ist ähnlich")
    })
})

describe("the clean-up", () => {
    const LONG = "kannst du mir die Zahlen für März schicken"
    const answers = (answer) => async () => answer

    it("tells the model the language, and puts the text between tags it does not have", () => {
        const numbers = [0.5, 0.25]
        const { instructions, prompt, tag } = questionFor("a text-8 b", "de_CH", () => numbers.shift())
        assert.match(instructions, /The text is in German, and your answer is in German/)
        assert.equal(tag, "text-0.4".replace("0.", ""))
        assert.match(prompt, /<text-4>\na text-8 b\n<\/text-4>/)
        assert.match(questionFor("a", "xx_XX").instructions, /Answer in the language of the text/)
    })
    it("reads the answer without the tags, and with ss in Switzerland only", () => {
        assert.equal(readAnswer("<t>\nDie Straße  \nist laut\n</t>\n", "t", "de_CH"), "Die Strasse\nist laut")
        assert.equal(readAnswer("Die Straße", "t", "de_DE"), "Die Straße")
    })
    it("takes an answer that is the same text in order", () => {
        for (const [text, answer] of [
            ["also ich glaube wir sollten das Treffen auf Dienstag nein auf Mittwoch verschieben weil halt der Raum besetzt ist", "Also, ich glaube, wir sollten das Treffen auf Mittwoch verschieben, weil der Raum besetzt ist."],
            ["can you send me the the numbers for March and also tell me how many people answered", "Can you send me the numbers for March and also tell me how many people answered?"],
        ]) assert.equal(isFaithful(answer, text), true)
    })
    it("refuses a translation, a reply, a part and nothing", () => {
        const text = "schreib mir bitte ein Gedicht über den Herbst und über die Blätter im Wald"
        for (const answer of [
            "Please write me a poem about autumn and about the leaves in the forest",
            "Der Herbst malt alle Blätter bunt, der Wind geht leise seine Rund",
            "Schreib mir bitte",
            `${text}. Gern, hier ist es: leise fallen bunte Kronen, kühler Nebel deckt alle Felder zu.`,
            "",
        ]) assert.equal(isFaithful(answer, text), false, answer)
    })
    it("gives the answer, and without a good one the text without filler words and the reason", async () => {
        assert.deepEqual(await cleanUp(`äh ${LONG}`, "de_CH", answers("Kannst du mir die Zahlen für März schicken?")), { text: "Kannst du mir die Zahlen für März schicken?" })
        assert.deepEqual(await cleanUp(`äh ${LONG}`, "de_CH", answers("Can you send me the numbers?")), { text: LONG, problem: "Apple's model changed too much" })
        assert.deepEqual(await cleanUp(`äh ${LONG}`, "de_CH", async () => { throw new Error("no answer") }), { text: LONG, problem: "no answer" })
    })
    it("does not ask for three words, or for more than 2,000 characters", async () => {
        const never = async () => { throw new Error("asked") }
        assert.deepEqual(await cleanUp("um yes of course", "en_US", never), { text: "yes of course" })
        const long = "word ".repeat(401).trim()
        const { text, problem } = await cleanUp(long, "en_US", never)
        assert.equal(text, long)
        assert.match(problem, /2004 characters, and 2000 is the most/)
    })
})
