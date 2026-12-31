// Where the sound comes from: the microphone, or a file for tests.
import AVFoundation

func convert(_ buffer: AVAudioPCMBuffer, _ converter: AVAudioConverter) -> AVAudioPCMBuffer? {
    let ratio = converter.outputFormat.sampleRate / converter.inputFormat.sampleRate
    let capacity = AVAudioFrameCount(Double(buffer.frameLength) * ratio) + 64
    guard let out = AVAudioPCMBuffer(pcmFormat: converter.outputFormat, frameCapacity: capacity) else { return nil }
    var given = false
    converter.convert(to: out, error: nil) { _, status in
        status.pointee = given ? .noDataNow : .haveData
        defer { given = true }
        return given ? nil : buffer
    }
    return out.frameLength > 0 ? out : nil
}

/// Gives the whole file, piece by piece.
func readFile(_ file: AVAudioFile, _ format: AVAudioFormat, _ hear: (AVAudioPCMBuffer) -> Void) throws {
    guard let converter = AVAudioConverter(from: file.processingFormat, to: format) else {
        fail("The file has an unknown sound format")
    }
    while file.framePosition < file.length {
        guard let buffer = AVAudioPCMBuffer(pcmFormat: file.processingFormat, frameCapacity: 4096) else { break }
        try file.read(into: buffer)
        if let out = convert(buffer, converter) { hear(out) }
    }
}

/// Gives what the microphone hears until the input of this program ends.
func readMicrophone(_ format: AVAudioFormat, _ hear: @escaping (AVAudioPCMBuffer) -> Void) async throws {
    guard await AVCaptureDevice.requestAccess(for: .audio) else {
        fail("Hammerspoon 2 may not use the microphone. Allow it in System Settings, Privacy & Security")
    }
    let engine = AVAudioEngine()
    let from = engine.inputNode.outputFormat(forBus: 0)
    guard from.sampleRate > 0, let converter = AVAudioConverter(from: from, to: format) else {
        fail("There is no microphone")
    }
    engine.inputNode.installTap(onBus: 0, bufferSize: 2048, format: from) { buffer, _ in
        if let out = convert(buffer, converter) { hear(out) }
    }
    engine.prepare()
    try engine.start()
    tell(["listening": true])
    while readLine() != nil {}
    engine.stop()
    engine.inputNode.removeTap(onBus: 0)
}
