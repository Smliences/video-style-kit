# video-style-kit (v3.10.1)

Multi-style Canvas 2D / Three.js / HTML code-to-video asset library. Shared primitives live in `core/`, and every visual style is cleanly isolated under `styles/<style-name>/`.

## Architecture
- `core/` — Cross-style shared utilities:
  - `math.js` (`mulberry32`, `clamp`, `lerp`, `wrap`, `smooth`, `seg`, `prog`, `clampByte`, `easeOutCubic`, `easeOutQuart`, `easeInOutCubic`, `easeOutQuint`, `easeOutBack`, `easeInOutSine`, `getCachedPattern`)
  - `camera.js` (`computeClosedFormOverscan`, `withCameraTransform`, `drawDirectionalSpeedLines` — whole-scene camera transform with closed-form border-safe overscan & deterministic whip-pan speed lines)
  - `canvas-dsl.js` (`createFrameDSL`, `rng`, `rgba`, `mix`, `E`, `ss`, `fade`, `drawSoftEllipseGlow`)
  - `stage-fx.js` (legacy global IIFE for classic `<script>` scenes: palette blend, grain, vignette)
  - `cinema-player.js` (`drawCinemaSubtitles`, `videoToWallTime`, `createBgmSyncController`, `playNoiseFoley`, `playPlink`)
  - `hud-overlay.css` (fixed top badge, watermark, auto-highlighted subtitles)
  - `beat_timeline.json` (beat & SFX timeline template)
- `styles/anime-rain-cinema/` — Makoto Shinkai-Style Rainy Night Anime Cinema Pack (v3.6):
  - `index.js` (unified barrel export for the full style pack)
  - `rain-night-city.js` (`createRainNightAssets`, `drawNightCity`, `drawStreetLamp` [lightweight lamp], `drawBusShelter`, `drawFgPedestrian`, `drawRainLayers`, `drawForegroundBokeh`, `applyRainCinemaFinish`)
  - `cinema-fx.js` (`DEFAULT_LENS_DROPS`, `drawCinemaStreetLamp` [hero lamp with dynamic wet-asphalt reflection column], `drawVolumetricLampCone`, `drawLivingCityWindows`, `drawNocturnalRainClouds`, `drawTactileStreetDetails`, `drawDriftingRainSheets`, `drawRoadsideRainSpray`, `drawOpticalBokehHighlights`, `drawResonanceDustMotes`, `drawGroundMist`, `drawLensRaindrops`, `applyCinemaPostGrade` [supports `coldAmount`, `warmAmount`, `backlitRain`], `drawRippledWetAsphalt`, `drawUmbrellaRainSplashes`, `drawShelterRoofSplashes`)
  - `street-world.js` (`drawMidgroundStreetLife`, `drawForegroundFraming`, `drawBreathMist`, `drawWetCrosswalkStripes`, `drawCrosswalkSignal`)
  - `rain-actors.js` (`drawUmbrellaWalker`, `drawSharedUmbrellaCouple`, `drawSeatedWaitingPerson`, `drawSingleLegAndShoe`, `drawBipedalCloseUp`, `drawSingleBlurredPedestrian`, `drawBlurredPassersby`, `drawBlurredPassingLegs`)
- `styles/science-macro/` — Anatomical Macro & Physics Visualizers:
  - `index.js` (unified barrel export)
  - `feather-wing.js` (`drawAnatomicalFeather`, `drawAnatomicalGoldenWing`, `drawWingToPaperMorph`)
  - `huygens-pendulum.js` (`drawHuygensPendulums`, `drawHeadFrequencyOrb`, `drawOrbHarmonyArc` — 1665 Huygens coupled dual-pendulum beam & resonance visualizers)
- `styles/night-desk-3d/` — Cinema-Grade Three.js Warm-Night Study Desk (v3.6):
  - `index.js` (unified barrel export)
  - `desk-scene.js` (`createProceduralWoodTexture`, `createProceduralPaperTexture`, `createSoftDotTexture`, `createStarrySkyTexture`, `createMoonTexture`, `createNightDeskScene` [returns `dispose()` for WebGL cleanup])
  - `origami-paper.js` (`createOrigamiRig`)
- `styles/night-desk/` — 3/4 High-Angle 2D Night Desk Illustration Style:
  - `index.js` (unified barrel export for `env.js` + `props/`)
  - `env.js` (`DESK_THEMES`, `createDeskTextures`, `drawFeatheredShadow`, `drawTableReflection`, `drawRoomWall`, `drawWalnutDesk`, `drawTyndallCone`, `drawPerimeterVignette`, `drawFilmGrain`)
  - `props/` (`drawBookStack`, `drawSilhouetteHand`, `getLampLightAnchor`, `drawDeskLamp`, `drawCeramicMug`, `drawOrigamiPaper`, `drawHexPencil`, `drawTerracottaPlant`)
  - `scenes/` (`opening.html`, `opening.cdn.html`, `standalone.html`)
