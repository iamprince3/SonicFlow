/* =========================================================
   SONICFLOW — UI CONTROLLER
   ========================================================= */

class SonicFlowUI {

    constructor() {

        this.currentPage = "home";

        this.searchTimeout = null;

        this.elements = {};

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

        this.cacheElements();

        this.bindNavigation();

        this.bindPlayerControls();

        this.bindSearch();

        this.bindLibrary();

        this.bindPlaylistControls();

        this.bindQueue();

        this.bindLyrics();

        this.bindGlobalEvents();

        this.renderHome();

        this.initialized = true;

    }


    /* =====================================================
       CACHE ELEMENTS
       ===================================================== */

    cacheElements() {

        const $ = selector =>
            document.querySelector(selector);

        const $$ = selector =>
            document.querySelectorAll(selector);

        this.elements = {

            main:
                $(".main-content"),

            pages:
                $$(".page"),

            navItems:
                $$(".nav-item"),

            playButtons:
                $$("[data-action='play']"),

            playerPlay:
                $("[data-action='player-play']"),

            playerNext:
                $("[data-action='next']"),

            playerPrevious:
                $("[data-action='previous']"),

            playerShuffle:
                $("[data-action='shuffle']"),

            playerRepeat:
                $("[data-action='repeat']"),

            playerLike:
                $("[data-action='like']"),

            playerProgress:
                $("#progressBar"),

            playerVolume:
                $("#volumeSlider"),

            playerTitle:
                $("#playerTitle"),

            playerArtist:
                $("#playerArtist"),

            playerArtwork:
                $("#playerArtwork"),

            currentTime:
                $("#currentTime"),

            duration:
                $("#duration"),

            searchInput:
                $("#globalSearch"),

            searchPageInput:
                $("#searchInput"),

            searchModal:
                $("#searchModal"),

            searchModalInput:
                $("#modalSearchInput"),

            queuePanel:
                $("#queuePanel"),

            lyricsPanel:
                $("#lyricsPanel"),

            lyricsContainer:
                $("#lyricsContainer"),

            playlistModal:
                $("#playlistModal"),

            toast:
                $("#toast"),

            themeButton:
                $("[data-action='theme']"),

            fullscreenButton:
                $("[data-action='fullscreen']"),

            visualizerCanvas:
                $("#visualizerCanvas")

        };

    }


    /* =====================================================
       NAVIGATION
       ===================================================== */

    bindNavigation() {

        this.elements.navItems
            .forEach(item => {

                item.addEventListener(
                    "click",
                    event => {

                        event.preventDefault();

                        const page =
                            item.dataset.page;

                        if (!page) {
                            return;
                        }

                        this.navigate(
                            page
                        );

                    }
                );

            });


        document.addEventListener(
            "click",
            event => {

                const trigger =
                    event.target.closest(
                        "[data-page]"
                    );

                if (
                    !trigger ||
                    trigger.classList.contains(
                        "nav-item"
                    )
                ) {

                    return;

                }

                const page =
                    trigger.dataset.page;

                if (page) {

                    this.navigate(
                        page
                    );

                }

            }
        );

    }


    navigate(
        page
    ) {

        if (!page) {
            return;
        }

        this.currentPage =
            page;


        this.elements.pages
            .forEach(
                section => {

                    const matches =
                        section.dataset.page ===
                        page;

                    section.classList.toggle("active-page", matches);
                    section.classList.toggle(
                        "active",
                        matches
                    );

                }
            );


        this.elements.navItems
            .forEach(
                item => {

                    item.classList.toggle(
                        "active",
                        item.dataset.page ===
                        page
                    );

                }
            );


        switch (
            page
        ) {

            case "home":

                this.renderHome();

                break;

            case "search":

                this.renderSearchPage();

                break;

            case "library":

                this.renderLibrary();

                break;

            case "liked":

                this.renderLiked();

                break;

            case "recent":

                this.renderRecent();

                break;

            case "downloads":

                this.renderDownloads();

                break;

        }

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }


    /* =====================================================
       HOME
       ===================================================== */

    renderHome() {

        this.renderSongCollection(
            "[data-section='recently-played']",
            library.getRecentlyPlayed()
        );

        this.renderSongCollection(
            "[data-section='trending']",
            searchEngine.getTrendingSongs(6)
        );

        this.renderAlbumCollection(
            "[data-section='albums']",
            ALBUMS.slice(0, 6)
        );

        this.renderArtistCollection(
            "[data-section='artists']",
            ARTISTS.slice(0, 6)
        );

    }


