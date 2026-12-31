// How hard something is hit, a hundred times a second: how much louder the parts of the sound became.
import Accelerate
import Foundation

let RATE = 48000.0
let HOP = 480
let SIZE = 1024
// The middle sounds, from 560 to 2800 Hz: snares, claps and what is plucked
private let MIDDLES = 12..<60

struct Hit {
    let all: Float
    let middle: Float
}

final class Hits {
    private let transform = vDSP.FFT(log2n: 10, radix: .radix2, ofType: DSPSplitComplex.self)!
    private let window = vDSP.window(ofType: Float.self, usingSequence: .hanningDenormalized, count: SIZE, isHalfWindow: false)
    private var sound: [Float] = []
    private var before = [Float](repeating: 0, count: SIZE / 2)

    /// Takes sound, and gives one hit for each hundredth of a second that is complete.
    func hear(_ more: [Float]) -> [Hit] {
        sound += more
        var hits: [Hit] = []
        while sound.count >= SIZE {
            hits.append(hit(Array(sound[0..<SIZE])))
            sound.removeFirst(HOP)
        }
        return hits
    }

    private func hit(_ piece: [Float]) -> Hit {
        let shaped = vDSP.multiply(piece, window)
        var real = [Float](repeating: 0, count: SIZE / 2), imaginary = real, loud = real
        real.withUnsafeMutableBufferPointer { re in
            imaginary.withUnsafeMutableBufferPointer { im in
                var split = DSPSplitComplex(realp: re.baseAddress!, imagp: im.baseAddress!)
                shaped.withUnsafeBytes { vDSP_ctoz($0.bindMemory(to: DSPComplex.self).baseAddress!, 2, &split, 1, vDSP_Length(SIZE / 2)) }
                transform.forward(input: split, output: &split)
                vDSP.absolute(split, result: &loud)
            }
        }
        // The logarithm, so that a quiet song has hits too
        let now = loud.map { log(1 + 10 * $0) }
        defer { before = now }
        let louder = zip(now, before).map { max(0, $0 - $1) }
        return Hit(all: louder.reduce(0, +) / Float(louder.count), middle: louder[MIDDLES].reduce(0, +) / Float(MIDDLES.count))
    }
}
