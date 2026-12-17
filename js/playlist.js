/* =========================================================
   SONICFLOW — PLAYLIST MANAGER
   ========================================================= */

class SonicFlowPlaylistManager {

    constructor() {

        this.playlists = [];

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

    }


    /* =====================================================
       REFRESH PLAYLISTS
       ===================================================== */

    refresh() {

        const stored =
            getUserPlaylists();

        const defaults =
            getDefaultPlaylists();

        /*
         * Default playlists are always available.
         * User playlists are stored separately.
         */

        this.playlists = [
            ...defaults,
            ...stored
        ];

    }


    /* =====================================================
       GET ALL PLAYLISTS
       ===================================================== */

    getAll() {

        this.refresh();

        return [
            ...this.playlists
        ];

    }


    /* =====================================================
       GET PLAYLIST
       ===================================================== */

    getById(
        playlistId
    ) {

        this.refresh();

        return this.playlists.find(
            playlist =>
                playlist.id ===
                playlistId
        ) || null;

    }


    /* =====================================================
       GET PLAYLIST SONGS
       ===================================================== */

    getSongs(
        playlistId
    ) {

        const playlist =
            this.getById(
                playlistId
            );

        if (!playlist) {
            return [];
        }

        return playlist.songIds
            .map(
                songId =>
                    getSongById(
                        songId
                    )
            )
            .filter(Boolean);

    }


    /* =====================================================
       CREATE PLAYLIST
       ===================================================== */

    create(
        name,
        description = ""
    ) {

        const cleanName =
            String(
                name || ""
            ).trim();

        if (!cleanName) {

            throw new Error(
                "Playlist name is required."
            );

        }

        const duplicate =
            this.playlists.some(
                playlist =>
                    playlist.name
                        .toLowerCase() ===
                    cleanName.toLowerCase()
            );

        if (duplicate) {

            throw new Error(
                "A playlist with this name already exists."
            );

        }

        const playlist =
            createStoredPlaylist(
                cleanName,
                description
            );

        this.refresh();

        this.emit(
            "created",
            playlist
        );

        return playlist;

    }


    /* =====================================================
       DELETE PLAYLIST
       ===================================================== */

    delete(
        playlistId
    ) {

        const playlist =
            this.getById(
                playlistId
            );

        if (!playlist) {
            return false;
        }

        /*
         * Default playlists cannot be deleted.
         */

        if (
            playlist.type ===
            "default"
        ) {

            console.warn(
                "Default playlists cannot be deleted."
            );

            return false;

        }

        const result =
            deleteStoredPlaylist(
                playlistId
            );

        this.refresh();

        if (result) {

            this.emit(
                "deleted",
                playlist
            );

        }

        return result;

    }


    /* =====================================================
       RENAME PLAYLIST
       ===================================================== */

    rename(
        playlistId,
        newName
    ) {

        const playlist =
            this.getById(
                playlistId
            );

        if (!playlist) {
            return false;
        }

        if (
            playlist.type ===
            "default"
        ) {

            console.warn(
                "Default playlists cannot be renamed."
            );

            return false;

        }

        const name =
            String(
                newName || ""
            ).trim();

        if (!name) {
            return false;
        }

        const playlists =
            getUserPlaylists();

        const index =
            playlists.findIndex(
                item =>
                    item.id ===
                    playlistId
            );

        if (index === -1) {
            return false;
        }

        playlists[index].name =
            name;

        playlists[index].updatedAt =
            new Date().toISOString();

        saveUserPlaylists(
            playlists
        );

        this.refresh();

        this.emit(
            "renamed",
            playlists[index]
        );

        return true;

    }


    /* =====================================================
       UPDATE DESCRIPTION
       ===================================================== */

