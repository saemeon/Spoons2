// One recogniser of Apple's Speech library that gets sound and gives what it understood.
import AVFoundation
import Speech

struct Ear {
    let analyzer: SpeechAnalyzer
    let input: AsyncStream<AnalyzerInput>.Continuation
    let result: Task<Understood, Error>

    init(_ module: any SpeechModule, _ format: AVAudioFormat, _ result: Task<Understood, Error>) async throws {
        analyzer = SpeechAnalyzer(modules: [module])
        let (stream, continuation) = AsyncStream.makeStream(of: AnalyzerInput.self)
        input = continuation
        self.result = result
        try await analyzer.prepareToAnalyze(in: format)
        try await analyzer.start(inputSequence: stream)
    }

    /// The recogniser of macOS's dictation, which knows most languages.
    static func dictation(_ index: Int, _ locale: Locale, _ format: AVAudioFormat, _ heard: Heard) async throws -> Ear {
        let preset = DictationTranscriber.Preset.progressiveShortDictation
        let module = DictationTranscriber(
            locale: locale,
            contentHints: preset.contentHints,
            transcriptionOptions: preset.transcriptionOptions,
            reportingOptions: preset.reportingOptions.union([.alternativeTranscriptions]),
            attributeOptions: preset.attributeOptions.union([.transcriptionConfidence]))
        return try await Ear(module, format, Task {
            var all = Understood()
            for try await part in module.results {
                await heard.set(index, all.text + String(part.text.characters))
                guard part.isFinal else { continue }
                all.add(part.text, part.alternatives)
                all.sure += part.text.runs.compactMap(\.transcriptionConfidence)
            }
            return all
        })
    }

    /// The newer one, which knows fewer languages. It is better at whole sentences.
    static func speech(_ locale: Locale, _ format: AVAudioFormat) async throws -> Ear {
        let module = SpeechTranscriber(locale: locale, preset: .transcriptionWithAlternatives)
        return try await Ear(module, format, Task {
            var all = Understood()
            for try await part in module.results where part.isFinal { all.add(part.text, part.alternatives) }
            return all
        })
    }

    func finish() async throws -> Understood {
        input.finish()
        try await analyzer.finalizeAndFinishThroughEndOfInput()
        return try await result.value
    }
}
