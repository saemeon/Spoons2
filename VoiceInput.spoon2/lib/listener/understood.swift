// What was understood: the text, how sure that is, and the other readings.
import Foundation

/// What one recogniser understood: its guesses for each part of the sentence, best first.
struct Understood {
    var parts: [[String]] = []
    var sure: [Double] = []

    var text: String { parts.compactMap(\.first).joined().trimmingCharacters(in: .whitespaces) }
    var sureness: Double { sure.isEmpty ? 0 : sure.reduce(0, +) / Double(sure.count) }

    mutating func add(_ text: AttributedString, _ alternatives: [AttributedString]) {
        var seen: [String] = []
        for guess in [text] + alternatives {
            let guess = String(guess.characters)
            if !seen.contains(guess) { seen.append(guess) }
        }
        parts.append(seen)
    }

    /// Whole sentences from the guesses, each with how far it is from the best one.
    func sentences() -> [(text: String, rank: Double)] {
        var all: [(text: String, rank: Double)] = [("", 0)]
        for part in parts {
            all = all.flatMap { before in
                part.enumerated().map { (before.text + $1, before.rank + Double($0)) }
            }
            all = Array(all.sorted { $0.rank < $1.rank }.prefix(40))
        }
        return all
    }
}

/// What both recognisers understood in one language.
struct Reading {
    let language: String
    let dictation: Understood
    let speech: Understood?
    /// Own words of the person, which only the dictation knows.
    let words: [String]

    /// How many of the own words a text has, spelt as the person spells them.
    private func known(_ text: String) -> Int { words.filter { text.contains($0) }.count }

    /// The newer recogniser is better at whole sentences, so its text comes first, unless the
    /// dictation heard more of the own words.
    var text: String {
        if known(dictation.text) > known(speech?.text ?? "") { return dictation.text }
        return [speech?.text, dictation.text].compactMap { $0 }.first { !$0.isEmpty } ?? ""
    }

    /// The readings of both, best first and each once.
    var guesses: [String] {
        let sentences = dictation.sentences() + (speech?.sentences() ?? []).map { ($0.text, $0.rank + 0.5) }
        var guesses: [String] = []
        for (text, _) in sentences.sorted(by: { $0.rank < $1.rank }) {
            let text = text.trimmingCharacters(in: .whitespaces)
            if !text.isEmpty, !guesses.contains(text) { guesses.append(text) }
        }
        return Array(guesses.prefix(30))
    }
}
