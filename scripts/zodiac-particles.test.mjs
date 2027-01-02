import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import {
  ZODIAC_IDS,
  ZODIAC_THEMES,
  ZODIAC_FORMS,
  getZodiacTheme,
  createZodiacSampler,
  createZodiacParticleEngine,
  brakingProgress,
  drawBrakingRuler,
} from '../styles/zodiac-particles/index.js';
import { createStarRandom } from '../styles/zodiac-particles/models.js';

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
    assert.doesNotMatch(file, /^(?:three(?:\.min)?\.js)$|\.(?:mp4|png|wav)$/i);
    if (!file.endsWith('.js')) continue;
    const code = readFileSync(new URL(file, dir), 'utf8');
    assert.doesNotMatch(
      code,
      /Math\s*\.\s*random\s*\(|\b(?:window|globalThis|EPISODE|ranking|requestAnimationFrame)\b/,
    );
  }
});
