/**
 * video-style-kit v3.2 — styles/night-desk-3d/desk-scene.js
 * Procedural Three.js warm-night study desk: brass banker lamp, oak wood desk,
 * red-ribbon stacked books, terracotta succulent, hollow coffee mug with liquid,
 * yellow pencil, framed starry moonlit window, and soft bokeh floating dust motes.
 */
import { mulberry32 } from '../../core/math.js';

export function createProceduralWoodTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const rng = mulberry32(7719);
  g.fillStyle = '#332317';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 190; i++) {
    const y = rng() * 512;
    const h = 1 + rng() * 5;
    g.fillStyle = rng() > 0.5
      ? `rgba(86, 58, 36, ${0.06 + rng() * 0.13})`
      : `rgba(18, 11, 7, ${0.09 + rng() * 0.16})`;
    g.fillRect(0, y, 512, h);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

export function createProceduralPaperTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const rng = mulberry32(9913);
  g.fillStyle = '#f2eadc';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) {
    const x = rng() * 512, y = rng() * 512;
    g.fillStyle = rng() > 0.5 ? 'rgba(205, 190, 165, 0.22)' : 'rgba(255, 252, 245, 0.30)';
    g.fillRect(x, y, 1 + rng() * 4, 1);
  }
  const grad = g.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, 'rgba(255,250,238,0.10)');
  grad.addColorStop(1, 'rgba(170,150,120,0.09)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 512);
  return new THREE.CanvasTexture(c);
}

export function createSoftDotTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255, 244, 210, 1)');
  grad.addColorStop(0.35, 'rgba(255, 224, 155, 0.55)');
  grad.addColorStop(1, 'rgba(255, 215, 130, 0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export function createStarrySkyTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 1024;
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, 1024);
  bg.addColorStop(0, '#060e20');
  bg.addColorStop(0.55, '#0b1732');
  bg.addColorStop(1, '#122240');
  g.fillStyle = bg;
  g.fillRect(0, 0, 1024, 1024);

  const neb = g.createRadialGradient(340, 320, 20, 340, 320, 440);
  neb.addColorStop(0, 'rgba(120, 165, 235, 0.16)');
  neb.addColorStop(0.5, 'rgba(65, 105, 175, 0.06)');
  neb.addColorStop(1, 'rgba(0, 0, 0, 0)');
  g.fillStyle = neb;
  g.fillRect(0, 0, 1024, 1024);

  const rng = mulberry32(4204);
  for (let i = 0; i < 420; i++) {
    const x = rng() * 1024, y = rng() * 1024;
    const r = rng() < 0.08 ? 1.8 + rng() * 1.4 : 0.6 + rng() * 1.1;
    const a = 0.25 + rng() * 0.75;
    g.fillStyle = rng() < 0.25 ? `rgba(255, 238, 198, ${a})` : `rgba(215, 232, 255, ${a})`;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  return new THREE.CanvasTexture(c);
}

export function createMoonTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(112, 108, 14, 128, 128, 128);
  grad.addColorStop(0, '#fffdf6');
  grad.addColorStop(0.7, '#eef3ff');
  grad.addColorStop(1, '#c5d4ef');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const maria = [
    [96, 98, 34, 0.11], [148, 122, 42, 0.09], [116, 158, 28, 0.08],
    [78, 140, 22, 0.07], [154, 82, 24, 0.08]
  ];
  for (const [x, y, r, a] of maria) {
    const mg = g.createRadialGradient(x, y, 2, x, y, r);
    mg.addColorStop(0, `rgba(105, 120, 148, ${a})`);
    mg.addColorStop(1, 'rgba(105, 120, 148, 0)');
    g.fillStyle = mg;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  return new THREE.CanvasTexture(c);
}

/**
 * Build a complete Three.js Night Desk scene.
 * @param {object} THREE - Three.js namespace (r128+)
 * @param {HTMLCanvasElement} canvas - Target WebGL canvas
 * @param {object} opts - { width = 1280, height = 720, seed = 1042 }
 */
