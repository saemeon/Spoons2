// The sound of the Mac, silent while it listens.

"use strict"

/**
 * Mutes the device that plays. One that is muted already, or that cannot be, is left alone.
 * @returns {{ release: () => void }}
 */
function mute() {
    const device = hs.audiodevice.defaultOutputDevice()
    if (!device || device.muted) return { release() {} }
    device.muted = true
    let isHeld = true
    return {
        release() {
            if (isHeld) device.muted = false
            isHeld = false
        },
    }
}

module.exports = { mute }
