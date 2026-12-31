// The item in the menu bar.

"use strict"

function createMenuBar() {
    /** @type {HSMenuBarItem | null} */
    let item = null
    let shown = ""

    return {
        /**
         * @param {string} title
         * @param {string} symbol The name of an SF Symbol
         * @param {() => HSMenuItem[]} menu Asked each time the menu opens
         */
        show(title, symbol, menu) {
            if (!item) {
                // The name lets macOS remember where the person has put it.
                item = hs.menubar.create(false, "Timers")
                item.setMenu(() => menu())
            }
            if (shown !== symbol) item.setIcon(HSImage.fromSymbol(symbol))
            shown = symbol
            item.title = title
        },
        remove() {
            item?.destroy()
            item = null
            shown = ""
        },
    }
}

module.exports = { createMenuBar }
