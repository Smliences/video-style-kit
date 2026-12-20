/**
 * video-style-kit — core/canvas-dsl.js
 * Lightweight, zero-dependency 2D Canvas cinema drawing DSL & color/easing helpers.
 * Preserves 100% visual fidelity for 2D anime/gouache cinema scenes (fr.g, fr.rect, fr.path, fr.circle, fr.ellipse, fr.line, fr.arc, fr.text).
 */
import { mulberry32, clamp, lerp, seg, smooth } from './math.js';

export { mulberry32 as rng, clamp, lerp, seg };

export const ss = (t, a, b) => smooth(seg(t, a, b));

export const E = {
  in2: (x) => x * x,
  out2: (x) => 1 - (1 - x) * (1 - x),
  out3: (x) => 1 - Math.pow(1 - x, 3),
  io3: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
};

export function fade(t, a, b, fi = 0.3, fo = 0.4) {
  return Math.min(ss(t, a, a + fi), 1 - ss(t, b - fo, b));
}

function parseHex(hex) {
  let h = String(hex).replace('#', '').trim();
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgba(hex, a = 1) {
  const [r, g, b] = parseHex(hex);
  return `rgba(${r},${g},${b},${a})`;
}

export function mix(hexA, hexB, k) {
  const t = clamp(k, 0, 1);
  const [r1, g1, b1] = parseHex(hexA);
  const [r2, g2, b2] = parseHex(hexB);
  const r = Math.round(lerp(r1, r2, t));
  const g = Math.round(lerp(g1, g2, t));
  const b = Math.round(lerp(b1, b2, t));
  return `rgb(${r},${g},${b})`;
}

const FONT_MAP = {
  sans:  (sz) => `500 ${sz}px "PingFang SC", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif`,
  sansm: (sz) => `600 ${sz}px "PingFang SC", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif`,
  sansh: (sz) => `800 ${sz}px "PingFang SC", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif`,
  serif: (sz) => `700 ${sz}px "Songti SC", "Noto Serif CJK SC", "STSong", serif`,
  mono:  (sz) => `600 ${sz}px ui-monospace, "SF Mono", Menlo, monospace`,
};

function applyStyle(ctx, o, drawPath) {
  if (!o) return;
  ctx.save();
  if (o.a != null) ctx.globalAlpha *= o.a;
  if (o.glow) {
    ctx.shadowBlur = o.glow;
    ctx.shadowColor = o.glowColor ? rgba(o.glowColor, o.glowA != null ? o.glowA : 0.8) : (typeof o.fill === 'string' ? o.fill : '#ffffff');
  }
  drawPath();
  if (o.fill) {
    ctx.fillStyle = o.fill;
    ctx.fill();
  }
  const strokeCol = o.stroke || o.color;
  if (strokeCol) {
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = o.w != null ? o.w : 1.5;
    ctx.lineCap = o.cap || 'round';
    ctx.lineJoin = o.join || 'round';
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Wrap a standard 2D CanvasRenderingContext2D in the cinema frame DSL.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} width
 * @param {number} height
 */
export function createFrameDSL(ctx, width = 1920, height = 1080) {
  const fr = {
    x: ctx,
    W: width,
    H: height,

    g(o, fn) {
      ctx.save();
      if (o) {
        if (o.a != null) ctx.globalAlpha *= o.a;
        if (o.at) ctx.translate(o.at[0], o.at[1]);
        if (o.rot) ctx.rotate(o.rot);
        if (o.s != null) {
          if (Array.isArray(o.s)) ctx.scale(o.s[0], o.s[1]);
          else ctx.scale(o.s, o.s);
        }
      }
      fn();
      ctx.restore();
    },

    rect(x, y, w, h, o = {}) {
      applyStyle(ctx, o, () => {
        ctx.beginPath();
        if (o.r && ctx.roundRect) ctx.roundRect(x, y, w, h, o.r);
        else ctx.rect(x, y, w, h);
      });
    },

    circle(cx, cy, r, o = {}) {
      if (r <= 0) return;
      applyStyle(ctx, o, () => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
      });
    },

    ellipse(cx, cy, rx, ry, o = {}) {
      if (rx <= 0 || ry <= 0) return;
      applyStyle(ctx, o, () => {
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, o.rot || 0, 0, Math.PI * 2);
      });
    },

    line(x1, y1, x2, y2, o = {}) {
      applyStyle(ctx, o, () => {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
      });
    },

    arc(cx, cy, r, a0, a1, o = {}) {
      applyStyle(ctx, o, () => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, a0, a1);
      });
    },

    path(d, o = {}) {
      const p2d = new Path2D(d);
      ctx.save();
      if (o.a != null) ctx.globalAlpha *= o.a;
      if (o.glow) {
        ctx.shadowBlur = o.glow;
        ctx.shadowColor = o.glowColor ? rgba(o.glowColor, o.glowA != null ? o.glowA : 0.8) : '#ffffff';
      }
      if (o.fill) {
        ctx.fillStyle = o.fill;
        ctx.fill(p2d);
      }
      const strokeCol = o.stroke || o.color;
      if (strokeCol) {
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = o.w != null ? o.w : 1.5;
        ctx.lineCap = o.cap || 'round';
        ctx.lineJoin = o.join || 'round';
        ctx.stroke(p2d);
      }
      ctx.restore();
    },

    text(str, x, y, o = {}) {
      ctx.save();
      if (o.a != null) ctx.globalAlpha *= o.a;
      const fontFn = FONT_MAP[o.font || 'sans'] || FONT_MAP.sans;
      ctx.font = fontFn(o.size || 24);
      ctx.fillStyle = o.color || '#ffffff';
      const al = o.align || 'c';
      ctx.textAlign = al === 'l' || al === 'left' ? 'left' : al === 'r' || al === 'right' ? 'right' : 'center';
      ctx.textBaseline = o.baseline || 'middle';
      if (o.shadow) {
        ctx.shadowColor = `rgba(0,0,0,${typeof o.shadow === 'number' ? o.shadow : 0.7})`;
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 2;
      }
      if (o.track && o.track > 0) {
        const chars = Array.from(String(str));
        const widths = chars.map((ch) => ctx.measureText(ch).width);
        const total = widths.reduce((acc, w) => acc + w, 0) + o.track * Math.max(0, chars.length - 1);
        let curX = ctx.textAlign === 'center' ? x - total / 2 : ctx.textAlign === 'right' ? x - total : x;
        ctx.textAlign = 'left';
        for (let i = 0; i < chars.length; i++) {
          ctx.fillText(chars[i], curX, y);
          curX += widths[i] + o.track;
        }
      } else {
        ctx.fillText(String(str), x, y);
      }
      ctx.restore();
    },
  };
  return fr;
}

// True elliptically-scaled feathered radial glow (zero hard-edge ellipse clipping!)
export function drawSoftEllipseGlow(x, cx, cy, rx, ry, color, alpha, { midStop = 0.48, composite = 'lighter' } = {}) {
  if (rx <= 1 || ry <= 1 || alpha <= 0.002) return;
  x.save();
  if (composite) x.globalCompositeOperation = composite;
  x.translate(cx, cy);
  x.scale(1, ry / rx);
  const g = x.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, rgba(color, alpha));
  g.addColorStop(midStop, rgba(color, alpha * 0.42));
  g.addColorStop(0.82, rgba(color, alpha * 0.10));
  g.addColorStop(1, rgba(color, 0));
  x.fillStyle = g;
  x.beginPath();
  x.arc(0, 0, rx, 0, Math.PI * 2);
  x.fill();
  x.restore();
}

// Cinema-grade streetlamp with wet metallic edge & feathered wet-asphalt reflection (no hard ovals)
