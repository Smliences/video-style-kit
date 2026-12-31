# Soul Figure Style Pack — Visual & Engineering Contract (`STYLE.md`)

Frozen style contract (`v1.0.0`, shipped in `video-style-kit v3.9.0`) for **Volumetric Frosted-Soul 2-Bone IK Cinema Shorts** (`Canvas 2D`, pure ESM, zero external image/font/CDN dependencies).

---

## 1. Canvas Format & Timing Specification
- **Primary Vertical Spec**: `3:4` (`1080×1440 @ 30fps`), **12.0s (`360` frames)**.
- **Supported Adaptive Ratios**: `16:9` (`1920×1080`) and `9:16` (`1080×1920`); all character scales, camera framing, dust particles, and typography must derive from `W`, `H`, and `unit = Math.min(W, H) / 1080`.
- **Determinism Gate**: Zero `Math.random()`, zero `Date.now()` cross-frame accumulation; every frame must be a pure function of time `t` so `window.__renderAt(t)` produces bit-identical pixels under random forward/reverse seek.

---

## 2. Single Head-Light & Character Hierarchy
1. **Protagonist (`drawSoulCharacter`)**:
   - The **only strong primary light source** in the scene is the protagonist's porcelain-white self-luminous head (`#ffffff → #edf4fc → #cdd9e8 → #aebcd0`), casting a `4.2 × headR` soft lantern halo into `bloomCtx`.
   - Subsurface brightness attenuates strictly top-to-bottom: collarbone `#e3ecf5` → waist `#8c99aa` → near legs `#b9c5d3→#798596` → recessed far limbs `#8d99a8→#586372`.
   - 2.5D spherical head eyes (`drawSoulEyes`) track gaze (`yaw`, `pitch`), blink deterministically every `3.7s`, and support `'calm'` / `'closed'` moods.
   - Analytical 2-bone IK (`solveTwoBoneIK` / `computeRigGeometry`) guarantees forward knee bends (`-facing`) and grounded foot contact (`storySteps` + `settleStoryStance` + `drawPlantedHeels`).
2. **Counterparts / Crowd (`drawShadowCharacter` / `drawStoryGuest`)**:
   - Unlit cool-slate silhouettes (`#3e4a5e → #202735` body, `#5a6880 → #202735` head) catching only subtle directional rim bounce from the protagonist or warm prop. Never compete with the protagonist's luminance.

---

## 3. Color Palette, Bloom Matrix & Post-Processing Redlines
- **Backdrop (Locked)**: Nordic slate-charcoal darkness `#161c26 → #0c1017 → #05060a` (no muddy brown, no saturated neon cyberpunk).
- **Emotional Accent (`accentRGB`)**: At most **1** low-saturation emotional accent color per episode (e.g., warm campfire amber, ivory kintsugi gold, pale cyan orbit ring, crimson underwater glint), occupying **`<= 8%`** of frame area.
- **Offscreen Volumetric Bloom (`0.36x`)**:
  - Every light source painted into `bloomCtx` inside world space **MUST** apply the exact same camera matrix via `storyCamera(bloomCtx, cam, bloomSX, bloomSY)` so halos never drift during zoom/pan.
  - Composited via `compositeBloom` (`globalCompositeOperation = 'screen'`, `filter = 'blur(14px)'`).
- **Finishing Stack**: `drawVignette(ctx, W, H, 0.64)` + `drawFilmGrain(ctx, W, H, 0.13, Math.floor(t * fps))`.
- **Hard Bans**: No Unicode emoji glyphs, no cartoon smiley faces (`:-)`), no crude white speech bubbles, no hard-edged polygon light cones.

---

## 4. 12.0s 3-Beat Counter-Intuitive Causality Formula
Every 12-second short must pass the **"mute subtitles and understand cause-and-effect in 1 second"** gate:

| Beat | Window | Camera | Visual & Narrative Requirement |
| :--- | :--- | :--- | :--- |
| **Beat 1** | `0.0–3.6s` | Intimate Close-up (`1.9x–2.1x`) | Top mist subtitle `line1` (external misconception) + concrete interaction with shadow counterpart or physical prop. |
| **Beat 2** | `3.6–7.5s` | Tracking Medium (`1.25x–1.5x`) | Top mist subtitle `line2` (inner truth) + unmistakable physical turning point (`5.2–5.9s` peak contact event with synced foley). |
| **Beat 3** | `7.5–12.0s` | Wide Gallery (`1.0x`) | Pull back to calm `1.0x` negative space; protagonist settles tall via `settleStoryStance` + `drawPlantedHeels`; unquoted 3-tier fog-lit lockup (`name` giant serif + wide-spaced uppercase `spacedEn` + auto-fit single-line `punch`) + optional subtle bottom handle watermark (`H * 0.955`). |

---

## 5. Sound Master Recipe (Copyright-Free Offline Synthesis)
- **Bed**: `68 BPM` felt piano & warm low-passed cello drone cycling `Am9 → Fmaj7 → G6 → Em9` + `7.50s` finale emotional chord swell.
- **Contact Foley**: 2–3 subtle, frame-accurate physical accents per episode (e.g., high-five shimmer, snapping string pluck, wooden tap, kintsugi bell, low monolith thud, water drop ripple), synthesized offline at `48 kHz` stereo with gentle peak limiting (`<= -1.5 dBFS`).

---

## 6. Engine Freeze Boundary (`soul-figure-v1.lock.json`)
- The 5 core engine files (`rig.js`, `stage.js`, `typography.js`, `episode.js`, `index.js`) are **frozen at `v1.0.0`** and SHA-256 locked in `soul-figure-v1.lock.json`, verified automatically on every `npm run check`.
- **New Episodes**: Author exclusively via `createSoulEpisode({ ..., renderScene })` outside `video-style-kit`. Innovate **1 fresh physical metaphor prop + 1 bespoke interaction** per episode without modifying frozen engine files.
- Engine modifications require an explicit review and a versioned minor/patch release (never silently overwrite frozen hashes).
