/* =========================================================
   SONICFLOW — PLAYER CONTROLLER
   ========================================================= */

class SonicFlowPlayer {

    constructor() {

        this.currentSong = null;

        this.currentIndex = -1;

        this.isPlaying = false;

        this.shuffle = false;

        this.repeat = "off";

        this.volume = 0.8;

        this.queue = [];

        this.originalQueue = [];

        this.initialized = false;

        this.bindEngineEvents();

        this.restoreState();

    }


    /* =====================================================
       INITIALIZE
       ===================================================== */

    initialize() {

        if (this.initialized) {
            return;
        }

        const settings =
            getSettings();

        this.shuffle =
            Boolean(settings.shuffle);

        this.repeat =
            settings.repeat || "off";

        this.volume =
            Number(settings.volume ?? 80) / 100;

        audioEngine.setVolume(
            this.volume
        );

        this.initialized = true;

    }


    /* =====================================================
       LOAD SONG
       ===================================================== */

    async loadSong(
        song,
        autoplay = false
    ) {

        if (!song) {
            return false;
        }

        this.initialize();

        this.currentSong =
            song;

        this.currentIndex =
            this.queue.findIndex(
                item =>
                    item.id === song.id
            );

        /*
         * If queue does not contain song,
         * add it automatically.
         */

        if (this.currentIndex === -1) {

            this.queue.push(song);

            this.currentIndex =
                this.queue.length - 1;

        }

        await audioEngine.load(
            song.audio,
            {
                duration:
                    song.duration
            }
        );

        /*
         * Store currently selected song.
         */

        this.saveState();

        /*
         * Add to listening history.
         */

        addToRecentlyPlayed(
            song.id
        );

        this.emitPlayerUpdate();

        if (autoplay) {

            await this.play();

        }

        return true;

    }


    /* =====================================================
       PLAY
       ===================================================== */

    async play() {

        if (!this.currentSong) {

            if (this.queue.length > 0) {

                await this.loadSong(
                    this.queue[0],
                    false
                );

            } else {

                return false;

            }

        }

        const result =
            await audioEngine.play();

        this.isPlaying =
            Boolean(result);

        this.emitPlayerUpdate();

        return result;

    }


    /* =====================================================
       PAUSE
       ===================================================== */

    pause() {

        audioEngine.pause();

        this.isPlaying =
            false;

        this.emitPlayerUpdate();

    }


    /* =====================================================
       TOGGLE
       ===================================================== */

    async togglePlay() {

        if (this.isPlaying) {

            this.pause();

            return;

        }

        await this.play();

    }


    /* =====================================================
       NEXT
       ===================================================== */

    async next() {

        if (!this.queue.length) {
            return;
        }

        /*
         * Repeat current track.
         */

        if (
            this.repeat === "one"
        ) {

            audioEngine.seek(0);

            await this.play();

            return;

        }


        let nextIndex;

        if (this.shuffle) {

            nextIndex =
                this.getRandomIndex();

        } else {

            nextIndex =
                this.currentIndex + 1;

        }


        /*
         * End of queue.
         */

        if (
            nextIndex >=
            this.queue.length
        ) {

            if (
                this.repeat === "all"
            ) {

                nextIndex = 0;

            } else {

                this.isPlaying = false;

                this.emitPlayerUpdate();

                return;

            }

        }


        await this.loadSong(
            this.queue[nextIndex],
            true
        );

    }


    /* =====================================================
       PREVIOUS
       ===================================================== */

    async previous() {

        /*
         * If song has already played for
         * more than 3 seconds, restart it.
         */

        if (
            audioEngine.getCurrentTime() > 3
        ) {

            audioEngine.seek(0);

            return;

        }


        if (!this.queue.length) {
            return;
        }


        let previousIndex =
            this.currentIndex - 1;


        if (
            previousIndex < 0
        ) {

            if (
                this.repeat === "all"
            ) {

                previousIndex =
                    this.queue.length - 1;

            } else {

                previousIndex = 0;

            }

        }


        await this.loadSong(
            this.queue[previousIndex],
            true
        );

    }


