# Video Style Kit — Visual Specification (`STYLE.md`)

A reusable design contract for code-driven Chinese knowledge & psychology shorts (HyperFrames / HTML + Canvas 2D / Playwright).

## 1. Layer Architecture (Never Mix!)
1. **Bottom Visual Layer (`<canvas>`)**: Mood sky, volumetric light, silhouettes, 2D IK puppets, props, particles, film grain. Camera shake and punch zoom apply **only** to this layer.
2. **Top Packaging Layer (`HTML + CSS`)**: Series/episode badge (top-left), account watermark (top-right), and subtitles. **Never shakes, never blurs.**

## 2. Color Palettes
- **Cold Foggy Night (Setup / Tension)**
  - Sky gradient: `#090f19` -> `#1a2e46`
  - Key glow: `#70b2f8`
  - Silhouette body: `#080b10`
  - Rim light: `#b0daff`
- **Warm Amber Climax (Insight / Resolution)**
  - Sky gradient: `#1c1008` -> `#583414`
  - Key glow: `#fabc5c`
  - Silhouette body: `#0e0906`
  - Rim light: `#ffe0a4`

## 3. Typography & Safe Zone
- **Safe Zone**: Keep all primary subjects and subtitles inside the center **80%** frame area.
- **Theater Subtitle Style (Serif)**: `Noto Serif CJK SC`, regular white `#f4f6f9`, keyword highlight `#f4c675` (scale pop `1.14` on beat).
- **Minimalist Desk / MG Subtitle Style (Sans)**: Bold system sans-serif, dynamic position (`left-mid` vs `center-top`), amber highlight `#f5a646`.

## 4. Pacing & Beat Sync Rules
- Establish a single source of truth in `templates/beat_timeline.json` (absolute seconds of the final video).
- **Never** time-stretch rendered segments in FFmpeg post-processing.
- Physical hits use **anticipation (4 frames) -> beat-frame impact -> easeOutBack settle (6 frames)**.
