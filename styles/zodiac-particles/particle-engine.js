/**
 * video-style-kit — styles/zodiac-particles/particle-engine.js
 * Additive point sprites and an independent, cached 2D nebula / orbit layer.
 */
import { clamp, lerp } from '../../core/math.js';
import { createStarRandom, createZodiacSampler } from './models.js';
import { getZodiacTheme } from './themes.js';

const { sin, cos, exp, sqrt, abs, min, max, PI, pow, floor } = Math;
const TAU = PI * 2;
const bell = (x) => exp(-x * x);
export const ZODIAC_FORMS = Object.freeze(['solid', 'breath', 'burst']);

const vertexShader = /* glsl */ `
    uniform float uClock, uBreath, uBurst, uPixel, uSeed;
    uniform vec3 uBlue, uDeep, uIce, uMetal, uFire;
    attribute vec4 style;
    attribute vec3 dust;
    varying vec3 lightColor;
    varying float star, soft;
    void main(){
      float t = uClock + uSeed;
      float id = style.w;
      float phase = dust.x * 6.283185;
      vec3 p = position;
      float wave = sin(p.y*3.0 - t*1.5 + sin(p.x*3.0 + t*.58)*.27);
      float scan = pow(0.5+0.5*wave, 8.);
      float glint = pow(.5+.5*sin(t*(1.1+dust.y*1.7)+phase*8.),6.);
      float air = sin(p.y*2.4+t*1.1+p.z*.6);
      float spread = .003 + uBreath*(.006 + .009*scan);
      p += spread * vec3(sin(phase+t*.66),cos(t*.71+phase*2.),sin(phase+t*.8));
      p.x += uBreath * (.019*air + .012*p.x*sin(t*1.53));
      p.y += uBreath * .025*wave;
      float visibility=1.;
      // Release a sparse fraction of the surface, drifting tangentially out and up.
      if(id==5.){
        float life=fract(t*(.078+.082*dust.z)+dust.y);
        float reach = (.18 + uBreath*.96) * life*life;
        p.xz += reach * (normalize(vec2(p.x+.0001,p.z))*.58 + vec2(cos(phase+t),sin(phase))*.46);
        p.y += reach*(.55+dust.z) + .12*sin(phase+t);
        visibility = (0.24 + uBreath*.76)*sin(3.14159*life);
      }
      if(id==6.){
        float angle=t*(.09+dust.y*.08);
        p.xz=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p.xz;
        p.y += .13*sin(t*.55+phase);
      }
      // A moving head and a tapered wake trace each orbit.
      if(id==7.){
        float angle=position.x+t*style.x;
        p=vec3(cos(angle)*position.z,position.y+.22*sin(angle*2.+uSeed),sin(angle)*position.z*.76);
        p.y+=p.x*.16;
        p += (dust-.5)*.036;
      }
      vec3 view = mat3(modelViewMatrix)*p;
      vec3 n = normalize(normalMatrix * normal);
      float unit = length(modelViewMatrix[0].xyz);
      vec3 local=view/unit;
      float depth=local.z;
      float front=smoothstep(-.28,.22,depth);
      float rim=pow(1.-abs(n.z),2.);
      float lit=.5+.5*dot(n,normalize(vec3(-.73,.52,.38)));
      float metal=id==7.?dust.z:style.x;
      float intensity=style.y;
      if (id==1.) { // skin, clavicle
        float relief = .10 + lit*lit*.81 + rim*1.04;
        float facing = smoothstep(-.32,.18,n.z);
        intensity *= relief * (.04+.96*facing) * (.19+.81*front);
      } else if(id==2.) { // locks, garment, base
        intensity *= (.08+.92*front) * (.53+lit*.43+rim*.52);
      } else if(id==3.) { // chain and facial accents
        intensity *= .018+.982*smoothstep(-.16,.34,depth);
      } else if(id==4.) { // far side of the crown remains visible
        intensity *= .7+.3*front;
      }
      float shimmer = (.08+uBreath*.58)*scan;
      float flicker = 1.+(.22+.5*dust.x)*glint;
      float charge = smoothstep(0.,.085,uBurst)*(1.-smoothstep(.085,.19,uBurst));
      float amount=0.;
      if(uBurst>0.) {
        float lag=.105*dust.y;
        float outwards = 1.-pow(1.-smoothstep(lag,.39+lag,uBurst),2.);
        float home = smoothstep(.42+lag,.91+lag*.85,uBurst);
        amount = outwards*(1.-home);
        // Three spinning arms. The angle unwinds from the outside in on the return.
        float radius = .035 + 3.8*pow(dust.z,.84);
        float arm = floor(dust.y*3.)*2.094395 + 1.45*radius + phase*(.06+.16*dust.z);
        arm += uBurst*4.9 + .43*sin(radius*1.3+uBurst*5.0);
        float scatter = .29+1.48*smoothstep(0.,2.3,radius);
        vec3 galaxy=vec3(radius*cos(arm),radius*sin(arm),scatter*(dust.x-.5));
        galaxy.yz = mat2(.55,.835,-.835,.55)*galaxy.yz;
        galaxy.xy = mat2(.93,.37,-.37,.93)*galaxy.xy;
        local += normalize(local+vec3(.0001))*(.84+1.55*dust.y)*sin(amount*3.141593);
        local=mix(local,galaxy,amount);
        intensity=mix(intensity, .25+.46*dust.x+.41*exp(-radius*2.),amount);
        metal=mix(metal,1.,amount*exp(-radius*2.));
        visibility=mix(visibility,1.,amount);
      }
      vec4 mv=modelViewMatrix[3]+vec4(local*unit,0.);
      gl_Position = projectionMatrix*mv;
      float rare = smoothstep(.968,1.,dust.y);
      vec3 cool=mix(uDeep,uBlue,.23+.71*dust.z);
      cool=mix(cool,uIce,clamp(.38*rare+.26*lit+.22*rim+.29*shimmer,0.,1.));
      vec3 warm=mix(uMetal,uFire,.18+dust.z*.74);
      lightColor=mix(cool,warm,metal);
      lightColor *= intensity * visibility * flicker * (1.+shimmer+charge*1.3);
      soft=(id==5. || id==6.)?1.:0.;
      star = id>=8. ? 1. : 0.;
      float size = style.z * (1.+.17*glint+.18*shimmer+charge*.4);
      float diameter=size*uPixel;
      if(star>.5){
        lightColor *= (id==8.?smoothstep(-.22,.34,depth):.95)*(1.-amount);
        diameter *= 1.+.15*sin(t*1.3+phase);
      }
      // Normalise integrated energy for sub-pixel points on small screens.
      float covered=max(1.45,diameter);
      lightColor *= min(1.,diameter*diameter/(covered*covered));
      gl_PointSize=covered;
    }
  `;
