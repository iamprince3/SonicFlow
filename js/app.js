/* =========================================================
   SONICFLOW — APPLICATION BOOTSTRAP
   ========================================================= */

class SonicFlowApp {

    constructor() {

        this.version = "1.0.0";

        this.initialized = false;

        this.ready = false;

        this.startedAt = null;

        this.modules = {

            storage: false,

            audio: false,

            player: false,

            queue: false,

            library: false,

            playlist: false,

            search: false,

            lyrics: false,

            visualizer: false,

            ui: false

        };

    }


    /* =====================================================
       START APPLICATION
       ===================================================== */

    async start() {

        if (this.initialized) {
            return;
        }

        this.startedAt =
            Date.now();

        console.log(
            "%cSonicFlow starting...",
            "font-weight:700"
        );


        try {

            this.initializeStorage();

            this.initializeAudio();

            this.initializePlayer();

            this.initializeQueue();

            this.initializeLibrary();

            this.initializePlaylists();

            this.initializeSearch();

            this.initializeLyrics();

            this.initializeVisualizer();

            this.initializeUI();

            this.restoreApplicationState();

            this.bindGlobalEvents();

            this.ready = true;

            this.initialized = true;

            this.emitReady();

            console.log(
                "%cSonicFlow ready.",
                "font-weight:700"
            );

        } catch (error) {

            console.error(
                "SonicFlow startup failed:",
                error
            );

            this.showStartupError(
                error
            );

        }

    }


    /* =====================================================
       STORAGE
       ===================================================== */

    initializeStorage() {

        try {

            getSettings();

            this.modules.storage =
                true;

        } catch (error) {

            console.error(
                "Storage initialization failed:",
                error
            );

        }

    }


    /* =====================================================
       AUDIO
       ===================================================== */

    initializeAudio() {

        if (
            typeof audioEngine !==
            "undefined"
        ) {

            const settings =
                getSettings();

            const volume =
                Number(
                    settings.volume ?? 80
                );

            audioEngine.setVolume(
                volume / 100
            );

            audioEngine.setPlaybackRate(
                Number(
                    settings.playbackRate ?? 1
                )
            );

            this.modules.audio =
                true;

        }

    }


    /* =====================================================
       PLAYER
       ===================================================== */

    initializePlayer() {

        if (
            typeof player !==
            "undefined"
        ) {

            player.initialize();

            this.modules.player =
                true;

        }

    }


    /* =====================================================
       QUEUE
       ===================================================== */

    initializeQueue() {

        if (
            typeof queueManager !==
            "undefined"
        ) {

            queueManager.initialize();

            /*
             * Restore stored queue.
             */

            const queue =
                queueManager.getQueue();

            if (
                queue.length &&
                typeof player !==
                "undefined"
            ) {

                player.setQueue(
                    queue
                );

            }

            this.modules.queue =
                true;

        }

    }


    /* =====================================================
       LIBRARY
       ===================================================== */

    initializeLibrary() {

        if (
            typeof library !==
            "undefined"
        ) {

            library.initialize();

            this.modules.library =
                true;

        }

    }


    /* =====================================================
       PLAYLISTS
       ===================================================== */

    initializePlaylists() {

        if (
            typeof playlistManager !==
            "undefined"
        ) {

            playlistManager.initialize();

            this.modules.playlist =
                true;

        }

    }


    /* =====================================================
       SEARCH
       ===================================================== */

    initializeSearch() {

        if (
            typeof searchEngine !==
            "undefined"
        ) {

            searchEngine.initialize();

            this.modules.search =
                true;

        }

    }


    /* =====================================================
       LYRICS
       ===================================================== */

    initializeLyrics() {

        if (
            typeof lyricsEngine !==
            "undefined"
        ) {

            lyricsEngine.initialize();

            this.modules.lyrics =
                true;

        }

    }


    /* =====================================================
       VISUALIZER
       ===================================================== */

    initializeVisualizer() {

        if (
            typeof visualizer !==
            "undefined"
        ) {

            const settings =
                getSettings();

            visualizer.setEnabled(
                settings.visualizer !==
                false
            );

            /*
             * Canvas may not exist during
             * early initialization.
             */

            visualizer.autoInitialize();

            this.modules.visualizer =
                true;

        }

    }


