// The codes in a picture, read by macOS itself. The pictures are made here, not taken.

"use strict"

const { describe, it, before, after } = require("node:test")
const assert = require("node:assert/strict")
const { execFile } = require("node:child_process")
const fs = require("node:fs")
const os = require("node:os")
const path = require("node:path")
const { promisify } = require("node:util")
const { codes } = require("../../ScreenText.spoon2/lib/host/reading.js")

const run = promisify(execFile)

// Draws a code of Core Image, or nothing, on white.
const MAKE = `
ObjC.import("AppKit"); ObjC.import("CoreImage")
function run([kind, message, path]) {
    const image = $.NSImage.alloc.initWithSize($.NSMakeSize(600, 500))
    image.lockFocus
    $.NSColor.whiteColor.set
    $.NSRectFill($.NSMakeRect(0, 0, 600, 500))
    if (kind !== "none") {
        const filter = $.CIFilter.filterWithName(kind)
        filter.setValueForKey($(message).dataUsingEncoding($.NSUTF8StringEncoding), "inputMessage")
        $.NSCIImageRep.imageRepWithCIImage(filter.outputImage.imageByApplyingTransform($.CGAffineTransformMakeScale(3, 3))).drawAtPoint($.NSMakePoint(60, 60))
    }
    image.unlockFocus
    $.NSBitmapImageRep.imageRepWithData(image.TIFFRepresentation).representationUsingTypeProperties($.NSBitmapImageFileTypePNG, $()).writeToFileAtomically(path, true)
}`

describe("the codes in a picture", { skip: process.platform === "darwin" ? false : "needs macOS" }, () => {
    let folder
    before(() => {
        folder = fs.mkdtempSync(path.join(os.tmpdir(), "screentext-"))
        globalThis.hs = { task: { runAsync: (program, args) => run(program, args) } }
    })
    after(() => { fs.rmSync(folder, { recursive: true }); delete globalThis.hs })

    for (const [kind, message, expected] of [
        ["CIQRCodeGenerator", "https://example.com/ü?a=\"b\"", "https://example.com/ü?a=\"b\""],
        ["CICode128BarcodeGenerator", "ABC-12345", "ABC-12345"],
        ["none", "", ""],
    ]) {
        it(`gives what it says: ${kind}`, async () => {
            const file = path.join(folder, `${kind}.png`)
            await run("/usr/bin/osascript", ["-l", "JavaScript", "-e", MAKE, kind, message, file])
            assert.equal(await codes(file), expected)
        })
    }
    it("prints ASCII only", async () => {
        const printed = []
        globalThis.hs.task.runAsync = async (program, args) => { const result = await run(program, args); printed.push(result.stdout); return result }
        const file = path.join(folder, "ascii.png")
        await run("/usr/bin/osascript", ["-l", "JavaScript", "-e", MAKE, "CIQRCodeGenerator", "Zürich 😀", file])
        assert.equal(await codes(file), "Zürich 😀")
        assert.match(printed[0], /^[ -~]+\n$/)
    })
})