export const ZODIAC_POINT_FRAGMENT_SHADER = /* glsl */ `
    varying vec3 lightColor;
    varying float star, soft;
    void main(){
      vec2 p=gl_PointCoord*2.-1.;
      float r2=dot(p,p);
      if(r2>1.) discard;
      float glow=exp(-r2*8.6)+.135*exp(-r2*2.8);
      if(soft>.5) glow=.52*exp(-r2*4.)+.38*exp(-r2*15.);
      if(star>.5) {
        vec2 d=abs(p);
        float crossLight=(exp(-d.y*100.)+exp(-d.x*135.))*pow(1.-sqrt(r2),2.3);
        glow=2.6*exp(-r2*450.)+.52*exp(-r2*41.)+.1*exp(-r2*4.)+crossLight*1.65;
      }
      gl_FragColor=vec4(lightColor*glow,1.);
    }
  `;

// Paths are normalized to a 100-unit box. Repeated indices close branches.
export const ZODIAC_CONSTELLATION_MAPS = Object.freeze({
  aries: [
    [0, 31, 69, 92, 100],
    [56, 25, 27, 74, 94],
    [0, 1, 2, 3, 4],
  ],
  taurus: [
    [0, 35, 49, 60, 100, 49, 65, 80, 92],
    [6, 36, 61, 39, 13, 69, 77, 86, 76],
    [0, 1, 2, 3, 4, 3, 2, 5, 6, 7, 8],
  ],
  gemini: [
    [0, 16, 26, 45, 60, 83, 100, 84, 65, 44, 33, 24],
    [28, 32, 6, 25, 38, 42, 64, 88, 76, 57, 76, 98],
    [0, 1, 2, 3, 4, 5, 6, 5, 7, 8, 9, 1, 9, 10, 11],
  ],
  cancer: [
    [0, 19, 42, 63, 75, 100],
    [100, 71, 49, 27, 0, 78],
    [0, 1, 2, 3, 4, 3, 2, 5],
  ],
  leo: [
    [0, 18, 39, 66, 81, 66, 69, 87, 100, 87],
    [93, 67, 49, 48, 72, 20, 3, 6, 29, 42],
    [0, 1, 2, 3, 4, 0, 4, 3, 5, 6, 7, 8, 9],
  ],
  virgo: [
    [0, 16, 21, 30, 47, 59, 68, 87, 100, 76, 71, 42],
    [14, 21, 35, 46, 43, 31, 19, 36, 31, 58, 82, 93],
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 9, 10, 11, 4, 9],
  ],
  libra: [
    [0, 14, 37, 78, 65, 100],
    [87, 62, 10, 34, 73, 92],
    [0, 1, 2, 3, 4, 1, 4, 5],
  ],
  scorpio: [
    [0, 9, 17, 24, 41, 61, 69, 73, 78, 92, 100, 85],
    [16, 10, 23, 31, 44, 53, 70, 85, 94, 94, 75, 68],
    [0, 2, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  ],
  sagittarius: [
    [0, 19, 34, 42, 54, 68, 89, 100, 73, 51, 24],
    [30, 16, 36, 57, 15, 25, 49, 76, 91, 79, 84],
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 3, 9, 6, 4],
  ],
  capricorn: [
    [0, 10, 19, 27, 40, 51, 76, 95, 100],
    [8, 24, 50, 77, 87, 92, 63, 30, 5],
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 0],
  ],
  aquarius: [
    [0, 17, 37, 51, 60, 70, 88, 100, 60, 61, 72],
    [38, 53, 35, 48, 36, 44, 15, 22, 60, 77, 92],
    [0, 1, 2, 3, 4, 5, 6, 7, 5, 3, 8, 9, 10],
  ],
  pisces: [
    [0, 10, 17, 10, 31, 49, 68, 82, 94, 100, 95, 83, 68, 51, 46],
    [53, 37, 53, 68, 58, 73, 77, 88, 81, 65, 49, 55, 29, 17, 0],
    [0, 1, 2, 3, 0, 3, 4, 5, 6, 7, 8, 9, 10, 11, 7, 6, 12, 13, 14],
  ],
});
for (const paths of Object.values(ZODIAC_CONSTELLATION_MAPS)) {
  paths.forEach(Object.freeze);
  Object.freeze(paths);
}

