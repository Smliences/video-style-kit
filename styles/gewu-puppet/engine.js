// Generated from Gewu Rig 1.0.0 by scripts/export-gewu.cjs. Do not edit by hand.

// svg:tree
var fragment = /* @__PURE__ */ Symbol("fragment");
function element(tag, props, ...children) {
  if (tag === fragment) return children;
  if (typeof tag === "function") return tag(children.length ? { ...props, children } : props ?? {});
  const { key, ...attrs } = props ?? {};
  return { tag, attrs, children };
}

// src/character/skeleton/definition.ts
var t = (x = 0, y = 0, rotation = 0, scaleX = 1, scaleY = 1) => ({
  x,
  y,
  rotation,
  scaleX,
  scaleY
});
var bone = (id, parent, rest, length, zIndex) => ({
  id,
  parent,
  rest,
  length,
  zIndex
});
var HUMANOID_SKELETON = {
  id: "gewu-humanoid-v1",
  root: "root",
  bones: [
    bone("root", null, t(0, 0, 0), 0, 0),
    bone("pelvis", "root", t(), 0, 10),
    bone("spine", "pelvis", t(0, -10, -90), 50, 20),
    bone("chest", "spine", t(50, 0), 25, 30),
    bone("neck", "chest", t(25, 0), 12, 40),
    bone("head", "neck", t(12, 0), 36, 90),
    // L/R are screen sides in the unmirrored front view. The chest points up,
    // so -90° and +90° relative to it point left and right respectively.
    bone("clavicleL", "chest", t(15, 0, -90), 25, 35),
    bone("upperArmL", "clavicleL", t(25, 0, -74), 36, 45),
    bone("forearmL", "upperArmL", t(36, 0, -12), 32, 55),
    bone("handL", "forearmL", t(32, 0), 14, 65),
    bone("clavicleR", "chest", t(15, 0, 90), 25, 36),
    bone("upperArmR", "clavicleR", t(25, 0, 74), 36, 46),
    bone("forearmR", "upperArmR", t(36, 0, 12), 32, 56),
    bone("handR", "forearmR", t(32, 0), 14, 66),
    bone("thighL", "pelvis", t(-12, 0, 98), 48, 15),
    bone("shinL", "thighL", t(48, 0, -12), 44, 16),
    bone("footL", "shinL", t(44, 0, 94), 18, 17),
    bone("thighR", "pelvis", t(12, 0, 82), 48, 14),
    bone("shinR", "thighR", t(48, 0, 12), 44, 16),
    bone("footR", "shinR", t(44, 0, -94), 18, 17)
  ]
};
var pose = (bones, ik) => ({ bones, ik });
var SKELETON_POSES = {
  ride: pose({
    spine: { rotation: -80 },
    neck: { rotation: -7 },
    head: { rotation: -2 },
    upperArmL: { rotation: -99 },
    forearmL: { rotation: -81 },
    upperArmR: { rotation: 84 },
    forearmR: { rotation: -87 },
    thighL: { rotation: 52 },
    shinL: { rotation: 64 },
    thighR: { rotation: 46 },
    shinR: { rotation: 67 }
  }),
  stand: pose({}),
  walk: pose({
    root: { y: 4 },
    spine: { rotation: -86 },
    neck: { rotation: -3 },
    upperArmL: { rotation: -73 },
    forearmL: { rotation: -20 },
    upperArmR: { rotation: 72 },
    forearmR: { rotation: -18 },
    thighL: { rotation: 64 },
    shinL: { rotation: 28 },
    thighR: { rotation: 92 },
    shinR: { rotation: 18 }
  }),
  run: pose({
    root: { y: 6 },
    spine: { rotation: -75 },
    neck: { rotation: -10 },
    upperArmL: { rotation: -50 },
    forearmL: { rotation: -74 },
    upperArmR: { rotation: 64 },
    forearmR: { rotation: -72 },
    thighL: { rotation: 38 },
    shinL: { rotation: 62 },
    thighR: { rotation: 92 },
    shinR: { rotation: 54 }
  }),
  sword_ready: pose({
    spine: { rotation: -94 },
    chest: { rotation: 3 },
    upperArmL: { rotation: -54 },
    forearmL: { rotation: -52 },
    upperArmR: { rotation: 50 },
    forearmR: { rotation: -75 },
    handR: { rotation: -12 },
    thighL: { rotation: 108 },
    thighR: { rotation: 72 }
  }),
  needle_strike: pose({
    spine: { rotation: -82 },
    chest: { rotation: -3 },
    neck: { rotation: -4 },
    upperArmL: { rotation: -48 },
    forearmL: { rotation: -30 },
    upperArmR: { rotation: -5 },
    forearmR: { rotation: -9 },
    thighL: { rotation: 109 },
    thighR: { rotation: 70 }
  }),
  arms_open: pose({
    upperArmL: { rotation: -14 },
    forearmL: { rotation: 22 },
    handL: { rotation: 8 },
    upperArmR: { rotation: 14 },
    forearmR: { rotation: -22 },
    handR: { rotation: -8 }
  }),
  kneel: pose({
    root: { y: 43 },
    spine: { rotation: -83 },
    head: { rotation: 12 },
    upperArmL: { rotation: -82 },
    forearmL: { rotation: -32 },
    upperArmR: { rotation: 82 },
    forearmR: { rotation: 32 },
    thighL: { rotation: 104 },
    shinL: { rotation: 75 },
    thighR: { rotation: 76 },
    shinR: { rotation: -75 }
  }),
  back_hero: pose({
    upperArmL: { rotation: -62 },
    upperArmR: { rotation: 62 },
    head: { rotation: -5 }
  })
};
function freezeTree(value) {
  if (value && typeof value === "object") {
    for (const child of Object.values(value)) freezeTree(child);
    Object.freeze(value);
  }
  return value;
}
freezeTree(HUMANOID_SKELETON);
freezeTree(SKELETON_POSES);
var BONE_IDS = Object.freeze(HUMANOID_SKELETON.bones.map((item) => item.id));
var HUMANOID_PARENTS = Object.freeze(
  Object.fromEntries(HUMANOID_SKELETON.bones.map((item) => [item.id, item.parent]))
);
var welded = /* @__PURE__ */ new Set([
  "chest",
  "neck",
  "head",
  "upperArmL",
  "forearmL",
  "handL",
  "upperArmR",
  "forearmR",
  "handR",
  "shinL",
  "footL",
  "shinR",
  "footR"
]);
var isWelded = (id) => welded.has(id);

// src/character/skeleton/math.ts
var IDENTITY_MATRIX = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
function degToRad(degrees2) {
  return degrees2 * Math.PI / 180;
}
function normalizeDegrees(degrees2) {
  let value = degrees2 % 360;
  if (value > 180) value -= 360;
  if (value < -180) value += 360;
  return value;
}
function lerpNumber(a, b, amount) {
  return a + (b - a) * amount;
}
function lerpTransform(a, b, amount) {
  return {
    x: lerpNumber(a.x, b.x, amount),
    y: lerpNumber(a.y, b.y, amount),
    rotation: a.rotation + normalizeDegrees(b.rotation - a.rotation) * amount,
    scaleX: lerpNumber(a.scaleX, b.scaleX, amount),
    scaleY: lerpNumber(a.scaleY, b.scaleY, amount)
  };
}
function transformToMatrix(transform) {
  const angle = degToRad(transform.rotation);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    a: cos * transform.scaleX,
    b: sin * transform.scaleX,
    c: -sin * transform.scaleY,
    d: cos * transform.scaleY,
    e: transform.x,
    f: transform.y
  };
}
function multiplyMatrix(parent, local) {
  return {
    a: parent.a * local.a + parent.c * local.b,
    b: parent.b * local.a + parent.d * local.b,
    c: parent.a * local.c + parent.c * local.d,
    d: parent.b * local.c + parent.d * local.d,
    e: parent.a * local.e + parent.c * local.f + parent.e,
    f: parent.b * local.e + parent.d * local.f + parent.f
  };
}
function applyMatrix(matrix, point) {
  return {
    x: matrix.a * point.x + matrix.c * point.y + matrix.e,
    y: matrix.b * point.x + matrix.d * point.y + matrix.f
  };
}
function toLocalPoint(m, point) {
  const det = m.a * m.d - m.b * m.c;
  if (Math.abs(det) < 1e-10) throw new Error("Cannot invert a singular bone transform");
  const dx = point.x - m.e, dy = point.y - m.f;
  return { x: (m.d * dx - m.c * dy) / det, y: (m.a * dy - m.b * dx) / det };
}
function matrixRotation(matrix) {
  return Math.atan2(matrix.b, matrix.a) * (180 / Math.PI);
}
function matrixToSvg(matrix) {
  return `matrix(${matrix.a.toFixed(5)} ${matrix.b.toFixed(5)} ${matrix.c.toFixed(5)} ${matrix.d.toFixed(5)} ${matrix.e.toFixed(3)} ${matrix.f.toFixed(3)})`;
}

// src/character/skeleton/locomotion.ts
var tau = 2 * Math.PI;
var ground = 91;
var fraction = (n) => {
  const phase = n - Math.floor(n);
  return phase < 1e-12 || phase > 1 - 1e-12 ? 0 : phase;
};
function planSteps(locals, run, side, t2, seed, still) {
  const { root, pelvis } = locals;
  for (const node of [root, pelvis]) {
    if (node.rotation !== 0 || node.scaleX !== 1 || node.scaleY !== 1) {
      throw new Error("Walk/run need unrotated, unit-scale root and pelvis; apply mirror/scale at the viewport");
    }
  }
  const legs = ["L", "R"].map((s) => {
    const hip = locals[`thigh${s}`], shin = locals[`shin${s}`], foot = locals[`foot${s}`];
    if (shin.scaleX !== shin.scaleY) throw new Error(`Walk/run need uniform scale at shin${s}; vary segment length instead`);
    const a = shin.x * hip.scaleX, b = foot.x * hip.scaleX * shin.scaleX;
    if (Math.min(a, b) < 0.32 * (a + b) || a + b < 55 || a + b > 140) {
      throw new Error(`Unsupported walk/run leg proportions at thigh${s}: ${a} + ${b}`);
    }
    return { s, hip, length: a + b, minimum: Math.abs(a - b) };
  });
  const length = Math.min(legs[0].length, legs[1].length);
  const ratio = length / 92;
  const hz = (run ? 8.2 : 4.2) / tau;
  const phase = fraction(t2 * hz + seed / tau);
  const duty = run ? 0.36 : 0.56;
  const stride2 = ratio * (side ? run ? 156 : 86 : 26);
  const speed2 = still ? 0 : stride2 * hz;
  const cycle = Math.cos(tau * phase);
  locals.spine.rotation += cycle * (run ? 2.2 : 1.3);
  locals.head.rotation -= cycle * 1.2;
  const load = 0.5 + 0.5 * Math.cos(2 * tau * (phase - duty / 2));
  const compression = run ? 3 + 8 * load : 6 - 3 * load;
  root.y = ground - length + ratio * compression - pelvis.y;
  const targets = [];
  const contacts = { ground, phase, travelX: t2 * speed2, speed: speed2, leftContact: false, rightContact: false };
  for (const { s, hip, length: radius } of legs) {
    const left = s === "L";
    const p = fraction(phase + (left ? 0 : 0.5));
    const contact = p <= duty + 1e-12;
    const u = contact ? 0 : (p - duty) / (1 - duty);
    const dx = stride2 * (duty / 2 - p + u * u * (3 - 2 * u));
    const lift = ratio * (run ? 31 : 13) * Math.sin(Math.PI * u) ** 2;
    const target = { x: root.x + pelvis.x + hip.x + dx, y: ground - lift };
    const low = target.y - Math.sqrt((radius - 1.2 * ratio) ** 2 - dx * dx) - hip.y - pelvis.y;
    const delta = low - root.y;
    if (delta > -1) root.y += delta >= 1 ? delta : (delta + 1) ** 2 / 4;
    targets.push({ chain: [`thigh${s}`, `shin${s}`], bendDirection: !side && left ? -1 : 1, target });
    contacts[left ? "leftContact" : "rightContact"] = contact;
    const swing = left ? cycle : -cycle;
    locals[`upperArm${s}`].rotation += swing * (run ? 38 : 23);
    locals[`forearm${s}`].rotation += swing * (run ? 12 : 7);
  }
  for (const [i, { hip, minimum, length: length2 }] of legs.entries()) {
    const { x, y } = targets[i].target;
    const distance = Math.hypot(x - root.x - pelvis.x - hip.x, y - root.y - pelvis.y - hip.y);
    if (!(distance > minimum && distance < length2)) throw new Error(`Unreachable leg path at ${targets[i].chain[0]}`);
  }
  return { targets, contacts };
}
function describeSteps(bones, side, track) {
  const { phase = 0, travelX = 0, speed: speed2 = 0 } = track ?? {};
  const foot = (left2) => {
    const bone2 = left2 ? bones.footL : bones.footR;
    const shin = left2 ? bones.shinL : bones.shinR;
    const sole = applyMatrix(bone2.worldMatrix, { x: bone2.length / 3, y: 7 * shin.rest.scaleY / shin.local.scaleY * (left2 && !side ? -1 : 1) });
    const target = { ...bone2.origin };
    const contact = !!track && (left2 ? track.leftContact : track.rightContact) && Math.abs(target.y - track.ground) < 1e-6;
    return { contact, phase: fraction(phase + (left2 ? 0 : 0.5)), target, sole, worldX: target.x + travelX, worldY: target.y };
  };
  const left = foot(true), right = foot(false);
  return {
    ground: track?.ground ?? ground,
    phase,
    travelX,
    speed: speed2,
    left,
    right,
    leftContact: left.contact,
    rightContact: right.contact,
    airborne: !!track && !left.contact && !right.contact
  };
}

