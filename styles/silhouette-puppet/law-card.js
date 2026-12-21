// Smliences/video-style-kit — styles/silhouette-puppet/law-card.js
// Black-gold 3D roulette card draw sequence, single card renderer, and luxury Hero Plaque.
// Pure ESM, zero implicit globals, zero episode hardcoding, deterministic (zero Math.random).

import { clamp, lerp, easeOutCubic, easeInOutCubic, easeOutBack } from '../../core/math.js';

const FONT_SERIF = '"Songti SC", "STSong", "Noto Serif CJK SC", "Georgia", serif';

/** @type {Array<{lt: number, idx: number}>} Default 10-step fast->slow roulette schedule */
export const DEFAULT_ROULETTE_STAMPS = [
  { lt: 0.390, idx: 1 },
  { lt: 0.465, idx: 2 },
  { lt: 0.550, idx: 3 },
  { lt: 0.645, idx: 4 },
  { lt: 0.755, idx: 0 },
  { lt: 0.880, idx: 2 },
  { lt: 1.025, idx: 4 },
  { lt: 1.200, idx: 1 },
  { lt: 1.415, idx: 3 },
  { lt: 1.675, idx: 2 },
];

function roundRectPath(g, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + rad, y);
  g.arcTo(x + w, y, x + w, y + h, rad);
  g.arcTo(x + w, y + h, x, y + h, rad);
  g.arcTo(x, y + h, x, y, rad);
  g.arcTo(x, y, x + w, y, rad);
  g.closePath();
}

function drawCornerFiligree(g, w, h, color, pad = 16, size = 16) {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 1.4;
  const hw = w * 0.5 - pad;
  const hh = h * 0.5 - pad;
  const corners = [
    [-hw, -hh, 1, 1],
    [hw, -hh, -1, 1],
    [hw, hh, -1, -1],
    [-hw, hh, 1, -1],
  ];
  for (const [cx, cy, sx, sy] of corners) {
    g.beginPath();
    g.moveTo(cx, cy + sy * size);
    g.lineTo(cx, cy);
    g.lineTo(cx + sx * size, cy);
    g.stroke();
  }
  g.restore();
}

function drawSpade(g, x, y, scale, color) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(0, -18);
  g.bezierCurveTo(14, -3, 16, 10, 5, 12);
  g.lineTo(7, 20);
  g.lineTo(-7, 20);
  g.lineTo(-5, 12);
  g.bezierCurveTo(-16, 10, -14, -3, 0, -18);
  g.closePath();
  g.fill();
  g.restore();
}

function drawSoftSpotlight(g, x, H, intensity = 1) {
  g.save();
  g.globalCompositeOperation = 'screen';
  const grad = g.createLinearGradient(x, 0, x, H);
  grad.addColorStop(0, `rgba(255,214,122,${(0.18 * intensity).toFixed(3)})`);
  grad.addColorStop(0.52, `rgba(255,204,104,${(0.09 * intensity).toFixed(3)})`);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(x - 190, 0, 380, H);
  g.restore();
}

function drawAnamorphicFlare(g, x, y, width, color, alpha = 0.5) {
  if (alpha <= 0.01) return;
  g.save();
  g.globalCompositeOperation = 'screen';
  g.globalAlpha = alpha;
  const grad = g.createLinearGradient(x - width * 0.5, y, x + width * 0.5, y);
  grad.addColorStop(0, 'rgba(255,228,140,0)');
  grad.addColorStop(0.5, color);
  grad.addColorStop(1, 'rgba(255,228,140,0)');
  g.fillStyle = grad;
  g.fillRect(x - width * 0.5, y - 2, width, 4);
  g.restore();
}

/**
 * Draw a single black-gold 3D flipping card (back or face).
 *
 * @param {CanvasRenderingContext2D} g
 * @param {number} cx - Center X
 * @param {number} cy - Center Y
 * @param {number} w - Card width
 * @param {number} h - Card height
 * @param {number} rot - Rotation in radians
 * @param {number} scaleX - Horizontal flip scale (-1..1)
 * @param {boolean} showFace - True to render card face, false for back
 * @param {{cn1: string, cn2: string, en: string}} card
 * @param {number} [glow=0] - Active/locked glow intensity
 * @param {number} [alpha=1] - Opacity
 * @param {number} [sheenPhase=-1] - Diagonal metallic sweep phase [0..1.2], -1 to disable
 */