- `styles/silhouette-puppet/` — Cold-Fog Silhouette Puppet, 2D IK & Rim-Lit Actors:
  - `index.js` (ESM barrel export for `rimlit-actor.js` + `law-card.js`)
  - `rimlit-actor.js` (`drawOverheadHand`, `drawPaperPlane2D`, `drawRimLitCharacter`, `drawAnimatedFoldToPlane2D`)
  - `law-card.js` (`DEFAULT_ROULETTE_STAMPS`, `drawCard3D`, `drawHeroPlaque`, `drawLawCardSequence` — black-gold 3D roulette draw & luxury Hero Plaque)
  - `STYLE.md`, `puppet.js` (legacy global IIFE for classic `<script>` scenes), `scenes/` (`puppet_studio.html`, `paper_wings_v1.html` — legacy demos)

- [**Gewu Puppet**](styles/gewu-puppet/README.md) — standalone SVG people, horses and riders; the renderer needs no React, build step or external assets.
  - `styles/gewu-puppet/ASSETS.md` — rules for small, generic, CDN-safe public assets.
  - `index.js` (`createHumanoidRig`, `createHorseRig`, `createMountedRig`, `getSkeletonAnchorMap`, `HUMANOID_SKELETON`, `SKELETON_POSES`, `HORSE_GAITS`)
  - [Interactive demo](styles/gewu-puppet/demo.html) — serve over HTTP; toggle mirroring, bones, wardrobe and gaits.

- [**Soul Figure**](styles/soul-figure/README.md) — volumetric frosted-soul 2-bone IK cinema engine (`Canvas 2D`, zero build, frozen v1.0.0 via `STYLE.md` + `soul-figure-v1.lock.json`, works in plain HTML, Chrome CDP, and a 40-line Remotion `<canvas>` wrapper):
  - `styles/soul-figure/STYLE.md` & `styles/soul-figure/soul-figure-v1.lock.json` — formal visual contract and SHA-256 engine freeze lock.
  - `index.js` (`createSoulEpisode`, `renderSoulFrame`, `solveTwoBoneIK`, `computeRigGeometry`, `drawSoulCharacter`, `drawShadowCharacter`, `drawStoryGuest`, `storySteps`, `settleStoryStance`, `drawPlantedHeels`, `getBloomBuffer`, `compositeBloom`, `storyCamera`, `storyGlow`, `drawAtmosphereBase`, `drawGroundContact`, `drawLedge`, `drawDriftingDust`, `drawMirrorWaterSurface`, `drawWaterlineShimmer`, `withWaterMirror`, `drawWaterRipples`, `drawConstellation`, `drawFogTypography`, `SOUL_FONTS`, `DEFAULT_TYPOGRAPHY_TIMINGS`, `DEFAULT_DUST`, `DEFAULT_FIREFLIES`)
  - [Interactive demo](styles/soul-figure/demo.html) — serve over HTTP; toggle `3:4`, `9:16`, and `16:9` aspects.

- [**Zodiac Particles**](styles/zodiac-particles/README.md) — twelve procedural crowns, seeded WebGL2 portraits and independent Canvas 2D effects. The host supplies Three.js.
  - `index.js` (`ZODIAC_THEMES`, `getZodiacTheme`, `ZODIAC_IDS`, `createStarRandom`, `createZodiacSampler`, `ZODIAC_FORMS`, `ZODIAC_CONSTELLATION_MAPS`, `ZODIAC_POINT_FRAGMENT_SHADER`, `createZodiacParticleEngine`, `brakingProgress`, `drawParticleHeart`, `drawBrakingRuler`, `drawParticleProfiles`, `drawAnamorphicEye`)

## Repository Verification

- [Changelog](CHANGELOG.md) — release history and unreleased changes.

```bash
npm run check
```

## Quick jsDelivr CDN Import (`anime-rain-cinema` + `huygens-pendulum`)
```html
<script type="module">
  import { createFrameDSL } from 'https://cdn.jsdelivr.net/gh/Smliences/video-style-kit@main/core/canvas-dsl.js';
  import {
    createRainNightAssets, drawNightCity, drawMidgroundStreetLife,
    drawUmbrellaWalker, drawSharedUmbrellaCouple, drawCrosswalkSignal,
    drawRippledWetAsphalt, applyCinemaPostGrade
  } from 'https://cdn.jsdelivr.net/gh/Smliences/video-style-kit@main/styles/anime-rain-cinema/index.js';
  import { drawHuygensPendulums } from 'https://cdn.jsdelivr.net/gh/Smliences/video-style-kit@main/styles/science-macro/huygens-pendulum.js';
</script>
```
