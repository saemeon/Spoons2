// A copy. Change drawing/themes.js and run `npm run drawing`.
// The themes of our own: all colours, for a panel and for a menu in it, in dark and in light. No sizes: those are in
// the layouts of each Spoon. Themes for VS Code are read by vscode.js, and theming.js finds a theme and puts it together.

"use strict"

// A highlight in a strong colour can bring its own `selectedText`, `selectedDim` and `selectedMatch`, for what is
// `text`, `dim` and `match` in the other rows. Without them these stay.

// A neutral grey, with every colour there is: other themes give what differs.
const BASE = {
    colors: {
        dark: {
            background: "#1C1C1F", border: "#48484C", shadow: "#00000066", field: "#2A2A2E", text: "#F2F2F2", dim: "#97979D", hint: "#6E6E75", accent: "#4DAAFC", match: "#6CB6FF",
            line: "#36363A", selection: "#FFFFFF1C", hover: "#FFFFFF0D", keycap: "#FFFFFF1C", chip: "#4DAAFC40", scrollbar: "#FFFFFF40",
        },
        light: {
            background: "#FBFBFC", border: "#C9C9CE", shadow: "#00000066", field: "#FFFFFF", text: "#1D1D1F", dim: "#6E6E75", hint: "#9A9AA1", accent: "#0A5BD0", match: "#0A5BD0",
            line: "#DEDEE2", selection: "#00000014", hover: "#0000000A", keycap: "#00000012", chip: "#0A5BD026", scrollbar: "#00000040",
        },
    },
    menu: { colors: { dark: { background: "#2B2B2F", border: "#56565B", selectedDim: "#AEAEB6" }, light: { background: "#FFFFFF" } } },
}

/** @type {Record<string, any>} */
const themes = {
    // Orange and gold on a warm ground, with an outline and a highlight in bronze.
    Amber: {
        colors: {
            dark: {
                background: "#1F1B18", border: "#C98536", field: "#2A2420", text: "#F5EFE7", dim: "#B5A797", hint: "#7C7064", accent: "#F2AE55", match: "#F2AE55",
                selection: "#8A5826", selectedDim: "#F6E2C6", selectedMatch: "#FFDFA8", line: "#3A322B", hover: "#FFE2B80F", keycap: "#FFE2B822", chip: "#F2AE5538", scrollbar: "#F2AE5560",
            },
            light: {
                background: "#FBF7F1", border: "#D08F40", field: "#FFFFFF", text: "#241C14", dim: "#6F6254", hint: "#A09282", accent: "#9A5410", match: "#9A5410",
                selection: "#F0C38A", selectedDim: "#5C4020", selectedMatch: "#7A3E06", line: "#E8DDCE", hover: "#9A54100D", keycap: "#9A54101C", chip: "#9A541026", scrollbar: "#9A541050",
            },
        },
        menu: { colors: { dark: { background: "#2A2420", border: "#C98536", selection: "#4D3419", selectedDim: "#B5A797" }, light: { background: "#FFFDF9", selection: "#F6E3C8", selectedDim: "#6F6254" } } },
    },
    // A strong violet highlight on a cool ground.
    Violet: {
        colors: {
            dark: { background: "#2A2A31", border: "#4B4B55", accent: "#A9A4E4", match: "#BDB8F2", selection: "#5A54A6", selectedText: "#FFFFFF", selectedDim: "#DAD8F2", selectedMatch: "#D9D5FF", dim: "#A2A2AA" },
            light: { background: "#F3F3F6", border: "#C8C8D0", accent: "#5A54A6", match: "#5A54A6", selection: "#5A54A6", selectedText: "#FFFFFF", selectedDim: "#DEDCF5", selectedMatch: "#D9D5FF" },
        },
        menu: {
            colors: {
                dark: { selection: "#FFFFFF1C", selectedText: "#F2F2F2", selectedDim: "#AEAEB6", selectedMatch: "#BDB8F2" },
                light: { selection: "#5A54A626", selectedText: "#1D1D1F", selectedDim: "#5E5E66", selectedMatch: "#5A54A6" },
            },
        },
    },
    Graphite: BASE,
}

module.exports = { BASE, themes }