    /* =====================================================
       SONG COLLECTION
       ===================================================== */

    renderSongCollection(
        selector,
        songs
    ) {

        const container =
            document.querySelector(
                selector
            );

        if (!container) {
            return;
        }

        container.innerHTML = "";

        if (
            !songs ||
            !songs.length
        ) {

            container.innerHTML =
                `<div class="empty-state">
                    No songs available
                </div>`;

            return;

        }


        songs.forEach(
            song => {

                container.appendChild(
                    this.createSongCard(
                        song
                    )
                );

            }
        );

    }


    /* =====================================================
       SONG CARD
       ===================================================== */

    createSongCard(
        song
    ) {

        const card =
            document.createElement(
                "article"
            );

        card.className =
            "music-card";

        card.dataset.songId =
            song.id;


        card.innerHTML = `

            <div class="music-card-art ${song.artwork || ""}">

                <div class="art-placeholder">
                    <i data-lucide="music"></i>
                </div>

                <button
                    class="card-play-button"
                    data-song-play="${song.id}"
                    aria-label="Play ${this.escapeHTML(song.title)}"
                >
                    <i data-lucide="play"></i>
                </button>

            </div>

            <div class="music-card-info">

                <h3>
                    ${this.escapeHTML(song.title)}
                </h3>

                <p>
                    ${this.escapeHTML(song.artist)}
                </p>

            </div>

        `;


        const button =
            card.querySelector(
                "[data-song-play]"
            );


        button.addEventListener(
            "click",
            event => {

                event.stopPropagation();

                this.playSong(
                    song
                );

            }
        );


        card.addEventListener(
            "dblclick",
            () => {

                this.playSong(
                    song
                );

            }
        );


        return card;

    }


    /* =====================================================
       ALBUMS
       ===================================================== */

    renderAlbumCollection(
        selector,
        albums
    ) {

        const container =
            document.querySelector(
                selector
            );

        if (!container) {
            return;
        }

        container.innerHTML = "";

        albums.forEach(
            album => {

                const card =
                    document.createElement(
                        "article"
                    );

                card.className =
                    "album-card";

                card.innerHTML = `

                    <div class="album-art ${album.artwork || ""}">
                        <i data-lucide="disc-3"></i>
                    </div>

                    <h3>
                        ${this.escapeHTML(
                            album.title
                        )}
                    </h3>

                    <p>
                        ${this.escapeHTML(
                            album.artist
                        )}
                    </p>

                `;


                card.addEventListener(
                    "click",
                    () => {

                        this.playAlbum(
                            album
                        );

                    }
                );


                container.appendChild(
                    card
                );

            }
        );

    }


    /* =====================================================
       ARTISTS
       ===================================================== */

    renderArtistCollection(
        selector,
        artists
    ) {

        const container =
            document.querySelector(
                selector
            );

        if (!container) {
            return;
        }

        container.innerHTML = "";

        artists.forEach(
            artist => {

                const card =
                    document.createElement(
                        "article"
                    );

                card.className =
                    "artist-card";

                card.innerHTML = `

                    <div class="artist-image ${artist.artwork || ""}">
                        <i data-lucide="user"></i>
                    </div>

                    <h3>
                        ${this.escapeHTML(
                            artist.name
                        )}
                    </h3>

                    <p>
                        ${this.escapeHTML(
                            artist.genre
                        )}
                    </p>

                `;


                card.addEventListener(
                    "click",
                    () => {

                        this.playArtist(
                            artist
                        );

                    }
                );


                container.appendChild(
                    card
                );

            }
        );

    }


    /* =====================================================
       PLAY SONG
       ===================================================== */

    async playSong(
        song
    ) {

        if (!song) {
            return;
        }

        player.setQueue([
            ...player.queue,
            ...(player.queue.some(
                item =>
                    item.id === song.id
            )
                ? []
                : [song])
        ]);

        await player.loadSong(
            song,
            true
        );

        this.showToast(
            `Playing ${song.title}`
        );

        this.updatePlayer();

    }


    /* =====================================================
       PLAY ALBUM
       ===================================================== */

    async playAlbum(
        album
    ) {

        const songs =
            getSongsByAlbum(
                album.title
            );

        if (!songs.length) {
            return;
        }

        player.setQueue(
            songs
        );

        await player.loadSong(
            songs[0],
            true
        );

    }


