// How Sonarr says things about a series and its episodes.

"use strict"

const { arr } = require("./arr.js")

const two = (number) => String(number ?? 0).padStart(2, "0")
const path = ({ titleSlug }) => titleSlug ? `/series/${titleSlug}` : "/activity/queue"

/** "S02E03", or "S02 · 10 episodes" for a download with several. */
function episodesOf(episodes) {
    if (!episodes.length) return ""
    const seasons = new Set(episodes.map(({ seasonNumber }) => seasonNumber))
    if (episodes.length === 1) return `S${two(episodes[0].seasonNumber)}E${two(episodes[0].episodeNumber)}`
    return [seasons.size === 1 ? `S${two(episodes[0].seasonNumber)}` : `${seasons.size} seasons`, `${episodes.length} episodes`].join(" · ")
}

module.exports = {
    createSonarr: arr({
        name: "Sonarr", lookup: "/series/lookup", include: "includeSeries=true&includeEpisode=true&includeUnknownSeriesItems=true", newest: "episodes.airDateUtc", days: 14,
        add: "/series", episodes: { all: "all", future: "future", firstSeason: "firstSeason", lastSeason: "lastSeason" }, id: ({ tvdbId }) => tvdbId,
        added: (tvdbId, searchNow, monitor) => ({ tvdbId, seasonFolder: true, addOptions: { monitor, searchForMissingEpisodes: searchNow } }),
        path, term: ({ tvdbId }) => `tvdb:${tvdbId}`,
        // The search does not say which episodes are there.
        found: () => ({}),
        download: (entries) => ({
            title: entries[0].series?.title ?? entries[0].title ?? "", detail: episodesOf(entries.flatMap(({ episode }) => episode ? [episode] : [])), path: path(entries[0].series ?? {}),
        }),
        release: (episode) => ({
            id: String(episode.id), title: episode.series?.title ?? "", detail: [episodesOf([episode]), episode.title].filter(Boolean).join(" · "),
            release: "episode", date: episode.airDateUtc ? Date.parse(episode.airDateUtc) : null, hasFile: episode.hasFile, monitored: episode.monitored, path: path(episode.series ?? {}),
        }),
    }),
}
