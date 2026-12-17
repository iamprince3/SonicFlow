/* =========================================================
   SONICFLOW — LIBRARY MANAGER
   ========================================================= */

class SonicFlowLibrary {

    constructor() {

        this.likedSongs = [];

        this.recentlyPlayed = [];

        this.activeTab = "all";

        this.initialized = false;

        this.initialize();

    }


    /* =====================================================
       INITIALIZE
       ===================================================== */

    initialize() {

        if (this.initialized) {
            return;
        }

        this.refresh();

        this.initialized = true;

        this.bindEvents();

    }


    /* =====================================================
       REFRESH DATA
       ===================================================== */

    refresh() {

        this.likedSongs =
            getLikedSongs()
                .map(id =>
                    getSongById(id)
                )
                .filter(Boolean);

        this.recentlyPlayed =
            getRecentlyPlayed()
                .map(id =>
                    getSongById(id)
                )
                .filter(Boolean);

    }


    /* =====================================================
       LIKED SONGS
       ===================================================== */

    getLikedSongs() {

        this.refresh();

        return [
            ...this.likedSongs
        ];

    }


    isLiked(songId) {

        return isSongLiked(
            songId
        );

    }


    toggleLike(songId) {

        const song =
            getSongById(songId);

        if (!song) {
            return false;
        }

        const liked =
            toggleLikedSong(
                songId
            );

        this.refresh();

        this.emit(
            liked
                ? "liked"
                : "unliked",
            song
        );

        return liked;

    }


    removeLike(songId) {

        if (
            !isSongLiked(songId)
        ) {

            return false;

        }

        toggleLikedSong(
            songId
        );

        this.refresh();

        this.emit(
            "unliked",
            getSongById(songId)
        );

        return true;

    }


    /* =====================================================
       RECENTLY PLAYED
       ===================================================== */

    getRecentlyPlayed() {

        this.refresh();

        return [
            ...this.recentlyPlayed
        ];

    }


    addRecentlyPlayed(songId) {

        const song =
            getSongById(songId);

        if (!song) {
            return false;
        }

        addToRecentlyPlayed(
            songId
        );

        this.refresh();

        this.emit(
            "recent-added",
            song
        );

        return true;

    }


    clearRecentlyPlayed() {

        saveRecentlyPlayed(
            []
        );

        this.recentlyPlayed =
            [];

        this.emit(
            "recent-cleared"
        );

    }


    /* =====================================================
       ALL SONGS
       ===================================================== */

    getAllSongs() {

        return [
            ...SONGS
        ];

    }


    /* =====================================================
       ALBUMS
       ===================================================== */

    getAllAlbums() {

        return [
            ...ALBUMS
        ];

    }


    /* =====================================================
       ARTISTS
       ===================================================== */

    getAllArtists() {

        return [
            ...ARTISTS
        ];

    }


    /* =====================================================
       GENRES
       ===================================================== */

    getGenres() {

        const genres =
            new Set();

        SONGS.forEach(
            song => {

                if (song.genre) {

                    genres.add(
                        song.genre
                    );

                }

            }
        );

        return [
            ...genres
        ].sort();

    }


    getSongsByGenre(
        genre
    ) {

        if (!genre) {
            return [];
        }

        return SONGS.filter(
            song =>
                song.genre
                    .toLowerCase() ===
                genre.toLowerCase()
        );

    }


    /* =====================================================
       ARTIST COLLECTION
       ===================================================== */

    getArtistCollection(
        artistName
    ) {

        return SONGS.filter(
            song =>
                song.artist ===
                artistName
        );

    }


    /* =====================================================
       ALBUM COLLECTION
       ===================================================== */

    getAlbumCollection(
        albumTitle
    ) {

        return SONGS.filter(
            song =>
                song.album ===
                albumTitle
        );

    }


    /* =====================================================
       SEARCH LIBRARY
       ===================================================== */

    search(
        query
    ) {

        const value =
            String(
                query || ""
            )
                .trim()
                .toLowerCase();

        if (!value) {

            return {
                songs: [],
                albums: [],
                artists: []
            };

        }

        const songs =
            SONGS.filter(
                song =>
                    song.title
                        .toLowerCase()
                        .includes(value) ||

                    song.artist
                        .toLowerCase()
                        .includes(value) ||

                    song.album
                        .toLowerCase()
                        .includes(value) ||

                    song.genre
                        .toLowerCase()
                        .includes(value)
            );

        const albums =
            ALBUMS.filter(
                album =>
                    album.title
                        .toLowerCase()
                        .includes(value) ||

                    album.artist
                        .toLowerCase()
                        .includes(value) ||

                    album.genre
                        .toLowerCase()
                        .includes(value)
            );

        const artists =
            ARTISTS.filter(
                artist =>
                    artist.name
                        .toLowerCase()
                        .includes(value) ||

                    artist.genre
                        .toLowerCase()
                        .includes(value)
            );

        return {
            songs,
            albums,
            artists
        };

    }


