/* =========================================================
   SONICFLOW — ALBUM DATABASE
   ========================================================= */

const ALBUMS = [

    {
        id: "album_001",
        title: "After Hours",
        artist: "Nova Lane",
        year: 2026,
        genre: "Electronic",
        tracks: 12,
        artwork: "gradient-purple",
        description: "Late-night electronic sounds for after-dark journeys."
    },

    {
        id: "album_002",
        title: "City Lights",
        artist: "Aero",
        year: 2026,
        genre: "Synthwave",
        tracks: 10,
        artwork: "gradient-blue",
        description: "Neon streets, midnight skies and futuristic sounds."
    },

    {
        id: "album_003",
        title: "Sunset Stories",
        artist: "Luna Ray",
        year: 2025,
        genre: "Pop",
        tracks: 11,
        artwork: "gradient-orange",
        description: "Warm melodies inspired by golden-hour moments."
    },

    {
        id: "album_004",
        title: "Motion",
        artist: "The Vectors",
        year: 2026,
        genre: "Alternative",
        tracks: 9,
        artwork: "gradient-green",
        description: "Alternative sounds built around movement and energy."
    },

    {
        id: "album_005",
        title: "Zero Gravity",
        artist: "Aria Stone",
        year: 2025,
        genre: "R&B",
        tracks: 13,
        artwork: "gradient-pink",
        description: "Smooth atmospheric R&B with a weightless feeling."
    },

    {
        id: "album_006",
        title: "Voltage",
        artist: "Kairo",
        year: 2026,
        genre: "Electronic",
        tracks: 10,
        artwork: "gradient-cyan",
        description: "High-energy electronic music powered by futuristic rhythms."
    },

    {
        id: "album_007",
        title: "Blue",
        artist: "Mira",
        year: 2025,
        genre: "Indie",
        tracks: 8,
        artwork: "gradient-ocean",
        description: "Dreamy indie music inspired by the ocean."
    },

    {
        id: "album_008",
        title: "Escape",
        artist: "Vex",
        year: 2026,
        genre: "Hip-Hop",
        tracks: 12,
        artwork: "gradient-red",
        description: "Modern hip-hop built for the moments when you need to escape."
    },

    {
        id: "album_009",
        title: "Parallel Worlds",
        artist: "Nox",
        year: 2026,
        genre: "Electronic",
        tracks: 14,
        artwork: "gradient-violet",
        description: "Explore alternate worlds through atmospheric electronic music."
    },

    {
        id: "album_010",
        title: "Afterlight",
        artist: "Elara",
        year: 2025,
        genre: "Dream Pop",
        tracks: 10,
        artwork: "gradient-sunset",
        description: "Dreamy vocals and atmospheric melodies."
    },

    {
        id: "album_011",
        title: "Elevation",
        artist: "Atlas",
        year: 2026,
        genre: "Dance",
        tracks: 11,
        artwork: "gradient-yellow",
        description: "Feel-good dance music designed to lift your mood."
    },

    {
        id: "album_012",
        title: "Slow Motion",
        artist: "Velvet",
        year: 2025,
        genre: "R&B",
        tracks: 9,
        artwork: "gradient-magenta",
        description: "Smooth late-night R&B."
    },

    {
        id: "album_013",
        title: "Digital",
        artist: "Cyberia",
        year: 2026,
        genre: "Cyberpunk",
        tracks: 15,
        artwork: "gradient-neon",
        description: "A futuristic cyberpunk soundscape."
    },

    {
        id: "album_014",
        title: "Night Runner",
        artist: "Phantom",
        year: 2026,
        genre: "Synthwave",
        tracks: 12,
        artwork: "gradient-night",
        description: "Fast cars, neon lights and midnight roads."
    },

    {
        id: "album_015",
        title: "Echo",
        artist: "Sol",
        year: 2025,
        genre: "Ambient",
        tracks: 7,
        artwork: "gradient-indigo",
        description: "Minimal ambient soundscapes for deep listening."
    },

    {
        id: "album_016",
        title: "Ignition",
        artist: "Rex",
        year: 2026,
        genre: "Rock",
        tracks: 10,
        artwork: "gradient-fire",
        description: "Raw guitars and high-energy rock."
    },

    {
        id: "album_017",
        title: "Dreamscape",
        artist: "Iris",
        year: 2025,
        genre: "Ambient",
        tracks: 9,
        artwork: "gradient-dream",
        description: "A cinematic journey through dreams."
    },

    {
        id: "album_018",
        title: "Velocity",
        artist: "Rush",
        year: 2026,
        genre: "EDM",
        tracks: 12,
        artwork: "gradient-speed",
        description: "Fast-paced EDM built for maximum energy."
    }
];


/* =========================================================
   ALBUM HELPERS
   ========================================================= */

function getAlbumById(id) {

    return ALBUMS.find(
        album => album.id === id
    ) || null;

}


function getAlbumByTitle(title) {

    return ALBUMS.find(
        album =>
            album.title.toLowerCase() === title.toLowerCase()
    ) || null;

}


function getAlbumsByArtist(artist) {

    return ALBUMS.filter(
        album =>
            album.artist.toLowerCase() === artist.toLowerCase()
    );

}


function getAlbumsByGenre(genre) {

    return ALBUMS.filter(
        album =>
            album.genre.toLowerCase() === genre.toLowerCase()
    );

}


/* =========================================================
   ALBUM SEARCH
   ========================================================= */

function searchAlbums(query) {

    if (!query || !query.trim()) {
        return [];
    }

    const search = query
        .trim()
        .toLowerCase();

    return ALBUMS.filter(album => {

        return (
            album.title.toLowerCase().includes(search) ||
            album.artist.toLowerCase().includes(search) ||
            album.genre.toLowerCase().includes(search)
        );

    });

}