    updateDescription(
        playlistId,
        description
    ) {

        const playlist =
            this.getById(
                playlistId
            );

        if (!playlist) {
            return false;
        }

        if (
            playlist.type ===
            "default"
        ) {

            return false;

        }

        const playlists =
            getUserPlaylists();

        const index =
            playlists.findIndex(
                item =>
                    item.id ===
                    playlistId
            );

        if (index === -1) {
            return false;
        }

        playlists[index].description =
            String(
                description || ""
            ).trim();

        playlists[index].updatedAt =
            new Date().toISOString();

        saveUserPlaylists(
            playlists
        );

        this.refresh();

        this.emit(
            "description-updated",
            playlists[index]
        );

        return true;

    }


    /* =====================================================
       ADD SONG
       ===================================================== */

    addSong(
        playlistId,
        songId
    ) {

        const playlist =
            this.getById(
                playlistId
            );

        const song =
            getSongById(
                songId
            );

        if (
            !playlist ||
            !song
        ) {

            return false;

        }

        /*
         * Default playlists can be viewed
         * but are not modified.
         */

        if (
            playlist.type ===
            "default"
        ) {

            console.warn(
                "Default playlists cannot be modified."
            );

            return false;

        }

        const result =
            addSongToStoredPlaylist(
                playlistId,
                songId
            );

        this.refresh();

        if (result) {

            this.emit(
                "song-added",
                {
                    playlist,
                    song
                }
            );

        }

        return result;

    }


    /* =====================================================
       ADD MULTIPLE SONGS
       ===================================================== */

    addSongs(
        playlistId,
        songIds
    ) {

        if (
            !Array.isArray(songIds)
        ) {

            return 0;

        }

        let count = 0;

        songIds.forEach(
            songId => {

                if (
                    this.addSong(
                        playlistId,
                        songId
                    )
                ) {

                    count++;

                }

            }
        );

        return count;

    }


    /* =====================================================
       REMOVE SONG
       ===================================================== */

    removeSong(
        playlistId,
        songId
    ) {

        const playlist =
            this.getById(
                playlistId
            );

        if (!playlist) {
            return false;
        }

        if (
            playlist.type ===
            "default"
        ) {

            return false;

        }

        const result =
            removeSongFromStoredPlaylist(
                playlistId,
                songId
            );

        this.refresh();

        if (result) {

            this.emit(
                "song-removed",
                {
                    playlistId,
                    songId
                }
            );

        }

        return result;

    }


    /* =====================================================
       MOVE SONG
       ===================================================== */

    moveSong(
        playlistId,
        fromIndex,
        toIndex
    ) {

        const playlist =
            this.getById(
                playlistId
            );

        if (!playlist) {
            return false;
        }

        if (
            playlist.type ===
            "default"
        ) {

            return false;

        }

        const songIds =
            [...playlist.songIds];

        if (
            fromIndex < 0 ||
            fromIndex >= songIds.length ||
            toIndex < 0 ||
            toIndex >= songIds.length
        ) {

            return false;

        }

        const moved =
            songIds.splice(
                fromIndex,
                1
            )[0];

        songIds.splice(
            toIndex,
            0,
            moved
        );

        const playlists =
            getUserPlaylists();

        const index =
            playlists.findIndex(
                item =>
                    item.id ===
                    playlistId
            );

        if (index === -1) {
            return false;
        }

        playlists[index].songIds =
            songIds;

        playlists[index].updatedAt =
            new Date().toISOString();

        saveUserPlaylists(
            playlists
        );

        this.refresh();

        this.emit(
            "song-moved",
            {
                playlistId,
                fromIndex,
                toIndex
            }
        );

        return true;

    }


    /* =====================================================
       PLAY PLAYLIST
       ===================================================== */

    async play(
        playlistId,
        startIndex = 0
    ) {

        const songs =
            this.getSongs(
                playlistId
            );

        if (!songs.length) {

            return false;

        }

        const index =
            Math.max(
                0,
                Math.min(
                    startIndex,
                    songs.length - 1
                )
            );

        player.setQueue(
            songs
        );

        await player.loadSong(
            songs[index],
            true
        );

        this.emit(
            "played",
            {
                playlistId,
                songs,
                index
            }
        );

        return true;

    }


