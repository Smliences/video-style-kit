// Smliences/video-style-kit v2.1 — Prop: Terracotta Square Planter & Asymmetric Veined Leaves
import { drawFeatheredShadow, getCachedPattern } from '../lighting/desk-env.js';

export function drawTerracottaPlant(ctx, S, time, {
  x = 742, y = 232, scale = 1.0, dofBg = 1.2, clayTex = null,
} = {}) {
  ctx.save();
  ctx.translate(x * S, y * S);
  ctx.scale(scale, scale);

  drawFeatheredShadow(ctx, 26 * S, 50 * S, 72 * S, 15 * S, 0.04, 0.40);
  drawFeatheredShadow(ctx, 2 * S, 48 * S, 48 * S, 8.5 * S, 0, 0.52);

  ctx.save();
  if (dofBg > 0.3) ctx.filter = `blur(${(dofBg * 0.45 * S).toFixed(2)}px)`;
  const leaves = [
    { ox: -16, ang: -1.18, len: 106, w: 19, bend: -16, c0: '#14261b', c1: '#1d3425', rim: false, veins: false },
    { ox: -4,  ang: -0.54, len: 122, w: 22, bend: -8,  c0: '#172b1f', c1: '#233f2d', rim: false, veins: false },
    { ox: 12,  ang: 0.44,  len: 112, w: 20, bend: 14,  c0: '#16291e', c1: '#203929', rim: false, veins: false },
    { ox: -14, ang: -0.82, len: 98,  w: 22, bend: -12, c0: '#1e3929', c1: '#2f543d', rim: true,  veins: true },
    { ox: 4,   ang: 0.14,  len: 116, w: 19, bend: 6,   c0: '#1c3627', c1: '#2c503a', rim: true,  veins: true },
    { ox: -3,  ang: -0.22, len: 94,  w: 21, bend: -4,  c0: '#213e2d', c1: '#355f44', rim: true,  veins: true },
    { ox: 15,  ang: 0.78,  len: 82,  w: 16, bend: 18,  c0: '#23412f', c1: '#376146', rim: false, veins: false },
    { ox: -10, ang: -0.44, len: 78,  w: 17, bend: -9,  c0: '#264733', c1: '#3f6e4f', rim: true,  veins: true },
    { ox: 8,   ang: 0.34,  len: 70,  w: 15, bend: 10,  c0: '#234230', c1: '#386448', rim: false, veins: false },
  ];
  leaves.forEach((lf, i) => {
    ctx.save();
    ctx.translate(lf.ox * S, -33 * S);
    ctx.rotate(lf.ang + Math.sin(time * 0.95 + i * 0.8) * 0.013);
    const L = lf.len * S, Wl = lf.w * S, B = lf.bend * S;
    const lg = ctx.createLinearGradient(-Wl, -L, Wl, 0);
    lg.addColorStop(0, lf.c1);
    lg.addColorStop(1, lf.c0);
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-Wl + B * 0.25, -L * 0.42, -Wl * 0.72 + B * 0.7, -L * 0.88, B, -L);
    ctx.bezierCurveTo(Wl * 0.72 + B * 0.7, -L * 0.88, Wl + B * 0.25, -L * 0.42, 0, 0);
    ctx.fill();

    ctx.strokeStyle = 'rgba(176, 220, 178, 0.15)';
    ctx.lineWidth = 1.1 * S;
    ctx.beginPath(); ctx.moveTo(0, -5 * S); ctx.quadraticCurveTo(B * 0.45, -L * 0.5, B * 0.92, -L * 0.88); ctx.stroke();

    if (lf.veins) {
      ctx.strokeStyle = 'rgba(180, 224, 182, 0.08)';
      ctx.lineWidth = 0.8 * S;
      [0.32, 0.52, 0.70].forEach((vp) => {
        const mx = B * vp * 0.75, my = -L * vp;
        ctx.beginPath();
        ctx.moveTo(mx, my); ctx.lineTo(mx - Wl * 0.52, my - L * 0.11);
        ctx.moveTo(mx, my); ctx.lineTo(mx + Wl * 0.48, my - L * 0.11);
        ctx.stroke();
      });
    }
    if (lf.rim) {
      ctx.strokeStyle = 'rgba(255, 226, 174, 0.23)';
      ctx.lineWidth = 1.05 * S;
      ctx.beginPath();
      ctx.moveTo(B, -L);
      ctx.bezierCurveTo(-Wl * 0.72 + B * 0.7, -L * 0.88, -Wl + B * 0.25, -L * 0.42, 0, 0);
      ctx.stroke();
    }
    ctx.restore();
  });
  ctx.restore();

  ctx.fillStyle = '#231812';
  ctx.beginPath(); ctx.ellipse(0, -35 * S, 43 * S, 6.8 * S, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#332319';
  [[-18, -36, 5], [-4, -34, 6], [12, -36, 4.5], [22, -35, 3.5]].forEach(([sx, sy, sr]) => {
    ctx.beginPath(); ctx.ellipse(sx * S, sy * S, sr * S, sr * 0.42 * S, 0, 0, Math.PI * 2); ctx.fill();
  });

  const potLeft = ctx.createLinearGradient(-44 * S, -36 * S, 22 * S, 48 * S);
  potLeft.addColorStop(0, '#886145'); potLeft.addColorStop(0.48, '#6a4934'); potLeft.addColorStop(1, '#4b3324');
  ctx.fillStyle = potLeft;
  ctx.beginPath(); ctx.moveTo(-44 * S, -36 * S); ctx.lineTo(22 * S, -36 * S); ctx.lineTo(20 * S, 48 * S); ctx.lineTo(-39 * S, 48 * S); ctx.closePath(); ctx.fill();

  const potRight = ctx.createLinearGradient(20 * S, -36 * S, 44 * S, 48 * S);
  potRight.addColorStop(0, '#4d3525'); potRight.addColorStop(1, '#2f1f15');
  ctx.fillStyle = potRight;
  ctx.beginPath(); ctx.moveTo(22 * S, -36 * S); ctx.lineTo(44 * S, -36 * S); ctx.lineTo(39 * S, 48 * S); ctx.lineTo(20 * S, 48 * S); ctx.closePath(); ctx.fill();

  ctx.fillStyle = '#92694b';
  ctx.fillRect(-46 * S, -37 * S, 68 * S, 8 * S);
  ctx.fillStyle = '#553a28';
  ctx.fillRect(22 * S, -37 * S, 24 * S, 8 * S);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fillRect(-44 * S, -29 * S, 88 * S, 3.5 * S);

  if (clayTex) {
    ctx.save();
    ctx.beginPath(); ctx.moveTo(-46 * S, -37 * S); ctx.lineTo(46 * S, -37 * S); ctx.lineTo(39 * S, 48 * S); ctx.lineTo(-39 * S, 48 * S); ctx.closePath(); ctx.clip();
    ctx.globalAlpha = 0.095;
    ctx.fillStyle = getCachedPattern(ctx, clayTex, 'repeat');
    ctx.fillRect(-48 * S, -38 * S, 96 * S, 90 * S);
    ctx.restore();
  }

  ctx.strokeStyle = 'rgba(255, 224, 184, 0.16)';
  ctx.lineWidth = 1.2 * S;
  ctx.beginPath(); ctx.moveTo(22 * S, -36 * S); ctx.lineTo(20 * S, 47 * S); ctx.stroke();
  ctx.fillStyle = 'rgba(255, 228, 188, 0.26)';
  ctx.fillRect(-46 * S, -37 * S, 68 * S, 2.2 * S);
  ctx.restore();
}
