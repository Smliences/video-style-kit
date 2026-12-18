# video-style-kit (v2.2)

Modular Canvas 2D / HTML code-to-video asset library — reusable single props, coupled volumetric lighting, mood themes, silhouette puppets, and complete scene presets.

## Structure
- `src/lighting/desk-env.js` — Cached procedural textures (`getCachedPattern`), 3 mood themes (`warmNight` / `coldMoon` / `dawn`), trapezoidal walnut desk, auto-tracked Tyndall volumetric cone + 140 micro-dust specks, chiaroscuro vignette, film grain.
- `src/props/` — 7 standalone props (`lamp.js`, `mug.js`, `books.js`, `plant.js`, `pencil.js`, `paper.js`, `hand.js`) + barrel export `index.js`. All props support `{ x, y, scale }` and own their own tabletop reflections. `drawDeskLamp` supports `flipX` / `headAngle` and returns world-space `lampLight` coordinates for `drawTyndallCone`.
- `scenes/night_desk_opening.html` — Modular ES-module scene with play/pause, scrubber, theme switcher, `?clean=1` headless recording mode, and `window.__meta` / `window.__setTime(sec)` / `window.__setTheme(name)`.
- `scenes/night_desk_cdn.html` — Zero-build template importing directly from jsDelivr CDN.
- `demo/night_desk_standalone.html` — Single-file self-contained preview.
- `src/puppet.js`, `src/stage-fx.js`, `src/hud-overlay.css`, `templates/beat_timeline.json`, `STYLE.md` — v1 silhouette puppet & stage FX modules.

## Quick CDN Import
```html
<script type="module">
  import {
    createDeskTextures, drawRoomWall, drawWalnutDesk,
    drawTyndallCone, drawPerimeterVignette, drawFilmGrain
  } from 'https://cdn.jsdelivr.net/gh/Smliences/video-style-kit@main/src/lighting/desk-env.js';

  import {
    drawDeskLamp, drawCeramicMug, drawBookStack,
    drawTerracottaPlant, drawHexPencil, drawOrigamiPaper, drawSilhouetteHand
  } from 'https://cdn.jsdelivr.net/gh/Smliences/video-style-kit@main/src/props/index.js';
</script>
```
