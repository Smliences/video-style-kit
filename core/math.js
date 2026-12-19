// Smliences/video-style-kit v3.0 — Core Math, Deterministic RNG & CanvasPattern Cache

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
export const smooth = (x) => { const c = clamp(x, 0, 1); return c * c * (3 - 2 * c); };
export const seg = (t, a, b) => smooth((t - a) / (b - a));
export const clampByte = (v) => Math.max(0, Math.min(255, Math.round(v)));

const _patternCache = new WeakMap();
export function getCachedPattern(ctx, source, repetition = 'repeat') {
  if (!ctx || !source) return null;
  let ctxMap = _patternCache.get(ctx);
  if (!ctxMap) {
    ctxMap = new WeakMap();
    _patternCache.set(ctx, ctxMap);
  }
  let pat = ctxMap.get(source);
  if (!pat) {
    pat = ctx.createPattern(source, repetition);
    ctxMap.set(source, pat);
  }
  return pat;
}
