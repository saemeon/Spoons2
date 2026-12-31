// The clock, what is kept over a reload, the notification with its sound, and the question for a timer.

"use strict"

const KEY = "Timers.timers"

module.exports = {
    now: () => Math.round(hs.timer.secondsSinceEpoch() * 1000),
    after: (seconds, run) => hs.timer.doAfter(seconds, run),
    load: () => hs.userdefaults.get(KEY),
    save(timers) {
        if (timers.length) hs.userdefaults.set(KEY, timers)
        else hs.userdefaults.clear(KEY)
    },

    /** The sound is not that of the notification, so that a Focus does not silence it. */
    notify(title, body, sound) {
        hs.notify.create({ title, body, sound: false })?.send()
        if (!sound) return
        const found = hs.sound.named(sound)
        if (found) found.play()
        else console.error(`Timers: there is no sound "${sound}". There are: ${hs.sound.systemSounds().join(", ")}`)
    },

    /** Asks for a text; `answer` is called only when one is given. */
    ask(question, hint, text, answer) {
        hs.ui.textPrompt(question).informativeText(hint).defaultText(text).buttons(["Start", "Cancel"])
            .onButton((button, typed) => { if (button === 0) answer(typed) }).show()
    },
}
