/* =========================================================
   SONICFLOW — STORAGE ENGINE
   LocalStorage based persistence
   ========================================================= */

const STORAGE_KEYS = {

    LIKED_SONGS: "sonicflow_liked_songs",
    RECENTLY_PLAYED: "sonicflow_recently_played",
    PLAYLISTS: "sonicflow_playlists",
    QUEUE: "sonicflow_queue",
    SETTINGS: "sonicflow_settings",
    PLAYER: "sonicflow_player",
    SEARCH_HISTORY: "sonicflow_search_history"

};


/* =========================================================
   SAFE STORAGE
   ========================================================= */

function storageGet(key, fallback = null) {

    try {

        const value = localStorage.getItem(key);

        if (value === null) {
            return fallback;
        }

        return JSON.parse(value);

    } catch (error) {

        console.warn(
            `SonicFlow storage read error: ${key}`,
            error
        );

        return fallback;

    }

}


function storageSet(key, value) {

    try {

        localStorage.setItem(
            key,
            JSON.stringify(value)
        );

        return true;

    } catch (error) {

        console.warn(
            `SonicFlow storage write error: ${key}`,
            error
        );

        return false;

    }

}


function storageRemove(key) {

    try {

        localStorage.removeItem(key);

        return true;

    } catch (error) {

        console.warn(
            `SonicFlow storage remove error: ${key}`,
            error
        );

        return false;

    }

}


/* =========================================================
   LIKED SONGS
   ========================================================= */

function getLikedSongs() {

    return storageGet(
        STORAGE_KEYS.LIKED_SONGS,
        []
    );

}


function saveLikedSongs(songIds) {

    return storageSet(
        STORAGE_KEYS.LIKED_SONGS,
        songIds
    );

}


function isSongLiked(songId) {

    const likedSongs = getLikedSongs();

    return likedSongs.includes(songId);

}


function toggleLikedSong(songId) {

    let likedSongs = getLikedSongs();

    if (likedSongs.includes(songId)) {

        likedSongs = likedSongs.filter(
            id => id !== songId
        );

        saveLikedSongs(likedSongs);

        return false;

    }

    likedSongs.push(songId);

    saveLikedSongs(likedSongs);

    return true;

}


/* =========================================================
   RECENTLY PLAYED
   ========================================================= */

function getRecentlyPlayed() {

    return storageGet(
        STORAGE_KEYS.RECENTLY_PLAYED,
        []
    );

}


function addToRecentlyPlayed(songId) {

    let history = getRecentlyPlayed();

    history = history.filter(
        id => id !== songId
    );

    history.unshift(songId);

    /*
     * Keep only latest 50 songs.
     */

    history = history.slice(0, 50);

    saveRecentlyPlayed(history);

}


function saveRecentlyPlayed(history) {

    return storageSet(
        STORAGE_KEYS.RECENTLY_PLAYED,
        history
    );

}


/* =========================================================
   PLAYLISTS
   ========================================================= */

function getUserPlaylists() {

    const stored = storageGet(
        STORAGE_KEYS.PLAYLISTS,
        null
    );

    if (Array.isArray(stored)) {
        return stored;
    }

    const defaults = getDefaultPlaylists();

    storageSet(
        STORAGE_KEYS.PLAYLISTS,
        defaults
    );

    return defaults;

}


function saveUserPlaylists(playlists) {

    return storageSet(
        STORAGE_KEYS.PLAYLISTS,
        playlists
    );

}


function createStoredPlaylist(name) {

    const playlists = getUserPlaylists();

    const playlist = {

        id:
            "playlist_" +
            Date.now(),

        name: name.trim(),

        description:
            "Created with SonicFlow.",

        owner: "Prince",

        type: "playlist",

        artwork: "gradient-purple",

        songIds: [],

        createdAt:
            new Date().toISOString(),

        updatedAt:
            new Date().toISOString()

    };

    playlists.push(playlist);

    saveUserPlaylists(playlists);

    return playlist;

}


function deleteStoredPlaylist(playlistId) {

    let playlists = getUserPlaylists();

    playlists = playlists.filter(
        playlist =>
            playlist.id !== playlistId
    );

    saveUserPlaylists(playlists);

}


