/**
 * video-style-kit v3.1 — core/cinema-player.js
 * Kinetic "一句一镜" cinema subtitles, variable-speed slow-mo BGM wall-clock sync,
 * and procedural Web Audio foley helpers.
 */
// Shared math & easing helpers (compatible with core/math.js)
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const prog = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a), 0, 1);
export const easeOutCubic = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
export const easeInOutCubic = t => { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const easeOutQuint = t => 1 - Math.pow(1 - clamp(t, 0, 1), 5);
export const easeOutBack = t => { const c1 = 1.70158, c3 = c1 + 1; const x = clamp(t, 0, 1); return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
export const easeInOutSine = t => -(Math.cos(Math.PI * clamp(t, 0, 1)) - 1) / 2;


/**
 * Draw kinetic pop-in subtitles with highlight spans & soft velvet scrim on bright scenes.
 */
export function drawCinemaSubtitles(ctx, t, subtitles, { width = 1280, height = 720, duration = 35.8, brightShotIds = [] } = {}) {
  const brightSet = new Set(brightShotIds);
  for (const c of subtitles) {
    if (t < c.s || t > c.e) continue;
    const fin = clamp((t - c.s) / 0.13, 0, 1);
    const fout = c.e >= duration - 0.05 ? 1 : clamp((c.e - t) / 0.10, 0, 1);
    const pop = easeOutBack(fin);
    const a = easeOutCubic(fin) * easeOutCubic(fout);
    const yOff = (1 - easeOutQuint(fin)) * 12;
    const scale = lerp(0.92, 1.0, clamp(pop, 0, 1.04));
    const isBright = brightSet.has(c.id);

    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(c.x * width, c.y * height + yOff);
    ctx.scale(scale, scale);
    ctx.font = `700 ${c.size}px "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif`;
    ctx.textBaseline = 'middle';

    let totalW = 0;
    const widths = c.segs.map(([txt]) => { const w = ctx.measureText(txt).width; totalW += w; return w; });
    let curX = -totalW / 2;

    if (isBright) {
      ctx.save();
      ctx.scale(1, 0.28);
      const r = totalW * 0.68 + 48;
      const bg = ctx.createRadialGradient(0, 0, 10, 0, 0, r);
      bg.addColorStop(0, 'rgba(18, 13, 9, 0.56)');
      bg.addColorStop(0.55, 'rgba(18, 13, 9, 0.28)');
      bg.addColorStop(1, 'rgba(18, 13, 9, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 3;
    ctx.lineJoin = 'round';
    ctx.lineWidth = isBright ? 5.5 : 3.2;
    ctx.strokeStyle = isBright ? 'rgba(14, 10, 8, 0.88)' : 'rgba(12, 10, 8, 0.58)';

    for (let i = 0; i < c.segs.length; i++) {
      const [txt, hi] = c.segs[i];
      ctx.strokeText(txt, curX, 0);
      ctx.fillStyle = hi ? '#f5a623' : '#f8f4ec';
      ctx.fillText(txt, curX, 0);
      curX += widths[i];
    }
    ctx.restore();
  }
}

/**
 * Map logical video time (with optional slow-mo windows) to real wall-clock BGM audio time.
 * @param {number} t - Current logical timeline timestamp in seconds
 * @param {Array<{start:number, end:number, scale:number}>} slowMoWindows
 */
export function videoToWallTime(t, slowMoWindows = []) {
  let wt = t;
  for (const w of slowMoWindows) {
    const span = clamp(t - w.start, 0, Math.max(0, w.end - w.start));
    wt += span * (1 / w.scale - 1);
  }
  return wt;
}

/**
 * Synchronize an HTMLAudioElement BGM track with logical timeline playback & slow-mo segments.
 */
export function createBgmSyncController(audioEl, { slowMoWindows = [], volume = 0.78, maxDrift = 0.35 } = {}) {
  return {
    sync(currentTime, { playing, audioOn, forceSeek = false }) {
      if (!audioEl) return;
      if (audioOn && playing) {
        const dur = Number.isFinite(audioEl.duration) && audioEl.duration > 1 ? audioEl.duration : 60;
        const target = clamp(videoToWallTime(currentTime, slowMoWindows), 0, Math.max(0, dur - 0.05));
        if (forceSeek || Math.abs((audioEl.currentTime || 0) - target) > maxDrift) {
          try { audioEl.currentTime = target; } catch (e) {}
        }
        audioEl.volume = volume;
        if (audioEl.paused) {
          const p = audioEl.play();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        }
      } else if (!audioEl.paused) {
        audioEl.pause();
      }
    }
  };
}

/**
 * Procedural filtered-noise foley (paper fold, unfold, iron, glide, whoosh).
 */
export function playNoiseFoley(audioCtx, dur, freqStart, freqEnd, vol = 0.065) {
  if (!audioCtx) return;
  const sr = audioCtx.sampleRate;
  const buf = audioCtx.createBuffer(1, Math.floor(sr * dur), sr);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = audioCtx.createBufferSource();
  src.buffer = buf;
  const flt = audioCtx.createBiquadFilter();
  flt.type = 'bandpass';
  const now = audioCtx.currentTime;
  flt.frequency.setValueAtTime(freqStart, now);
  flt.frequency.exponentialRampToValueAtTime(freqEnd, now + dur);
  flt.Q.value = 1.8;
  const g = audioCtx.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(vol, now + dur * 0.2);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  src.connect(flt); flt.connect(g); g.connect(audioCtx.destination);
  src.start(now);
}

/**
 * Procedural crystalline shimmer/chime foley (crease ignition, cell drop, morph).
 */
export function playPlink(audioCtx, freq, dur = 0.20, vol = 0.06) {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(freq, now);
  o.frequency.exponentialRampToValueAtTime(freq * 1.45, now + dur);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(vol, now + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  o.connect(g); g.connect(audioCtx.destination);
  o.start(now); o.stop(now + dur + 0.04);
}