    /* =====================================================
       PLAY ARTIST
       ===================================================== */

    async playArtist(
        artist
    ) {

        const songs =
            getSongsByArtist(
                artist.name
            );

        if (!songs.length) {
            return;
        }

        player.setQueue(
            songs
        );

        await player.loadSong(
            songs[0],
            true
        );

    }


    /* =====================================================
       PLAYER CONTROLS
       ===================================================== */

    bindPlayerControls() {

        document.addEventListener(
            "click",
            event => {

                const action =
                    event.target.closest(
                        "[data-action]"
                    )?.dataset.action;

                if (!action) {
                    return;
                }


                switch (
                    action
                ) {

                    case "player-play":

                        player.togglePlay();

                        break;


                    case "next":

                        player.next();

                        break;


                    case "previous":

                        player.previous();

                        break;


                    case "shuffle":

                        player.toggleShuffle();

                        break;


                    case "repeat":

                        player.toggleRepeat();

                        break;


                    case "like":

                        player.toggleLike();

                        break;


                    case "theme":

                        this.toggleTheme();

                        break;


                    case "fullscreen":

                        this.toggleFullscreen();

                        break;


                    case "queue":

                        this.toggleQueue();

                        break;


                    case "lyrics":

                        this.toggleLyrics();

                        break;

                }

            }
        );


        if (
            this.elements.playerProgress
        ) {

            this.elements.playerProgress
                .addEventListener(
                    "input",
                    event => {

                        player.seekPercent(
                            event.target.value
                        );

                    }
                );

        }


        if (
            this.elements.playerVolume
        ) {

            this.elements.playerVolume
                .addEventListener(
                    "input",
                    event => {

                        player.setVolume(
                            event.target.value
                        );

                    }
                );

        }

    }


    /* =====================================================
       UPDATE PLAYER
       ===================================================== */

    updatePlayer() {

        const state =
            player.getState();

        const song =
            state.currentSong;


        if (song) {

            if (
                this.elements.playerTitle
            ) {

                this.elements.playerTitle
                    .textContent =
                    song.title;

            }

            if (
                this.elements.playerArtist
            ) {

                this.elements.playerArtist
                    .textContent =
                    song.artist;

            }

        }


        if (
            this.elements.playerProgress
        ) {

            this.elements.playerProgress
                .value =
                state.progress || 0;

        }


        if (
            this.elements.currentTime
        ) {

            this.elements.currentTime
                .textContent =
                this.formatTime(
                    state.currentTime
                );

        }


        if (
            this.elements.duration
        ) {

            this.elements.duration
                .textContent =
                this.formatTime(
                    state.duration
                );

        }


        if (
            this.elements.playerVolume
        ) {

            this.elements.playerVolume
                .value =
                state.volume * 100;

        }


        document
            .querySelectorAll(
                "[data-action='player-play']"
            )
            .forEach(
                button => {

                    button.innerHTML =
                        state.isPlaying
                            ? `<i data-lucide="pause"></i>`
                            : `<i data-lucide="play"></i>`;

                }
            );


        this.updatePlayerStateClasses(
            state
        );

        this.refreshIcons();

    }


    updatePlayerStateClasses(
        state
    ) {

        document.body.classList.toggle(
            "is-playing",
            Boolean(
                state.isPlaying
            )
        );


        document.body.classList.toggle(
            "shuffle-active",
            Boolean(
                state.shuffle
            )
        );


        document.body.dataset.repeat =
            state.repeat || "off";

    }


    /* =====================================================
       SEARCH
       ===================================================== */

    bindSearch() {

        const inputs = [

            this.elements.searchInput,

            this.elements.searchPageInput,

            this.elements.searchModalInput

        ];


        inputs.forEach(
            input => {

                if (!input) {
                    return;
                }

                input.addEventListener(
                    "input",
                    event => {

                        clearTimeout(
                            this.searchTimeout
                        );

                        const query =
                            event.target.value;

                        this.searchTimeout =
                            setTimeout(
                                () => {

                                    this.performSearch(
                                        query
                                    );

                                },
                                120
                            );

                    }
                );

            }
        );


        document.addEventListener(
            "keydown",
            event => {

                if (
                    event.key === "/" &&
                    !this.isTyping()
                ) {

                    event.preventDefault();

                    this.openSearch();

                }

                if (
                    event.key === "Escape"
                ) {

                    this.closeSearch();

                }

            }
        );

    }