// src/character/skeleton/runtime.ts
var clamp = (n, low, high) => Math.max(low, Math.min(high, n));
var degrees = (radians) => radians * 180 / Math.PI;
function validateJoint(id, local, parentLength) {
  const { x, y, rotation, scaleX, scaleY } = local;
  if (![x, y, rotation, scaleX, scaleY].every(Number.isFinite) || !scaleX || !scaleY) {
    throw new Error(`Invalid transform at ${id}: need finite x, y, rotation and nonzero scales`);
  }
  if (isWelded(id) && (x !== parentLength || y !== 0)) throw new Error(`${id} must attach at (${parentLength}, 0)`);
  if (/^(upperArm|thigh)/.test(id) && (scaleX <= 0 || scaleX !== scaleY) || /^(forearm|shin)/.test(id) && scaleX <= 0) throw new Error(`Invalid IK scale at ${id}`);
}
var presetViews = /* @__PURE__ */ new Map();
function prepare(def, side) {
  const cached = def === HUMANOID_SKELETON && presetViews.get(side);
  if (cached) return cached;
  if (!def.id?.trim()) throw new Error("Humanoid definition needs an id");
  if (def.root !== "root") throw new Error('Humanoid root must be "root"');
  const byId = /* @__PURE__ */ new Map();
  for (const bone2 of def.bones) {
    if (!BONE_IDS.includes(bone2.id)) throw new Error(`Unknown humanoid bone: ${bone2.id}`);
    if (byId.has(bone2.id)) throw new Error(`Duplicate bone: ${bone2.id}`);
    if (!bone2.rest || !Number.isFinite(bone2.length) || !Number.isFinite(bone2.zIndex) || bone2.length < 0 || bone2.length === 0 && bone2.id !== "root" && bone2.id !== "pelvis") {
      throw new Error(`Invalid rest, length or zIndex: ${bone2.id}`);
    }
    if (bone2.id === def.root !== (bone2.parent === null) || bone2.parent !== null && !BONE_IDS.includes(bone2.parent)) {
      throw new Error(`Invalid root or parent at ${bone2.id}`);
    }
    byId.set(bone2.id, bone2);
  }
  const sorted = [];
  const visiting = /* @__PURE__ */ new Set();
  const done = /* @__PURE__ */ new Set();
  const visit = (id) => {
    if (done.has(id)) return;
    if (visiting.has(id)) throw new Error(`Skeleton cycle at ${id}`);
    const bone2 = byId.get(id);
    if (!bone2) throw new Error(`Missing humanoid bone: ${id}`);
    visiting.add(id);
    if (bone2.parent) visit(bone2.parent);
    visiting.delete(id);
    done.add(id);
    sorted.push(bone2);
  };
  BONE_IDS.forEach(visit);
  const bones = sorted.map((b) => {
    const { id, parent } = b;
    if (parent !== HUMANOID_PARENTS[id]) throw new Error(`${id}.parent must be ${HUMANOID_PARENTS[id]}`);
    validateJoint(id, b.rest, parent ? byId.get(parent).length : void 0);
    const rest = { ...b.rest };
    let length = b.length;
    if (side && (id.startsWith("upperArm") || id.startsWith("thigh"))) rest.x *= 0.2;
    if (side && id.startsWith("clavicle")) length *= 0.2;
    return Object.freeze({ ...b, rest: Object.freeze(rest), length });
  });
  const view = Object.freeze({ ...def, bones: Object.freeze(bones) });
  if (def === HUMANOID_SKELETON) presetViews.set(side, view);
  return view;
}
function computeWorld(bones, locals) {
  const out = {};
  for (const b of bones) {
    const local = locals[b.id];
    const matrix = transformToMatrix(local);
    const worldMatrix = b.parent ? multiplyMatrix(out[b.parent].worldMatrix, matrix) : matrix;
    out[b.id] = {
      ...b,
      local,
      worldMatrix,
      worldRotation: matrixRotation(worldMatrix),
      origin: { x: worldMatrix.e, y: worldMatrix.f },
      tip: applyMatrix(worldMatrix, { x: b.length, y: 0 })
    };
  }
  return out;
}
function matrixAt(locals, id) {
  if (!id) return IDENTITY_MATRIX;
  return multiplyMatrix(matrixAt(locals, HUMANOID_PARENTS[id]), transformToMatrix(locals[id]));
}
function solveIK(bones, locals, targets) {
  for (const constraint of targets) {
    const { chain: [a, b], target, space, bendDirection = 1, weight = 1, footAngleSpace = "local" } = constraint;
    const upper = bones.find((bone2) => bone2.id === a), lower = bones.find((bone2) => bone2.id === b);
    if (!upper || !lower || lower.parent !== a || upper.length <= 0 || lower.length <= 0 || locals[b].x !== upper.length || locals[b].y !== 0 || locals[a].scaleX <= 0 || locals[a].scaleX !== locals[a].scaleY || locals[b].scaleX <= 0) {
      throw new Error(`IK needs a contiguous, positive-length, uniformly scaled chain: ${a} → ${b}`);
    }
    if (![target.x, target.y, weight].every(Number.isFinite)) throw new Error("Non-finite IK target or weight");
    if (space !== void 0 && !BONE_IDS.includes(space)) throw new Error(`Unknown IK target space: ${space}`);
    if (bendDirection !== 1 && bendDirection !== -1) throw new Error("Invalid IK bendDirection");
    const absolute = space ? applyMatrix(matrixAt(locals, space), target) : target;
    const goal = toLocalPoint(matrixAt(locals, upper.parent), absolute);
    const x = goal.x - locals[a].x, y = goal.y - locals[a].y;
    const upperScale = locals[a].scaleX;
    const A = upper.length * upperScale;
    const B = lower.length * upperScale * locals[b].scaleX;
    const reach = clamp(Math.hypot(x, y), Math.abs(A - B), A + B);
    const elbow = bendDirection * Math.acos(clamp((reach * reach - A * A - B * B) / (2 * A * B), -1, 1));
    const shoulder = Math.atan2(y, x) - Math.atan2(B * Math.sin(elbow), A + B * Math.cos(elbow));
    const k = clamp(weight, 0, 1);
    locals[a].rotation += k * normalizeDegrees(degrees(shoulder) - locals[a].rotation);
    locals[b].rotation += k * normalizeDegrees(degrees(elbow) - locals[b].rotation);
    let angle = constraint.footAngle ?? constraint.lockFootAngle;
    if (angle !== void 0) {
      if (b !== "shinL" && b !== "shinR" || !Number.isFinite(angle) || !["local", "world"].includes(footAngleSpace)) {
        throw new Error("Foot angle lock needs a leg IK, finite angle and local or world space");
      }
      const foot = locals[b === "shinL" ? "footL" : "footR"];
      if (footAngleSpace === "world") {
        const m = matrixAt(locals, b), rad = angle * Math.PI / 180;
        const axis = toLocalPoint({ ...m, e: 0, f: 0 }, { x: Math.cos(rad), y: Math.sin(rad) });
        angle = degrees(Math.atan2(axis.y, axis.x)) + (foot.scaleX < 0 ? 180 : 0);
      }
      foot.rotation += k * normalizeDegrees(angle - foot.rotation);
    }
  }
}
function sampleClip(definition, pose2, motion, custom) {
  const { bones } = definition;
  if (!Object.hasOwn(SKELETON_POSES, pose2)) throw new Error(`Unknown skeleton pose: ${pose2}`);
  const base = SKELETON_POSES[pose2];
  const frame = motion.staticPose ? 0 : motion.frame, t2 = frame / motion.fps, seed = motion.seed ?? 1;
  if (custom && (!custom.id?.trim() || typeof custom.sample !== "function")) throw new Error("Invalid skeleton clip");
  const patch = custom?.sample({ frame, fps: motion.fps, timeSec: t2, seed, pose: pose2, view: motion.view ?? "front", base, definition });
  if (custom && !patch?.bones) throw new Error(`Missing bones in clip ${custom.id}`);
  if (patch) for (const id of Object.keys(patch.bones)) {
    if (!BONE_IDS.includes(id)) throw new Error(`Unknown clip bone ${id}`);
  }
  const locals = {};
  for (const b of bones) {
    const change = patch?.bones[b.id];
    const local = locals[b.id] = { ...b.rest, ...base.bones[b.id], ...change };
    if (change) validateJoint(b.id, local, b.rest.x);
  }
  let contacts;
  const side = motion.view === "side";
  if (side && pose2 === "kneel") {
    locals.thighL.rotation = locals.thighR.rotation = 76;
    locals.shinL.rotation = locals.shinR.rotation = 103;
  } else if (pose2 === "kneel") {
    for (const s of ["L", "R"]) {
      const thigh = locals[`thigh${s}`], shin = locals[`shin${s}`];
      const projection = Math.sin((thigh.rotation + shin.rotation) * Math.PI / 180);
      if (!(projection > 1e-6)) throw new Error(`Invalid kneel projection at shin${s}: leg folds beyond the projection plane`);
      shin.rotation = 90 - thigh.rotation;
      shin.scaleX *= projection;
      shin.scaleY *= projection;
    }
  }
  if (pose2 === "walk" || pose2 === "run") {
    const steps = planSteps(locals, pose2 === "run", side, t2, seed, !!motion.staticPose);
    solveIK(bones, locals, steps.targets);
    contacts = steps.contacts;
  }
  let eyeOpen = 1, clothWind = 0;
  if (!motion.staticPose) {
    const riding = pose2 === "ride";
    const cycle = t2 * 2 * Math.PI / 12;
    const breath = Math.sin((riding ? cycle * 4 : t2 * 2.1) + seed * 1.7);
    const wind = Math.sin((riding ? cycle * 6 : t2 * 3.1) + seed * 2.3);
    clothWind = wind * 4 + Math.cos((riding ? cycle * 10 : t2 * 5.2) + seed) * 1.6;
    const blinkPeriod = riding ? 4 : 3.8;
    const phase = (t2 + seed * 1.23) / blinkPeriod;
    const blink = Math.min(1, Math.abs(phase - Math.round(phase)) * blinkPeriod / 0.09);
    eyeOpen = 0.08 + 0.92 * Math.sin(blink * Math.PI / 2) ** 2;
    if (!contacts) {
      locals.spine.y -= breath * 0.95;
      locals.spine.rotation += breath * 0.75;
      locals.chest.rotation -= breath * 0.3;
      locals.neck.rotation -= breath * 0.35;
      locals.head.rotation -= breath * 0.65;
    }
    locals.handL.rotation += wind * 2.2;
    locals.handR.rotation -= wind * 2.2;
  }
  for (const s of ["L", "R"]) {
    const heading = !side && s === "L" ? 180 : 0;
    if (patch?.bones[`foot${s}`]?.rotation === void 0) {
      locals[`foot${s}`].rotation = heading - locals[`thigh${s}`].rotation - locals[`shin${s}`].rotation;
    }
  }
  const ik = patch?.ik ?? base.ik;
  if (ik) solveIK(bones, locals, ik);
  if (patch?.contacts) {
    const c = patch.contacts;
    if (![c.ground, c.phase, c.speed, c.travelX].every(Number.isFinite) || c.phase < 0 || c.phase >= 1 || typeof c.leftContact !== "boolean" || typeof c.rightContact !== "boolean") throw new Error(`Invalid contacts in clip ${custom?.id}`);
    contacts = motion.staticPose ? { ...c, speed: 0 } : c;
  }
  return { locals, eyeOpen, wind: clothWind, contacts };
}
function sameStep(a, b) {
  const first = a.contacts, second = b.contacts;
  if (!first || !second || first.phase !== second.phase || first.ground !== second.ground || first.leftContact !== second.leftContact || first.rightContact !== second.rightContact || first.speed !== second.speed || first.travelX !== second.travelX) return false;
  for (const id of ["root", "pelvis", "thighL", "shinL", "footL", "thighR", "shinR", "footR"]) {
    const x = a.locals[id], y = b.locals[id];
    if (x.x !== y.x || x.y !== y.y || x.rotation !== y.rotation || x.scaleX !== y.scaleX || x.scaleY !== y.scaleY) return false;
  }
  return true;
}
function evaluateSkeleton(definition = HUMANOID_SKELETON, motion) {
  if (!Number.isFinite(motion.fps) || motion.fps <= 0 || !Number.isFinite(motion.frame)) {
    throw new Error("Rig needs a finite frame and positive fps");
  }
  if (![motion.seed ?? 1, motion.poseBlend ?? 0].every(Number.isFinite)) throw new Error("Invalid seed or poseBlend");
  const timeSec = motion.frame / motion.fps;
  if (!Number.isFinite(timeSec)) throw new Error("Rig time must be finite");
  const side = motion.view === "side", view = prepare(definition, side);
  const { bones } = view;
  const k = clamp(motion.poseBlend ?? 0, 0, 1);
  const pose2 = motion.clip?.base ?? motion.pose;
  const next = motion.blendToClip?.base ?? motion.blendToPose;
  const clip = next && k === 1 ? sampleClip(view, next, motion, motion.blendToClip) : sampleClip(view, pose2, motion, motion.clip);
  const { locals } = clip;
  if (next && k > 0 && k < 1) {
    const target = sampleClip(view, next, motion, motion.blendToClip);
    if (!sameStep(clip, target)) clip.contacts = void 0;
    const other = target.locals;
    clip.wind += k * (target.wind - clip.wind);
    clip.eyeOpen += k * (target.eyeOpen - clip.eyeOpen);
    const support = (values) => {
      const world2 = computeWorld(bones, values);
      return Math.max(world2.footL.origin.y, world2.footR.origin.y);
    };
    const floor = (1 - k) * support(locals) + k * support(other);
    for (const { id } of bones) {
      const local = locals[id] = lerpTransform(locals[id], other[id], k);
      if (!local.scaleX || !local.scaleY) throw new Error(`Singular blend scale at ${id}`);
    }
    locals.root.y += floor - support(locals);
  }
  if (motion.ik) solveIK(bones, locals, motion.ik);
  const world = computeWorld(bones, locals);
  const ground2 = Math.max(world.footL.origin.y, world.footR.origin.y);
  const dynamics = {
    kneel: (pose2 === "kneel" ? 1 - k : 0) + ((next ?? pose2) === "kneel" ? k : 0),
    eyeOpen: clip.eyeOpen,
    wind: clip.wind,
    hemDrop: Math.max(12, ground2 - world.pelvis.origin.y - 11),
    hemSpread: Math.abs(world.footL.origin.x - world.footR.origin.x) * 0.32
  };
  return {
    definition: view,
    sourceDefinition: definition,
    bones: world,
    frame: motion.frame,
    timeSec,
    dynamics,
    locomotion: describeSteps(world, side, clip.contacts)
  };
}
function getBonePoint(skeleton, bone2, distance = 0) {
  return applyMatrix(skeleton.bones[bone2].worldMatrix, { x: distance, y: 0 });
}
function getSkeletonAnchorMap(skeleton) {
  return {
    head: getBonePoint(skeleton, "head"),
    chest: getBonePoint(skeleton, "chest"),
    leftShoulder: getBonePoint(skeleton, "upperArmL"),
    rightShoulder: getBonePoint(skeleton, "upperArmR"),
    leftHand: getBonePoint(skeleton, "handL"),
    rightHand: getBonePoint(skeleton, "handR"),
    leftFoot: getBonePoint(skeleton, "footL"),
    rightFoot: getBonePoint(skeleton, "footR")
  };
}

// src/character/skeleton/binding.ts
var weapons = {
  none: true,
  long_sword: true,
  embroidery_needle: true,
  spear: true,
  lantern: true,
  folding_fan: true
};
function positiveScale(n, field) {
  if (!Number.isFinite(n) || n <= 0) throw new Error(`${field} must be finite and positive`);
  return n;
}
function validateBodyScale(body, owner = "rig") {
  positiveScale(body?.height, `${owner}.bodyScale.height`);
  positiveScale(body?.shoulder, `${owner}.bodyScale.shoulder`);
}
function checkHandProp(prop, mounted) {
  if (!prop) return;
  if (!prop.id?.trim() || !prop.Art || prop.orientation !== void 0 && prop.orientation !== "upright" && !Number.isFinite(prop.orientation)) {
    throw new Error("Invalid hand prop: expected id, Art, and a finite angle or upright");
  }
  const target = prop.mounted?.wrist;
  if (mounted && (!target || !Number.isFinite(target.x) || !Number.isFinite(target.y))) {
    throw new Error(`Prop ${prop.id} requires a finite mounted.wrist target for riding`);
  }
}
function uprightAtHand(rig, mount) {
  const hand = rig.bones.handR.worldMatrix;
  const m = mount ? multiplyMatrix(mount, hand) : hand;
  const sign = m.a * m.d - m.b * m.c < 0 ? -1 : 1;
  return Math.atan2(m.c * sign, m.a * sign) * 180 / Math.PI;
}
function resolveRigSpec({ spec, ageStage = "prime", weaponOverride }) {
  const age = spec.ageVariants?.[ageStage];
  const old = ageStage === "old";
  validateBodyScale(spec.bodyScale, spec.id);
  const heightScale = positiveScale(age?.heightScale ?? 1, `${spec.id}.ageVariants.${ageStage}.heightScale`);
  const bodyScale = { ...spec.bodyScale, height: spec.bodyScale.height * heightScale };
  validateBodyScale(bodyScale, spec.id);
  const weapon = weaponOverride ?? spec.slots.weapon;
  if (!Object.prototype.hasOwnProperty.call(weapons, weapon)) throw new Error(`${spec.id}: unsupported weapon ${weapon}; use handProp for custom art`);
  return {
    ...spec,
    bodyScale,
    palette: { ...spec.palette, hair: age?.hair ?? (old ? "#E5E7EB" : spec.palette.hair) },
    slots: { ...spec.slots, hair: age?.hairStyle ?? spec.slots.hair, beard: age?.beard ?? (old ? "long_white" : spec.slots.beard), weapon }
  };
}