    /* =====================================================
       SEEK
       ===================================================== */

    seek(seconds) {

        audioEngine.seek(
            Number(seconds)
        );

        this.emitPlayerUpdate();

    }


    seekPercent(percent) {

        audioEngine.seekPercent(
            Number(percent)
        );

        this.emitPlayerUpdate();

    }


    /* =====================================================
       VOLUME
       ===================================================== */

    setVolume(value) {

        const normalized =
            Math.max(
                0,
                Math.min(
                    100,
                    Number(value)
                )
            );

        this.volume =
            normalized / 100;

        audioEngine.setVolume(
            this.volume
        );

        updateSetting(
            "volume",
            normalized
        );

        this.emitPlayerUpdate();

    }


    /* =====================================================
       SHUFFLE
       ===================================================== */

    toggleShuffle() {

        this.shuffle =
            !this.shuffle;

        updateSetting(
            "shuffle",
            this.shuffle
        );

        this.emitPlayerUpdate();

    }


    /* =====================================================
       REPEAT
       ===================================================== */

    toggleRepeat() {

        if (
            this.repeat === "off"
        ) {

            this.repeat = "all";

        } else if (
            this.repeat === "all"
        ) {

            this.repeat = "one";

        } else {

            this.repeat = "off";

        }

        updateSetting(
            "repeat",
            this.repeat
        );

        this.emitPlayerUpdate();

    }


    /* =====================================================
       RANDOM INDEX
       ===================================================== */

    getRandomIndex() {

        if (this.queue.length <= 1) {
            return 0;
        }

        let index;

        do {

            index =
                Math.floor(
                    Math.random() *
                    this.queue.length
                );

        } while (
            index ===
            this.currentIndex
        );

        return index;

    }


    /* =====================================================
       QUEUE
       ===================================================== */

    setQueue(songs) {

        if (!Array.isArray(songs)) {
            return;
        }

        this.queue =
            [...songs];

        this.originalQueue =
            [...songs];

        saveStoredQueue(
            this.queue.map(
                song => song.id
            )
        );

        this.currentIndex =
            this.currentSong
                ? this.queue.findIndex(
                    song =>
                        song.id ===
                        this.currentSong.id
                )
                : -1;

        this.emitPlayerUpdate();

    }


    addToQueue(song) {

        if (!song) {
            return;
        }

        const exists =
            this.queue.some(
                item =>
                    item.id === song.id
            );

        if (exists) {
            return;
        }

        this.queue.push(
            song
        );

        saveStoredQueue(
            this.queue.map(
                item => item.id
            )
        );

        this.emitPlayerUpdate();

    }


    removeFromQueue(songId) {

        this.queue =
            this.queue.filter(
                song =>
                    song.id !== songId
            );

        saveStoredQueue(
            this.queue.map(
                song => song.id
            )
        );

        this.currentIndex =
            this.currentSong
                ? this.queue.findIndex(
                    song =>
                        song.id ===
                        this.currentSong.id
                )
                : -1;

        this.emitPlayerUpdate();

    }


    clearQueue() {

        this.queue = [];

        this.currentIndex = -1;

        saveStoredQueue([]);

        this.emitPlayerUpdate();

    }


    /* =====================================================
       LIKE CURRENT SONG
       ===================================================== */

    toggleLike() {

        if (!this.currentSong) {
            return false;
        }

        const liked =
            toggleLikedSong(
                this.currentSong.id
            );

        this.currentSong.liked =
            liked;

        this.emitPlayerUpdate();

        return liked;

    }


    isCurrentSongLiked() {

        if (!this.currentSong) {
            return false;
        }

        return isSongLiked(
            this.currentSong.id
        );

    }


    /* =====================================================
       CURRENT STATE
       ===================================================== */

