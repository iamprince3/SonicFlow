# SonicFlow

[![SonicFlow visual tour poster](showcase/video-poster.png)](showcase/visual-tour.mp4)

[Watch the 16-second tour](showcase/visual-tour.mp4) · [View the animated gallery](showcase/visual-tour.gif) · [Read the case notes](showcase/CASE-STUDY.md)

Four genuine Chromium screenshots of the public interface. The tour edits stills, not live footage.

**A responsive music-library and player-interface prototype by Prince Kumar.**

![SonicFlow home screen at 1440 by 900](evidence/01-home.jpg)

SonicFlow explores how listeners browse a demo music catalog, search for tracks, and move through a library. It is a static, browser-based prototype written with HTML, CSS, and JavaScript. No backend, user accounts, or streaming service is included.

## Run locally

From the repository root, run:

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000. The page loads Inter and Lucide from their public CDNs for typography and icons.

## Screenshot tour

| View | What it shows |
| --- | --- |
| [Home](evidence/01-home.jpg) | Landing experience, desktop navigation and catalog layout. |
| [Search](evidence/02-search.jpg) | Live results for the query **Midnight**, including **Midnight Drive**. |
| [Library](evidence/03-library.jpg) | The separate library view reached from the sidebar. |
| [Mobile](evidence/04-mobile.jpg) | The same application at a 390 x 844 viewport. |

Screenshots are genuine local Chromium captures of this code, not mockups.

## How the prototype is organized

- `index.html` provides the interface and loads browser scripts.
- `css/` defines the visual system, responsive layouts, player styles and animation.
- `data/` stores demo songs, albums, artists and playlists.
- `js/` separates bootstrap, storage, search, library, playlists, queue, player, audio, lyrics and visualizer code.

## Verification and limits

Headless Chrome on Windows showed Home, Search and Library after navigation. Searching **Midnight** returned a matching track. At 390 CSS px the page measured 390 px wide, with no horizontal overflow. No uncaught page errors were recorded during these checks. The release aligns the page and search DOM hooks so these interactions work in the packaged copy.

Audio URLs are intentionally empty; no music files are shipped. Player, lyric and visualization code is present, but this release does not demonstrate streaming, synchronized lyrics or working playback. The browser check was not exhaustive.
