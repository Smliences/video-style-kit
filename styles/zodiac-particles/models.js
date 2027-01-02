/**
 * video-style-kit — styles/zodiac-particles/models.js
 * Analytic head, draped bust and individual crowns. Only the sampled points
 * leave the workshop. No scene, textures, lights or DOM are needed here.
 */
const { sin, cos, abs, exp, sqrt, max, min, pow, floor, PI } = Math;
const TAU = PI * 2;
const gauss = (value) => exp(-value * value);

// Crown height, warm-metal probability and wave phase stay attached to the
// artwork when a host reorders signs or displays a single model.
const shapes = {
  aries: { peak: 1.4, warm: 0.85, phase: 11 },
  taurus: { peak: 2.12, warm: 0.89, phase: 2 },
  gemini: { peak: 2.17, warm: 0.61, phase: 9 },
  cancer: { peak: 2.07, warm: 0.4, phase: 5 },
  leo: { peak: 2.52, warm: 0.95, phase: 8 },
  virgo: { peak: 2.18, warm: 0.36, phase: 3 },
  libra: { peak: 2.21, warm: 0.84, phase: 6 },
  scorpio: { peak: 2.35, warm: 0.51, phase: 1 },
  sagittarius: { peak: 2.31, warm: 0.5, phase: 10 },
  capricorn: { peak: 2.39, warm: 0.65, phase: 0 },
  aquarius: { peak: 2.06, warm: 0.3, phase: 4 },
  pisces: { peak: 2.12, warm: 0.4, phase: 7 },
};
export const ZODIAC_IDS = Object.freeze(Object.keys(shapes));

