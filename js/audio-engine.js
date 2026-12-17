/* =========================================================
   SONICFLOW — AUDIO ENGINE
   Web Audio API + HTMLAudioElement abstraction
   ========================================================= */

class SonicFlowAudioEngine {

    constructor() {

        this.audio =
            document.getElementById("audioElement");

        this.audioContext = null;
        this.sourceNode = null;
        this.gainNode = null;
        this.analyserNode = null;

        this.initialized = false;

        this.currentSource = null;

        this.isPlaying = false;

        this.volume = 0.8;

        this.playbackRate = 1;

        this.events = {};

        this.simulationMode = false;

        this.simulationTimer = null;

        this.simulationDuration = 0;

        this.simulationCurrentTime = 0;

        this.bindAudioEvents();

    }


    /* =====================================================
       EVENT SYSTEM
       ===================================================== */

    on(eventName, callback) {

        if (!this.events[eventName]) {
            this.events[eventName] = [];
        }

        this.events[eventName].push(callback);

    }


    emit(eventName, data = null) {

        const callbacks =
            this.events[eventName] || [];

        callbacks.forEach(callback => {

            try {

                callback(data);

            } catch (error) {

                console.error(
                    `Audio event error: ${eventName}`,
                    error
                );

            }

        });

    }


    /* =====================================================
       INITIALIZE WEB AUDIO API
       ===================================================== */

    async initialize() {

        if (this.initialized) {
            return;
        }

        try {

            const AudioContext =
                window.AudioContext ||
                window.webkitAudioContext;

            if (!AudioContext) {

                console.warn(
                    "Web Audio API is not supported."
                );

                return;

            }

            this.audioContext =
                new AudioContext();

            this.sourceNode =
                this.audioContext.createMediaElementSource(
                    this.audio
                );

            this.gainNode =
                this.audioContext.createGain();

            this.analyserNode =
                this.audioContext.createAnalyser();

            this.analyserNode.fftSize = 256;

            this.sourceNode
                .connect(this.gainNode);

            this.gainNode
                .connect(this.analyserNode);

            this.analyserNode
                .connect(
                    this.audioContext.destination
                );

            this.gainNode.gain.value =
                this.volume;

            this.initialized = true;

            this.emit(
                "initialized"
            );

        } catch (error) {

            console.error(
                "Audio engine initialization failed:",
                error
            );

        }

    }


    /* =====================================================
       LOAD SOURCE
       ===================================================== */

    async load(source, options = {}) {

        this.stopSimulation();

        this.currentSource = source || "";

        const duration =
            Number(options.duration) || 0;

        /*
         * No audio source:
         * Use simulation mode so the entire player
         * can still be tested before MP3 files exist.
         */

        if (!source) {

            this.simulationMode = true;

            this.simulationDuration =
                duration;

            this.simulationCurrentTime = 0;

            this.audio.removeAttribute(
                "src"
            );

            this.audio.load();

            this.emit(
                "loaded",
                {
                    duration,
                    simulation: true
                }
            );

            return;

        }


        this.simulationMode = false;

        await this.initialize();

        this.audio.src = source;

        this.audio.playbackRate =
            this.playbackRate;

        this.audio.load();

    }


    /* =====================================================
       PLAY
       ===================================================== */

    async play() {

        if (this.simulationMode) {

            this.startSimulation();

            return true;

        }

        if (!this.audio.src) {

            console.warn(
                "No audio source connected."
            );

            return false;

        }

        try {

            await this.initialize();

            if (
                this.audioContext &&
                this.audioContext.state ===
                "suspended"
            ) {

                await this.audioContext.resume();

            }

            await this.audio.play();

            this.isPlaying = true;

            this.emit(
                "play"
            );

            return true;

        } catch (error) {

            console.error(
                "Audio playback failed:",
                error
            );

            this.emit(
                "error",
                error
            );

            return false;

        }

    }


