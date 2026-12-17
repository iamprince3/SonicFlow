/* =========================================================
   SONICFLOW — LYRICS ENGINE
   ========================================================= */

class SonicFlowLyrics {

    constructor() {

        this.currentSongId = null;

        this.currentLyrics = [];

        this.currentIndex = 0;

        this.isSynced = false;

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

        this.bindEvents();

        this.initialized = true;

    }


    /* =====================================================
       DEMO LYRICS
       ===================================================== */

    getDemoLyrics(song) {

        if (!song) {
            return [];
        }

        /*
         * Placeholder lyrics structure.
         * Replace with licensed lyrics/API data later.
         */

        return [

            {
                time: 0,
                text: `♪ ${song.title} ♪`
            },

            {
                time: 8,
                text: "The night begins to glow"
            },

            {
                time: 16,
                text: "Lights are moving through the city"
            },

            {
                time: 24,
                text: "Every moment feels alive"
            },

            {
                time: 32,
                text: "We keep moving through the night"
            },

            {
                time: 40,
                text: "Lost inside the rhythm"
            },

            {
                time: 48,
                text: "Let the sound take control"
            },

            {
                time: 56,
                text: "♪ ♪ ♪"
            },

            {
                time: 64,
                text: "The journey continues"
            }

        ];

    }


    /* =====================================================
       LOAD LYRICS
       ===================================================== */

    load(
        song,
        lyrics = null
    ) {

        if (!song) {

            this.clear();

            return;

        }

        this.currentSongId =
            song.id;

        /*
         * Use provided lyrics if available.
         */

        if (
            Array.isArray(lyrics) &&
            lyrics.length
        ) {

            this.currentLyrics =
                lyrics;

            this.isSynced =
                lyrics.some(
                    line =>
                        typeof line.time ===
                        "number"
                );

        } else {

            /*
             * Demo placeholder.
             */

            this.currentLyrics =
                this.getDemoLyrics(
                    song
                );

            this.isSynced = true;

        }

        this.currentIndex = 0;

        this.emit(
            "loaded"
        );

    }


    /* =====================================================
       LOAD PLAIN TEXT
       ===================================================== */

    loadText(
        text
    ) {

        const lines =
            String(
                text || ""
            )
                .split("\n")
                .map(
                    line =>
                        line.trim()
                )
                .filter(Boolean);

        this.currentLyrics =
            lines.map(
                text => ({
                    time: null,
                    text
                })
            );

        this.isSynced = false;

        this.currentIndex = 0;

        this.emit(
            "loaded"
        );

    }


    /* =====================================================
       PARSE LRC
       ===================================================== */

    parseLRC(
        lrcText
    ) {

        const lines =
            String(
                lrcText || ""
            ).split("\n");

        const parsed = [];

        const pattern =
            /\[(\d{1,2}):(\d{2}(?:\.\d{1,3})?)\]\s*(.*)/;


        lines.forEach(
            line => {

                const match =
                    line.match(
                        pattern
                    );

                if (!match) {
                    return;
                }

                const minutes =
                    Number(
                        match[1]
                    );

                const seconds =
                    Number(
                        match[2]
                    );

                const text =
                    match[3].trim();

                parsed.push({

                    time:
                        minutes * 60 +
                        seconds,

                    text

                });

            }
        );


        parsed.sort(
            (
                a,
                b
            ) =>
                a.time -
                b.time
        );


        this.currentLyrics =
            parsed;

        this.isSynced =
            parsed.length > 0;

        this.currentIndex = 0;

        this.emit(
            "loaded"
        );

        return parsed;

    }


    /* =====================================================
       CLEAR
       ===================================================== */

    clear() {

        this.currentSongId =
            null;

        this.currentLyrics =
            [];

        this.currentIndex =
            0;

        this.isSynced =
            false;

        this.emit(
            "cleared"
        );

    }


    /* =====================================================
       GET LYRICS
       ===================================================== */

    getLyrics() {

        return [
            ...this.currentLyrics
        ];

    }


    /* =====================================================
       GET CURRENT LINE
       ===================================================== */

    getCurrentLine(
        currentTime
    ) {

        if (
            !this.currentLyrics.length
        ) {

            return -1;

        }

        if (!this.isSynced) {

            return 0;

        }

        let activeIndex = 0;


        for (
            let i = 0;
            i < this.currentLyrics.length;
            i++
        ) {

            const line =
                this.currentLyrics[i];

            if (
                typeof line.time !==
                "number"
            ) {

                continue;

            }

            if (
                currentTime >=
                line.time
            ) {

                activeIndex = i;

            } else {

                break;

            }

        }

        return activeIndex;

    }


    /* =====================================================
       UPDATE CURRENT LINE
       ===================================================== */

    update(
        currentTime
    ) {

        if (
            !this.currentLyrics.length
        ) {

            return;

        }

        const index =
            this.getCurrentLine(
                currentTime
            );

        if (
            index ===
            this.currentIndex
        ) {

            return;

        }

        this.currentIndex =
            index;

        this.emit(
            "line-changed",
            {
                index,
                line:
                    this.currentLyrics[
                        index
                    ]
            }
        );

    }


    /* =====================================================
       GET CURRENT LINE DATA
       ===================================================== */

    getActiveLine(
        currentTime
    ) {

        const index =
            this.getCurrentLine(
                currentTime
            );

        if (
            index < 0
        ) {

            return null;

        }

        return {

            index,

            line:
                this.currentLyrics[
                    index
                ]

        };

    }


