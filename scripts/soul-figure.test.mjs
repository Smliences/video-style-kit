import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as soulFigureBarrel from '../styles/soul-figure/index.js';
import {
  solveTwoBoneIK,
  computeRigGeometry,
  storySteps,
  settleStoryStance,
  createSoulEpisode,
  renderSoulFrame,
  DEFAULT_DUST,
  DEFAULT_FIREFLIES,
} from '../styles/soul-figure/index.js';

function createMockCtx() {
  const calls = [];
  const grad = { addColorStop() {} };
  const noop = (name) => (...args) => calls.push([name, args.length]);
  return {
    calls,
    save: noop('save'),
    restore: noop('restore'),
    scale: noop('scale'),
    translate: noop('translate'),
    rotate: noop('rotate'),
    setTransform: noop('setTransform'),
    clearRect: noop('clearRect'),
    fillRect: noop('fillRect'),
    beginPath: noop('beginPath'),
    closePath: noop('closePath'),
    moveTo: noop('moveTo'),
    lineTo: noop('lineTo'),
    arc: noop('arc'),
    arcTo: noop('arcTo'),
    ellipse: noop('ellipse'),
    bezierCurveTo: noop('bezierCurveTo'),
    quadraticCurveTo: noop('quadraticCurveTo'),
    fill: noop('fill'),
    stroke: noop('stroke'),
    clip: noop('clip'),
    rect: noop('rect'),
    drawImage: noop('drawImage'),
    fillText: noop('fillText'),
    measureText: (txt) => ({ width: String(txt).length * 20 }),
    createRadialGradient: () => grad,
    createLinearGradient: () => grad,
    createPattern: () => ({}),
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: noop('putImageData'),
  };
}

test('solveTwoBoneIK preserves bone lengths and clamps unreachable targets', () => {
  const res = solveTwoBoneIK(0, 0, 30, 40, 36, 36, -1);
  const d1 = Math.hypot(res.jx - 0, res.jy - 0);
  const d2 = Math.hypot(res.ex - res.jx, res.ey - res.jy);
  assert.ok(Math.abs(d1 - 36) < 1e-6, `upper bone ${d1}`);
  assert.ok(Math.abs(d2 - 36) < 1e-6, `lower bone ${d2}`);
  assert.ok(Math.abs(res.ex - 30) < 1e-6 && Math.abs(res.ey - 40) < 1e-6);

  const far = solveTwoBoneIK(0, 0, 300, 0, 36, 36, 1);
  assert.ok(Math.abs(far.ex - 71.5) < 1e-6, `clamped max reach ${far.ex}`);
  assert.ok(Math.abs(far.ey) < 1e-6);
});

test('computeRigGeometry bends knees forward for both facing directions and stays seek-deterministic', () => {
  const makeRig = (facing) => ({
    hipX: 500,
    hipY: 900,
    scale: 1.4,
    facing,
    lean: 0.05,
    lFoot: [485, 995],
    rFoot: [515, 995],
    lHand: [470, 910],
    rHand: [530, 910],
  });

  const right = computeRigGeometry(makeRig(1), 2.5);
  assert.ok(right.rLeg.jx > right.rHipX, 'facing right knee bends +x');
  assert.deepEqual(computeRigGeometry(makeRig(1), 2.5), right);

  const left = computeRigGeometry(makeRig(-1), 2.5);
  assert.ok(left.lLeg.jx < left.lHipX, 'facing left knee bends -x');
});

test('storySteps + settleStoryStance lock planted feet and rise to tall poised height', () => {
  const ground = 1000;
  const scale = 1.5;
  const s0 = storySteps(200, 500, ground, scale, 0, 2);
  assert.equal(s0.lFoot[1], ground);
  assert.equal(s0.rFoot[1], ground);

  const s1 = storySteps(200, 500, ground, scale, 1, 2);
  settleStoryStance(s1, ground, 1, 12);
  assert.ok(Math.abs(s1.hipY - (ground - 72.4 * scale)) < 1e-6);
  assert.equal(s1.lFoot[1], ground);
  assert.equal(s1.rFoot[1], ground);
  assert.ok(Math.abs(s1.lFoot[0] - (500 - 11 * scale)) < 1e-6);
  assert.ok(Math.abs(s1.rFoot[0] - (500 + 12 * scale)) < 1e-6);
});

test('createSoulEpisode + renderSoulFrame run cleanly in pure Node without DOM and stay deterministic', () => {
  assert.equal(DEFAULT_DUST.length, 95);
  assert.equal(DEFAULT_FIREFLIES.length, 36);
  assert.throws(() => createSoulEpisode({}), /renderScene/);

  let seenArgs = null;
  const ep = createSoulEpisode({
    id: 'unit-test',
    name: '测试',
    spacedEn: 'T E S T',
    line1: '第一句',
    line2: '第二句',
    punch: '金句',
    renderScene(api) {
      seenArgs = { W: api.W, H: api.H, isLand: api.isLand, hasBloom: Boolean(api.bloomCtx) };
    },
  });

  const makeMockCanvas = (w, h) => ({ width: w, height: h, getContext: () => createMockCtx() });
  const ctxA = createMockCtx();
  const ctxB = createMockCtx();
  renderSoulFrame(ctxA, 8.8, 1080, 1440, ep, { createCanvas: makeMockCanvas });
  ep.render(ctxB, 8.8, 1080, 1440, { createCanvas: makeMockCanvas });

  assert.deepEqual(seenArgs, { W: 1080, H: 1440, isLand: false, hasBloom: true });
  assert.equal(ctxA.calls.length, ctxB.calls.length);
  assert.ok(ctxA.calls.some(([name]) => name === 'drawImage'));
  assert.ok(ctxA.calls.some(([name]) => name === 'fillText'));
});

test('frozen soul-figure v1.0.0 engine matches SHA-256 lockfile and 39-export public API', () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const lock = JSON.parse(fs.readFileSync(path.join(root, 'styles/soul-figure/soul-figure-v1.lock.json'), 'utf8'));
  assert.equal(lock.version, '1.0.0');
  const computed = {};
  for (const [rel, expectedHash] of Object.entries(lock.sha256)) {
    const actualHash = crypto.createHash('sha256').update(fs.readFileSync(path.join(root, rel))).digest('hex');
    assert.equal(actualHash, expectedHash, `Frozen file modified: ${rel}`);
    computed[rel] = actualHash;
  }
  const actualLockHash = crypto.createHash('sha256').update(JSON.stringify(computed)).digest('hex');
  assert.equal(actualLockHash, lock.lockfileSha256, 'lockfileSha256 mismatch');
  assert.equal(Object.keys(soulFigureBarrel).length, 39);
});