    performSearch(
        query
    ) {

        const results =
            searchEngine.search(
                query,
                {
                    saveHistory:
                        query.trim().length > 0
                }
            );


        this.renderSearchResults(
            results
        );

    }


    renderSearchPage() {

        const input =
            this.elements.searchPageInput;

        if (
            input &&
            input.value.trim()
        ) {

            this.performSearch(
                input.value
            );

        }

    }


    renderSearchResults(
        results
    ) {

        const container =
            document.querySelector(
                "[data-search-results]"
            );

        if (!container) {
            return;
        }

        container.innerHTML = "";


        const all = [

            ...results.songs.map(
                item => ({
                    item,
                    type: "song"
                })
            ),

            ...results.albums.map(
                item => ({
                    item,
                    type: "album"
                })
            ),

            ...results.artists.map(
                item => ({
                    item,
                    type: "artist"
                })
            ),

            ...results.playlists.map(
                item => ({
                    item,
                    type: "playlist"
                })
            )

        ];


        if (!all.length) {

            container.innerHTML =
                `<div class="empty-state">
                    No results found
                </div>`;

            return;

        }


        all.forEach(
            result => {

                const item =
                    document.createElement(
                        "div"
                    );

                item.className =
                    "search-result-item";

                const name =
                    result.type === "artist"
                        ? result.item.name
                        : result.item.title ||
                          result.item.name;

                const subtitle =
                    result.type === "song"
                        ? result.item.artist
                        : result.type === "album"
                            ? result.item.artist
                            : result.type === "artist"
                                ? result.item.genre
                                : result.item.description;


                item.innerHTML = `

                    <div class="search-result-icon">
                        <i data-lucide="${
                            result.type === "song"
                                ? "music"
                                : result.type === "album"
                                    ? "disc-3"
                                    : result.type === "artist"
                                        ? "user"
                                        : "list-music"
                        }"></i>
                    </div>

                    <div class="search-result-content">

                        <strong>
                            ${this.escapeHTML(
                                name
                            )}
                        </strong>

                        <span>
                            ${this.escapeHTML(
                                subtitle || ""
                            )}
                        </span>

                    </div>

                    <span class="search-result-type">
                        ${result.type}
                    </span>

                `;


                item.addEventListener(
                    "click",
                    () => {

                        searchEngine.openResult(
                            {
                                ...result.item,
                                type:
                                    result.type
                            }
                        );

                    }
                );


                container.appendChild(
                    item
                );

            }
        );


        this.refreshIcons();

    }


    openSearch() {

        const modal =
            this.elements.searchModal;

        if (!modal) {
            return;
        }

        modal.classList.add(
            "active"
        );

        this.elements.searchModalInput
            ?.focus();

    }


    closeSearch() {

        this.elements.searchModal
            ?.classList.remove(
                "active"
            );

    }


    /* =====================================================
       LIBRARY
       ===================================================== */

    bindLibrary() {

        document.addEventListener(
            "click",
            event => {

                const tab =
                    event.target.closest(
                        "[data-library-tab]"
                    );

                if (!tab) {
                    return;
                }

                const value =
                    tab.dataset.libraryTab;

                library.setActiveTab(
                    value
                );

                this.renderLibrary(
                    value
                );

            }
        );

    }


    renderLibrary(
        type = "all"
    ) {

        const songs =
            library.getView(
                type
            );

        const container =
            document.querySelector(
                "[data-library-results]"
            );

        if (!container) {
            return;
        }

        container.innerHTML = "";


        if (!songs.length) {

            container.innerHTML =
                `<div class="empty-state">
                    Your library is empty
                </div>`;

            return;

        }


        songs.forEach(
            song => {

                container.appendChild(
                    this.createLibrarySong(
                        song
                    )
                );

            }
        );

        this.refreshIcons();

    }


