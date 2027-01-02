// The dialog that asks for a text.

"use strict"

/**
 * Asks for a text; `answer` is called only when one is given.
 * @param {string} question
 * @param {string} text What stands in the field
 * @param {(text: string) => void} answer
 */
function ask(question, text, answer) {
    hs.ui.textPrompt(question).defaultText(text).buttons(["Play", "Cancel"])
        .onButton((button, typed) => { if (button === 0 && typed.trim()) answer(typed.trim()) }).show()
}

module.exports = { ask }
