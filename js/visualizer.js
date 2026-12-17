/* =========================================================
   SONICFLOW — AUDIO VISUALIZER
   ========================================================= */

class SonicFlowVisualizer {

    constructor() {

        this.canvas = null;

        this.ctx = null;

        this.animationFrame = null;

        this.isRunning = false;

        this.mode = "bars";

        this.enabled = true;

        this.barCount = 48;

        this.smoothing = 0.75;

        this.lastData = null;

        this.initialized = false;

    }


    /* =====================================================
       INITIALIZE
       ===================================================== */

    initialize(
        canvas
    ) {

        if (!canvas) {
            return false;
        }

        this.canvas =
            typeof canvas === "string"
                ? document.querySelector(canvas)
                : canvas;

        if (!this.canvas) {
            return false;
        }

        this.ctx =
            this.canvas.getContext(
                "2d"
            );

        if (!this.ctx) {
            return false;
        }

        this.resize();

        this.initialized = true;

        window.addEventListener(
            "resize",
            () => this.resize()
        );

        return true;

    }


    /* =====================================================
       RESIZE
       ===================================================== */

    resize() {

        if (!this.canvas) {
            return;
        }

        const rect =
            this.canvas.getBoundingClientRect();

        const dpr =
            window.devicePixelRatio || 1;

        this.canvas.width =
            Math.max(
                1,
                Math.floor(
                    rect.width * dpr
                )
            );

        this.canvas.height =
            Math.max(
                1,
                Math.floor(
                    rect.height * dpr
                )
            );

        this.ctx.setTransform(
            dpr,
            0,
            0,
            dpr,
            0,
            0
        );

    }


    /* =====================================================
       START
       ===================================================== */

    start() {

        if (!this.initialized) {
            return;
        }

        if (this.isRunning) {
            return;
        }

        this.isRunning = true;

        this.render();

    }


    /* =====================================================
       STOP
       ===================================================== */

    stop() {

        this.isRunning = false;

        if (
            this.animationFrame
        ) {

            cancelAnimationFrame(
                this.animationFrame
            );

            this.animationFrame =
                null;

        }

    }


    /* =====================================================
       ENABLE / DISABLE
       ===================================================== */

    setEnabled(
        enabled
    ) {

        this.enabled =
            Boolean(enabled);

        if (!this.enabled) {

            this.stop();

            this.clear();

        }

    }


    /* =====================================================
       MODE
       ===================================================== */

    setMode(
        mode
    ) {

        const modes = [
            "bars",
            "wave",
            "radial",
            "mirror"
        ];

        if (
            modes.includes(mode)
        ) {

            this.mode =
                mode;

        }

    }


    getMode() {

        return this.mode;

    }


    /* =====================================================
       RENDER LOOP
       ===================================================== */

    render() {

        if (
            !this.isRunning ||
            !this.enabled
        ) {

            return;

        }

        this.animationFrame =
            requestAnimationFrame(
                () => this.render()
            );


        if (!this.canvas) {
            return;
        }


        const width =
            this.canvas.clientWidth;

        const height =
            this.canvas.clientHeight;


        this.ctx.clearRect(
            0,
            0,
            width,
            height
        );


        let data =
            audioEngine.getFrequencyData();


        /*
         * No real audio yet:
         * create a lightweight animated
         * visualization so the UI is testable.
         */

        if (!data) {

            data =
                this.generateDemoData();

        }


        switch (
            this.mode
        ) {

            case "wave":

                this.drawWave(
                    data,
                    width,
                    height
                );

                break;


            case "radial":

                this.drawRadial(
                    data,
                    width,
                    height
                );

                break;


            case "mirror":

                this.drawMirror(
                    data,
                    width,
                    height
                );

                break;


            case "bars":

            default:

                this.drawBars(
                    data,
                    width,
                    height
                );

                break;

        }

    }


    /* =====================================================
       DEMO DATA
       ===================================================== */

    generateDemoData() {

        const data =
            new Uint8Array(
                this.barCount
            );

        const time =
            performance.now() / 1000;


        for (
            let i = 0;
            i < data.length;
            i++
        ) {

            const wave =
                Math.sin(
                    time * 2 +
                    i * 0.35
                );

            const wave2 =
                Math.sin(
                    time * 1.3 +
                    i * 0.18
                );

            const value =
                (
                    (wave + 1) / 2
                ) * 150 +
                (
                    (wave2 + 1) / 2
                ) * 70;

            data[i] =
                Math.min(
                    255,
                    Math.max(
                        0,
                        value
                    )
                );

        }

        return data;

    }


    /* =====================================================
       BAR VISUALIZER
       ===================================================== */

    drawBars(
        data,
        width,
        height
    ) {

        const bars =
            Math.min(
                this.barCount,
                data.length
            );

        const gap = 3;

        const barWidth =
            (
                width -
                gap * (bars - 1)
            ) / bars;


        for (
            let i = 0;
            i < bars;
            i++
        ) {

            const value =
                data[
                    Math.floor(
                        i *
                        data.length /
                        bars
                    )
                ] / 255;


            const barHeight =
                Math.max(
                    3,
                    value *
                    height *
                    0.9
                );


            const x =
                i *
                (
                    barWidth +
                    gap
                );

            const y =
                height -
                barHeight;


            const radius =
                Math.min(
                    6,
                    barWidth / 2
                );


            this.drawRoundedRect(
                x,
                y,
                barWidth,
                barHeight,
                radius
            );

        }

    }


