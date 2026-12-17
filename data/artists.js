/* =========================================================
   SONICFLOW — ARTIST DATABASE
   ========================================================= */

const ARTISTS = [

    {
        id: "artist_001",
        name: "Nova Lane",
        genre: "Electronic",
        followers: 284000,
        monthlyListeners: 1820000,
        verified: true,
        artwork: "gradient-purple",
        bio: "Electronic artist creating atmospheric sounds for late-night journeys."
    },

    {
        id: "artist_002",
        name: "Aero",
        genre: "Synthwave",
        followers: 412000,
        monthlyListeners: 2640000,
        verified: true,
        artwork: "gradient-blue",
        bio: "Synthwave producer inspired by futuristic cities and neon nights."
    },

    {
        id: "artist_003",
        name: "Luna Ray",
        genre: "Pop",
        followers: 820000,
        monthlyListeners: 5100000,
        verified: true,
        artwork: "gradient-orange",
        bio: "Pop artist known for warm vocals and cinematic melodies."
    },

    {
        id: "artist_004",
        name: "The Vectors",
        genre: "Alternative",
        followers: 175000,
        monthlyListeners: 980000,
        verified: true,
        artwork: "gradient-green",
        bio: "Alternative band combining modern production with live instrumentation."
    },

    {
        id: "artist_005",
        name: "Aria Stone",
        genre: "R&B",
        followers: 610000,
        monthlyListeners: 3700000,
        verified: true,
        artwork: "gradient-pink",
        bio: "R&B vocalist blending smooth melodies with atmospheric production."
    },

    {
        id: "artist_006",
        name: "Kairo",
        genre: "Electronic",
        followers: 325000,
        monthlyListeners: 2100000,
        verified: true,
        artwork: "gradient-cyan",
        bio: "Electronic producer focused on energetic futuristic sound."
    },

    {
        id: "artist_007",
        name: "Mira",
        genre: "Indie",
        followers: 198000,
        monthlyListeners: 1300000,
        verified: false,
        artwork: "gradient-ocean",
        bio: "Indie artist creating dreamy music inspired by nature and oceans."
    },

    {
        id: "artist_008",
        name: "Vex",
        genre: "Hip-Hop",
        followers: 530000,
        monthlyListeners: 3400000,
        verified: true,
        artwork: "gradient-red",
        bio: "Hip-hop artist combining modern beats with introspective lyrics."
    },

    {
        id: "artist_009",
        name: "Nox",
        genre: "Electronic",
        followers: 290000,
        monthlyListeners: 1700000,
        verified: true,
        artwork: "gradient-violet",
        bio: "Electronic artist exploring dark atmospheric soundscapes."
    },

    {
        id: "artist_010",
        name: "Elara",
        genre: "Dream Pop",
        followers: 450000,
        monthlyListeners: 2950000,
        verified: true,
        artwork: "gradient-sunset",
        bio: "Dream-pop artist creating soft cinematic soundscapes."
    },

    {
        id: "artist_011",
        name: "Atlas",
        genre: "Dance",
        followers: 710000,
        monthlyListeners: 4200000,
        verified: true,
        artwork: "gradient-yellow",
        bio: "Dance producer creating uplifting electronic anthems."
    },

    {
        id: "artist_012",
        name: "Velvet",
        genre: "R&B",
        followers: 360000,
        monthlyListeners: 2400000,
        verified: false,
        artwork: "gradient-magenta",
        bio: "Smooth R&B artist specialising in late-night music."
    },

    {
        id: "artist_013",
        name: "Cyberia",
        genre: "Cyberpunk",
        followers: 215000,
        monthlyListeners: 1450000,
        verified: true,
        artwork: "gradient-neon",
        bio: "Cyberpunk producer building futuristic digital worlds through sound."
    },

    {
        id: "artist_014",
        name: "Phantom",
        genre: "Synthwave",
        followers: 510000,
        monthlyListeners: 3200000,
        verified: true,
        artwork: "gradient-night",
        bio: "Synthwave artist inspired by night drives and retro-futuristic cinema."
    },

    {
        id: "artist_015",
        name: "Sol",
        genre: "Ambient",
        followers: 142000,
        monthlyListeners: 870000,
        verified: false,
        artwork: "gradient-indigo",
        bio: "Ambient composer focused on minimal and cinematic sound."
    },

    {
        id: "artist_016",
        name: "Rex",
        genre: "Rock",
        followers: 620000,
        monthlyListeners: 3800000,
        verified: true,
        artwork: "gradient-fire",
        bio: "Rock musician delivering powerful guitar-driven performances."
    },

    {
        id: "artist_017",
        name: "Iris",
        genre: "Ambient",
        followers: 185000,
        monthlyListeners: 1100000,
        verified: false,
        artwork: "gradient-dream",
        bio: "Ambient artist creating cinematic dream-inspired compositions."
    },

    {
        id: "artist_018",
        name: "Rush",
        genre: "EDM",
        followers: 940000,
        monthlyListeners: 6200000,
        verified: true,
        artwork: "gradient-speed",
        bio: "EDM producer known for high-energy festival-ready tracks."
    }
];


/* =========================================================
   ARTIST HELPERS
   ========================================================= */

function getArtistById(id) {

    return ARTISTS.find(
        artist => artist.id === id
    ) || null;

}


function getArtistByName(name) {

    return ARTISTS.find(
        artist =>
            artist.name.toLowerCase() === name.toLowerCase()
    ) || null;

}


function getArtistsByGenre(genre) {

    return ARTISTS.filter(
        artist =>
            artist.genre.toLowerCase() === genre.toLowerCase()
    );

}


/* =========================================================
   ARTIST SEARCH
   ========================================================= */

function searchArtists(query) {

    if (!query || !query.trim()) {
        return [];
    }

    const search = query
        .trim()
        .toLowerCase();

    return ARTISTS.filter(artist => {

        return (
            artist.name.toLowerCase().includes(search) ||
            artist.genre.toLowerCase().includes(search)
        );

    });

}


/* =========================================================
   FORMAT LISTENER COUNT
   ========================================================= */

function formatListeners(number) {

    if (number >= 1000000) {

        return (
            (number / 1000000)
                .toFixed(number >= 10000000 ? 0 : 1)
            + "M"
        );

    }

    if (number >= 1000) {

        return (
            (number / 1000)
                .toFixed(number >= 100000 ? 0 : 1)
            + "K"
        );

    }

    return number.toString();

}