    getState() {

        return {

            currentSong:
                this.currentSong,

            currentIndex:
                this.currentIndex,

            isPlaying:
                this.isPlaying,

            shuffle:
                this.shuffle,

            repeat:
                this.repeat,

            volume:
                this.volume,

            queue:
                this.queue,

            currentTime:
                audioEngine.getCurrentTime(),

            duration:
                audioEngine.getDuration(),

            progress:
                audioEngine.getProgress(),

            liked:
                this.isCurrentSongLiked()

        };

    }


    /* =====================================================
       SAVE STATE
       ===================================================== */

    saveState() {

        savePlayerState({

            currentSongId:
                this.currentSong
                    ? this.currentSong.id
                    : null,

            currentTime:
                audioEngine.getCurrentTime(),

            volume:
                this.volume * 100,

            shuffle:
                this.shuffle,

            repeat:
                this.repeat

        });

    }


    /* =====================================================
       RESTORE STATE
       ===================================================== */

    restoreState() {

        const state =
            getStoredPlayerState();

        if (!state) {
            return;
        }

        this.shuffle =
            Boolean(state.shuffle);

        this.repeat =
            state.repeat || "off";

        this.volume =
            Number(
                state.volume ?? 80
            ) / 100;

    }


    /* =====================================================
       ENGINE EVENTS
       ===================================================== */

    bindEngineEvents() {

        audioEngine.on(
            "play",
            () => {

                this.isPlaying =
                    true;

                this.emitPlayerUpdate();

            }
        );


        audioEngine.on(
            "pause",
            () => {

                this.isPlaying =
                    false;

                this.saveState();

                this.emitPlayerUpdate();

            }
        );


        audioEngine.on(
            "stop",
            () => {

                this.isPlaying =
                    false;

                this.emitPlayerUpdate();

            }
        );


        audioEngine.on(
            "timeupdate",
            data => {

                this.saveState();

                this.emitPlayerUpdate(
                    data
                );

            }
        );


        audioEngine.on(
            "ended",
            async () => {

                this.isPlaying =
                    false;

                await this.next();

            }
        );


        audioEngine.on(
            "volumechange",
            volume => {

                this.volume =
                    volume;

                this.emitPlayerUpdate();

            }
        );


        audioEngine.on(
            "error",
            error => {

                console.error(
                    "Player audio error:",
                    error
                );

                this.isPlaying =
                    false;

                this.emitPlayerUpdate();

            }
        );

    }


    /* =====================================================
       PLAYER EVENT SYSTEM
       ===================================================== */

    emitPlayerUpdate(
        data = null
    ) {

        window.dispatchEvent(
            new CustomEvent(
                "sonicflow:player-update",
                {
                    detail: {
                        state:
                            this.getState(),

                        data
                    }
                }
            )
        );

    }


    /* =====================================================
       KEYBOARD CONTROLS
       ===================================================== */

    handleKeyboard(
        event
    ) {

        /*
         * Don't interfere while typing.
         */

        const target =
            event.target;

        if (
            target &&
            (
                target.tagName === "INPUT" ||
                target.tagName === "TEXTAREA" ||
                target.isContentEditable
            )
        ) {

            return;

        }


        switch (
            event.code
        ) {

            case "Space":

                event.preventDefault();

                this.togglePlay();

                break;


            case "ArrowRight":

                if (
                    event.shiftKey
                ) {

                    this.seek(
                        audioEngine.getCurrentTime() + 10
                    );

                }

                break;


            case "ArrowLeft":

                if (
                    event.shiftKey
                ) {

                    this.seek(
                        Math.max(
                            0,
                            audioEngine.getCurrentTime() - 10
                        )
                    );

                }

                break;


            case "KeyM":

                this.setVolume(
                    this.volume > 0
                        ? 0
                        : 80
                );

                break;


            case "KeyN":

                this.next();

                break;


            case "KeyP":

                this.previous();

                break;

        }

    }

}


/* =========================================================
   GLOBAL PLAYER
   ========================================================= */

const player =
    new SonicFlowPlayer();


/* =========================================================
   GLOBAL KEYBOARD LISTENER
   ========================================================= */

document.addEventListener(
    "keydown",
    event => {

        player.handleKeyboard(
            event
        );

    }
);