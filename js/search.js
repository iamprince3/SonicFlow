/* =========================================================
   SONICFLOW — GLOBAL SEARCH ENGINE
   ========================================================= */

class SonicFlowSearch {

    constructor() {

        this.query = "";

        this.results = {
            songs: [],
            albums: [],
            artists: [],
            playlists: []
        };

        this.history = [];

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

        this.history =
            getSearchHistory() || [];

        this.initialized = true;

    }


    /* =====================================================
       SEARCH
       ===================================================== */

    search(
        query,
        options = {}
    ) {

        const cleanQuery =
            String(
                query || ""
            ).trim();

        this.query =
            cleanQuery;

        if (!cleanQuery) {

            this.results = {
                songs: [],
                albums: [],
                artists: [],
                playlists: []
            };

            this.emit();

            return this.results;

        }

        /*
         * Search songs
         */

        const songs =
            this.searchSongs(
                cleanQuery
            );

        /*
         * Search albums
         */

        const albums =
            this.searchAlbums(
                cleanQuery
            );

        /*
         * Search artists
         */

        const artists =
            this.searchArtists(
                cleanQuery
            );

        /*
         * Search playlists
         */

        const playlists =
            this.searchPlaylists(
                cleanQuery
            );


        this.results = {

            songs,
            albums,
            artists,
            playlists

        };


        /*
         * Save search history unless disabled.
         */

        if (
            options.saveHistory !== false
        ) {

            this.addToHistory(
                cleanQuery
            );

        }


        this.emit();

        return this.results;

    }


    /* =====================================================
       SONG SEARCH
       ===================================================== */

    searchSongs(
        query
    ) {

        const value =
            query
                .toLowerCase()
                .trim();

        if (!value) {
            return [];
        }

        return SONGS
            .map(song => {

                const score =
                    this.getSongScore(
                        song,
                        value
                    );

                return {
                    ...song,
                    searchScore:
                        score
                };

            })
            .filter(
                song =>
                    song.searchScore > 0
            )
            .sort(
                (
                    a,
                    b
                ) =>
                    b.searchScore -
                    a.searchScore
            );

    }


    /* =====================================================
       SONG SCORING
       ===================================================== */

    getSongScore(
        song,
        query
    ) {

        let score = 0;

        const title =
            String(
                song.title || ""
            ).toLowerCase();

        const artist =
            String(
                song.artist || ""
            ).toLowerCase();

        const album =
            String(
                song.album || ""
            ).toLowerCase();

        const genre =
            String(
                song.genre || ""
            ).toLowerCase();


        /*
         * Exact title
         */

        if (
            title === query
        ) {

            score += 100;

        }


        /*
         * Title starts with query
         */

        else if (
            title.startsWith(query)
        ) {

            score += 70;

        }


        /*
         * Title contains query
         */

        else if (
            title.includes(query)
        ) {

            score += 50;

        }


        /*
         * Artist
         */

        if (
            artist === query
        ) {

            score += 80;

        } else if (
            artist.startsWith(query)
        ) {

            score += 55;

        } else if (
            artist.includes(query)
        ) {

            score += 35;

        }


        /*
         * Album
         */

        if (
            album === query
        ) {

            score += 60;

        } else if (
            album.includes(query)
        ) {

            score += 25;

        }


        /*
         * Genre
         */

        if (
            genre === query
        ) {

            score += 40;

        } else if (
            genre.includes(query)
        ) {

            score += 15;

        }


        return score;

    }


    /* =====================================================
       ALBUM SEARCH
       ===================================================== */

