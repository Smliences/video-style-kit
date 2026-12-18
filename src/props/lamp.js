// Smliences/video-style-kit v2.2 — Prop: Mid-Century Concave Flared Bell Brass Desk Lamp
// Pure anchor helper + theme-synced bulb inner glow & tabletop reflection
import { DESK_THEMES, drawFeatheredShadow, drawTableReflection } from '../lighting/desk-env.js';

/** Pure world-space light anchor (callable before drawDeskLamp so wall/desk/cone stay 100% synced) */
export function getLampLightAnchor(S, {
  baseX = 190,
  baseY = 304,
  scale = 1.0,
  flipX = false,
  headAngle = -0.484,
} = {}) {
  const dir = flipX ? -1 : 1;
  const bx = baseX * S, by = baseY * S;
  const shadeLocalX = 64 * S, shadeLocalY = -206 * S;
  const cosA = Math.cos(headAngle), sinA = Math.sin(headAngle);
  const toWorld = (lx, ly) => {
    const rx = lx * cosA - ly * sinA + shadeLocalX;
    const ry = lx * sinA + ly * cosA + shadeLocalY;
    return { x: bx + rx * dir * scale, y: by + ry * scale };
  };
  const rimA = toWorld(-60 * S, 0);
  const rimB = toWorld(60 * S, 0);
  return {
    rimLeft: flipX ? rimB : rimA,
    rimRight: flipX ? rimA : rimB,
    bulbCenter: toWorld(14 * S, -10 * S),
    angle: flipX ? -headAngle : headAngle,
    scale,
    flipX,
  };
}

