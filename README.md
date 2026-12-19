# video-style-kit (v3.0)

Multi-style Canvas 2D / HTML code-to-video asset library. Shared primitives live in `core/`, and every visual style is completely isolated under `styles/<style-name>/`.

## Architecture
- `core/` — Cross-style shared utilities:
  - `math.js` (`mulberry32`, `clamp`, `lerp`, `smooth`, `seg`, `getCachedPattern`)
  - `stage-fx.js` (palette blend, grain, vignette)
  - `hud-overlay.css` (fixed top badge, watermark, auto-highlighted subtitles)
  - `beat_timeline.json` (beat & SFX timeline template)
- `styles/night-desk/` — 3/4 High-Angle Night Desk Illustration Style:
  - `env.js` (room wall, night window, trapezoidal walnut desk, auto-tracked Tyndall cone + 140 micro-dust, 3 themes: `warmNight` / `coldMoon` / `dawn`)
  - `props/` (`index.js`, `lamp.js`, `mug.js`, `books.js`, `plant.js`, `pencil.js`, `paper.js`, `hand.js`)
  - `scenes/` (`opening.html`, `opening.cdn.html`, `standalone.html`)
- `styles/silhouette-puppet/` — Cold-Fog Silhouette Puppet & 2D IK Style:
  - `puppet.js`, `STYLE.md`, `scenes/puppet_studio.html`, `scenes/paper_wings_v1.html`

## Quick jsDelivr CDN Import (`night-desk`)
```html
<script type="module">
  import {
    createDeskTextures, drawRoomWall, drawWalnutDesk,
    drawTyndallCone, drawPerimeterVignette, drawFilmGrain
  } from 'https://cdn.jsdelivr.net/gh/Smliences/video-style-kit@main/styles/night-desk/env.js';

  import {
    drawDeskLamp, getLampLightAnchor, drawCeramicMug, drawBookStack,
    drawTerracottaPlant, drawHexPencil, drawOrigamiPaper, drawSilhouetteHand
  } from 'https://cdn.jsdelivr.net/gh/Smliences/video-style-kit@main/styles/night-desk/props/index.js';
</script>
```