    /* =====================================================
       ADD PLAYLIST TO QUEUE
       ===================================================== */

    addToQueue(
        playlistId
    ) {

        const songs =
            this.getSongs(
                playlistId
            );

        if (!songs.length) {
            return 0;
        }

        return queueManager.addMany(
            songs
        );

    }


    /* =====================================================
       ADD PLAYLIST NEXT
       ===================================================== */

    addToQueueNext(
        playlistId
    ) {

        const songs =
            this.getSongs(
                playlistId
            );

        if (!songs.length) {
            return 0;
        }

        /*
         * Insert in reverse order so the
         * playlist keeps its original order.
         */

        [...songs]
            .reverse()
            .forEach(
                song => {

                    queueManager.addNext(
                        song
                    );

                }
            );

        return songs.length;

    }


    /* =====================================================
       DUPLICATE PLAYLIST
       ===================================================== */

    createFromPlaylist(
        sourcePlaylistId,
        newName
    ) {

        const source =
            this.getById(
                sourcePlaylistId
            );

        if (!source) {
            return null;
        }

        const playlist =
            this.create(
                newName,
                source.description
            );

        if (
            source.songIds &&
            source.songIds.length
        ) {

            this.addSongs(
                playlist.id,
                source.songIds
            );

        }

        this.refresh();

        return this.getById(
            playlist.id
        );

    }


    /* =====================================================
       SEARCH PLAYLISTS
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

            return this.getAll();

        }

        return this.getAll()
            .filter(
                playlist =>
                    playlist.name
                        .toLowerCase()
                        .includes(value) ||

                    String(
                        playlist.description || ""
                    )
                        .toLowerCase()
                        .includes(value)
            );

    }


    /* =====================================================
       PLAYLIST STATISTICS
       ===================================================== */

    getStats(
        playlistId
    ) {

        const playlist =
            this.getById(
                playlistId
            );

        if (!playlist) {
            return null;
        }

        const songs =
            this.getSongs(
                playlistId
            );

        const duration =
            songs.reduce(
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

        const artists =
            new Set(
                songs.map(
                    song =>
                        song.artist
                )
            );

        const genres =
            new Set(
                songs.map(
                    song =>
                        song.genre
                )
            );

        return {

            songCount:
                songs.length,

            duration,

            artistCount:
                artists.size,

            genreCount:
                genres.size

        };

    }


    /* =====================================================
       FORMAT DURATION
       ===================================================== */

    formatDuration(
        seconds
    ) {

        const total =
            Math.floor(
                Number(seconds) || 0
            );

        const hours =
            Math.floor(
                total / 3600
            );

        const minutes =
            Math.floor(
                (total % 3600) / 60
            );

        const secondsLeft =
            total % 60;

        if (hours > 0) {

            return `${hours}:${String(
                minutes
            ).padStart(2, "0")}:${String(
                secondsLeft
            ).padStart(2, "0")}`;

        }

        return `${minutes}:${String(
            secondsLeft
        ).padStart(2, "0")}`;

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
                "sonicflow:playlist",
                {
                    detail: {

                        event:
                            eventName,

                        data

                    }
                }
            )
        );

    }

}


/* =========================================================
   GLOBAL PLAYLIST MANAGER
   ========================================================= */

const playlistManager =
    new SonicFlowPlaylistManager();


/* =========================================================
   GLOBAL HELPERS
   ========================================================= */

function createPlaylist(
    name,
    description = ""
) {

    return playlistManager.create(
        name,
        description
    );

}


function deletePlaylist(
    playlistId
) {

    return playlistManager.delete(
        playlistId
    );

}


function addSongToPlaylist(
    playlistId,
    songId
) {

    return playlistManager.addSong(
        playlistId,
        songId
    );

}


function removeSongFromPlaylist(
    playlistId,
    songId
) {

    return playlistManager.removeSong(
        playlistId,
        songId
    );

}


function getPlaylistSongsById(
    playlistId
) {

    return playlistManager.getSongs(
        playlistId
    );

}