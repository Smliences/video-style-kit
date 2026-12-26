/** Gewu Puppet · zero-dependency, absolute-frame SVG actors (rig v1.0.0). */
import {
  SkeletalFrame, HorseFrame, MountedFrame, DebugSkeletonSkin,
  PrototypeHanfuSkin, LamellarArmorSkin, HORSE_COATS,
} from './engine.js';

export { HORSE_GAITS, HUMANOID_SKELETON, SKELETON_POSES, getSkeletonAnchorMap } from './engine.js';

// A neutral, replaceable wardrobe. No production cast or assets are bundled.
const messenger = {
  id: 'messenger', name: '行者', role: '信使',
  bodyScale: { height: 1, shoulder: 1 },
  palette: {
    skin: '#EDC7A8', skinShadow: '#C59073', robePrimary: '#245D61', robeSecondary: '#102E38',
    trimGold: '#EFBC70', cape: '#A03727', hair: '#241B1C', eye: '#1A1516', lip: '#9A4336', sash: '#CA5739',
  },
  slots: { hair: 'topknot_cap', robe: 'scholar_robe', beard: 'none', weapon: 'none' },
  ageVariants: { youth: { heightScale: 0.84, hairStyle: 'orphan_bun' } },
};
const costumes = { hanfu: PrototypeHanfuSkin, armor: LamellarArmorSkin, skeleton: DebugSkeletonSkin };
const svgNS = 'http://www.w3.org/2000/svg';
const configs = new WeakMap();
let nextScope = 0;

function lookup(map, name, kind) {
  if (typeof name !== 'string' || !Object.hasOwn(map, name)) throw Error(`Unknown ${kind}: ${name}`);
  return map[name];
}

// Only the built-in SVG element names and attributes come from the renderer.
// Values are set as data, never parsed as HTML. The document comes from the host.
function append(parent, child) {
  if (Array.isArray(child)) {
    for (const item of child) append(parent, item);
  } else if (child != null && typeof child !== 'boolean') {
    parent.append(typeof child === 'object' ? toSVG(parent.ownerDocument, child) : String(child));
  }
}
function toSVG(doc, { tag, attrs, children }) {
  const node = doc.createElementNS(svgNS, tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value == null) continue;
    if (key === 'style') {
      if (value.filter) node.style.filter = value.filter;
      continue;
    }
    const name = key === 'className' ? 'class' : key === 'viewBox' ? key :
      key.replace(/[A-Z]/g, letter => '-' + letter.toLowerCase());
    node.setAttribute(name, String(value));
  }
  append(node, children);
  return node;
}

function actor(kind, frameFn, props) {
  const scope = props.scope ?? `kit${++nextScope}`;
  if (typeof scope !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(scope)) throw Error('Invalid SVG scope');
  const options = { ...props, scope };
  const at = (frame, fps = 30, sampleOnly = false) => frameFn({ ...options, frame, fps, sampleOnly });
  const rig = Object.freeze({
    kind,
    /** Numeric state, before SVG scale and mirror. Pure, safe to seek backwards. */
    sample: (frame, fps) => at(frame, fps, true),
    /** Plain SVG tree for adapters. The attribute names use JSX spelling. */
    tree: (frame, fps) => at(frame, fps),
    /** Replace the contents of one dedicated container. Use one rig per instance. */
    render(host, frame, fps) {
      const svg = toSVG(host.ownerDocument, at(frame, fps));
      host.replaceChildren(svg);
      return svg;
    },
  });
  configs.set(rig, options);
  return rig;
}

/** Body, clip and costume. Pass a CharacterSpec object as character to supply your own palette. */
export function createHumanoidRig({
  character = 'messenger', age = 'adult', skin = 'hanfu', pose, view = 'front',
  weapon, seed, definition, clip, ik, poseBlend, blendToPose, blendToClip,
  expression, mouthOpen, rimColor, scale, staticPose, debug, flipX, scope, detail = 'full',
} = {}) {
  if (!['full', 'far'].includes(detail)) throw Error(`Unknown detail: ${detail}`);
  const spec = character === 'messenger' ? messenger : character;
  if (!spec?.slots || !spec.palette || !spec.bodyScale) throw Error('Expected messenger or a CharacterSpec');
  if (!['front', 'side', 'back', 'silhouette'].includes(view)) throw Error(`Unknown view: ${view}`);
  return actor('human', SkeletalFrame, {
    spec, ageStage: lookup({ youth: 'youth', adult: 'prime', prime: 'prime', old: 'old' }, age, 'age'),
    skin: lookup(costumes, skin, 'skin'), pose, view, weaponOverride: weapon, seed, definition,
    clip, ik, poseBlend, blendToPose, blendToClip, expression, mouthOpen, rimColor, scale,
    staticPose, debug, flipX, scope, detail,
  });
}

/** Side-view horse. gaitPlan uses seconds and takes precedence over gait. */
export function createHorseRig({
  gait = 'walk', gaitPlan, coat = 'chestnut', detail = 'full', staticPose, debug, skeletonOnly, flipX, scope,
} = {}) {
  if (!['full', 'far'].includes(detail)) throw Error(`Unknown detail: ${detail}`);
  return actor('horse', HorseFrame, {
    gait, gaitPlan, coat: lookup(HORSE_COATS, coat, 'coat'), detail, staticPose, debug, skeletonOnly, flipX, scope,
  });
}

/** Saddle, reins and stirrup use one clock. The horse sets the gait; ride replaces the ground pose. */
export function createMountedRig({
  rider = createHumanoidRig(), horse = createHorseRig(), flipX, debug, skeletonOnly, staticPose, scope,
} = {}) {
  const person = configs.get(rider), mount = configs.get(horse);
  if (!person || rider.kind !== 'human' || !mount || horse.kind !== 'horse') {
    throw Error('Expected a humanoid rider and horse created by this module');
  }
  return actor('mounted', MountedFrame, {
    ...person, ...mount, scope,
    flipX: flipX ?? mount.flipX ?? person.flipX,
    debug: debug ?? mount.debug ?? person.debug,
    staticPose: staticPose ?? mount.staticPose ?? person.staticPose,
    skeletonOnly: skeletonOnly ?? mount.skeletonOnly,
  });
}