export function drawDeskLamp(ctx, S, {
  baseX = 190,
  baseY = 304,
  scale = 1.0,
  flipX = false,
  headAngle = -0.484,
  flicker = 1.0,
  theme = 'warmNight',
  showReflection = true,
} = {}) {
  const th = DESK_THEMES[theme] || DESK_THEMES.warmNight;
  const dir = flipX ? -1 : 1;
  const bx = baseX * S, by = baseY * S;
  const sc = scale;

  ctx.save();
  ctx.translate(bx, by);
  ctx.scale(dir * sc, sc);

  if (showReflection) {
    const [rr, rg, rb] = th.lampRefl;
    drawTableReflection(ctx, 0, 22 * S, 40 * S, 13 * S, `rgba(${rr}, ${rg}, ${rb}, ${0.085 * flicker})`);
  }

  drawFeatheredShadow(ctx, -2 * S, 6 * S, 54 * S, 11.5 * S, 0, 0.44);
  drawFeatheredShadow(ctx, 0, 3 * S, 45 * S, 8 * S, 0, 0.56);

  const baseRim = ctx.createLinearGradient(-44 * S, 0, 44 * S, 0);
  baseRim.addColorStop(0, '#44301c');
  baseRim.addColorStop(0.35, '#8f6b40');
  baseRim.addColorStop(0.7, '#b58a54');
  baseRim.addColorStop(1, '#4c351e');
  ctx.fillStyle = baseRim;
  ctx.beginPath(); ctx.ellipse(0, 2 * S, 44 * S, 9.2 * S, 0, 0, Math.PI * 2); ctx.fill();

  const baseTop = ctx.createLinearGradient(-42 * S, -2 * S, 42 * S, -2 * S);
  baseTop.addColorStop(0, '#5c4228');
  baseTop.addColorStop(0.4, '#aa804e');
  baseTop.addColorStop(0.74, '#d9b17b');
  baseTop.addColorStop(1, '#684b2e');
  ctx.fillStyle = baseTop;
  ctx.beginPath(); ctx.ellipse(0, -0.5 * S, 43 * S, 8.2 * S, 0, 0, Math.PI * 2); ctx.fill();

  ctx.strokeStyle = 'rgba(255, 232, 192, 0.25)';
  ctx.lineWidth = 0.9 * S;
  ctx.beginPath(); ctx.ellipse(0, -0.5 * S, 42.5 * S, 7.8 * S, 0, -Math.PI * 0.85, Math.PI * 0.1); ctx.stroke();

  const p0x = 0, p0y = -1 * S;
  const jx = -42 * S, jy = -159 * S;
  const hx = 22 * S, hy = -232 * S;

  ctx.strokeStyle = '#2d2218';
  ctx.lineWidth = 5.4 * S;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(p0x, p0y); ctx.lineTo(jx, jy); ctx.stroke();
  ctx.strokeStyle = 'rgba(164, 126, 82, 0.35)';
  ctx.lineWidth = 1.6 * S;
  ctx.beginPath(); ctx.moveTo(p0x - 0.8 * S, p0y); ctx.lineTo(jx - 0.8 * S, jy); ctx.stroke();

  ctx.strokeStyle = '#5c4329';
  ctx.lineWidth = 4.6 * S;
  ctx.beginPath(); ctx.moveTo(jx, jy); ctx.lineTo(hx, hy); ctx.stroke();
  ctx.strokeStyle = '#b48a58';
  ctx.lineWidth = 1.8 * S;
  ctx.beginPath(); ctx.moveTo(jx - 0.5 * S, jy - 0.5 * S); ctx.lineTo(hx - 0.5 * S, hy - 0.5 * S); ctx.stroke();

  const jGrad = ctx.createRadialGradient(jx - 1.5 * S, jy - 1.5 * S, 0.8 * S, jx, jy, 7 * S);
  jGrad.addColorStop(0, '#c89e68');
  jGrad.addColorStop(0.65, '#8c6941');
  jGrad.addColorStop(1, '#583f26');
  ctx.fillStyle = jGrad;
  ctx.beginPath(); ctx.arc(jx, jy, 6.4 * S, 0, Math.PI * 2); ctx.fill();

  const shadeLocalX = 64 * S, shadeLocalY = -206 * S;
  ctx.save();
  ctx.translate(shadeLocalX, shadeLocalY);
  ctx.rotate(headAngle);

  const domeGrad = ctx.createLinearGradient(-12 * S, -64 * S, 36 * S, 10 * S);
  domeGrad.addColorStop(0, '#b98b54');
  domeGrad.addColorStop(0.28, '#977045');
  domeGrad.addColorStop(0.62, '#62482e');
  domeGrad.addColorStop(1, '#3b2b1d');
  ctx.fillStyle = domeGrad;
  ctx.beginPath();
  ctx.moveTo(-64 * S, 0);
  ctx.bezierCurveTo(-52 * S, -18 * S, -34 * S, -28 * S, -26 * S, -48 * S);
  ctx.bezierCurveTo(-20 * S, -65 * S, 20 * S, -65 * S, 26 * S, -48 * S);
  ctx.bezierCurveTo(34 * S, -28 * S, 52 * S, -18 * S, 64 * S, 0);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.clip();
  const crownHighlight = ctx.createRadialGradient(-6 * S, -56 * S, 3 * S, -4 * S, -48 * S, 34 * S);
  crownHighlight.addColorStop(0, 'rgba(255, 224, 168, 0.36)');
  crownHighlight.addColorStop(0.6, 'rgba(218, 166, 104, 0.12)');
  crownHighlight.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = crownHighlight;
  ctx.fillRect(-66 * S, -68 * S, 132 * S, 72 * S);

  ctx.strokeStyle = 'rgba(255, 242, 212, 0.045)';
  ctx.lineWidth = 0.75 * S;
  for (let dy = -56; dy < -4; dy += 4.5) {
    ctx.beginPath(); ctx.ellipse(0, dy * S, 62 * S, 7 * S, 0, 0, Math.PI); ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = 'rgba(220, 182, 126, 0.55)';
  ctx.lineWidth = 1.2 * S;
  ctx.beginPath(); ctx.ellipse(0, 0, 64 * S, 34 * S, 0, 0, Math.PI * 2); ctx.stroke();

  // Theme-synced inner lamp bowl
  const innerGrad = ctx.createRadialGradient(0, -4 * S, 8 * S, 0, 0, 66 * S);
  innerGrad.addColorStop(0, th.lampInner[0]);
  innerGrad.addColorStop(0.55, th.lampInner[1]);
  innerGrad.addColorStop(0.88, th.lampInner[2]);
  innerGrad.addColorStop(1, th.lampInner[3]);
  ctx.fillStyle = innerGrad;
  ctx.beginPath(); ctx.ellipse(0, 0, 63.5 * S, 33.5 * S, 0, 0, Math.PI * 2); ctx.fill();

  // Theme-synced feathered radial hot core
  const [c0, c1] = th.lampCore;
  const coreGrad = ctx.createRadialGradient(0, -6 * S, 2 * S, 0, -6 * S, 26 * S);
  coreGrad.addColorStop(0, `rgba(${c0[0]}, ${c0[1]}, ${c0[2]}, ${0.62 * flicker})`);
  coreGrad.addColorStop(0.55, `rgba(${c1[0]}, ${c1[1]}, ${c1[2]}, ${0.28 * flicker})`);
  coreGrad.addColorStop(1, `rgba(${c1[0]}, ${c1[1]}, ${c1[2]}, 0)`);
  ctx.fillStyle = coreGrad;
  ctx.beginPath(); ctx.arc(0, -6 * S, 26 * S, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
  ctx.restore();

  return getLampLightAnchor(S, { baseX, baseY, scale, flipX, headAngle });
}