// src/character/skeleton/SkeletalRig.tsx
var BoneLayer = ({ rig, bone: bone2, children, className, opacity }) => /* @__PURE__ */ element("g", { "data-bone": bone2, className, opacity, transform: matrixToSvg(rig.bones[bone2].worldMatrix) }, children);
var BoundSkin = ({ skin: Skin, ...props }) => /* @__PURE__ */ element(Skin, { ...props });
var debugColor = (id) => {
  if (id.includes("Arm") || id.includes("hand") || id.includes("clavicle")) return "#67E8F9";
  if (id.includes("thigh") || id.includes("shin") || id.includes("foot")) return "#A7F3D0";
  if (id === "head" || id === "neck") return "#FDE68A";
  return "#C4B5FD";
};
var SkeletonDebugArt = ({ rig, showLabels = false, showAxes = false, showGround = false }) => /* @__PURE__ */ element("g", { "data-skeleton-id": rig.definition.id, pointerEvents: "none" }, showGround && /* @__PURE__ */ element("line", { x1: -145, y1: rig.locomotion.ground, x2: 145, y2: rig.locomotion.ground, stroke: "#FDE68A", strokeWidth: 0.8, strokeDasharray: "3 4", opacity: 0.55 }), Object.values(rig.bones).map((bone2) => {
  const color = debugColor(bone2.id);
  const key = bone2.id === "root" || bone2.id === "pelvis" || bone2.id === "chest" || bone2.id === "head";
  return /* @__PURE__ */ element("g", { key: bone2.id, "data-bone": bone2.id }, bone2.length > 0 && /* @__PURE__ */ element("g", { transform: matrixToSvg(bone2.worldMatrix) }, /* @__PURE__ */ element("line", { x1: 0, y1: 0, x2: bone2.length, y2: 0, stroke: "#0B1020", strokeWidth: 5.2, strokeLinecap: "round", opacity: 0.72 }), /* @__PURE__ */ element("line", { x1: 0, y1: 0, x2: bone2.length, y2: 0, stroke: color, strokeWidth: 2.6, strokeLinecap: "round" }), /* @__PURE__ */ element("circle", { cx: 0, cy: 0, r: key ? 4.2 : 2.7, fill: "#0B1020", stroke: color, strokeWidth: 1.1 }), /* @__PURE__ */ element("circle", { cx: bone2.length, cy: 0, r: key ? 3.2 : 2.1, fill: color, stroke: "#0B1020", strokeWidth: 0.9 }), showAxes && /* @__PURE__ */ element(fragment, null, /* @__PURE__ */ element("line", { x1: bone2.length * 0.55, y1: -5, x2: bone2.length * 0.55, y2: 5, stroke: color, strokeWidth: 0.7, opacity: 0.7 }), /* @__PURE__ */ element("text", { x: bone2.length * 0.5, y: -5, textAnchor: "middle", fill: "#FFF7DA", fontSize: 4.8, fontFamily: "monospace" }, "+X"))), bone2.length === 0 && /* @__PURE__ */ element("circle", { cx: bone2.origin.x, cy: bone2.origin.y, r: 5, fill: "#0B1020", stroke: color, strokeWidth: 1.3 }), showLabels && /* @__PURE__ */ element("text", { x: bone2.tip.x + 3, y: bone2.tip.y - 3, fill: "#FFF7DA", fontSize: 5.2, fontFamily: "monospace", opacity: 0.9 }, bone2.id));
}));
var DebugSkeletonSkin = ({ rig }) => /* @__PURE__ */ element(SkeletonDebugArt, { rig, showAxes: true });
var SkeletalFrame = ({
  scope,
  sampleOnly,
  frame,
  fps,
  spec,
  skin: Skin,
  definition = HUMANOID_SKELETON,
  clip,
  blendToClip,
  handProp,
  detail,
  pose: pose2 = clip?.base ?? "stand",
  blendToPose = blendToClip?.base,
  poseBlend,
  view = "front",
  expression = "calm",
  mouthOpen = 0,
  flipX = false,
  scale = 1,
  rimColor = "#FDE68A",
  staticPose,
  seed = 1,
  debug,
  style,
  ageStage = "prime",
  weaponOverride,
  ik
}) => {
  const idPrefix = `gewu_${scope}`;
  positiveScale(scale, "scale");
  const rig = evaluateSkeleton(definition, { pose: pose2, blendToPose, clip, blendToClip, poseBlend, frame, fps, seed, staticPose, view, ik });
  checkHandProp(handProp, false);
  const effective = resolveRigSpec({ spec, ageStage, weaponOverride: handProp ? "none" : weaponOverride });
  if (sampleOnly) return rig;
  const blend = poseBlend ?? 0;
  const from = clip?.base ?? pose2, to = blendToClip?.base ?? blendToPose;
  const skinPose = to && (blend > 0.5 || blend === 0.5 && to === "ride") ? to : from;
  const { height, shoulder } = effective.bodyScale;
  const isSilhouette = view === "silhouette";
  return /* @__PURE__ */ element(
    "svg",
    {
      width: 380 * scale,
      height: 520 * scale,
      viewBox: "-190 -260 380 520",
      overflow: "visible",
      style: { filter: isSilhouette ? void 0 : `drop-shadow(0 0 14px ${rimColor}38)`, ...style }
    },
    /* @__PURE__ */ element("g", { transform: `scale(${flipX ? -shoulder : shoulder}, ${height})` }, /* @__PURE__ */ element(
      BoundSkin,
      {
        skin: Skin,
        handProp,
        detail,
        spec: effective,
        rig,
        pose: skinPose,
        view,
        ageStage,
        idPrefix,
        expression,
        mouthOpen: Math.max(0, Math.min(1, mouthOpen)),
        isSilhouette,
        rimColor
      }
    ), debug && Skin !== DebugSkeletonSkin && /* @__PURE__ */ element(DebugSkeletonSkin, { rig }))
  );
};

