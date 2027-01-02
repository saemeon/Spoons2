// What macOS looks like now.

"use strict"

const systemAppearance = () => hs.hostinfo.interfaceStyle() === "dark" ? "dark" : "light"

module.exports = { systemAppearance }
