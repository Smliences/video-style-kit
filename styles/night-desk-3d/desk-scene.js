/**
 * video-style-kit v3.3 — styles/night-desk-3d/desk-scene.js
 * Restored & upgraded cinema-grade Three.js warm-night study desk (matching EP.03 film look):
 * - Two-segment articulated brass architect lamp with elbow joints, glowing frosted bulb & volumetric light cone
 * - Rich warm oak wood desk with subtle bump texture & deep cinema shadows
 * - Lathed dark-ceramic coffee mug with cream rim, espresso surface & 3 animated 2D steam wisps
 * - Deep-toned hardcover book stack with recessed cream page edges & crimson ribbon
 * - Terracotta succulent pot with lip & layered leaves
 * - Complete hex yellow pencil with silver ferrule, pink eraser, wood cone & graphite tip
 * - Framed starry moonlit window & soft bokeh floating dust motes
 */
import { mulberry32 } from '../../core/math.js';

export function createProceduralWoodTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  const rng = mulberry32(7719);
  g.fillStyle = '#47301e';
  g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 280; i++) {
    const y = rng() * 512;
    const h = 1 + rng() * 4.5;
    g.fillStyle = rng() > 0.48
      ? `rgba(116, 78, 46, ${0.07 + rng() * 0.14})`
      : `rgba(22, 13, 7, ${0.09 + rng() * 0.16})`;
    g.fillRect(0, y, 1024, h);
  }
  // Fine horizontal wood grain fibers
  for (let i = 0; i < 420; i++) {
    const y = rng() * 512;
    g.fillStyle = `rgba(18, 10, 5, ${0.04 + rng() * 0.08})`;
    g.fillRect(0, y, 1024, 0.8);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.5, 2.0);
  return tex;
}

export function createProceduralPaperTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const rng = mulberry32(9913);
  g.fillStyle = '#f5eedf';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) {
    const x = rng() * 512, y = rng() * 512;
    g.fillStyle = rng() > 0.5 ? 'rgba(205, 190, 165, 0.22)' : 'rgba(255, 252, 245, 0.30)';
    g.fillRect(x, y, 1 + rng() * 4, 1);
  }
  const grad = g.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, 'rgba(255,250,238,0.10)');
  grad.addColorStop(1, 'rgba(170,150,120,0.08)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 512);
  return new THREE.CanvasTexture(c);
}

export function createSoftDotTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 1, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255, 246, 218, 1)');
  grad.addColorStop(0.32, 'rgba(255, 224, 155, 0.52)');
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
  bg.addColorStop(0, '#040915');
  bg.addColorStop(0.55, '#081329');
  bg.addColorStop(1, '#0e1d38');
  g.fillStyle = bg;
  g.fillRect(0, 0, 1024, 1024);

  const neb = g.createRadialGradient(340, 320, 20, 340, 320, 440);
  neb.addColorStop(0, 'rgba(110, 155, 225, 0.14)');
  neb.addColorStop(0.5, 'rgba(55, 95, 165, 0.05)');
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

function createContactShadowTexture(THREE, opacity = 0.58) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 14, 64, 64, 60);
  grad.addColorStop(0, `rgba(0,0,0,${opacity})`);
  grad.addColorStop(0.55, `rgba(0,0,0,${opacity * 0.45})`);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