// src/character/skins/Figure.tsx
var ink = "#160F19";
var contour = "#3A2931";
var steel = "#D4E0DF";
var paper = "#FFF7DA";
var Prop = ({ spec, rig, isSilhouette, idPrefix, handProp, mount }) => {
  if (handProp) {
    const { Art, orientation = 0 } = handProp;
    const angle2 = orientation === "upright" ? uprightAtHand(rig, mount) : orientation;
    return /* @__PURE__ */ element("g", { "data-weapon": handProp.id, transform: `translate(${rig.bones.handR.length / 2} 0) rotate(${angle2})` }, /* @__PURE__ */ element(Art, { spec, rig, isSilhouette, idPrefix: `${idPrefix}_prop` }));
  }
  const weapon = spec.slots.weapon;
  if (weapon === "none") return null;
  const gold2 = isSilhouette ? ink : spec.palette.trimGold;
  const edge = isSilhouette ? ink : steel;
  const sash = isSilhouette ? ink : spec.palette.sash;
  const metal = isSilhouette ? ink : `url(#${idPrefix}_metal)`;
  const angle = weapon === "lantern" ? uprightAtHand(rig, mount) : weapon === "long_sword" ? -42 : 0;
  return /* @__PURE__ */ element("g", { "data-weapon": weapon, transform: `translate(${rig.bones.handR.length / 2} 0) rotate(${angle})`, stroke: isSilhouette ? ink : contour, strokeWidth: 0.85, strokeLinejoin: "round" }, weapon === "long_sword" && /* @__PURE__ */ element(fragment, null, /* @__PURE__ */ element("path", { d: "M-13 0 H14", stroke: isSilhouette ? ink : sash, strokeWidth: 3.5 }), /* @__PURE__ */ element("path", { d: "M12 -3.6 L79 -2 L90 0 L79 2 L12 3.6Z", fill: metal }), /* @__PURE__ */ element("path", { d: "M14 0 H85 L78 1.7 L14 3Z", fill: isSilhouette ? ink : edge, stroke: "none" }), /* @__PURE__ */ element("path", { d: "M8 -10 Q12 -5 16 0 Q12 5 8 10 L8 4 L6 0 L8 -4Z", fill: gold2 }), /* @__PURE__ */ element("path", { d: "M8 -8 Q12 -3 15 0 Q12 3 8 8", fill: "none", stroke: isSilhouette ? ink : "#FFF0B5", strokeWidth: 0.8 }), /* @__PURE__ */ element("circle", { cx: -13, r: 3.3, fill: gold2 })), weapon === "spear" && /* @__PURE__ */ element(fragment, null, /* @__PURE__ */ element("path", { d: "M-50 0 H88", stroke: isSilhouette ? ink : contour, strokeWidth: 3 }), /* @__PURE__ */ element("path", { d: "M-50 0 H88", stroke: isSilhouette ? ink : gold2, strokeWidth: 1.15 }), /* @__PURE__ */ element("path", { d: "M80 -5 L103 0 L80 5 L84 0Z", fill: metal }), /* @__PURE__ */ element("path", { d: "M79 0 L64 7 L70 0 L62 -6Z", fill: sash }), /* @__PURE__ */ element("path", { d: "M84 -2 L99 0 L84 2", fill: "none", stroke: isSilhouette ? ink : "#FFF0B5", strokeWidth: 0.75 })), weapon === "embroidery_needle" && /* @__PURE__ */ element(fragment, null, /* @__PURE__ */ element("path", { d: "M-4 0 H37", stroke: isSilhouette ? ink : edge, strokeWidth: 1.2 }), /* @__PURE__ */ element("ellipse", { cx: -5, rx: 2.4, ry: 1.1, stroke: isSilhouette ? ink : edge, fill: "none" }), /* @__PURE__ */ element("path", { d: `M-5 0 Q-13 6 -8 14 T${-28 + rig.dynamics.wind} 33`, stroke: isSilhouette ? ink : spec.palette.cape, fill: "none", strokeWidth: 0.9 })), weapon === "lantern" && /* @__PURE__ */ element(fragment, null, /* @__PURE__ */ element("path", { d: "M0 0 V13 M0 36 V48", strokeWidth: 1.5, stroke: gold2 }), /* @__PURE__ */ element("rect", { x: -10, y: 12, width: 20, height: 25, rx: 8, fill: sash }), /* @__PURE__ */ element("path", { d: "M-6 12 H6 M-6 37 H6 M-3 14 V35 M3 14 V35", stroke: gold2, strokeWidth: 1.2 }), /* @__PURE__ */ element("path", { d: "M-6 18 Q0 15 6 18 M-6 31 Q0 34 6 31", stroke: isSilhouette ? ink : "#FFE8A9", fill: "none", strokeWidth: 0.7 })), weapon === "folding_fan" && /* @__PURE__ */ element(fragment, null, /* @__PURE__ */ element("path", { d: "M0 0 L25 -25 Q42 0 25 25Z", fill: isSilhouette ? ink : paper }), /* @__PURE__ */ element("path", { d: "M32 0 H0 L31 -12 M0 0 L31 12", stroke: gold2, fill: "none", strokeWidth: 0.85 })));
};
var Head = ({ spec, rig, view, expression, mouthOpen, isSilhouette, ageStage, idPrefix }) => {
  const { hair: style, beard } = spec.slots;
  const p = spec.palette;
  const hair = isSilhouette ? ink : `url(#${idPrefix}_hair)`;
  const hairSolid = isSilhouette ? ink : p.hair;
  const skin = isSilhouette ? ink : `url(#${idPrefix}_skin)`;
  const gold2 = isSilhouette ? ink : p.trimGold;
  const edge = isSilhouette ? ink : contour;
  const side = view === "side", back = view === "back";
  const profile = "M-15 -21 Q-14 -39 1 -39 Q14 -36 16 -22 L21 -14 L16 -11 Q15 1 7 3 L-4 0 Q-17 -5 -15 -21Z";
  const front = "M-16 -22 C-17 -43 17 -43 16 -22 L14 -10 Q11 -2 0 3 Q-11 -2 -14 -10Z";
  const smile = expression === "smile", shock = expression === "shock";
  const brow = expression === "fierce" ? "M-5 -4 L5 -8" : expression === "sad" ? "M-5 -7 L5 -4" : shock ? "M-5 -7 Q0 -11 5 -7" : "M-5 -5 Q0 -8 5 -6";
  return /* @__PURE__ */ element(BoneLayer, { rig, bone: "head" }, /* @__PURE__ */ element("g", { transform: "rotate(90)", stroke: edge, strokeLinejoin: "round", strokeWidth: 0.78 }, /* @__PURE__ */ element("path", { d: side ? profile : front, fill: back || isSilhouette ? hair : skin }), !isSilhouette && !back && /* @__PURE__ */ element("g", { "data-face": view, strokeLinecap: "round" }, /* @__PURE__ */ element("path", { d: side ? "M-13 -21 Q-8 -3 10 -1 L3 2 Q-14 -1 -15 -17Z" : "M-15 -24 Q-10 -5 1 1 Q-17 -5 -15 -24Z", fill: p.skinShadow, opacity: 0.48, stroke: "none" }), (side ? [1] : [-1, 1]).map((sign) => /* @__PURE__ */ element("g", { key: sign, transform: `translate(${side ? 10 : sign * 7} -18) scale(${sign} 1)` }, /* @__PURE__ */ element("path", { d: brow, stroke: hairSolid, fill: "none", strokeWidth: 1.05 }), /* @__PURE__ */ element("g", { transform: `scale(1 ${rig.dynamics.eyeOpen})` }, /* @__PURE__ */ element("path", { d: side ? "M-5 0 Q0 -3 5 0 Q0 2 -5 0Z" : "M-5 0 Q0 -3.2 5 0 Q0 2 -5 0Z", fill: p.eye, stroke: "none" }), /* @__PURE__ */ element("path", { d: "M-5 0 Q0 -4 5 0", fill: "none", stroke: hairSolid, strokeWidth: 1.1 }), /* @__PURE__ */ element("path", { d: "M-3 2 Q0 3 3 2", fill: "none", stroke: p.skinShadow, strokeWidth: 0.55, opacity: 0.72 }), !smile && /* @__PURE__ */ element("circle", { cx: side ? 1.2 : 0.8, cy: -0.35, r: shock ? 1.15 : 0.75, fill: paper, stroke: "none" })), /* @__PURE__ */ element("path", { d: "M-5 -2 Q0 -5 5 -2", stroke: p.lip, strokeWidth: 0.52, opacity: 0.58, fill: "none" }), ageStage === "old" && /* @__PURE__ */ element("path", { d: "M3 2 L6 3 M2 3 L4 5", fill: "none", stroke: p.skinShadow, strokeWidth: 0.6 }))), !side && /* @__PURE__ */ element("path", { d: "M0 -16 L-1 -11 L1 -10", stroke: p.skinShadow, strokeWidth: 0.7, fill: "none" }), /* @__PURE__ */ element("g", { transform: `translate(${side ? 12 : 0} -6) scale(${side ? 0.65 : 1} 1)` }, mouthOpen > 0.08 || shock ? /* @__PURE__ */ element("ellipse", { rx: 3.1, ry: 1 + mouthOpen * 2.8, fill: p.lip, stroke: "none" }) : /* @__PURE__ */ element("path", { d: smile ? "M-4 -1 Q0 3 4 -1" : expression === "sad" ? "M-4 1 Q0 -2 4 1" : expression === "smirk" ? "M-4 0 Q0 2 4 -2" : "M-3 0 Q0 0.8 3 0", fill: "none", stroke: p.lip, strokeWidth: 0.9 }), beard !== "none" && /* @__PURE__ */ element("path", { d: "M0 -3 Q-5 -4 -9 0 Q-3 0 0 -1 Q3 0 9 0 Q5 -4 0 -3Z", fill: hair, stroke: "none", opacity: 0.92 }))), !back && beard === "long_white" && /* @__PURE__ */ element("path", { transform: side ? "translate(7 0)" : void 0, d: `M-11 -8 Q0 3 11 -8 Q12 13 ${rig.dynamics.wind} 30 Q-10 19 -11 -8Z`, fill: hair, stroke: "none" }), /* @__PURE__ */ element("path", { fill: hair, d: back ? "M-17 -17 Q-20 -41 0 -40 Q20 -41 17 -17 L15 9 L4 18 L-13 10Z" : side ? "M-14 -2 Q-26 -30 -8 -37 Q10 -45 17 -27 Q8 -24 5 -29 Q0 -25 -1 -11 L-5 -14 L-6 1Z" : "M-15 -6 Q-23 -30 -11 -36 Q7 -45 16 -32 Q21 -23 14 -6 L12 -23 Q6 -24 1 -30 Q-4 -25 -13 -24Z" }), style === "high_crown" && /* @__PURE__ */ element(fragment, null, /* @__PURE__ */ element("path", { d: "M-11 -36 L-14 -53 L-5 -46 L0 -58 L5 -46 L14 -53 L11 -36Z", fill: gold2 }), /* @__PURE__ */ element("path", { d: "M-15 -38 Q0 -34 15 -38 L13 -33 Q0 -31 -13 -33Z", fill: gold2 }), /* @__PURE__ */ element("path", { d: "M0 -48 L3 -42 L0 -37 L-3 -42Z", fill: isSilhouette ? ink : p.cape })), style === "topknot_cap" && /* @__PURE__ */ element(fragment, null, /* @__PURE__ */ element("path", { d: "M-10 -36 Q-13 -53 0 -53 Q13 -53 10 -36Z", fill: hair }), /* @__PURE__ */ element("rect", { x: -11, y: -45, width: 22, height: 8, rx: 2, fill: gold2 }), /* @__PURE__ */ element("path", { d: "M-19 -40 L19 -43", stroke: gold2, strokeWidth: 1.2 }), /* @__PURE__ */ element("circle", { cx: -18, cy: -40, r: 2.7, fill: gold2 })), style === "orphan_bun" && /* @__PURE__ */ element(fragment, null, /* @__PURE__ */ element("circle", { cy: -42, r: 8.7, fill: hair }), /* @__PURE__ */ element("path", { d: `M8 -37 Q-12 -40 -17 -32 T${-34 + rig.dynamics.wind} -27`, stroke: isSilhouette ? ink : p.sash, strokeWidth: 2.2, fill: "none" })), style === "wild_white" && /* @__PURE__ */ element("path", { d: "M-14 -14 L-23 -26 L-18 -25 L-26 -38 L-12 -36 L-15 -48 L0 -40 L15 -45 L14 -37 L24 -38 L15 -21 L6 -30 L-11 -26Z", fill: hair }), !isSilhouette && /* @__PURE__ */ element("path", { d: "M-13 -28 Q-11 -35 -3 -36 M-14 -25 Q-10 -31 -7 -31", stroke: paper, opacity: 0.22, strokeWidth: 0.62, fill: "none" })));
};
var Arm = ({ s, armor, ...props }) => {
  const { rig, spec, isSilhouette, idPrefix } = props;
  const p = spec.palette, gold2 = isSilhouette ? ink : p.trimGold;
  const color = isSilhouette ? ink : `url(#${idPrefix}_robe)`;
  const held = s === "R" && (!!props.handProp || spec.slots.weapon !== "none");
  const bound = held && props.pose === "ride" && !armor;
  const wide = !armor && !bound && spec.slots.robe !== "peasant_tunic";
  const gripping = held ? props.handProp?.grip !== "open" : props.pose === "ride";
  const edge = isSilhouette ? ink : contour;
  return /* @__PURE__ */ element("g", { stroke: edge, strokeLinejoin: "round", strokeWidth: 0.82 }, /* @__PURE__ */ element(BoneLayer, { rig, bone: `upperArm${s}` }, /* @__PURE__ */ element("g", { transform: `scale(${rig.bones[`upperArm${s}`].length / 36} ${s === "L" ? -1 : 1})` }, /* @__PURE__ */ element("path", { d: "M-4 -10 Q13 -15 40 -10 L41 11 Q23 15 -4 10 Q-12 0 -4 -10Z", fill: color }), armor && /* @__PURE__ */ element(fragment, null, /* @__PURE__ */ element("path", { d: "M-9 -12 Q-2 -22 7 -16 L18 -13 L22 13 L-5 12Z", fill: color, stroke: gold2, strokeWidth: 0.7 }), /* @__PURE__ */ element("path", { d: "M2 -17 L6 12 M10 -14 L14 12", stroke: gold2, strokeWidth: 0.75 }), /* @__PURE__ */ element("circle", { cx: 2, cy: -6, r: 3, fill: gold2 })), !armor && /* @__PURE__ */ element("path", { d: "M1 -8 Q15 -12 35 -7", stroke: gold2, fill: "none", strokeWidth: 1.05 }))), /* @__PURE__ */ element(BoneLayer, { rig, bone: `forearm${s}` }, /* @__PURE__ */ element("g", { transform: `scale(${rig.bones[`forearm${s}`].length / 32} ${s === "L" ? -1 : 1})` }, /* @__PURE__ */ element("path", { d: wide ? "M-6 -9 Q6 -15 32 -15 L35 27 Q11 31 -4 11Z" : "M-6 -9 Q12 -13 32 -7 L32 8 Q8 13 -5 9Z", fill: color }), /* @__PURE__ */ element("path", { d: wide ? "M26 -14 L29 26 M30 -14 L33 26" : "M26 -8 L26 9 M30 -7 L30 8", stroke: gold2, strokeWidth: 1.1 }), bound && /* @__PURE__ */ element("g", { fill: isSilhouette ? ink : p.sash, stroke: gold2, strokeWidth: 0.66 }, /* @__PURE__ */ element("path", { d: "M13 -9 L18 -9 L25 8 L20 9Z M13 9 L18 9 L25 -8 L20 -8Z" }), /* @__PURE__ */ element("circle", { cx: 19, r: 2.2, fill: gold2 })), armor ? /* @__PURE__ */ element("path", { d: "M6 -10 L21 -9 L22 9 L6 10 L0 0Z", fill: isSilhouette ? ink : p.robeSecondary, stroke: gold2, strokeWidth: 0.7 }) : /* @__PURE__ */ element("path", { d: wide ? "M0 5 Q12 18 25 20 M3 -4 Q15 1 24 0" : "M2 -5 Q12 0 23 -4", stroke: isSilhouette ? ink : p.robeSecondary, fill: "none", strokeWidth: 0.75 }))), /* @__PURE__ */ element(BoneLayer, { rig, bone: `hand${s}` }, held && /* @__PURE__ */ element(Prop, { ...props }), /* @__PURE__ */ element("g", { transform: `scale(${rig.bones[`hand${s}`].length / 14} 1)` }, /* @__PURE__ */ element("path", { transform: s === "L" ? "scale(1 -1)" : void 0, d: gripping ? "M0 -4 Q5 -7 11 -4 L13 -1 L12 4 L5 5 L0 4Z" : "M0 -4 L6 -4 L11 -7 L12 -5 L9 -2 L16 -2 L17 0 L14 3 L8 5 L0 4Z", fill: isSilhouette ? ink : p.skin }), !isSilhouette && /* @__PURE__ */ element("path", { d: gripping ? "M6 -4 L10 -2 M7 0 H12 M7 2 H11" : "M9 1 H15 M9 3 H13", stroke: p.skinShadow, fill: "none", strokeWidth: 0.58 })), s === "L" && props.pose === "ride" && props.reinGrip));
};
var Figure = ({ armor = false, children, ...props }) => {
  const { spec, rig, view, idPrefix, isSilhouette } = props;
  const p = spec.palette;
  const trim = isSilhouette ? ink : p.trimGold, dark = isSilhouette ? ink : p.robeSecondary;
  const { kneel } = rig.dynamics;
  const fold = view === "side" ? kneel ** 3 : 0;
  const { shinL, shinR } = rig.bones;
  const kneeX = (shinL.origin.x + shinR.origin.x) / 2;
  const kneeY = (shinL.origin.y + shinR.origin.y) / 2;
  const edge = isSilhouette ? ink : contour;
  const thighPath = `M-7 -9 Q20 -15 ${51 - 5 * kneel} -9 Q${51.5 + 14.5 * kneel} 0 ${52 - 6 * kneel} 9 Q21 15 -7 9Z`;
  const longHair = spec.slots.hair === "long_flowing" || spec.slots.hair === "high_crown" || spec.slots.hair === "wild_white";
  const hair = longHair && /* @__PURE__ */ element(BoneLayer, { rig, bone: "head" }, /* @__PURE__ */ element("g", { transform: "rotate(90)" }, /* @__PURE__ */ element("path", { d: `M-16 -26 Q-20 6 ${-30 + rig.dynamics.wind} 52 L-10 41 L-6 62 L14 45 L16 -25Z`, fill: isSilhouette ? ink : `url(#${idPrefix}_hair)`, stroke: edge, strokeWidth: 0.72 })));
  if (props.detail === "far" && props.pose === "ride") {
    const coat = isSilhouette ? ink : p.robePrimary;
    const cape = isSilhouette ? ink : p.cape;
    const arm = (side) => /* @__PURE__ */ element("g", { stroke: coat, strokeLinecap: "round", strokeWidth: 17 }, /* @__PURE__ */ element(BoneLayer, { rig, bone: `upperArm${side}` }, /* @__PURE__ */ element("path", { d: `M0 0h${rig.bones[`upperArm${side}`].length}` })), /* @__PURE__ */ element(BoneLayer, { rig, bone: `forearm${side}` }, /* @__PURE__ */ element("path", { d: `M0 0h${rig.bones[`forearm${side}`].length}`, strokeWidth: 14 })), /* @__PURE__ */ element(BoneLayer, { rig, bone: `hand${side}` }, side === "R" && /* @__PURE__ */ element("g", { stroke: "none", strokeWidth: 1 }, /* @__PURE__ */ element(Prop, { ...props })), /* @__PURE__ */ element("ellipse", { cx: rig.bones[`hand${side}`].length / 2, rx: rig.bones[`hand${side}`].length / 2, ry: 5, fill: isSilhouette ? ink : p.skin, stroke: edge, strokeWidth: 1 }), side === "L" && props.reinGrip));
    return /* @__PURE__ */ element("g", { "data-detail": "far", stroke: edge, strokeWidth: 1, strokeLinejoin: "round" }, /* @__PURE__ */ element("defs", null, /* @__PURE__ */ element("linearGradient", { id: `${idPrefix}_metal` }, /* @__PURE__ */ element("stop", { stopColor: steel }))), arm("L"), /* @__PURE__ */ element(BoneLayer, { rig, bone: "spine" }, /* @__PURE__ */ element("g", { transform: "rotate(90)" }, /* @__PURE__ */ element("path", { d: `M0 -65 Q-41 -46 -102 ${-10 + rig.dynamics.wind} L-84 -3 L-95 5 L0 4Z`, fill: cape }), /* @__PURE__ */ element("path", { d: "M-20 -68 L17 -72 L18 -3 L40 35 L25 45 L-25 4 Z", fill: coat }), /* @__PURE__ */ element("path", { d: armor ? "M-18 -57 H16 M-16 -42 H17 M-16 -28 H17 M-17 -5 H20" : "M-16 -65 L12 -37 L-11 -10 M-17 -5 H20", stroke: trim, strokeWidth: 3, fill: "none" }))), /* @__PURE__ */ element(BoneLayer, { rig, bone: "thighR" }, /* @__PURE__ */ element("path", { d: `M0 0h${rig.bones.thighR.length}`, stroke: coat, strokeWidth: 21, strokeLinecap: "round" })), /* @__PURE__ */ element(BoneLayer, { rig, bone: "shinR" }, /* @__PURE__ */ element("path", { d: `M0 0h${rig.bones.shinR.length}`, stroke: dark, strokeWidth: 14, strokeLinecap: "round" })), /* @__PURE__ */ element(BoneLayer, { rig, bone: "footR" }, /* @__PURE__ */ element("path", { d: `M-6 -7 L${rig.bones.footR.length} 0 V7 H-6Z`, fill: dark })), /* @__PURE__ */ element(BoneLayer, { rig, bone: "neck" }, /* @__PURE__ */ element("path", { d: `M-6 0h${rig.bones.neck.length + 10}`, stroke: isSilhouette ? ink : p.skinShadow, strokeWidth: 12 })), arm("R"), /* @__PURE__ */ element(BoneLayer, { rig, bone: "head" }, /* @__PURE__ */ element("g", { transform: "rotate(90)" }, /* @__PURE__ */ element("path", { d: "M-16 -25 Q2 -44 16 -24 L20 -14 L14 -12 L11 0 H-10Z", fill: isSilhouette ? ink : p.skin }), /* @__PURE__ */ element("path", { d: "M-16 1 Q-27 -32 -7 -39 Q4 -44 16 -27 L1 -25 L-5 -8 Z M-7 -35 Q-18 -55 1 -51 L7 -33Z", fill: isSilhouette ? ink : p.hair }), /* @__PURE__ */ element("path", { d: "M-13 -37H9", stroke: trim, strokeWidth: 4 }))));
  }
  return /* @__PURE__ */ element(fragment, null, /* @__PURE__ */ element("defs", null, /* @__PURE__ */ element("linearGradient", { id: `${idPrefix}_robe`, x2: "95%", y2: "60%" }, /* @__PURE__ */ element("stop", { stopColor: p.robePrimary }), /* @__PURE__ */ element("stop", { offset: "0.52", stopColor: p.robePrimary }), /* @__PURE__ */ element("stop", { offset: "1", stopColor: p.robeSecondary })), /* @__PURE__ */ element("linearGradient", { id: `${idPrefix}_cape`, x2: "16%", y2: "100%" }, /* @__PURE__ */ element("stop", { stopColor: p.cape }), /* @__PURE__ */ element("stop", { offset: "1", stopColor: p.robeSecondary })), /* @__PURE__ */ element("linearGradient", { id: `${idPrefix}_skin`, x1: "18%", y1: "12%", x2: "84%", y2: "90%" }, /* @__PURE__ */ element("stop", { stopColor: p.skin }), /* @__PURE__ */ element("stop", { offset: "0.72", stopColor: p.skin }), /* @__PURE__ */ element("stop", { offset: "1", stopColor: p.skinShadow })), /* @__PURE__ */ element("linearGradient", { id: `${idPrefix}_hair`, x1: "18%", y1: "12%", x2: "82%", y2: "100%" }, /* @__PURE__ */ element("stop", { stopColor: p.hair }), /* @__PURE__ */ element("stop", { offset: "0.72", stopColor: p.hair }), /* @__PURE__ */ element("stop", { offset: "1", stopColor: "#090A10" })), /* @__PURE__ */ element("linearGradient", { id: `${idPrefix}_metal`, x1: "0", y1: "0", x2: "1", y2: "1" }, /* @__PURE__ */ element("stop", { stopColor: "#F8F0CC" }), /* @__PURE__ */ element("stop", { offset: "0.23", stopColor: "#B8C9C8" }), /* @__PURE__ */ element("stop", { offset: "0.55", stopColor: "#637A84" }), /* @__PURE__ */ element("stop", { offset: "0.78", stopColor: "#E8D58D" }), /* @__PURE__ */ element("stop", { offset: "1", stopColor: "#53626D" }))), view !== "back" && hair, view === "side" && /* @__PURE__ */ element(Arm, { ...props, armor, s: "L" }), fold > 0 && /* @__PURE__ */ element("g", { transform: `translate(${kneeX} ${kneeY + 8 * fold}) scale(${fold})`, stroke: edge, strokeLinejoin: "round", strokeWidth: 0.82 }, /* @__PURE__ */ element("path", { d: "M-16 -50 Q-20 -27 -46 -19 Q-56 -15 -56 -2 Q-39 1 6 0 L7 -28Z", fill: isSilhouette ? ink : `url(#${idPrefix}_${armor ? "cape" : "robe"})` }), /* @__PURE__ */ element("path", { d: "M-52 -6 Q-36 -4 -16 -10 M-45 -15 L-27 -19", stroke: trim, fill: "none", strokeWidth: 0.72 })), (props.pose === "ride" ? ["R"] : ["L", "R"]).map((s) => {
    const knee = rig.bones[`shin${s}`];
    const thickness = knee.rest.scaleY / knee.local.scaleY;
    const soleY = view !== "side" && s === "L" ? -thickness : thickness;
    return /* @__PURE__ */ element("g", { key: s, stroke: edge, strokeWidth: 0.78, strokeLinejoin: "round" }, /* @__PURE__ */ element(BoneLayer, { rig, bone: `thigh${s}` }, /* @__PURE__ */ element("path", { transform: `scale(${rig.bones[`thigh${s}`].length / 48} 1)`, d: thighPath, fill: dark })), kneel < 1 && /* @__PURE__ */ element("g", { transform: fold ? `translate(${knee.origin.x * fold} 0) scale(${1 - fold} 1)` : void 0 }, /* @__PURE__ */ element(BoneLayer, { rig, bone: `shin${s}` }, /* @__PURE__ */ element("g", { transform: `scale(${knee.length / 44} ${thickness})` }, /* @__PURE__ */ element("path", { d: "M-6 -9 L44 -6 L45 6 L-5 9Z", fill: dark }), /* @__PURE__ */ element("path", { d: "M16 -8 L16 8 M37 -6 L37 6", stroke: trim, strokeWidth: 1.05 }))), /* @__PURE__ */ element(BoneLayer, { rig, bone: `foot${s}` }, /* @__PURE__ */ element("g", { transform: `scale(${rig.bones[`foot${s}`].length / 18} ${soleY})` }, /* @__PURE__ */ element("path", { d: "M-6 -6 H5 Q7 2 17 -1 L20 4 L18 7 H-6Z", fill: dark }), /* @__PURE__ */ element("path", { d: "M-5 5 H18", stroke: trim, strokeWidth: 1 })))));
  }), /* @__PURE__ */ element(BoneLayer, { rig, bone: "neck" }, /* @__PURE__ */ element("rect", { x: -6, y: -6, width: rig.bones.neck.length + 9, height: 12, fill: isSilhouette ? ink : p.skinShadow, stroke: edge, strokeWidth: 0.72 })), children, view !== "side" && /* @__PURE__ */ element(Arm, { ...props, armor, s: "L" }), /* @__PURE__ */ element(Arm, { ...props, armor, s: "R" }), view === "back" && hair, /* @__PURE__ */ element(Head, { ...props }));
};