    createLibrarySong(
        song
    ) {

        const row =
            document.createElement(
                "div"
            );

        row.className =
            "library-song";

        row.innerHTML = `

            <div class="library-song-main">

                <button
                    class="icon-button"
                    data-library-play="${song.id}"
                >
                    <i data-lucide="play"></i>
                </button>

                <div>

                    <strong>
                        ${this.escapeHTML(
                            song.title
                        )}
                    </strong>

                    <span>
                        ${this.escapeHTML(
                            song.artist
                        )}
                    </span>

                </div>

            </div>

            <span>
                ${this.formatTime(
                    song.duration
                )}
            </span>

            <button
                class="icon-button"
                data-library-like="${song.id}"
            >
                <i data-lucide="${
                    library.isLiked(song.id)
                        ? "heart"
                        : "heart"
                }"></i>
            </button>

        `;


        row.querySelector(
            "[data-library-play]"
        )?.addEventListener(
            "click",
            () => {

                this.playSong(
                    song
                );

            }
        );


        row.querySelector(
            "[data-library-like]"
        )?.addEventListener(
            "click",
            () => {

                library.toggleLike(
                    song.id
                );

                this.renderLibrary(
                    type
                );

            }
        );


        return row;

    }


    renderLiked() {

        this.renderLibrary(
            "liked"
        );

    }


    renderRecent() {

        this.renderLibrary(
            "recent"
        );

    }


    renderDownloads() {

        this.renderLibrary(
            "downloads"
        );

    }


    /* =====================================================
       PLAYLIST CONTROLS
       ===================================================== */

    bindPlaylistControls() {

        document.addEventListener(
            "click",
            event => {

                const createButton =
                    event.target.closest(
                        "[data-create-playlist]"
                    );

                if (createButton) {

                    this.openPlaylistModal();

                }


                const playlistPlay =
                    event.target.closest(
                        "[data-playlist-id]"
                    );

                if (
                    playlistPlay &&
                    playlistPlay.dataset.playlistId
                ) {

                    playlistManager.play(
                        playlistPlay.dataset.playlistId
                    );

                }

            }
        );


        const form =
            document.querySelector(
                "#playlistForm"
            );

        if (form) {

            form.addEventListener(
                "submit",
                event => {

                    event.preventDefault();

                    const name =
                        form.querySelector(
                            "[name='playlistName']"
                        )?.value;

                    const description =
                        form.querySelector(
                            "[name='playlistDescription']"
                        )?.value || "";

                    try {

                        playlistManager.create(
                            name,
                            description
                        );

                        form.reset();

                        this.closePlaylistModal();

                        this.showToast(
                            "Playlist created"
                        );

                    } catch (error) {

                        this.showToast(
                            error.message
                        );

                    }

                }
            );

        }

    }


    openPlaylistModal() {

        this.elements.playlistModal
            ?.classList.add(
                "active"
            );

    }


    closePlaylistModal() {

        this.elements.playlistModal
            ?.classList.remove(
                "active"
            );

    }


    /* =====================================================
       QUEUE
       ===================================================== */

    bindQueue() {

        window.addEventListener(
            "sonicflow:queue",
            () => {

                this.renderQueue();

            }
        );

    }


    toggleQueue() {

        this.elements.queuePanel
            ?.classList.toggle(
                "active"
            );

        this.renderQueue();

    }


    renderQueue() {

        const container =
            document.querySelector(
                "[data-queue-list]"
            );

        if (!container) {
            return;
        }

        const songs =
            queueManager.getQueue();

        container.innerHTML = "";


        if (!songs.length) {

            container.innerHTML =
                `<div class="empty-state">
                    Queue is empty
                </div>`;

            return;

        }


        songs.forEach(
            (
                song,
                index
            ) => {

                const row =
                    document.createElement(
                        "div"
                    );

                row.className =
                    "queue-item";

                row.draggable = true;

                row.dataset.queueIndex =
                    index;

                row.innerHTML = `

                    <span class="queue-number">
                        ${index + 1}
                    </span>

                    <div class="queue-song">

                        <strong>
                            ${this.escapeHTML(
                                song.title
                            )}
                        </strong>

                        <span>
                            ${this.escapeHTML(
                                song.artist
                            )}
                        </span>

                    </div>

                    <button
                        class="icon-button"
                        data-remove-queue="${song.id}"
                    >
                        <i data-lucide="x"></i>
                    </button>

                `;


                row.addEventListener(
                    "dblclick",
                    () => {

                        queueManager.play(
                            index
                        );

                    }
                );


                row.querySelector(
                    "[data-remove-queue]"
                )?.addEventListener(
                    "click",
                    event => {

                        event.stopPropagation();

                        queueManager.remove(
                            song.id
                        );

                    }
                );


                container.appendChild(
                    row
                );

            }
        );


        this.refreshIcons();

    }


