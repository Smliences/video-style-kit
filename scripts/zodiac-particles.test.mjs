import { test } from 'node:test';
import { registerHooks } from 'node:module';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import {
  ZODIAC_IDS,
  ZODIAC_CONSTELLATION_MAPS,
  ZODIAC_POINT_FRAGMENT_SHADER,
  createStarRandom,
  drawAnamorphicEye,
  drawParticleHeart,
  drawParticleProfiles,
  ZODIAC_THEMES,
  ZODIAC_FORMS,
  getZodiacTheme,
  createZodiacSampler,
  createZodiacParticleEngine,
  brakingProgress,
  drawBrakingRuler,
} from '../styles/zodiac-particles/index.js';

test('zodiac IDs, motion modes and nested palettes are immutable', () => {
  assert.equal(new Set(ZODIAC_IDS).size, 12);
  assert.deepEqual(ZODIAC_FORMS, ['solid', 'breath', 'burst']);
  assert.deepEqual(Object.keys(ZODIAC_THEMES), ['a', 'b', 'c']);
  for (const value of [ZODIAC_IDS, ZODIAC_FORMS, ZODIAC_THEMES]) assert.ok(Object.isFrozen(value));
  for (const [key, palette] of Object.entries(ZODIAC_THEMES)) {
    assert.equal(getZodiacTheme(key.toUpperCase()), palette);
    for (const value of [palette, palette.sky, palette.haze]) assert.ok(Object.isFrozen(value));
  }
  assert.throws(() => getZodiacTheme('constructor'), RangeError);
  assert.throws(() => createZodiacParticleEngine({}, { form: 'invalid' }), RangeError);
  assert.throws(() => createZodiacSampler({ MathUtils: {} })('unknown'), RangeError);
});

test('seed streams replay independently of interleaving', () => {
  const a = createStarRandom(41);
  const b = createStarRandom(41);
  const c = createStarRandom(42);
  const samples = Array.from({ length: 256 }, a);
  assert.notDeepEqual(Array.from({ length: 256 }, c), samples);
  assert.deepEqual(Array.from({ length: 256 }, b), samples);
  assert.ok(samples.every((value) => value >= 0 && value < 1));
});

test('ruler eases monotonically, holds its endpoint and rejects invalid inputs', () => {
  assert.throws(() => brakingProgress(NaN), RangeError);
  assert.equal(brakingProgress(-1), 0);
  assert.equal(brakingProgress(0.5), 0.55);
  assert.equal(brakingProgress(1), 1);
  assert.equal(brakingProgress(1.1), 1);
  let prev = 0;
  for (let i = 0; i <= 1000; i++) {
    const q = brakingProgress(i / 1000);
    assert.ok(q >= prev && q <= 1);
    prev = q;
  }
  for (const options of [{ progress: NaN }, { maximum: 0 }, { target: 200 }, { target: -1 }]) {
    assert.throws(() => drawBrakingRuler({}, options), RangeError);
  }
});