// src/character/skins/PrototypeHanfuSkin.tsx
var contour2 = "#3A2931";
var silkLight = "#F8E9C7";
var PrototypeHanfuSkin = (props) => {
  const { rig, view, idPrefix, isSilhouette } = props;
  const p = props.spec.palette;
  const { hemDrop, hemSpread, kneel } = rig.dynamics;
  const short = props.spec.slots.robe === "peasant_tunic";
  const wind = rig.dynamics.wind * (1 - 0.85 * kneel);
  const drop = short ? hemDrop * 0.51 : hemDrop * 0.96 + (hemDrop * 0.04 + 17) * kneel;
  const width = (short ? 24 : 36) + hemSpread;
  const edge = isSilhouette ? ink : contour2;
  const gold2 = isSilhouette ? ink : p.trimGold;
  const robe = isSilhouette ? ink : `url(#${idPrefix}_robe)`;
  const lining = isSilhouette ? ink : `url(#${idPrefix}_cape)`;
  const side = view === "side";
  return /* @__PURE__ */ element(Figure, { ...props }, /* @__PURE__ */ element(BoneLayer, { rig, bone: "pelvis" }, props.pose === "ride" ? /* @__PURE__ */ element("g", { stroke: edge, strokeLinejoin: "round", strokeWidth: 0.82 }, /* @__PURE__ */ element("path", { d: `M-16 -14 Q-40 2 -73 ${4 + wind} L-66 ${10 + wind} L-82 ${18 + wind} Q-50 13 -34 26 L4 15 L28 43 Q41 38 45 23 L10 -13Z`, fill: robe }), /* @__PURE__ */ element("path", { d: `M-14 -9 Q-37 9 -66 ${9 + wind} Q-40 12 -29 21 L2 10 L27 37 L34 34 L5 -6Z`, fill: lining, opacity: 0.78 }), /* @__PURE__ */ element("path", { d: `M-18 -12 Q-42 3 -72 ${5 + wind} M-12 -4 Q-33 14 -62 ${11 + wind} M5 -5 L38 26 L29 38`, fill: "none", stroke: gold2, strokeWidth: 0.92 }), /* @__PURE__ */ element("path", { d: `M-69 ${7 + wind} Q-53 ${7 + wind * 0.7} -38 16 M-54 ${20 + wind * 0.6} Q-40 18 -27 24`, fill: "none", stroke: isSilhouette ? ink : silkLight, strokeWidth: 0.65, opacity: 0.62 })) : /* @__PURE__ */ element("g", { transform: `scale(${side ? 0.78 : 1} 1)`, stroke: edge, strokeLinejoin: "round", strokeWidth: 0.82 }, /* @__PURE__ */ element("path", { d: `M-19 -15 Q${-width + wind} 27 ${-width + wind} ${drop - 4} Q0 ${drop + 8} ${width + wind} ${drop - 5} Q${width - 7} 17 18 -14Z`, fill: robe }), /* @__PURE__ */ element("path", { d: `M-12 -9 L${-22 + wind} ${drop} Q${wind} ${drop + 4} ${19 + wind} ${drop} L7 -8Z`, fill: lining, opacity: 0.76 }), /* @__PURE__ */ element("path", { d: `M-10 -8 L${-15 + wind} ${drop - 1} M6 -8 L${13 + wind} ${drop - 1} M${-width + wind + 1} ${drop - 11} Q${wind} ${drop} ${width + wind - 1} ${drop - 11}`, fill: "none", stroke: gold2, strokeWidth: 0.8 }), /* @__PURE__ */ element("path", { d: `M${-width + wind + 4} ${drop - 7} Q${-width / 2 + wind} ${drop - 1} ${wind - 4} ${drop - 5} M${wind + 3} ${drop - 5} Q${width / 2 + wind} ${drop - 1} ${width + wind - 5} ${drop - 8}`, fill: "none", stroke: isSilhouette ? ink : silkLight, strokeWidth: 0.65, opacity: 0.56 }), !short && /* @__PURE__ */ element("path", { d: `M-5 0 L${-3 + wind} ${drop - 9} L${6 + wind} ${drop - 15} L5 0Z`, fill: isSilhouette ? ink : p.sash, stroke: gold2, strokeWidth: 0.62 }))), /* @__PURE__ */ element(BoneLayer, { rig, bone: "spine" }, /* @__PURE__ */ element("g", { transform: `rotate(90) scale(${side ? 0.68 : 1} 1)`, stroke: edge, strokeLinejoin: "round", strokeWidth: 0.86 }, /* @__PURE__ */ element("path", { d: "M-28 -63 L-9 -72 H9 L28 -63 L19 -4 L22 8 L-22 8 L-19 -4Z", fill: robe }), /* @__PURE__ */ element("path", { d: "M-24 -56 Q-8 -42 0 -11 Q13 -42 25 -56 L19 -4 L22 8 L-22 8 L-19 -4Z", fill: lining, opacity: 0.35 }), view === "back" ? /* @__PURE__ */ element(fragment, null, /* @__PURE__ */ element("path", { d: "M-26 -60 Q0 -25 26 -60 L21 -41 Q0 -23 -21 -41Z", fill: lining, stroke: gold2, strokeWidth: 0.78 }), /* @__PURE__ */ element("path", { d: "M0 -37 V0 M-14 -26 Q0 -20 14 -26", stroke: gold2, strokeWidth: 0.76 }), /* @__PURE__ */ element("path", { d: "M-19 -9 Q0 -2 19 -9 M-17 -2 Q0 5 17 -2", fill: "none", stroke: isSilhouette ? ink : silkLight, strokeWidth: 0.62, opacity: 0.56 })) : /* @__PURE__ */ element(fragment, null, /* @__PURE__ */ element("path", { d: "M-11 -71 L0 -42 L12 -71 L6 -31 L-7 -31Z", fill: isSilhouette ? ink : silkLight, stroke: gold2, strokeWidth: 0.72 }), /* @__PURE__ */ element("path", { d: "M-11 -71 L6 -31 M13 -71 L-13 -14", stroke: gold2, strokeWidth: 2.7, opacity: 0.9 }), /* @__PURE__ */ element("path", { d: "M13 -71 L-13 -14", stroke: edge, strokeWidth: 0.72 }), /* @__PURE__ */ element("path", { d: "M-21 -36 Q-13 -25 19 -14 L19 -9 Q-18 -15 -21 -36Z", fill: lining, stroke: "none", opacity: 0.72 }), /* @__PURE__ */ element("path", { d: "M-17 -39 Q-6 -28 11 -19", fill: "none", stroke: isSilhouette ? ink : silkLight, strokeWidth: 0.62, opacity: 0.68 })), /* @__PURE__ */ element("path", { d: "M-22 -8 Q1 -4 22 -8 L22 4 Q0 8 -22 4Z", fill: isSilhouette ? ink : p.sash, stroke: gold2, strokeWidth: 0.7 }), /* @__PURE__ */ element("path", { d: "M-21 1 Q-1 4 21 1", stroke: isSilhouette ? ink : silkLight, fill: "none", strokeWidth: 0.65 }), /* @__PURE__ */ element("path", { d: "M0 -8 L7 -1 L0 6 L-7 -1Z", fill: lining, stroke: gold2, strokeWidth: 1.05 }), /* @__PURE__ */ element("path", { d: "M-17 -3 Q-7 -6 0 -3 T17 -3", fill: "none", stroke: isSilhouette ? ink : silkLight, strokeWidth: 0.6, opacity: 0.5 }))));
};

// src/character/skins/LamellarArmorSkin.tsx
var contour3 = "#342A33";
var LamellarArmorSkin = (props) => {
  const { rig, view, idPrefix, isSilhouette } = props;
  const { wind, hemDrop } = rig.dynamics;
  const p = props.spec.palette;
  const trim = isSilhouette ? ink : p.trimGold;
  const plate = isSilhouette ? ink : `url(#${idPrefix}_metal)`;
  const cloth = isSilhouette ? ink : `url(#${idPrefix}_cape)`;
  const robe = isSilhouette ? ink : `url(#${idPrefix}_robe)`;
  const sash = isSilhouette ? ink : p.sash;
  const edge = isSilhouette ? ink : contour3;
  const side = view === "side";
  const riding = props.pose === "ride";
  const glint = isSilhouette ? ink : "#FFF1B2";
  const cloak = /* @__PURE__ */ element(BoneLayer, { rig, bone: "spine" }, /* @__PURE__ */ element("g", { transform: "rotate(90)", stroke: edge, strokeWidth: 0.76, strokeLinejoin: "round" }, riding ? /* @__PURE__ */ element(fragment, null, /* @__PURE__ */ element("path", { d: `M-22 -62 Q-61 -46 -111 ${-31 + wind} L-98 ${-25 + wind} L-123 ${-12 + wind} Q-84 ${-20 + wind} -59 -6 L-21 9 L16 -53Z`, fill: cloth }), /* @__PURE__ */ element("path", { d: `M-27 -49 Q-53 -39 -99 ${-29 + wind} M-22 -37 Q-54 -29 -92 ${-21 + wind}`, stroke: trim, fill: "none", strokeWidth: 0.7 }), /* @__PURE__ */ element("path", { d: `M-36 -48 Q-61 -29 -104 ${-27 + wind} M-31 -30 Q-61 -15 -106 ${-18 + wind}`, stroke: isSilhouette ? ink : glint, fill: "none", strokeWidth: 0.55, opacity: 0.42 }), /* @__PURE__ */ element("path", { d: `M-91 ${-25 + wind} Q-78 ${-18 + wind} -65 -10 M-105 ${-11 + wind} Q-81 -7 -59 0`, stroke: trim, fill: "none", strokeWidth: 0.58, opacity: 0.82 })) : /* @__PURE__ */ element(fragment, null, /* @__PURE__ */ element("path", { d: `M-23 -61 Q${-43 + wind} -16 ${-65 + wind} ${hemDrop} Q${-44 + wind} ${hemDrop - 13} ${-21 + wind} ${hemDrop + 1} L16 -53Z`, fill: cloth }), /* @__PURE__ */ element("path", { d: `M-25 -48 Q${-37 + wind} -8 ${-58 + wind} ${hemDrop - 5}`, fill: "none", stroke: trim, strokeWidth: 0.72 }), /* @__PURE__ */ element("path", { d: `M-33 -48 Q${-45 + wind} -12 ${-55 + wind} ${hemDrop - 14} M-23 -40 Q${-33 + wind} -7 ${-42 + wind} ${hemDrop - 6}`, fill: "none", stroke: isSilhouette ? ink : glint, strokeWidth: 0.55, opacity: 0.46 }))));
  return /* @__PURE__ */ element(Figure, { ...props, armor: true }, view !== "back" && cloak, (riding ? ["R"] : ["L", "R"]).map((s) => /* @__PURE__ */ element(BoneLayer, { rig, key: s, bone: `thigh${s}` }, /* @__PURE__ */ element("g", { transform: `scale(${rig.bones[`thigh${s}`].length / 48} 1)`, stroke: edge, strokeLinejoin: "round", strokeWidth: 0.72 }, /* @__PURE__ */ element("path", { d: "M-8 -11 Q18 -18 40 -16 L48 0 Q41 16 40 16 L-8 11Z", fill: plate }), /* @__PURE__ */ element("path", { d: "M-4 -8 Q18 -13 42 -11 L44 0 Q37 11 39 11 L-4 8Z", fill: robe, opacity: 0.48, stroke: "none" }), [6, 14, 22, 30].map((x, i) => /* @__PURE__ */ element("g", { key: x, transform: `translate(${x} 0)` }, /* @__PURE__ */ element("path", { d: "M0 -12 Q5 -7 4 0 Q5 7 0 12", fill: "none", stroke: edge, strokeWidth: 0.68 }), /* @__PURE__ */ element("path", { d: "M1 -10 Q4 -5 3 0 Q4 5 1 10", fill: "none", stroke: i === 2 ? glint : trim, strokeWidth: 0.58, opacity: 0.82 }))), /* @__PURE__ */ element("path", { d: "M37 -14 Q43 0 37 14", fill: "none", stroke: trim, strokeWidth: 1.35 }), /* @__PURE__ */ element("path", { d: "M39 -10 Q42 0 39 10", fill: "none", stroke: glint, strokeWidth: 0.55, opacity: 0.8 })))), /* @__PURE__ */ element(BoneLayer, { rig, bone: "spine" }, /* @__PURE__ */ element("g", { transform: `rotate(90) scale(${side ? 0.7 : 1} 1)`, stroke: edge, strokeLinejoin: "round", strokeWidth: 0.82 }, /* @__PURE__ */ element("path", { d: "M-31 -62 L-11 -71 H11 L31 -62 L25 -27 L21 8 H-21 L-25 -27Z", fill: robe }), /* @__PURE__ */ element("path", { d: "M-28 -59 Q0 -40 28 -59 L24 -26 Q0 -18 -24 -26Z", fill: plate, opacity: 0.72 }), /* @__PURE__ */ element("path", { d: "M-26 -66 Q0 -46 26 -66 L29 -56 Q0 -35 -29 -56Z", fill: sash, stroke: trim, strokeWidth: 0.75 }), [-39, -31, -23, -15].map((y, row) => /* @__PURE__ */ element("g", { key: y, transform: `translate(0 ${y})` }, /* @__PURE__ */ element("path", { d: "M-22 -5 V0 Q0 8 22 0 V-5 Q0 2 -22 -5Z", fill: plate, stroke: edge, strokeWidth: 0.62 }), [-16, -9, 0, 9, 16].map((x) => /* @__PURE__ */ element("g", { key: x, transform: `translate(${x} 0)` }, /* @__PURE__ */ element("path", { d: "M-4 -3 Q0 3 4 -3", fill: "none", stroke: trim, strokeWidth: 0.62 }), (x === 0 || row === 1 && x === 9) && /* @__PURE__ */ element("path", { d: "M-2 -2 Q0 1 2 -2", stroke: glint, fill: "none", strokeWidth: 0.5, opacity: 0.84 }))))), /* @__PURE__ */ element("path", { d: "M0 -53 L12 -42 L0 -28 L-12 -42Z", fill: plate, stroke: trim, strokeWidth: 1.05 }), /* @__PURE__ */ element("path", { d: "M0 -50 L7 -42 L0 -34 L-7 -42Z", fill: "none", stroke: glint, strokeWidth: 0.58, opacity: 0.78 }), /* @__PURE__ */ element("circle", { cy: -42, r: 4, fill: trim }), /* @__PURE__ */ element("circle", { cy: -42, r: 1.5, fill: glint }), /* @__PURE__ */ element("rect", { x: -23, y: -10, width: 46, height: 14, rx: 3, fill: sash, stroke: trim, strokeWidth: 0.72 }), /* @__PURE__ */ element("rect", { x: -8, y: -10, width: 16, height: 14, rx: 2, fill: plate, stroke: trim, strokeWidth: 0.82 }), /* @__PURE__ */ element("path", { d: "M0 -7 L4 -3 L0 1 L-4 -3Z", fill: trim }), /* @__PURE__ */ element("path", { d: "M0 -6 L2 -3 L0 -1", stroke: glint, fill: "none", strokeWidth: 0.52 }), /* @__PURE__ */ element("path", { d: "M-19 -2 Q0 4 19 -2", fill: "none", stroke: glint, strokeWidth: 0.55, opacity: 0.62 }))), view === "back" && cloak);
};