    /* =====================================================
       PAUSE
       ===================================================== */

    pause() {

        if (this.simulationMode) {

            this.stopSimulation();

            return;

        }

        this.audio.pause();

        this.isPlaying = false;

        this.emit(
            "pause"
        );

    }


    /* =====================================================
       TOGGLE PLAYBACK
       ===================================================== */

    async toggle() {

        if (this.isPlaying) {

            this.pause();

            return false;

        }

        return await this.play();

    }


    /* =====================================================
       STOP
       ===================================================== */

    stop() {

        this.stopSimulation();

        this.audio.pause();

        try {

            this.audio.currentTime = 0;

        } catch (error) {

            // Ignore invalid currentTime states.

        }

        this.isPlaying = false;

        this.emit(
            "stop"
        );

    }


    /* =====================================================
       SEEK
       ===================================================== */

    seek(seconds) {

        const target =
            Math.max(
                0,
                Number(seconds) || 0
            );

        if (this.simulationMode) {

            this.simulationCurrentTime =
                Math.min(
                    target,
                    this.simulationDuration
                );

            this.emit(
                "timeupdate",
                {
                    currentTime:
                        this.simulationCurrentTime,

                    duration:
                        this.simulationDuration
                }
            );

            return;

        }

        if (!Number.isFinite(
            this.audio.duration
        )) {

            return;

        }

        this.audio.currentTime =
            Math.min(
                target,
                this.audio.duration
            );

    }


    /* =====================================================
       SEEK PERCENTAGE
       ===================================================== */

    seekPercent(percent) {

        const value =
            Math.max(
                0,
                Math.min(
                    100,
                    Number(percent) || 0
                )
            );

        const duration =
            this.getDuration();

        if (!duration) {
            return;
        }

        this.seek(
            duration * (value / 100)
        );

    }


    /* =====================================================
       VOLUME
       ===================================================== */

    setVolume(value) {

        const volume =
            Math.max(
                0,
                Math.min(
                    1,
                    Number(value)
                )
            );

        this.volume = volume;

        if (this.gainNode) {

            this.gainNode.gain.value =
                volume;

        }

        this.audio.volume =
            volume;

        this.emit(
            "volumechange",
            volume
        );

    }


    getVolume() {

        return this.volume;

    }


    /* =====================================================
       PLAYBACK RATE
       ===================================================== */

    setPlaybackRate(rate) {

        const value =
            Math.max(
                0.25,
                Math.min(
                    3,
                    Number(rate) || 1
                )
            );

        this.playbackRate =
            value;

        this.audio.playbackRate =
            value;

        this.emit(
            "ratechange",
            value
        );

    }


    getPlaybackRate() {

        return this.playbackRate;

    }


    /* =====================================================
       TIME
       ===================================================== */

    getCurrentTime() {

        if (this.simulationMode) {

            return this.simulationCurrentTime;

        }

        return this.audio.currentTime || 0;

    }


    getDuration() {

        if (this.simulationMode) {

            return this.simulationDuration;

        }

        return Number.isFinite(
            this.audio.duration
        )
            ? this.audio.duration
            : 0;

    }


    getProgress() {

        const duration =
            this.getDuration();

        if (!duration) {
            return 0;
        }

        return (
            this.getCurrentTime() /
            duration
        ) * 100;

    }


    /* =====================================================
       SIMULATION MODE
       ===================================================== */

