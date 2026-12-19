/**
 * video-style-kit v3.1 — styles/night-desk-3d/origami-paper.js
 * Articulated 3D 7-crease dart origami airplane (8 clean non-overlapping triangles,
 * zero z-fighting, progressive glowing golden creases) + 12x14 aerodynamic flex paper sheet.
 */
// Shared math & easing helpers (compatible with core/math.js)
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const prog = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a), 0, 1);
export const easeOutCubic = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
export const easeInOutCubic = t => { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const easeOutQuint = t => 1 - Math.pow(1 - clamp(t, 0, 1), 5);
export const easeOutBack = t => { const c1 = 1.70158, c3 = c1 + 1; const x = clamp(t, 0, 1); return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
export const easeInOutSine = t => -(Math.cos(Math.PI * clamp(t, 0, 1)) - 1) / 2;


function rotAroundAxis(p, a, b, theta) {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
  const len = Math.hypot(ux, uy, uz) || 1;
  const x = ux / len, y = uy / len, z = uz / len;
  const px = p[0] - a[0], py = p[1] - a[1], pz = p[2] - a[2];
  const c = Math.cos(theta), s = Math.sin(theta), d = x * px + y * py + z * pz;
  return [
    a[0] + px * c + (y * pz - z * py) * s + x * d * (1 - c),
    a[1] + py * c + (z * px - x * pz) * s + y * d * (1 - c),
    a[2] + pz * c + (x * py - y * px) * s + z * d * (1 - c)
  ];
}

export function createOrigamiRig(THREE, paperTexture) {
  const paperMat = new THREE.MeshStandardMaterial({
    map: paperTexture || null,
    color: '#fbf5e8',
    emissive: '#4d4131',
    emissiveIntensity: 0.52,
    roughness: 0.68,
    metalness: 0.02,
    side: THREE.DoubleSide
  });
  const creaseGlowMat = new THREE.LineBasicMaterial({ color: '#c48328', transparent: true, opacity: 0.0 });

  const origamiGroup = new THREE.Group();
  const origamiGeo = new THREE.BufferGeometry();
  origamiGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(24 * 3), 3));
  const origamiMesh = new THREE.Mesh(origamiGeo, paperMat);
  origamiMesh.castShadow = true; origamiMesh.receiveShadow = true;

  const creaseGeo = new THREE.BufferGeometry();
  creaseGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(14 * 3), 3));
  const creaseLines = new THREE.LineSegments(creaseGeo, creaseGlowMat);
  origamiGroup.add(origamiMesh, creaseLines);

  const flexGeo = new THREE.PlaneGeometry(1.60, 2.00, 12, 14);
  flexGeo.rotateX(-Math.PI / 2);
  const flexBasePos = new Float32Array(flexGeo.attributes.position.array);
  const flexPaperMesh = new THREE.Mesh(flexGeo, paperMat);
  flexPaperMesh.castShadow = true; flexPaperMesh.receiveShadow = true;

  function updateFlexPaper(x, y, z, rx, ry, rz, bendU, bendV, twist, ripple) {
    const pos = flexPaperMesh.geometry.attributes.position;
    const arr = pos.array;
    for (let i = 0; i < pos.count; i++) {
      const bx = flexBasePos[i * 3], bz = flexBasePos[i * 3 + 2];
      const u = bx / 0.80, v = bz / 1.00;
      const dy = bendU * (u * u - 0.35) + bendV * (v * v - 0.35) + twist * u * v + ripple * Math.sin(u * 2.5 + v * 2.0);
      arr[i * 3] = bx; arr[i * 3 + 1] = dy; arr[i * 3 + 2] = bz;
    }
    pos.needsUpdate = true;
    flexPaperMesh.geometry.computeVertexNormals();
    flexPaperMesh.position.set(x, y, z);
    flexPaperMesh.rotation.set(rx, ry, rz);
  }

  function setOrigamiFold(foldAmt, creaseGlow = 0.8, allCreasesEtched = true) {
    const s1 = easeInOutCubic(prog(foldAmt, 0.00, 0.34));
    const s2 = easeInOutCubic(prog(foldAmt, 0.30, 0.64));
    const s3 = easeInOutCubic(prog(foldAmt, 0.58, 0.82));
    const s4 = easeInOutCubic(prog(foldAmt, 0.74, 1.00));

    const Wp = 0.80, Hp = 1.00;
    const nose = [0, 0, -Hp], tail = [0, 0, Hp];
    const rOuter45 = [Wp, 0, -Hp + Wp], lOuter45 = [-Wp, 0, -Hp + Wp];
    const rCorner = [Wp, 0, -Hp], lCorner = [-Wp, 0, -Hp];
    const rBack = [Wp, 0, Hp], lBack = [-Wp, 0, Hp];
    const tan225 = Math.tan(Math.PI / 8);
    const rInner225 = [2 * Hp * tan225, 0, Hp], lInner225 = [-2 * Hp * tan225, 0, Hp];
    const rWing = [0.24, 0, Hp], lWing = [-0.24, 0, Hp];

    const a1 = s1 * Math.PI * 0.96, a2 = s2 * Math.PI * 0.94, a3 = s3 * Math.PI * 0.44, a4 = s4 * Math.PI * 0.44;
    let rC = rotAroundAxis(rCorner, nose, rOuter45, -a1);
    let lC = rotAroundAxis(lCorner, nose, lOuter45, a1);
    let rO45 = rOuter45, lO45 = lOuter45, rB = rBack, lB = lBack, rW = rWing, lW = lWing, rI2 = rInner225, lI2 = lInner225;

    rC = rotAroundAxis(rC, nose, rI2, -a2); rO45 = rotAroundAxis(rO45, nose, rI2, -a2);
    lC = rotAroundAxis(lC, nose, lI2, a2);  lO45 = rotAroundAxis(lO45, nose, lI2, a2);

    const rotR3 = p => rotAroundAxis(p, nose, tail, -a3);
    const rotL3 = p => rotAroundAxis(p, nose, tail, a3);
    rC = rotR3(rC); rO45 = rotR3(rO45); rI2 = rotR3(rI2); rB = rotR3(rB); rW = rotR3(rW);
    lC = rotL3(lC); lO45 = rotL3(lO45); lI2 = rotL3(lI2); lB = rotL3(lB); lW = rotL3(lW);

    const rotR4 = p => rotAroundAxis(p, nose, rW, a4);
    const rotL4 = p => rotAroundAxis(p, nose, lW, -a4);
    rC = rotR4(rC); rO45 = rotR4(rO45); rI2 = rotR4(rI2); rB = rotR4(rB);
    lC = rotL4(lC); lO45 = rotL4(lO45); lI2 = rotL4(lI2); lB = rotL4(lB);

    const tris = [
      nose, rC, rO45,   nose, rO45, rI2,   nose, rI2, rB,   nose, rW, tail,
      nose, lO45, lC,   nose, lI2, lO45,   nose, lB, lI2,   nose, tail, lW
    ];
    const pArr = origamiGeo.attributes.position.array;
    for (let i = 0; i < tris.length; i++) {
      pArr[i*3] = tris[i][0]; pArr[i*3+1] = tris[i][1]; pArr[i*3+2] = tris[i][2];
    }
    origamiGeo.attributes.position.needsUpdate = true;
    origamiGeo.computeVertexNormals();

    const liftY = p => [p[0], p[1] + 0.008, p[2]];
    const cSegs = [
      liftY(nose), liftY(tail),
      liftY(nose), liftY(rO45), liftY(nose), liftY(lO45),
      liftY(nose), liftY(rI2),  liftY(nose), liftY(lI2),
      liftY(nose), liftY(rW),   liftY(nose), liftY(lW)
    ];
    const cArr = creaseGeo.attributes.position.array;
    const visCount = allCreasesEtched ? 14 : (s4 > 0.05 ? 14 : s2 > 0.05 ? 10 : s1 > 0.05 ? 6 : 2);
    for (let i = 0; i < 14; i++) {
      const pt = i < visCount ? cSegs[i] : liftY(nose);
      cArr[i*3] = pt[0]; cArr[i*3+1] = pt[1]; cArr[i*3+2] = pt[2];
    }
    creaseGeo.attributes.position.needsUpdate = true;
    creaseGlowMat.opacity = clamp(creaseGlow, 0, 1);
  }

  return { origamiGroup, flexPaperMesh, paperMat, creaseGlowMat, updateFlexPaper, setOrigamiFold };
}
