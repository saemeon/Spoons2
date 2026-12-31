// What the program prints: one JSON object on each line.
import Foundation

/// Writes a line in ASCII only. The output reaches Hammerspoon in pieces, and it drops a piece that
/// ends in the middle of a character.
func tell(_ line: [String: Any]) {
    let json = (try? JSONSerialization.data(withJSONObject: line)) ?? Data("{}".utf8)
    let ascii = String(decoding: json, as: UTF8.self).utf16.map { unit in
        unit < 128 ? String(UnicodeScalar(UInt8(unit))) : String(format: "\\u%04x", Int(unit))
    }.joined()
    FileHandle.standardOutput.write(Data((ascii + "\n").utf8))
}

func fail(_ reason: String) -> Never {
    tell(["error": reason])
    exit(1)
}

/// What every language has heard so far. The longest text is shown while the person speaks.
actor Heard {
    private var texts: [Int: String] = [:]

    func set(_ index: Int, _ text: String) {
        texts[index] = text
        tell(["live": texts.values.max { $0.count < $1.count } ?? ""])
    }
}
