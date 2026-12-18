/**
 * video-style-kit / puppet.js
 * Zero-dependency Canvas 2D silhouette puppet with 3 profile heads,
 * 5 swappable hand poses, and 2-segment analytical inverse kinematics (IK).
 */
(function (global) {
  'use strict';

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  /**
   * 2-segment analytical IK solver (shoulder -> elbow -> wrist).
   */
  function solveIK(sx, sy, tx, ty, L1, L2, bendDir = 1) {
    let dx = tx - sx;
    let dy = ty - sy;
    let dist = Math.hypot(dx, dy);
    const maxDist = L1 + L2 - 1;
    const minDist = Math.abs(L1 - L2) + 2;
    if (dist < 0.001) { dx = 1; dy = 0; dist = 1; }
    const clamped = clamp(dist, minDist, maxDist);
    const ux = dx / dist;
    const uy = dy / dist;
    const wx = sx + ux * clamped;
    const wy = sy + uy * clamped;

    const cosA = clamp((L1 * L1 + clamped * clamped - L2 * L2) / (2 * L1 * clamped), -1, 1);
    const shoulderAngle = Math.atan2(uy, ux) + bendDir * Math.acos(cosA);
    const ex = sx + Math.cos(shoulderAngle) * L1;
    const ey = sy + Math.sin(shoulderAngle) * L1;
    return { sx, sy, ex, ey, wx, wy };
  }

  /**
   * Draw one of 5 reusable hand poses.
   * poses: 'thumbs_up' | 'point' | 'chin_rest' | 'open_palm' | 'hold_prop'
   */
  function drawHand(ctx, pose, x, y, angle, scale, opts = {}) {
    const rimCol = opts.rimCol || 'rgba(176,218,255,0.85)';
    const bodyCol = opts.bodyCol || '#080b10';
    const glowCol = opts.glowCol || '#9ed0ff';
    const rimStrength = opts.rimStrength ?? 0.85;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    ctx.fillStyle = bodyCol;
    ctx.strokeStyle = rimCol;
    ctx.lineWidth = 1.6;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (pose === 'thumbs_up') {
      ctx.beginPath();
      ctx.moveTo(-6, 7);
      ctx.lineTo(10, 7);
      ctx.quadraticCurveTo(16, 6, 16, -2);
      ctx.quadraticCurveTo(16, -9, 9, -9);
      ctx.lineTo(3, -9);
      ctx.quadraticCurveTo(3, -24, 0, -27);
      ctx.quadraticCurveTo(-5, -28, -5, -18);
      ctx.quadraticCurveTo(-5, -11, -8, -7);
      ctx.lineTo(-10, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.strokeStyle = `rgba(255,255,255,${0.22 * rimStrength})`;
      ctx.lineWidth = 1;
      ctx.moveTo(8, -4); ctx.lineTo(14, -4);
      ctx.moveTo(8, 0); ctx.lineTo(14, 0);
      ctx.moveTo(7, 4); ctx.lineTo(13, 4);
      ctx.stroke();
    } else if (pose === 'point') {
      ctx.beginPath();
      ctx.moveTo(-8, 6);
      ctx.lineTo(6, 7);
      ctx.quadraticCurveTo(12, 6, 10, 0);
      ctx.lineTo(26, -3);
      ctx.quadraticCurveTo(30, -4, 29, -8);
      ctx.quadraticCurveTo(28, -10, 22, -9);
      ctx.lineTo(4, -8);
      ctx.quadraticCurveTo(-4, -10, -8, -5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (pose === 'chin_rest') {
      ctx.beginPath();
      ctx.moveTo(-7, 6);
      ctx.quadraticCurveTo(1, -2, 8, -14);
      ctx.quadraticCurveTo(12, -16, 14, -10);
      ctx.quadraticCurveTo(12, 0, 8, 6);
      ctx.quadraticCurveTo(2, 10, -7, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (pose === 'open_palm') {
      ctx.beginPath();
      ctx.moveTo(-7, 6);
      ctx.lineTo(2, -5);
      ctx.lineTo(9, -15);
      ctx.quadraticCurveTo(13, -16, 12, -11);
      ctx.lineTo(8, -2);
      ctx.lineTo(22, -7);
      ctx.quadraticCurveTo(26, -6, 24, -2);
      ctx.lineTo(13, 2);
      ctx.lineTo(22, 2);
      ctx.quadraticCurveTo(24, 5, 20, 7);
      ctx.lineTo(10, 6);
      ctx.lineTo(16, 10);
      ctx.quadraticCurveTo(15, 13, 10, 12);
      ctx.lineTo(-6, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (pose === 'hold_prop') {
      ctx.save();
      ctx.shadowColor = glowCol;
      ctx.shadowBlur = 18;
      ctx.fillStyle = glowCol;
      ctx.beginPath();
      ctx.roundRect(10, -24, 15, 28, 3);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = bodyCol;
      ctx.strokeStyle = rimCol;
      ctx.beginPath();
      ctx.moveTo(-8, 7);
      ctx.lineTo(11, 8);
      ctx.quadraticCurveTo(18, 6, 16, -2);
      ctx.quadraticCurveTo(14, -8, 6, -6);
      ctx.lineTo(-6, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * Draw realistic profile head silhouette with facing rim light.
   * profile: 'short' | 'coat' | 'judge'
   */
  function drawHead(ctx, profile, scale, opts = {}) {
    const rimCol = opts.rimCol || 'rgba(176,218,255,0.85)';
    const bodyCol = opts.bodyCol || '#080b10';
    const rimStrength = opts.rimStrength ?? 0.85;
    const t = opts.time ?? 0;
    const shakePower = opts.shakePower ?? 0;

    ctx.save();
    ctx.scale(scale, scale);
    ctx.fillStyle = bodyCol;
    ctx.strokeStyle = rimCol;
    ctx.lineWidth = 1.8;
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(-14, 18);
    ctx.quadraticCurveTo(-18, -2, -24, -18);
    ctx.bezierCurveTo(-31, -40, -22, -62, 0, -64);
    ctx.bezierCurveTo(18, -64, 24, -52, 23, -40);
    ctx.lineTo(22, -33);
    ctx.lineTo(31, -21);
    ctx.quadraticCurveTo(32, -18, 25, -17);
    ctx.lineTo(26, -13);
    ctx.quadraticCurveTo(22, -11, 25, -8);
    ctx.lineTo(23, -4);
    ctx.quadraticCurveTo(25, 3, 16, 4);
    ctx.quadraticCurveTo(10, 6, 9, 18);
    ctx.closePath();
    ctx.fill();

    // Rim stroke on facing side
    ctx.beginPath();
    ctx.moveTo(4, -63);
    ctx.bezierCurveTo(18, -63, 24, -52, 23, -40);
    ctx.lineTo(22, -33);
    ctx.lineTo(31, -21);
    ctx.quadraticCurveTo(32, -18, 25, -17);
    ctx.lineTo(26, -13);
    ctx.quadraticCurveTo(22, -11, 25, -8);
    ctx.lineTo(23, -4);
    ctx.quadraticCurveTo(25, 3, 16, 4);
    ctx.quadraticCurveTo(10, 6, 9, 18);
    ctx.stroke();

    ctx.fillStyle = bodyCol;
    if (profile === 'short') {
      ctx.beginPath();
      ctx.moveTo(-22, -34);
      ctx.quadraticCurveTo(-29, -56, -8, -68);
      ctx.quadraticCurveTo(10, -73, 22, -60);
      ctx.quadraticCurveTo(18, -56, 10, -58);
      ctx.quadraticCurveTo(-4, -56, -10, -40);
      ctx.closePath();
      ctx.fill();
    } else if (profile === 'coat') {
      const wave = Math.sin(t * 2.2) * 5;
      ctx.beginPath();
      ctx.moveTo(-24, -46);
      ctx.bezierCurveTo(-44, -40, -52, -16 + wave, -42, 12 + wave * 0.6);
      ctx.bezierCurveTo(-34, -4 + wave * 0.3, -29, -24, -22, -32);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = `rgba(255,255,255,${0.25 * rimStrength})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else if (profile === 'judge') {
      const wingBounce = shakePower * Math.sin(t * 42) * 6;
      ctx.beginPath();
      ctx.roundRect(-24, -74, 42, 22, 6);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(-18, -90, 26, 20, 8);
      ctx.fill();
      ctx.strokeStyle = rimCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-58, -68 + wingBounce, 36, 9, 4);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(14, -68 - wingBounce * 0.6, 28, 8, 4);
      ctx.fill(); ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * Draw full articulated silhouette puppet with IK arm.
   */
  function drawPuppet(ctx, cfg) {
    const {
      hipX, hipY, scale = 1, torsoLean = 0, headNod = 0,
      targetX, targetY, handPose = 'open_palm', handAngle = 0,
      profile = 'short', time = 0, bodyCol = '#080b10',
      rimCol = 'rgba(176,218,255,0.85)', glowCol = '#9ed0ff',
      rimStrength = 0.85, shakePower = 0, showSkeleton = false,
    } = cfg;

    const torsoTopX = hipX + Math.sin(torsoLean) * 165 * scale;
    const torsoTopY = hipY - Math.cos(torsoLean) * 165 * scale;
    const shoulderX = torsoTopX + 10 * scale;
    const shoulderY = torsoTopY + 18 * scale;

    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(torsoLean);
    ctx.scale(scale, scale);

    const sway = Math.sin(time * 1.9) * 3;
    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.moveTo(-48 + sway, 4);
    ctx.bezierCurveTo(-50, -70, -42, -135, -24, -158);
    ctx.quadraticCurveTo(-8, -172, 18, -162);
    ctx.bezierCurveTo(32, -140, 42, -85, 44, 4);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = rimCol;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -165);
    ctx.quadraticCurveTo(14, -166, 22, -155);
    ctx.bezierCurveTo(33, -130, 41, -78, 43, 0);
    ctx.stroke();

    ctx.save();
    ctx.translate(4, -164);
    ctx.rotate(headNod);
    drawHead(ctx, profile, 1.0, { rimCol, bodyCol, rimStrength, time, shakePower });
    ctx.restore();
    ctx.restore();

    const ik = solveIK(shoulderX, shoulderY, targetX, targetY, 76 * scale, 72 * scale, 1);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = bodyCol;
    ctx.lineWidth = 26 * scale;
    ctx.beginPath(); ctx.moveTo(ik.sx, ik.sy); ctx.lineTo(ik.ex, ik.ey); ctx.stroke();
    ctx.lineWidth = 20 * scale;
    ctx.beginPath(); ctx.moveTo(ik.ex, ik.ey); ctx.lineTo(ik.wx, ik.wy); ctx.stroke();
    ctx.restore();

    drawHand(ctx, handPose, ik.wx, ik.wy, handAngle, scale * 1.12, { rimCol, bodyCol, glowCol, rimStrength });

    if (showSkeleton) {
      ctx.save();
      ctx.strokeStyle = 'rgba(240,194,123,0.85)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(ik.sx, ik.sy); ctx.lineTo(ik.ex, ik.ey); ctx.lineTo(ik.wx, ik.wy);
      ctx.stroke();
      ctx.setLineDash([]);
      [[ik.sx, ik.sy], [ik.ex, ik.ey], [ik.wx, ik.wy]].forEach(([px, py]) => {
        ctx.fillStyle = '#f4c675';
        ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    }
    return ik;
  }

  global.VideoStylePuppet = { solveIK, drawHand, drawHead, drawPuppet };
})(typeof window !== 'undefined' ? window : globalThis);