function starMap(g, id, x, y, width, height, palette, detail) {
  const [xs, ys, ids] = ZODIAC_CONSTELLATION_MAPS[id];
  g.save();
  g.translate(x, y);
  g.beginPath();
  const at = (i) => [width * (xs[i] / 100 - 0.5), height * (ys[i] / 100 - 0.5)];
  ids.forEach((id, i) => (i ? g.lineTo(...at(id)) : g.moveTo(...at(id))));
  g.strokeStyle = palette.ice + (detail ? '70' : '4f');
  g.lineWidth = detail ? 0.8 : 0.55;
  g.stroke();
  xs.forEach((_, i) => {
    const [px, py] = at(i);
    sparkle(g, px, py, (detail ? 1.6 : 0.79) * (i % 3 === 0 ? 1.38 : 0.83), i % 3 === 0 ? palette.fire : palette.ice);
  });
  g.restore();
}
function haze(g, x, y, r, color, opacity) {
  const grad = g.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, color);
  grad.addColorStop(1, color + '00');
  g.save();
  g.globalAlpha *= opacity;
  g.fillStyle = grad;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.restore();
}
function sparkle(g, x, y, r, color) {
  haze(g, x, y, r * 5, color, 0.22);
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fillStyle = color;
  g.fill();
  if (r > 1.12) {
    g.beginPath();
    g.moveTo(x - 5 * r, y);
    g.lineTo(x + 5 * r, y);
    g.moveTo(x, y - 7 * r);
    g.lineTo(x, y + 7 * r);
    g.strokeStyle = color + 'a0';
    g.lineWidth = 0.57;
    g.stroke();
  }
}
// A static, domain-warped noise field. Recolouring or resizing reuses these octaves.
function clouds(seed, canvas) {
  const rand = createStarRandom(seed + 1170);
  const table = Float32Array.from({ length: 65536 }, rand);
  function noise(x, y) {
    const X = floor(x),
      Y = floor(y);
    const i = X & 255,
      j = Y & 255,
      k = (X + 1) & 255,
      l = (Y + 1) & 255;
    let a = x - X,
      b = y - Y;
    a = a * a * (3 - 2 * a);
    b = b * b * (3 - 2 * b);
    return lerp(lerp(table[i + 256 * j], table[k + 256 * j], a), lerp(table[i + 256 * l], table[k + 256 * l], a), b);
  }
  const backdrop = canvas.ownerDocument.createElement('canvas');
  const w = (backdrop.width = 920),
    h = (backdrop.height = 540);
  const g = backdrop.getContext('2d'),
    pixels = g.createImageData(w, h);
  const density = new Float32Array(w * h),
    base = [2, 4, 10];
  for (let i = 0; i < w * h; i++) {
    const u = (i % w) / w,
      v = floor(i / w) / h;
    let x = 5.7 * u + 2 * noise(u * 4, v * 3),
      y = v * 4 + noise(8 * u, 4 * v);
    let f = 0;
    for (let layer = 0, amp = 0.52; layer < 8; layer++, amp *= 0.57) {
      const n = noise(x, y);
      f += amp * (0.67 - abs(n - 0.56));
      const t = x;
      x = 1.8 * x - 1.06 * y + n * 0.45;
      y = 1.06 * t + 1.8 * y;
    }
    const diagonal = v - 0.66 + 0.35 * u + 0.15 * sin(5 * u + v * 3) + 0.6 * (noise(u * 4 + 45, v * 4) - 0.5);
    density[i] =
      pow(max(0, f - 0.28), 2.7) * 11 * (0.09 + 0.84 * bell(diagonal / 0.24) + 0.2 * bell((diagonal - 0.4) / 0.14));
  }
  function paint(ctx, w, h, palette) {
    for (let i = 0; i < density.length; i++) {
      const d = density[i];
      for (let k = 0; k < 3; k++) pixels.data[4 * i + k] = base[k] + palette.sky[k] * 0.13 + d * 0.34 * palette.haze[k];
      pixels.data[4 * i + 3] = 255;
    }
    g.putImageData(pixels, 0, 0);
    ctx.drawImage(backdrop, 0, 0, w, h);
  }
  function dispose() {
    backdrop.width = backdrop.height = 0;
  }
  return { paint, dispose };
}
function armillary(g, x, y, scale, id, phase, theme, seed) {
  const rand = createStarRandom(seed + 139 + phase * 831);
  const radius = scale * (id === 'leo' ? 2.23 : 1.97);
  g.save();
  g.translate(x, y);
  haze(g, 0, 0, radius * 1.28, theme.deep, 0.14);
  haze(g, 0, -scale * 0.24, radius * 0.94, theme.blue, 0.065);
  haze(g, 0, -scale * 1.13, radius * 0.68, theme.metal, 0.087);
  g.save();
  g.translate(0, 3.28 * scale);
  g.scale(1, 0.085);
  haze(g, 0, 0, scale * 1.27, theme.blue, 0.43);
  haze(g, 0, 0, scale * 0.81, theme.ice, 0.27);
  g.restore();
  g.lineWidth = 0.78;
  for (const [r, a, b, alpha] of [
    [1, 0, TAU, '51'],
    [1.04, 3.31, 5.66, '45'],
    [1.04, 0.08, 1.86, '48'],
    [0.87, 1.01, 3.7, '21'],
  ]) {
    g.strokeStyle = theme.fire + alpha;
    g.beginPath();
    g.arc(0, 0, radius * r, a, b);
    g.stroke();
  }
  const ticks = 144;
  for (let k = 0; k < ticks; k++) {
    const theta = (k * TAU) / ticks;
    const r = radius * (k % 6 === 0 ? 1.077 : 1.022);
    g.beginPath();
    g.moveTo(radius * cos(theta), radius * sin(theta));
    g.lineTo(r * cos(theta), r * sin(theta));
    g.strokeStyle = theme.fire + (k % 6 === 0 ? '84' : '4c');
    g.stroke();
  }
  for (let k = 0; k < 4; k++) {
    const a = rand() * TAU;
    sparkle(g, radius * cos(a), radius * sin(a), (0.61 + rand() * 0.72) * 1.52, theme.fire);
  }
  // A pair of tilted elliptical orbits through the star field.
  for (const side of [-1, 1]) {
    g.save();
    g.rotate((0.26 + rand() * 0.28) * side);
    const r = radius * 1.56;
    g.strokeStyle = theme.ice + (side === 1 ? '24' : '40');
    g.beginPath();
    g.ellipse(0, 0, r, r * 0.34, 0, 0, TAU);
    g.stroke();
    for (let k = 0; k < 125; k++) {
      const a = rand() * TAU;
      g.fillStyle = k % 4 === 0 ? theme.fire + '80' : theme.ice + '6b';
      const size = rand() * 1.4;
      g.fillRect(cos(a) * r, sin(a) * r * 0.34 + rand() ** 5 * 4, size, size);
    }
    g.restore();
  }
  g.restore();
}

