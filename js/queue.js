/* =========================================================
   SONICFLOW — QUEUE MANAGER
   ========================================================= */

class SonicFlowQueue {

    constructor() {

        this.items = [];

        this.history = [];

        this.maxHistory = 50;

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

        this.restoreQueue();

        this.initialized = true;

        this.emit();

    }


    /* =====================================================
       GET QUEUE
       ===================================================== */

    getQueue() {

        return [...this.items];

    }


    getCurrentIndex() {

        if (
            !window.player ||
            !player.currentSong
        ) {

            return -1;

        }

        return this.items.findIndex(
            song =>
                song.id ===
                player.currentSong.id
        );

    }


    getCurrentSong() {

        if (
            !window.player
        ) {

            return null;

        }

        return player.currentSong || null;

    }


    getUpcoming() {

        const currentIndex =
            this.getCurrentIndex();

        if (currentIndex === -1) {

            return [...this.items];

        }

        return this.items.slice(
            currentIndex + 1
        );

    }


    /* =====================================================
       ADD SONG
       ===================================================== */

    add(song) {

        if (!song) {
            return false;
        }

        const exists =
            this.items.some(
                item =>
                    item.id === song.id
            );

        if (exists) {

            this.emit(
                "duplicate",
                song
            );

            return false;

        }

        this.items.push(song);

        this.syncPlayer();

        this.persist();

        this.emit(
            "added",
            song
        );

        return true;

    }


    /* =====================================================
       ADD MULTIPLE
       ===================================================== */

    addMany(songs) {

        if (!Array.isArray(songs)) {
            return 0;
        }

        let added = 0;

        songs.forEach(song => {

            if (!song) {
                return;
            }

            const exists =
                this.items.some(
                    item =>
                        item.id === song.id
                );

            if (!exists) {

                this.items.push(song);

                added++;

            }

        });

        if (added > 0) {

            this.syncPlayer();

            this.persist();

            this.emit(
                "bulk-added",
                {
                    songs,
                    count: added
                }
            );

        }

        return added;

    }


    /* =====================================================
       ADD NEXT
       ===================================================== */

    addNext(song) {

        if (!song) {
            return false;
        }

        /*
         * Remove existing copy first.
         */

        this.items =
            this.items.filter(
                item =>
                    item.id !== song.id
            );

        const currentIndex =
            this.getCurrentIndex();

        if (currentIndex === -1) {

            this.items.unshift(
                song
            );

        } else {

            this.items.splice(
                currentIndex + 1,
                0,
                song
            );

        }

        this.syncPlayer();

        this.persist();

        this.emit(
            "added-next",
            song
        );

        return true;

    }


    /* =====================================================
       REMOVE SONG
       ===================================================== */

    remove(songId) {

        const index =
            this.items.findIndex(
                song =>
                    song.id === songId
            );

        if (index === -1) {
            return false;
        }

        const removed =
            this.items.splice(
                index,
                1
            )[0];

        this.syncPlayer();

        this.persist();

        this.emit(
            "removed",
            removed
        );

        return true;

    }


    /* =====================================================
       REMOVE AT INDEX
       ===================================================== */

    removeAt(index) {

        if (
            index < 0 ||
            index >= this.items.length
        ) {

            return false;

        }

        const removed =
            this.items.splice(
                index,
                1
            )[0];

        this.syncPlayer();

        this.persist();

        this.emit(
            "removed",
            removed
        );

        return true;

    }


    /* =====================================================
       CLEAR QUEUE
       ===================================================== */

    clear(options = {}) {

        const keepCurrent =
            options.keepCurrent !== false;

        const current =
            this.getCurrentSong();

        if (
            keepCurrent &&
            current
        ) {

            this.items = [
                current
            ];

        } else {

            this.items = [];

        }

        this.syncPlayer();

        this.persist();

        this.emit(
            "cleared"
        );

    }


    /* =====================================================
       REORDER
       ===================================================== */

    move(fromIndex, toIndex) {

        if (
            fromIndex < 0 ||
            fromIndex >= this.items.length
        ) {

            return false;

        }

        if (
            toIndex < 0 ||
            toIndex >= this.items.length
        ) {

            return false;

        }

        if (
            fromIndex === toIndex
        ) {

            return true;

        }

        const moved =
            this.items.splice(
                fromIndex,
                1
            )[0];

        this.items.splice(
            toIndex,
            0,
            moved
        );

        this.syncPlayer();

        this.persist();

        this.emit(
            "reordered",
            {
                fromIndex,
                toIndex,
                song: moved
            }
        );

        return true;

    }


    /* =====================================================
       MOVE UP
       ===================================================== */

    moveUp(index) {

        if (index <= 0) {
            return false;
        }

        return this.move(
            index,
            index - 1
        );

    }


    /* =====================================================
       MOVE DOWN
       ===================================================== */

    moveDown(index) {

        if (
            index >=
            this.items.length - 1
        ) {

            return false;

        }

        return this.move(
            index,
            index + 1
        );

    }


    /* =====================================================
       PLAY SONG FROM QUEUE
       ===================================================== */

    async play(index) {

        if (
            index < 0 ||
            index >= this.items.length
        ) {

            return false;

        }

        const song =
            this.items[index];

        if (!song) {
            return false;
        }

        this.recordHistory(song);

        await player.loadSong(
            song,
            true
        );

        this.emit(
            "played",
            song
        );

        return true;

    }


    /* =====================================================
       PLAY NEXT
       ===================================================== */

