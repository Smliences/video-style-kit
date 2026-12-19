// Smliences/video-style-kit — Prop: Anatomical Volumetric Silhouette Hand (point | press | pinch)
export function drawSilhouetteHand(ctx, pose, x, y, rot, scale) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale);

  const hg = ctx.createLinearGradient(-42, -50, 38, 60);
  hg.addColorStop(0, '#2a221d'); hg.addColorStop(0.26, '#171416');
  hg.addColorStop(0.75, '#0f0e12'); hg.addColorStop(1, '#09090c');

  ctx.shadowColor = 'rgba(8, 5, 3, 0.42)'; ctx.shadowBlur = 20;
  ctx.shadowOffsetX = 8; ctx.shadowOffsetY = 14;
  ctx.fillStyle = hg; ctx.lineJoin = 'round'; ctx.lineCap = 'round';

  if (pose === 'point') {
    ctx.beginPath();
    ctx.moveTo(-24, 230); ctx.quadraticCurveTo(-22, 130, -23, 56);
    ctx.bezierCurveTo(-36, 40, -39, 14, -27, 0); ctx.quadraticCurveTo(-20, -6, -12, 2);
    ctx.lineTo(-9, -66); ctx.bezierCurveTo(-9, -77, 5, -77, 6, -65); ctx.lineTo(9, -11);
    ctx.bezierCurveTo(17, -14, 23, -6, 22, 3); ctx.bezierCurveTo(30, 2, 34, 10, 31, 19);
    ctx.bezierCurveTo(37, 21, 39, 30, 34, 39); ctx.quadraticCurveTo(30, 48, 25, 62);
    ctx.quadraticCurveTo(26, 135, 30, 230); ctx.closePath(); ctx.fill();

    ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
    const rimG = ctx.createLinearGradient(-34, -75, 4, 65);
    rimG.addColorStop(0, 'rgba(255, 226, 174, 0.56)');
    rimG.addColorStop(0.55, 'rgba(245, 196, 128, 0.28)');
    rimG.addColorStop(1, 'rgba(245, 196, 128, 0)');
    ctx.strokeStyle = rimG; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-23, 56);
    ctx.bezierCurveTo(-36, 40, -39, 14, -27, 0); ctx.quadraticCurveTo(-20, -6, -12, 2);
    ctx.lineTo(-9, -66); ctx.bezierCurveTo(-9, -76, 4, -76, 6, -65); ctx.stroke();
  } else if (pose === 'press') {
    ctx.beginPath();
    ctx.moveTo(-34, 230); ctx.lineTo(-38, 52);
    ctx.bezierCurveTo(-64, 28, -62, -2, -52, -8); ctx.quadraticCurveTo(-43, -12, -35, 6); ctx.lineTo(-29, 22);
    ctx.lineTo(-27, -54); ctx.bezierCurveTo(-26, -65, -13, -65, -12, -53); ctx.lineTo(-10, -8);
    ctx.lineTo(-3, -64); ctx.bezierCurveTo(-2, -75, 12, -75, 13, -63); ctx.lineTo(13, -8);
    ctx.lineTo(22, -56); ctx.bezierCurveTo(24, -66, 36, -64, 37, -51); ctx.lineTo(31, 4);
    ctx.lineTo(43, -28); ctx.bezierCurveTo(47, -36, 56, -32, 53, -18);
    ctx.lineTo(38, 54); ctx.lineTo(36, 230); ctx.closePath(); ctx.fill();

    ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
    ctx.strokeStyle = 'rgba(255, 224, 174, 0.34)'; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-38, 52); ctx.bezierCurveTo(-64, 28, -62, -2, -52, -8);
    ctx.moveTo(-27, -54); ctx.bezierCurveTo(-26, -65, -13, -65, -12, -53);
    ctx.moveTo(-3, -64); ctx.bezierCurveTo(-2, -75, 12, -75, 13, -63); ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-24, 230); ctx.lineTo(-26, 38);
    ctx.bezierCurveTo(-39, 10, -34, -14, -20, -18); ctx.quadraticCurveTo(-9, -22, 0, -5);
    ctx.quadraticCurveTo(10, -26, 22, -12); ctx.bezierCurveTo(35, 6, 32, 28, 24, 46);
    ctx.lineTo(24, 230); ctx.closePath(); ctx.fill();

    ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
    ctx.strokeStyle = 'rgba(255, 224, 174, 0.38)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-26, 38); ctx.bezierCurveTo(-39, 10, -34, -14, -20, -18); ctx.stroke();
  }
  ctx.restore();
}