    searchAlbums(
        query
    ) {

        const value =
            query
                .toLowerCase()
                .trim();

        return ALBUMS
            .map(album => {

                let score = 0;

                const title =
                    album.title
                        .toLowerCase();

                const artist =
                    album.artist
                        .toLowerCase();

                const genre =
                    album.genre
                        .toLowerCase();


                if (
                    title === value
                ) {

                    score += 100;

                } else if (
                    title.startsWith(value)
                ) {

                    score += 70;

                } else if (
                    title.includes(value)
                ) {

                    score += 50;

                }


                if (
                    artist === value
                ) {

                    score += 70;

                } else if (
                    artist.includes(value)
                ) {

                    score += 30;

                }


                if (
                    genre.includes(value)
                ) {

                    score += 15;

                }


                return {
                    ...album,
                    searchScore:
                        score
                };

            })
            .filter(
                album =>
                    album.searchScore > 0
            )
            .sort(
                (
                    a,
                    b
                ) =>
                    b.searchScore -
                    a.searchScore
            );

    }


    /* =====================================================
       ARTIST SEARCH
       ===================================================== */

    searchArtists(
        query
    ) {

        const value =
            query
                .toLowerCase()
                .trim();

        return ARTISTS
            .map(artist => {

                let score = 0;

                const name =
                    artist.name
                        .toLowerCase();

                const genre =
                    artist.genre
                        .toLowerCase();


                if (
                    name === value
                ) {

                    score += 100;

                } else if (
                    name.startsWith(value)
                ) {

                    score += 75;

                } else if (
                    name.includes(value)
                ) {

                    score += 55;

                }


                if (
                    genre === value
                ) {

                    score += 35;

                } else if (
                    genre.includes(value)
                ) {

                    score += 15;

                }


                return {
                    ...artist,
                    searchScore:
                        score
                };

            })
            .filter(
                artist =>
                    artist.searchScore > 0
            )
            .sort(
                (
                    a,
                    b
                ) =>
                    b.searchScore -
                    a.searchScore
            );

    }


    /* =====================================================
       PLAYLIST SEARCH
       ===================================================== */

    searchPlaylists(
        query
    ) {

        const value =
            query
                .toLowerCase()
                .trim();

        return playlistManager
            .getAll()
            .map(playlist => {

                let score = 0;

                const name =
                    String(
                        playlist.name || ""
                    ).toLowerCase();

                const description =
                    String(
                        playlist.description || ""
                    ).toLowerCase();


                if (
                    name === value
                ) {

                    score += 100;

                } else if (
                    name.startsWith(value)
                ) {

                    score += 70;

                } else if (
                    name.includes(value)
                ) {

                    score += 50;

                }


                if (
                    description.includes(
                        value
                    )
                ) {

                    score += 20;

                }


                return {
                    ...playlist,
                    searchScore:
                        score
                };

            })
            .filter(
                playlist =>
                    playlist.searchScore > 0
            )
            .sort(
                (
                    a,
                    b
                ) =>
                    b.searchScore -
                    a.searchScore
            );

    }


    /* =====================================================
       QUICK SEARCH
       ===================================================== */

    quickSearch(
        query,
        limit = 8
    ) {

        const results =
            this.search(
                query,
                {
                    saveHistory: false
                }
            );


        const combined = [

            ...results.songs.map(
                item => ({
                    ...item,
                    type: "song"
                })
            ),

            ...results.artists.map(
                item => ({
                    ...item,
                    type: "artist"
                })
            ),

            ...results.albums.map(
                item => ({
                    ...item,
                    type: "album"
                })
            ),

            ...results.playlists.map(
                item => ({
                    ...item,
                    type: "playlist"
                })
            )

        ];


        return combined
            .sort(
                (
                    a,
                    b
                ) =>
                    (
                        b.searchScore || 0
                    ) -
                    (
                        a.searchScore || 0
                    )
            )
            .slice(
                0,
                limit
            );

    }


    /* =====================================================
       SEARCH HISTORY
       ===================================================== */

    addToHistory(
        query
    ) {

        const value =
            String(
                query || ""
            ).trim();

        if (!value) {
            return;
        }

        addSearchHistory(
            value
        );

        this.history =
            getSearchHistory() || [];

    }


    getHistory() {

        return [
            ...this.history
        ];

    }


