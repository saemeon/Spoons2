// Listens to what this Mac plays, and prints how hard something is hit in it: { "at": …, "hits": […], "middles": […] }.
// `at` is the time of the first number, in seconds since 1970. No sound is kept, and none is printed.
//
// Usage: listener SECONDS, or for tests: listener FILE
import AVFoundation
import ScreenCaptureKit

func fail(_ reason: String) -> Never {
    FileHandle.standardError.write(Data("\(reason)\n".utf8))
    exit(1)
}

func tell(_ hits: [Hit], at: Double) {
    let list = { (numbers: [Float]) in numbers.map { String(format: "%.4f", $0) }.joined(separator: ",") }
    print("{\"at\":\(at),\"hits\":[\(list(hits.map(\.all)))],\"middles\":[\(list(hits.map(\.middle)))]}")
}

/// The first number is for the middle of the first piece of sound.
let MIDDLE = Double(SIZE) / 2 / RATE

final class Ear: NSObject, SCStreamOutput, SCStreamDelegate {
    private let ear = Hits()
    private(set) var hits: [Hit] = []
    private(set) var at = 0.0

    func stream(_ stream: SCStream, didOutputSampleBuffer sound: CMSampleBuffer, of type: SCStreamOutputType) {
        guard type == .audio, sound.isValid else { return }
        if at == 0 {
            let ago = CMClockGetTime(CMClockGetHostTimeClock()).seconds - sound.presentationTimeStamp.seconds
            at = Date().timeIntervalSince1970 - ago + MIDDLE
        }
        try? sound.withAudioBufferList { list, _ in
            guard let data = list.first else { return }
            hits += ear.hear(Array(UnsafeBufferPointer<Float>(data)))
        }
    }

    func stream(_ stream: SCStream, didStopWithError error: Error) { fail(error.localizedDescription) }
}

/// macOS gives the sound of the Mac together with its screen. Only the sound is asked for here.
func listen(_ seconds: Double) async throws {
    guard let display = try await SCShareableContent.current.displays.first else { fail("There is no screen") }
    let wanted = SCStreamConfiguration()
    wanted.capturesAudio = true
    wanted.sampleRate = Int(RATE)
    wanted.channelCount = 1
    wanted.width = 2
    wanted.height = 2
    let ear = Ear()
    let queue = DispatchQueue(label: "ear")
    let stream = SCStream(filter: SCContentFilter(display: display, excludingWindows: []), configuration: wanted, delegate: ear)
    try stream.addStreamOutput(ear, type: .audio, sampleHandlerQueue: queue)
    try await stream.startCapture()
    try await Task.sleep(nanoseconds: UInt64(seconds * 1e9))
    try await stream.stopCapture()
    queue.sync { tell(ear.hits, at: ear.at) }
}

func read(_ path: String) throws {
    let file = try AVAudioFile(forReading: URL(fileURLWithPath: path))
    guard let format = AVAudioFormat(standardFormatWithSampleRate: RATE, channels: 1),
          let converter = AVAudioConverter(from: file.processingFormat, to: format),
          let all = AVAudioPCMBuffer(pcmFormat: file.processingFormat, frameCapacity: AVAudioFrameCount(file.length)),
          let out = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: AVAudioFrameCount(Double(file.length) / file.processingFormat.sampleRate * RATE) + 64)
    else { fail("The file has an unknown sound format") }
    try file.read(into: all)
    var given = false
    converter.convert(to: out, error: nil) { _, status in
        status.pointee = given ? .endOfStream : .haveData
        defer { given = true }
        return given ? nil : all
    }
    tell(Hits().hear(Array(UnsafeBufferPointer(start: out.floatChannelData![0], count: Int(out.frameLength)))), at: MIDDLE)
}

@main struct Listener {
    static func main() async {
        let what = CommandLine.arguments.dropFirst().first ?? ""
        do {
            if let seconds = Double(what) { try await listen(seconds) } else { try read(what) }
        } catch { fail(error.localizedDescription) }
    }
}