// src/character/horse/gait.ts
var LEG_IDS = Object.freeze(["hindFar", "foreFar", "hindNear", "foreNear"]);
var preset = (g) => Object.freeze({ ...g, strikes: Object.freeze(g.strikes) });
var HORSE_GAITS = Object.freeze({
  halt: preset({
    id: "halt",
    base: "halt",
    hz: 0,
    reach: 0,
    duty: 1,
    lift: 0,
    bounce: 0,
    trail: 0,
    energy: 0,
    strikes: { hindFar: 0, hindNear: 0, foreFar: 0, foreNear: 0 }
  }),
  walk: preset({
    id: "walk",
    base: "walk",
    hz: 5 / 6,
    reach: 24,
    duty: 0.64,
    lift: 19,
    bounce: 2.3,
    trail: 0.22,
    energy: 0.38,
    strikes: { hindFar: 0.5, hindNear: 0, foreFar: 0.75, foreNear: 0.25 }
  }),
  trot: preset({
    id: "trot",
    base: "trot",
    hz: 1.5,
    reach: 34,
    duty: 0.42,
    lift: 32,
    bounce: 5,
    trail: 0.46,
    energy: 1,
    strikes: { hindFar: 0.5, hindNear: 0, foreFar: 0, foreNear: 0.5 }
  }),
  gallop: preset({
    id: "gallop",
    base: "gallop",
    hz: 2,
    reach: 42,
    duty: 0.27,
    lift: 44,
    bounce: 7,
    trail: 0.52,
    energy: 1.8,
    strikes: { hindFar: 0, hindNear: 0.16, foreFar: 0.36, foreNear: 0.54 }
  })
});
function resolve(input) {
  if (typeof input === "string") {
    if (!Object.hasOwn(HORSE_GAITS, input)) throw new Error(`Unknown horse gait: ${input}`);
    return HORSE_GAITS[input];
  }
  if (!input || typeof input.id !== "string" || !input.id.trim() || typeof input.base !== "string" || !Object.hasOwn(HORSE_GAITS, input.base)) throw new Error("Horse gait needs an id and a built-in base");
  const check = (field, n, min, max) => {
    if (!Number.isFinite(n) || n < min || n > max) throw new Error(`Invalid horse gait ${input.id}.${field}: expected ${min}..${max}`);
  };
  const rest = input.base === "halt";
  check("hz", input.hz, rest ? 0 : 0.1, rest ? 0 : 3);
  check("reach", input.reach, rest ? 0 : 1, rest ? 0 : 44);
  check("duty", input.duty, rest ? 1 : 0.24, rest ? 1 : 0.8);
  check("lift", input.lift, rest ? 0 : 1, rest ? 0 : 48);
  check("bounce", input.bounce, 0, 10);
  check("trail", input.trail, 0, 1);
  check("energy", input.energy, 0, 3);
  for (const id of LEG_IDS) {
    const offset = input.strikes?.[id];
    if (!Number.isFinite(offset) || offset < 0 || offset >= 1) throw new Error(`Invalid horse gait ${input.id}.strikes.${id}: expected [0,1)`);
  }
  return input;
}
var stride = (g) => 2 * g.reach / g.duty;
var speed = (g) => g.hz * stride(g);
var mix = (a, b, u) => a + (b - a) * u;
var smooth = (u) => u * u * (3 - 2 * u);
var integral = (u) => u * u * u * (1 - u / 2);
var frac = (n) => n - Math.floor(n);
var eps = 1e-10;
function timeline(plan) {
  if (!Array.isArray(plan) || !plan.length) throw new Error("gaitPlan must contain a segment at 0");
  const runs = [];
  for (let i = 0; i < plan.length; i++) {
    const entry = plan[i], at2 = entry?.startSec, prev = runs[i - 1];
    if (!Number.isFinite(at2) || (i === 0 ? at2 !== 0 : at2 <= plan[i - 1].startSec)) throw new Error(`Invalid gaitPlan[${i}].startSec: start at 0 and increase strictly`);
    const end = i + 1 < plan.length ? plan[i + 1]?.startSec : Infinity;
    const duration = entry.transitionSec ?? (i === 0 ? 0 : Math.min(1, end - at2));
    if (!Number.isFinite(duration) || (i === 0 ? duration !== 0 : duration <= 0) || at2 + duration > end + eps) {
      throw new Error(`Invalid gaitPlan[${i}].transitionSec: use a positive non-overlapping ease, 0 for the first segment`);
    }
    const gait = resolve(entry.gait), start = at2 + duration;
    const cycle = prev ? prev.endCycle + duration * (prev.gait.hz + gait.hz) / 2 : 0;
    const distance = prev ? prev.distance + (at2 - prev.start) * speed(prev.gait) + duration * (speed(prev.gait) + speed(gait)) / 2 : 0;
    const endCycle = gait.hz === 0 ? cycle : cycle + (end - start) * gait.hz;
    runs.push({ gait, start, cycle, distance, end, endCycle });
  }
  return runs;
}
function sampleClock(motion, t2) {
  const runs = motion.gaitPlan === void 0 ? void 0 : timeline(motion.gaitPlan);
  if (!runs || runs.length === 1) {
    const g = runs?.[0].gait ?? resolve(motion.gait ?? "walk");
    return { from: g, to: g, weight: 0, cycle: t2 * g.hz, distance: t2 * speed(g), speed: speed(g) };
  }
  const i = runs.findIndex((s) => t2 < s.end), current = runs[i], to = current.gait;
  const prev = runs[i - 1];
  if (!prev || t2 >= current.start) {
    const dt = t2 - current.start;
    return {
      from: to,
      to,
      weight: 0,
      cycle: current.cycle + dt * to.hz,
      distance: current.distance + dt * speed(to),
      speed: speed(to),
      runs
    };
  }
  const from = prev.gait, duration = current.start - prev.end, u = (t2 - prev.end) / duration;
  const weight = smooth(u), area = duration * integral(u);
  const cycle = prev.endCycle + from.hz * (t2 - prev.end) + (to.hz - from.hz) * area;
  const distance = prev.distance + speed(from) * (t2 - prev.start) + (speed(to) - speed(from)) * area;
  return { from, to, weight, cycle, distance, speed: mix(speed(from), speed(to), weight), runs };
}
function neighbours(runs, id, cycle) {
  let left;
  for (const [i, s] of runs.entries()) {
    const g = s.gait;
    if (!g.hz) {
      const stop = { cycle: s.cycle, x: s.distance, reach: 0 };
      if (s.cycle <= cycle) left = stop;
      else if (left) return [left, stop];
      continue;
    }
    const offset = g.strikes[id] + g.duty / 2;
    const first = i === 0 ? -Infinity : Math.ceil(s.cycle - offset - eps);
    const last = Math.floor(s.endCycle - offset + eps);
    const before = Math.floor(cycle - offset);
    const plant = (n) => ({ cycle: n + offset, x: s.distance + (n + offset - s.cycle) * stride(g), reach: g.reach });
    if (Math.min(last, before) >= first) left = plant(Math.min(last, before));
    if (left && Math.max(first, before + 1) <= last) return [left, plant(Math.max(first, before + 1))];
  }
  throw new Error("No bracketing horse footfalls for gaitPlan");
}
function interpolatedPlant(runs, cycle) {
  const i = runs.findIndex((s2) => cycle <= s2.endCycle), s = runs[i], p = runs[i - 1];
  if (!p || cycle >= s.cycle) return { cycle, x: s.distance + (cycle - s.cycle) * stride(s.gait), reach: s.gait.reach };
  const duration = s.start - p.end;
  let lo = 0, hi = 1;
  for (let n = 0; n < 36; n++) {
    const mid = (lo + hi) / 2;
    const c = p.endCycle + duration * (p.gait.hz * mid + (s.gait.hz - p.gait.hz) * integral(mid));
    if (c < cycle) lo = mid;
    else hi = mid;
  }
  const u = (lo + hi) / 2;
  return {
    cycle,
    x: p.distance + speed(p.gait) * (p.end - p.start) + duration * (speed(p.gait) * u + (speed(s.gait) - speed(p.gait)) * integral(u)),
    reach: mix(p.gait.reach, s.gait.reach, smooth(u))
  };
}
function walkBetweenStops(distance, span, id) {
  const walk = HORSE_GAITS.walk;
  const count = Math.max(4, Math.ceil(4 * span / stride(walk)) + 1);
  const beat = span / (count - 1);
  const edge = Math.min(count / 2, 4), factor = 1 - 0.5 / edge;
  const progress = distance / beat;
  const position = progress < edge - 0.5 ? progress / factor : progress > count - edge - 0.5 ? count - (count - 1 - progress) / factor : progress + 0.5;
  const at2 = (p) => beat * (p < edge ? p * factor : p > count - edge ? count - 1 - (count - p) * factor : p - 0.5);
  const first = 4 * walk.strikes[id] + 0.5;
  const last = first + 4 * Math.floor((count - first) / 4);
  const centre = Math.max(first, Math.min(last, first + 4 * Math.round((position - first) / 4)));
  const a = centre === first ? 0 : at2(centre - 2), b = centre === last ? span : at2(centre + 2);
  const half = Math.min(2 * (1 - walk.duty), centre, count - centre);
  const u = Math.min(1, Math.max(0, 0.5 + (position - centre) / (2 * half)));
  const contact = u === 0 || u === 1;
  return { x: mix(a, b, smooth(u)) - distance, contact, swing: contact ? 0 : u, amplitude: Math.min(1, (b - a) / stride(walk)) };
}
function footfall(clock, id) {
  const { runs, cycle, distance, from } = clock;
  if (clock.speed === 0) return { x: 0, swing: 0, contact: true, amplitude: 0 };
  if (!runs) {
    const raw = frac(cycle - from.strikes[id]), { duty: duty2, reach } = from;
    const p = raw < eps || raw > 1 - eps ? 0 : Math.abs(raw - duty2) < eps ? duty2 : raw;
    const contact = p < duty2, swing2 = contact ? 0 : (p - duty2) / (1 - duty2);
    return { x: reach + stride(from) * (smooth(swing2) - p), swing: swing2, contact, amplitude: 1 };
  }
  for (let i = 1; i < runs.length - 1; i++) {
    const start2 = runs[i - 1], end2 = runs[i + 1];
    if (runs[i].gait === HORSE_GAITS.walk && !start2.gait.hz && !end2.gait.hz && distance >= start2.distance && distance <= end2.distance && end2.distance > start2.distance) {
      return walkBetweenStops(distance - start2.distance, end2.distance - start2.distance, id);
    }
  }
  let [a, b] = neighbours(runs, id, cycle);
  if (!a.reach || !b.reach) {
    const stop = !a.reach ? a : b, moving = stop === a ? b : a;
    const sign = stop === a ? 1 : -1;
    const rank = { hindNear: 0, foreNear: 1, hindFar: 2, foreFar: 3 }[id];
    const offset = 0.16 + 0.23 * rank;
    if (b.cycle - a.cycle > offset + 0.42) {
      const brace = interpolatedPlant(runs, stop.cycle + sign * offset);
      brace.reach = Math.max(brace.reach, moving.reach * 0.85);
      if (cycle < brace.cycle) b = brace;
      else a = brace;
    }
  }
  const beats = b.cycle - a.cycle, count = Math.max(1, Math.round(beats));
  if (count > 1) {
    const step2 = beats / count, n = Math.min(count - 1, Math.floor((cycle - a.cycle) / step2));
    const start2 = a.cycle + n * step2;
    if (n > 0) a = interpolatedPlant(runs, start2);
    if (n < count - 1) b = interpolatedPlant(runs, start2 + step2);
  }
  const dx = b.x - a.x, position = distance - a.x;
  const leave = a.reach || Math.min(42, Math.max(1, dx - 2.2 * b.reach));
  const arrive = b.reach || Math.min(42, Math.max(1, dx - 2.2 * a.reach));
  const stepLength = dx / (b.cycle - a.cycle);
  const duty = Math.max(0.3, Math.min(0.8, 2 * Math.max(leave, arrive) / stepLength));
  const compress = Math.min(1, duty * dx / (leave + arrive));
  const start = leave * compress, end = dx - arrive * compress;
  const tolerance = eps * stepLength;
  if (position < start - tolerance) return { x: -position, swing: 0, contact: true, amplitude: 0 };
  if (position >= end - tolerance) return { x: dx - position, swing: 0, contact: true, amplitude: 0 };
  const swing = Math.max(0, (position - start) / (end - start));
  return { x: dx * smooth(swing) - position, swing, contact: false, amplitude: Math.min(1, (end - start) / (stepLength * (1 - duty))) };
}

// src/character/horse/horse.ts
var HORSE_GROUND = 136;
var tau2 = 2 * Math.PI;
var frac2 = (n) => n - Math.floor(n);
var HORSE_SKELETON = {
  id: "gewu-horse-v1",
  fore: { root: { x: 78, y: 1 }, track: 77, lengths: [37, 50, 47] },
  hind: { root: { x: -83, y: -8 }, track: -87, lengths: [48, 54, 44] },
  withers: { x: 57, y: -35 },
  croup: { x: -83, y: -28 },
  saddle: { x: -9, y: -51 },
  tail: { x: -111, y: -19 }
};
function at(p, x, y) {
  const c = Math.cos(p.angle), s = Math.sin(p.angle);
  return { x: p.x + x * c - y * s, y: p.y + x * s + y * c };
}
var step = (p, length, a) => ({ x: p.x + length * Math.cos(a), y: p.y + length * Math.sin(a) });
var acos = (v) => Math.acos(Math.max(-1, Math.min(1, v)));
function bend(a, b, length, reach, direction) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
  const maxAngle = acos((length * length + d * d - reach * reach) / (2 * length * d));
  return step(a, length, Math.atan2(dy, dx) + direction * maxAngle);
}
function hoofTarget(id, clock) {
  const fore = id.startsWith("fore"), near = id.endsWith("Near");
  const def = fore ? HORSE_SKELETON.fore : HORSE_SKELETON.hind;
  const { x, swing, contact, amplitude } = footfall(clock, id);
  const arc = Math.sin(Math.PI * swing) ** 2;
  const lift = (g) => {
    const ease = g.base === "trot" ? 2 * (1 - arc) ** 3 : g.base === "gallop" ? 0.65 * (1 - arc) : 0;
    return g.lift * arc * (1 + ease);
  };
  const rise = amplitude * mix(lift(clock.from), lift(clock.to), clock.weight);
  const sweep = Math.abs(x) <= 46 ? x : Math.sign(x) * (46 + 14 * Math.tanh((Math.abs(x) - 46) / 14));
  const sole = { x: def.track + (near ? 3 : -3) + sweep, y: HORSE_GROUND - rise };
  const roll = 0.54 * arc * (0.25 + Math.sin(tau2 * swing));
  const hoofAngle = contact ? 0 : Math.max(-rise / 10, Math.min(rise / 14, roll));
  const ankle = at({ ...sole, angle: hoofAngle }, -6, -17);
  return { id, fore, near, sole, ankle, contact, hoofAngle };
}
function settleBody(body, hooves) {
  let floor = -Infinity;
  for (const h of hooves) {
    const def = h.fore ? HORSE_SKELETON.fore : HORSE_SKELETON.hind;
    const pivot = at(body, def.root.x + (h.near ? 3 : -3), def.root.y);
    const radius = def.lengths[0] + def.lengths[1] + def.lengths[2] - 4;
    const vertical = Math.sqrt(radius ** 2 - (h.ankle.x - pivot.x) ** 2);
    floor = Math.max(floor, h.ankle.y - (pivot.y - body.y) - vertical);
  }
  const delta = floor - body.y;
  if (delta > -6) body.y += delta >= 6 ? delta : (delta + 6) ** 2 / 24;
}
function legAt(h, body) {
  const { fore, near, ankle, sole } = h;
  const def = fore ? HORSE_SKELETON.fore : HORSE_SKELETON.hind;
  const root = at(body, def.root.x + (near ? 3 : -3), def.root.y);
  const [a, b, c] = def.lengths;
  const height = (HORSE_GROUND - sole.y) / 44;
  const direction = fore ? 1 : -1;
  const upper = bend(root, ankle, a, b + c, direction * (fore ? 0.65 - 0.19 * height : 0.83));
  const joint = bend(upper, ankle, b, c, -direction);
  return { ...h, root, upper, joint };
}
function bodyMotion(g, beat, breath) {
  const galloping = g.base === "gallop";
  const load = galloping ? Math.cos(beat - 0.44 * tau2) : g.base === "halt" ? 1 : Math.cos(2 * beat - g.duty * tau2);
  const sway = Math.sin(beat);
  const y = g.bounce * load + 0.8 * breath + (galloping ? 2.5 : 0);
  const angle = galloping ? 0.055 * Math.sin(beat - 0.42 * tau2) : g.base === "halt" ? 4e-3 * breath : 0.017 * sway;
  const nod = galloping ? 0.118 * Math.cos(beat - 0.52 * tau2) : g.base === "trot" ? 0.077 * load : g.base === "walk" ? 0.061 * sway : 0;
  return { y, angle, nod, load };
}
function evaluateHorse(motion) {
  const { frame, fps, staticPose = false } = motion;
  if (!Number.isFinite(frame) || !Number.isFinite(fps) || fps <= 0 || !Number.isFinite(frame / fps)) throw new Error("Horse needs a finite frame and positive fps");
  const t2 = staticPose ? 0 : frame / fps;
  const clock = sampleClock(motion, t2);
  const { from, to, weight } = clock;
  if (!Number.isFinite(clock.cycle) || !Number.isFinite(clock.distance)) throw new Error("Horse clock exceeds finite cadence or travel range");
  const phase = frac2(clock.cycle), beat = phase * tau2;
  const breath = Math.sin(t2 * tau2 / 4);
  const a = bodyMotion(from, beat, breath), b = from === to ? a : bodyMotion(to, beat, breath);
  const load = mix(a.load, b.load, weight), trail = mix(from.trail, to.trail, weight);
  const body = { x: 0, y: mix(a.y, b.y, weight), angle: mix(a.angle, b.angle, weight) };
  const targets = LEG_IDS.map((id) => hoofTarget(id, clock));
  settleBody(body, targets);
  const anchor = (p) => at(body, p.x, p.y);
  const neck = { ...anchor(HORSE_SKELETON.withers), angle: body.angle + 0.016 * breath + mix(a.nod, b.nod, weight) };
  const head = { ...at(neck, 64, -66), angle: neck.angle * 0.55 + 0.023 * Math.sin(t2 * tau2 / 3) };
  const tailRoot = anchor(HORSE_SKELETON.tail);
  const tailMid = step(tailRoot, 48, 2.08 + trail + 0.1 * Math.sin(t2 * tau2 / 2));
  const tailEnd = step(tailMid, 71, 1.63 + trail + 0.15 * Math.sin(t2 * tau2 / 2 - 1) + 0.07 * Math.sin(beat));
  const legs = targets.map((h) => legAt(h, body));
  return {
    id: HORSE_SKELETON.id,
    gait: to.base,
    gaitId: to.id,
    energy: mix(from.energy, to.energy, weight),
    phase,
    load,
    body,
    neck,
    head,
    legs,
    croup: anchor(HORSE_SKELETON.croup),
    tailRoot,
    tailMid,
    tailEnd,
    saddle: anchor(HORSE_SKELETON.saddle),
    bit: at(head, 31, 47),
    travelX: clock.distance,
    speed: staticPose ? 0 : clock.speed,
    eyeOpen: Math.min(1, Math.abs(frac2(t2 / 4 + 0.1) - 0.5) * 55)
  };
}