/**
 * Build a complete cinema-grade Three.js Night Desk scene.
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
  renderer.toneMappingExposure = 1.06;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#050609');
  scene.fog = new THREE.FogExp2('#050609', 0.042);

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.05, 100);
  camera.position.set(-0.16, 2.88, 5.48);
  camera.lookAt(-0.08, 1.02, -0.15);

  // Deep cinema warm-night lighting (high contrast warm amber pool vs obsidian night)
  const amb = new THREE.AmbientLight('#495369', 0.24);
  scene.add(amb);
  const hemi = new THREE.HemisphereLight('#7889ab', '#1e1209', 0.22);
  scene.add(hemi);

  const lampSpot = new THREE.SpotLight('#ffbe66', 4.6, 16, Math.PI * 0.42, 0.68, 1.12);
  lampSpot.position.set(-2.15, 2.48, -0.45);
  lampSpot.target.position.set(0.35, 0.0, 0.22);
  lampSpot.castShadow = true;
  lampSpot.shadow.mapSize.set(2048, 2048);
  lampSpot.shadow.bias = -0.0008;
  lampSpot.shadow.normalBias = 0.025;
  scene.add(lampSpot, lampSpot.target);

  // Subtle warm bounce under the lamp cone
  const lampFill = new THREE.PointLight('#ffaa4c', 0.72, 7.5, 1.8);
  lampFill.position.set(-1.65, 1.85, -0.20);
  const brassCatch = new THREE.PointLight('#ffd294', 0.85, 5.5, 1.5);
  brassCatch.position.set(-1.65, 3.15, 1.15);
  scene.add(lampFill, brassCatch);

  const moonLight = new THREE.DirectionalLight('#8eb6f5', 0.24);
  moonLight.position.set(-6, 8, -14);
  scene.add(moonLight);

  const heroSpot = new THREE.SpotLight('#ffc86b', 0, 12, Math.PI * 0.28, 0.82, 1.15);
  heroSpot.position.set(0.0, 4.2, 0.35);
  heroSpot.target.position.set(0.0, 0.0, 0.05);
  scene.add(heroSpot, heroSpot.target);

  const flightLight = new THREE.PointLight('#ffebc2', 0, 14, 1.2);
  scene.add(flightLight);

  // Warm oak desk with wood bump texture
  const deskTex = createProceduralWoodTexture(THREE);
  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(11.4, 0.22, 6.2),
    new THREE.MeshStandardMaterial({
      map: deskTex,
      bumpMap: deskTex,
      bumpScale: 0.014,
      roughness: 0.66,
      metalness: 0.06
    })
  );
  desk.position.set(0, -0.11, 0.35);
  desk.receiveShadow = true;
  scene.add(desk);

  // Deep obsidian-charcoal back wall with framed open window cutout
  const wallMat = new THREE.MeshStandardMaterial({ color: '#0c0e14', roughness: 0.94 });
  const wallRight = new THREE.Mesh(new THREE.BoxGeometry(8.6, 7.4, 0.22), wallMat);
  wallRight.position.set(3.5, 3.2, -2.5);
  const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(3.8, 7.4, 0.22), wallMat);
  wallLeft.position.set(-5.3, 3.2, -2.5);
  const wallBottom = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.8, 0.22), wallMat);
  wallBottom.position.set(-2.1, 0.5, -2.5);
  const wallTop = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.4, 0.22), wallMat);
  wallTop.position.set(-2.1, 5.3, -2.5);
  scene.add(wallRight, wallLeft, wallBottom, wallTop);

  const frameMat = new THREE.MeshStandardMaterial({ color: '#1b1715', roughness: 0.80 });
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
  hgrad.addColorStop(0, 'rgba(225, 238, 255, 0.42)');
  hgrad.addColorStop(0.45, 'rgba(155, 192, 255, 0.12)');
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

  // ---- Two-Segment Articulated Brass Architect Lamp (restored from EP.03!) ----
  const brassMat = new THREE.MeshStandardMaterial({ color: '#9c7238', roughness: 0.26, metalness: 0.84 });
  const brassDarkMat = new THREE.MeshStandardMaterial({ color: '#6b4c24', roughness: 0.34, metalness: 0.78 });
  const lampGroup = new THREE.Group();

  // Heavy stepped circular base
  const baseLower = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.53, 0.075, 36), brassMat);
  baseLower.position.y = 0.038; baseLower.castShadow = true; baseLower.receiveShadow = true;
  const baseUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 0.045, 32), brassDarkMat);
  baseUpper.position.y = 0.095; baseUpper.castShadow = true;
  const baseSocket = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.10, 18), brassMat);
  baseSocket.position.y = 0.14;

  // Helper to place a cylindrical rod cleanly between 3D points A and B
  function makeArmRod(pA, pB, r) {
    const dir = new THREE.Vector3().subVectors(pB, pA);
    const len = dir.length();
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.06, len, 16), brassMat);
    rod.position.copy(pA).addScaledVector(dir, 0.5);
    rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    rod.castShadow = true;
    return rod;
  }

  const pBase = new THREE.Vector3(0, 0.16, 0);
  const pElbow = new THREE.Vector3(-0.62, 1.38, -0.10);
  const pHead = new THREE.Vector3(0.18, 2.38, 0.06);

  const armLower = makeArmRod(pBase, pElbow, 0.034);
  const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.078, 20, 20), brassMat);
  elbowJoint.position.copy(pElbow);
  const armUpper = makeArmRod(pElbow, pHead, 0.030);
  const headJoint = new THREE.Mesh(new THREE.SphereGeometry(0.068, 20, 20), brassDarkMat);
  headJoint.position.copy(pHead);

  // Conical brass shade + inner cream reflector + glowing frosted bulb
  const head = new THREE.Group();
  head.position.set(0.32, 2.26, 0.12);
  head.rotation.set(-0.28, 0.08, 0.62);
  const coneOut = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.78, 40, 1, true), brassMat);
  coneOut.castShadow = true;
  const coneIn = new THREE.Mesh(
    new THREE.ConeGeometry(0.54, 0.76, 40, 1, true),
    new THREE.MeshBasicMaterial({ color: '#fff0be', side: THREE.BackSide })
  );
  const shadeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.10, 0.14, 20), brassDarkMat);
  shadeCap.position.y = 0.40;
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 20, 20),
    new THREE.MeshBasicMaterial({ color: '#fff9e6' })
  );
  bulb.position.y = -0.02;
  head.add(coneOut, coneIn, shadeCap, bulb);

  lampGroup.add(baseLower, baseUpper, baseSocket, armLower, elbowJoint, armUpper, headJoint, head);
  lampGroup.position.set(-2.45, 0, -0.58);
  scene.add(lampGroup);

  // ---- Lathed Ceramic Coffee Mug with Cream Rim & Espresso ----
  const contactTex = createContactShadowTexture(THREE, 0.62);
  const mugGroup = new THREE.Group();
  const mugProfile = [
    new THREE.Vector2(0.00, 0.00),
    new THREE.Vector2(0.19, 0.00),
    new THREE.Vector2(0.21, 0.04),
    new THREE.Vector2(0.235, 0.42),
    new THREE.Vector2(0.235, 0.445),
    new THREE.Vector2(0.212, 0.445),
    new THREE.Vector2(0.205, 0.39)
  ];
  const mugMat = new THREE.MeshStandardMaterial({ color: '#27323d', roughness: 0.36, metalness: 0.08 });
  const mugBody = new THREE.Mesh(new THREE.LatheGeometry(mugProfile, 36), mugMat);
  mugBody.castShadow = true; mugBody.receiveShadow = true;

  const mugRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.224, 0.016, 12, 36),
    new THREE.MeshStandardMaterial({ color: '#dad4c8', roughness: 0.32 })
  );
  mugRim.rotation.x = Math.PI / 2; mugRim.position.y = 0.445;

  const coffee = new THREE.Mesh(
    new THREE.CircleGeometry(0.212, 28),
    new THREE.MeshStandardMaterial({ color: '#3b2413', roughness: 0.16, metalness: 0.12 })
  );
  coffee.rotation.x = -Math.PI / 2; coffee.position.y = 0.412;

  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.026, 14, 24, Math.PI), mugMat);
  handle.rotation.z = -Math.PI / 2; handle.position.set(0.232, 0.235, 0);
  handle.castShadow = true;

  const mugShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.68),
    new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false })
  );
  mugShadow.rotation.x = -Math.PI / 2; mugShadow.position.y = 0.003;

  mugGroup.add(mugShadow, mugBody, mugRim, coffee, handle);
  mugGroup.position.set(-1.38, 0, 0.48);
  scene.add(mugGroup);

  // ---- Hardcover Stacked Books with Recessed Cream Pages & Red Ribbon ----
  const booksGroup = new THREE.Group();
  const bookSpecs = [
    { col: '#3b2618', w: 1.24, d: 0.90, h: 0.16, rot: -0.05 },
    { col: '#1e2c38', w: 1.18, d: 0.86, h: 0.16, rot: 0.01 },
    { col: '#5c3c26', w: 1.14, d: 0.82, h: 0.16, rot: 0.06 }
  ];
  const pageMat = new THREE.MeshStandardMaterial({ color: '#ded4c2', roughness: 0.85 });
  bookSpecs.forEach((sp, i) => {
    const bg = new THREE.Group();
    const coverMat = new THREE.MeshStandardMaterial({ color: sp.col, roughness: 0.72, metalness: 0.04 });
    // Top & bottom hard covers + spine
    const botCov = new THREE.Mesh(new THREE.BoxGeometry(sp.w, 0.026, sp.d), coverMat);
    botCov.position.y = 0.013; botCov.castShadow = true; botCov.receiveShadow = true;
    const topCov = new THREE.Mesh(new THREE.BoxGeometry(sp.w, 0.026, sp.d), coverMat);
    topCov.position.y = sp.h - 0.013; topCov.castShadow = true; topCov.receiveShadow = true;
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.036, sp.h, sp.d), coverMat);
    spine.position.set(-sp.w / 2 + 0.018, sp.h / 2, 0); spine.castShadow = true;
    // Recessed cream pages block
    const pages = new THREE.Mesh(new THREE.BoxGeometry(sp.w - 0.05, sp.h - 0.048, sp.d - 0.04), pageMat);
    pages.position.set(0.01, sp.h / 2, 0); pages.castShadow = true; pages.receiveShadow = true;

    bg.add(botCov, topCov, spine, pages);
    bg.position.set(i * 0.02, i * 0.162, -i * 0.02);
    bg.rotation.y = sp.rot;
    booksGroup.add(bg);
  });
  const ribbon = new THREE.Mesh(
    new THREE.BoxGeometry(0.075, 0.34, 0.018),
    new THREE.MeshStandardMaterial({ color: '#b8251e', roughness: 0.55 })
  );
  ribbon.position.set(0.22, 0.18, 0.44);
  ribbon.castShadow = true;
  booksGroup.add(ribbon);
  booksGroup.position.set(1.68, 0, 0.16);
  scene.add(booksGroup);

  // ---- Terracotta Succulent Plant with Lip & Soil ----
  const plantGroup = new THREE.Group();
  const potMat = new THREE.MeshStandardMaterial({ color: '#8f5432', roughness: 0.82 });
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.27, 0.60, 28), potMat);
  pot.position.y = 0.30; pot.castShadow = true; pot.receiveShadow = true;
  const potLip = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.38, 0.09, 28), potMat);
  potLip.position.y = 0.56; potLip.castShadow = true;
  const soil = new THREE.Mesh(new THREE.CircleGeometry(0.34, 24), new THREE.MeshStandardMaterial({ color: '#241911', roughness: 0.95 }));
  soil.rotation.x = -Math.PI / 2; soil.position.y = 0.59;
  plantGroup.add(pot, potLip, soil);

  const leafMat = new THREE.MeshStandardMaterial({ color: '#1f4d27', roughness: 0.52 });
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 16), leafMat);
    leaf.scale.set(0.76, 2.15, 0.48);
    leaf.position.set(Math.cos(ang) * 0.19, 0.74, Math.sin(ang) * 0.19);
    leaf.rotation.set(Math.sin(ang) * 0.52, -ang, -Math.cos(ang) * 0.52);
    leaf.castShadow = true;
    plantGroup.add(leaf);
  }
  plantGroup.position.set(2.48, 0, -0.78);
  scene.add(plantGroup);

  // ---- Complete Hex Yellow Pencil (eraser + silver ferrule + wood cone + graphite tip!) ----
  const penGroup = new THREE.Group();
  const penBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 1.38, 6),
    new THREE.MeshStandardMaterial({ color: '#cfa33a', roughness: 0.48 })
  );
  penBody.rotation.z = Math.PI / 2; penBody.castShadow = true;
  const ferrule = new THREE.Mesh(
    new THREE.CylinderGeometry(0.037, 0.037, 0.11, 16),
    new THREE.MeshStandardMaterial({ color: '#c4c8cf', roughness: 0.25, metalness: 0.85 })
  );
  ferrule.rotation.z = Math.PI / 2; ferrule.position.x = -0.74;
  const eraser = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.13, 16),
    new THREE.MeshStandardMaterial({ color: '#d47c86', roughness: 0.75 })
  );
  eraser.rotation.z = Math.PI / 2; eraser.position.x = -0.85;
  const woodCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.036, 0.16, 12),
    new THREE.MeshStandardMaterial({ color: '#dec297', roughness: 0.72 })
  );
  woodCone.rotation.z = -Math.PI / 2; woodCone.position.x = 0.77;
  const leadTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.013, 0.058, 10),
    new THREE.MeshStandardMaterial({ color: '#242220', roughness: 0.4 })
  );
  leadTip.rotation.z = -Math.PI / 2; leadTip.position.x = 0.875;

  penGroup.add(penBody, ferrule, eraser, woodCone, leadTip);
  penGroup.position.set(1.82, 0.038, 1.56);
  penGroup.rotation.y = 0.34;
  scene.add(penGroup);

  // ---- Floating Warm Bokeh Dust Motes (deterministic) ----
  const dustRng = mulberry32(seed);
  const dustCount = 115;
  const dustGeo = new THREE.BufferGeometry();
  const dPos = new Float32Array(dustCount * 3);
  const dustBasePos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const x = (dustRng() - 0.5) * 6.4;
    const y = 0.22 + dustRng() * 2.9;
    const z = -1.6 + dustRng() * 3.8;
    dPos[i * 3] = dustBasePos[i * 3] = x;
    dPos[i * 3 + 1] = dustBasePos[i * 3 + 1] = y;
    dPos[i * 3 + 2] = dustBasePos[i * 3 + 2] = z;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  const dustMat = new THREE.PointsMaterial({
    map: createSoftDotTexture(THREE),
    color: '#ffe6ae',
    size: 0.072,
    transparent: true,
    opacity: 0.72,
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

  /**
   * Draw synchronized 2D atmospheric effects (volumetric lamp cone + 3 curling coffee steam wisps)
   * directly projected from the 3D lamp head & coffee mug positions.
   */
  function drawDeskAtmosphere2D(ctx, t, { coneAlpha = 0.16, steamAlpha = 0.42 } = {}) {
    if (coneAlpha > 0.005) {
      const lampWorld = new THREE.Vector3(-2.13, 2.26, -0.46);
      const targetWorld = new THREE.Vector3(0.45, 0.0, 0.25);
      const pL = projectTo2D(lampWorld);
      const pT = projectTo2D(targetWorld);
      if (pL.z < 1) {
        ctx.save();
        const dx = pT.x - pL.x, dy = pT.y - pL.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        const grad = ctx.createLinearGradient(pL.x, pL.y, pT.x, pT.y);
        grad.addColorStop(0, `rgba(255, 214, 136, ${coneAlpha})`);
        grad.addColorStop(0.55, `rgba(255, 194, 102, ${coneAlpha * 0.42})`);
        grad.addColorStop(1, 'rgba(255, 180, 90, 0)');
        ctx.fillStyle = grad;
        ctx.filter = 'blur(18px)';
        for (const [wTop, wBot, mul] of [[20, 210, 0.55], [34, 310, 0.32], [46, 400, 0.18]]) {
          ctx.globalAlpha = mul;
          ctx.beginPath();
          ctx.moveTo(pL.x + nx * wTop, pL.y + ny * wTop);
          ctx.lineTo(pL.x - nx * wTop, pL.y - ny * wTop);
          ctx.lineTo(pT.x - nx * wBot, pT.y - ny * wBot);
          ctx.lineTo(pT.x + nx * wBot, pT.y + ny * wBot);
          ctx.closePath();
          ctx.fill();
        }
        ctx.filter = 'none';
        ctx.restore();
      }
    }

    if (steamAlpha > 0.005) {
      const rimWorld = new THREE.Vector3(mugGroup.position.x, mugGroup.position.y + 0.44, mugGroup.position.z);
      const pM = projectTo2D(rimWorld);
      if (pM.z < 1 && pM.x > -80 && pM.x < width + 80 && pM.y > -80 && pM.y < height + 80) {
        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
          const ox = (i - 1) * 9;
          const phase = t * 1.65 + i * 2.1;
          const h = 76 + i * 10;
          const g = ctx.createLinearGradient(pM.x + ox, pM.y, pM.x + ox, pM.y - h);
          g.addColorStop(0, `rgba(245, 236, 220, ${steamAlpha * 0.85})`);
          g.addColorStop(0.55, `rgba(245, 236, 220, ${steamAlpha * 0.40})`);
          g.addColorStop(1, 'rgba(245, 236, 220, 0)');
          ctx.strokeStyle = g;
          ctx.lineWidth = 2.2 - i * 0.25;
          ctx.beginPath();
          ctx.moveTo(pM.x + ox, pM.y - 2);
          ctx.bezierCurveTo(
            pM.x + ox + Math.sin(phase) * 9, pM.y - h * 0.33,
            pM.x + ox - Math.sin(phase + 1.2) * 10, pM.y - h * 0.68,
            pM.x + ox + Math.cos(phase * 0.8) * 7, pM.y - h
          );
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }

  function dispose() {
    const texKeys = ['map', 'bumpMap', 'roughnessMap', 'metalnessMap', 'alphaMap', 'emissiveMap', 'normalMap'];
    const disposedGeo = new Set();
    const disposedMat = new Set();
    const disposedTex = new Set();
    scene.traverse((obj) => {
      if (obj.geometry && !disposedGeo.has(obj.geometry)) {
        disposedGeo.add(obj.geometry);
        obj.geometry.dispose();
      }
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (!m || disposedMat.has(m)) continue;
          disposedMat.add(m);
          for (const k of texKeys) {
            if (m[k] && typeof m[k].dispose === 'function' && !disposedTex.has(m[k])) {
              disposedTex.add(m[k]);
              m[k].dispose();
            }
          }
          if (typeof m.dispose === 'function') m.dispose();
        }
      }
    });
    if (renderer && typeof renderer.dispose === 'function') renderer.dispose();
  }

  return {
    renderer, scene, camera,
    amb, hemi, lampSpot, lampFill, moonLight, heroSpot, flightLight,
    dustPoints, dustMat, dustBasePos,
    mugGroup, booksGroup, plantGroup, penGroup, lampGroup, desk, moon,
    projectTo2D, drawDeskAtmosphere2D, dispose
  };
}