export function drawCard3D(g, cx, cy, w, h, rot, scaleX, showFace, card, glow = 0, alpha = 1, sheenPhase = -1) {
  if (Math.abs(scaleX) < 0.02 || alpha < 0.01) return;
  g.save();
  g.globalAlpha = alpha;
  g.translate(cx, cy);
  g.rotate(rot);
  g.scale(scaleX, 1);

  if (!showFace) {
    g.shadowColor = `rgba(235,190,95,${(0.28 + glow * 0.45).toFixed(2)})`;
    g.shadowBlur = 24 + glow * 22;
    const bg = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
    bg.addColorStop(0, '#1e170f');
    bg.addColorStop(1, '#0d0906');
    g.fillStyle = bg;
    roundRectPath(g, -w / 2, -h / 2, w, h, 16); g.fill();
    g.shadowBlur = 0;

    g.strokeStyle = glow > 0.2 ? '#fae08c' : '#cfa85a';
    g.lineWidth = 2.6;
    roundRectPath(g, -w / 2, -h / 2, w, h, 16); g.stroke();
    g.strokeStyle = 'rgba(235,198,118,0.42)';
    g.lineWidth = 1.2;
    roundRectPath(g, -w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 10); g.stroke();
    drawCornerFiligree(g, w, h, 'rgba(238,202,124,0.68)', 16, 16);

    g.strokeStyle = 'rgba(240,206,126,0.45)';
    g.lineWidth = 1.4;
    g.beginPath(); g.arc(0, 0, w * 0.34, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#e8c574';
    g.beginPath(); g.arc(0, 0, w * 0.27, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#14100b';
    g.beginPath();
    g.moveTo(-w * 0.17, -w * 0.20); g.lineTo(w * 0.17, -w * 0.20);
    g.bezierCurveTo(w * 0.04, -w * 0.05, w * 0.04, w * 0.09, w * 0.13, w * 0.20);
    g.lineTo(-w * 0.13, w * 0.20);
    g.bezierCurveTo(-w * 0.04, w * 0.09, -w * 0.04, -w * 0.05, -w * 0.17, -w * 0.20);
    g.closePath(); g.fill();
  } else {
    g.shadowColor = glow > 0 ? `rgba(255,218,120,${(0.40 + glow * 0.58).toFixed(2)})` : 'rgba(200,160,75,0.22)';
    g.shadowBlur = glow > 0 ? 52 : 16;
    const cg = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
    cg.addColorStop(0, glow > 0.3 ? '#433119' : '#1e1812');
    cg.addColorStop(0.55, glow > 0.3 ? '#241a0d' : '#14100b');
    cg.addColorStop(1, '#0b0806');
    g.fillStyle = cg;
    roundRectPath(g, -w / 2, -h / 2, w, h, 16); g.fill();
    g.shadowBlur = 0;

    if (sheenPhase >= 0 && sheenPhase <= 1.2) {
      g.save();
      roundRectPath(g, -w / 2, -h / 2, w, h, 16);
      g.clip();
      const sx = lerp(-w * 1.1, w * 1.1, sheenPhase);
      const sg = g.createLinearGradient(sx - 70, -h * 0.5, sx + 70, h * 0.5);
      sg.addColorStop(0, 'rgba(255,244,200,0)');
      sg.addColorStop(0.5, `rgba(255,244,200,${glow > 0.3 ? 0.28 : 0.14})`);
      sg.addColorStop(1, 'rgba(255,244,200,0)');
      g.fillStyle = sg;
      g.fillRect(-w / 2, -h / 2, w, h);
      g.restore();
    }

    g.strokeStyle = glow > 0.3 ? '#fff2b2' : '#c09c52';
    g.lineWidth = glow > 0.3 ? 4.0 : 2.2;
    roundRectPath(g, -w / 2, -h / 2, w, h, 16); g.stroke();
    g.strokeStyle = `rgba(250,224,145,${(0.32 + glow * 0.45).toFixed(2)})`;
    g.lineWidth = 1.3;
    roundRectPath(g, -w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 10); g.stroke();
    drawCornerFiligree(g, w, h, glow > 0.3 ? 'rgba(255,238,168,0.85)' : 'rgba(210,176,104,0.45)', 16, 15);

    drawSpade(g, 0, -h * 0.33, 0.68, glow > 0.3 ? '#fff8d4' : '#deb868');

    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = glow > 0.3 ? '#fffdf0' : '#ebd49d';
    g.font = `700 ${Math.round(w * 0.19)}px ${FONT_SERIF}`;
    g.fillText(card.cn1, 0, -h * 0.04);
    g.fillText(card.cn2, 0, h * 0.11);

    g.strokeStyle = `rgba(240,210,140,${(0.42 + glow * 0.42).toFixed(2)})`;
    g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(-w * 0.30, h * 0.24); g.lineTo(w * 0.30, h * 0.24); g.stroke();

    g.fillStyle = `rgba(240,215,155,${(0.72 + glow * 0.25).toFixed(2)})`;
    g.font = `italic 400 ${Math.round(w * 0.072)}px ${FONT_SERIF}`;
    g.fillText(card.en, 0, h * 0.34);
  }
  g.restore();
}

/**
 * Draw the centered luxury obsidian-and-gold Hero Plaque (used after card unfold and finale).
 *
 * @param {CanvasRenderingContext2D} g
 * @param {number} W - Canvas width in px
 * @param {number} H - Canvas height in px
 * @param {{cn1: string, cn2: string, en: string, subtitle?: string}} card
 * @param {number} [scaleX=1] - Horizontal unfold scale
 * @param {number} [glow=1] - Glow intensity multiplier
 * @param {number} [lt=0] - Local time for metallic sheen sweep
 */
export function drawHeroPlaque(g, W, H, card, scaleX = 1, glow = 1, lt = 0) {
  if (Math.abs(scaleX) < 0.02) return;
  const s = Math.min(W / 1920, H / 1080);
  const pw = 960 * s;
  const ph = 420 * s;

  g.save();
  g.translate(W * 0.5, H * 0.49);
  g.scale(scaleX, 1);

  const halo = g.createRadialGradient(0, 0, 50 * s, 0, 0, 620 * s);
  halo.addColorStop(0, `rgba(255,222,135,${(0.36 * glow).toFixed(3)})`);
  halo.addColorStop(0.5, `rgba(205,148,54,${(0.11 * glow).toFixed(3)})`);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = halo;
  g.fillRect(-660 * s, -400 * s, 1320 * s, 800 * s);

  g.shadowColor = 'rgba(255,204,96,0.48)';
  g.shadowBlur = 54 * s;
  const bg = g.createLinearGradient(-pw / 2, -ph / 2, pw / 2, ph / 2);
  bg.addColorStop(0, '#18120a');
  bg.addColorStop(0.5, '#0b0906');
  bg.addColorStop(1, '#140f08');
  g.fillStyle = bg;
  roundRectPath(g, -pw / 2, -ph / 2, pw, ph, 18 * s); g.fill();
  g.shadowBlur = 0;

  g.save();
  roundRectPath(g, -pw / 2, -ph / 2, pw, ph, 18 * s);
  g.clip();
  g.save();
  g.scale(1.6, 0.72);
  const tg = g.createRadialGradient(0, -10 * s, 12 * s, 0, -10 * s, 260 * s);
  tg.addColorStop(0, `rgba(255,222,138,${(0.20 * glow).toFixed(3)})`);
  tg.addColorStop(0.6, `rgba(218,162,68,${(0.06 * glow).toFixed(3)})`);
  tg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = tg;
  g.fillRect(-340 * s, -320 * s, 680 * s, 640 * s);
  g.restore();

  const sheen = (lt * 0.42) % 1.4 - 0.2;
  const sx = lerp(-pw * 0.9, pw * 0.9, sheen);
  const sg = g.createLinearGradient(sx - 120 * s, -ph * 0.5, sx + 120 * s, ph * 0.5);
  sg.addColorStop(0, 'rgba(255,245,205,0)');
  sg.addColorStop(0.5, `rgba(255,245,205,${(0.11 * glow).toFixed(3)})`);
  sg.addColorStop(1, 'rgba(255,245,205,0)');
  g.fillStyle = sg;
  g.fillRect(-pw / 2, -ph / 2, pw, ph);
  g.restore();

  g.strokeStyle = '#ffebb0';
  g.lineWidth = 3.2 * s;
  roundRectPath(g, -pw / 2, -ph / 2, pw, ph, 18 * s); g.stroke();
  g.strokeStyle = 'rgba(246,210,126,0.44)';
  g.lineWidth = 1.2 * s;
  roundRectPath(g, -pw / 2 + 12 * s, -ph / 2 + 12 * s, pw - 24 * s, ph - 24 * s, 12 * s); g.stroke();
  drawCornerFiligree(g, pw, ph, 'rgba(255,232,162,0.78)', 18 * s, 18 * s);

  drawSpade(g, 0, -138 * s, s * 0.95, '#fff3ca');

  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const titleGrad = g.createLinearGradient(0, -68 * s, 0, 38 * s);
  titleGrad.addColorStop(0, '#fffdf4');
  titleGrad.addColorStop(0.52, '#ffe8aa');
  titleGrad.addColorStop(1, '#dfa848');
  g.shadowColor = 'rgba(255,208,104,0.45)';
  g.shadowBlur = 24 * s;
  g.fillStyle = titleGrad;
  g.font = `700 ${Math.round(118 * s)}px ${FONT_SERIF}`;
  g.fillText(`${card.cn1}${card.cn2}`, 0, -16 * s);
  g.shadowBlur = 0;

  g.strokeStyle = 'rgba(246,214,134,0.42)';
  g.lineWidth = 1.2 * s;
  g.beginPath(); g.moveTo(-220 * s, 62 * s); g.lineTo(220 * s, 62 * s); g.stroke();

  const subtitle = card.subtitle || card.en || '';
  if (subtitle) {
    g.fillStyle = 'rgba(242,218,162,0.90)';
    g.font = `500 ${Math.round(30 * s)}px ${FONT_SERIF}`;
    g.fillText(subtitle, 0, 108 * s);
  }

  g.restore();

  drawAnamorphicFlare(g, W * 0.5, H * 0.49 - ph * 0.5, 900 * s, 'rgba(255,228,140,0.42)', 0.52 * glow);
  drawAnamorphicFlare(g, W * 0.5, H * 0.49 + ph * 0.5, 820 * s, 'rgba(255,228,140,0.30)', 0.38 * glow);
}

/**
 * Render the 5-card black-gold roulette draw sequence (spread -> flip -> fast-to-slow jump -> lock -> unfold to Hero Plaque).
 *
 * @param {CanvasRenderingContext2D} g
 * @param {number} W - Canvas width in px
 * @param {number} H - Canvas height in px
 * @param {number} lt - Local shot time in seconds
 * @param {object} opts
 * @param {Array<{cn1: string, cn2: string, en: string, subtitle?: string}>} opts.cards - 5 card definitions
 * @param {number} [opts.heroIndex=0] - Index of the winning hero card
 * @param {Array<{lt: number, idx: number}>} [opts.rouletteStamps=DEFAULT_ROULETTE_STAMPS] - Beat-locked jump schedule
 * @param {number} [opts.lockLt=1.970] - Local time when hero card locks
 * @param {number} [opts.flyStartLt=2.39] - Local time when hero glides to center and others exit
 * @param {number} [opts.unfoldLt=2.784] - Local time when hero flips open into Hero Plaque
 * @param {(g: CanvasRenderingContext2D, W: number, H: number, lt: number) => void} [opts.renderParticles]
 * @param {(g: CanvasRenderingContext2D, W: number, H: number, lt: number) => void} [opts.renderHeader]
 */
export function drawLawCardSequence(g, W, H, lt, opts = {}) {
  const {
    cards = [],
    heroIndex = 0,
    rouletteStamps = DEFAULT_ROULETTE_STAMPS,
    lockLt = 1.970,
    flyStartLt = 2.39,
    unfoldLt = 2.784,
    renderParticles,
    renderHeader,
  } = opts;
  if (!cards.length) return;

  const s = Math.min(W / 1920, H / 1080);

  // Obsidian-amber luxury radial backdrop
  const bg = g.createRadialGradient(W * 0.5, H * 0.45, 40 * s, W * 0.5, H * 0.5, Math.hypot(W, H) * 0.55);
  bg.addColorStop(0, '#22170a');
  bg.addColorStop(0.52, '#0d0a07');
  bg.addColorStop(1, '#040405');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  if (renderParticles) renderParticles(g, W, H, lt);
  if (renderHeader) renderHeader(g, W, H, lt);

  const count = cards.length;
  const baseW = 248 * s;
  const baseH = 384 * s;
  const fanSpan = Math.min(W * 0.68, 1220 * s);
  const rowY = H * 0.489;
  const cardXs = cards.map((_, i) => W * 0.5 + (count > 1 ? (i - (count - 1) * 0.5) * (fanSpan / (count - 1)) : 0));

  const firstStampLt = rouletteStamps.length ? rouletteStamps[0].lt : lockLt;
  let activeIdx = -1;
  let beatAge = 1.0;
  if (lt >= firstStampLt && lt < lockLt) {
    for (let b = rouletteStamps.length - 1; b >= 0; b--) {
      if (lt >= rouletteStamps[b].lt) {
        activeIdx = rouletteStamps[b].idx;
        beatAge = lt - rouletteStamps[b].lt;
        break;
      }
    }
  } else if (lt >= lockLt) {
    activeIdx = heroIndex;
    beatAge = lt - lockLt;
  }

  if (activeIdx >= 0 && lt < unfoldLt + 0.2) {
    const flyP = lt >= flyStartLt ? easeInOutCubic(clamp((lt - flyStartLt) / Math.max(0.01, unfoldLt - flyStartLt), 0, 1)) : 0;
    const spotX = lt < flyStartLt ? cardXs[activeIdx] : lerp(cardXs[activeIdx], W * 0.5, flyP);
    const snapBoost = (lt >= lockLt && lt < flyStartLt)
      ? (1.02 + 0.30 * Math.exp(-beatAge * 12))
      : (0.82 + 0.25 * Math.exp(-beatAge * 14));
    drawSoftSpotlight(g, spotX, H, clamp(snapBoost, 0, 1.2));
  }

  if (lt < unfoldLt) {
    const order = cards.map((_, i) => i).sort((a, b) => (a === activeIdx ? 1 : b === activeIdx ? -1 : 0));
    const flyDur = Math.max(0.01, unfoldLt - flyStartLt);
    for (const i of order) {
      const fanP = easeOutCubic(clamp(lt / 0.24, 0, 1));
      let cx = lerp(W * 0.5, cardXs[i], fanP);
      let cy = rowY;
      let rot = lerp((i - (count - 1) * 0.5) * 0.05, 0, fanP);

      const isActive = i === activeIdx;
      const isLockedHero = i === heroIndex && lt >= lockLt;
      const popSpring = isActive ? easeOutBack(clamp(beatAge / 0.045, 0, 1)) : 0;
      const sc = isLockedHero ? (1.0 + 0.14 * popSpring) : (isActive ? (1.0 + 0.085 * popSpring) : 0.96);
      let w = baseW * sc;
      let h = baseH * sc;
      let alpha = isActive ? 1.0 : (lt >= lockLt ? 0.25 : lerp(1.0, 0.44, clamp((lt - 1.02) / 0.14, 0, 1)));

      const flipP = clamp((lt - (0.16 + i * 0.032)) / 0.11, 0, 1);
      const showFace = flipP > 0.5;
      let scaleX = flipP <= 0 || flipP >= 1 ? 1 : Math.abs(Math.cos(flipP * Math.PI));

      const glow = isLockedHero
        ? (1.12 + 0.35 * Math.exp(-beatAge * 10))
        : (isActive ? (0.88 + 0.24 * Math.exp(-beatAge * 12)) : 0);
      if (isActive && lt >= firstStampLt && lt < lockLt) {
        cy -= 18 * s * easeOutCubic(clamp(beatAge / 0.07, 0, 1));
      }
      if (isLockedHero && lt < flyStartLt) {
        cy -= 28 * s * easeOutBack(clamp(beatAge / 0.09, 0, 1));
      }

      if (lt >= flyStartLt) {
        const sp = easeInOutCubic(clamp((lt - flyStartLt) / flyDur, 0, 1));
        if (i !== heroIndex) {
          cx += (i - heroIndex) * 440 * s * sp;
          cy += 160 * s * sp;
          rot += (i < heroIndex ? -0.45 : 0.45) * sp;
          alpha *= (1 - sp);
        } else {
          cx = lerp(cardXs[i], W * 0.5, sp);
          cy = lerp(rowY - 28 * s, H * 0.49, sp);
          rot = 0;
          w = lerp(baseW * 1.14, 340 * s, sp);
          h = lerp(baseH * 1.14, 518 * s, sp);
        }
      }

      const spinStart = unfoldLt - 0.18;
      if (i === heroIndex && lt >= spinStart) {
        const spinP = clamp((lt - spinStart) / 0.18, 0, 1);
        scaleX = Math.max(0.02, Math.cos(spinP * Math.PI * 0.5));
      }

      const sheenPhase = isActive ? ((lt * 1.55) % 1.15) : -1;
      drawCard3D(g, cx, cy, w, h, rot, scaleX, showFace, cards[i], glow, alpha, sheenPhase);
    }
  } else {
    const unfoldAge = lt - unfoldLt;
    const scaleX = clamp(easeOutBack(clamp(unfoldAge / 0.36, 0, 1)), 0.08, 1.02);
    const glow = 1.0 + 0.25 * Math.exp(-unfoldAge * 5);
    drawHeroPlaque(g, W, H, cards[heroIndex], scaleX, glow, unfoldAge);
  }
}