test('zodiac pack excludes bundled media, host globals and playback state', () => {
  const dir = new URL('../styles/zodiac-particles/', import.meta.url);
  for (const file of readdirSync(dir)) {
    assert.doesNotMatch(file, /^three(?:\.[\w-]+)*\.js$|\.(?:mp4|png|jpe?g|wav|bin|glb|webp|mp3)$/i);
    if (!file.endsWith('.js')) continue;
    const code = readFileSync(new URL(file, dir), 'utf8');
    assert.doesNotMatch(
      code,
      /Math\s*\.\s*random\s*\(|\b(?:window|globalThis|EPISODE|ranking|requestAnimationFrame)\b/,
    );
  }
});

test('shared topology is deeply frozen, connected and keyed by sign', () => {
  assert.deepEqual(Object.keys(ZODIAC_CONSTELLATION_MAPS), ZODIAC_IDS);
  assert.ok(Object.isFrozen(ZODIAC_CONSTELLATION_MAPS));
  for (const map of Object.values(ZODIAC_CONSTELLATION_MAPS)) {
    const [xs, ys, path] = map;
    assert.ok(Object.isFrozen(map) && map.every(Object.isFrozen));
    assert.equal(xs.length, ys.length);
    assert.ok([...xs, ...ys].every((v) => v >= 0 && v <= 100));
    assert.ok(path.every((i) => Number.isInteger(i) && i >= 0 && i < xs.length));
    assert.equal(new Set(path).size, xs.length);
  }
  assert.match(ZODIAC_POINT_FRAGMENT_SHADER, /gl_PointCoord/);
});

// A clean clone needs no Three.js installation. For a full offline run, point
// VSK_THREE_PATH at a trusted classic script providing THREE.
test('all signs have bit-identical seeded attributes, unit normals and releasable meshes', async (t) => {
  let THREE;
  if (process.env.VSK_THREE_PATH) {
    THREE = runInNewContext(readFileSync(process.env.VSK_THREE_PATH, 'utf8') + '\n;THREE');
  } else {
    try {
      THREE = await import('three');
    } catch (e) {
      if (e.code !== 'ERR_MODULE_NOT_FOUND' || !e.message.includes("package 'three'")) throw e;
      return t.skip('Provide VSK_THREE_PATH or install three for real geometry checks');
    }
  }
  const originalDispose = THREE.BufferGeometry.prototype.dispose;
  const released = new WeakSet();
  let disposals = 0;
  t.mock.method(THREE.BufferGeometry.prototype, 'dispose', function () {
    assert.ok(!released.has(this));
    released.add(this);
    disposals++;
    return originalDispose.call(this);
  });
  const first = createZodiacSampler(THREE, { seed: 29 });
  const second = createZodiacSampler(THREE, { seed: 29 });
  const phases = new Set();
  for (const id of ZODIAC_IDS) {
    const prior = disposals;
    const a = first(id),
      b = second(id);
    assert.ok(disposals > prior && !released.has(a) && !released.has(b));
    assert.equal(a.userData.id, id);
    assert.ok(Number.isFinite(a.userData.peak) && a.userData.peak > 0);
    assert.ok(Number.isInteger(a.userData.phase));
    phases.add(a.userData.phase);
    assert.deepEqual(a.userData, b.userData);
    const count = a.attributes.position.count;
    assert.ok(count > 0);
    for (const [key, size] of Object.entries({ position: 3, normal: 3, style: 4, dust: 3, weights: 3 })) {
      const attr = a.attributes[key];
      assert.equal(attr.itemSize, size);
      assert.equal(attr.count, count);
      assert.ok(attr.array.every(Number.isFinite), id + ' ' + key);
      const bytes = (v) => Buffer.from(v.buffer, v.byteOffset, v.byteLength);
      assert.ok(bytes(attr.array).equals(bytes(b.attributes[key].array)), id + ' ' + key + ' seed replay');
    }
    const { normal, weights, style } = a.attributes;
    assert.ok(weights.array.every((v) => v === 0 || v === 1));
    for (let i = 0; i < count; i++) {
      const len = Math.hypot(normal.getX(i), normal.getY(i), normal.getZ(i));
      assert.ok(Math.abs(len - 1) < 1e-5, id + ' normal ' + i);
      assert.ok(style.getW(i) >= 1 && style.getW(i) <= 9);
    }
    a.dispose();
    b.dispose();
  }
  assert.equal(phases.size, 12);
  first.release();
  first.release();
  const rebuilt = first('aries'),
    reference = second('aries');
  assert.deepEqual(rebuilt.attributes.position.array, reference.attributes.position.array);
  first.dispose();
  second.dispose();
  assert.ok(!released.has(rebuilt) && !released.has(reference));
  rebuilt.dispose();
  reference.dispose();
});

function canvasMock(width = 320, height = 180) {
  const stack = [],
    images = [],
    labels = [],
    tiles = [];
  const noop = () => {};
  const ctx = {
    images,
    labels,
    tiles,
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    get depth() {
      return stack.length;
    },
    save() {
      stack.push([this.globalAlpha, this.globalCompositeOperation]);
    },
    restore() {
      assert.ok(stack.length);
      [this.globalAlpha, this.globalCompositeOperation] = stack.pop();
    },
    drawImage(tile, ...args) {
      assert.ok(args.every(Number.isFinite));
      images.push(args);
    },
    fillText(text) {
      labels.push(String(text));
    },
    createRadialGradient: () => ({ addColorStop: noop }),
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: noop,
    translate: noop,
    rotate: noop,
    scale: noop,
    beginPath: noop,
    moveTo: noop,
    lineTo: noop,
    quadraticCurveTo: noop,
    stroke: noop,
    ellipse: noop,
    fillRect: noop,
    arc: noop,
    fill: noop,
    setTransform: noop,
    resetTransform: noop,
    clearRect: noop,
  };
  const ownerDocument = {
    createElement() {
      const tile = canvasMock();
      tiles.push(tile);
      return tile;
    },
    createElementNS() {
      return { setAttribute: noop, getTotalLength: () => 100, getPointAtLength: (x) => ({ x, y: -x }) };
    },
  };
  const canvas = { width, height, ownerDocument, getContext: (kind) => (kind === '2d' ? ctx : {}) };
  ctx.canvas = canvas;
  return canvas;
}

test('the four widgets draw finite output, restore state and preserve their result contracts', () => {
  const x = canvasMock().getContext('2d');
  const fr = { x, W: 1080, H: 1920, t: 2.7 };
  for (const [draw, options, expected] of [
    [drawParticleHeart, { beat: 0.7 }, undefined],
    [drawBrakingRuler, { target: 75, progress: 0.5 }, 41],
    [drawBrakingRuler, { target: 99, progress: 1 }, 99],
    [drawParticleProfiles, { progress: 0.6, spark: 0.5 }, undefined],
    [drawAnamorphicEye, { closeUp: true, flare: 0.9 }, undefined],
  ]) {
    const before = x.images.length;
    assert.equal(draw(fr, options), expected);
    assert.ok(x.images.length > before);
    assert.equal(x.depth, 0);
    assert.equal(x.globalAlpha, 1);
    assert.equal(x.globalCompositeOperation, 'source-over');
  }
  assert.deepEqual(x.labels, ['41', 'cm', '99', 'cm']);
  assert.throws(() => drawParticleHeart(fr, { seed: 0.1 }), TypeError);
});

test('eye and flare use the same clamped radius and ignore invalid radii', () => {
  const draw = (radius) => {
    const x = canvasMock().getContext('2d');
    drawAnamorphicEye({ x, W: 1920, H: 1080 }, { radius, flare: 1 });
    assert.equal(x.depth, 0);
    return x.images;
  };
  for (const r of [0, -1, NaN, Infinity, -Infinity]) assert.deepEqual(draw(r), []);
  assert.deepEqual(draw(0.5), draw(6));
  assert.deepEqual(draw(1000), draw(151));
});

test('a context keeps the 16 most recent random tables across widget and theme switches', () => {
  const x = canvasMock().getContext('2d');
  const fr = { x, W: 1920, H: 1080, t: 3 };
  const draw = (seed) => drawBrakingRuler(fr, { seed, progress: 0.6 });
  const imul = Math.imul;
  let draws = 0;
  // Count LCG advances without keeping a per-call mock log for 200k+ advances.
  Math.imul = (a, b) => {
    if (a === 1664525) draws++;
    return imul(a, b);
  };
  try {
    draw(0);
    const perSeed = draws;
    assert.ok(perSeed > 0);
    for (let i = 1; i < 16; i++) draw(i);
    assert.equal(draws, 16 * perSeed);
    drawParticleHeart(fr, { seed: 0, theme: 'c' });
    drawParticleProfiles(fr, { seed: 2, theme: 'b' });
    draw(0);
    assert.equal(draws, 16 * perSeed);
    draw(16);
    draw(0);
    assert.equal(draws, 17 * perSeed);
    draw(1);
    assert.equal(draws, 18 * perSeed);
  } finally {
    Math.imul = imul;
  }
});

// Isolate only the sampling dependency for the engine test. The production
// renderer, shader uniforms, background, validation and disposal all run.
async function engineWithMockSampler() {
  const url = new URL('../styles/zodiac-particles/particle-engine.js?mock-sampler', import.meta.url);
  const entry = new URL('./index.js', url);
  const code =
    "export {createStarRandom} from '" + entry.href + "'; export const createZodiacSampler = host => host.sample;";
  const hooks = registerHooks({
    resolve(specifier, context, nextResolve) {
      if (context.parentURL === url.href && specifier === './models.js') {
        return { url: 'data:text/javascript,' + encodeURIComponent(code), shortCircuit: true };
      }
      return nextResolve(specifier, context);
    },
  });
  try {
    return (await import(url)).createZodiacParticleEngine;
  } finally {
    hooks.deregister();
  }
}

function mockThree() {
  const events = [];
  const noop = () => {};
  const sample = (id) => {
    if (!ZODIAC_IDS.includes(id)) throw new RangeError('Unknown sign');
    events.push('sample ' + id);
    return {
      attributes: { position: { count: 100 } },
      userData: { peak: 2, phase: 1 },
      dispose: () => events.push('geometry ' + id),
    };
  };
  sample.release = () => events.push('release');
  const THREE = {
    sample,
    events,
    ColorManagement: { enabled: false },
    Vector3: class {
      set(...rgb) {
        this.rgb = rgb;
      }
    },
    Scene: class {
      add(cloud) {
        this.cloud = cloud;
      }
      remove(cloud) {
        assert.equal(this.cloud, cloud);
        this.cloud = null;
      }
    },
    OrthographicCamera: class {
      position = {};
      updateProjectionMatrix() {}
    },
    ShaderMaterial: class {
      constructor(options) {
        Object.assign(this, options);
      }
      dispose() {
        events.push('material');
      }
    },
    Points: class {
      constructor(geometry, material) {
        Object.assign(this, { geometry, material });
      }
      rotation = { set: noop };
      position = { set: noop };
      scale = { setScalar: noop };
    },
    WebGLRenderer: class {
      setSize() {}
      setPixelRatio() {}
      render(scene) {
        THREE.last = scene.cloud;
        events.push('render');
      }
      dispose() {
        events.push('renderer');
      }
      forceContextLoss() {
        events.push('lost');
      }
    },
  };
  return THREE;
}

test('engine handles zero-size mounting, deterministic sRGB, sign changes and terminal disposal', async () => {
  const create = await engineWithMockSampler();
  const THREE = mockThree(),
    canvas = canvasMock(0, 180),
    background = canvasMock();
  assert.throws(() => createZodiacParticleEngine(THREE, { canvas, background: canvas }), TypeError);
  for (const size of [-1, NaN, Infinity])
    assert.throws(() => create(THREE, { canvas: canvasMock(300, size), background }), RangeError);
  const engine = create(THREE, { canvas, background });
  engine.render(0.3);
  engine.setSign('aries');
  engine.setTheme('c');
  assert.deepEqual(THREE.events, ['sample aries']);
  for (const bad of [0, -1, Infinity, NaN]) {
    for (const args of [
      [bad, 120],
      [120, bad],
      [120, 120, bad],
    ])
      assert.throws(() => engine.resize(...args), RangeError);
  }
  engine.resize(160, 90, 2);
  assert.deepEqual([background.width, background.height], [320, 180]);
  for (const pose of [{ zoom: 0 }, { yaw: NaN }, { pitch: Infinity }, { progress: NaN }])
    assert.throws(() => engine.render(1, pose), RangeError);
  assert.throws(() => engine.render(NaN), RangeError);
  for (const method of ['setForm', 'setSign', 'setTheme']) assert.throws(() => engine[method]('invalid'), RangeError);
  engine.setForm('solid');
  engine.render(0.2);
  const { uniforms, fragmentShader } = THREE.last.material;
  assert.equal(fragmentShader, ZODIAC_POINT_FRAGMENT_SHADER);
  assert.equal(uniforms.uBreath.value, 0);
  assert.deepEqual(uniforms.uBlue.value.rgb, [160 / 255, 122 / 255, 1]);
  engine.setSign('leo');
  engine.setSign('leo');
  engine.setForm('burst');
  engine.setTheme('a');
  engine.render(0.5, { progress: 0.42 });
  assert.equal(uniforms.uBurst.value, 0.42);
  assert.deepEqual(uniforms.uBlue.value.rgb, [64 / 255, 202 / 255, 250 / 255]);
  THREE.ColorManagement.enabled = true;
  engine.setTheme('b');
  engine.setTheme('a');
  engine.setForm('breath');
  engine.render(0.2);
  assert.equal(uniforms.uBurst.value, 0);
  assert.equal(uniforms.uBreath.value, 1);
  assert.deepEqual(uniforms.uBlue.value.rgb, [64 / 255, 202 / 255, 250 / 255]);
  const g = background.getContext('2d');
  assert.equal(g.depth, 0);
  assert.equal(g.tiles.length, 1);
  engine.dispose({ forceContextLoss: true });
  engine.dispose();
  for (const [method, args] of Object.entries({
    resize: [1, 1],
    render: [1],
    setSign: ['leo'],
    setTheme: ['a'],
    setForm: ['burst'],
  })) {
    assert.throws(() => engine[method](...args), /disposed/i);
  }
  assert.deepEqual([g.tiles[0].width, g.tiles[0].height], [0, 0]);
  assert.deepEqual(THREE.events, [
    'sample aries',
    'render',
    'sample leo',
    'geometry aries',
    'render',
    'render',
    'geometry leo',
    'material',
    'release',
    'renderer',
    'lost',
  ]);
  const idle = mockThree();
  create(idle, { canvas: canvasMock(320, 0), background }).dispose();
  assert.deepEqual(idle.events, ['sample aries', 'geometry aries', 'material', 'release', 'renderer']);
});