function addSongToStoredPlaylist(
    playlistId,
    songId
) {

    const playlists = getUserPlaylists();

    const playlist = playlists.find(
        item =>
            item.id === playlistId
    );

    if (!playlist) {
        return false;
    }

    if (!playlist.songIds.includes(songId)) {

        playlist.songIds.push(songId);

        playlist.updatedAt =
            new Date().toISOString();

        saveUserPlaylists(playlists);

    }

    return true;

}


function removeSongFromStoredPlaylist(
    playlistId,
    songId
) {

    const playlists = getUserPlaylists();

    const playlist = playlists.find(
        item =>
            item.id === playlistId
    );

    if (!playlist) {
        return false;
    }

    playlist.songIds =
        playlist.songIds.filter(
            id => id !== songId
        );

    playlist.updatedAt =
        new Date().toISOString();

    saveUserPlaylists(playlists);

    return true;

}


/* =========================================================
   QUEUE
   ========================================================= */

function getStoredQueue() {

    return storageGet(
        STORAGE_KEYS.QUEUE,
        []
    );

}


function saveStoredQueue(queue) {

    return storageSet(
        STORAGE_KEYS.QUEUE,
        queue
    );

}


/* =========================================================
   SETTINGS
   ========================================================= */

const DEFAULT_SETTINGS = {

    volume: 80,

    shuffle: false,

    repeat: "off",

    theme: "dark",

    autoplay: true,

    crossfade: false,

    crossfadeDuration: 3,

    playbackRate: 1,

    visualizer: true,

    notifications: true

};


function getSettings() {

    const stored =
        storageGet(
            STORAGE_KEYS.SETTINGS,
            null
        );

    if (!stored) {

        storageSet(
            STORAGE_KEYS.SETTINGS,
            DEFAULT_SETTINGS
        );

        return {
            ...DEFAULT_SETTINGS
        };

    }

    return {
        ...DEFAULT_SETTINGS,
        ...stored
    };

}


function updateSetting(
    key,
    value
) {

    const settings =
        getSettings();

    settings[key] = value;

    storageSet(
        STORAGE_KEYS.SETTINGS,
        settings
    );

    return settings;

}


/* =========================================================
   PLAYER STATE
   ========================================================= */

function getStoredPlayerState() {

    return storageGet(
        STORAGE_KEYS.PLAYER,
        {
            currentSongId: null,
            currentTime: 0,
            volume: 80,
            shuffle: false,
            repeat: "off"
        }
    );

}


function savePlayerState(state) {

    return storageSet(
        STORAGE_KEYS.PLAYER,
        state
    );

}


/* =========================================================
   SEARCH HISTORY
   ========================================================= */

function getSearchHistory() {

    return storageGet(
        STORAGE_KEYS.SEARCH_HISTORY,
        []
    );

}


function addSearchHistory(query) {

    if (!query || !query.trim()) {
        return;
    }

    let history =
        getSearchHistory();

    const normalized =
        query.trim();

    history =
        history.filter(
            item =>
                item.toLowerCase() !==
                normalized.toLowerCase()
        );

    history.unshift(normalized);

    history =
        history.slice(0, 10);

    storageSet(
        STORAGE_KEYS.SEARCH_HISTORY,
        history
    );

}


function clearSearchHistory() {

    storageRemove(
        STORAGE_KEYS.SEARCH_HISTORY
    );

}


/* =========================================================
   RESET APP
   ========================================================= */

function resetSonicFlowData() {

    Object.values(
        STORAGE_KEYS
    ).forEach(key => {

        storageRemove(key);

    });

    console.info(
        "SonicFlow storage reset."
    );

}


/* =========================================================
   STORAGE DEBUG
   ========================================================= */

function getStorageSnapshot() {

    return {

        likedSongs:
            getLikedSongs(),

        recentlyPlayed:
            getRecentlyPlayed(),

        playlists:
            getUserPlaylists(),

        queue:
            getStoredQueue(),

        settings:
            getSettings(),

        player:
            getStoredPlayerState(),

        searchHistory:
            getSearchHistory()

    };

}