// Preserve the surface sampler's 32-bit sequence across CPUs and frame seeks.
export function createStarRandom(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

/**
 * Create an ID-based sampler sharing one lazy distribution of the portrait.
 * @param {object} THREE Host Three.js module.
 * @param {{seed?:number}} [options] Integer offset into the default seed stream.
 * @returns {(id:string) => import('three').BufferGeometry} Caller owns each result.
 * Call sample.release() or sample.dispose() to drop the cached distribution.
 * Attributes: position, normal, style (metal, power, size, kind), dust (phase seeds)
 * and weights (crown, eye, ornament masks). Samples are interleaved for drawRange.
 */
export function createZodiacSampler(THREE, { seed = 0 } = {}) {
  if (!Number.isSafeInteger(seed)) throw new TypeError('Expected an integer seed');
  const { Vector3, BufferGeometry, Float32BufferAttribute, MathUtils } = THREE;
  const { lerp, clamp, smoothstep } = MathUtils;
  function sheet(detail, rows, surface) {
    const vertices = [],
      triangles = [];
    for (let row = 0; row <= rows; row++)
      for (let column = 0; column <= detail; column++) {
        const across = column / detail,
          up = row / rows;
        const [horizontal, height, depth] = surface(across, up);
        vertices.push(horizontal, height, depth);
        const start = row * (detail + 1) + column;
        if (row < rows && column < detail)
          triangles.push(start, start + 1, start + detail + 1, start + 1, start + detail + 2, start + detail + 1);
      }
    const shape = new BufferGeometry();
    shape.setAttribute('position', new Float32BufferAttribute(vertices, 3));
    shape.setIndex(triangles);
    shape.computeVertexNormals();
    return shape;
  }

  function workshop() {
    const bins = new Map();
    function add(material, geometry, point, scale, rotation) {
      if (scale) geometry.scale(...scale);
      if (rotation) {
        geometry.rotateX(rotation[0]);
        geometry.rotateY(rotation[1]);
        geometry.rotateZ(rotation[2]);
      }
      if (point) geometry.translate(...point);
      if (!bins.has(material)) bins.set(material, []);
      bins.get(material).push(geometry);
    }
    function bead(point, scale, material, detail = 12) {
      add(material, new THREE.SphereGeometry(1, detail, Math.ceil(detail * 0.72)), point, scale);
    }
    function facet(point, scale, material, angle = 0) {
      add(material, new THREE.OctahedronGeometry(1), point, scale, [0, 0, angle]);
    }
    function trail(points, material, radius, options = {}) {
      const {
        flat = 1,
        twist = 0,
        ribs = 0,
        turn = 0,
        edges = 8,
        steps = max(12, points.length * 3),
        taper = 0,
      } = options;
      const curve = new THREE.CatmullRomCurve3(points.map((point) => new Vector3(...point)));
      const centers = curve.getSpacedPoints(steps);
      const frames = curve.computeFrenetFrames(steps, false);
      add(
        material,
        sheet(edges, steps, (around, along) => {
          const index = Math.round(along * steps);
          const angle = around * TAU + turn + twist * along;
          const size = typeof radius === 'function' ? radius(along) : radius * (1 - taper * along);
          const ripple = ribs ? 1 + 0.038 * cos(TAU * along * ribs + around * TAU) : 1;
          const point = centers[index]
            .clone()
            .addScaledVector(frames.normals[index], cos(angle) * size * ripple)
            .addScaledVector(frames.binormals[index], sin(angle) * size * flat * ripple);
          return point.toArray();
        }),
      );
    }
    function ellipse(center, width, height, radius, material, angle = 0) {
      const points = Array.from({ length: 49 }, (_, index) => {
        const phase = (index * TAU) / 48;
        return [
          center[0] + width * cos(phase) * cos(angle) - height * sin(phase) * sin(angle),
          center[1] + height * sin(phase) * cos(angle) + width * cos(phase) * sin(angle),
          center[2],
        ];
      });
      trail(points, material, radius, { steps: 64, edges: 6 });
    }
    function blade(points, width, material, ridge = true) {
      const curve = new THREE.CatmullRomCurve3(points.map((point) => new Vector3(...point)));
      const strips = 21;
      const centers = curve.getSpacedPoints(strips);
      add(
        material,
        sheet(6, strips, (around, along) => {
          const index = Math.round(along * strips);
          const tangent = centers[min(strips, index + 1)]
            .clone()
            .sub(centers[max(0, index - 1)])
            .normalize();
          const middle = centers[index];
          const extent = width * pow(max(0.001, sin(Math.PI * along)), 0.79) * (1.19 - 0.48 * along);
          const side = extent * cos(around * TAU);
          return [
            middle.x - tangent.y * side,
            middle.y + tangent.x * side,
            middle.z + sin(around * TAU) * extent * 0.4,
          ];
        }),
      );
      if (ridge)
        trail(
          centers.map((point, index) => [point.x, point.y, point.z + 0.41 * width * sin((Math.PI * index) / strips)]),
          'edge',
          0.009,
          { steps: 22, edges: 5, taper: 0.75 },
        );
      return centers;
    }
    function dispose() {
      for (const parts of bins.values()) {
        for (const geometry of parts) geometry.dispose();
      }
      bins.clear();
    }
    return { add, bead, facet, trail, ellipse, blade, bins, dispose };
  }

  const skull = [
    [-1.047, 0.009, 0.087, 0.437],
    [-1.017, 0.143, 0.23, 0.293],
    [-0.965, 0.239, 0.344, 0.217],
    [-0.857, 0.371, 0.487, 0.112],
    [-0.714, 0.495, 0.585, 0.054],
    [-0.545, 0.601, 0.663, 0.002],
    [-0.288, 0.672, 0.752, -0.015],
    [-0.12, 0.729, 0.793, -0.018],
    [0.026, 0.748, 0.81, -0.031],
    [0.214, 0.739, 0.826, -0.046],
    [0.444, 0.768, 0.858, -0.068],
    [0.676, 0.766, 0.863, -0.091],
    [0.889, 0.715, 0.797, -0.107],
    [1.117, 0.595, 0.657, -0.117],
    [1.279, 0.38, 0.439, -0.129],
    [1.352, 0.163, 0.237, -0.138],
    [1.374, 0.006, 0.012, -0.14],
  ];
  function spline(profile, height) {
    const index = clamp(
      profile.findLastIndex((row) => height >= row[0]),
      0,
      profile.length - 2,
    );
    const left = profile[index],
      right = profile[index + 1];
    const previous = profile[max(0, index - 1)],
      next = profile[min(profile.length - 1, index + 2)];
    const span = right[0] - left[0],
      progress = clamp((height - left[0]) / span, 0, 1);
    const blend = progress * progress * (3 - 2 * progress);
    return left.slice(1).map((value, offset) => {
      const axis = offset + 1;
      const startSlope = (right[axis] - previous[axis]) / (right[0] - previous[0]);
      const endSlope = (next[axis] - left[axis]) / (next[0] - left[0]);
      return (
        lerp(value, right[axis], blend) +
        span * progress * (1 - progress) * ((1 - progress) * startSlope - progress * endSlope)
      );
    });
  }
  const seam = (across) =>
    -0.565 - 0.008 * gauss(across / 0.064) + 0.008 * gauss((across - 0.091) / 0.071) + 0.019 * pow(across / 0.25, 2);
  function sculpt(horizontal, height, section = spline(skull, height)) {
    const [width, depth, offset] = section,
      across = abs(horizontal);
    const cheek = across - 0.365,
      eye = across - 0.307;
    const frontal = sqrt(max(0, 1 - (horizontal / width) ** 2));
    const bone = depth * frontal + offset;
    let relief = 0.072 * gauss(cheek / 0.252) * gauss((height + 0.106 - 0.17 * cheek) / 0.164);
    relief -= 0.041 * gauss((across - 0.455) / 0.182) * gauss((height + 0.39) / 0.21);
    relief -= 0.038 * gauss((across - 0.652) / 0.102) * gauss((height - 0.203) / 0.18);
    relief -= 0.106 * gauss(eye / 0.218) * gauss((height - 0.101 - 0.21 * eye) / 0.128);
    relief += 0.067 * gauss(eye / 0.29) * gauss((height - 0.274 - 0.21 * eye + 0.73 * eye * eye) / 0.087);
    relief += 0.041 * gauss(across / 0.145) * gauss((height - 0.31) / 0.22);
    const bridge = 0.092 + 0.039 * gauss((height + 0.244) / 0.137);
    relief += 0.201 * gauss(across / bridge) * gauss((height + 0.115) / 0.369);
    relief += 0.133 * gauss(across / 0.106) * gauss((height + 0.254) / 0.086);
    relief += 0.093 * gauss((across - 0.125) / 0.053) * gauss((height + 0.298) / 0.057);
    relief -= 0.029 * gauss((across - 0.094) / 0.031) * gauss((height + 0.325) / 0.021);
    relief -= 0.036 * gauss(across / 0.168) * gauss((height + 0.371) / 0.037);
    relief += 0.013 * gauss((across - 0.045) / 0.022) * gauss((height + 0.428) / 0.087);
    relief += 0.077 * gauss(across / 0.316) * gauss((height + 0.522) / 0.229);
    if (height < -0.385 && height > -0.765 && across < 0.33) {
      const lip = height - seam(across);
      relief += 0.029 * gauss(across / 0.184) * gauss((lip - 0.029) / 0.026);
      relief += 0.038 * gauss(across / 0.17) * gauss((lip + 0.032) / 0.031);
      relief -= 0.008 * gauss(across / 0.204) * gauss(lip / 0.011);
      relief -= 0.019 * gauss((across - 0.214) / 0.031) * gauss(lip / 0.035);
    }
    relief -= 0.022 * gauss(across / 0.152) * gauss((height + 0.672) / 0.047);
    relief += 0.093 * gauss(across / 0.224) * gauss((height + 0.836) / 0.15);
    return bone + relief * smoothstep(frontal, 0, 0.31);
  }

  function portrait(work) {
    const { add, trail, bead, facet } = work;
    add(
      'skin',
      sheet(242, 168, (around, up) => {
        const height = lerp(-1.047, 1.374, up);
        const section = spline(skull, height);
        const angle = (around - 0.5) * TAU;
        const horizontal = section[0] * sin(angle);
        const depth = cos(angle) > 0 ? sculpt(horizontal, height, section) : section[2] + section[1] * cos(angle);
        return [horizontal, height, depth];
      }),
    );
    for (const side of [-1, 1]) {
      const surface = (wide, height, lift = 0.002) => [side * wide, height, sculpt(wide, height) + lift];
      const eye = (along, vertical) => {
        const arch = sin(Math.PI * along) ** 0.835;
        const wide = 0.108 + 0.404 * along;
        const height = 0.065 + 0.073 * along + arch * lerp(-0.043, 0.079, vertical) - 0.016 * along * (1 - along);
        const sag = 0.038 * arch * sin(vertical * Math.PI);
        return surface(wide, height, 0.006 + sag);
      };
      add('sclera', sheet(52, 14, eye));
      for (const upper of [0, 1]) {
        add(
          'stone',
          sheet(55, 9, (along, vertical) => {
            const point = eye(along, upper);
            const arch = sin(Math.PI * along) ** 0.62;
            const delta = (upper ? 0.063 : -0.043) * vertical * arch;
            return surface(abs(point[0]), point[1] + delta, 0.003 + 0.018 * arch * sin(Math.PI * vertical));
          }),
        );
      }
      add(
        'hair',
        sheet(47, 5, (along, vertical) => {
          const wide = 0.107 + 0.48 * along;
          const height =
            0.255 +
            0.099 * sin(along * Math.PI * 0.816) -
            0.006 * along +
            0.041 * (vertical - 0.5) * (1 - along ** 2) * sin(Math.PI * along) ** 0.38;
          return surface(wide, height, 0.005 + 0.005 * sin(Math.PI * vertical));
        }),
      );
      bead([side * 0.72, -0.055, -0.061], [0.112, 0.231, 0.107], 'stone', 20);
      bead([side * 0.773, -0.031, 0.021], [0.061, 0.146, 0.042], 'lips');
      trail(
        [
          [0.706, 0.093, 0.013],
          [0.778, 0.146, 0.02],
          [0.829, 0.056, 0.014],
          [0.793, -0.098, 0.053],
          [0.728, -0.215, 0.016],
        ].map(([wide, up, depth]) => [side * wide, up, depth]),
        'stone',
        0.022,
      );
      bead([side * 0.754, -0.24, 0.042], [0.04, 0.045, 0.042], 'gold');
      trail(
        [
          [side * 0.754, -0.252, 0.042],
          [side * 0.79, -0.49, 0.047],
          [side * 0.787, -0.608, 0.048],
        ],
        'edge',
        0.008,
      );
      facet([side * 0.787, -0.603, 0.048], [0.039, 0.115, 0.041], 'gold');
    }
    for (const upper of [0, 1]) {
      add(
        'lips',
        sheet(82, 12, (along, vertical) => {
          const horizontal = (along - 0.5) * 0.441;
          const across = abs(horizontal);
          const shape = upper
            ? 0.054 + 0.017 * gauss((across - 0.064) / 0.032) - 0.006 * gauss(across / 0.035)
            : -0.071;
          const height = seam(across) + shape * vertical * pow(sin(Math.PI * along), 0.83);
          return [horizontal, height, sculpt(horizontal, height) + 0.0025];
        }),
      );
    }
  }

  function drapery(work) {
    const { add, bead, facet, trail } = work;
    const torso = [
      [-2.466, 0.828, 0.554, -0.025],
      [-2.331, 1.105, 0.648, -0.014],
      [-2.167, 1.32, 0.69, -0.027],
      [-1.985, 1.423, 0.625, -0.064],
      [-1.839, 1.324, 0.56, -0.089],
      [-1.708, 1.019, 0.507, -0.09],
      [-1.573, 0.655, 0.439, -0.103],
      [-1.434, 0.435, 0.388, -0.11],
      [-1.298, 0.365, 0.376, -0.125],
      [-1.015, 0.341, 0.385, -0.142],
      [-0.782, 0.399, 0.417, -0.159],
      [-0.421, 0.51, 0.496, -0.157],
    ];
    add(
      'stone',
      sheet(116, 76, (around, up) => {
        const angle = (around - 0.5) * TAU;
        const height = lerp(-2.466, -0.421, up);
        const [width, depth, offset] = spline(torso, height);
        const horizontal = sin(angle) * width;
        const across = abs(horizontal);
        const clavicle =
          0.056 * gauss((height + 1.878 - 0.115 * sin(across * 2.45)) / 0.061) * gauss((across - 0.567) / 0.438);
        const tendon =
          0.027 * gauss((across - 0.197 - (height + 1.47) * 0.361) / 0.062) * gauss((height + 1.263) / 0.441);
        return [horizontal, height, offset + (depth + clavicle + tendon) * cos(angle)];
      }),
    );
    for (const side of [-1, 1]) {
      const clothPoint = (along, up) => {
        const angle = lerp(-0.37, 3.57, along);
        const edge = sin(angle);
        const folds = 0.039 * sin(23 * angle + up * 2.21) + 0.019 * sin(41 * angle - up * 3);
        const distance = 1.013 - 0.45 * up ** 2 + folds;
        return [
          side * (0.625 + distance * edge * 0.81),
          -2.453 + (0.504 + 0.459 * edge + 0.16 * sin(2 * angle)) * up + 0.113 * edge,
          0.751 * distance * cos(angle) - 0.067,
        ];
      };
      add('cloth', sheet(92, 21, clothPoint));
      for (const top of [0.91, 0.997]) {
        trail(
          Array.from({ length: 45 }, (_, index) => clothPoint(index / 44, top)),
          'gold',
          top > 0.95 ? 0.019 : 0.008,
          { steps: 68 },
        );
      }
      for (let band = 0; band < 3; band++) {
        trail(
          [
            [side * 0.378, -1.29 - band * 0.044, 0.043],
            [side * 0.272, -1.408 - band * 0.057, 0.215],
            [0, -1.507 - band * 0.079, 0.342],
          ],
          band === 1 ? 'edge' : 'gold',
          band === 1 ? 0.008 : 0.014,
        );
        trail(
          [
            [side * 0.982, -1.62 - band * 0.076, 0.403],
            [side * 0.684, -1.967 - band * 0.104, 0.656],
            [0, -2.289 - band * 0.066, 0.69],
          ],
          band === 1 ? 'edge' : 'gold',
          band === 1 ? 0.015 : 0.009,
        );
      }
      for (let lock = 0; lock < 11; lock++) {
        const fraction = lock / 10;
        const rise = 0.67 + 0.44 * fraction;
        const sweep = [
          [0.016, rise, 0.8 - 0.22 * fraction],
          [0.346, rise + 0.102, 0.739 - 0.24 * fraction],
          [0.669, rise + 0.044, 0.411 - 0.38 * fraction],
          [0.807, 0.69 + 0.28 * fraction, -0.041 - 0.31 * fraction],
          [0.766, 0.191, -0.39 - 0.143 * fraction],
          [0.461, -0.606, -0.626 - 0.12 * fraction],
          [0.271, -1.424, -0.513],
        ];
        const points = sweep.map(([wide, height, depth]) => [wide * side, height, depth]);
        trail(
          points,
          'hair',
          (progress) => (0.07 + 0.045 * fraction) * (0.79 + 0.32 * sin(progress * Math.PI)) * (1 - progress ** 6),
          { steps: 47, edges: 9, flat: 0.83 },
        );
        if (lock === 0 || lock === 4 || lock === 9)
          trail(
            points.map(([horizontal, height, depth]) => [horizontal * 1.063, height + 0.016, depth + 0.062]),
            'gold',
            0.009,
            { steps: 42, taper: 0.87 },
          );
      }
      for (let index = 0; index < 5; index++) {
        const angle = index * 0.353;
        trail(
          [
            [side * 0.099, 1.247, -0.37],
            [side * 0.48 * cos(angle), 0.881, -0.743 - 0.177 * sin(angle)],
            [side * 0.66 * cos(angle), 0.137, -0.742 - 0.24 * sin(angle)],
            [side * 0.54 * cos(angle), -0.677, -0.676 - 0.185 * sin(angle)],
            [side * 0.48 * cos(angle), -1.382, -0.428 - 0.075 * sin(angle)],
          ],
          'hair',
          (progress) => 0.16 * (1 - 0.833 * progress ** 2),
          { steps: 30, edges: 9 },
        );
      }
      const chain = Array.from({ length: 17 }, (_, index) => {
        const ratio = index / 16,
          wide = 0.7 * ratio,
          height = 0.541 + 0.209 * ratio ** 1.5;
        return [side * wide, height, sculpt(wide, height) + 0.035];
      });
      trail(chain, 'gold', 0.016);
      trail(
        chain.map(([wide, height, depth]) => [wide, height + 0.064, depth - 0.008]),
        'edge',
        0.008,
      );
      for (let index = 1; index < 8; index++) {
        const point = chain[index * 2];
        bead(point, [0.016, 0.019, 0.017], 'edge', 8);
      }
      for (let index = 0; index < 4; index++) {
        const wide = 0.053 + 0.156 * index;
        const height = 0.639 + 0.22 * wide;
        facet(
          [side * wide, height + 0.061, sculpt(wide, height) + 0.048],
          [0.036, 0.125 - 0.012 * index, 0.037],
          'gold',
          -side * (0.22 + index * 0.14),
        );
      }
    }
    facet([0, 0.539, 0.84], [0.089, 0.158, 0.042], 'edge');
    facet([0, -1.667, 0.393], [0.127, 0.206, 0.063], 'gold');
    const baseParts = [
      [0.982, 0.924, 0.076, -2.471, 'gold'],
      [0.935, 0.888, 0.078, -2.545, 'base'],
      [0.899, 0.871, 0.02, -2.592, 'edge'],
      [0.86, 0.444, 0.218, -2.711, 'base'],
      [0.463, 0.411, 0.036, -2.832, 'gold'],
      [0.414, 0.619, 0.112, -2.905, 'base'],
      [0.628, 0.722, 0.054, -2.985, 'edge'],
      [0.74, 0.746, 0.055, -3.037, 'base'],
    ];
    for (const [top, bottom, high, level, material] of baseParts) {
      const cylinder = new THREE.CylinderGeometry(top, bottom, high, 12);
      const base = cylinder.toNonIndexed();
      cylinder.dispose();
      base.computeVertexNormals();
      add(material, base, [0, level, 0], [1, 1, 0.841]);
    }
    for (let index = 0; index < 12; index++) {
      const angle = (TAU * index) / 12;
      trail(
        [
          [0.869 * sin(angle), -2.6, 0.729 * cos(angle)],
          [0.44 * sin(angle), -2.821, 0.373 * cos(angle)],
        ],
        'edge',
        0.008,
      );
    }
  }

  function regalia(work, id) {
    const { add, bead, trail, facet, ellipse, blade } = work;

    const gem = (point, width, height, material = 'gem') => facet(point, [width, height, width * 0.79], material);
    gem([0, 0.535, 0.884], 0.043, 0.094);
    gem([0, -1.664, 0.457], 0.068, 0.134);
    for (const sign of [-1, 1]) {
      const reflect = (points) => points.map(([wide, up, depth]) => [sign * wide, up, depth]);
      const plume = (points, width, material = 'gold', ridge = true) => blade(reflect(points), width, material, ridge);
      const thread = (points, width = 0.014, material = 'gold', options = {}) =>
        trail(reflect(points), material, width, options);
      const stud = (wide, up, depth, size) => gem([sign * wide, up, depth], size, size * 1.61);
      stud(0.785, -0.605, 0.077, 0.021);
      const filigree = (points, radius, ribs = 13) => {
        const curve = new THREE.CatmullRomCurve3(reflect(points).map((point) => new Vector3(...point)));
        const pieces = 96,
          centers = curve.getSpacedPoints(pieces),
          basis = curve.computeFrenetFrames(pieces, false);
        function strand(angle, offset, multiplier) {
          const slot = Math.round(offset * pieces);
          const width = radius * multiplier * pow(1 - offset, 0.72);
          return centers[slot]
            .clone()
            .addScaledVector(basis.normals[slot], width * cos(angle))
            .addScaledVector(basis.binormals[slot], width * sin(angle))
            .toArray();
        }
        thread(points, (phase) => radius * (0.002 + pow(1 - phase, 0.72)), id === 'capricorn' ? 'base' : 'gold', {
          ribs,
          steps: pieces,
          edges: 18,
        });
        for (let pass = 0; pass < 3; pass++) {
          const path = centers.map((point, number) =>
            strand((number / pieces) * TAU * 0.66 + (pass * TAU) / 3, number / pieces, 1.027),
          );
          trail(path, pass === 0 ? 'edge' : 'gold', 0.012, { steps: 68, taper: 0.8, edges: 5 });
        }
        for (let rib = 1; rib < ribs; rib++) {
          const offset = (rib / ribs) ** 1.17;
          const ring = Array.from({ length: 17 }, (_, point) => strand((point * TAU) / 16, offset, 1.04));
          trail(ring, rib % 4 === 0 ? 'edge' : 'gold', 0.012 * (1 - offset * 0.8), { steps: 19, edges: 5 });
        }
      };
      switch (id) {
        case 'capricorn':
          filigree(
            [
              [0.476, 0.867, 0.046],
              [0.783, 1.228, 0.054],
              [1.061, 1.613, -0.159],
              [1.083, 1.986, -0.525],
              [0.897, 2.266, -0.811],
              [0.657, 2.396, -0.81],
              [0.566, 2.371, -0.685],
            ],
            0.223,
            19,
          );
          for (let ray = 0; ray < 4; ray++) {
            const wide = 0.11 + ray * 0.123;
            plume(
              [
                [wide * 0.39, 0.662, 0.78],
                [wide, 0.964, 0.669],
                [wide * 1.35, 1.572 - ray * 0.109, 0.206],
              ],
              0.053,
              'edge',
            );
          }
          for (let tooth = 0; tooth < 6; tooth++) {
            const wide = 0.866 + tooth * 0.114;
            plume(
              [
                [wide, -1.923, 0.174],
                [wide + 0.083, -1.59, 0.015],
                [wide + 0.311, -1.103 - tooth * 0.11, -0.08],
              ],
              0.081,
              'base',
            );
            stud(wide + 0.075, -1.632 - tooth * 0.047, 0.219, 0.031);
          }
          stud(0.219, 1.071, 0.661, 0.035);
          break;
        case 'scorpio': {
          const spine = plume(
            [
              [0.283, 0.872, -0.22],
              [0.792, 1.229, -0.39],
              [0.811, 1.942, -0.287],
              [0.272, 2.302, 0.115],
              [0.033, 2.131, 0.416],
            ],
            0.129,
            'base',
          );
          thread(
            [
              [0.342, 0.86, -0.203],
              [0.887, 1.202, -0.306],
              [0.907, 1.93, -0.237],
              [0.372, 2.379, 0.106],
              [0.037, 2.149, 0.428],
            ],
            0.032,
          );
          for (let tooth = 0; tooth < 6; tooth++) {
            const slot = 5 + 2 * tooth;
            const point = spine[slot];
            const seat = point.z + 0.046 * sin((Math.PI * slot) / 21);
            const size = 0.068 - tooth * 0.005;
            facet([point.x, point.y, seat], [size * 1.24, size * 1.92, 0.038], 'edge');
            gem([point.x, point.y, seat + 0.029], size, size * 1.52);
          }
          plume(
            [
              [0.782, 0.681, 0.044],
              [1.186, 1.107, 0.038],
              [1.138, 1.749, 0.148],
            ],
            0.093,
          );
          plume(
            [
              [0.781, 0.743, 0.124],
              [1.18, 1.134, 0.221],
              [1.517, 1.212, 0.39],
            ],
            0.091,
            'base',
          );
          plume(
            [
              [0.267, 0.892, 0.701],
              [0.346, 1.218, 0.495],
              [0.241, 1.663, 0.413],
            ],
            0.086,
          );
          break;
        }
        case 'taurus':
          filigree(
            [
              [0.501, 0.944, 0.058],
              [0.914, 1.073, 0.063],
              [1.464, 1.213, -0.157],
              [1.846, 1.482, -0.222],
              [1.96, 1.92, -0.047],
              [1.863, 2.131, 0.229],
            ],
            0.23,
            9,
          );
          plume(
            [
              [0, 0.62, 0.879],
              [0.154, 0.741, 0.821],
              [0.211, 0.978, 0.679],
            ],
            0.045,
            'edge',
          );
          stud(0.649, 0.957, 0.385, 0.072);
          break;
        case 'virgo':
          for (let feather = 0; feather < 10; feather++) {
            const phase = feather / 9;
            plume(
              [
                [0.592, 0.613, 0.012],
                [1.087 - 0.23 * phase, 0.823 + 0.603 * phase, -0.183],
                [1.932 - 0.94 * phase, 0.772 + 1.412 * phase, -0.39],
              ],
              0.084,
              feather % 3 ? 'silver' : 'gold',
            );
            stud(0.795 + 0.323 * phase, 0.757 + 0.28 * phase, 0.125, 0.025);
          }
          break;
        case 'aquarius':
          for (let wave = 0; wave < 4; wave++) {
            const high = wave * 0.151;
            const crest = [
              [0.012, 1.07 + high, 0.537],
              [0.412, 1.34 + high, 0.211],
              [0.985, 1.132 + high, -0.059],
              [1.411, 1.371 + high, 0.113],
              [1.238, 1.609 + high, 0.262],
            ];
            thread(crest, (phase) => 0.016 + 0.035 * sin(phase * Math.PI), wave % 2 ? 'silver' : 'gold', {
              flat: 0.57,
              steps: 42,
            });
          }
          stud(0.971, 0.898, 0.27, 0.094);
          stud(1.371, 1.11, 0.19, 0.048);
          stud(0.5, 1.966, -0.05, 0.082);
          break;
        case 'cancer':
          plume(
            [
              [0.527, 0.727, 0.021],
              [1.128, 1.135, -0.105],
              [1.233, 1.66, -0.069],
              [0.917, 2.068, 0.29],
            ],
            0.184,
            'silver',
          );
          plume(
            [
              [1.118, 1.044, 0.085],
              [0.822, 1.258, 0.156],
              [0.688, 1.71, 0.285],
            ],
            0.091,
          );
          for (let pearl = 0; pearl < 7; pearl++) {
            const angle = pearl * 0.391;
            const size = 0.062 - 0.004 * pearl;
            bead([sign * (0.938 + 0.228 * sin(angle)), 1.424 - 0.386 * cos(angle), 0.139], [size, size, size], 'pearl');
          }
          break;
        case 'libra':
          thread(
            [
              [0, 1.759, 0.089],
              [0.648, 1.709, 0.027],
              [1.315, 1.804, -0.073],
            ],
            0.027,
            'edge',
          );
          thread(
            [
              [0, 1.468, 0.092],
              [0.624, 1.68, 0.031],
              [1.315, 1.804, -0.073],
            ],
            0.014,
          );
          for (const delta of [-0.302, 0, 0.302])
            thread(
              [
                [1.315, 1.797, -0.071],
                [1.315 + delta, 0.951, delta === 0 ? 0.212 : -0.06],
              ],
              0.008,
              'edge',
            );
          add(
            'gold',
            new THREE.SphereGeometry(1, 28, 6, 0, TAU, Math.PI / 2, Math.PI / 2),
            [sign * 1.315, 0.947, -0.059],
            [0.313, 0.093, 0.306],
          );
          stud(1.315, 1.819, -0.076, 0.054);
          stud(1.315, 0.762, -0.059, 0.041);
          break;
        case 'pisces':
          ellipse([sign * 0.781, 1.273, -0.155], 0.473, 0.852, 0.019, 'edge', -sign * 0.59);
          plume(
            [
              [0.447, 0.621, 0.223],
              [1.011, 1.063, 0.22],
              [1.26, 1.543, 0.011],
              [0.982, 1.917, -0.139],
              [0.662, 1.933, -0.271],
            ],
            0.142,
            'gold',
          );
          for (let fin = 0; fin < 6; fin++)
            plume(
              [
                [0.921, 1.086, 0.138],
                [1.375, 1.302 + fin * 0.03, 0.097],
                [1.744 - 0.052 * fin, 1.176 + fin * 0.153, 0.034],
              ],
              0.056,
              fin % 2 ? 'silver' : 'edge',
            );
          stud(1.191, 1.589, 0.161, 0.034);
          break;
        case 'leo':
          for (let ray = 0; ray < 16; ray++) {
            const angle = ((ray + 0.5) * Math.PI) / 16;
            const size = ray % 2 ? 0.413 : 0.742;
            const radial = (radius) => [radius * sin(angle), 0.418 + radius * cos(angle), -0.525];
            plume(
              [radial(1.046), radial(1.37), radial(1.368 + size)],
              ray % 2 ? 0.052 : 0.082,
              ray % 2 ? 'edge' : 'gold',
              false,
            );
            const [wide, high, depth] = radial(1.34);
            stud(wide, high, depth + 0.081, 0.038);
          }
          break;
        case 'gemini':
          plume(
            [
              [0.356, 0.956, 0.216],
              [0.98, 1.143, 0.068],
              [1.149, 1.639, -0.033],
              [0.92, 2.012, -0.026],
              [0.426, 2.123, 0.202],
            ],
            0.139,
            'gold',
          );
          ellipse([sign * 0.765, 1.541, 0.073], 0.44, 0.645, 0.009, 'edge', sign * 0.42);
          stud(0.718, 1.617, 0.198, 0.096);
          for (let feather = 0; feather < 4; feather++)
            plume(
              [
                [0.688, 0.538, 0.2],
                [1.141, 0.746 + feather * 0.059, 0.092],
                [1.653 - 0.094 * feather, 0.765 + feather * 0.177, -0.16],
              ],
              0.06,
              'silver',
            );
          break;
        case 'sagittarius':
          for (let feather = 0; feather < 6; feather++) {
            const wide = 1.728 - feather * 0.249;
            plume(
              [
                [0.591, 0.632, 0.107],
                [0.82, 0.837 + feather * 0.052, -0.011],
                [wide, 1.261 + 0.164 * feather, -0.542],
              ],
              0.083,
              feather % 2 ? 'base' : 'gold',
            );
          }
          thread(
            [
              [0.688, 0.849, 0.11],
              [0.918, 1.532, -0.078],
              [1.185, 2.068, -0.126],
            ],
            0.019,
          );
          plume(
            [
              [1.027, 1.771, -0.055],
              [1.181, 1.969, -0.12],
              [1.318, 2.31, -0.155],
            ],
            0.091,
            'edge',
          );
          break;
        case 'aries': {
          const coil = Array.from({ length: 25 }, (_, slot) => {
            const angle = (slot / 24) * 6.068,
              radius = 0.619 - (0.348 * slot) / 24;
            return [1.131 - radius * cos(angle + 0.45), 0.771 + radius * sin(angle + 0.45), -0.091 + slot * 0.026];
          });
          filigree(coil, 0.192, 22);
          thread(
            [
              [0, 0.578, 0.86],
              [0.346, 0.487, 0.763],
              [0.638, 0.679, 0.48],
            ],
            0.009,
            'edge',
          );
          stud(0.328, 0.486, 0.773, 0.034);
          break;
        }
      }
    }
    if (id === 'libra') {
      ellipse([0, 1.584, 0.023], 0.352, 0.352, 0.016, 'edge');
      ellipse([0, 1.584, 0.023], 0.288, 0.288, 0.009, 'gold');
      facet([0, 1.652, 0.133], [0.066, 0.555, 0.052], 'edge');
    }
    if (id === 'leo')
      for (const radius of [1.163, 1.303, 1.412])
        ellipse([0, 0.418, -0.451], radius, radius, radius === 1.303 ? 0.041 : 0.013, 'gold');
    if (id === 'scorpio') gem([0, 1.067, 0.603], 0.11, 0.246);
    if (id === 'capricorn' || id === 'sagittarius')
      facet([0, 1.193, 0.491], [0.064, id === 'capricorn' ? 0.541 : 1.044, 0.071], 'gold');
  }

  // Each region has its own area distribution so even a very narrow diadem gets enough stars.
  // The change of the vertex normals estimates local curvature on smooth sheets.
  function distribution({ bins }, crown) {
    const tables = {};
    const a = new THREE.Vector3(),
      b = a.clone(),
      c = a.clone();
    const na = a.clone(),
      nb = a.clone(),
      nc = a.clone();
    for (const [name, parts] of bins)
      for (const geo of parts) {
        const ids = geo.index?.array;
        const { position: p, normal: n } = geo.attributes;
        for (let i = 0; i < (ids?.length ?? p.count); i += 3) {
          const ia = ids ? ids[i] : i,
            ib = ids ? ids[i + 1] : i + 1,
            ic = ids ? ids[i + 2] : i + 2;
          a.fromBufferAttribute(p, ia);
          b.fromBufferAttribute(p, ib).sub(a);
          c.fromBufferAttribute(p, ic).sub(a);
          const area = b.cross(c).length();
          if (!(area > 1e-10)) continue;
          na.fromBufferAttribute(n, ia);
          nb.fromBufferAttribute(n, ib);
          nc.fromBufferAttribute(n, ic);
          const bend = min(1, sqrt((na.distanceToSquared(nb) + na.distanceToSquared(nc)) * 0.5));
          const x = abs(a.x),
            y = a.y,
            z = a.z;
          let part = name,
            weight = 1;
          if (crown) {
            part = name === 'gem' ? 'gem' : 'crown';
            // Give the thin filigree and the blade ridges priority over broad facets.
            weight = (name === 'edge' ? 2.5 : 1) * (1 + 0.55 * bend) * (1 + 0.24 * max(0, y));
          } else if (name === 'skin' || name === 'stone') {
            if (name === 'skin') {
              part = 'face';
              const ridge = gauss(x / 0.13) * gauss((y + 0.12) / 0.44);
              const jaw = gauss((y + 1.01 - 1.29 * x * x) / 0.073);
              const cheek = gauss((y + 0.13 - 0.36 * (x - 0.38)) / 0.09) * gauss((x - 0.38) / 0.22);
              weight =
                (0.5 + min(1.9, bend * 6) + 1.4 * ridge + 1.7 * jaw + 0.6 * cheek) *
                (1 + 0.55 * pow(1 - abs(na.z), 3)) *
                (z < -0.05 || y > 0.77 ? 0.16 : 1);
            } else if (y > -0.41) {
              part = 'face';
              weight = z > 0.44 ? 1.2 : 0.27;
            } else {
              part = 'neck';
              weight =
                (0.46 + 1.6 * bend + 1.8 * gauss((y + 1.88 - 0.115 * sin(x * 2.45)) / 0.07)) * (z < -0.18 ? 0.23 : 1);
            }
          } else if (name === 'hair') {
            part = z > 0.36 && y < 0.5 ? 'brow' : 'locks';
            weight = (z < -0.48 ? 0.47 : 1) * (1.45 - 0.75 * bend);
          } else if (name === 'cloth') {
            weight = 0.34 + 1.9 * bend;
          } else if (name === 'base' || y < -2.42) {
            part = 'foot';
            weight = abs(na.y) > 0.95 ? 0.032 : name === 'base' ? 0.52 : 1.4;
          } else if (name === 'edge' || name === 'gold') {
            part = 'trim';
            weight = (name === 'edge' ? 1.43 : 1) * (z < -0.1 ? 0.45 : 1);
          } else if (name === 'lips' && (x > 0.26 || y > -0.4)) continue;
          if (!tables[part]) tables[part] = { entries: [], total: 0 };
          const pool = tables[part];
          pool.total += weight * area;
          pool.entries.push({ end: pool.total, p, n, ia, ib, ic, name, bend });
        }
      }
    return tables;
  }

  function sample(pool, rand, point, normal) {
    const target = rand() * pool.total;
    let l = 0,
      r = pool.entries.length - 1;
    while (l < r) {
      const mid = (l + r) >> 1;
      if (pool.entries[mid].end < target) l = mid + 1;
      else r = mid;
    }
    const face = pool.entries[l];
    const { ia, ib, ic } = face;
    const u = sqrt(rand()),
      w = rand() * u;
    function interp(attr, out) {
      const arr = attr.array;
      for (let d = 0; d < 3; d++)
        out.setComponent(d, (1 - u) * arr[ia * 3 + d] + (u - w) * arr[ib * 3 + d] + w * arr[ic * 3 + d]);
    }
    interp(face.p, point);
    interp(face.n, normal);
    normal.normalize();
    return face;
  }

  // Use the same progressive point buffer at every zoom level.
  function stars(common, art, id) {
    const { peak, warm, phase } = shapes[id];
    const rand = createStarRandom(seed + 715397 + phase * 11047);
    const pos = new THREE.Vector3(),
      normal = pos.clone();
    const points = [],
      normals = [],
      styles = [],
      seeds = [],
      weights = [];
    function dot(x, y, z, tone, power, size, type, region) {
      points.push(x, y, z);
      normals.push(normal.x, normal.y, normal.z);
      styles.push(tone, power, size, type);
      weights.push(
        region === 'crown' ? 1 : 0,
        region === 'sclera' ? 1 : 0,
        region === 'trim' || region === 'gem' ? 1 : 0,
      );
      seeds.push(rand(), rand(), rand());
    }
    function flare(x, y, z, size, gold = 1, power = 1, region = 'trim') {
      dot(x, y, z, gold, power, size, 8, region);
    }
    // Eye and gem flares are anchoring lights, present at every density.
    normal.set(0, 0, 1);
    for (const s of [-1, 1]) {
      flare(0.298 * s, 0.115, 0.74, 9.4, 1, 1.15, 'sclera');
      flare(0.786 * s, -0.6, 0.12, 5.5, 0.3, 0.76);
      flare(0.988 * s, -1.625, 0.438, 6, 0.16, 0.79);
    }
    flare(0, 0.535, 0.922, 12.2, 1, 1.35);
    flare(0, -1.663, 0.46, 8.7, 0.1, 1.04);
    const pool = art.crown.entries;
    const sparks = [];
    for (let j = 0; j < 13; j++) {
      // Elevate a handful of extremities on the actual regalia into diffraction stars.
      const theta = (PI * (j + 0.5)) / 13;
      let score = -Infinity;
      for (let i = 0; i < pool.length; i += 3) {
        const f = pool[i];
        pos.fromBufferAttribute(f.p, f.ia);
        const value = pos.x * cos(theta) + pos.y * sin(theta) + 0.15 * pos.z;
        if (value > score) {
          score = value;
          normal.copy(pos);
        }
      }
      if (normal.y > 0.66 && sparks.every((s) => s.distanceTo(normal) > 0.29)) {
        // The extremum is a position. Only its radial lighting direction is unit length.
        const tip = normal.clone();
        sparks.push(tip);
        normal.normalize();
        dot(tip.x, tip.y, tip.z, rand() < warm ? 1 : 0, 1.05, 6 + rand() * 5, 9, 'crown');
      }
    }
    const counts = {
      face: 5900,
      brow: 286,
      lips: 195,
      sclera: 230,
      neck: 1860,
      locks: 1650,
      cloth: 2060,
      foot: 1510,
      trim: 2280,
      crown: 4800,
      gem: 390,
    };
    // Interleave all regions, dust and orbital wakes so drawRange is an inexpensive LOD.
    for (let batch = 0; batch < 100; batch++) {
      for (const [region, total] of Object.entries(counts)) {
        const pool = common[region] || art[region];
        const count = floor(((batch + 1) * total) / 100) - floor((batch * total) / 100);
        for (let j = 0; j < count; j++) {
          const f = sample(pool, rand, pos, normal);
          const { x, y, z } = pos;
          let tone = 0,
            power = 0.63,
            size = 1,
            type = 2;
          switch (region) {
            case 'face':
              type = 1;
              power = 0.59 + 0.25 * min(1, f.bend * 5);
              if (y < -0.51 && abs(x) > 0.32) power *= 1.19;
              if (abs(x) < 0.085 && y > -0.36 && y < 0.26) power *= 1.13;
              break;
            case 'neck':
              type = 1;
              power = 1.01;
              break;
            case 'locks':
              power = 0.54;
              tone = rand() < 0.14 ? 1 : 0;
              break;
            case 'brow':
              type = 3;
              power = 0.67;
              tone = 0.19;
              size = 0.85;
              break;
            case 'sclera':
              type = 3;
              power = 1.24;
              tone = rand() < 0.76 ? 1 : 0.04;
              break;
            case 'lips':
              type = 3;
              power = 0.46;
              size = 0.74;
              break;
            case 'trim':
              type = 3;
              tone = f.name === 'edge' ? 0.83 : 1;
              power = 1.12;
              size = 1;
              break;
            case 'cloth':
              power = 0.92;
              break;
            case 'foot':
              power = 0.84;
              size = 0.93;
              tone = f.name === 'base' ? 0 : 1;
              break;
            case 'crown':
              type = 4;
              tone = f.name === 'base' || f.name === 'silver' ? 0.02 : f.name === 'edge' || rand() < warm ? 1 : 0.035;
              power = id === 'leo' ? 1.19 : 0.87;
              size = 0.91;
              break;
            case 'gem':
              type = 4;
              tone = rand() < 0.71 ? 0 : 1;
              power = 0.99;
              size = 0.97;
              break;
          }
          // Fine scatter off the surface keeps the lines particulate even at high zoom.
          const fuzz = (rand() - 0.5) * (rand() > 0.91 ? 0.108 : 0.021);
          pos.addScaledVector(normal, fuzz);
          const bright = rand();
          dot(
            pos.x,
            pos.y,
            pos.z,
            tone,
            power * (0.35 + 0.73 * bright + 0.57 * bright ** 8),
            size * (0.54 + 0.76 * rand()),
            type,
            region,
          );
        }
      }
      for (let j = 0; j < 18; j++) {
        const part = [art.crown, common.cloth, common.locks, common.face, common.trim][j % 5];
        sample(part, rand, pos, normal);
        dot(pos.x, pos.y, pos.z, rand() < 0.28 ? 1 : 0, 0.28 + rand() * 0.48, 0.74 + rand() * 1.02, 5);
      }
      for (let j = 0; j < 10; j++) {
        const angle = rand() * TAU,
          radial = 1.1 + rand() * 1.57;
        const scale = rand();
        dot(
          radial * cos(angle),
          lerp(-2.79, peak + 0.36, rand()),
          radial * sin(angle),
          rand() < 0.4 ? 1 : 0,
          0.07 + 0.37 * scale,
          0.48 + scale ** 5 * 2.5,
          6,
        );
      }
      for (const dir of [-1, 1]) {
        const trail = batch / 100;
        dot(
          dir * (-trail * 1.82 + 2.6),
          dir * 0.92 - 0.69,
          dir === 1 ? 1.68 : 1.87,
          dir * 0.68,
          (1 - trail) ** 2 * 0.84,
          1.37 - trail * 0.92,
          7,
        );
        // Two long arcs of stardust stream away from the shoulders.
        for (let strand = 0; strand < 3; strand++) {
          const q = (((batch * 37) % 100) + rand()) / 100;
          const x = 0.34 + 1.8 * q;
          const y = -2.31 + 0.72 * sin(q * 2.4) + 0.11 * sin(q * 6.7 + phase) - strand * 0.065;
          const scatter = (rand() - 0.5) * (0.018 + q * q * 0.34);
          dot(
            dir * x,
            y + scatter,
            0.61 - 0.88 * q * q,
            strand === 0 ? 1 : 0,
            (1 - q * q) * 0.96,
            0.7 + rand() * 0.31,
            4,
          );
        }
      }
    }
    const geometry = new THREE.BufferGeometry();
    for (const [name, values, stride] of [
      ['position', points, 3],
      ['normal', normals, 3],
      ['style', styles, 4],
      ['dust', seeds, 3],
      ['weights', weights, 3],
    ]) {
      geometry.setAttribute(name, new THREE.Float32BufferAttribute(values, stride));
    }
    geometry.userData = { id, peak, phase };
    return geometry;
  }

  // The table retains only position/normal attributes. Release the temporary
  // geometries (including crown meshes) as soon as their tables are built.
  function buildDistribution(id) {
    const work = workshop();
    try {
      if (id) regalia(work, id);
      else {
        portrait(work);
        drapery(work);
      }
      return distribution(work, Boolean(id));
    } finally {
      work.dispose();
    }
  }

  let common;
  function sampleZodiacModel(id) {
    if (!ZODIAC_IDS.includes(id)) throw new RangeError('Unknown zodiac sign: ' + id);
    common ??= buildDistribution();
    return stars(common, buildDistribution(id), id);
  }
  function release() {
    common = undefined;
  }
  return Object.assign(sampleZodiacModel, { release, dispose: release });
}