// src/character/horse/HorseSkin.tsx
var HORSE_COATS = {
  chestnut: { light: "#F0AD64", mid: "#BB6039", dark: "#6F2C24", shadow: "#411F21", hair: "#281B24", silk: "#1D6264" },
  pearl: { light: "#FFFAE3", mid: "#D1D7D4", dark: "#788DA0", shadow: "#425364", hair: "#384353", silk: "#9D302F" },
  black: { light: "#8192AD", mid: "#3B485F", dark: "#23263B", shadow: "#171829", hair: "#17141F", silk: "#B7332B" }
};
var ink2 = "#211722";
var brass = "#F3C771";
var ivory = "#FFF3D1";
var leather = "#6C2E28";
var red = "#B52B2C";
var pin = (p) => `translate(${p.x} ${p.y}) rotate(${p.angle * 180 / Math.PI})`;
var xy = (p) => `${p.x} ${p.y}`;
var segment = (a, b) => pin({ ...a, angle: Math.atan2(b.y - a.y, b.x - a.x) });
function muscle(a, b, ra, rb, bulge) {
  const dx = b.x - a.x, dy = b.y - a.y, length = Math.hypot(dx, dy);
  const point = (t2, r) => `${a.x + dx * t2 + dy * r / length} ${a.y + dy * t2 - dx * r / length}`;
  return `M${point(0, ra)} C${point(0.3, ra + bulge)} ${point(0.72, rb)} ${point(1, rb)}
    A${rb} ${rb} 0 0 1 ${point(1, -rb)} C${point(0.72, -rb)} ${point(0.28, -ra - bulge * 0.65)} ${point(0, -ra)}
    A${ra} ${ra} 0 0 1 ${point(0, ra)}Z`;
}
function HorseLegArt({ leg, coat, idPrefix }) {
  const { near, fore, root, upper, joint, ankle, sole } = leg;
  const edge = near ? coat.shadow : ink2;
  const light = near ? coat.light : coat.mid;
  const sock = near ? ivory : "#A9A29B";
  const elbow = fore ? 10.7 : 13.3;
  const contour4 = muscle(root, upper, fore ? 17 : 22, elbow, 3.7) + muscle(upper, joint, elbow, 6.2, 2.6) + muscle(joint, ankle, 6.2, 4.5, -1.8) + muscle(ankle, at({ ...sole, angle: leg.hoofAngle }, -1, -7), 4.5, 4.8, 0);
  const shape = `${idPrefix}_${leg.id}`;
  return /* @__PURE__ */ element("g", { "data-leg": leg.id, "data-planted": leg.contact, stroke: "none" }, /* @__PURE__ */ element("defs", null, /* @__PURE__ */ element("path", { id: shape, d: contour4, fillRule: "nonzero" })), /* @__PURE__ */ element("use", { href: `#${shape}`, fill: edge, stroke: edge, strokeWidth: 1.65 }), /* @__PURE__ */ element("use", { href: `#${shape}`, fill: `url(#${idPrefix}_${near ? "sun" : "shade"})` }), /* @__PURE__ */ element("g", { transform: segment(root, upper) }, /* @__PURE__ */ element("path", { d: fore ? "M0 12 Q24 16 41 6 Q24 9 7 1Z" : "M0 18 Q36 19 52 7 Q38 12 6 0Z", fill: edge, opacity: 0.34 })), /* @__PURE__ */ element("g", { transform: segment(upper, joint) }, /* @__PURE__ */ element("path", { d: `M-3 ${-elbow + 3} Q17 ${-elbow - 1} 41 -4 Q14 -6 9 -2Z`, fill: light, opacity: 0.62 }), /* @__PURE__ */ element("path", { d: `M-4 3 Q12 ${elbow - 3} 42 3 Q19 ${elbow + 1} 7 ${elbow - 1} Q-2 ${elbow - 2} -4 3Z`, fill: edge, opacity: 0.46 }), /* @__PURE__ */ element("path", { d: "M8 -6 Q24 -7 35 -4", stroke: near ? ivory : light, strokeWidth: 0.84, fill: "none", opacity: 0.56 })), /* @__PURE__ */ element("g", { transform: segment(joint, ankle) }, /* @__PURE__ */ element("path", { d: "M-3 -3 Q0 -6 5 -4 Q13 -2 27 -3 Q14 0 5 -1Z", fill: light, opacity: 0.58 }), /* @__PURE__ */ element("path", { d: "M-1 3 Q12 2 32 2 L34 4 Q13 3 3 5Z", fill: edge, opacity: 0.6 }), /* @__PURE__ */ element("path", { d: "M26 -4.4 L30 -2 L28 0 L32 2 L30 4.2 L44 4.3 L44 -4.3Z", fill: sock })), /* @__PURE__ */ element("g", { "data-hoof": leg.id, transform: pin({ ...sole, angle: leg.hoofAngle }) }, /* @__PURE__ */ element("path", { d: "M-10.4 -17 Q-10 -22 -5 -21 Q-2 -21 -1.4 -17 L4 -9 L-5 -6 Q-9 -10 -10.4 -17Z", fill: sock }), /* @__PURE__ */ element("path", { d: "M-10 -17 Q-7 -13 -1 -15 L3 -10 L-5 -8Z", fill: coat.shadow, opacity: 0.32 }), /* @__PURE__ */ element("path", { d: "M-6 -10 L4 -11 Q10 -8 12 -0.5 H-8Z", fill: ink2, stroke: edge, strokeWidth: 0.9 }), /* @__PURE__ */ element("path", { d: "M-5 -8 L3 -9 Q6 -8 8 -4 L-4 -5Z", fill: near ? coat.dark : coat.shadow }), /* @__PURE__ */ element("path", { d: "M-5 -8 L3 -9 L6 -6 M-7 -2 H10", fill: "none", stroke: near ? brass : coat.dark, strokeWidth: 0.95 })));
}
function FarHorse({ horse: h, coat: c }) {
  const leg = (l) => {
    const { root: r2, upper: u, joint: j, ankle: a, sole: s } = l;
    const fill = l.near ? c.dark : c.shadow;
    return /* @__PURE__ */ element("g", { key: l.id, "data-leg": l.id, "data-planted": l.contact }, /* @__PURE__ */ element("path", { d: `M${xy(r2)} L${xy(u)} ${xy(j)} ${xy(a)}`, stroke: fill, strokeWidth: 11, fill: "none" }), /* @__PURE__ */ element("path", { d: muscle(r2, u, l.fore ? 16 : 21, 10, 2) + muscle(u, j, 10, 5.5, 1), fill, stroke: "none" }), /* @__PURE__ */ element("path", { "data-hoof": l.id, transform: pin({ ...s, angle: l.hoofAngle }), d: "M-11 -18 L-2 -20 L4 -10 L11 0 H-7 L-6 -9 Z", fill: ink2, stroke: "none" }));
  };
  const { tailRoot: r, tailMid: m, tailEnd: e } = h;
  return /* @__PURE__ */ element("g", { "data-horse-skin": "courser", "data-detail": "far", stroke: c.shadow, strokeWidth: 1.5, strokeLinejoin: "round", strokeLinecap: "round" }, h.legs.filter((l) => !l.near).map(leg), /* @__PURE__ */ element("path", { "data-horse-part": "tail", d: `M${r.x + 9} ${r.y - 11} Q${m.x - 28} ${m.y - 8} ${e.x - 16} ${e.y} Q${m.x + 11} ${m.y} ${r.x + 9} ${r.y + 8}Z`, fill: c.hair }), h.legs.filter((l) => l.near).map(leg), /* @__PURE__ */ element("path", { "data-horse-part": "barrel", transform: pin(h.body), d: "M-113 8 Q-123 -60 -67 -49 Q-4 -27 57 -49 Q114 -44 103 9 Q86 44 43 31 Q0 43 -52 30 Q-106 40 -113 8Z", fill: c.mid }), /* @__PURE__ */ element("g", { "data-horse-part": "neck", transform: pin(h.neck) }, /* @__PURE__ */ element("path", { d: "M-35 -4 Q-6 -18 10 -55 Q39 -93 65 -78 L49 -46Z", fill: c.hair }), /* @__PURE__ */ element("path", { d: "M-16 -6 Q23 -37 47 -74 L69 -69 Q52 -23 41 16 Q29 38 -1 30", fill: c.mid })), /* @__PURE__ */ element("g", { "data-horse-part": "head", transform: pin(h.head) }, /* @__PURE__ */ element("path", { d: "M-21 -35 L-8 -16 L5 -35 L9 -15 Q19 -11 27 25 L44 44 Q47 62 25 54 L2 32 Q-22 30 -21 -35Z", fill: c.mid }), /* @__PURE__ */ element("path", { d: "M-14 -11 L-7 13 L31 47 M19 42 L35 31", stroke: ink2, strokeWidth: 4, fill: "none" }), /* @__PURE__ */ element("circle", { cx: 6, cy: 6, r: 2.8, fill: ink2 }), /* @__PURE__ */ element("circle", { cx: 31, cy: 47, r: 4, fill: brass })), /* @__PURE__ */ element("g", { "data-horse-part": "saddle", transform: pin(h.body) }, /* @__PURE__ */ element("path", { d: "M-64 -42 H31 V3 L-9 23 L-60 3 Z", fill: c.silk, stroke: brass }), /* @__PURE__ */ element("path", { d: "M-51 -60 Q-11 -34 30 -63 L24 -39 H-45Z", fill: leather })));
}
var HorseSkin = (props) => {
  if (props.detail === "far") return /* @__PURE__ */ element(FarHorse, { ...props });
  const { horse: h, coat: c, idPrefix } = props;
  const body = `url(#${idPrefix}_coat)`, mane = `url(#${idPrefix}_mane)`;
  const silk = `url(#${idPrefix}_silk)`, gilt = `url(#${idPrefix}_gilt)`;
  const { tailRoot: r, tailMid: m, tailEnd: e } = h;
  const legArt = (leg) => /* @__PURE__ */ element(HorseLegArt, { key: leg.id, leg, coat: c, idPrefix });
  return /* @__PURE__ */ element("g", { "data-horse-skin": "courser", stroke: c.shadow, strokeWidth: 1.05, strokeLinejoin: "round", strokeLinecap: "round" }, /* @__PURE__ */ element("defs", null, /* @__PURE__ */ element("radialGradient", { id: `${idPrefix}_coat`, cx: "37%", cy: "24%", r: "85%" }, /* @__PURE__ */ element("stop", { stopColor: c.light }), /* @__PURE__ */ element("stop", { offset: "0.47", stopColor: c.mid }), /* @__PURE__ */ element("stop", { offset: "0.83", stopColor: c.dark }), /* @__PURE__ */ element("stop", { offset: "1", stopColor: c.shadow })), /* @__PURE__ */ element("linearGradient", { id: `${idPrefix}_sun`, x1: "0", y1: "0", x2: "14%", y2: "100%" }, /* @__PURE__ */ element("stop", { stopColor: c.dark }), /* @__PURE__ */ element("stop", { offset: "0.4", stopColor: c.mid }), /* @__PURE__ */ element("stop", { offset: "0.63", stopColor: c.dark }), /* @__PURE__ */ element("stop", { offset: "1", stopColor: c.shadow })), /* @__PURE__ */ element("linearGradient", { id: `${idPrefix}_shade`, x2: "0", y2: "1" }, /* @__PURE__ */ element("stop", { stopColor: ink2 }), /* @__PURE__ */ element("stop", { offset: "0.61", stopColor: c.dark }), /* @__PURE__ */ element("stop", { offset: "1", stopColor: c.shadow })), /* @__PURE__ */ element("linearGradient", { id: `${idPrefix}_mane`, x2: "80%", y2: "80%" }, /* @__PURE__ */ element("stop", { stopColor: c.hair }), /* @__PURE__ */ element("stop", { offset: "0.46", stopColor: ink2 }), /* @__PURE__ */ element("stop", { offset: "1", stopColor: c.hair })), /* @__PURE__ */ element("linearGradient", { id: `${idPrefix}_silk`, x2: "87%", y2: "64%" }, /* @__PURE__ */ element("stop", { stopColor: c.shadow }), /* @__PURE__ */ element("stop", { offset: "0.49", stopColor: c.silk }), /* @__PURE__ */ element("stop", { offset: "1", stopColor: c.shadow })), /* @__PURE__ */ element("linearGradient", { id: `${idPrefix}_gilt`, x2: "28%", y2: "1" }, /* @__PURE__ */ element("stop", { stopColor: ivory }), /* @__PURE__ */ element("stop", { offset: "0.3", stopColor: brass }), /* @__PURE__ */ element("stop", { offset: "0.6", stopColor: "#A7632A" }), /* @__PURE__ */ element("stop", { offset: "1", stopColor: brass }))), h.legs.filter((l) => !l.near).map(legArt), /* @__PURE__ */ element("g", { "data-horse-part": "tail" }, /* @__PURE__ */ element("path", { d: `M${r.x + 7} ${r.y - 13} Q${m.x - 4} ${r.y - 16} ${m.x - 11} ${m.y - 5} Q${e.x + 4} ${e.y - 18} ${e.x - 22} ${e.y - 8} L${e.x - 5} ${e.y - 12} L${e.x - 13} ${e.y} Q${e.x + 18} ${e.y - 8} ${m.x + 13} ${m.y + 3} Q${m.x + 17} ${r.y + 9} ${r.x + 7} ${r.y + 5}Z`, fill: mane }), /* @__PURE__ */ element("path", { d: `M${xy(r)} Q${m.x - 2} ${r.y + 2} ${m.x - 3} ${m.y} T${e.x - 2} ${e.y - 20} M${m.x + 6} ${m.y} Q${e.x + 14} ${e.y - 26} ${e.x + 3} ${e.y - 16}`, stroke: c.light, opacity: 0.39, fill: "none" }), /* @__PURE__ */ element("path", { d: `M${r.x - 4} ${r.y - 9} Q${m.x - 8} ${r.y - 12} ${m.x - 9} ${m.y - 4} Q${e.x - 2} ${e.y - 14} ${e.x - 18} ${e.y - 5} M${m.x + 5} ${m.y + 3} Q${e.x + 18} ${e.y - 14} ${e.x - 4} ${e.y - 4}`, fill: "none", stroke: c.mid, opacity: 0.56, strokeWidth: 0.9 })), h.legs.filter((l) => l.near).map(legArt), /* @__PURE__ */ element("g", { transform: pin(h.body), "data-horse-part": "barrel" }, /* @__PURE__ */ element("path", { d: "M-114 9 C-132 -28 -107 -54 -72 -50 C-41 -48 -31 -36 -3 -37 Q29 -37 58 -49 Q101 -44 107 -11 Q112 20 85 30 Q73 38 51 32 C25 33 -6 47 -42 32 Q-66 24 -74 27 C-88 37 -109 29 -114 9Z", fill: body }), /* @__PURE__ */ element("path", { d: "M-112 -11 C-108 -47 -78 -51 -50 -37 Q-86 -41 -102 -17Z M-42 11 Q-3 25 45 14 Q-1 45 -42 21Z", stroke: "none", fill: c.light, opacity: 0.52 }), /* @__PURE__ */ element("path", { d: "M-100 21 Q-107 -6 -80 -21 Q-98 -4 -75 23 Q-91 16 -100 21Z M34 18 Q59 21 63 -18 Q82 12 60 30Z", fill: c.dark, stroke: "none", opacity: 0.74 }), /* @__PURE__ */ element("path", { d: "M-105 -15 Q-91 -40 -61 -37 M-101 -10 L-96 -16", stroke: ivory, opacity: 0.57, fill: "none", strokeWidth: 2.3 }), /* @__PURE__ */ element("path", { d: "M-82 5 Q-77 19 -66 21 M69 9 Q75 20 89 19", stroke: c.dark, fill: "none" })), /* @__PURE__ */ element("g", { transform: pin(h.neck), "data-horse-part": "neck" }, /* @__PURE__ */ element("path", { d: "M65 -82 C37 -96 13 -67 2 -46 L-12 -35 L-5 -36 Q-17 -16 -37 -11 L-25 -10 L-41 0 Q-6 7 22 -14 L66 -61Z", fill: mane }), /* @__PURE__ */ element("path", { d: "M52 -77 Q30 -77 12 -43 L3 -32 M26 -48 Q10 -18 -10 -12 M41 -67 Q28 -58 19 -34 T-9 -4", stroke: c.light, opacity: 0.46, fill: "none" }), /* @__PURE__ */ element("path", { d: "M45 -79 Q21 -84 3 -55 L17 -63 Q10 -49 -7 -40 Q17 -46 26 -61 Q13 -40 1 -31 Q17 -38 31 -60Z", fill: mane, stroke: "none" }), /* @__PURE__ */ element("path", { d: "M39 -78 Q23 -77 10 -63 M31 -65 Q15 -42 3 -40", fill: "none", stroke: c.light, opacity: 0.49, strokeWidth: 0.8 }), /* @__PURE__ */ element("path", { d: "M-19 -7 C7 -22 23 -82 57 -78 L76 -54 C49 -43 58 4 35 22 Q23 37 -1 30", fill: body }), /* @__PURE__ */ element("path", { d: "M74 -56 Q50 -45 45 -12 Q41 16 24 21 Q36 6 32 -17Z", fill: c.dark, stroke: "none" }), /* @__PURE__ */ element("path", { d: "M1 -7 Q30 -47 44 -51 Q33 -32 24 -12 L17 -5 L23 -22Z", fill: c.light, stroke: "none", opacity: 0.8 }), /* @__PURE__ */ element("path", { d: "M-10 -13 Q-3 12 43 24 L39 33 Q0 27 -19 -7Z", fill: leather }), /* @__PURE__ */ element("path", { d: "M-14 -9 Q1 18 41 28", stroke: brass, fill: "none" }), /* @__PURE__ */ element("g", { transform: "translate(23 22)" }, /* @__PURE__ */ element("path", { d: "M-4 1 L-12 26 L-5 20 L-3 32 L4 22 L8 25 L4 0Z", fill: red }), /* @__PURE__ */ element("circle", { r: 8, fill: brass }), /* @__PURE__ */ element("path", { d: "M0 -5 L4 0 L0 5 L-4 0Z", fill: red }))), /* @__PURE__ */ element("g", { transform: pin(h.head), "data-horse-part": "head" }, /* @__PURE__ */ element("path", { d: "M-3 -11 Q-5 -25 5 -36 Q11 -23 8 -11Z", fill: c.dark }), /* @__PURE__ */ element("path", { d: "M-19 -4 Q-27 -22 -21 -36 Q-9 -28 -7 -13Z", fill: c.mid }), /* @__PURE__ */ element("path", { d: "M-19 -27 L-13 -14 L-19 -10Z", stroke: "none", fill: c.dark }), /* @__PURE__ */ element("path", { d: "M-21 -9 C-8 -24 12 -17 17 0 L23 14 L24 19 Q27 28 41 38 Q49 47 41 54 L33 58 Q25 61 21 54 L1 31 Q-23 30 -23 8Z", fill: body }), /* @__PURE__ */ element("path", { d: "M-19 9 Q-12 24 4 20 L24 48 L1 30 Q-16 29 -19 9Z", fill: c.dark, stroke: "none" }), /* @__PURE__ */ element("path", { d: "M10 -9 L17 0 L22 14 L20 15 Q26 30 39 40 L31 43 L15 15 L9 10Z", fill: ivory, stroke: "none" }), /* @__PURE__ */ element("path", { d: "M20 49 Q24 36 38 37 Q50 42 42 53 Q38 60 27 57Z", fill: c.shadow }), /* @__PURE__ */ element("ellipse", { cx: 37, cy: 44, rx: 3.8, ry: 2.1, transform: "rotate(29 37 44)", fill: ink2 }), /* @__PURE__ */ element("path", { d: "M28 50 Q36 54 42 50", fill: "none", stroke: ivory, strokeWidth: 1.2 }), /* @__PURE__ */ element("path", { d: "M-2 -1 Q7 -7 14 3 Q7 0 3 2Z M-7 8 Q-1 15 9 12 Q-4 21 -7 8Z", fill: c.dark, stroke: "none", opacity: 0.61 }), /* @__PURE__ */ element("g", { transform: `translate(6 6) scale(1 ${0.12 + 0.88 * h.eyeOpen})` }, /* @__PURE__ */ element("path", { d: "M-7 -2 Q0 -5 6 0 Q1 6 -7 -2Z", fill: ink2 }), /* @__PURE__ */ element("path", { d: "M-3 0 Q0 2 4 0", fill: "none", stroke: brass, strokeWidth: 0.72 }), /* @__PURE__ */ element("circle", { cx: 2, cy: -1, r: 1.25, fill: ivory, stroke: "none" })), /* @__PURE__ */ element("path", { d: "M-3 4 Q3 -1 12 5 M28 40 Q34 36 41 40", stroke: c.light, opacity: 0.75, fill: "none" }), /* @__PURE__ */ element("path", { d: "M-13 -13 Q8 -27 25 -6 L16 -9 L19 -3 Q3 -14 -13 -13Z", fill: mane }), /* @__PURE__ */ element("path", { d: "M-14 -11 L-7 13 L27 48 M-18 -7 Q0 -1 15 -8 M16 38 L31 29", fill: "none", stroke: ink2, strokeWidth: 6 }), /* @__PURE__ */ element("path", { d: "M-14 -11 L-7 13 L27 48 M-18 -7 Q0 -1 15 -8 M16 38 L31 29", fill: "none", stroke: leather, strokeWidth: 3.5 }), /* @__PURE__ */ element("circle", { cx: -7, cy: 13, r: 5, fill: brass }), /* @__PURE__ */ element("circle", { cx: -7, cy: 13, r: 2, fill: red, stroke: "none" }), /* @__PURE__ */ element("path", { d: "M-15 -7 L-10 -5 M21 36 L27 32", stroke: brass, strokeWidth: 3 }), /* @__PURE__ */ element("circle", { cx: 31, cy: 47, r: 4.8, fill: "none", stroke: brass, strokeWidth: 2.5 })), /* @__PURE__ */ element("g", { transform: pin(h.body), "data-horse-part": "saddle" }, /* @__PURE__ */ element("path", { d: "M-3 -36 L4 37 L16 36 L12 -37Z", fill: leather }), /* @__PURE__ */ element("path", { d: "M-65 -46 L32 -46 Q24 -21 31 4 L-9 24 L-63 3 Q-54 -11 -65 -46Z", fill: silk }), /* @__PURE__ */ element("path", { d: "M-59 -42 Q-52 -17 -57 -1 L-9 18 L26 1 L24 -31", fill: "none", stroke: brass, strokeWidth: 1.8 }), /* @__PURE__ */ element("path", { d: "M-55 -37 Q-50 -16 -53 -3 L-9 14 L22 -1 M-52 -23 L-9 -5 L23 -18", fill: "none", stroke: ivory, opacity: 0.66, strokeWidth: 0.75 }), /* @__PURE__ */ element("path", { d: "M-50 -9 L-32 -21 L-15 -8 L-32 5Z M-45 -9 L-32 -17 L-21 -8 L-32 1Z", fill: gilt, fillRule: "evenodd", stroke: "none" }), /* @__PURE__ */ element("path", { d: "M-42 -9 Q-34 -8 -32 -15 Q-30 -8 -23 -9 Q-30 -7 -32 -1 Q-34 -7 -42 -9Z", fill: gilt, stroke: "none" }), /* @__PURE__ */ element("path", { d: "M-55 -4 L-60 9 L-53 8 L-51 16 L-47 -3Z", fill: red }), /* @__PURE__ */ element("circle", { cx: -52, cy: -5, r: 3.4, fill: brass }), /* @__PURE__ */ element("path", { d: "M-53 -62 L-43 -62 Q-25 -44 9 -52 L25 -66 L34 -59 L24 -40 Q-1 -27 -47 -40Z", fill: leather }), /* @__PURE__ */ element("path", { d: "M-48 -59 Q-18 -35 14 -51 L27 -62", stroke: brass, strokeWidth: 3, fill: "none" })));
};
var HorseSkeletonArt = ({ horse: h }) => {
  const chain = (points, color, key) => /* @__PURE__ */ element("g", { key, "data-chain": key }, /* @__PURE__ */ element("polyline", { points: points.map(xy).join(" "), stroke: ink2, strokeWidth: 7 }), /* @__PURE__ */ element("polyline", { points: points.map(xy).join(" "), stroke: color, strokeWidth: 3.2 }), points.map((p, i) => /* @__PURE__ */ element("circle", { key: i, cx: p.x, cy: p.y, r: 3.7, stroke: color, strokeWidth: 1.6, fill: ink2 })));
  return /* @__PURE__ */ element("g", { "data-skeleton-id": h.id, fill: "none", strokeLinejoin: "round", strokeLinecap: "round" }, /* @__PURE__ */ element("path", { d: `M-174 ${HORSE_GROUND} H171`, stroke: ivory, opacity: 0.5, strokeDasharray: "5 6" }), h.legs.map((l) => /* @__PURE__ */ element("g", { key: l.id }, chain([l.fore ? h.neck : h.croup, l.root, l.upper, l.joint, l.ankle, l.sole], l.near ? "#71F0D0" : "#78A2DD", l.id), l.contact && /* @__PURE__ */ element("path", { d: `M${l.sole.x - 9} ${HORSE_GROUND}h18`, stroke: brass, strokeWidth: 4 }))), chain([h.croup, h.body, h.neck, h.head, h.bit], brass, "spine"), chain([h.croup, h.tailRoot, h.tailMid, h.tailEnd], "#A7BDDA", "tail"), chain([h.body, h.saddle], "#F39775", "seat"));
};

