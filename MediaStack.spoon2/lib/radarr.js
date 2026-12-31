// How Radarr says things about a film.

"use strict"

const { arr } = require("./arr.js")

const RELEASES = { inCinemas: "cinema", digitalRelease: "digital", physicalRelease: "disc" }

const path = ({ tmdbId }) => tmdbId ? `/movie/${tmdbId}` : "/activity/queue"

/** The first release of a film between two times, else the last one it had. */
function releaseIn(film, from, to) {
    const all = Object.entries(RELEASES).filter(([field]) => film[field]).map(([field, release]) => ({ release, date: Date.parse(film[field]) })).sort((a, b) => a.date - b.date)
    // For a missing film `from` is open: the last release that was.
    const inside = all.filter(({ date }) => date >= from && date <= to)
    return (from === -Infinity ? inside.at(-1) : inside[0]) ?? all.at(-1) ?? { release: "", date: null }
}

module.exports = {
    createRadarr: arr({
        name: "Radarr", lookup: "/movie/lookup", include: "includeMovie=true&includeUnknownMovieItems=true", newest: "movieMetadata.digitalRelease", days: 60, hidesSome: true,
        add: "/movie", episodes: {}, id: ({ tmdbId }) => tmdbId,
        added: (tmdbId, searchNow) => ({ tmdbId, minimumAvailability: "released", addOptions: { searchForMovie: searchNow } }),
        path, term: ({ tmdbId }) => `tmdb:${tmdbId}`,
        found: ({ hasFile = false }) => ({ hasFile }),
        download: ([{ movie, title }]) => ({ title: movie?.title ?? title ?? "", detail: movie?.year ? String(movie.year) : "", path: path(movie ?? {}) }),
        release: (film, from, to) => ({ id: String(film.id), title: film.title ?? "", detail: film.year ? String(film.year) : "", ...releaseIn(film, from, to), hasFile: film.hasFile, isOut: film.isAvailable, monitored: film.monitored, path: path(film) }),
    }),
}