    clearHistory() {

        clearSearchHistory();

        this.history = [];

        this.emit(
            "history-cleared"
        );

    }


    removeHistoryItem(
        query
    ) {

        const value =
            String(
                query || ""
            ).trim();

        if (!value) {
            return;
        }

        this.history =
            this.history.filter(
                item =>
                    item !== value
            );

        /*
         * Storage API does not expose
         * item-level deletion, so rewrite
         * the complete history.
         */

        storageSet(
            STORAGE_KEYS.SEARCH_HISTORY,
            this.history
        );

        this.emit(
            "history-updated"
        );

    }


    /* =====================================================
       TRENDING / DISCOVERY
       ===================================================== */

    getTrendingSongs(
        limit = 6
    ) {

        /*
         * Demo implementation.
         * Later this can be replaced with
         * real listening analytics.
         */

        return [
            ...SONGS
        ]
            .sort(
                () =>
                    Math.random() - 0.5
            )
            .slice(
                0,
                limit
            );

    }


    getPopularArtists(
        limit = 6
    ) {

        return [
            ...ARTISTS
        ]
            .sort(
                (
                    a,
                    b
                ) =>
                    (
                        b.monthlyListeners || 0
                    ) -
                    (
                        a.monthlyListeners || 0
                    )
            )
            .slice(
                0,
                limit
            );

    }


    getPopularAlbums(
        limit = 6
    ) {

        return [
            ...ALBUMS
        ]
            .slice(
                0,
                limit
            );

    }


    /* =====================================================
       RESULT COUNTS
       ===================================================== */

    getCounts() {

        return {

            songs:
                this.results.songs.length,

            albums:
                this.results.albums.length,

            artists:
                this.results.artists.length,

            playlists:
                this.results.playlists.length,

            total:
                this.results.songs.length +
                this.results.albums.length +
                this.results.artists.length +
                this.results.playlists.length

        };

    }


    /* =====================================================
       CURRENT RESULTS
       ===================================================== */

    getResults() {

        return {

            ...this.results,

            counts:
                this.getCounts()

        };

    }


    /* =====================================================
       OPEN RESULT
       ===================================================== */

    async openResult(
        result
    ) {

        if (!result) {
            return false;
        }


        switch (
            result.type
        ) {

            case "song":

                await player.loadSong(
                    getSongById(
                        result.id
                    ),
                    true
                );

                return true;


            case "album":

                const albumSongs =
                    getSongsByAlbum(
                        result.title
                    );

                if (
                    !albumSongs.length
                ) {

                    return false;

                }

                player.setQueue(
                    albumSongs
                );

                await player.loadSong(
                    albumSongs[0],
                    true
                );

                return true;


            case "artist":

                const artistSongs =
                    getSongsByArtist(
                        result.name
                    );

                if (
                    !artistSongs.length
                ) {

                    return false;

                }

                player.setQueue(
                    artistSongs
                );

                await player.loadSong(
                    artistSongs[0],
                    true
                );

                return true;


            case "playlist":

                return await playlistManager.play(
                    result.id,
                    0
                );


            default:

                return false;

        }

    }


    /* =====================================================
       EVENTS
       ===================================================== */

    emit(
        eventName = "updated"
    ) {

        window.dispatchEvent(
            new CustomEvent(
                "sonicflow:search",
                {
                    detail: {

                        event:
                            eventName,

                        query:
                            this.query,

                        results:
                            this.getResults(),

                        history:
                            this.getHistory()

                    }
                }
            )
        );

    }

}


/* =========================================================
   GLOBAL SEARCH ENGINE
   ========================================================= */

const searchEngine =
    new SonicFlowSearch();


/* =========================================================
   GLOBAL HELPERS
   ========================================================= */

function searchSonicFlow(
    query
) {

    return searchEngine.search(
        query
    );

}


function quickSearchSonicFlow(
    query,
    limit = 8
) {

    return searchEngine.quickSearch(
        query,
        limit
    );

}