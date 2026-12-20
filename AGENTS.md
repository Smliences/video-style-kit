# video-style-kit — AGENTS.md

Zero-build pure ES Module asset library for code-to-video production (Canvas 2D / Three.js / HTML), consumed directly via jsDelivr CDN.

## 1. Directory Layering & Dependency Rules

| Layer | Location | What Belongs Here | Hard Prohibitions |
|---|---|---|---|
| **Core** | `core/` | Cross-style utilities: math/easing, Canvas DSL, generic post-fx, subtitle & beat/BGM player, shared HUD CSS. | No style-specific visuals, props, characters, or color palettes. Zero dependencies on `styles/`. |
| **Style Pack** | `styles/<style-name>/` | Self-contained visual assets for one aesthetic (scenes, props, actors, lighting, barrel `index.js`, optional `STYLE.md`). | **Never import across sibling styles** (e.g., `anime-rain-cinema` must NOT import `science-macro`). **Never hardcode single-episode plot timelines.** |
| **Episodes** | External workspace (e.g. `wcshipin/`) | Specific episode scripts, subtitles, act timing curves, and cross-style composition glue. | Do not commit rendered `.mp4`, temp frames, `.zip` bundles, or single-episode scripts here. |

- Allowed dependency direction: `Episode -> styles/<style-name>/* -> core/*` (strictly acyclic).
- Every style pack with multiple modules should expose a clean barrel entry `styles/<style-name>/index.js`.

## 2. Component Authoring & Extraction Rules

1. **Zero Episode Hardcoding**: Never bake episode duration, act timestamps (e.g. `t < 36.2`, `ss(t, 8.6, 9.8)`), or story-specific overlays into reusable components. Expose normalized parameters (`coldAmount`, `warmAmount`, `syncMix`, `backlitRain`, etc.) with neutral defaults.
2. **Zero Implicit Globals**: Never rely on outer `W`, `H`, `ctx`, or `assets` variables. Read dimensions from `fr.W` / `fr.H`, canvas context from `fr.x`, and lazily cache procedural patterns/assets per context or dimension key.
3. **Aspect-Ratio Adaptive Full-Frame FX**: Full-frame overlays (lens drops, bokeh rings, wet-asphalt glints, post-grade blooms) must derive positions from `fr.W` / `fr.H` ratios rather than hardcoded `1920x1080` pixel coordinates so 9:16 vertical canvases stay in-frame. If a street/world backdrop is tied to a `1920x1080` reference horizon, document it explicitly in JSDoc.
4. **Canvas Blend Mode Correctness**: `drawSoftEllipseGlow` defaults to `composite: 'lighter'`. Any dark contrast halo, contact shadow, or background-dimming glow **must** pass `composite: 'source-over'` explicitly.
5. **Disambiguate Similar Exports**: When a style pack exports lightweight vs. hero variants (e.g. `drawStreetLamp` vs. `drawCinemaStreetLamp`), document the difference in `index.js` JSDoc and `README.md`.
6. **Code Hygiene**: Remove all unused imports and trailing split-artifact comments before committing. Keep pure ESM with explicit `.js` relative paths (browser/CDN compatible, no bundler assumptions).

## 3. Verification Gate (Required Before Commit / Merge)

Never treat exit code 0 or `t = 0` alone as proof. Before finalizing any code change:

1. **Automated repo check**: Run `npm run check` (verifies `node --check` syntax, broken relative imports, cross-style isolation, unused imports, and all `styles/*/index.js` barrel exports).
2. **Real browser visual check**: Render a minimal local HTTP demo in headless Chrome and visually inspect the screenshots:
   - Verify **zero console/module errors**.
   - When refactoring/extracting from an existing episode, verify visual parity against the original frames (pixel hash / PSNR).
   - When touching full-frame FX or layout, verify both **16:9 (`1920x1080`)** and **9:16 (`1080x1920`)** renders.
4. **Docs & version sync**: Update `README.md` export listings and bump `package.json` version (`patch` for fixes, `minor` for new modules/styles).

## 4. Git Workflow

- Create a dedicated branch from `main` (`feat/...`, `fix/...`, `docs/...`, `chore/...`) before editing.
- Commit only after verification passes; merge into `main` only after user confirmation.
