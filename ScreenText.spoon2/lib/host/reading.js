// Reads the text and the codes in a picture file, on this Mac.

"use strict"

// Hammerspoon reads no codes, but macOS does. It prints ASCII, since `hs.task` can drop others.
const CODES = `
ObjC.import("Vision")
function run([path]) {
    const request = $.VNDetectBarcodesRequest.alloc.init
    $.VNImageRequestHandler.alloc.initWithURLOptions($.NSURL.fileURLWithPath(path), $()).performRequestsError($([request]), $())
    const codes = request.results.js.map((code) => code.payloadStringValue.js).filter(Boolean)
    return JSON.stringify(codes).replace(/[^ -~]/g, (sign) => "\\\\u" + sign.charCodeAt(0).toString(16).padStart(4, "0"))
}`

/**
 * @param {string} path
 * @param {{ languages: string[], keepLineBreaks: boolean }} options
 * @returns {Promise<string>} "" when there is none
 */
async function text(path, { languages, keepLineBreaks }) {
    const found = await hs.ocr.recognizeText(path, languages.length ? { languages } : { automaticallyDetectsLanguage: true })
    return keepLineBreaks ? found.text : found.text.replaceAll("\n", " ")
}

/**
 * @param {string} path
 * @returns {Promise<string>} What the QR codes and barcodes say, a line for each; "" without one
 */
async function codes(path) {
    try {
        const { stdout } = await hs.task.runAsync("/usr/bin/osascript", ["-l", "JavaScript", "-e", CODES, path])
        return JSON.parse(stdout).join("\n")
    } catch (error) {
        // The text can still be read.
        console.error(`ScreenText: codes could not be read. ${error.message}`)
        return ""
    }
}

module.exports = { text, codes }