    startSimulation() {

        if (
            this.simulationDuration <= 0
        ) {

            this.emit(
                "play",
                {
                    simulation: true
                }
            );

            return;

        }

        if (this.simulationTimer) {
            return;
        }

        this.isPlaying = true;

        this.emit(
            "play",
            {
                simulation: true
            }
        );

        this.simulationTimer =
            setInterval(() => {

                if (!this.isPlaying) {
                    return;
                }

                this.simulationCurrentTime +=
                    0.25;

                if (
                    this.simulationCurrentTime >=
                    this.simulationDuration
                ) {

                    this.simulationCurrentTime =
                        this.simulationDuration;

                    this.emit(
                        "timeupdate",
                        {
                            currentTime:
                                this.simulationCurrentTime,

                            duration:
                                this.simulationDuration
                        }
                    );

                    this.stopSimulation();

                    this.emit(
                        "ended"
                    );

                    return;

                }

                this.emit(
                    "timeupdate",
                    {
                        currentTime:
                            this.simulationCurrentTime,

                        duration:
                            this.simulationDuration
                    }
                );

            }, 250);

    }


    stopSimulation() {

        if (this.simulationTimer) {

            clearInterval(
                this.simulationTimer
            );

            this.simulationTimer =
                null;

        }

        if (this.simulationMode) {

            this.isPlaying = false;

            this.emit(
                "pause",
                {
                    simulation: true
                }
            );

        }

    }


    /* =====================================================
       AUDIO EVENTS
       ===================================================== */

    bindAudioEvents() {

        if (!this.audio) {
            return;
        }


        this.audio.addEventListener(
            "play",
            () => {

                this.isPlaying = true;

                this.emit(
                    "play"
                );

            }
        );


        this.audio.addEventListener(
            "pause",
            () => {

                this.isPlaying = false;

                this.emit(
                    "pause"
                );

            }
        );


        this.audio.addEventListener(
            "timeupdate",
            () => {

                this.emit(
                    "timeupdate",
                    {
                        currentTime:
                            this.audio.currentTime,

                        duration:
                            this.audio.duration
                    }
                );

            }
        );


        this.audio.addEventListener(
            "loadedmetadata",
            () => {

                this.emit(
                    "loaded",
                    {
                        duration:
                            this.audio.duration,

                        simulation: false
                    }
                );

            }
        );


        this.audio.addEventListener(
            "ended",
            () => {

                this.isPlaying = false;

                this.emit(
                    "ended"
                );

            }
        );


        this.audio.addEventListener(
            "volumechange",
            () => {

                this.volume =
                    this.audio.volume;

                this.emit(
                    "volumechange",
                    this.volume
                );

            }
        );


        this.audio.addEventListener(
            "error",
            error => {

                console.error(
                    "Audio element error:",
                    error
                );

                this.emit(
                    "error",
                    error
                );

            }
        );

    }


    /* =====================================================
       ANALYSER DATA
       ===================================================== */

    getFrequencyData() {

        if (!this.analyserNode) {
            return null;
        }

        const bufferLength =
            this.analyserNode.frequencyBinCount;

        const data =
            new Uint8Array(
                bufferLength
            );

        this.analyserNode.getByteFrequencyData(
            data
        );

        return data;

    }


    getWaveformData() {

        if (!this.analyserNode) {
            return null;
        }

        const bufferLength =
            this.analyserNode.fftSize;

        const data =
            new Uint8Array(
                bufferLength
            );

        this.analyserNode.getByteTimeDomainData(
            data
        );

        return data;

    }


    /* =====================================================
       AUDIO STATUS
       ===================================================== */

    getState() {

        return {

            initialized:
                this.initialized,

            isPlaying:
                this.isPlaying,

            simulationMode:
                this.simulationMode,

            currentSource:
                this.currentSource,

            currentTime:
                this.getCurrentTime(),

            duration:
                this.getDuration(),

            progress:
                this.getProgress(),

            volume:
                this.volume,

            playbackRate:
                this.playbackRate

        };

    }


    /* =====================================================
       DESTROY
       ===================================================== */

    destroy() {

        this.stopSimulation();

        if (this.audioContext) {

            this.audioContext.close();

            this.audioContext =
                null;

        }

        this.initialized = false;

        this.events = {};

    }

}


/* =========================================================
   GLOBAL AUDIO ENGINE
   ========================================================= */

const audioEngine =
    new SonicFlowAudioEngine();