    /* =====================================================
       LYRICS
       ===================================================== */

    bindLyrics() {

        window.addEventListener(
            "sonicflow:lyrics",
            event => {

                if (
                    event.detail?.event ===
                    "loaded"
                ) {

                    this.renderLyrics();

                }

            }
        );

    }


    toggleLyrics() {

        this.elements.lyricsPanel
            ?.classList.toggle(
                "active"
            );

        this.renderLyrics();

    }


    renderLyrics() {

        if (
            !this.elements.lyricsContainer
        ) {

            return;

        }

        lyricsEngine.render(
            this.elements.lyricsContainer,
            audioEngine.getCurrentTime()
        );

    }


    /* =====================================================
       THEME
       ===================================================== */

    toggleTheme() {

        const current =
            document.body.dataset.theme ||
            "dark";

        const next =
            current === "dark"
                ? "light"
                : "dark";

        document.body.dataset.theme =
            next;

        updateSetting(
            "theme",
            next
        );

    }


    /* =====================================================
       FULLSCREEN PLAYER
       ===================================================== */

    toggleFullscreen() {

        const playerElement =
            document.querySelector(
                ".music-player"
            );

        if (!playerElement) {
            return;
        }

        playerElement.classList.toggle(
            "fullscreen"
        );

        document.body.classList.toggle(
            "player-fullscreen"
        );

    }


    /* =====================================================
       TOAST
       ===================================================== */

    showToast(
        message
    ) {

        const toast =
            this.elements.toast;

        if (!toast) {
            return;
        }

        toast.textContent =
            message;

        toast.classList.add(
            "show"
        );


        clearTimeout(
            this.toastTimer
        );


        this.toastTimer =
            setTimeout(
                () => {

                    toast.classList.remove(
                        "show"
                    );

                },
                2500
            );

    }


    /* =====================================================
       GLOBAL EVENTS
       ===================================================== */

    bindGlobalEvents() {

        window.addEventListener(
            "sonicflow:player-update",
            () => {

                this.updatePlayer();

                this.renderLyrics();

            }
        );


        window.addEventListener(
            "sonicflow:library",
            () => {

                if (
                    this.currentPage ===
                    "liked"
                ) {

                    this.renderLiked();

                }

            }
        );


        window.addEventListener(
            "sonicflow:playlist",
            () => {

                this.renderHome();

            }
        );


        document.addEventListener(
            "click",
            event => {

                const close =
                    event.target.closest(
                        "[data-close]"
                    );

                if (!close) {
                    return;
                }

                const target =
                    close.dataset.close;

                if (
                    target === "search"
                ) {

                    this.closeSearch();

                }

                if (
                    target === "playlist"
                ) {

                    this.closePlaylistModal();

                }

                if (
                    target === "queue"
                ) {

                    this.elements.queuePanel
                        ?.classList.remove(
                            "active"
                        );

                }

                if (
                    target === "lyrics"
                ) {

                    this.elements.lyricsPanel
                        ?.classList.remove(
                            "active"
                        );

                }

            }
        );

    }


    /* =====================================================
       ICON REFRESH
       ===================================================== */

    refreshIcons() {

        if (
            window.lucide &&
            typeof lucide.createIcons ===
            "function"
        ) {

            lucide.createIcons();

        }

    }


    /* =====================================================
       UTILITY
       ===================================================== */

    formatTime(
        seconds
    ) {

        const value =
            Math.max(
                0,
                Math.floor(
                    Number(seconds) || 0
                )
            );

        const minutes =
            Math.floor(
                value / 60
            );

        const remaining =
            value % 60;

        return `${minutes}:${String(
            remaining
        ).padStart(
            2,
            "0"
        )}`;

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


    isTyping() {

        const active =
            document.activeElement;

        if (!active) {
            return false;
        }

        return (
            active.tagName ===
                "INPUT" ||
            active.tagName ===
                "TEXTAREA" ||
            active.isContentEditable
        );

    }

}


/* =========================================================
   GLOBAL UI
   ========================================================= */

const ui =
    new SonicFlowUI();


/* =========================================================
   INITIAL ICON RENDER
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        if (
            window.lucide &&
            typeof lucide.createIcons ===
            "function"
        ) {

            lucide.createIcons();

        }

        ui.updatePlayer();

    }
);