    /* =====================================================
       UI
       ===================================================== */

    initializeUI() {

        if (
            typeof ui !==
            "undefined"
        ) {

            ui.initialize();

            this.modules.ui =
                true;

        }

    }


    /* =====================================================
       RESTORE APPLICATION STATE
       ===================================================== */

    restoreApplicationState() {

        const settings =
            getSettings();


        /* -------------------------------------------------
           Theme
           ------------------------------------------------- */

        const theme =
            settings.theme ||
            "dark";

        document.body.dataset.theme =
            theme;


        /* -------------------------------------------------
           Playback rate
           ------------------------------------------------- */

        if (
            typeof audioEngine !==
            "undefined"
        ) {

            audioEngine.setPlaybackRate(
                Number(
                    settings.playbackRate ?? 1
                )
            );

        }


        /* -------------------------------------------------
           Restore last song
           ------------------------------------------------- */

        const playerState =
            getStoredPlayerState();


        if (
            playerState &&
            playerState.currentSongId
        ) {

            const song =
                getSongById(
                    playerState.currentSongId
                );

            if (song) {

                /*
                 * Load metadata only.
                 * Do not autoplay.
                 */

                player.loadSong(
                    song,
                    false
                ).then(
                    () => {

                        if (
                            typeof playerState.currentTime ===
                            "number"
                        ) {

                            player.seek(
                                playerState.currentTime
                            );

                        }

                    }
                );

            }

        }


        /* -------------------------------------------------
           Initial UI
           ------------------------------------------------- */

        if (
            typeof ui !==
            "undefined"
        ) {

            ui.updatePlayer();

            ui.renderHome();

        }

    }


    /* =====================================================
       GLOBAL EVENTS
       ===================================================== */

    bindGlobalEvents() {


        /* -------------------------------------------------
           Player updates
           ------------------------------------------------- */

        window.addEventListener(
            "sonicflow:player-update",
            event => {

                const state =
                    event.detail?.state;

                if (!state) {
                    return;
                }

                this.updateDocumentTitle(
                    state
                );

            }
        );


        /* -------------------------------------------------
           Keyboard shortcut: ?
           ------------------------------------------------- */

        document.addEventListener(
            "keydown",
            event => {

                if (
                    event.key === "?" &&
                    !this.isTyping()
                ) {

                    this.showKeyboardHelp();

                }

            }
        );


        /* -------------------------------------------------
           Before page unload
           ------------------------------------------------- */

        window.addEventListener(
            "beforeunload",
            () => {

                this.saveApplicationState();

            }
        );


        /* -------------------------------------------------
           Visibility change
           ------------------------------------------------- */

        document.addEventListener(
            "visibilitychange",
            () => {

                if (
                    document.hidden
                ) {

                    this.saveApplicationState();

                }

            }
        );

    }


    /* =====================================================
       SAVE APPLICATION STATE
       ===================================================== */

    saveApplicationState() {

        if (
            typeof player ===
            "undefined"
        ) {

            return;

        }

        try {

            player.saveState();

        } catch (error) {

            console.warn(
                "Could not save player state:",
                error
            );

        }

        try {

            if (
                typeof queueManager !==
                "undefined"
            ) {

                queueManager.persist();

            }

        } catch (error) {

            console.warn(
                "Could not save queue:",
                error
            );

        }

    }


    /* =====================================================
       DOCUMENT TITLE
       ===================================================== */

    updateDocumentTitle(
        state
    ) {

        if (
            !state.currentSong
        ) {

            document.title =
                "SonicFlow";

            return;

        }

        const song =
            state.currentSong;

        document.title =
            state.isPlaying
                ? `▶ ${song.title} — ${song.artist}`
                : `${song.title} — ${song.artist}`;

    }


    /* =====================================================
       KEYBOARD HELP
       ===================================================== */

