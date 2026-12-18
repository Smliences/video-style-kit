// Smliences/video-style-kit v2.1 — Prop: Glazed Ceramic Mug with Tapered Volumetric Steam
import { drawFeatheredShadow, drawTableReflection } from '../lighting/desk-env.js';

export function drawCeramicMug(ctx, S, time, {
  x = 306, y = 322, scale = 0.86, paperGI = 1.0, showReflection = true,
} = {}) {
  ctx.save();
  ctx.translate(x * S, y * S);
  ctx.scale(scale, scale);

  if (showReflection) {
    drawTableReflection(ctx, 0, 38 * S, 23 * S, 9 * S, 'rgba(130, 154, 180, 0.075)');
  }

  drawFeatheredShadow(ctx, 15 * S, 28 * S, 38 * S, 10.5 * S, 0.05, 0.34);
  drawFeatheredShadow(ctx, 0, 27 * S, 23 * S, 6.5 * S, 0, 0.50);

  ctx.strokeStyle = '#5a6b80';
  ctx.lineWidth = 5 * S;
  ctx.beginPath(); ctx.arc(19 * S, 4 * S, 9.5 * S, -Math.PI * 0.45, Math.PI * 0.45); ctx.stroke();
  ctx.strokeStyle = `rgba(255, 234, 198, ${0.34 + 0.14 * paperGI})`;
  ctx.lineWidth = 1.5 * S;
  ctx.beginPath(); ctx.arc(19.5 * S, 3.5 * S, 10 * S, -Math.PI * 0.42, Math.PI * 0.14); ctx.stroke();

  const mg = ctx.createLinearGradient(-20 * S, 0, 20 * S, 0);
  mg.addColorStop(0, '#2c394a');
  mg.addColorStop(0.32, '#475970');
  mg.addColorStop(0.75, '#687b92');
  mg.addColorStop(0.95, '#909eab');
  mg.addColorStop(1, '#586778');
  ctx.fillStyle = mg;
  ctx.beginPath(); ctx.roundRect(-20 * S, -20 * S, 40 * S, 48 * S, [3 * S, 3 * S, 9 * S, 9 * S]); ctx.fill();

  ctx.fillStyle = `rgba(255, 242, 218, ${0.24 + 0.08 * paperGI})`;
  ctx.beginPath(); ctx.roundRect(7 * S, -14 * S, 4.2 * S, 34 * S, 2 * S); ctx.fill();
  ctx.fillStyle = `rgba(255, 244, 224, ${0.14 * paperGI})`;
  ctx.beginPath(); ctx.roundRect(15.5 * S, -10 * S, 2.5 * S, 28 * S, 1.5 * S); ctx.fill();

  ctx.fillStyle = '#8b9db2';
  ctx.beginPath(); ctx.ellipse(0, -18 * S, 20 * S, 6 * S, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255, 242, 220, 0.35)';
  ctx.lineWidth = 1 * S;
  ctx.beginPath(); ctx.ellipse(0, -18.5 * S, 19.5 * S, 5.5 * S, 0, -Math.PI * 0.1, Math.PI * 0.85); ctx.stroke();

  ctx.fillStyle = '#241911';
  ctx.beginPath(); ctx.ellipse(0, -17.5 * S, 16.5 * S, 4.2 * S, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(196, 146, 94, 0.42)';
  ctx.lineWidth = 1.2 * S;
  ctx.beginPath(); ctx.arc(0, -17 * S, 11.5 * S, -0.45, 0.85); ctx.stroke();

  // Silky continuous gradient coffee steam (zero segment beading)
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < 3; i++) {
    const ox = (i - 1) * 6.2 * S;
    const baseAlpha = 0.22 + 0.06 * Math.sin(time * 2 + i);
    const sg = ctx.createLinearGradient(0, -21 * S, 0, -86 * S);
    sg.addColorStop(0, 'rgba(255, 244, 224, 0)');
    sg.addColorStop(0.22, `rgba(255, 244, 224, ${baseAlpha.toFixed(3)})`);
    sg.addColorStop(0.68, `rgba(255, 244, 224, ${(baseAlpha * 0.55).toFixed(3)})`);
    sg.addColorStop(1, 'rgba(255, 244, 224, 0)');
    ctx.beginPath();
    for (let k = 0; k <= 16; k++) {
      const p = k / 16;
      const sx = ox + Math.sin(p * 4.4 - time * 2.0 + i * 1.5) * (6.8 * p) * S;
      const sy = -21 * S - p * 64 * S;
      if (k === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    // Soft outer wisp glow
    ctx.strokeStyle = sg;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = (4.2 - i * 0.45) * S;
    ctx.stroke();
    // Crisp inner vapor thread
    ctx.globalAlpha = 0.92;
    ctx.lineWidth = (1.6 - i * 0.2) * S;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}
