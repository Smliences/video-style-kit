/**
 * video-style-kit v3.7.1 — styles/science-macro/feather-wing.js
 * Parametric anatomical feather, 3-tier golden wing skeleton, and 16-stream golden morph.
 * Pure ESM, zero implicit globals, deterministic (zero Math.random).
 */
import { clamp, lerp, easeOutCubic, easeInOutCubic, easeOutQuint } from '../../core/math.js';

/**
 * Draw a parametric anatomical feather (sheath -> membrane -> separated barbs).
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} cx - Center X
 * @param {number} cy - Center Y
 * @param {number} len - Feather length in px
 * @param {number} width - Feather vane width in px
 * @param {{angle?: number, separation?: number, membrane?: number, wireOnly?: number, alpha?: number}} [opts]
 */
export function drawAnatomicalFeather(ctx, cx, cy, len, width, opts = {}) {
  const { angle = 0, separation = 1, membrane = 0, wireOnly = 0, alpha = 1 } = opts;
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  const halfL = len / 2;

  // 3D Fluted cylindrical feather sheath (when separation < 0.45)
  if (separation < 0.48 && wireOnly < 0.5) {
    const sa = 1 - clamp((separation - 0.04) / 0.44, 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha * sa;
    const r = width * 0.40;
    const g = ctx.createLinearGradient(0, -r, 0, r);
    g.addColorStop(0, '#9f917a');
    g.addColorStop(0.24, '#f8f2e4');
    g.addColorStop(0.45, '#fffaf0');
    g.addColorStop(0.76, '#d2c4ab');
    g.addColorStop(1, '#7a6d5a');
    ctx.fillStyle = g;
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.roundRect(-halfL * 0.90, -r, len * 0.90, r * 2, r);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Subtle fluted longitudinal grooves inside sheath
    for (let k = -4; k <= 4; k++) {
      const yy = (k / 5) * r * 0.85;
      ctx.strokeStyle = k % 2 === 0 ? 'rgba(115, 98, 76, 0.35)' : 'rgba(255, 252, 244, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-halfL * 0.78, yy); ctx.lineTo(halfL * 0.78, yy); ctx.stroke();
    }
    ctx.restore();
  }

  const ba = clamp(separation * 1.45, 0, 1);
  if (ba > 0.02) {
    ctx.save();
    ctx.globalAlpha = alpha * ba;

    // Teal membrane-bound leaf feather
    if (membrane > 0.02) {
      ctx.save();
      ctx.globalAlpha = alpha * ba * membrane;
      const mg = ctx.createLinearGradient(-halfL, -width, halfL, width);
      mg.addColorStop(0, '#7ae2d1');
      mg.addColorStop(0.48, '#53bfb0');
      mg.addColorStop(1, '#318a7e');
      ctx.fillStyle = wireOnly > 0.5 ? `rgba(68, 128, 120, ${0.32 * (1 - wireOnly*0.5)})` : mg;
      ctx.beginPath();
      ctx.moveTo(-halfL * 0.62, 0);
      ctx.bezierCurveTo(-halfL * 0.32, -width * 0.60, halfL * 0.45, -width * 0.58, halfL * 0.95, 0);
      ctx.bezierCurveTo(halfL * 0.45,  width * 0.58, -halfL * 0.32,  width * 0.60, -halfL * 0.62, 0);
      ctx.closePath();
      ctx.fill();

      // Translucent cellular grid mesh clipped inside membrane
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(225, 255, 248, 0.32)';
      ctx.lineWidth = 1;
      for (let x = -halfL; x <= halfL; x += 11) {
        ctx.beginPath(); ctx.moveTo(x, -width); ctx.lineTo(x + 18, width); ctx.stroke();
      }
      for (let y = -width; y <= width; y += 9) {
        ctx.beginPath(); ctx.moveTo(-halfL, y); ctx.lineTo(halfL, y); ctx.stroke();
      }
      ctx.restore();

      // Protruding fine barb tips
      ctx.strokeStyle = 'rgba(192, 245, 236, 0.62)';
      ctx.lineWidth = 1.25;
      for (let i = 0; i < 20; i++) {
        const u = i / 19;
        const bx = lerp(-halfL * 0.48, halfL * 0.84, u);
        const env = Math.sin(u * Math.PI) * width * 0.52;
        ctx.beginPath();
        ctx.moveTo(bx, -env); ctx.lineTo(bx + 9, -env - 5);
        ctx.moveTo(bx,  env); ctx.lineTo(bx + 9,  env + 5);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Fine separated warm-ivory barbs with delicate micro-notches
    if (membrane < 0.98) {
      const nBarbs = 26;
      const solidA = (1 - membrane) * (1 - wireOnly);
      for (const side of [-1, 1]) {
        for (let i = 0; i < nBarbs; i++) {
          const u = i / (nBarbs - 1);
          const bx = lerp(-halfL * 0.56, halfL * 0.88, u);
          const env = Math.pow(Math.sin(u * Math.PI), 0.68);
          const blen = width * (0.24 + 0.52 * env) * (0.35 + 0.65 * separation);
          const tipX = bx + blen * 0.58;
          const tipY = side * blen * 0.98;
          const bw = (len / nBarbs) * (0.35 + 0.14 * (1 - separation));

          if (solidA > 0.02) {
            const bg = ctx.createLinearGradient(bx, 0, tipX, tipY);
            bg.addColorStop(0, side < 0 ? `rgba(252, 245, 230, ${solidA})` : `rgba(232, 220, 198, ${solidA})`);
            bg.addColorStop(1, side < 0 ? `rgba(238, 224, 196, ${solidA})` : `rgba(205, 190, 164, ${solidA})`);
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.moveTo(bx - bw * 0.35, 0);
            ctx.quadraticCurveTo(bx + blen * 0.18, tipY * 0.65, tipX, tipY);
            ctx.quadraticCurveTo(bx + blen * 0.38 + bw, tipY * 0.52, bx + bw * 0.72, 0);
            ctx.closePath();
            ctx.fill();
          }

          if (wireOnly > 0.05) {
            ctx.strokeStyle = `rgba(255, 214, 108, ${wireOnly * 0.92})`;
            ctx.lineWidth = 1.35;
            ctx.beginPath();
            ctx.moveTo(bx, 0);
            ctx.quadraticCurveTo(bx + blen * 0.24, tipY * 0.62, tipX, tipY);
            ctx.stroke();
          }
        }
      }
    }

    // Tapered central quill shaft (rachis) with specular edge
    ctx.strokeStyle = wireOnly > 0.5 ? 'rgba(255, 222, 128, 0.96)' : '#fffaf0';
    ctx.lineWidth = Math.max(2.2, width * 0.07);
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-halfL, 0); ctx.lineTo(halfL * 0.90, 0); ctx.stroke();

    ctx.restore();
  }
  ctx.restore();
}

/**
 * Draw the 7-crease golden paper-airplane skeleton alongside a 3-tier anatomical bird wing.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} p - Unfold progress [0, 1]
 * @param {{width?: number, height?: number}} [opts]
 */
export function drawAnatomicalGoldenWing(ctx, p, opts = {}) {
  const W = opts.width ?? ctx?.canvas?.width ?? 1920;
  const H = opts.height ?? ctx?.canvas?.height ?? 1080;
  ctx.save();
  ctx.shadowColor = 'rgba(255, 194, 72, 0.85)';
  ctx.shadowBlur = 18;
  ctx.lineCap = 'round';

  // Left: Exact 7-crease golden paper-airplane skeleton inside faint glowing sheet frame
  const lx = W * 0.26, ly = H * 0.44;
  const sw = 186 * (0.65 + 0.35 * p), sh = 236 * (0.65 + 0.35 * p);
  const hw = sw * 0.5;
  ctx.save();
  ctx.strokeStyle = `rgba(255, 218, 132, ${0.22 * p})`;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(lx - hw, ly, sw, sh);
  const targets = [
    [lx, ly + sh, 3.0],                  // 0° center vertical spine
    [lx - hw * 0.325, ly + sh, 2.2],     // L inner keel
    [lx + hw * 0.325, ly + sh, 2.2],     // R inner keel
    [lx - hw, ly + sh, 2.0],             // L 22.5° bottom corner
    [lx + hw, ly + sh, 2.0],             // R 22.5° bottom corner
    [lx - hw, ly + sh * 0.40, 1.8],      // L 45° side edge
    [lx + hw, ly + sh * 0.40, 1.8],      // R 45° side edge
  ];
  for (const [tx, ty, lw] of targets) {
    const ex = lerp(lx, tx, p), ey = lerp(ly, ty, p);
    ctx.strokeStyle = 'rgba(255, 206, 86, 0.96)';
    ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 244, 196, 0.85)';
    ctx.lineWidth = lw * 0.42;
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(ex, ey); ctx.stroke();
  }
  const ng = ctx.createRadialGradient(lx, ly, 1, lx, ly, 22 * p);
  ng.addColorStop(0, 'rgba(255, 248, 214, 0.95)');
  ng.addColorStop(0.5, 'rgba(255, 196, 72, 0.45)');
  ng.addColorStop(1, 'rgba(255, 180, 60, 0)');
  ctx.fillStyle = ng;
  ctx.beginPath(); ctx.arc(lx, ly, 22 * p, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Right: 3-tier anatomical bird wing (Primary flight feathers + Secondary + Coverts)
  const wx = W * 0.50, wy = H * 0.52;
  const drawTier = (count, spanX, archY, lenMin, lenMax, widthPlume, alphaMul, delay) => {
    for (let i = 0; i < count; i++) {
      const u = i / (count - 1);
      const unfold = easeOutCubic(clamp((p - delay) * 1.45 - u * 0.32, 0, 1));
      if (unfold <= 0.01) continue;
      const rx = wx + u * spanX * unfold;
      const ry = wy - Math.sin(u * Math.PI * 0.82) * archY * unfold;
      const pLen = lerp(lenMin, lenMax, Math.sin(u * Math.PI * 0.78 + 0.25)) * unfold;
      const ang = lerp(1.62, 0.32, u);
      const tx = rx + Math.cos(ang) * pLen;
      const ty = ry + Math.sin(ang) * pLen;
      const nx = -Math.sin(ang) * widthPlume, ny = Math.cos(ang) * widthPlume;

      ctx.strokeStyle = `rgba(255, 222, 126, ${0.9 * alphaMul * unfold})`;
      ctx.lineWidth = 1.55 * alphaMul;
      // Outer plume contour
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo((rx + tx)/2 + nx, (ry + ty)/2 + ny, tx, ty);
      ctx.quadraticCurveTo((rx + tx)/2 - nx, (ry + ty)/2 - ny, rx, ry);
      ctx.stroke();

      // Central rachis & fine diagonal barbule hatch lines
      ctx.strokeStyle = `rgba(255, 232, 158, ${0.52 * alphaMul * unfold})`;
      ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(tx, ty); ctx.stroke();
      for (let b = 1; b <= 5; b++) {
        const bu = b / 6;
        const bx = lerp(rx, tx, bu), by = lerp(ry, ty, bu);
        const bw = Math.sin(bu * Math.PI) * 0.85;
        ctx.beginPath();
        ctx.moveTo(bx, by); ctx.lineTo(bx + nx * bw + Math.cos(ang) * 8, by + ny * bw + Math.sin(ang) * 8);
        ctx.moveTo(bx, by); ctx.lineTo(bx - nx * bw + Math.cos(ang) * 8, by - ny * bw + Math.sin(ang) * 8);
        ctx.stroke();
      }
    }
  };

  drawTier(16, 330, 88, 125, 245, 16, 1.0, 0.0);    // Primary flight feathers
  drawTier(12, 240, 74, 85,  155, 13, 0.72, 0.08);  // Secondary feathers
  drawTier(9,  165, 58, 48,  92,  10, 0.55, 0.14);  // Upper wing coverts

  ctx.restore();
}

/**
 * Draw 16 luminous golden feather ribbons converging onto a paper sheet's target anchor.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} targetX - Target paper center X
 * @param {number} targetY - Target paper center Y
 * @param {number} cp - Morph progress [0, 1]
 * @param {number} [t=0] - Unused legacy time arg (kept for signature compatibility)
 * @param {{width?: number, height?: number}} [opts]
 */
export function drawWingToPaperMorph(ctx, targetX, targetY, cp, t = 0, opts = {}) {
  const width = opts.width ?? ctx?.canvas?.width ?? 1920;
  const height = opts.height ?? ctx?.canvas?.height ?? 1080;
  const active = Math.sin(clamp(cp, 0, 1) * Math.PI);
  if (active <= 0.02) return;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  // 16 luminous golden wing-feather ribbons sweeping from wide golden wing arc directly into the paper's 7 creases!
  const count = 16;
  for (let i = 0; i < count; i++) {
    const side = i < 8 ? -1 : 1;
    const idx = i % 8;
    const u = idx / 7;
    // Start point on the wide glowing wing silhouette in upper-center sky
    const sx = width * 0.50 + side * (95 + u * 270);
    const sy = height * 0.44 - Math.sin(u * Math.PI * 0.85) * 145 + u * 55;
    // End point directly on one of the 7 radiating creases of the target paper sheet
    const ex = targetX + side * (u * 38);
    const ey = targetY - 48 + u * 86;
    const head = easeOutQuint(clamp((cp - u * 0.16) / 0.84, 0, 1));
    const tail = easeInOutCubic(clamp((cp - 0.14 - u * 0.16) / 0.86, 0, 1));
    if (head <= tail + 0.01) continue;

    const cpx = lerp(sx, ex, 0.5) + side * (60 * (1 - head));
    const cpy = Math.min(sy, ey) - 70 * (1 - head);

    ctx.strokeStyle = `rgba(255, 214, 108, ${0.72 * active * (1 - tail * 0.5)})`;
    ctx.lineWidth = lerp(2.6, 1.3, u);
    ctx.shadowColor = 'rgba(255, 196, 72, 0.9)';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    const steps = 14;
    for (let s = 0; s <= steps; s++) {
      const k = lerp(tail, head, s / steps);
      const bx = (1-k)*(1-k)*sx + 2*(1-k)*k*cpx + k*k*ex;
      const by = (1-k)*(1-k)*sy + 2*(1-k)*k*cpy + k*k*ey;
      if (s === 0) ctx.moveTo(bx, by); else ctx.lineTo(bx, by);
    }
    ctx.stroke();

    // Glowing feather-tip spark at the leading edge
    const hx = (1-head)*(1-head)*sx + 2*(1-head)*head*cpx + head*head*ex;
    const hy = (1-head)*(1-head)*sy + 2*(1-head)*head*cpy + head*head*ey;
    ctx.fillStyle = `rgba(255, 242, 192, ${0.92 * active})`;
    ctx.beginPath();
    ctx.arc(hx, hy, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Radiant golden wing-aura burst on the paper as the feathers fuse into the 7 creases
  const auraR = lerp(190, 58, easeOutCubic(cp));
  const rg = ctx.createRadialGradient(targetX, targetY, 6, targetX, targetY, auraR);
  rg.addColorStop(0, `rgba(255, 232, 152, ${0.52 * active})`);
  rg.addColorStop(0.55, `rgba(255, 194, 72, ${0.22 * active})`);
  rg.addColorStop(1, 'rgba(255, 180, 60, 0)');
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(targetX, targetY, auraR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