    showKeyboardHelp() {

        const existing =
            document.querySelector(
                ".keyboard-help-overlay"
            );

        if (existing) {

            existing.remove();

            return;

        }


        const overlay =
            document.createElement(
                "div"
            );

        overlay.className =
            "keyboard-help-overlay";


        overlay.innerHTML = `

            <div class="keyboard-help">

                <button
                    class="keyboard-help-close"
                    aria-label="Close"
                >
                    ×
                </button>

                <h2>
                    Keyboard Shortcuts
                </h2>

                <div class="shortcut-row">
                    <kbd>Space</kbd>
                    <span>Play / Pause</span>
                </div>

                <div class="shortcut-row">
                    <kbd>N</kbd>
                    <span>Next Song</span>
                </div>

                <div class="shortcut-row">
                    <kbd>P</kbd>
                    <span>Previous Song</span>
                </div>

                <div class="shortcut-row">
                    <kbd>M</kbd>
                    <span>Mute / Unmute</span>
                </div>

                <div class="shortcut-row">
                    <kbd>Shift + →</kbd>
                    <span>Seek Forward 10s</span>
                </div>

                <div class="shortcut-row">
                    <kbd>Shift + ←</kbd>
                    <span>Seek Backward 10s</span>
                </div>

                <div class="shortcut-row">
                    <kbd>/</kbd>
                    <span>Open Search</span>
                </div>

                <div class="shortcut-row">
                    <kbd>?</kbd>
                    <span>Show Shortcuts</span>
                </div>

            </div>

        `;


        overlay.addEventListener(
            "click",
            event => {

                if (
                    event.target ===
                    overlay
                ) {

                    overlay.remove();

                }

            }
        );


        overlay
            .querySelector(
                ".keyboard-help-close"
            )
            .addEventListener(
                "click",
                () => {

                    overlay.remove();

                }
            );


        document.body.appendChild(
            overlay
        );

    }


    /* =====================================================
       STARTUP ERROR
       ===================================================== */

    showStartupError(
        error
    ) {

        const message =
            document.createElement(
                "div"
            );

        message.className =
            "startup-error";

        message.innerHTML = `

            <strong>
                SonicFlow could not start
            </strong>

            <span>
                ${this.escapeHTML(
                    error?.message ||
                    "Unknown error"
                )}
            </span>

        `;


        document.body.appendChild(
            message
        );

    }


    /* =====================================================
       STATUS
       ===================================================== */

    getStatus() {

        return {

            version:
                this.version,

            initialized:
                this.initialized,

            ready:
                this.ready,

            startedAt:
                this.startedAt,

            startupTime:
                this.startedAt
                    ? Date.now() -
                      this.startedAt
                    : 0,

            modules:
                {
                    ...this.modules
                }

        };

    }


    /* =====================================================
       READY EVENT
       ===================================================== */

    emitReady() {

        window.dispatchEvent(
            new CustomEvent(
                "sonicflow:ready",
                {
                    detail:
                        this.getStatus()
                }
            )
        );

    }


    /* =====================================================
       UTILITY
       ===================================================== */

    isTyping() {

        const active =
            document.activeElement;

        if (!active) {
            return false;
        }

        return (
            active.tagName === "INPUT" ||
            active.tagName === "TEXTAREA" ||
            active.isContentEditable
        );

    }


    escapeHTML(
        value
    ) {

        return String(
            value ?? ""
        )
            .replace(
                /&/g,
                "&amp;"
            )
            .replace(
                /</g,
                "&lt;"
            )
            .replace(
                />/g,
                "&gt;"
            )
            .replace(
                /"/g,
                "&quot;"
            )
            .replace(
                /'/g,
                "&#039;"
            );

    }

}


/* =========================================================
   GLOBAL APPLICATION
   ========================================================= */

const sonicFlowApp =
    new SonicFlowApp();


/* =========================================================
   APPLICATION START
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        sonicFlowApp.start();

    }
);


/* =========================================================
   GLOBAL DEBUG HELPER
   ========================================================= */

window.SonicFlow =
    {

        app:
            sonicFlowApp,

        player:
            typeof player !== "undefined"
                ? player
                : null,

        queue:
            typeof queueManager !== "undefined"
                ? queueManager
                : null,

        library:
            typeof library !== "undefined"
                ? library
                : null,

        playlists:
            typeof playlistManager !== "undefined"
                ? playlistManager
                : null,

        search:
            typeof searchEngine !== "undefined"
                ? searchEngine
                : null,

        lyrics:
            typeof lyricsEngine !== "undefined"
                ? lyricsEngine
                : null,

        visualizer:
            typeof visualizer !== "undefined"
                ? visualizer
                : null

    };