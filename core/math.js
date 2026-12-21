// Smliences/video-style-kit v3.6 — Core Math, Easing, Deterministic RNG & CanvasPattern Cache

export function mulberry32(seed) {
  let a = seed;
  return function () {
    let t = (a += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, p) => a + (b - a) * p;
export const wrap = (v, m) => (m > 0 ? ((v % m) + m) % m : 0);
export const smooth = (x) => { const c = clamp(x, 0, 1); return c * c * (3 - 2 * c); };
export const seg = (t, a, b) => (a === b ? (t >= b ? 1 : 0) : smooth((t - a) / (b - a)));
export const prog = (t, a, b) => (a === b ? (t >= b ? 1 : 0) : clamp((t - a) / (b - a), 0, 1));
export const clampByte = (v) => Math.max(0, Math.min(255, Math.round(v)));

export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
export const easeOutQuart = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 4);
export const easeInOutCubic = (t) => {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};
export const easeOutQuint = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 5);
export const easeOutBack = (t) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const x = clamp(t, 0, 1);
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
export const easeInOutSine = (t) => -(Math.cos(Math.PI * clamp(t, 0, 1)) - 1) / 2;

const _patternCache = new WeakMap();
export function getCachedPattern(ctx, source, repetition = 'repeat') {
  if (!ctx || !source) return null;
  let ctxMap = _patternCache.get(ctx);
  if (!ctxMap) {
    ctxMap = new WeakMap();
    _patternCache.set(ctx, ctxMap);
  }
  let repMap = ctxMap.get(source);
  if (!repMap) {
    repMap = new Map();
    ctxMap.set(source, repMap);
  }
  let pat = repMap.get(repetition);
  if (!pat) {
    pat = ctx.createPattern(source, repetition);
    repMap.set(repetition, pat);
  }
  return pat;
}
