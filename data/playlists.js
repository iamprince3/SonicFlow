/* =========================================================
   SONICFLOW — PLAYLIST DATABASE
   ========================================================= */

const DEFAULT_PLAYLISTS = [

    {
        id: "playlist_001",
        name: "Chill Vibes",
        description: "Relax, slow down and enjoy the moment.",
        owner: "Prince",
        type: "playlist",
        artwork: "gradient-purple",
        songIds: [
            "song_001",
            "song_003",
            "song_007",
            "song_010",
            "song_017"
        ],
        createdAt: "2026-09-01T10:00:00",
        updatedAt: "2026-09-20T18:30:00"
    },

    {
        id: "playlist_002",
        name: "Workout Energy",
        description: "High-energy music for your workout.",
        owner: "Prince",
        type: "playlist",
        artwork: "gradient-orange",
        songIds: [
            "song_006",
            "song_008",
            "song_011",
            "song_016",
            "song_018"
        ],
        createdAt: "2026-09-03T08:00:00",
        updatedAt: "2026-09-19T15:20:00"
    },

    {
        id: "playlist_003",
        name: "Night Drive",
        description: "Neon lights, empty roads and midnight sounds.",
        owner: "Prince",
        type: "playlist",
        artwork: "gradient-blue",
        songIds: [
            "song_002",
            "song_009",
            "song_014",
            "song_001"
        ],
        createdAt: "2026-09-05T21:00:00",
        updatedAt: "2026-09-21T23:10:00"
    },

    {
        id: "playlist_004",
        name: "Focus Flow",
        description: "Music to help you stay focused.",
        owner: "Prince",
        type: "playlist",
        artwork: "gradient-cyan",
        songIds: [
            "song_004",
            "song_005",
            "song_013",
            "song_015",
            "song_017"
        ],
        createdAt: "2026-09-07T12:00:00",
        updatedAt: "2026-09-18T17:40:00"
    }

];


/* =========================================================
   PLAYLIST HELPERS
   ========================================================= */

function getDefaultPlaylists() {

    return DEFAULT_PLAYLISTS.map(
        playlist => ({
            ...playlist,
            songIds: [...playlist.songIds]
        })
    );

}


function getPlaylistById(id) {

    return DEFAULT_PLAYLISTS.find(
        playlist => playlist.id === id
    ) || null;

}


function getPlaylistSongs(playlist) {

    if (!playlist || !Array.isArray(playlist.songIds)) {
        return [];
    }

    return playlist.songIds
        .map(id => getSongById(id))
        .filter(Boolean);

}


/* =========================================================
   PLAYLIST SEARCH
   ========================================================= */

function searchPlaylists(query) {

    if (!query || !query.trim()) {
        return [];
    }

    const search = query
        .trim()
        .toLowerCase();

    return DEFAULT_PLAYLISTS.filter(playlist => {

        return (
            playlist.name.toLowerCase().includes(search) ||
            playlist.description.toLowerCase().includes(search)
        );

    });

}