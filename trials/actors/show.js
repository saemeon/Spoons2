// Plays the trial on the MacBook's own screen and measures how long Hammerspoon is held up. Load
// it in Hammerspoon with require(); each call of `play` gives what it measured in `results`.

"use strict"

const { swarm, run } = require("./actors.js")
const { changes, duration } = require("../../Effects.spoon2/lib/timeline.js")
const player = require("../../Effects.spoon2/lib/player.js")

const creatures = { bird: require("./bird.js"), horse: require("./horse.js") }
const scenes = {
    birds: (size, count = 20) => swarm(creatures.bird, size, Math.random, { count, seconds: 7, colors: ["#2b2f3a", "#3d4557", "#5a4a42"] }),
    horses: (size, count = 3) => run(creatures.horse, size, Math.random, { count, seconds: [4.5, 5.5], colors: ["#7a4a26", "#4a3222", "#b08a5e"] }),
}
const results = []

function play(name, count) {
    const screen = hs.screen.all().find((each) => each.name.startsWith("Built-in")) ?? hs.screen.main()
    const { x, y, w, h } = screen.fullFrame
    const begin = Date.now()
    const parts = scenes[name]({ w, h }, count)
    const made = Date.now()
    let [last, worst, when, slow] = [0, 0, 0, 0]
    let started = 0
    const timer = hs.timer.doEvery(0.02, () => {
        const now = Date.now()
        const gap = now - last
        last = now
        if (gap > worst) [worst, when] = [gap, now - made]
        if (gap > 50) slow += 1
    })
    player.play(parts, { x, y, w, h }, () => {
        timer.stop()
        results.push({ name, count, elements: parts.length, changes: changes(parts).length, make: made - begin, start: started - made, worst, when, over50: slow })
    })
    started = Date.now()
    last = started
    return duration(parts)
}

module.exports = { play, results }