    async playNext() {

        const upcoming =
            this.getUpcoming();

        if (!upcoming.length) {

            return false;

        }

        const song =
            upcoming[0];

        return await this.play(
            this.items.findIndex(
                item =>
                    item.id === song.id
            )
        );

    }


    /* =====================================================
       PLAY FIRST
       ===================================================== */

    async playFirst() {

        if (!this.items.length) {
            return false;
        }

        return await this.play(0);

    }


    /* =====================================================
       SHUFFLE QUEUE
       ===================================================== */

    shuffleQueue() {

        const current =
            this.getCurrentSong();

        const remaining =
            this.items.filter(
                song =>
                    !current ||
                    song.id !== current.id
            );

        /*
         * Fisher-Yates shuffle.
         */

        for (
            let i = remaining.length - 1;
            i > 0;
            i--
        ) {

            const j =
                Math.floor(
                    Math.random() *
                    (i + 1)
                );

            [
                remaining[i],
                remaining[j]
            ] = [
                remaining[j],
                remaining[i]
            ];

        }

        this.items =
            current
                ? [current, ...remaining]
                : remaining;

        this.syncPlayer();

        this.persist();

        this.emit(
            "shuffled"
        );

    }


    /* =====================================================
       RESTORE QUEUE
       ===================================================== */

    restoreQueue() {

        let storedIds = [];

        try {

            storedIds =
                getStoredQueue() || [];

        } catch (error) {

            console.warn(
                "Could not restore queue:",
                error
            );

            return;

        }

        if (
            !Array.isArray(storedIds)
        ) {

            return;

        }

        this.items =
            storedIds
                .map(id =>
                    getSongById(id)
                )
                .filter(Boolean);

    }


    /* =====================================================
       PERSIST QUEUE
       ===================================================== */

    persist() {

        const ids =
            this.items.map(
                song =>
                    song.id
            );

        try {

            saveStoredQueue(
                ids
            );

        } catch (error) {

            console.warn(
                "Could not save queue:",
                error
            );

        }

    }


    /* =====================================================
       SYNC WITH PLAYER
       ===================================================== */

    syncPlayer() {

        if (
            !window.player
        ) {

            return;

        }

        player.setQueue(
            this.items
        );

    }


    /* =====================================================
       HISTORY
       ===================================================== */

    recordHistory(song) {

        if (!song) {
            return;
        }

        this.history =
            this.history.filter(
                item =>
                    item.id !== song.id
            );

        this.history.unshift(
            song
        );

        if (
            this.history.length >
            this.maxHistory
        ) {

            this.history =
                this.history.slice(
                    0,
                    this.maxHistory
                );

        }

    }


    getHistory() {

        return [...this.history];

    }


    /* =====================================================
       QUEUE CHECKS
       ===================================================== */

    has(songId) {

        return this.items.some(
            song =>
                song.id === songId
        );

    }


    isEmpty() {

        return this.items.length === 0;

    }


    getLength() {

        return this.items.length;

    }


    /* =====================================================
       SNAPSHOT
       ===================================================== */

    getSnapshot() {

        return {

            items:
                [...this.items],

            length:
                this.items.length,

            currentIndex:
                this.getCurrentIndex(),

            currentSong:
                this.getCurrentSong(),

            upcoming:
                this.getUpcoming()

        };

    }


    /* =====================================================
       EVENT SYSTEM
       ===================================================== */

    emit(
        eventName = "updated",
        data = null
    ) {

        window.dispatchEvent(
            new CustomEvent(
                "sonicflow:queue",
                {
                    detail: {

                        event:
                            eventName,

                        data,

                        queue:
                            this.getSnapshot()

                    }
                }
            )
        );

    }

}


/* =========================================================
   GLOBAL QUEUE
   ========================================================= */

const queueManager =
    new SonicFlowQueue();


/* =========================================================
   GLOBAL HELPER FUNCTIONS
   ========================================================= */

function addToQueue(song) {

    return queueManager.add(
        song
    );

}


function addNextToQueue(song) {

    return queueManager.addNext(
        song
    );

}


function removeFromQueue(songId) {

    return queueManager.remove(
        songId
    );

}


function clearQueue(
    keepCurrent = true
) {

    return queueManager.clear({
        keepCurrent
    });

}


function getQueue() {

    return queueManager.getQueue();

}


/* =========================================================
   DRAG & DROP SUPPORT
   ========================================================= */

let draggedQueueIndex = null;


document.addEventListener(
    "dragstart",
    event => {

        const item =
            event.target.closest(
                "[data-queue-index]"
            );

        if (!item) {
            return;
        }

        draggedQueueIndex =
            Number(
                item.dataset.queueIndex
            );

        event.dataTransfer.effectAllowed =
            "move";

        event.dataTransfer.setData(
            "text/plain",
            String(
                draggedQueueIndex
            )
        );

    }
);


document.addEventListener(
    "dragover",
    event => {

        const item =
            event.target.closest(
                "[data-queue-index]"
            );

        if (!item) {
            return;
        }

        event.preventDefault();

        event.dataTransfer.dropEffect =
            "move";

    }
);


document.addEventListener(
    "drop",
    event => {

        const item =
            event.target.closest(
                "[data-queue-index]"
            );

        if (!item) {
            return;
        }

        event.preventDefault();

        const targetIndex =
            Number(
                item.dataset.queueIndex
            );

        if (
            draggedQueueIndex === null
        ) {

            return;

        }

        queueManager.move(
            draggedQueueIndex,
            targetIndex
        );

        draggedQueueIndex =
            null;

    }
);


document.addEventListener(
    "dragend",
    () => {

        draggedQueueIndex =
            null;

    }
);