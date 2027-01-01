// Hears one sentence in several languages at once, with Apple's Speech library on this Mac, and
// keeps the text of the language it is surest of. It listens until its input ends.
//
//     listener en_US de_CH            the microphone
//     listener --file a.wav en_US     a sound file, for tests
//     listener --word Zotero en_US    with a name it should know; once for each
//
// Each line it prints is JSON: {"listening":true}, {"live":"…"}, then
// {"text":"…","guesses":["…"],"language":"en_US"} or {"error":"…"}. The guesses are other readings of what was said, best first.
import AVFoundation
import Speech

/// The recognisers of one language. Not every language has the newer one.
struct Listener {
    let language: String
    let words: [String]
    let dictation: Ear
    let speech: Ear?

    func hear(_ buffer: AVAudioPCMBuffer) {
        dictation.input.yield(AnalyzerInput(buffer: buffer))
        speech?.input.yield(AnalyzerInput(buffer: buffer))
    }

    func finish() async throws -> Reading {
        Reading(language: language, dictation: try await dictation.finish(), speech: try await speech?.finish(), words: words)
    }
}

/// Stops with an error when macOS does not have a language yet.
func checkLanguages(_ languages: [String]) async {
    let installed = await DictationTranscriber.installedLocales.map(\.identifier)
    for language in languages where !installed.contains(language) {
        fail("\(language) is not on this Mac. There are: \(installed.sorted().joined(separator: ", "))")
    }
}

/// A sound format that all recognisers take.
func commonFormat(_ languages: [String], _ newer: [String]) async -> AVAudioFormat? {
    var modules: [any SpeechModule] = []
    for language in languages {
        let locale = Locale(identifier: language)
        modules.append(DictationTranscriber(locale: locale, preset: .progressiveShortDictation))
        if newer.contains(language) { modules.append(SpeechTranscriber(locale: locale, preset: .transcription)) }
    }
    return modules.isEmpty ? nil : await SpeechAnalyzer.bestAvailableAudioFormat(compatibleWith: modules)
}

func makeListeners(_ languages: [String], _ newer: [String], _ words: [String], _ format: AVAudioFormat) async throws -> [Listener] {
    let heard = Heard()
    var listeners: [Listener] = []
    for (index, language) in languages.enumerated() {
        let locale = Locale(identifier: language)
        let dictation = try await Ear.dictation(index, locale, format, words, heard)
        let speech = newer.contains(language) ? try await Ear.speech(locale, format) : nil
        listeners.append(Listener(language: language, words: words, dictation: dictation, speech: speech))
    }
    return listeners
}

func listen() async throws {
    var languages: [String] = []
    var words: [String] = []
    var file: AVAudioFile?
    var arguments = CommandLine.arguments.dropFirst().makeIterator()
    while let argument = arguments.next() {
        switch argument {
        case "--file": file = try AVAudioFile(forReading: URL(fileURLWithPath: arguments.next() ?? ""))
        case "--word": if let word = arguments.next() { words.append(word) }
        default: languages.append(argument)
        }
    }
    await checkLanguages(languages)
    let newer = await SpeechTranscriber.installedLocales.map(\.identifier)
    guard let format = await commonFormat(languages, newer) else { fail("No language to listen for") }
    let listeners = try await makeListeners(languages, newer, words, format)

    let hear = { (buffer: AVAudioPCMBuffer) in
        for listener in listeners { listener.hear(buffer) }
    }
    if let file {
        try readFile(file, format, hear)
    } else {
        try await readMicrophone(format, hear)
    }

    // The language whose dictation is surest. The first one wins when they are equal.
    var best: Reading?
    for listener in listeners {
        let next = try await listener.finish()
        if let known = best, next.dictation.sureness <= known.dictation.sureness { continue }
        best = next
    }
    tell(["text": best?.text ?? "", "guesses": best?.guesses ?? [], "language": best?.language ?? ""])
}

@main struct Program {
    static func main() async {
        do { try await listen() } catch { fail(error.localizedDescription) }
    }
}
