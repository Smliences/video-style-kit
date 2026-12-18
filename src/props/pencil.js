// Smliences/video-style-kit v2.1 — Prop: Hexagonal Wood Pencil with Ribbed Brass Ferrule & Eraser
import { drawFeatheredShadow } from '../lighting/desk-env.js';

export function drawHexPencil(ctx, S, {
  x = 718, y = 492, angle = -0.29, scale = 1.0, dofFg = 0,
} = {}) {
  ctx.save();
  if (dofFg > 0.15) ctx.filter = `blur(${(dofFg * S).toFixed(2)}px)`;
  ctx.translate(x * S, y * S);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  drawFeatheredShadow(ctx, 6 * S, 9 * S, 82 * S, 8.5 * S, 0.02, 0.30);
  drawFeatheredShadow(ctx, 0, 4.5 * S, 76 * S, 4.5 * S, 0, 0.46);

  const eg = ctx.createLinearGradient(0, -5 * S, 0, 5 * S);
  eg.addColorStop(0, '#d68c84'); eg.addColorStop(1, '#9c5b54');
  ctx.fillStyle = eg;
  ctx.beginPath(); ctx.roundRect(-76 * S, -5 * S, 12 * S, 10 * S, [4 * S, 0, 0, 4 * S]); ctx.fill();

  const fg = ctx.createLinearGradient(0, -5.5 * S, 0, 5.5 * S);
  fg.addColorStop(0, '#f2d08f'); fg.addColorStop(0.5, '#b6894a'); fg.addColorStop(1, '#6e4f28');
  ctx.fillStyle = fg;
  ctx.fillRect(-66 * S, -5.3 * S, 14 * S, 10.6 * S);
  ctx.fillStyle = 'rgba(60,40,18,0.42)';
  [-62, -58, -54].forEach((fx) => ctx.fillRect(fx * S, -5.3 * S, 1 * S, 10.6 * S));

  ctx.fillStyle = '#ecc973'; ctx.fillRect(-52 * S, -5 * S, 110 * S, 3.2 * S);
  ctx.fillStyle = '#cfa048'; ctx.fillRect(-52 * S, -1.8 * S, 110 * S, 3.6 * S);
  ctx.fillStyle = '#966d29'; ctx.fillRect(-52 * S, 1.8 * S, 110 * S, 3.2 * S);

  const wg = ctx.createLinearGradient(58 * S, -5 * S, 58 * S, 5 * S);
  wg.addColorStop(0, '#f5e3c6'); wg.addColorStop(1, '#b89870');
  ctx.fillStyle = wg;
  ctx.beginPath(); ctx.moveTo(58 * S, -5 * S); ctx.lineTo(75 * S, 0); ctx.lineTo(58 * S, 5 * S); ctx.closePath(); ctx.fill();

  ctx.fillStyle = '#1e1b19';
  ctx.beginPath(); ctx.moveTo(70 * S, -1.6 * S); ctx.lineTo(75 * S, 0); ctx.lineTo(70 * S, 1.6 * S); ctx.closePath(); ctx.fill();
  ctx.restore();
}