function validateForm(form) {
  if (!ZODIAC_FORMS.includes(form)) throw new RangeError('Unknown particle form: ' + form);
  return form;
}

/**
 * Construct one star portrait. Stack the two same-size canvases with the WebGL2
 * canvas above the background using CSS mix-blend-mode: screen.
 * @param {object} THREE Host Three.js module (tested with r172).
 * @param {object} options
 * @param {HTMLCanvasElement} options.canvas WebGL2 point layer.
 * @param {HTMLCanvasElement} options.background Canvas 2D sky, dial and star map.
 * @param {string} [options.id='aries'] Zodiac ID.
 * @param {string} [options.theme='a'] Palette ID.
 * @param {string} [options.form='breath'] Particle motion.
 * @param {number} [options.seed=0] Integer offset for sampling and the sky.
 * @param {boolean} [options.forceContextLoss=false] Release the exclusive WebGL context on disposal.
 */
export function createZodiacParticleEngine(
  THREE,
  {
    canvas,
    background,
    id = 'aries',
    theme = 'a',
    form = 'breath',
    seed = 0,
    forceContextLoss: loseOnDispose = false,
  } = {},
) {
  let palette = getZodiacTheme(theme);
  validateForm(form);
  if (!canvas || !background || canvas === background)
    throw new TypeError('Expected separate canvas and background elements');
  if (![canvas.width, canvas.height].every((v) => Number.isFinite(v) && v >= 0))
    throw new RangeError('Expected non-negative finite initial dimensions');
  const g = background.getContext('2d');
  if (!g) throw new Error('Canvas 2D unavailable');
  const sample = createZodiacSampler(THREE, { seed });
  const context = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!context) throw new Error('WebGL2 unavailable');
  const geometry = sample(id);
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: false, antialias: false });
  const camera = new THREE.OrthographicCamera(0, 1, 1, 0, 0.01, 6000);
  camera.position.z = 3000;
  const scene = new THREE.Scene();
  let sky;
  const colorKeys = { uBlue: 'blue', uDeep: 'deep', uIce: 'ice', uMetal: 'metal', uFire: 'fire' };
  const uniforms = {
    uClock: { value: 0 },
    uSeed: { value: 0 },
    uBreath: { value: 1 },
    uBurst: { value: 0 },
    uPixel: { value: 1 },
  };
  for (const name in colorKeys) uniforms[name] = { value: new THREE.Vector3() };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader: ZODIAC_POINT_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
  });
  let cloud = new THREE.Points(geometry, material);
  cloud.frustumCulled = false;
  scene.add(cloud);
  let disposed = false;
  let width, height, dpr, scale, offset;
  function assertActive() {
    if (disposed) throw new Error('Zodiac particle engine has been disposed');
  }
  function paintStage() {
    if (!width) return;
    const { peak, phase } = cloud.geometry.userData;
    scale = min(height / (max(1.84, peak) + 3.53), width / 4.92);
    offset = 0.5 * (3.06 - max(1.84, peak));
    uniforms.uSeed.value = phase * 1.824;
    // The shader emits sRGB directly. Bypass the host's global color transforms.
    for (const [name, key] of Object.entries(colorKeys)) {
      const rgb = Number.parseInt(palette[key].slice(1), 16);
      uniforms[name].value.set((rgb >> 16) / 255, ((rgb >> 8) & 255) / 255, (rgb & 255) / 255);
    }
    g.save();
    // Rounding a fractional pixel ratio can leave partially covered edge pixels.
    // Clear the full physical buffer before painting a new sign or palette.
    g.resetTransform();
    g.clearRect(0, 0, background.width, background.height);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    sky ??= clouds(seed, background);
    sky.paint(g, width, height, palette);
    const rand = createStarRandom(seed + 13254);
    g.globalCompositeOperation = 'lighter';
    for (let j = 0; j < (width * height) / 305; j++) {
      const r = rand() ** 8,
        x = rand() * width,
        y = rand() * height;
      const tint = rand() < 0.24 ? palette.fire : palette.ice;
      g.globalAlpha = 0.16 + rand() * 0.5;
      if (r > 0.956) sparkle(g, x, y, 0.63 + rand() * 0.7, tint);
      else {
        const size = 0.36 + 1.07 * r;
        g.fillStyle = tint;
        g.fillRect(x, y, size, size);
      }
    }
    g.globalAlpha = 1;
    armillary(g, width / 2, height / 2 - (offset + 0.18) * scale, scale, id, phase, palette, seed);
    if (width / height > 1.28) {
      const size = min(width * 0.13, height * 0.3);
      starMap(g, id, width * 0.834, height * 0.44, size, size * 0.72, palette, true);
    } else {
      const size = min(width, height) * 0.21;
      starMap(g, id, width * 0.83, height * 0.14, size, size * 0.72, palette, false);
    }
    g.restore();
  }

  /** Resize both backing buffers. Supply logical pixels and an explicit pixel ratio. */
  function resize(w, h, pixelRatio = 1) {
    assertActive();
    if (![w, h, pixelRatio].every((v) => Number.isFinite(v) && v > 0))
      throw new RangeError('Expected positive finite dimensions and pixel ratio');
    width = w;
    height = h;
    dpr = pixelRatio;
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    camera.right = width;
    camera.top = height;
    camera.updateProjectionMatrix();
    background.width = Math.round(width * dpr);
    background.height = Math.round(height * dpr);
    paintStage();
  }
  function setSign(next) {
    assertActive();
    if (id === next) return;
    const nextGeometry = sample(next);
    cloud.geometry.dispose();
    cloud.geometry = nextGeometry;
    id = next;
    paintStage();
  }
  function setTheme(next) {
    assertActive();
    const color = getZodiacTheme(next);
    if (palette === color) return;
    palette = color;
    paintStage();
  }
  function setForm(next) {
    assertActive();
    form = validateForm(next);
  }
  /** Seek by absolute seconds. Burst progress is normalized and may be animated independently. */
  function render(time, { progress = time - floor(time), zoom = 1, yaw = 0, pitch = 0 } = {}) {
    assertActive();
    if (![time, progress, zoom, yaw, pitch].every(Number.isFinite) || zoom <= 0)
      throw new RangeError('Invalid particle pose');
    if (!width) return;
    const breath = form === 'solid' ? 0 : 1;
    const phase = time + uniforms.uSeed.value;
    cloud.rotation.set(
      pitch + 0.037 + 0.018 * breath * cos(phase * 0.42),
      yaw + (0.054 + 0.083 * breath) * sin(phase * 0.39),
      0,
      'XYZ',
    );
    cloud.position.set(width / 2, height / 2 + offset * scale + breath * scale * 0.035 * sin(phase * 1.17), 0);
    cloud.scale.setScalar(scale * zoom);
    uniforms.uClock.value = time;
    uniforms.uBreath.value = breath;
    uniforms.uBurst.value = form === 'burst' ? clamp(progress, 0, 1) : 0;
    const density = sqrt(12000 / cloud.geometry.attributes.position.count);
    uniforms.uPixel.value = scale * 0.072 * density * dpr * pow(zoom, 0.64);
    renderer.render(scene, camera);
  }
  /** Destruction is terminal. Request context loss only for an exclusive canvas. */
  function dispose({ forceContextLoss = loseOnDispose } = {}) {
    if (disposed) return;
    disposed = true;
    scene.remove(cloud);
    cloud.geometry.dispose();
    cloud = undefined;
    material.dispose();
    sample.release();
    sky?.dispose();
    sky = undefined; // Drop the paint closure and its density / pixel buffers.
    renderer.dispose();
    if (forceContextLoss) renderer.forceContextLoss?.();
  }
  // A newly mounted canvas may not have a layout yet. Delay drawing until
  // the first positive resize instead of constructing a degenerate camera.
  if (canvas.width && canvas.height) resize(canvas.width, canvas.height);
  return { resize, setSign, setTheme, setForm, render, dispose };
}
