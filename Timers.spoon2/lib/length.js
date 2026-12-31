// Reads a length of time as people write it, and writes one. Pure: it never touches `hs`.

"use strict"

const UNITS = { h: 3600, m: 60, s: 1 }
const LONGEST = 7 * 24 * 3600

// "10 min", "1.5h", "90 s". The 30 of "1h30" is minutes.
const PART = /^\s*(\d+(?:[.,]\d+)?)\s*(hours?|hrs?|h|minutes?|mins?|m|seconds?|secs?|s)(?!\p{L})/iu
const MINUTES_AFTER_HOURS = /^\d{1,2}(?=\s|$)/
const CLOCK = /^(?:(\d{1,3}):)?(\d{1,3}):([0-5]\d)(?=\s|$)/
const PLAIN = /^\d+(?:[.,]\d+)?(?=\s|$)/
const AT = /^at\s+(\d{1,2})(?::([0-5]\d))?(?:\s*(am|pm))?(?=\s|$)/i

const number = (text) => Number(text.replace(",", "."))

/** "10 min", "1h 30m", "90s": the seconds and how much of the text they take. */
function readParts(text) {
    let seconds = 0
    let rest = text
    for (let part = PART.exec(rest); part; part = PART.exec(rest)) {
        const unit = part[2][0].toLowerCase()
        seconds += number(part[1]) * UNITS[unit]
        rest = rest.slice(part[0].length)
        const minutes = unit === "h" && MINUTES_AFTER_HOURS.exec(rest)
        if (minutes) {
            seconds += Number(minutes[0]) * 60
            rest = rest.slice(minutes[0].length)
        }
    }
    return { seconds, taken: text.length - rest.length }
}

/** The seconds until a time of day, today or else tomorrow; 0 for one that there is not. */
function until(hour, minute, half, now) {
    if (half ? hour < 1 || hour > 12 : hour > 23) return 0
    const due = new Date(now)
    due.setHours(half ? hour % 12 + (/pm/i.test(half) ? 12 : 0) : hour, minute, 0, 0)
    if (due.getTime() <= now) due.setDate(due.getDate() + 1)
    return (due.getTime() - now) / 1000
}

function readStart(text, now) {
    const at = AT.exec(text)
    if (at) return { seconds: until(Number(at[1]), Number(at[2] ?? 0), at[3], now), taken: at[0].length }
    const clock = CLOCK.exec(text)
    if (clock) return { seconds: Number(clock[1] ?? 0) * 3600 + Number(clock[2]) * 60 + Number(clock[3]), taken: clock[0].length }
    const plain = PLAIN.exec(text)
    const parts = readParts(text)
    return parts.taken || !plain ? parts : { seconds: number(plain[0]) * 60, taken: plain[0].length }
}

/**
 * Reads "10", "10 min", "1h 30m", "90s", "1:30" or "at 15:30", and the name after it.
 * @param {string} text
 * @param {number} now In milliseconds
 * @returns {{ seconds: number, name: string } | null} null when it does not begin with a length, or
 *   with one of nothing or of more than a week. Without a name, the name is the length.
 */
function readLength(text, now) {
    const typed = text.trim()
    const { seconds, taken } = readStart(typed, now)
    const rest = typed.slice(taken)
    if (!(seconds > 0 && seconds <= LONGEST) || /^\S/.test(rest)) return null
    return { seconds, name: rest.trim() || (AT.test(typed) ? typed : describeLength(seconds)) }
}

/** 5400 as "1 h 30 min". */
function describeLength(seconds) {
    const all = Math.round(seconds)
    const parts = [[Math.floor(all / 3600), "h"], [Math.floor(all / 60) % 60, "min"], [all % 60, "s"]]
    return parts.filter(([count]) => count).map((part) => part.join(" ")).join(" ") || "0 s"
}

/** 5400 as "1:30:00", 90 as "1:30". */
function clock(seconds) {
    const two = (value) => String(value).padStart(2, "0")
    const minutes = Math.floor(seconds / 60)
    return minutes < 60 ? `${minutes}:${two(seconds % 60)}` : `${Math.floor(minutes / 60)}:${two(minutes % 60)}:${two(seconds % 60)}`
}

/** A moment as the time of day, in the Mac's own way of writing it. */
const timeOfDay = (at) => new Date(at).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })

module.exports = { readLength, describeLength, clock, timeOfDay }