// src/character/horse/MountedRig.tsx
function evaluateRide(motion, bodyScale, seed = 1, armed = false, definition, nearWrist) {
  validateBodyScale(bodyScale);
  const horse = evaluateHorse(motion);
  const { saddle, bit, energy, load } = horse;
  const beat = 2 * Math.PI * horse.phase;
  const drive = motion.staticPose ? 0 : energy;
  const flex = drive * (2.7 * load + 0.75 * Math.sin(beat - 0.32));
  const lag = drive * Math.sin(beat - 0.72);
  const turn = horse.body.angle * 180 / Math.PI + energy * (4 - 2 * load);
  const mount = transformToMatrix({ x: saddle.x, y: saddle.y, rotation: turn, scaleX: bodyScale.shoulder, scaleY: bodyScale.height });
  const reach = 0.22 * (bit.x - saddle.x - 161), rise = 0.24 * (bit.y - saddle.y + 3);
  const rider = evaluateSkeleton(definition, {
    frame: motion.frame,
    fps: motion.fps,
    staticPose: motion.staticPose,
    seed,
    view: "side",
    pose: "ride",
    clip: { id: "saddle-response", base: "ride", sample: () => ({ bones: {
      thighR: { rotation: 46 - flex * 0.54 },
      shinR: { rotation: 67 + flex },
      thighL: { rotation: 52 - flex * 0.51 },
      shinL: { rotation: 64 + flex },
      spine: { rotation: -80 + lag * 1.2 },
      neck: { rotation: -7 - lag * 0.8 }
    } }) },
    ik: [
      { chain: ["upperArmL", "forearmL"], target: { x: 49 + reach, y: -45 + rise }, space: "pelvis", bendDirection: -1 },
      { chain: ["upperArmR", "forearmR"], target: nearWrist ?? (armed ? { x: 49, y: -63 } : { x: 43 + reach, y: -41 + rise }), space: "pelvis", bendDirection: -1 }
    ]
  });
  if (!motion.staticPose) {
    const ripple = Math.sin(horse.phase * 2 * Math.PI - 0.8);
    rider.dynamics.wind = rider.dynamics.wind * (1 + 0.45 * energy) + energy * (2 * ripple - 2.5);
  }
  const pelvis = applyMatrix(mount, rider.bones.pelvis.origin);
  mount.e += saddle.x - pelvis.x;
  mount.f += saddle.y - pelvis.y;
  const { handL, footR } = rider.bones;
  const hand = applyMatrix(mount, getBonePoint(rider, "handL", handL.length / 2));
  const stirrup = applyMatrix(mount, applyMatrix(footR.worldMatrix, { x: footR.length * 8 / 18, y: 8 }));
  const chord = Math.hypot(bit.x - hand.x, bit.y - hand.y);
  const slack = Math.min(52, Math.sqrt(Math.max(0, 114 ** 2 - chord ** 2)) * 0.82);
  const control = { x: (hand.x + bit.x) / 2, y: (hand.y + bit.y) / 2 + Math.max(10, slack) + lag };
  const nearHand = armed ? void 0 : applyMatrix(mount, getBonePoint(rider, "handR", rider.bones.handR.length / 2));
  return { horse, rider, mount, hand, nearHand, stirrup, control };
}
var gold = "#F3C771";
var leather2 = "#422126";
var ink3 = "#201720";
function ReinLine({ a, c, b, debug = false }) {
  const curve = `M${a.x} ${a.y} Q${c.x} ${c.y} ${b.x} ${b.y}`;
  return /* @__PURE__ */ element("g", { fill: "none", strokeLinecap: "round" }, /* @__PURE__ */ element("path", { d: curve, stroke: leather2, strokeWidth: 3.6 }), /* @__PURE__ */ element("path", { d: curve, stroke: debug ? "#F39775" : gold, strokeWidth: debug ? 1.8 : 1.1 }));
}
function Reins({ ride, debug = false }) {
  const { hand, control, horse: { bit } } = ride;
  return /* @__PURE__ */ element("g", { "data-tack": "reins" }, /* @__PURE__ */ element(ReinLine, { a: hand, c: control, b: bit, debug }), ride.nearHand && /* @__PURE__ */ element("g", { "data-tack": "near-rein" }, /* @__PURE__ */ element(ReinLine, { a: ride.nearHand, c: { x: control.x, y: control.y + 8 }, b: bit, debug })), /* @__PURE__ */ element("circle", { cx: bit.x, cy: bit.y, r: 2.2, fill: gold }));
}
function ReinGrip({ ride }) {
  const { hand, control, horse: { bit }, mount, rider } = ride;
  const wrist = multiplyMatrix(mount, rider.bones.handL.worldMatrix);
  const local = (p) => toLocalPoint(wrist, p);
  const along = (a2, b) => ({ x: a2.x + 0.14 * (b.x - a2.x), y: a2.y + 0.14 * (b.y - a2.y) });
  const c = along(hand, control), end = along(c, along(control, bit));
  const a = local(hand);
  return /* @__PURE__ */ element("g", { "data-tack": "rein-grip", stroke: "none" }, /* @__PURE__ */ element(ReinLine, { a, c: local(c), b: local(end) }), /* @__PURE__ */ element("circle", { cx: a.x, cy: a.y, r: 2.6, fill: leather2, stroke: gold, strokeWidth: 1.1 }), /* @__PURE__ */ element("circle", { cx: a.x - 0.5, cy: a.y - 0.5, r: 0.9, fill: gold }));
}
function Stirrup({ ride, debug = false }) {
  const { stirrup: f, horse: { saddle: s } } = ride;
  return /* @__PURE__ */ element("g", { "data-tack": "stirrup", strokeLinecap: "round", fill: "none" }, /* @__PURE__ */ element("path", { d: `M${s.x + 8} ${s.y + 9} L${f.x - 7} ${f.y - 14}`, stroke: debug ? "#F39775" : leather2, strokeWidth: debug ? 1.5 : 3.5 }), /* @__PURE__ */ element("path", { d: `M${f.x - 9} ${f.y} q-2 -23 4 -18 q7 2 14 18 Z`, stroke: ink3, strokeWidth: 4.6 }), /* @__PURE__ */ element("path", { d: `M${f.x - 9} ${f.y} q-2 -23 4 -18 q7 2 14 18 Z`, stroke: gold, strokeWidth: 2 }));
}
var shadow = () => /* @__PURE__ */ element("ellipse", { cx: 0, cy: HORSE_GROUND + 1, rx: 140, ry: 6.5, fill: ink3, opacity: 0.36 });
var HorseFrame = (props) => {
  const { horseSkin: Skin = HorseSkin, coat = HORSE_COATS.chestnut, skeletonOnly, debug, style, flipX } = props;
  const horse = evaluateHorse(props), idPrefix = `horse_${props.scope}`;
  if (props.sampleOnly) return horse;
  return /* @__PURE__ */ element("svg", { width: 460, height: 330, viewBox: "-230 -166 460 330", style }, /* @__PURE__ */ element("g", { transform: `scale(${flipX ? -1 : 1} 1)` }, !skeletonOnly && /* @__PURE__ */ element(fragment, null, shadow(), /* @__PURE__ */ element(Skin, { horse, coat, detail: props.detail, idPrefix })), (skeletonOnly || debug) && /* @__PURE__ */ element(HorseSkeletonArt, { horse })));
};
var MountedFrame = (props) => {
  const {
    skin = PrototypeHanfuSkin,
    horseSkin: Steed = HorseSkin,
    coat = HORSE_COATS.chestnut,
    ageStage = "prime",
    weaponOverride,
    handProp,
    seed = 1,
    debug,
    skeletonOnly,
    style,
    flipX,
    detail
  } = props;
  checkHandProp(handProp, true);
  const spec = resolveRigSpec({ spec: props.spec, ageStage, weaponOverride: handProp ? "none" : weaponOverride });
  const wrist = handProp?.mounted?.wrist ?? (spec.slots.weapon === "lantern" ? { x: 72, y: -88 } : void 0);
  const ride = evaluateRide(props, spec.bodyScale, seed, !!handProp || spec.slots.weapon !== "none", props.definition, wrist);
  if (props.sampleOnly) return ride;
  const { horse, rider, mount } = ride;
  const idPrefix = `horse_${props.scope}`;
  return /* @__PURE__ */ element("svg", { width: 460, height: 408, viewBox: "-230 -248 460 408", style, "data-gait": horse.gaitId, "data-travel": horse.travelX, "data-speed": horse.speed }, /* @__PURE__ */ element("g", { transform: `scale(${flipX ? -1 : 1} 1)` }, !skeletonOnly && /* @__PURE__ */ element(fragment, null, shadow(), /* @__PURE__ */ element(Steed, { horse, detail, coat, idPrefix }), /* @__PURE__ */ element(Reins, { ride }), /* @__PURE__ */ element("g", { transform: matrixToSvg(mount), "data-rider": "ride" }, /* @__PURE__ */ element(
    BoundSkin,
    {
      skin,
      handProp,
      detail,
      mount,
      spec,
      rig: rider,
      pose: "ride",
      view: "side",
      ageStage,
      idPrefix: `${idPrefix}_rider`,
      expression: props.expression ?? "calm",
      mouthOpen: Math.max(0, Math.min(1, props.mouthOpen ?? 0)),
      reinGrip: /* @__PURE__ */ element(ReinGrip, { ride }),
      isSilhouette: false,
      rimColor: gold
    }
  )), /* @__PURE__ */ element(Stirrup, { ride })), (skeletonOnly || debug) && /* @__PURE__ */ element("g", { pointerEvents: "none" }, /* @__PURE__ */ element(HorseSkeletonArt, { horse }), /* @__PURE__ */ element(Reins, { ride, debug: true }), /* @__PURE__ */ element(Stirrup, { ride, debug: true }), /* @__PURE__ */ element("g", { transform: matrixToSvg(mount) }, /* @__PURE__ */ element(SkeletonDebugArt, { rig: rider })), /* @__PURE__ */ element("circle", { cx: horse.saddle.x, cy: horse.saddle.y, r: 6, fill: "none", stroke: "#F39775", strokeWidth: 2 }))));
};
export {
  DebugSkeletonSkin,
  HORSE_COATS,
  HORSE_GAITS,
  HUMANOID_SKELETON,
  HorseFrame,
  LamellarArmorSkin,
  MountedFrame,
  PrototypeHanfuSkin,
  SKELETON_POSES,
  SkeletalFrame,
  getSkeletonAnchorMap
};
