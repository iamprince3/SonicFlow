/* =========================================================
   SONICFLOW — SONG DATABASE
   Audio intentionally empty for now.
   ========================================================= */

const SONGS = [

    {
        id: "song_001",
        title: "Midnight Drive",
        artist: "Nova Lane",
        album: "After Hours",
        genre: "Electronic",
        duration: 224,
        audio: "",
        artwork: "gradient-purple",
        liked: false
    },

    {
        id: "song_002",
        title: "Neon Dreams",
        artist: "Aero",
        album: "City Lights",
        genre: "Synthwave",
        duration: 198,
        audio: "",
        artwork: "gradient-blue",
        liked: false
    },

    {
        id: "song_003",
        title: "Golden Hour",
        artist: "Luna Ray",
        album: "Sunset Stories",
        genre: "Pop",
        duration: 241,
        audio: "",
        artwork: "gradient-orange",
        liked: false
    },

    {
        id: "song_004",
        title: "Lost in Motion",
        artist: "The Vectors",
        album: "Motion",
        genre: "Alternative",
        duration: 216,
        audio: "",
        artwork: "gradient-green",
        liked: false
    },

    {
        id: "song_005",
        title: "Gravity",
        artist: "Aria Stone",
        album: "Zero Gravity",
        genre: "R&B",
        duration: 203,
        audio: "",
        artwork: "gradient-pink",
        liked: false
    },

    {
        id: "song_006",
        title: "Electric Soul",
        artist: "Kairo",
        album: "Voltage",
        genre: "Electronic",
        duration: 187,
        audio: "",
        artwork: "gradient-cyan",
        liked: false
    },

    {
        id: "song_007",
        title: "Ocean Eyes",
        artist: "Mira",
        album: "Blue",
        genre: "Indie",
        duration: 229,
        audio: "",
        artwork: "gradient-ocean",
        liked: false
    },

    {
        id: "song_008",
        title: "Runaway",
        artist: "Vex",
        album: "Escape",
        genre: "Hip-Hop",
        duration: 193,
        audio: "",
        artwork: "gradient-red",
        liked: false
    },

    {
        id: "song_009",
        title: "Parallel",
        artist: "Nox",
        album: "Parallel Worlds",
        genre: "Electronic",
        duration: 252,
        audio: "",
        artwork: "gradient-violet",
        liked: false
    },

    {
        id: "song_010",
        title: "Afterglow",
        artist: "Elara",
        album: "Afterlight",
        genre: "Dream Pop",
        duration: 235,
        audio: "",
        artwork: "gradient-sunset",
        liked: false
    },

    {
        id: "song_011",
        title: "Higher",
        artist: "Atlas",
        album: "Elevation",
        genre: "Dance",
        duration: 205,
        audio: "",
        artwork: "gradient-yellow",
        liked: false
    },

    {
        id: "song_012",
        title: "Slow Motion",
        artist: "Velvet",
        album: "Slow Motion",
        genre: "R&B",
        duration: 267,
        audio: "",
        artwork: "gradient-magenta",
        liked: false
    },

    {
        id: "song_013",
        title: "Digital Rain",
        artist: "Cyberia",
        album: "Digital",
        genre: "Cyberpunk",
        duration: 218,
        audio: "",
        artwork: "gradient-neon",
        liked: false
    },

    {
        id: "song_014",
        title: "Night Runner",
        artist: "Phantom",
        album: "Night Runner",
        genre: "Synthwave",
        duration: 247,
        audio: "",
        artwork: "gradient-night",
        liked: false
    },

    {
        id: "song_015",
        title: "Echoes",
        artist: "Sol",
        album: "Echo",
        genre: "Ambient",
        duration: 286,
        audio: "",
        artwork: "gradient-indigo",
        liked: false
    },

    {
        id: "song_016",
        title: "Fireline",
        artist: "Rex",
        album: "Ignition",
        genre: "Rock",
        duration: 201,
        audio: "",
        artwork: "gradient-fire",
        liked: false
    },

    {
        id: "song_017",
        title: "Dreamscape",
        artist: "Iris",
        album: "Dreamscape",
        genre: "Ambient",
        duration: 273,
        audio: "",
        artwork: "gradient-dream",
        liked: false
    },

    {
        id: "song_018",
        title: "Velocity",
        artist: "Rush",
        album: "Velocity",
        genre: "EDM",
        duration: 192,
        audio: "",
        artwork: "gradient-speed",
        liked: false
    }
];


/* =========================================================
   HELPERS
   ========================================================= */

function getSongById(id) {
    return SONGS.find(song => song.id === id) || null;
}


function getSongsByArtist(artist) {
    return SONGS.filter(
        song => song.artist.toLowerCase() === artist.toLowerCase()
    );
}


function getSongsByAlbum(album) {
    return SONGS.filter(
        song => song.album.toLowerCase() === album.toLowerCase()
    );
}


function getSongsByGenre(genre) {
    return SONGS.filter(
        song => song.genre.toLowerCase() === genre.toLowerCase()
    );
}


function searchSongs(query) {

    if (!query || !query.trim()) {
        return [];
    }

    const search = query
        .trim()
        .toLowerCase();

    return SONGS.filter(song => {

        return (
            song.title.toLowerCase().includes(search) ||
            song.artist.toLowerCase().includes(search) ||
            song.album.toLowerCase().includes(search) ||
            song.genre.toLowerCase().includes(search)
        );

    });
}