    /* =====================================================
       MIRROR VISUALIZER
       ===================================================== */

    drawMirror(
        data,
        width,
        height
    ) {

        const bars =
            Math.min(
                this.barCount,
                data.length
            );

        const gap = 3;

        const barWidth =
            (
                width -
                gap * (bars - 1)
            ) / bars;

        const center =
            height / 2;


        for (
            let i = 0;
            i < bars;
            i++
        ) {

            const value =
                data[
                    Math.floor(
                        i *
                        data.length /
                        bars
                    )
                ] / 255;


            const barHeight =
                Math.max(
                    2,
                    value *
                    height *
                    0.4
                );


            const x =
                i *
                (
                    barWidth +
                    gap
                );


            this.drawRoundedRect(
                x,
                center -
                barHeight,
                barWidth,
                barHeight,
                5
            );


            this.drawRoundedRect(
                x,
                center,
                barWidth,
                barHeight,
                5
            );

        }

    }


    /* =====================================================
       WAVE VISUALIZER
       ===================================================== */

    drawWave(
        data,
        width,
        height
    ) {

        const center =
            height / 2;

        this.ctx.beginPath();

        const step =
            width /
            Math.max(
                1,
                data.length - 1
            );


        for (
            let i = 0;
            i < data.length;
            i++
        ) {

            const value =
                (
                    data[i] -
                    128
                ) / 128;


            const x =
                i * step;

            const y =
                center +
                value *
                center *
                0.8;


            if (i === 0) {

                this.ctx.moveTo(
                    x,
                    y
                );

            } else {

                this.ctx.lineTo(
                    x,
                    y
                );

            }

        }

        this.ctx.stroke();

    }


    /* =====================================================
       RADIAL VISUALIZER
       ===================================================== */

    drawRadial(
        data,
        width,
        height
    ) {

        const centerX =
            width / 2;

        const centerY =
            height / 2;

        const baseRadius =
            Math.min(
                width,
                height
            ) * 0.18;


        const bars =
            Math.min(
                64,
                data.length
            );


        for (
            let i = 0;
            i < bars;
            i++
        ) {

            const angle =
                (
                    Math.PI * 2 *
                    i
                ) / bars;


            const value =
                data[i] / 255;


            const length =
                baseRadius +
                value *
                Math.min(
                    width,
                    height
                ) * 0.25;


            const x1 =
                centerX +
                Math.cos(angle) *
                baseRadius;


            const y1 =
                centerY +
                Math.sin(angle) *
                baseRadius;


            const x2 =
                centerX +
                Math.cos(angle) *
                length;


            const y2 =
                centerY +
                Math.sin(angle) *
                length;


            this.ctx.beginPath();

            this.ctx.moveTo(
                x1,
                y1
            );

            this.ctx.lineTo(
                x2,
                y2
            );

            this.ctx.stroke();

        }

    }


    /* =====================================================
       ROUNDED RECTANGLE
       ===================================================== */

    drawRoundedRect(
        x,
        y,
        width,
        height,
        radius
    ) {

        const ctx =
            this.ctx;

        ctx.beginPath();

        ctx.roundRect(
            x,
            y,
            width,
            height,
            radius
        );

        ctx.fill();

    }


    /* =====================================================
       CLEAR
       ===================================================== */

    clear() {

        if (
            !this.canvas ||
            !this.ctx
        ) {

            return;

        }

        this.ctx.clearRect(
            0,
            0,
            this.canvas.clientWidth,
            this.canvas.clientHeight
        );

    }


    /* =====================================================
       GET AUDIO DATA
       ===================================================== */

    getData() {

        return audioEngine
            .getFrequencyData();

    }


    /* =====================================================
       AUTO INITIALIZATION
       ===================================================== */

    autoInitialize() {

        if (this.initialized) {
            return true;
        }

        const canvas =
            document.querySelector(
                "#visualizerCanvas"
            );

        if (!canvas) {
            return false;
        }

        return this.initialize(
            canvas
        );

    }

}


/* =========================================================
   GLOBAL VISUALIZER
   ========================================================= */

const visualizer =
    new SonicFlowVisualizer();


/* =========================================================
   AUTO START
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        visualizer.autoInitialize();

    }
);


/* =========================================================
   PLAYER EVENT CONNECTION
   ========================================================= */

window.addEventListener(
    "sonicflow:player-update",
    event => {

        const state =
            event.detail?.state;

        if (!state) {
            return;
        }


        if (
            state.isPlaying
        ) {

            visualizer.start();

        } else {

            /*
             * Keep a subtle animation even
             * when no MP3 exists yet.
             */

            if (
                visualizer.enabled &&
                visualizer.initialized
            ) {

                visualizer.start();

            }

        }

    }
);