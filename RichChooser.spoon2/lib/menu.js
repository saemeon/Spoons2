// The small menu of actions for one row. It is a list like the big one, with the same rules for
// the highlight and scrolling, and a small look of its own. Pure.

"use strict"

const geometry = require("./geometry.js")
const { createModel, identity } = require("./model.js")

/** The button that opens the menu. No button of somebody else can have this id. */
const BUTTON = { id: Symbol("actions"), label: "Actions", keys: ["⌘", "K"] }

/** A footer with the button at its right end, when there are actions. `own` has another label or keys. */
function withButton(footer, actions, own) {
    if (!actions.length) return footer
    return { ...footer, buttons: [...footer?.buttons ?? [], { ...BUTTON, ...own, id: BUTTON.id }] }
}

/**
 * @param {any} look That of the chooser, which has the menu's look in `menu`
 * @param {any[]} actions
 * @param {any} row The row they are for
 */
function createMenu(look, actions, row) {
    const model = createModel(look.menu)
    model.setRows(actions)
    return {
        look: look.menu, model, actions, row,
        /** Puts it into the panel. Returns the rectangles of the menu. */
        placeIn(places) {
            model.state.origin = geometry.placeMenu(places, look, model.places.panel.h)
            return model.places
        },
        /** Goes on with a new row when it is the same one. Returns whether it is. */
        follow(next) {
            if (!next || identity(next) !== identity(this.row)) return false
            this.row = next
            return true
        },
    }
}

module.exports = { BUTTON, withButton, createMenu }
