import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createHumanoidRig, createHorseRig, createMountedRig, getSkeletonAnchorMap,
  HUMANOID_SKELETON, SKELETON_POSES, HORSE_GAITS,
} from '../styles/gewu-puppet/index.js';

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} vs ${b}`);
const treeText = (rig, frame) => JSON.stringify(rig.tree(frame));

test('nine ground/seated poses, two outfits and three ages have a seekable 20-bone body', () => {
  assert.equal(Object.keys(SKELETON_POSES).length, 9);
  assert.equal(HUMANOID_SKELETON.bones.length, 20);
  for (const pose of Object.keys(SKELETON_POSES)) for (const skin of ['armor','hanfu']) {
    for (const age of ['youth','adult','old']) {
      const actor = createHumanoidRig({ pose, skin, age, view:'side', flipX:true });
      const first = actor.sample(11);
      assert.equal(Object.keys(first.bones).length, 20);
      assert.deepEqual(getSkeletonAnchorMap(first).leftHand, first.bones.handL.origin);
      assert.match(treeText(actor, 26), /data-bone/);
      assert.deepEqual(actor.sample(11), first);
    }
  }
});

test('all four horse gaits lock planted feet; riding tracks saddle and actual grip', () => {
  assert.deepEqual(Object.keys(HORSE_GAITS), ['halt','walk','trot','gallop']);
  for (const gait of Object.keys(HORSE_GAITS)) {
    const horse = createHorseRig({ gait });
    const mounted = createMountedRig({ horse });
    let prev;
    for (let i = 0; i < 90; i++) {
      const h = horse.sample(i);
      const { mount, rider, hand, horse:steed } = mounted.sample(i * 2, 60);
      assert.deepEqual(steed, h);
      close(mount.e, h.saddle.x); close(mount.f, h.saddle.y);
      const palm = rider.bones.handL;
      const x = (palm.origin.x + palm.tip.x) / 2, y = (palm.origin.y + palm.tip.y) / 2;
      close(hand.x, mount.a*x + mount.c*y + mount.e);
      close(hand.y, mount.b*x + mount.d*y + mount.f);
      h.legs.forEach(({contact,sole},j) => {
        if (!contact) return;
        close(sole.y, 136);
        if (prev?.legs[j].contact) close(sole.x+h.travelX, prev.legs[j].sole.x+prev.travelX);
      });
      prev = h;
    }
  }
});

test('absolute gaitPlan survives random seeks, mirrors and separate gradient namespaces', () => {
  const horse = createHorseRig({gaitPlan:[{startSec:0,gait:'walk'},{startSec:1,gait:'gallop'}]});
  const rider = createHumanoidRig({skin:'armor', weapon:'lantern'});
  const a = createMountedRig({rider,horse}), b = createMountedRig({rider,horse,flipX:true});
  const first = treeText(a, 41);
  assert.match(first, /rein-grip/); assert.match(first, /stirrup/);
  assert.match(treeText(b, 13), /scale\(-1 1\)/);
  assert.deepEqual(a.sample(38), b.sample(38));
  assert.notEqual(a.sample(27).horse.speed, a.sample(75).horse.speed);
  assert.equal(treeText(a, 41), first);
  const ids = [...(first + treeText(b,41)).matchAll(/"id":"([^"]+)"/g)].map(m=>m[1]);
  assert.ok(ids.length > 10); assert.equal(new Set(ids).size, ids.length);
});

test('a standalone seated pose supports the far outfit', () => {
  const person = createHumanoidRig({pose:'ride', view:'side', detail:'far'});
  assert.ok(treeText(person, 18).includes('"data-detail":"far"'));
  assert.throws(() => createHumanoidRig({detail:'other'}), /detail/);
});

test('editing a shadow never affects later frames or another actor', () => {
  const shadow = (actor, frame) => actor.tree(frame).children[0].children.flat(Infinity)
    .find(node => node?.tag === 'ellipse');
  const horse = createHorseRig(), mounted = createMountedRig({horse});
  const original = shadow(horse, 18);
  const previous = original.attrs.opacity;
  original.attrs.opacity = 0;
  assert.equal(shadow(mounted, 23).attrs.opacity, previous);
  assert.equal(shadow(horse, 18).attrs.opacity, previous);
});

test('invalid inputs fail visibly, rather than returning a malformed SVG', () => {
  assert.throws(() => createMountedRig({horse:createHumanoidRig()}), /rider and horse/);
  assert.throws(() => createHorseRig({coat:'constructor'}), /coat/);
  assert.throws(() => createHorseRig({gait:'fast'}).sample(4), /gait/);
  assert.throws(() => createMountedRig().tree(2,0), /fps/);
  assert.throws(() => createHumanoidRig({scope:'a b'}), /scope/);
  assert.throws(() => createHumanoidRig({age:'child'}), /age/);
});
