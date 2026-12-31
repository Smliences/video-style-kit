// Smliences/video-style-kit v3.9.0 — Diegetic 3-Tier Fog-Lit Cinema Typography
import { prog, easeOutCubic, easeOutQuart } from '../../core/math.js';
import { easeInCubic } from './rig.js';

export const SOUL_FONTS = {
  serif: '"Songti SC", "STSong", "Noto Serif CJK SC", "Source Han Serif CN", Georgia, serif',
  sans: '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif',
  mono: '"SF Mono", "Menlo", "JetBrains Mono", monospace',
};

export const DEFAULT_TYPOGRAPHY_TIMINGS = {
  beat1: [0.45, 1.35, 3.25, 3.95],
  beat2: [3.85, 4.75, 6.85, 7.55],
  titleIn: [7.45, 8.65],
  punchIn: [7.85, 8.95],
};

/**
 * Renders 2 understated upper narrative lines + 3-tier fog-lit finale title lockup.
 * Timing windows and optional bottom watermark are fully parameterized (zero episode hardcoding).
 */
export function drawFogTypography(ctx, bloomCtx, bloomSX, bloomSY, W, H, t, spec, options) {
  const opts = options || {};
  const timings = opts.timings || spec.typographyTimings || DEFAULT_TYPOGRAPHY_TIMINGS;
  const fonts = opts.fonts || SOUL_FONTS;
  const isLand = opts.isLand !== undefined ? opts.isLand : W > H;
  const minDim = Math.min(W, H);

  const [b1In0, b1In1, b1Out0, b1Out1] = timings.beat1 || DEFAULT_TYPOGRAPHY_TIMINGS.beat1;
  const [b2In0, b2In1, b2Out0, b2Out1] = timings.beat2 || DEFAULT_TYPOGRAPHY_TIMINGS.beat2;
  const [tIn0, tIn1] = timings.titleIn || DEFAULT_TYPOGRAPHY_TIMINGS.titleIn;
  const [pIn0, pIn1] = timings.punchIn || DEFAULT_TYPOGRAPHY_TIMINGS.punchIn;

  const p1 = easeOutCubic(prog(t, b1In0, b1In1)) * (1 - easeInCubic(prog(t, b1Out0, b1Out1)));
  const p2 = easeOutCubic(prog(t, b2In0, b2In1)) * (1 - easeInCubic(prog(t, b2Out0, b2Out1)));
  const p3 = easeOutQuart(prog(t, tIn0, tIn1));

  const subY = isLand ? H * 0.20 : H * 0.19;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const subFont = Math.round(minDim * (isLand ? 0.032 : 0.039));

  if (spec.line1 && p1 > 0.01) {
    ctx.globalAlpha = p1 * 0.90;
    ctx.font = `500 ${subFont}px ${fonts.serif}`;
    ctx.fillStyle = '#dde7f3';
    ctx.fillText(spec.line1, W * 0.5, subY + (1 - p1) * 12);
  }
  if (spec.line2 && p2 > 0.01) {
    ctx.globalAlpha = p2 * 0.92;
    ctx.font = `500 ${subFont}px ${fonts.serif}`;
    ctx.fillStyle = '#e6effa';
    ctx.fillText(spec.line2, W * 0.5, subY + (1 - p2) * 12);
  }

  if (p3 > 0.01) {
    const titleY = isLand ? H * 0.23 : H * 0.215;
    const titleFont = Math.round(minDim * (isLand ? 0.118 : 0.132));
    const enFont = Math.round(minDim * (isLand ? 0.020 : 0.022));
    let punchFont = Math.round(minDim * (isLand ? 0.038 : 0.044));

    if (spec.name && bloomCtx) {
      bloomCtx.save();
      bloomCtx.scale(bloomSX, bloomSY);
      bloomCtx.globalAlpha = p3 * 0.55;
      bloomCtx.textAlign = 'center';
      bloomCtx.textBaseline = 'middle';
      bloomCtx.font = `600 ${titleFont}px ${fonts.serif}`;
      bloomCtx.fillStyle = '#dce8f6';
      bloomCtx.fillText(spec.name, W * 0.5, titleY);
      bloomCtx.restore();
    }

    if (spec.name) {
      ctx.globalAlpha = p3 * 0.92;
      const tg = ctx.createLinearGradient(0, titleY - titleFont * 0.55, 0, titleY + titleFont * 0.65);
      tg.addColorStop(0, '#f4f8fd');
      tg.addColorStop(0.65, '#cfdbe8');
      tg.addColorStop(1, 'rgba(182, 198, 218, 0.55)');
      ctx.font = `600 ${titleFont}px ${fonts.serif}`;
      ctx.fillStyle = tg;
      ctx.fillText(spec.name, W * 0.5, titleY + (1 - p3) * 10);
    }

    const enY = titleY + titleFont * 0.76;
    if (spec.spacedEn) {
      ctx.globalAlpha = p3 * 0.56;
      ctx.font = `400 ${enFont}px ${fonts.sans}`;
      ctx.fillStyle = '#c4d4e8';
      ctx.fillText(spec.spacedEn, W * 0.5, enY);
    }

    if (spec.punch) {
      const pText = spec.punch;
      ctx.font = `500 ${punchFont}px ${fonts.serif}`;
      const maxW = W * 0.84;
      const mw = ctx.measureText(pText).width;
      if (mw > maxW && mw > 0) {
        punchFont = Math.floor(punchFont * (maxW / mw));
        ctx.font = `500 ${punchFont}px ${fonts.serif}`;
      }
      ctx.globalAlpha = easeOutCubic(prog(t, pIn0, pIn1)) * 0.92;
      ctx.fillStyle = '#e8f0fa';
      ctx.fillText(pText, W * 0.5, enY + punchFont * 1.48);
    }

    const veilGrad = ctx.createLinearGradient(0, titleY, 0, titleY + titleFont * 1.3);
    veilGrad.addColorStop(0, 'rgba(12, 16, 23, 0)');
    veilGrad.addColorStop(1, 'rgba(12, 16, 23, 0.24)');
    ctx.globalAlpha = p3;
    ctx.fillStyle = veilGrad;
    ctx.fillRect(W * 0.1, titleY, W * 0.8, titleFont * 1.3);
  }

  const watermark = spec.watermark !== undefined ? spec.watermark : (opts.watermark || '');
  if (watermark) {
    ctx.globalAlpha = 0.36;
    ctx.font = `400 ${Math.round(minDim * 0.017)}px ${fonts.sans}`;
    ctx.fillStyle = '#9aa8bc';
    ctx.fillText(watermark, W * 0.5, H * 0.955);
  }
  ctx.restore();
}