    /* =====================================================
       GET NEXT LINE
       ===================================================== */

    getNextLine() {

        const index =
            this.currentIndex + 1;

        if (
            index >=
            this.currentLyrics.length
        ) {

            return null;

        }

        return this.currentLyrics[
            index
        ];

    }


    /* =====================================================
       GET PREVIOUS LINE
       ===================================================== */

    getPreviousLine() {

        const index =
            this.currentIndex - 1;

        if (
            index < 0
        ) {

            return null;

        }

        return this.currentLyrics[
            index
        ];

    }


    /* =====================================================
       SEEK TO LYRIC
       ===================================================== */

    seekToLine(
        index
    ) {

        if (
            index < 0 ||
            index >=
            this.currentLyrics.length
        ) {

            return false;

        }

        const line =
            this.currentLyrics[
                index
            ];

        if (
            typeof line.time !==
            "number"
        ) {

            return false;

        }

        if (
            window.player
        ) {

            player.seek(
                line.time
            );

        }

        this.currentIndex =
            index;

        this.emit(
            "line-selected",
            {
                index,
                line
            }
        );

        return true;

    }


    /* =====================================================
       FORMAT TIME
       ===================================================== */

    formatTime(
        seconds
    ) {

        const value =
            Math.max(
                0,
                Number(seconds) || 0
            );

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
       RENDER LYRICS
       ===================================================== */

    render(
        container,
        currentTime = 0
    ) {

        if (!container) {
            return;
        }

        container.innerHTML = "";

        if (
            !this.currentLyrics.length
        ) {

            const empty =
                document.createElement(
                    "div"
                );

            empty.className =
                "lyrics-empty";

            empty.textContent =
                "Lyrics unavailable";

            container.appendChild(
                empty
            );

            return;

        }


        const activeIndex =
            this.getCurrentLine(
                currentTime
            );


        this.currentLyrics.forEach(
            (
                line,
                index
            ) => {

                const element =
                    document.createElement(
                        "div"
                    );

                element.className =
                    "lyrics-line";

                if (
                    index ===
                    activeIndex
                ) {

                    element.classList.add(
                        "active"
                    );

                }


                if (
                    typeof line.time ===
                    "number"
                ) {

                    element.dataset.time =
                        line.time;

                    element.addEventListener(
                        "click",
                        () => {

                            this.seekToLine(
                                index
                            );

                        }
                    );

                }


                element.dataset.index =
                    index;

                element.textContent =
                    line.text;

                container.appendChild(
                    element
                );

            }
        );


        this.scrollToActive(
            container,
            activeIndex
        );

    }


    /* =====================================================
       SCROLL ACTIVE LINE
       ===================================================== */

    scrollToActive(
        container,
        index
    ) {

        if (
            index < 0
        ) {

            return;

        }

        const active =
            container.querySelector(
                `[data-index="${index}"]`
            );

        if (!active) {
            return;
        }

        active.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    }


    /* =====================================================
       BIND PLAYER EVENTS
       ===================================================== */

    bindEvents() {

        window.addEventListener(
            "sonicflow:player-update",
            event => {

                const state =
                    event.detail?.state;

                if (!state) {
                    return;
                }


                /*
                 * Load lyrics when song changes.
                 */

                const song =
                    state.currentSong;

                if (
                    song &&
                    song.id !==
                    this.currentSongId
                ) {

                    this.load(
                        song
                    );

                }


                /*
                 * Sync lyrics with playback.
                 */

                if (
                    typeof state.currentTime ===
                    "number"
                ) {

                    this.update(
                        state.currentTime
                    );

                }

            }
        );

    }


    /* =====================================================
       EXPORT CURRENT LYRICS
       ===================================================== */

    exportLRC() {

        if (
            !this.currentLyrics.length
        ) {

            return "";

        }

        return this.currentLyrics
            .map(
                line => {

                    if (
                        typeof line.time !==
                        "number"
                    ) {

                        return line.text;

                    }

                    const minutes =
                        Math.floor(
                            line.time / 60
                        );

                    const seconds =
                        (
                            line.time % 60
                        ).toFixed(2);

                    return `[${String(
                        minutes
                    ).padStart(
                        2,
                        "0"
                    )}:${String(
                        seconds
                    ).padStart(
                        5,
                        "0"
                    )}] ${line.text}`;

                }
            )
            .join("\n");

    }


    /* =====================================================
       EVENTS
       ===================================================== */

    emit(
        eventName,
        data = null
    ) {

        window.dispatchEvent(
            new CustomEvent(
                "sonicflow:lyrics",
                {
                    detail: {

                        event:
                            eventName,

                        data,

                        songId:
                            this.currentSongId,

                        lyrics:
                            this.getLyrics(),

                        activeIndex:
                            this.currentIndex

                    }
                }
            )
        );

    }

}


/* =========================================================
   GLOBAL LYRICS ENGINE
   ========================================================= */

const lyricsEngine =
    new SonicFlowLyrics();


/* =========================================================
   GLOBAL HELPERS
   ========================================================= */

function loadLyrics(
    song,
    lyrics = null
) {

    return lyricsEngine.load(
        song,
        lyrics
    );

}


function parseLyricsLRC(
    text
) {

    return lyricsEngine.parseLRC(
        text
    );

}


function getCurrentLyric(
    currentTime
) {

    return lyricsEngine.getActiveLine(
        currentTime
    );

}