/**
 * video-style-kit v3.1 — styles/night-desk-3d/desk-scene.js
 * Procedural Three.js warm-night study desk: brass banker lamp, oak wood desk,
 * red-ribbon stacked books, terracotta succulent, steaming coffee mug, yellow pencil,
 * open starry moonlit window, and floating warm dust motes.
 */

export function createProceduralWoodTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const rng = mulberry32(7719);
  g.fillStyle = '#36261a';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 160; i++) {
    const y = rng() * 512;
    const h = 1 + rng() * 5;
    g.fillStyle = rng() > 0.5 ? `rgba(82, 56, 36, ${0.06 + rng()*0.12})` : `rgba(22, 14, 9, ${0.08 + rng()*0.14})`;
    g.fillRect(0, y, 512, h);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

export function createProceduralPaperTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  const rng = mulberry32(9913);
  g.fillStyle = '#f4ede0';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const x = rng() * 256, y = rng() * 256;
    g.fillStyle = rng() > 0.5 ? 'rgba(215, 200, 175, 0.25)' : 'rgba(255, 252, 245, 0.35)';
    g.fillRect(x, y, 1 + rng()*3, 1);
  }
  return new THREE.CanvasTexture(c);
}


/**
 * Build a complete Three.js Night Desk scene.
 * @param {object} THREE - Three.js namespace (r128+)
 * @param {HTMLCanvasElement} canvas - Target WebGL canvas
 * @param {object} opts - { width = 1280, height = 720, seed = 42 }
 */
export function createNightDeskScene(THREE, canvas, { width = 1280, height = 720 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true });
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0c0e14');
  scene.fog = new THREE.FogExp2('#0c0e14', 0.048);

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
  camera.position.set(-0.16, 2.88, 5.48);
  camera.lookAt(-0.08, 1.02, -0.15);

  const amb = new THREE.AmbientLight('#8899bb', 0.62);
  scene.add(amb);
  const hemi = new THREE.HemisphereLight('#d6e0f5', '#2a1d13', 0.55);
  scene.add(hemi);

  const lampSpot = new THREE.SpotLight('#ffcf87', 3.35, 16, Math.PI * 0.44, 0.72, 1.05);
  lampSpot.position.set(-2.22, 2.38, -0.58);
  lampSpot.target.position.set(0.15, 0.0, 0.18);
  lampSpot.castShadow = true;
  lampSpot.shadow.mapSize.set(1024, 1024);
  lampSpot.shadow.bias = -0.0005;
  scene.add(lampSpot, lampSpot.target);

  const flightLight = new THREE.PointLight('#ffebc2', 0, 14, 1.2);
  scene.add(flightLight);

  // Warm oak desk
  const deskTex = createProceduralWoodTexture(THREE);
  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 0.22, 5.8),
    new THREE.MeshStandardMaterial({ map: deskTex, roughness: 0.72, metalness: 0.04 })
  );
  desk.position.set(0, -0.11, 0.35);
  desk.receiveShadow = true;
  scene.add(desk);

  // Back wall with open window cutout & starry sky
  const wallMat = new THREE.MeshStandardMaterial({ color: '#1b2029', roughness: 0.92 });
  const wallRight = new THREE.Mesh(new THREE.BoxGeometry(8.0, 7.0, 0.22), wallMat);
  wallRight.position.set(2.8, 3.0, -2.5);
  const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(3.2, 7.0, 0.22), wallMat);
  wallLeft.position.set(-4.8, 3.0, -2.5);
  const wallBottom = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.0, 0.22), wallMat);
  wallBottom.position.set(-2.2, 0.4, -2.5);
  const wallTop = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.8, 0.22), wallMat);
  wallTop.position.set(-2.2, 4.9, -2.5);
  scene.add(wallRight, wallLeft, wallBottom, wallTop);

  // Starry night sky + full moon outside window
  const skyPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(55, 36),
    new THREE.MeshBasicMaterial({ color: '#0c152b' })
  );
  skyPlane.position.set(-3, 5, -26);
  scene.add(skyPlane);

  const moon = new THREE.Mesh(
    new THREE.CircleGeometry(1.45, 32),
    new THREE.MeshBasicMaterial({ color: '#eef4ff' })
  );
  moon.position.set(-7.6, 7.2, -24.0);
  scene.add(moon);

  // Brass banker desk lamp (tilted toward camera + right)
  const brassMat = new THREE.MeshStandardMaterial({ color: '#8f6b3a', roughness: 0.32, metalness: 0.78 });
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
    new THREE.MeshBasicMaterial({ color: '#ffe08a', side: THREE.BackSide })
  );
  head.add(coneOut, coneIn);
  lampGroup.add(base, stem, head);
  lampGroup.position.set(-2.35, 0, -0.62);
  scene.add(lampGroup);

  // Coffee mug
  const mugGroup = new THREE.Group();
  const mugMat = new THREE.MeshStandardMaterial({ color: '#394652', roughness: 0.52 });
  const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.21, 0.44, 24), mugMat);
  mugBody.position.y = 0.22; mugBody.castShadow = true;
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.21, 20), new THREE.MeshStandardMaterial({ color: '#472814', roughness: 0.25 }));
  coffee.rotation.x = -Math.PI / 2; coffee.position.y = 0.41;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.028, 12, 20, Math.PI), mugMat);
  handle.rotation.z = -Math.PI / 2; handle.position.set(0.24, 0.23, 0);
  mugGroup.add(mugBody, coffee, handle);
  mugGroup.position.set(-1.32, 0, 0.48);
  scene.add(mugGroup);

  // Stacked books with red ribbon
  const booksGroup = new THREE.Group();
  const bColors = ['#695948', '#384c5c', '#a98e6e'];
  bColors.forEach((col, i) => {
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
  booksGroup.position.set(1.62, 0, 0.18);
  scene.add(booksGroup);

  // Round terracotta succulent plant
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
  plantGroup.position.set(2.45, 0, -0.78);
  scene.add(plantGroup);

  // Hex yellow pencil
  const penGroup = new THREE.Group();
  const penBody = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.55, 6), new THREE.MeshStandardMaterial({ color: '#d8b44c', roughness: 0.5 }));
  penBody.rotation.z = Math.PI / 2; penBody.castShadow = true;
  const penTip = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.16, 6), new THREE.MeshStandardMaterial({ color: '#38322c' }));
  penTip.rotation.z = -Math.PI / 2; penTip.position.x = 0.85;
  penGroup.add(penBody, penTip);
  penGroup.position.set(1.85, 0.04, 1.65); penGroup.rotation.y = 0.36;
  scene.add(penGroup);

  // Floating warm dust particles
  const dustGeo = new THREE.BufferGeometry();
  const dPos = new Float32Array(120 * 3);
  for (let i = 0; i < 120; i++) {
    dPos[i*3] = (Math.random() - 0.5) * 6.5;
    dPos[i*3+1] = 0.25 + Math.random() * 2.8;
    dPos[i*3+2] = -1.6 + Math.random() * 3.8;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  const dustPoints = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: '#ffe5a8', size: 0.035, transparent: true, opacity: 0.65 }));
  scene.add(dustPoints);

  return { renderer, scene, camera, lampSpot, flightLight, dustPoints, mugGroup, desk, moon };
}
