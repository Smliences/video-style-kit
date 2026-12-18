// Smliences/video-style-kit — Prop: Hardcover Book Stack with Page Striations & Silk Bookmark
import { drawFeatheredShadow } from '../lighting/desk-env.js';

export function drawBookStack(ctx, S, {
  x = 642, y = 286, scale = 0.92, paperGI = 1.0,
} = {}) {
  ctx.save();
  ctx.translate(x * S, y * S);
  ctx.scale(scale, scale);

  drawFeatheredShadow(ctx, 22 * S, 28 * S, 92 * S, 16 * S, 0.03, 0.36);
  drawFeatheredShadow(ctx, 0, 26 * S, 68 * S, 8.5 * S, 0, 0.50);

  function drawBook(by, w, h, topCol, sideCol, edgeCol, hasRibbon, goldBand) {
    ctx.fillStyle = sideCol;
    ctx.fillRect(-w / 2, by + h - 3 * S, w, 3 * S);
    const pg = ctx.createLinearGradient(-w / 2, by, w / 2, by);
    pg.addColorStop(0, edgeCol);
    pg.addColorStop(0.82, edgeCol);
    pg.addColorStop(1, '#9c8b73');
    ctx.fillStyle = pg;
    ctx.fillRect(-w / 2 + 4 * S, by + 3 * S, w - 8 * S, h - 6 * S);
    ctx.fillStyle = 'rgba(20, 12, 6, 0.26)';
    ctx.fillRect(-w / 2 + 4 * S, by + 3 * S, w - 8 * S, 2 * S);

    ctx.fillStyle = 'rgba(105, 82, 58, 0.22)';
    for (let py = by + 5.5 * S; py < by + h - 4 * S; py += 2.5 * S) {
      ctx.fillRect(-w / 2 + 4 * S, py, w - 8 * S, 0.85 * S);
    }
    ctx.fillStyle = sideCol;
    ctx.fillRect(-w / 2, by, w, 3.2 * S);
    const tg = ctx.createLinearGradient(-w / 2, by - 10 * S, w / 2, by);
    tg.addColorStop(0, topCol);
    tg.addColorStop(1, sideCol);
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(-w / 2 - 2 * S, by);
    ctx.lineTo(-w / 2 + 18 * S, by - 10 * S);
    ctx.lineTo(w / 2 + 10 * S, by - 10 * S);
    ctx.lineTo(w / 2, by);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = `rgba(255, 234, 194, ${0.22 + 0.14 * paperGI})`;
    ctx.fillRect(-w / 2, by, 3.5 * S, h);

    if (goldBand) {
      ctx.fillStyle = 'rgba(236, 198, 126, 0.40)';
      ctx.fillRect(-w / 2 + 10 * S, by + 0.8 * S, w - 22 * S, 1.1 * S);
    }
    if (hasRibbon) {
      ctx.fillStyle = 'rgba(14, 8, 5, 0.34)';
      ctx.beginPath();
      ctx.moveTo(23 * S, by + 3.5 * S);
      ctx.quadraticCurveTo(28 * S, by + h * 0.65, 31 * S, by + h + 9 * S);
      ctx.lineTo(24 * S, by + h + 8 * S);
      ctx.quadraticCurveTo(22 * S, by + h * 0.65, 21 * S, by + 3.5 * S);
      ctx.closePath();
      ctx.fill();

      const rg = ctx.createLinearGradient(20 * S, by + 3 * S, 29 * S, by + h + 8 * S);
      rg.addColorStop(0, '#c25144');
      rg.addColorStop(0.55, '#96372c');
      rg.addColorStop(1, '#6e251d');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(21 * S, by + 3 * S);
      ctx.lineTo(27.2 * S, by + 3 * S);
      ctx.quadraticCurveTo(29.5 * S, by + h * 0.65, 29.5 * S, by + h + 8.5 * S);
      ctx.lineTo(25.2 * S, by + h + 5 * S);
      ctx.lineTo(22.2 * S, by + h + 9 * S);
      ctx.quadraticCurveTo(22.5 * S, by + h * 0.65, 21 * S, by + 3 * S);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 200, 185, 0.22)';
      ctx.lineWidth = 0.8 * S;
      ctx.beginPath();
      ctx.moveTo(23.5 * S, by + 4 * S);
      ctx.quadraticCurveTo(25.2 * S, by + h * 0.65, 25.2 * S, by + h + 4 * S);
      ctx.stroke();
    }
  }

  drawBook(6 * S, 128 * S, 18 * S, '#614536', '#402c22', '#cfc0a6', false, false);
  drawBook(-13 * S, 118 * S, 17 * S, '#42566e', '#283647', '#cac5b8', true, true);
  drawBook(-31 * S, 108 * S, 16 * S, '#92745a', '#644d3a', '#dfd1ba', false, true);
  ctx.restore();
}