export function createNightDeskScene(THREE, canvas, { width = 1280, height = 720, seed = 1042 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true });
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#090c14');
  scene.fog = new THREE.FogExp2('#090c14', 0.036);

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.05, 100);
  camera.position.set(-0.16, 2.88, 5.48);
  camera.lookAt(-0.08, 1.02, -0.15);

  const amb = new THREE.AmbientLight('#8597bc', 0.54);
  scene.add(amb);
  const hemi = new THREE.HemisphereLight('#d6e2fa', '#261a10', 0.48);
  scene.add(hemi);

  const lampSpot = new THREE.SpotLight('#ffcf87', 3.25, 16, Math.PI * 0.44, 0.72, 1.05);
  lampSpot.position.set(-2.22, 2.38, -0.58);
  lampSpot.target.position.set(0.12, 0.0, 0.14);
  lampSpot.castShadow = true;
  lampSpot.shadow.mapSize.set(1024, 1024);
  lampSpot.shadow.bias = -0.0012;
  lampSpot.shadow.normalBias = 0.025;
  scene.add(lampSpot, lampSpot.target);

  const moonLight = new THREE.DirectionalLight('#9ec2ff', 0.40);
  moonLight.position.set(-6, 8, -14);
  scene.add(moonLight);

  const heroSpot = new THREE.SpotLight('#ffc86b', 0, 12, Math.PI * 0.28, 0.82, 1.15);
  heroSpot.position.set(0.0, 4.2, 0.35);
  heroSpot.target.position.set(0.0, 0.0, 0.05);
  scene.add(heroSpot, heroSpot.target);

  const flightLight = new THREE.PointLight('#ffebc2', 0, 14, 1.2);
  scene.add(flightLight);

  // Warm oak desk
  const deskTex = createProceduralWoodTexture(THREE);
  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(10.8, 0.22, 6.0),
    new THREE.MeshStandardMaterial({ map: deskTex, roughness: 0.74, metalness: 0.04 })
  );
  desk.position.set(0, -0.11, 0.35);
  desk.receiveShadow = true;
  scene.add(desk);

  // Back wall with open window cutout & wooden sill/frame
  const wallMat = new THREE.MeshStandardMaterial({ color: '#171c26', roughness: 0.92 });
  const wallRight = new THREE.Mesh(new THREE.BoxGeometry(8.2, 7.2, 0.22), wallMat);
  wallRight.position.set(3.3, 3.2, -2.5);
  const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(3.4, 7.2, 0.22), wallMat);
  wallLeft.position.set(-5.1, 3.2, -2.5);
  const wallBottom = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.8, 0.22), wallMat);
  wallBottom.position.set(-2.1, 0.5, -2.5);
  const wallTop = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.2, 0.22), wallMat);
  wallTop.position.set(-2.1, 5.2, -2.5);
  scene.add(wallRight, wallLeft, wallBottom, wallTop);

  const frameMat = new THREE.MeshStandardMaterial({ color: '#272220', roughness: 0.78 });
  const sill = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.10, 0.38), frameMat);
  sill.position.set(-2.1, 1.42, -2.44);
  const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.75, 0.26), frameMat);
  frameL.position.set(-3.45, 2.75, -2.48);
  const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.75, 0.26), frameMat);
  frameR.position.set(-0.75, 2.75, -2.48);
  const frameT = new THREE.Mesh(new THREE.BoxGeometry(2.80, 0.10, 0.26), frameMat);
  frameT.position.set(-2.1, 4.12, -2.48);
  scene.add(sill, frameL, frameR, frameT);

  // Starry night sky + textured full moon with halo
  const skyPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(56, 36),
    new THREE.MeshBasicMaterial({ map: createStarrySkyTexture(THREE), fog: false })
  );
  skyPlane.position.set(-3.5, 5.5, -26);
  scene.add(skyPlane);

  const moon = new THREE.Group();
  const moonMesh = new THREE.Mesh(
    new THREE.CircleGeometry(1.55, 48),
    new THREE.MeshBasicMaterial({ map: createMoonTexture(THREE), fog: false })
  );
  const haloCanvas = document.createElement('canvas');
  haloCanvas.width = 256; haloCanvas.height = 256;
  const hg = haloCanvas.getContext('2d');
  const hgrad = hg.createRadialGradient(128, 128, 28, 128, 128, 128);
  hgrad.addColorStop(0, 'rgba(225, 238, 255, 0.45)');
  hgrad.addColorStop(0.45, 'rgba(155, 192, 255, 0.14)');
  hgrad.addColorStop(1, 'rgba(155, 192, 255, 0)');
  hg.fillStyle = hgrad; hg.fillRect(0, 0, 256, 256);
  const moonHalo = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 7.2),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(haloCanvas), transparent: true, depthWrite: false, fog: false })
  );
  moonHalo.position.z = -0.05;
  moon.add(moonHalo, moonMesh);
  moon.position.set(-8.2, 8.6, -24.0);
  scene.add(moon);

  // Brass banker desk lamp
  const brassMat = new THREE.MeshStandardMaterial({ color: '#99733f', roughness: 0.30, metalness: 0.80 });
  const lampGroup = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.08, 28), brassMat);
  base.position.y = 0.04; base.castShadow = true;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 2.35, 16), brassMat);
  stem.position.set(-0.22, 1.18, -0.05); stem.rotation.z = -0.18;
  const head = new THREE.Group();
  head.position.set(-0.02, 2.26, 0.06);
  head.rotation.set(-0.36, 0.06, 0.58);
  const coneOut = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.72, 32, 1, true), brassMat);
  const coneIn = new THREE.Mesh(
    new THREE.ConeGeometry(0.54, 0.70, 32, 1, true),
    new THREE.MeshBasicMaterial({ color: '#ffe394', side: THREE.BackSide })
  );
  head.add(coneOut, coneIn);
  lampGroup.add(base, stem, head);
  lampGroup.position.set(-2.35, 0, -0.62);
  scene.add(lampGroup);

  // Hollow coffee mug with dark coffee liquid & rim
  const mugGroup = new THREE.Group();
  const mugMat = new THREE.MeshStandardMaterial({ color: '#394652', roughness: 0.48 });
  const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.21, 0.44, 28, 1, true), mugMat);
  mugBody.position.y = 0.22; mugBody.castShadow = true;
  const mugInner = new THREE.Mesh(
    new THREE.CylinderGeometry(0.215, 0.19, 0.42, 28, 1, true),
    new THREE.MeshStandardMaterial({ color: '#273038', roughness: 0.6, side: THREE.BackSide })
  );
  mugInner.position.y = 0.22;
  const mugRim = new THREE.Mesh(new THREE.TorusGeometry(0.228, 0.015, 10, 28), mugMat);
  mugRim.rotation.x = Math.PI / 2; mugRim.position.y = 0.44;
  const coffee = new THREE.Mesh(
    new THREE.CircleGeometry(0.215, 24),
    new THREE.MeshStandardMaterial({ color: '#2c170b', roughness: 0.18, metalness: 0.15 })
  );
  coffee.rotation.x = -Math.PI / 2; coffee.position.y = 0.405;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.028, 12, 20, Math.PI), mugMat);
  handle.rotation.z = -Math.PI / 2; handle.position.set(0.24, 0.23, 0);
  mugGroup.add(mugBody, mugInner, mugRim, coffee, handle);
  mugGroup.position.set(-1.42, 0, 0.52);
  scene.add(mugGroup);

  // Stacked books with red ribbon
  const booksGroup = new THREE.Group();
  ['#695948', '#384c5c', '#a98e6e'].forEach((col, i) => {
    const b = new THREE.Mesh(
      new THREE.BoxGeometry(1.18 - i * 0.05, 0.16, 0.86 - i * 0.03),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.78 })
    );
    b.position.set(i * 0.02, 0.08 + i * 0.165, -i * 0.02);
    b.rotation.y = (i - 1) * 0.06;
    b.castShadow = true; b.receiveShadow = true;
    booksGroup.add(b);
  });
  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.02), new THREE.MeshStandardMaterial({ color: '#a32620', roughness: 0.6 }));
  ribbon.position.set(0.18, 0.17, 0.43);
  booksGroup.add(ribbon);
  booksGroup.position.set(1.78, 0, 0.10);
  scene.add(booksGroup);

  // Terracotta succulent plant
  const plantGroup = new THREE.Group();
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.28, 0.62, 24),
    new THREE.MeshStandardMaterial({ color: '#b58d67', roughness: 0.85 })
  );
  pot.position.y = 0.31; pot.castShadow = true;
  plantGroup.add(pot);
  const leafMat = new THREE.MeshStandardMaterial({ color: '#2b5e36', roughness: 0.55 });
  for (let i = 0; i < 7; i++) {
    const ang = (i / 7) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), leafMat);
    leaf.scale.set(0.65, 2.35, 0.42);
    leaf.position.set(Math.cos(ang) * 0.16, 0.76, Math.sin(ang) * 0.16);
    leaf.rotation.set(Math.sin(ang) * 0.32, -ang, -Math.cos(ang) * 0.32);
    leaf.castShadow = true;
    plantGroup.add(leaf);
  }
  plantGroup.position.set(2.55, 0, -0.82);
  scene.add(plantGroup);

  // Hex yellow pencil
  const penGroup = new THREE.Group();
  const penBody = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.55, 6), new THREE.MeshStandardMaterial({ color: '#d8b44c', roughness: 0.5 }));
  penBody.rotation.z = Math.PI / 2; penBody.castShadow = true;
  const penTip = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.16, 6), new THREE.MeshStandardMaterial({ color: '#38322c' }));
  penTip.rotation.z = -Math.PI / 2; penTip.position.x = 0.85;
  penGroup.add(penBody, penTip);
  penGroup.position.set(1.88, 0.04, 1.52); penGroup.rotation.y = 0.36;
  scene.add(penGroup);

  // Floating warm bokeh dust particles (deterministic)
  const dustRng = mulberry32(seed);
  const dustCount = 110;
  const dustGeo = new THREE.BufferGeometry();
  const dPos = new Float32Array(dustCount * 3);
  const dustBasePos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const x = (dustRng() - 0.5) * 6.4;
    const y = 0.22 + dustRng() * 3.0;
    const z = -1.6 + dustRng() * 3.8;
    dPos[i * 3] = dustBasePos[i * 3] = x;
    dPos[i * 3 + 1] = dustBasePos[i * 3 + 1] = y;
    dPos[i * 3 + 2] = dustBasePos[i * 3 + 2] = z;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  const dustMat = new THREE.PointsMaterial({
    map: createSoftDotTexture(THREE),
    color: '#ffe5a8',
    size: 0.085,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  scene.add(dustPoints);

  function projectTo2D(vec3) {
    const v = vec3.clone().project(camera);
    return {
      x: (v.x * 0.5 + 0.5) * width,
      y: (-v.y * 0.5 + 0.5) * height,
      z: v.z
    };
  }

  return {
    renderer, scene, camera,
    amb, hemi, lampSpot, moonLight, heroSpot, flightLight,
    dustPoints, dustMat, dustBasePos,
    mugGroup, booksGroup, plantGroup, penGroup, lampGroup, desk, moon,
    projectTo2D
  };
}