    /* =====================================================
       LIBRARY STATISTICS
       ===================================================== */

    getStats() {

        this.refresh();

        const totalDuration =
            SONGS.reduce(
                (
                    total,
                    song
                ) =>
                    total +
                    Number(
                        song.duration || 0
                    ),
                0
            );

        const likedDuration =
            this.likedSongs.reduce(
                (
                    total,
                    song
                ) =>
                    total +
                    Number(
                        song.duration || 0
                    ),
                0
            );

        return {

            totalSongs:
                SONGS.length,

            likedSongs:
                this.likedSongs.length,

            recentlyPlayed:
                this.recentlyPlayed.length,

            albums:
                ALBUMS.length,

            artists:
                ARTISTS.length,

            genres:
                this.getGenres().length,

            totalDuration,

            likedDuration

        };

    }


    /* =====================================================
       FORMAT DURATION
       ===================================================== */

    formatDuration(
        seconds
    ) {

        const value =
            Number(seconds) || 0;

        const minutes =
            Math.floor(
                value / 60
            );

        const remaining =
            Math.floor(
                value % 60
            );

        return `${minutes}:${String(
            remaining
        ).padStart(2, "0")}`;

    }


    /* =====================================================
       GET LIBRARY VIEW
       ===================================================== */

    getView(
        type = "all"
    ) {

        this.refresh();

        switch (
            type
        ) {

            case "liked":

                return this.likedSongs;

            case "recent":

                return this.recentlyPlayed;

            case "downloads":

                /*
                 * No audio files exist yet.
                 * Future implementation can use
                 * IndexedDB / Cache API.
                 */

                return SONGS.filter(
                    song =>
                        Boolean(
                            song.audio
                        )
                );

            case "all":

            default:

                return SONGS;

        }

    }


    /* =====================================================
       PLAY LIBRARY
       ===================================================== */

    async playSongs(
        songs,
        startIndex = 0
    ) {

        if (
            !Array.isArray(songs) ||
            !songs.length
        ) {

            return false;

        }

        player.setQueue(
            songs
        );

        const index =
            Math.max(
                0,
                Math.min(
                    startIndex,
                    songs.length - 1
                )
            );

        await player.loadSong(
            songs[index],
            true
        );

        this.emit(
            "play-library",
            {
                songs,
                index
            }
        );

        return true;

    }


    /* =====================================================
       PLAY LIKED SONGS
       ===================================================== */

    async playLiked(
        startIndex = 0
    ) {

        const songs =
            this.getLikedSongs();

        return await this.playSongs(
            songs,
            startIndex
        );

    }


    /* =====================================================
       PLAY RECENT SONGS
       ===================================================== */

    async playRecent(
        startIndex = 0
    ) {

        const songs =
            this.getRecentlyPlayed();

        return await this.playSongs(
            songs,
            startIndex
        );

    }


    /* =====================================================
       ADD LIBRARY SONG TO QUEUE
       ===================================================== */

    addToQueue(
        songId
    ) {

        const song =
            getSongById(songId);

        if (!song) {
            return false;
        }

        return queueManager.add(
            song
        );

    }


    addToQueueNext(
        songId
    ) {

        const song =
            getSongById(songId);

        if (!song) {
            return false;
        }

        return queueManager.addNext(
            song
        );

    }


    /* =====================================================
       ACTIVE TAB
       ===================================================== */

    setActiveTab(
        tab
    ) {

        const allowed = [
            "all",
            "liked",
            "recent",
            "downloads"
        ];

        if (
            !allowed.includes(tab)
        ) {

            return;

        }

        this.activeTab =
            tab;

        this.emit(
            "tab-changed",
            tab
        );

    }


    getActiveTab() {

        return this.activeTab;

    }


    /* =====================================================
       EVENTS
       ===================================================== */

    bindEvents() {

        window.addEventListener(
            "sonicflow:player-update",
            () => {

                this.refresh();

            }
        );

    }


    emit(
        eventName,
        data = null
    ) {

        window.dispatchEvent(
            new CustomEvent(
                "sonicflow:library",
                {
                    detail: {

                        event:
                            eventName,

                        data,

                        stats:
                            this.getStats()

                    }
                }
            )
        );

    }

}


/* =========================================================
   GLOBAL LIBRARY
   ========================================================= */

const library =
    new SonicFlowLibrary();


/* =========================================================
   GLOBAL HELPERS
   ========================================================= */

function getLibrarySongs() {

    return library.getAllSongs();

}


function getLikedLibrary() {

    return library.getLikedSongs();

}


function getRecentLibrary() {

    return library.getRecentlyPlayed();

}


function toggleSongLike(
    songId
) {

    return library.toggleLike(
        songId
    );

}


function searchLibrary(
    query
) {

    return library.search(
        query
    );

}