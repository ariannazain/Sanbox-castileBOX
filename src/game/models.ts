import * as THREE from 'three';
import {
  CELL_SIZE,
  DIR_E,
  DIR_N,
  DIR_S,
  DIR_W,
  type BuildableKind,
  type CollectibleKind,
  type CrabKind,
} from './types';
import type { ProceduralTextureSet } from './textures';

export interface SharedMaterials {
  sandCastle: THREE.MeshStandardMaterial;
  sandDark: THREE.MeshStandardMaterial;
  sandWet: THREE.MeshStandardMaterial;
  wood: THREE.MeshStandardMaterial;
  driftwood: THREE.MeshStandardMaterial;
  rock: THREE.MeshStandardMaterial;
  foliage: THREE.MeshStandardMaterial;
  foliageAlt: THREE.MeshStandardMaterial;
  palmFrondMat: THREE.MeshStandardMaterial;
  grassTuftMat: THREE.MeshStandardMaterial;
  shrubLeafMat: THREE.MeshStandardMaterial;
  grass: THREE.MeshStandardMaterial;
  seaweed: THREE.MeshStandardMaterial;
  snowCap: THREE.MeshStandardMaterial;
  coralRed: THREE.MeshStandardMaterial;
  coralPink: THREE.MeshStandardMaterial;
  shellPink: THREE.MeshStandardMaterial;
  pearl: THREE.MeshPhysicalMaterial;
  gold: THREE.MeshPhysicalMaterial;
  starOrange: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  glassBottle: THREE.MeshPhysicalMaterial;
  waterPool: THREE.MeshPhysicalMaterial;
  lanternEmissive: THREE.MeshStandardMaterial;
  flagCoral: THREE.MeshStandardMaterial;
  flagTeal: THREE.MeshStandardMaterial;
  crabScoutShell: THREE.MeshStandardMaterial;
  crabClawShell: THREE.MeshStandardMaterial;
  crabKingShell: THREE.MeshStandardMaterial;
  crabBelly: THREE.MeshStandardMaterial;
  crabEyeWhite: THREE.MeshStandardMaterial;
  crabPupil: THREE.MeshStandardMaterial;
  sailWhite: THREE.MeshStandardMaterial;
  collectibleRing: THREE.MeshBasicMaterial;
  hiddenProxy: THREE.MeshBasicMaterial;
  gullWhite: THREE.MeshStandardMaterial;
  gullWingTip: THREE.MeshStandardMaterial;
  gullBeak: THREE.MeshStandardMaterial;
  cloudMat: THREE.MeshStandardMaterial;
  wetRingAlpha: THREE.Texture;
  dispose: () => void;
}

export function createSharedMaterials(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): SharedMaterials {
  const sandCastle = new THREE.MeshStandardMaterial({
    map: textures.castleColor,
    normalMap: textures.castleNormal,
    normalScale: new THREE.Vector2(1.45, 1.45),
    roughnessMap: textures.castleRoughness,
    color: 0xf0e8d8,
    roughness: 0.96,
    metalness: 0.01,
  });
  const sandDark = new THREE.MeshStandardMaterial({
    map: textures.castleColor,
    normalMap: textures.castleNormal,
    normalScale: new THREE.Vector2(1.5, 1.5),
    roughnessMap: textures.castleRoughness,
    color: 0xc4b8a4,
    roughness: 0.96,
    metalness: 0.01,
  });
  const sandWet = new THREE.MeshStandardMaterial({
    map: textures.sandColor,
    normalMap: textures.sandNormal,
    normalScale: new THREE.Vector2(1.3, 1.3),
    roughnessMap: textures.sandRoughness,
    color: 0x8d8476,
    roughness: 0.84,
    metalness: 0.01,
  });
  const wood = new THREE.MeshStandardMaterial({
    map: textures.woodColor,
    color: 0x9a7048,
    roughness: 0.82,
    metalness: 0.04,
  });
  const driftwood = new THREE.MeshStandardMaterial({
    map: textures.woodColor,
    color: 0xa8947d,
    roughness: 0.88,
    metalness: 0.02,
  });
  const rock = new THREE.MeshStandardMaterial({
    map: textures.rockColor,
    color: 0x8f897f,
    roughness: 0.86,
    metalness: 0.04,
  });
  const foliage = new THREE.MeshStandardMaterial({
    color: 0x3b8f48,
    roughness: 0.62,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const foliageAlt = new THREE.MeshStandardMaterial({
    color: 0x69b84a,
    roughness: 0.66,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const palmFrondMat = new THREE.MeshStandardMaterial({
    map: textures.palmFrondMap,
    alphaTest: 0.42,
    color: 0xffffff,
    roughness: 0.62,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const grassTuftMat = new THREE.MeshStandardMaterial({
    map: textures.grassTuftMap,
    alphaTest: 0.35,
    color: 0xffffff,
    roughness: 0.72,
    metalness: 0.01,
    side: THREE.DoubleSide,
  });
  const shrubLeafMat = new THREE.MeshStandardMaterial({
    map: textures.shrubLeafMap,
    alphaTest: 0.38,
    color: 0xffffff,
    roughness: 0.74,
    metalness: 0.01,
    side: THREE.DoubleSide,
  });
  const grass = new THREE.MeshStandardMaterial({
    color: 0x5ba34f,
    roughness: 0.68,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const seaweed = new THREE.MeshStandardMaterial({
    color: 0x2f7d61,
    roughness: 0.56,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const snowCap = new THREE.MeshStandardMaterial({
    color: 0xf2f7fb,
    roughness: 0.82,
    metalness: 0.0,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const coralRed = new THREE.MeshStandardMaterial({
    color: 0xd95f4e,
    roughness: 0.58,
    metalness: 0.04,
  });
  const coralPink = new THREE.MeshStandardMaterial({
    color: 0xe38a8c,
    roughness: 0.54,
    metalness: 0.04,
  });
  const shellPink = new THREE.MeshStandardMaterial({
    color: 0xf0c7cd,
    roughness: 0.32,
    metalness: 0.08,
  });
  const pearl = new THREE.MeshPhysicalMaterial({
    color: 0xfffaf4,
    roughness: 0.12,
    metalness: 0.1,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
  });
  const gold = new THREE.MeshPhysicalMaterial({
    color: 0xf5be38,
    roughness: 0.2,
    metalness: 0.92,
    clearcoat: 0.45,
    emissive: 0x6b4700,
    emissiveIntensity: 0.28,
  });
  const starOrange = new THREE.MeshStandardMaterial({
    color: 0xeb7b34,
    roughness: 0.52,
    metalness: 0.05,
  });
  const brass = new THREE.MeshStandardMaterial({
    color: 0xc29342,
    roughness: 0.26,
    metalness: 0.88,
  });
  const glassBottle = new THREE.MeshPhysicalMaterial({
    color: 0x6bd4c8,
    roughness: 0.1,
    metalness: 0.05,
    transparent: true,
    opacity: isSoftwareGl ? 0.65 : 0.78,
    clearcoat: 1.0,
    emissive: 0x1e6e68,
    emissiveIntensity: 0.25,
  });
  const waterPool = new THREE.MeshPhysicalMaterial({
    color: 0x26aac4,
    roughness: 0.12,
    metalness: 0.08,
    transparent: true,
    opacity: 0.76,
    clearcoat: 0.92,
  });
  const lanternEmissive = new THREE.MeshStandardMaterial({
    color: 0xffe6a6,
    emissive: 0xffb340,
    emissiveIntensity: 0.3,
    roughness: 0.28,
    metalness: 0.05,
  });
  const flagCoral = new THREE.MeshStandardMaterial({
    color: 0xe35b4c,
    roughness: 0.74,
    side: THREE.DoubleSide,
  });
  const flagTeal = new THREE.MeshStandardMaterial({
    color: 0x2c8ca3,
    roughness: 0.74,
    side: THREE.DoubleSide,
  });
  const crabScoutShell = new THREE.MeshStandardMaterial({
    color: 0xd9533b,
    roughness: 0.38,
    metalness: 0.14,
  });
  const crabClawShell = new THREE.MeshStandardMaterial({
    color: 0xc24229,
    roughness: 0.34,
    metalness: 0.18,
  });
  const crabKingShell = new THREE.MeshStandardMaterial({
    color: 0x8f2238,
    roughness: 0.26,
    metalness: 0.3,
  });
  const crabBelly = new THREE.MeshStandardMaterial({
    color: 0xf2cfa0,
    roughness: 0.7,
    metalness: 0.02,
  });
  const crabEyeWhite = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.18 });
  const crabPupil = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.2 });
  const sailWhite = new THREE.MeshStandardMaterial({
    color: 0xfffaf2,
    roughness: 0.72,
    side: THREE.DoubleSide,
  });
  const collectibleRing = new THREE.MeshBasicMaterial({
    color: 0xffe48a,
    transparent: true,
    opacity: 0.62,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const hiddenProxy = new THREE.MeshBasicMaterial({ visible: false });
  const gullWhite = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.58,
    metalness: 0.02,
  });
  const gullWingTip = new THREE.MeshStandardMaterial({
    color: 0x5c6670,
    roughness: 0.65,
    metalness: 0.02,
  });
  const gullBeak = new THREE.MeshStandardMaterial({
    color: 0xf2a13b,
    roughness: 0.45,
    metalness: 0.04,
  });
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.96,
    metalness: 0.0,
    transparent: true,
    opacity: 0.88,
  });

  const all = [
    sandCastle, sandDark, sandWet, wood, driftwood, rock, foliage, foliageAlt,
    palmFrondMat, grassTuftMat, shrubLeafMat,
    grass, seaweed, snowCap, coralRed, coralPink, shellPink, pearl, gold,
    starOrange, brass, glassBottle, waterPool, lanternEmissive, flagCoral,
    flagTeal, crabScoutShell, crabClawShell, crabKingShell, crabBelly,
    crabEyeWhite, crabPupil, sailWhite, collectibleRing, hiddenProxy,
    gullWhite, gullWingTip, gullBeak, cloudMat,
  ];

  return {
    sandCastle, sandDark, sandWet, wood, driftwood, rock, foliage, foliageAlt,
    palmFrondMat, grassTuftMat, shrubLeafMat,
    grass, seaweed, snowCap, coralRed, coralPink, shellPink, pearl, gold,
    starOrange, brass, glassBottle, waterPool, lanternEmissive, flagCoral,
    flagTeal, crabScoutShell, crabClawShell, crabKingShell, crabBelly,
    crabEyeWhite, crabPupil, sailWhite, collectibleRing, hiddenProxy,
    gullWhite, gullWingTip, gullBeak, cloudMat,
    wetRingAlpha: textures.wetRingAlpha,
    dispose: () => all.forEach((m) => m.dispose()),
  };
}

// Box-projection UV normalizer so ExtrudeGeometry, LatheGeometry & Cylinders all display crisp uniform sand grains!
function applyWorldBoxUVs(geo: THREE.BufferGeometry, tileSize = 1.65): void {
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  if (!pos) return;
  if (!norm) geo.computeVertexNormals();
  const n = geo.attributes.normal;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    const nx = Math.abs(n.getX(i));
    const ny = Math.abs(n.getY(i));
    const nz = Math.abs(n.getZ(i));
    if (ny >= nx && ny >= nz) {
      uvs[i * 2] = px / tileSize;
      uvs[i * 2 + 1] = pz / tileSize;
    } else if (nx >= nz) {
      uvs[i * 2] = pz / tileSize;
      uvs[i * 2 + 1] = py / tileSize;
    } else {
      uvs[i * 2] = px / tileSize;
      uvs[i * 2 + 1] = py / tileSize;
    }
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

// Helper: merge multiple indexed/non-indexed BufferGeometries with position/normal/uv
function mergeSimpleGeos(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const nonIndexed = geos.map((g) => (g.index ? g.toNonIndexed() : g.clone()));
  let totalVerts = 0;
  for (const g of nonIndexed) totalVerts += g.attributes.position.count;

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  let offset = 0;
  for (const g of nonIndexed) {
    const p = g.attributes.position.array as Float32Array;
    const n = g.attributes.normal.array as Float32Array;
    const u = g.attributes.uv.array as Float32Array;
    positions.set(p, offset * 3);
    normals.set(n, offset * 3);
    uvs.set(u, offset * 2);
    offset += g.attributes.position.count;
    g.dispose();
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  merged.computeBoundingSphere();
  return merged;
}

// Exported curved ribbon card geometry for natural grass tufts (zero cones!)
export function createCurvedGrassTuftGeo(): THREE.BufferGeometry {
  const cards: THREE.BufferGeometry[] = [];
  const angles = [0, Math.PI / 3, (Math.PI * 2) / 3];
  for (const a of angles) {
    const g = new THREE.PlaneGeometry(0.95, 0.92, 2, 6);
    g.translate(0, 0.46, 0);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const t = THREE.MathUtils.clamp(y / 0.92, 0, 1);
      // Natural outward droop arch + slight cup curve
      const bendZ = t * t * 0.22;
      pos.setZ(i, bendZ);
    }
    g.rotateY(a);
    g.computeVertexNormals();
    cards.push(g);
  }
  return mergeSimpleGeos(cards);
}

// Arched curved ribbon geometry for feathered palm fronds (UV base->tip along +Y)
function createCurvedPalmFrondGeo(length = 2.68, width = 1.24): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(width, length, 4, 14);
  // Shift so base is at y=0, tip at y=length
  g.translate(0, length * 0.5, 0);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = THREE.MathUtils.clamp(y / length, 0, 1); // 0 base -> 1 tip
    const side = Math.abs(x) / (width * 0.5); // 0 stem -> 1 edge
    // Parabolic arch outward along +X, gentle rise then graceful droop along Y
    const outX = t * length;
    const archY = Math.sin(t * Math.PI * 0.78) * 0.56 - t * t * 1.15 - side * 0.16;
    const foldZ = x;
    pos.setXYZ(i, outX, archY, foldZ);
  }
  g.computeVertexNormals();
  return g;
}

// Smooth organic boulder geometry (high subdivision displaced gently, zero sharp facets)
export function createSmoothRockGeo(radius = 0.6, seed = 1): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(radius, 18, 14);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const n =
      Math.sin(vx * 3.1 + seed * 1.7) * Math.cos(vy * 2.7 - seed) * 0.12 +
      Math.sin(vz * 3.8 + seed * 0.9) * 0.08;
    const k = 1 + n;
    pos.setXYZ(i, vx * k, vy * k, vz * k);
  }
  g.computeVertexNormals();
  return g;
}

// Helper: beveled rounded rectangular block geometry (feels sculpted like real wet sand!)
function createBeveledSandBlock(
  w: number,
  h: number,
  d: number,
  radius = 0.12,
  bevel = 0.07,
): THREE.ExtrudeGeometry {
  const hw = Math.max(0.05, w / 2 - bevel);
  const hd = Math.max(0.05, d / 2 - bevel);
  const r = Math.min(radius, hw * 0.6, hd * 0.6);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.05, h - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 6,
  });
  // Rotate so depth extrudes upward along +Y, centered at bottom y = 0
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, bevel, 0);
  geo.computeVertexNormals();
  applyWorldBoxUVs(geo, 1.08);
  return geo;
}

// Helper: smoothly tapered sand tower shaft via LatheGeometry
function createSculptedTowerGeo(rBot: number, rTop: number, height: number): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(rBot * 1.12, 0),
    new THREE.Vector2(rBot * 1.08, height * 0.1),
    new THREE.Vector2(rBot, height * 0.2),
    new THREE.Vector2(THREE.MathUtils.lerp(rBot, rTop, 0.55), height * 0.58),
    new THREE.Vector2(rTop, height * 0.88),
    new THREE.Vector2(rTop * 1.1, height * 0.94),
    new THREE.Vector2(rTop * 1.08, height),
    new THREE.Vector2(0.001, height),
  ];
  const geo = new THREE.LatheGeometry(pts, 20);
  geo.computeVertexNormals();
  applyWorldBoxUVs(geo, 1.04);
  return geo;
}

function addCircularMerlons(
  parent: THREE.Group,
  mat: THREE.Material,
  radius: number,
  y: number,
  count: number,
  size = 0.2,
): void {
  const geo = createBeveledSandBlock(size, size * 1.15, size, 0.04, 0.03);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const m = new THREE.Mesh(geo, mat);
    m.position.set(Math.cos(a) * radius, y, Math.sin(a) * radius);
    m.rotation.y = -a;
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
  }
}

export function createContactShadowDisc(
  wetRingAlpha: THREE.Texture,
  radiusX: number,
  radiusZ = radiusX,
  opacity = 0.28,
): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(radiusX * 2, radiusZ * 2);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({
      color: 0x2b241c,
      alphaMap: wetRingAlpha,
      transparent: true,
      opacity,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  );
  mesh.position.y = 0.032;
  return mesh;
}

export interface MeltAttachment {
  obj: THREE.Object3D;
  baseY: number;
  maxLocalY: number;
  localZ: number;
  weight: number;
}

// Main Sandcastle Keep — sculpted multi-tiered coastal fortress with beveled corners
export function createMainKeepMesh(mats: SharedMaterials): {
  group: THREE.Group;
  flags: THREE.Mesh[];
  lanternLight: THREE.PointLight;
  wetSandMat: THREE.MeshStandardMaterial;
  wetSandDarkMat: THREE.MeshStandardMaterial;
  wetUniforms: WetSandUniforms;
  wetBaseRing: THREE.Mesh;
  meltAttachments: MeltAttachment[];
  snowMeshes: THREE.Mesh[];
} {
  const group = new THREE.Group();
  const flags: THREE.Mesh[] = [];
  const meltAttachments: MeltAttachment[] = [];
  const snowMeshes: THREE.Mesh[] = [];
  const keepMaxY = 5.2;
  const trackKeepPart = (obj: THREE.Object3D, weight = 1.0) => {
    meltAttachments.push({
      obj,
      baseY: obj.position.y,
      maxLocalY: keepMaxY,
      localZ: obj.position.z,
      weight,
    });
  };

  const wetSetup = createWettableSandMaterial(mats.sandCastle, 5.2, 1.0, 2.7);
  const wetSandMat = wetSetup.mat;
  const wetUniforms = wetSetup.uniforms;
  const wetSandDarkMat = createWettableSandMaterial(
    mats.sandDark,
    5.2,
    1.0,
    2.7,
    wetUniforms,
  ).mat;
  const wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 4.35);
  wetBaseRing.scale.set(1.0, 1.0, 0.72);
  wetBaseRing.position.y = 0.095;
  group.add(wetBaseRing);

  // Grounding soft contact AO shadow disc under main fortress terrace
  const aoShadow = createContactShadowDisc(mats.wetRingAlpha, 4.4, 3.15, 0.26);
  aoShadow.position.y = 0.085;
  group.add(aoShadow);

  // Broad sculpted sand terrace plinth
  const plinth = new THREE.Mesh(createBeveledSandBlock(7.0, 0.72, 4.5, 0.65, 0.14), wetSandDarkMat);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  // Curved grand entry steps facing ocean (+Z)
  for (let i = 0; i < 3; i++) {
    const step = new THREE.Mesh(
      createBeveledSandBlock(2.4 - i * 0.18, 0.22, 0.65, 0.14, 0.04),
      wetSandMat,
    );
    step.position.set(0, i * 0.18, 2.38 - i * 0.28);
    step.castShadow = true;
    step.receiveShadow = true;
    group.add(step);
  }

  // Main courtyard keep body
  const body = new THREE.Mesh(createBeveledSandBlock(5.7, 2.05, 3.35, 0.45, 0.12), wetSandMat);
  body.position.y = 0.6;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Central citadel (smooth LatheGeometry!)
  const citadel = new THREE.Mesh(createSculptedTowerGeo(1.36, 1.12, 2.85), wetSandMat);
  citadel.position.set(0, 2.1, -0.15);
  citadel.castShadow = true;
  citadel.receiveShadow = true;
  group.add(citadel);
  addCircularMerlons(group, wetSandMat, 1.1, 4.92, 9, 0.24);

  // Conical coral roof
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.38, 1.65, 18), mats.coralRed);
  roof.position.set(0, 5.7, -0.15);
  roof.castShadow = true;
  group.add(roof);
  trackKeepPart(roof, 0.85);

  const roofSnow = new THREE.Mesh(new THREE.ConeGeometry(1.41, 0.72, 18), mats.snowCap);
  roofSnow.position.set(0, 6.16, -0.15);
  group.add(roofSnow);
  trackKeepPart(roofSnow, 0.85);
  snowMeshes.push(roofSnow);

  // Flagpole & waving pennant
  const mainPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.45, 8), mats.wood);
  mainPole.position.set(0, 7.1, -0.15);
  group.add(mainPole);
  trackKeepPart(mainPole, 0.85);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), mats.gold);
  finial.position.set(0, 7.85, -0.15);
  group.add(finial);
  trackKeepPart(finial, 0.85);
  const flagGeo = new THREE.PlaneGeometry(1.05, 0.44, 6, 1);
  flagGeo.translate(0.525, 0, 0);
  const mainFlag = new THREE.Mesh(flagGeo, mats.flagCoral);
  mainFlag.position.set(0, 7.52, -0.15);
  group.add(mainFlag);
  trackKeepPart(mainFlag, 0.85);
  flags.push(mainFlag);

  // Four smooth corner bastions
  const corners: Array<[number, number, number]> = [
    [-2.75, 1.55, 0.55],
    [2.75, 1.55, 0.55],
    [-2.75, -1.55, 0.35],
    [2.75, -1.55, 0.35],
  ];
  corners.forEach(([cx, cz, extraH], idx) => {
    const tH = 2.85 + extraH;
    const t = new THREE.Mesh(createSculptedTowerGeo(0.84, 0.68, tH), wetSandMat);
    t.position.set(cx, 0.45, cz);
    t.castShadow = true;
    t.receiveShadow = true;
    group.add(t);
    addCircularMerlons(group, wetSandMat, 0.66, 0.45 + tH, 7, 0.19);

    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(0.76, 0.92, 16),
      idx % 2 === 0 ? mats.flagTeal : mats.coralRed,
    );
    cap.position.set(cx, 0.45 + tH + 0.48, cz);
    cap.castShadow = true;
    group.add(cap);
    trackKeepPart(cap, 0.85);

    const capSnow = new THREE.Mesh(new THREE.ConeGeometry(0.78, 0.44, 16), mats.snowCap);
    capSnow.position.set(cx, 0.45 + tH + 0.72, cz);
    group.add(capSnow);
    trackKeepPart(capSnow, 0.85);
    snowMeshes.push(capSnow);

    // Small arched window slots
    const win = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.24, 4, 8), mats.wood);
    win.position.set(cx, 0.45 + tH * 0.62, cz + (cz > 0 ? 0.68 : -0.68));
    group.add(win);
    trackKeepPart(win, 0.65);

    if (idx < 2) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.88, 6), mats.wood);
      p.position.set(cx, 0.45 + tH + 1.25, cz);
      group.add(p);
      trackKeepPart(p, 0.85);
      const fGeo = new THREE.PlaneGeometry(0.6, 0.28, 4, 1);
      fGeo.translate(0.3, 0, 0);
      const f = new THREE.Mesh(fGeo, mats.flagTeal);
      f.position.set(cx, 0.45 + tH + 1.5, cz);
      group.add(f);
      trackKeepPart(f, 0.85);
      flags.push(f);
    }
  });

  // Grand arched doorway facing ocean
  const gateFrame = new THREE.Mesh(createBeveledSandBlock(1.85, 1.65, 0.56, 0.2, 0.06), wetSandDarkMat);
  gateFrame.position.set(0, 0.62, 1.65);
  gateFrame.castShadow = true;
  group.add(gateFrame);

  const gateDoor = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 0.56, 6, 12), mats.wood);
  gateDoor.position.set(0, 1.2, 1.84);
  group.add(gateDoor);
  trackKeepPart(gateDoor, 0.55);

  const gateArch = new THREE.Mesh(
    new THREE.TorusGeometry(0.56, 0.13, 10, 20, Math.PI),
    wetSandMat,
  );
  gateArch.position.set(0, 1.52, 1.9);
  group.add(gateArch);

  const crest = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10, 0, Math.PI), mats.shellPink);
  crest.position.set(0, 2.34, 1.88);
  crest.rotation.y = Math.PI;
  group.add(crest);
  trackKeepPart(crest, 0.65);

  // Twin entrance lanterns
  const lanternL = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 1), mats.lanternEmissive);
  lanternL.position.set(-0.96, 1.86, 1.98);
  group.add(lanternL);
  trackKeepPart(lanternL, 0.65);
  const lanternR = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 1), mats.lanternEmissive);
  lanternR.position.set(0.96, 1.86, 1.98);
  group.add(lanternR);
  trackKeepPart(lanternR, 0.65);

  const lanternLight = new THREE.PointLight(0xffb454, 0, 14, 1.5);
  lanternLight.position.set(0, 2.3, 2.9);
  group.add(lanternLight);
  trackKeepPart(lanternLight, 0.65);

  return { group, flags, lanternLight, wetSandMat, wetSandDarkMat, wetUniforms, wetBaseRing, meltAttachments, snowMeshes };
}

export interface WetSandUniforms {
  uWet: { value: number };
  uWetHeight: { value: number };
  uStain: { value: number };
  uErosion: { value: number };
  uMeltMode: { value: number };
  uSeed: { value: number };
}

export interface WetPropMaterial {
  mat: THREE.MeshStandardMaterial;
  baseHex: number;
  wetHex: number;
  baseRoughness: number;
  wetRoughness: number;
}

export interface BuildableVisual {
  group: THREE.Group;
  turretHead?: THREE.Group;
  flagMesh?: THREE.Mesh;
  grassGroup?: THREE.Group;
  lanternLight?: THREE.PointLight;
  wetSandMat?: THREE.MeshStandardMaterial;
  wetSandDarkMat?: THREE.MeshStandardMaterial;
  wetUniforms?: WetSandUniforms;
  wetMaterials?: WetPropMaterial[];
  wetBaseRing?: THREE.Mesh;
  meltAttachments?: MeltAttachment[];
  snowMeshes?: THREE.Mesh[];
  hpBarFill: THREE.Mesh;
  hpBarGroup: THREE.Group;
}

// Create a cloned sandcastle material with:
// 1) Uneven seaward-biased vertex melting for melt-style assets
// 2) Matte darkened tide-line wetness + lingering capillary stain & pale salt edge (zero plastic glare!)
function createWettableSandMaterial(
  baseMat: THREE.MeshStandardMaterial,
  maxLocalY = 2.6,
  meltMode = 1.0,
  seed = 1.0,
  sharedUniforms?: WetSandUniforms,
): { mat: THREE.MeshStandardMaterial; uniforms: WetSandUniforms } {
  const uniforms: WetSandUniforms = sharedUniforms || {
    uWet: { value: 0 },
    uWetHeight: { value: 0.65 },
    uStain: { value: 0 },
    uErosion: { value: 0 },
    uMeltMode: { value: meltMode },
    uSeed: { value: seed },
  };
  const mat = baseMat.clone();
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWet = uniforms.uWet;
    shader.uniforms.uWetHeight = uniforms.uWetHeight;
    shader.uniforms.uStain = uniforms.uStain;
    shader.uniforms.uErosion = uniforms.uErosion;
    shader.uniforms.uMeltMode = uniforms.uMeltMode;
    shader.uniforms.uSeed = uniforms.uSeed;
    shader.uniforms.uMaxH = { value: maxLocalY };
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform float uErosion;\nuniform float uMeltMode;\nuniform float uSeed;\nuniform float uMaxH;\nvarying vec3 vLocalSandPos;',
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vLocalSandPos = transformed;
         if (uMeltMode > 0.5 && uErosion > 0.001) {
           float hNormV = clamp(transformed.y / max(uMaxH, 0.5), 0.0, 1.0);
           float seaBias = smoothstep(-0.85, 0.85, transformed.z);
           float uneven = 0.68 + 0.32 * sin(transformed.x * 5.2 + transformed.z * 4.4 + uSeed) * cos(transformed.x * 3.1 - transformed.z * 2.7 + uSeed * 0.63);
           float meltAmt = clamp(uErosion, 0.0, 1.45);
           float meltFactor = meltAmt * (0.45 + seaBias * 0.45) * uneven;
           transformed.y *= max(0.18, 1.0 - meltFactor * (0.32 + hNormV * 0.62));
           float spread = 1.0 + meltAmt * (1.0 - hNormV) * 0.28;
           transformed.x *= spread;
           transformed.z *= spread;
           transformed.z -= meltAmt * hNormV * 0.16 * seaBias;
         }`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform float uWet;\nuniform float uWetHeight;\nuniform float uStain;\nuniform float uSeed;\nuniform float uMaxH;\nvarying vec3 vLocalSandPos;',
      )
      .replace('void main() {', 'void main() {\n  float localWet = 0.0;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         float hNorm = clamp(vLocalSandPos.y / max(uMaxH, 0.5), 0.0, 1.0);
         float waveEdge = sin(vLocalSandPos.x * 4.8 + vLocalSandPos.z * 3.9 + uSeed) * 0.08 + cos(vLocalSandPos.x * 9.5 + uSeed * 0.5) * 0.025;
         float wetMask = 1.0 - smoothstep(uWetHeight - 0.14 + waveEdge, uWetHeight + 0.06 + waveEdge, hNorm);
         float stainLine = exp(-pow((hNorm - (uWetHeight + waveEdge)) / 0.064, 2.0)) * uStain;
         float saltRim = exp(-pow((hNorm - (uWetHeight + waveEdge + 0.078)) / 0.044, 2.0)) * uStain * (1.0 - uWet * 0.55);
         localWet = wetMask * uWet;
         float dampTotal = clamp(localWet * 0.92 + stainLine * 0.68 + wetMask * uStain * 0.28, 0.0, 1.0);
         // Real coastal wet sand turns cooler dark taupe-brown and slightly evens out fine grain contrast
         vec3 dampTarget = diffuseColor.rgb * vec3(0.57, 0.54, 0.50);
         float luma = dot(dampTarget, vec3(0.299, 0.587, 0.114));
         vec3 smoothedDamp = mix(dampTarget, vec3(luma) * vec3(1.03, 0.99, 0.94), dampTotal * 0.18);
         diffuseColor.rgb = mix(diffuseColor.rgb, smoothedDamp, dampTotal);
         diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.90, 0.86), saltRim * 0.22);
         // Progressive cracks, fissures & scoured wear driven by uErosion (Stage 2+ damage)
         float dmgT = smoothstep(0.08, 0.95, uErosion);
         if (dmgT > 0.001) {
           vec2 cp = vLocalSandPos.xz * 2.6 + vec2(vLocalSandPos.y * 1.9, uSeed * 0.37);
           float crA = abs(sin(cp.x * 3.1 + sin(cp.y * 2.7 + uSeed) * 1.4));
           float crB = abs(sin(cp.y * 3.8 - cos(cp.x * 2.9 - uSeed * 0.6) * 1.25));
           float crC = abs(sin((cp.x + cp.y) * 5.2 + sin((cp.x - cp.y) * 2.3) * 0.9));
           float crackLine = 1.0 - smoothstep(0.025, 0.11 + dmgT * 0.06, min(min(crA, crB), crC * 1.15));
           float seaScour = smoothstep(-0.7, 0.7, vLocalSandPos.z) * (0.45 + 0.55 * (1.0 - hNorm));
           float chipNoise = smoothstep(0.55, 0.92, sin(vLocalSandPos.x * 9.1 + vLocalSandPos.y * 7.3 + uSeed) * cos(vLocalSandPos.z * 8.4 - vLocalSandPos.y * 5.2));
           float fissureMask = clamp(crackLine * dmgT * (0.65 + seaScour * 0.55) + chipNoise * dmgT * 0.34 * seaScour, 0.0, 1.0);
           diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.40, 0.34, 0.28), fissureMask * 0.85);
         }`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
         // Keep soaked sand strictly natural matte-damp (0.88), zero plastic shine!
         roughnessFactor = mix(roughnessFactor, 0.88, clamp(localWet * 0.94, 0.0, 1.0));`,
      );
  };
  mat.customProgramCacheKey = () => `wet-sand-melt-v8-${maxLocalY.toFixed(1)}-${meltMode.toFixed(0)}`;
  return { mat, uniforms };
}

function createSoftWetStainMesh(wetRingAlpha: THREE.Texture, radius = 1.38): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      color: 0x6f685c,
      alphaMap: wetRingAlpha,
      roughness: 0.84,
      metalness: 0.01,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  );
  mesh.position.y = 0.045;
  mesh.receiveShadow = true;
  return mesh;
}

// Collapsed damp sand rubble mound left behind when waves knock down a sand structure!
export function createCollapsedMoundMesh(
  kind: BuildableKind,
  mats: SharedMaterials,
): BuildableVisual {
  const group = new THREE.Group();
  const maxLocalY = 0.75;
  const { mat: wetSandMat, uniforms: wetUniforms } = createWettableSandMaterial(
    mats.sandCastle,
    maxLocalY,
    0.0,
  );
  const { mat: wetSandDarkMat } = createWettableSandMaterial(
    mats.sandDark,
    maxLocalY,
    0.0,
    1.0,
    wetUniforms,
  );
  const wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.42);
  (wetBaseRing.material as THREE.MeshStandardMaterial).opacity = 0.72;
  group.add(wetBaseRing);

  // Broad flattened slumped sand pile
  const mainPile = new THREE.Mesh(createSmoothRockGeo(0.78, 3), wetSandMat);
  mainPile.scale.set(1.34, 0.3, 1.24);
  mainPile.position.y = 0.07;
  mainPile.castShadow = true;
  mainPile.receiveShadow = true;
  applyWorldBoxUVs(mainPile.geometry, 1.05);
  group.add(mainPile);

  // Secondary scattered damp sand lumps (now wet-synced via shared wetUniforms!)
  const lumps: Array<[number, number, number, number]> = [
    [-0.58, 0.3, 0.28, 0.42],
    [0.54, -0.24, 0.32, 0.35],
    [0.16, 0.58, 0.25, 0.4],
    [-0.36, -0.46, 0.24, 0.36],
  ];
  lumps.forEach(([lx, lz, r, sy], i) => {
    const l = new THREE.Mesh(createSmoothRockGeo(r, i + 15), wetSandDarkMat);
    l.position.set(lx, r * sy * 0.42, lz);
    l.scale.set(1.26, sy, 1.12);
    l.castShadow = true;
    l.receiveShadow = true;
    applyWorldBoxUVs(l.geometry, 1.0);
    group.add(l);
  });

  const wetMaterials: WetPropMaterial[] = [];
  const registerRemnantWet = (
    base: THREE.MeshStandardMaterial,
    wetFactor = 0.56,
    wetRoughness = 0.82,
  ): THREE.MeshStandardMaterial => {
    const cloned = base.clone();
    const baseHex = cloned.color.getHex();
    const wetHex = cloned.color.clone().multiplyScalar(wetFactor).getHex();
    wetMaterials.push({ mat: cloned, baseHex, wetHex, baseRoughness: cloned.roughness, wetRoughness });
    return cloned;
  };

  // Charming fallen remnant prop so players recognize whether it melted or toppled (now wet-synced!)
  if (kind === 'tower') {
    const fallenRoof = new THREE.Mesh(
      new THREE.ConeGeometry(0.58, 0.74, 14),
      registerRemnantWet(mats.flagTeal, 0.56, 0.82),
    );
    fallenRoof.position.set(0.18, 0.28, -0.26);
    fallenRoof.rotation.set(-1.38, 0.25, 0.18);
    fallenRoof.castShadow = true;
    group.add(fallenRoof);
  } else if (kind === 'breakwater') {
    const brokenRock = new THREE.Mesh(
      createSmoothRockGeo(0.32, 22),
      registerRemnantWet(mats.rock, 0.5, 0.76),
    );
    brokenRock.position.set(0.2, 0.2, 0.24);
    brokenRock.scale.set(1.2, 0.62, 1.0);
    group.add(brokenRock);
  } else if (kind === 'flag') {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.05, 1.38, 8),
      registerRemnantWet(mats.wood, 0.52, 0.82),
    );
    pole.position.set(0.12, 0.16, -0.18);
    pole.rotation.set(-1.38, 0.32, 0.2);
    group.add(pole);
  } else if (kind === 'lantern') {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.08, 1.15, 8),
      registerRemnantWet(mats.wood, 0.52, 0.82),
    );
    post.position.set(-0.08, 0.16, -0.22);
    post.rotation.set(-1.35, -0.35, 0.16);
    group.add(post);
    const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 1), mats.lanternEmissive);
    bulb.position.set(-0.22, 0.22, -0.52);
    group.add(bulb);
  } else if (kind === 'turret' || kind === 'shell') {
    const conch = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 12, 8, 0, Math.PI),
      registerRemnantWet(mats.shellPink, 0.68, 0.68),
    );
    conch.position.set(-0.18, 0.22, 0.2);
    conch.rotation.set(0.5, 0.8, 0.3);
    group.add(conch);
  } else if (kind === 'starfish') {
    const crumb = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 10, 8),
      registerRemnantWet(mats.starOrange, 0.6, 0.78),
    );
    crumb.scale.set(1.2, 0.45, 0.9);
    crumb.position.set(0, 0.22, 0.12);
    group.add(crumb);
  }

  const hpBarGroup = new THREE.Group();
  hpBarGroup.visible = false;
  const hpBarFill = new THREE.Mesh(
    new THREE.PlaneGeometry(0.01, 0.01),
    mats.hiddenProxy,
  );
  group.add(hpBarGroup);

  return {
    group,
    wetSandMat,
    wetSandDarkMat,
    wetUniforms,
    wetMaterials: wetMaterials.length > 0 ? wetMaterials : undefined,
    wetBaseRing,
    hpBarFill,
    hpBarGroup,
  };
}

// Helper: add a continuous beveled wall wing extending toward a connected neighbor direction
function addWallWing(
  parent: THREE.Group,
  mats: SharedMaterials,
  sandMat: THREE.MeshStandardMaterial,
  darkSandMat: THREE.MeshStandardMaterial,
  dx: number,
  dz: number,
  wallHeight: number,
  thick = 0.88,
): THREE.Mesh {
  const halfSpan = CELL_SIZE * 0.56; // Slight overlap guarantees zero cracks/seams!
  const isHorizontal = dx !== 0;
  const w = isHorizontal ? halfSpan : thick;
  const d = isHorizontal ? thick : halfSpan;

  const base = new THREE.Mesh(
    createBeveledSandBlock(w + 0.08, 0.28, d + 0.08, 0.08, 0.05),
    darkSandMat,
  );
  base.position.set(dx * (halfSpan * 0.44), 0, dz * (halfSpan * 0.44));
  base.castShadow = true;
  base.receiveShadow = true;
  parent.add(base);

  const wing = new THREE.Mesh(
    createBeveledSandBlock(w, wallHeight, d, 0.08, 0.06),
    sandMat,
  );
  wing.position.set(dx * (halfSpan * 0.46), 0.14, dz * (halfSpan * 0.46));
  wing.castShadow = true;
  wing.receiveShadow = true;
  parent.add(wing);

  // Top parapet cap & merlon tooth
  const merlon = new THREE.Mesh(
    createBeveledSandBlock(0.32, 0.26, 0.32, 0.05, 0.04),
    sandMat,
  );
  merlon.position.set(dx * (CELL_SIZE * 0.42), wallHeight + 0.12, dz * (CELL_SIZE * 0.42));
  merlon.castShadow = true;
  parent.add(merlon);

  const snow = new THREE.Mesh(
    createBeveledSandBlock(w * 0.92, 0.09, d * 0.92, 0.05, 0.02),
    mats.snowCap,
  );
  snow.position.set(dx * (halfSpan * 0.46), wallHeight + 0.14, dz * (halfSpan * 0.46));
  parent.add(snow);
  return snow;
}

// Composite Auto-Connecting & Stackable Buildable Meshes
export function createBuildableMesh(
  kind: BuildableKind,
  mats: SharedMaterials,
  mask = 0,
  stackLevel = 1,
  useShaderMelt = true,
  meltSeed = 1.0,
): BuildableVisual {
  const group = new THREE.Group();
  let turretHead: THREE.Group | undefined;
  let flagMesh: THREE.Mesh | undefined;
  let grassGroup: THREE.Group | undefined;
  let lanternLight: THREE.PointLight | undefined;
  let wetSandMat: THREE.MeshStandardMaterial | undefined;
  let wetSandDarkMat: THREE.MeshStandardMaterial | undefined;
  let wetUniforms: WetSandUniforms | undefined;
  let wetBaseRing: THREE.Mesh | undefined;
  const wetMaterials: WetPropMaterial[] = [];
  const meltAttachments: MeltAttachment[] = [];
  const snowMeshes: THREE.Mesh[] = [];

  const registerWetProp = (
    base: THREE.MeshStandardMaterial,
    wetFactor = 0.56,
    wetRoughness = 0.82,
  ): THREE.MeshStandardMaterial => {
    const cloned = base.clone();
    const baseHex = cloned.color.getHex();
    const c = cloned.color.clone().multiplyScalar(wetFactor);
    wetMaterials.push({
      mat: cloned,
      baseHex,
      wetHex: c.getHex(),
      baseRoughness: cloned.roughness,
      wetRoughness,
    });
    return cloned;
  };

  const isSandStructure =
    kind === 'wall' ||
    kind === 'tower' ||
    kind === 'turret' ||
    kind === 'breakwater' ||
    kind === 'flag' ||
    kind === 'shell' ||
    kind === 'starfish';

  const maxLocalY =
    kind === 'tower'
      ? 2.2 + (stackLevel - 1) * 1.05
      : kind === 'wall'
        ? 1.35 + (stackLevel - 1) * 0.72
        : kind === 'turret'
          ? 1.5
          : 0.95;

  const trackMeltPart = (obj: THREE.Object3D, weight = 1.0) => {
    if (!isSandStructure || !useShaderMelt) return;
    meltAttachments.push({
      obj,
      baseY: obj.position.y,
      maxLocalY,
      localZ: obj.position.z,
      weight,
    });
  };

  if (isSandStructure) {
    const wetSetup = createWettableSandMaterial(
      mats.sandCastle,
      maxLocalY,
      useShaderMelt ? 1.0 : 0.0,
      meltSeed,
    );
    wetSandMat = wetSetup.mat;
    wetUniforms = wetSetup.uniforms;
    wetSandDarkMat = createWettableSandMaterial(
      mats.sandDark,
      maxLocalY,
      useShaderMelt ? 1.0 : 0.0,
      meltSeed,
      wetUniforms,
    ).mat;
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.38);
    group.add(wetBaseRing);
  }
  const activeSandMat = wetSandMat || mats.sandCastle;
  const activeSandDarkMat = wetSandDarkMat || mats.sandDark;
  const activeRockMat =
    kind === 'rockprop' || kind === 'breakwater' || kind === 'lantern'
      ? registerWetProp(mats.rock, 0.5, 0.76)
      : mats.rock;
  const activeDriftwoodMat =
    kind === 'driftwood' ? registerWetProp(mats.driftwood, 0.5, 0.82) : mats.driftwood;
  const activeGrassMat =
    kind === 'grass' ? registerWetProp(mats.grassTuftMat, 0.64, 0.8) : mats.grassTuftMat;
  const activeShellMat =
    kind === 'shell' || kind === 'turret' || kind === 'driftwood'
      ? registerWetProp(mats.shellPink, 0.68, 0.68)
      : mats.shellPink;
  const activeStarMat =
    kind === 'starfish' ? registerWetProp(mats.starOrange, 0.6, 0.78) : mats.starOrange;
  const activeWoodMat =
    kind === 'flag' || kind === 'lantern' || kind === 'breakwater'
      ? registerWetProp(mats.wood, 0.54, 0.82)
      : mats.wood;

  const hasN = (mask & DIR_N) !== 0;
  const hasE = (mask & DIR_E) !== 0;
  const hasS = (mask & DIR_S) !== 0;
  const hasW = (mask & DIR_W) !== 0;

  if (kind === 'wall') {
    const height = 1.05 + (stackLevel - 1) * 0.72;
    const isCornerOrEnd = mask === 0 || (mask & (mask - 1)) === 0 || (hasN !== hasS && hasE !== hasW);

    // Sculpted central pier (rounds corners beautifully!)
    const pier = new THREE.Mesh(
      createSculptedTowerGeo(isCornerOrEnd ? 0.64 : 0.56, isCornerOrEnd ? 0.56 : 0.5, height + 0.18),
      activeSandMat,
    );
    pier.castShadow = true;
    pier.receiveShadow = true;
    group.add(pier);

    // Base sand fillet ring so wall melts softly into beach ground (now wet-synced!)
    const skirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.84, 0.24, 16),
      activeSandDarkMat,
    );
    skirt.position.y = 0.12;
    skirt.receiveShadow = true;
    group.add(skirt);

    // Connected seamless wings extending to neighbors
    if (hasN) {
      const s = addWallWing(group, mats, activeSandMat, activeSandDarkMat, 0, -1, height);
      trackMeltPart(s, 0.88);
      snowMeshes.push(s);
    }
    if (hasE) {
      const s = addWallWing(group, mats, activeSandMat, activeSandDarkMat, 1, 0, height);
      trackMeltPart(s, 0.88);
      snowMeshes.push(s);
    }
    if (hasS) {
      const s = addWallWing(group, mats, activeSandMat, activeSandDarkMat, 0, 1, height);
      trackMeltPart(s, 0.88);
      snowMeshes.push(s);
    }
    if (hasW) {
      const s = addWallWing(group, mats, activeSandMat, activeSandDarkMat, -1, 0, height);
      trackMeltPart(s, 0.88);
      snowMeshes.push(s);
    }

    // If completely isolated, add gentle left-right shoulders so it still looks like a charming bastion
    if (mask === 0) {
      const shoulder = new THREE.Mesh(
        createBeveledSandBlock(1.52, height * 0.9, 0.88, 0.22, 0.08),
        activeSandMat,
      );
      shoulder.position.y = 0.08;
      shoulder.castShadow = true;
      shoulder.receiveShadow = true;
      group.add(shoulder);
      for (const sx of [-0.54, 0, 0.54]) {
        const m = new THREE.Mesh(createBeveledSandBlock(0.28, 0.26, 0.28, 0.04, 0.03), activeSandMat);
        m.position.set(sx, height * 0.9 + 0.08, 0.2);
        m.castShadow = true;
        group.add(m);
      }
    } else if (isCornerOrEnd || stackLevel >= 2) {
      addCircularMerlons(group, activeSandMat, 0.46, height + 0.16, 6, 0.16);
    }

    // Extra vertical stacking detail (Lv.2 arched windows, Lv.3 mini banner turret!)
    if (stackLevel >= 2) {
      const win = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.2, 4, 8), mats.wood);
      win.position.set(0, height * 0.68, 0.5);
      group.add(win);
      trackMeltPart(win, 0.65);
    }
    if (stackLevel >= 3) {
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.62, 14), mats.coralRed);
      roof.position.y = height + 0.52;
      roof.castShadow = true;
      group.add(roof);
      trackMeltPart(roof, 0.92);
      const rSnow = new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.28, 14), mats.snowCap);
      rSnow.position.y = height + 0.7;
      group.add(rSnow);
      trackMeltPart(rSnow, 0.92);
      snowMeshes.push(rSnow);
    } else {
      const capSnow = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.56, 0.08, 12), mats.snowCap);
      capSnow.position.y = height + 0.18;
      group.add(capSnow);
      trackMeltPart(capSnow, 0.92);
      snowMeshes.push(capSnow);
    }
  } else if (kind === 'breakwater') {
    // Auto-connecting rock seawall + shallow translucent moat pool
    const spanX = hasE || hasW ? CELL_SIZE * 0.98 : 1.72;
    const spanZ = hasN || hasS ? CELL_SIZE * 0.98 : 1.48;
    const offX = (hasE ? 0.12 : 0) - (hasW ? 0.12 : 0);
    const offZ = (hasS ? 0.12 : 0) - (hasN ? 0.12 : 0);

    const rim = new THREE.Mesh(
      createBeveledSandBlock(spanX, 0.24, spanZ, 0.18, 0.05),
      activeSandMat,
    );
    rim.position.set(offX, 0, offZ);
    rim.receiveShadow = true;
    group.add(rim);

    const pool = new THREE.Mesh(
      createBeveledSandBlock(spanX * 0.84, 0.12, spanZ * 0.64, 0.12, 0.02),
      mats.waterPool,
    );
    pool.position.set(offX, 0.16, offZ);
    group.add(pool);
    trackMeltPart(pool, 0.35);

    // Smooth coastal limestone boulders guarding the ocean edge
    const rockCount = 4;
    for (let i = 0; i < rockCount; i++) {
      const rx = -0.62 + i * 0.42;
      const rs = 0.32 + (i % 2) * 0.08;
      const stone = new THREE.Mesh(createSmoothRockGeo(rs, i + 3), activeRockMat);
      stone.position.set(rx, rs * 0.62 + 0.14, 0.42 + (i % 2) * 0.08);
      stone.scale.set(1.2, 0.82, 1.0);
      stone.rotation.set(i * 0.4, i * 0.9, 0);
      stone.castShadow = true;
      stone.receiveShadow = true;
      group.add(stone);
      trackMeltPart(stone, 0.32);
    }

    // Timber wave-breaker posts extending smoothly along X if connected
    for (const px of [-0.62, 0, 0.62]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.72, 10), activeWoodMat);
      post.position.set(px, 0.36, -0.5);
      post.castShadow = true;
      post.receiveShadow = true;
      group.add(post);
      trackMeltPart(post, 0.32);
    }
    const beam = new THREE.Mesh(
      createBeveledSandBlock(hasE || hasW ? CELL_SIZE * 1.02 : 1.5, 0.13, 0.16, 0.03, 0.02),
      activeWoodMat,
    );
    beam.position.set(0, 0.5, -0.5);
    beam.castShadow = true;
    group.add(beam);
    trackMeltPart(beam, 0.32);
  } else if (kind === 'tower') {
    const height = 2.05 + (stackLevel - 1) * 1.05;
    const baseR = 0.86 + (stackLevel - 1) * 0.05;
    const topR = 0.68;

    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(baseR * 0.98, baseR * 1.18, 0.32, 20), activeSandDarkMat);
    skirt.position.y = 0.16;
    skirt.receiveShadow = true;
    group.add(skirt);

    const shaft = new THREE.Mesh(createSculptedTowerGeo(baseR, topR, height), activeSandMat);
    shaft.position.y = 0.1;
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    group.add(shaft);

    // Connect seamlessly to adjacent walls or towers!
    const bridgeH = Math.min(height * 0.56, 1.75);
    if (hasN) {
      const s = addWallWing(group, mats, activeSandMat, activeSandDarkMat, 0, -1, bridgeH, 0.84);
      trackMeltPart(s, 0.72);
      snowMeshes.push(s);
    }
    if (hasE) {
      const s = addWallWing(group, mats, activeSandMat, activeSandDarkMat, 1, 0, bridgeH, 0.84);
      trackMeltPart(s, 0.72);
      snowMeshes.push(s);
    }
    if (hasS) {
      const s = addWallWing(group, mats, activeSandMat, activeSandDarkMat, 0, 1, bridgeH, 0.84);
      trackMeltPart(s, 0.72);
      snowMeshes.push(s);
    }
    if (hasW) {
      const s = addWallWing(group, mats, activeSandMat, activeSandDarkMat, -1, 0, bridgeH, 0.84);
      trackMeltPart(s, 0.72);
      snowMeshes.push(s);
    }

    addCircularMerlons(group, activeSandMat, topR * 0.96, height + 0.1, 7, 0.18);

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(topR + 0.08, 0.85, 16),
      stackLevel >= 3 ? mats.coralRed : mats.flagTeal,
    );
    roof.position.y = height + 0.56;
    roof.castShadow = true;
    group.add(roof);
    trackMeltPart(roof, 0.92);

    const roofSnow = new THREE.Mesh(new THREE.ConeGeometry(topR + 0.1, 0.4, 16), mats.snowCap);
    roofSnow.position.y = height + 0.8;
    group.add(roofSnow);
    trackMeltPart(roofSnow, 0.92);
    snowMeshes.push(roofSnow);

    // Arched windows per floor
    for (let lv = 0; lv < stackLevel; lv++) {
      const win = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.24, 4, 8), mats.wood);
      win.position.set(0, 1.0 + lv * 1.02, topR + 0.08);
      group.add(win);
      trackMeltPart(win, 0.62);
    }

    if (stackLevel >= 2) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 0.9, 6), mats.wood);
      p.position.y = height + 1.38;
      group.add(p);
      trackMeltPart(p, 0.92);
      const fGeo = new THREE.PlaneGeometry(0.62, 0.28, 4, 1);
      fGeo.translate(0.31, 0, 0);
      flagMesh = new THREE.Mesh(fGeo, mats.flagCoral);
      flagMesh.position.y = height + 1.64;
      group.add(flagMesh);
      trackMeltPart(flagMesh, 0.92);
    }
  } else if (kind === 'turret') {
    const base = new THREE.Mesh(createSculptedTowerGeo(0.86, 0.68, 1.15), activeSandMat);
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    const brassRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.09, 10, 20), mats.brass);
    brassRing.rotation.x = Math.PI / 2;
    brassRing.position.y = 1.18;
    group.add(brassRing);
    trackMeltPart(brassRing, 0.85);

    turretHead = new THREE.Group();
    turretHead.position.y = 1.4;
    const conch = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.98, 14), activeShellMat);
    conch.rotation.x = Math.PI / 2;
    conch.position.z = -0.08;
    conch.castShadow = true;
    turretHead.add(conch);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.72, 12), mats.brass);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.z = 0.54;
    barrel.castShadow = true;
    turretHead.add(barrel);

    const pearlCore = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 14), mats.pearl);
    pearlCore.position.set(0, 0.34, -0.05);
    turretHead.add(pearlCore);
    group.add(turretHead);
    trackMeltPart(turretHead, 0.85);
  } else if (kind === 'flag') {
    const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.66, 0.34, 16), activeSandMat);
    mound.position.y = 0.17;
    mound.castShadow = true;
    mound.receiveShadow = true;
    group.add(mound);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.068, 2.3, 10), activeWoodMat);
    pole.position.y = 1.25;
    pole.castShadow = true;
    group.add(pole);
    trackMeltPart(pole, 0.36);

    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), mats.gold);
    knob.position.y = 2.42;
    group.add(knob);
    trackMeltPart(knob, 0.36);

    const fGeo = new THREE.PlaneGeometry(0.98, 0.52, 8, 2);
    fGeo.translate(0.49, 0, 0);
    flagMesh = new THREE.Mesh(fGeo, mats.flagCoral);
    flagMesh.position.set(0, 2.06, 0);
    group.add(flagMesh);
    trackMeltPart(flagMesh, 0.36);
  } else if (kind === 'shell') {
    const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.86, 0.2, 18), activeSandMat);
    mound.position.y = 0.1;
    mound.receiveShadow = true;
    group.add(mound);

    const bigShell = new THREE.Mesh(new THREE.SphereGeometry(0.46, 18, 12, 0, Math.PI), activeShellMat);
    bigShell.position.set(0, 0.2, -0.08);
    bigShell.rotation.x = -0.35;
    bigShell.castShadow = true;
    group.add(bigShell);
    trackMeltPart(bigShell, 0.28);

    const innerPearl = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), mats.pearl);
    innerPearl.position.set(0, 0.34, 0.06);
    group.add(innerPearl);
    trackMeltPart(innerPearl, 0.28);

    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 1.4 - 0.7;
      const cCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(Math.sin(a) * 0.12, 0.22, Math.cos(a) * 0.12),
        new THREE.Vector3(Math.sin(a) * 0.22, 0.42, Math.cos(a) * 0.22),
      ]);
      const branch = new THREE.Mesh(
        new THREE.TubeGeometry(cCurve, 8, 0.065, 8, false),
        i === 1 ? mats.coralPink : mats.coralRed,
      );
      branch.position.set(Math.sin(a) * 0.36, 0.16, Math.cos(a) * 0.28);
      branch.castShadow = true;
      group.add(branch);
      trackMeltPart(branch, 0.28);
    }
  } else if (kind === 'starfish') {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.86, 0.14, 18), activeSandMat);
    pad.position.y = 0.07;
    pad.receiveShadow = true;
    group.add(pad);

    const starGroup = new THREE.Group();
    starGroup.position.y = 0.19;
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), activeStarMat);
    center.scale.set(1, 0.5, 1);
    starGroup.add(center);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.44, 6, 10), activeStarMat);
      arm.position.set(Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3);
      arm.rotation.z = Math.PI / 2;
      arm.rotation.y = -a;
      arm.scale.set(0.62, 1, 1);
      arm.castShadow = true;
      starGroup.add(arm);
    }
    group.add(starGroup);
    trackMeltPart(starGroup, 0.26);
  } else if (kind === 'lantern') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 0.28, 12), activeRockMat);
    base.position.y = 0.14;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 1.5, 8), activeWoodMat);
    post.position.y = 0.96;
    post.castShadow = true;
    group.add(post);

    const arm = new THREE.Mesh(createBeveledSandBlock(0.52, 0.09, 0.1, 0.02, 0.015), activeWoodMat);
    arm.position.set(0.18, 1.66, 0);
    arm.castShadow = true;
    group.add(arm);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.16, 8), mats.brass);
    cap.position.set(0.36, 1.56, 0);
    group.add(cap);

    const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 1), mats.lanternEmissive);
    bulb.position.set(0.36, 1.36, 0);
    group.add(bulb);

    lanternLight = new THREE.PointLight(0xffb454, 0, 8.5, 1.7);
    lanternLight.position.set(0.36, 1.4, 0);
    group.add(lanternLight);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.05);
    group.add(wetBaseRing);
  } else if (kind === 'grass') {
    // Organic curved ribbon beach grass clump with painted alpha-cutout blades (no cones!)
    const padMat = registerWetProp(mats.sandDark, 0.56, 0.84);
    const sandPad = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.76, 0.12, 16), padMat);
    sandPad.position.y = 0.06;
    sandPad.receiveShadow = true;
    group.add(sandPad);

    grassGroup = new THREE.Group();
    grassGroup.position.y = 0.06;
    const tuftGeo = createCurvedGrassTuftGeo();
    const offsets: Array<[number, number, number, number]> = [
      [0, 0, 1.05, 0],
      [-0.32, 0.22, 0.82, 0.9],
      [0.34, -0.18, 0.86, 2.1],
      [-0.18, -0.34, 0.76, 3.4],
      [0.24, 0.32, 0.74, 4.6],
    ];
    for (const [ox, oz, s, ry] of offsets) {
      const tuft = new THREE.Mesh(tuftGeo, activeGrassMat);
      tuft.position.set(ox, 0, oz);
      tuft.rotation.y = ry;
      tuft.scale.setScalar(s);
      tuft.castShadow = true;
      tuft.receiveShadow = true;
      grassGroup.add(tuft);
    }
    group.add(grassGroup);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.05);
    group.add(wetBaseRing);
  } else if (kind === 'driftwood') {
    // Organic curved driftwood branch via TubeGeometry + tiny wettable barnacle shells
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.78, 0.14, 0.22),
      new THREE.Vector3(-0.22, 0.3, -0.05),
      new THREE.Vector3(0.32, 0.24, 0.08),
      new THREE.Vector3(0.8, 0.16, -0.18),
    ]);
    const log = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.16, 12, false), activeDriftwoodMat);
    log.castShadow = true;
    log.receiveShadow = true;
    group.add(log);

    const twigCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.18, 0.28, -0.02),
      new THREE.Vector3(0.08, 0.54, -0.22),
      new THREE.Vector3(0.34, 0.62, -0.34),
    ]);
    const twig = new THREE.Mesh(new THREE.TubeGeometry(twigCurve, 10, 0.075, 8, false), activeDriftwoodMat);
    twig.castShadow = true;
    twig.receiveShadow = true;
    group.add(twig);

    for (let i = 0; i < 3; i++) {
      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), activeShellMat);
      sh.position.set(-0.35 + i * 0.36, 0.14, 0.28 - i * 0.05);
      sh.scale.set(1.15, 0.72, 1.0);
      sh.castShadow = true;
      group.add(sh);
    }
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.18);
    group.add(wetBaseRing);
  } else {
    // rockprop — smooth rounded coastal boulder cluster
    const stones: Array<[number, number, number, number]> = [
      [0, 0, 0.56, 0.72],
      [-0.45, 0.22, 0.38, 0.82],
      [0.44, -0.18, 0.34, 0.86],
      [0.18, 0.38, 0.24, 0.68],
    ];
    stones.forEach(([sx, sz, r, hs], i) => {
      const st = new THREE.Mesh(createSmoothRockGeo(r, i + 7), activeRockMat);
      st.position.set(sx, r * hs * 0.62, sz);
      st.scale.set(1.18, hs, 1.0);
      st.rotation.set(i * 0.3, i * 1.1, 0);
      st.castShadow = true;
      st.receiveShadow = true;
      group.add(st);

      const snow = new THREE.Mesh(
        new THREE.SphereGeometry(r * 0.72, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.42),
        mats.snowCap,
      );
      snow.position.set(sx, r * hs * 1.08, sz);
      snow.scale.set(1.1, 0.55, 0.95);
      group.add(snow);
      snowMeshes.push(snow);
    });
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.25);
    group.add(wetBaseRing);
  }

  // Diegetic thin health bar shown only when damaged
  const hpBarGroup = new THREE.Group();
  hpBarGroup.position.set(0, kind === 'tower' ? 3.2 + (stackLevel - 1) * 1.05 : 2.35 + (stackLevel - 1) * 0.65, 0);
  hpBarGroup.visible = false;
  const barBg = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 0.14),
    new THREE.MeshBasicMaterial({ color: 0x1c1917, transparent: true, opacity: 0.72, side: THREE.DoubleSide }),
  );
  const hpBarFill = new THREE.Mesh(
    new THREE.PlaneGeometry(1.08, 0.08),
    new THREE.MeshBasicMaterial({ color: 0x4ade80, side: THREE.DoubleSide }),
  );
  hpBarFill.position.z = 0.01;
  hpBarGroup.add(barBg, hpBarFill);
  group.add(hpBarGroup);

  return {
    group,
    turretHead,
    flagMesh,
    grassGroup,
    lanternLight,
    wetSandMat,
    wetSandDarkMat,
    wetUniforms,
    wetMaterials: wetMaterials.length > 0 ? wetMaterials : undefined,
    wetBaseRing,
    meltAttachments: meltAttachments.length > 0 ? meltAttachments : undefined,
    snowMeshes: snowMeshes.length > 0 ? snowMeshes : undefined,
    hpBarFill,
    hpBarGroup,
  };
}

// Smooth articulated Crab actor (3 variants)
export interface CrabVisual {
  group: THREE.Group;
  claws: THREE.Group[];
  legs: THREE.Mesh[];
  shellMat: THREE.MeshStandardMaterial;
  baseHex: number;
  wetHex: number;
  baseRoughness: number;
}

export function createCrabMesh(kind: CrabKind, mats: SharedMaterials): CrabVisual {
  const group = new THREE.Group();
  const baseShellMat =
    kind === 'king' ? mats.crabKingShell : kind === 'claw' ? mats.crabClawShell : mats.crabScoutShell;
  const shellMat = baseShellMat.clone();
  const baseHex = shellMat.color.getHex();
  const wetHex = shellMat.color.clone().multiplyScalar(0.68).getHex();
  const baseRoughness = shellMat.roughness;
  const scale = kind === 'king' ? 1.52 : kind === 'claw' ? 1.15 : 0.85;

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 12), shellMat);
  body.scale.set(1.26, 0.56, 0.92);
  body.position.y = 0.34;
  body.castShadow = true;
  group.add(body);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8), mats.crabBelly);
  belly.scale.set(1.12, 0.32, 0.82);
  belly.position.y = 0.22;
  group.add(belly);

  for (const sx of [-0.18, 0.18]) {
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.22, 8), shellMat);
    stalk.position.set(sx, 0.56, -0.28);
    stalk.rotation.x = -0.25;
    group.add(stalk);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), mats.crabEyeWhite);
    eye.position.set(sx, 0.67, -0.32);
    group.add(eye);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), mats.crabPupil);
    pupil.position.set(sx, 0.67, -0.37);
    group.add(pupil);
  }

  if (kind === 'king') {
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.24, 8), mats.gold);
    crown.position.set(0, 0.68, -0.05);
    group.add(crown);
  }

  const claws: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    const cGroup = new THREE.Group();
    cGroup.position.set(side * 0.56, 0.32, -0.26);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.36, 8), shellMat);
    arm.rotation.z = side * 0.85;
    arm.rotation.x = -0.4;
    cGroup.add(arm);

    const pincer = new THREE.Mesh(
      new THREE.SphereGeometry(kind === 'claw' ? 0.24 : 0.18, 12, 10),
      shellMat,
    );
    pincer.scale.set(1.1, 0.72, 1.2);
    pincer.position.set(side * 0.2, 0.08, -0.24);
    pincer.castShadow = true;
    cGroup.add(pincer);
    group.add(cGroup);
    claws.push(cGroup);
  }

  const legs: THREE.Mesh[] = [];
  const legGeo = new THREE.CylinderGeometry(0.04, 0.025, 0.42, 6);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const leg = new THREE.Mesh(legGeo, shellMat);
      leg.position.set(side * 0.52, 0.18, -0.14 + i * 0.22);
      leg.rotation.z = side * 1.15;
      leg.rotation.y = (i - 1) * 0.28 * side;
      group.add(leg);
      legs.push(leg);
    }
  }

  group.scale.setScalar(scale);
  return { group, claws, legs, shellMat, baseHex, wetHex, baseRoughness };
}

// Collectible Coastal Treasures
export function createCollectibleMesh(
  kind: CollectibleKind,
  mats: SharedMaterials,
): THREE.Group {
  const g = new THREE.Group();
  if (kind === 'coin') {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.11, 20), mats.gold);
    disc.rotation.x = Math.PI / 2;
    disc.position.y = 0.5;
    disc.castShadow = true;
    g.add(disc);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.045, 10, 20), mats.brass);
    rim.position.y = 0.5;
    g.add(rim);
  } else if (kind === 'pearl') {
    const lower = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), mats.shellPink);
    lower.position.y = 0.46;
    g.add(lower);
    const upper = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.shellPink);
    upper.position.set(0, 0.52, -0.18);
    upper.rotation.x = -0.9;
    g.add(upper);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), mats.pearl);
    orb.position.y = 0.5;
    g.add(orb);
  } else if (kind === 'starfish') {
    const star = new THREE.Group();
    star.position.y = 0.55;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const arm = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.56, 8), mats.gold);
      arm.position.set(Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0);
      arm.rotation.z = a - Math.PI / 2;
      star.add(arm);
    }
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), mats.pearl);
    star.add(core);
    g.add(star);
  } else {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.62, 14), mats.glassBottle);
    body.position.y = 0.46;
    g.add(body);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.26, 12), mats.glassBottle);
    neck.position.y = 0.88;
    g.add(neck);
    const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.14, 10), mats.wood);
    cork.position.y = 1.04;
    g.add(cork);
    const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.42, 8), mats.sandCastle);
    scroll.position.y = 0.46;
    scroll.rotation.z = 0.25;
    g.add(scroll);
  }

  const ring = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.56, 24), mats.collectibleRing);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.06;
  g.add(ring);

  const hitProxy = new THREE.Mesh(new THREE.SphereGeometry(0.95, 8, 8), mats.hiddenProxy);
  hitProxy.position.y = 0.55;
  g.add(hitProxy);

  return g;
}

// Smooth Curved Palm Tree with arched alpha-cutout feathered fronds
export interface PalmVisual {
  group: THREE.Group;
  crown: THREE.Group;
  fronds: THREE.Group[];
  wetMaterials: WetPropMaterial[];
}

export function createPalmTree(mats: SharedMaterials, scale = 1, blossom = false): PalmVisual {
  void blossom;
  const group = new THREE.Group();
  const wetMaterials: WetPropMaterial[] = [];
  const trackWet = (base: THREE.MeshStandardMaterial, factor: number, wetRough: number) => {
    const mat = base.clone();
    wetMaterials.push({
      mat,
      baseHex: mat.color.getHex(),
      wetHex: mat.color.clone().multiplyScalar(factor).getHex(),
      baseRoughness: mat.roughness,
      wetRoughness: wetRough,
    });
    return mat;
  };
  const trunkMat = trackWet(mats.wood, 0.54, 0.82);
  const ringMat = trackWet(mats.sandDark, 0.58, 0.86);
  const frondMat = trackWet(mats.palmFrondMat, 0.66, 0.78);

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.32, 1.5, 0.08),
    new THREE.Vector3(0.76, 3.0, 0.14),
    new THREE.Vector3(1.18, 4.45, 0.04),
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.21, 12, false), trunkMat);
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  group.add(trunk);

  // Subtle bark collar rings tapering upward along trunk
  for (let i = 1; i <= 6; i++) {
    const pt = curve.getPoint(i / 7);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.22 - i * 0.012, 0.042, 8, 14),
      ringMat,
    );
    ring.position.copy(pt);
    ring.rotation.x = Math.PI / 2 - 0.14;
    group.add(ring);
  }

  const tip = curve.getPoint(1);
  const crown = new THREE.Group();
  crown.position.copy(tip);
  group.add(crown);

  // Small cluster of coconuts
  for (let c = 0; c < 3; c++) {
    const a = (c / 3) * Math.PI * 2;
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), ringMat);
    nut.position.set(Math.cos(a) * 0.22, -0.14, Math.sin(a) * 0.22);
    crown.add(nut);
  }

  const fronds: THREE.Group[] = [];
  const frondGeo = createCurvedPalmFrondGeo(2.65, 1.28);
  // Two natural tiers (upper sunlit arch + lower wider droop)
  const tiers: Array<{ count: number; pitch: number; yOff: number; scale: number; phase: number }> = [
    { count: 5, pitch: 0.24, yOff: 0.12, scale: 0.92, phase: 0.35 },
    { count: 6, pitch: -0.08, yOff: -0.02, scale: 1.06, phase: 0 },
  ];
  tiers.forEach((tier) => {
    for (let i = 0; i < tier.count; i++) {
      const a = (i / tier.count) * Math.PI * 2 + tier.phase;
      const pivot = new THREE.Group();
      pivot.position.y = tier.yOff;
      pivot.rotation.y = a;
      pivot.rotation.z = tier.pitch;

      const frond = new THREE.Mesh(frondGeo, frondMat);
      frond.scale.setScalar(tier.scale);
      frond.castShadow = true;
      frond.receiveShadow = true;
      pivot.add(frond);

      crown.add(pivot);
      fronds.push(pivot);
    }
  });

  group.scale.setScalar(scale);
  return { group, crown, fronds, wetMaterials };
}

// Coastal Shrub with curved woody twigs & layered alpha-cutout leaf cards
export function createCoastalShrubMesh(
  mats: SharedMaterials,
  scale = 1,
): { group: THREE.Group; wetMaterials: WetPropMaterial[]; snowMeshes: THREE.Mesh[] } {
  const g = new THREE.Group();
  const wetMaterials: WetPropMaterial[] = [];
  const snowMeshes: THREE.Mesh[] = [];
  const trackWet = (base: THREE.MeshStandardMaterial, factor: number, wetRough: number) => {
    const mat = base.clone();
    wetMaterials.push({
      mat,
      baseHex: mat.color.getHex(),
      wetHex: mat.color.clone().multiplyScalar(factor).getHex(),
      baseRoughness: mat.roughness,
      wetRoughness: wetRough,
    });
    return mat;
  };
  const twigMat = trackWet(mats.wood, 0.52, 0.82);
  const leafMat = trackWet(mats.shrubLeafMat, 0.64, 0.78);

  const cardGeo = new THREE.PlaneGeometry(1.18, 1.06, 2, 2);
  const pos = cardGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, -(x * x + y * y) * 0.28);
  }
  cardGeo.computeVertexNormals();

  // Subtle branching woody base
  for (let b = 0; b < 3; b++) {
    const a = (b / 3) * Math.PI * 2;
    const twigCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(Math.cos(a) * 0.22, 0.28, Math.sin(a) * 0.22),
      new THREE.Vector3(Math.cos(a) * 0.42, 0.48, Math.sin(a) * 0.42),
    ]);
    const twig = new THREE.Mesh(new THREE.TubeGeometry(twigCurve, 6, 0.045, 6, false), twigMat);
    g.add(twig);
  }

  // 6 overlapping soft angled leaf cluster cards + horizontal crown cap for top-down fullness
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.25;
    const card = new THREE.Mesh(cardGeo, leafMat);
    const rad = i < 4 ? 0.34 : 0.08;
    const y = i < 4 ? 0.42 : 0.62;
    card.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
    card.rotation.set(-0.35 + (i % 2) * 0.28, a, (i % 3 - 1) * 0.16);
    card.scale.setScalar(0.84 + (i % 2) * 0.18);
    card.castShadow = true;
    card.receiveShadow = true;
    g.add(card);
  }
  const topCap = new THREE.Mesh(cardGeo, leafMat);
  topCap.position.set(0, 0.66, 0);
  topCap.rotation.set(-Math.PI / 2 + 0.18, 0.5, 0);
  topCap.scale.setScalar(0.95);
  topCap.castShadow = true;
  topCap.receiveShadow = true;
  g.add(topCap);

  // Subtle grounding contact shadow under shrub
  g.add(createContactShadowDisc(mats.wetRingAlpha, 0.86, 0.8, 0.24));

  const snow = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.44),
    mats.snowCap,
  );
  snow.position.y = 0.56;
  snow.scale.set(1.25, 0.52, 1.15);
  g.add(snow);
  snowMeshes.push(snow);

  g.scale.setScalar(scale);
  return { group: g, wetMaterials, snowMeshes };
}

// Loose shoreline props that slide, roll, darken when wet & erode under rolling wave impulses
export function createLooseShorePropMesh(
  kind: 'pebble' | 'driftwood' | 'shell',
  mats: SharedMaterials,
  seed = 1,
): { group: THREE.Group; mat: THREE.MeshStandardMaterial; baseHex: number; wetHex: number; baseRoughness: number; wetRoughness: number } {
  const g = new THREE.Group();
  let mat: THREE.MeshStandardMaterial;
  let wetFactor = 0.54;
  let wetRoughness = 0.8;
  if (kind === 'pebble') {
    mat = mats.rock.clone();
    wetFactor = 0.5;
    wetRoughness = 0.74;
    const r = 0.16 + (seed % 3) * 0.05;
    const mesh = new THREE.Mesh(createSmoothRockGeo(r, seed), mat);
    mesh.scale.set(1.28, 0.58, 1.02);
    mesh.position.y = r * 0.42;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);
  } else if (kind === 'driftwood') {
    mat = mats.driftwood.clone();
    wetFactor = 0.48;
    wetRoughness = 0.82;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.38, 0.07, 0.06),
      new THREE.Vector3(-0.08, 0.09, -0.04),
      new THREE.Vector3(0.36, 0.06, 0.04),
    ]);
    const stick = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.058, 8, false), mat);
    stick.castShadow = true;
    stick.receiveShadow = true;
    g.add(stick);
  } else {
    mat = (seed % 2 === 0 ? mats.shellPink : mats.pearl).clone();
    wetFactor = 0.68;
    wetRoughness = 0.68;
    const sh = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 12, 9, 0, Math.PI * 2, 0, Math.PI * 0.58),
      mat,
    );
    sh.scale.set(1.18, 0.56, 1.0);
    sh.position.y = 0.05;
    sh.castShadow = true;
    sh.receiveShadow = true;
    g.add(sh);
  }
  const baseHex = mat.color.getHex();
  const wetHex = mat.color.clone().multiplyScalar(wetFactor).getHex();
  return { group: g, mat, baseHex, wetHex, baseRoughness: mat.roughness, wetRoughness };
}

// Coastal Seagull with smooth articulated hinged flapping wings
export interface SeagullVisual {
  group: THREE.Group;
  wingL: THREE.Group;
  wingR: THREE.Group;
  angle: number;
  radius: number;
  speed: number;
  altitude: number;
  flapPhase: number;
}

export function createSeagullMesh(mats: SharedMaterials): {
  group: THREE.Group;
  wingL: THREE.Group;
  wingR: THREE.Group;
} {
  const group = new THREE.Group();

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.34, 8, 12), mats.gullWhite);
  body.rotation.x = Math.PI / 2;
  group.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), mats.gullWhite);
  head.position.set(0, 0.05, 0.28);
  group.add(head);

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.16, 8), mats.gullBeak);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.03, 0.42);
  group.add(beak);

  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), mats.gullWhite);
  tail.scale.set(1.15, 0.24, 1.65);
  tail.position.set(0, 0.03, -0.32);
  group.add(tail);

  const makeWing = (side: number): THREE.Group => {
    const wg = new THREE.Group();
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), mats.gullWhite);
    inner.scale.set(1.05, 0.12, 0.44);
    inner.position.set(side * 0.24, 0, 0.02);
    inner.rotation.y = side * -0.14;
    wg.add(inner);

    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), mats.gullWingTip);
    tip.scale.set(1.02, 0.1, 0.3);
    tip.position.set(side * 0.56, -0.02, -0.04);
    tip.rotation.y = side * -0.28;
    tip.rotation.z = side * -0.18;
    wg.add(tip);
    return wg;
  };

  const wingL = makeWing(-1);
  wingL.position.set(-0.08, 0.06, 0.02);
  const wingR = makeWing(1);
  wingR.position.set(0.08, 0.06, 0.02);
  group.add(wingL, wingR);

  group.scale.setScalar(1.25);
  return { group, wingL, wingR };
}

// Soft Fluffy Puffy Cloud
export function createCloudMesh(mats: SharedMaterials, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const puffs: Array<[number, number, number, number]> = [
    [0, 0.2, 0, 1.35],
    [-1.1, 0, 0.1, 0.95],
    [1.15, -0.05, -0.08, 1.0],
    [-0.45, -0.2, 0.5, 0.78],
    [0.55, -0.15, -0.45, 0.82],
  ];
  puffs.forEach(([px, py, pz, r]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mats.cloudMat);
    m.position.set(px, py, pz);
    m.scale.set(1.25, 0.68, 0.95);
    g.add(m);
  });
  g.scale.setScalar(scale);
  return g;
}

// Coastal Lighthouse with real sweeping shadow-casting SpotLight across ocean & castle!
export function createLighthouse(
  mats: SharedMaterials,
  isSoftwareGl = false,
): {
  group: THREE.Group;
  beamPivot: THREE.Group;
  beaconLight: THREE.PointLight;
  spotLight: THREE.SpotLight;
  baseRockMat: THREE.MeshStandardMaterial;
  wetMaterials: WetPropMaterial[];
} {
  const group = new THREE.Group();
  const wetMaterials: WetPropMaterial[] = [];
  const trackWet = (base: THREE.MeshStandardMaterial, factor: number, wetRough: number) => {
    const mat = base.clone();
    wetMaterials.push({
      mat,
      baseHex: mat.color.getHex(),
      wetHex: mat.color.clone().multiplyScalar(factor).getHex(),
      baseRoughness: mat.roughness,
      wetRoughness: wetRough,
    });
    return mat;
  };
  const baseAO = createContactShadowDisc(mats.wetRingAlpha, 2.05, 1.92, 0.28);
  baseAO.position.y = 0.08;
  group.add(baseAO);

  const baseRockMat = mats.rock.clone();
  const baseRock = new THREE.Mesh(createSmoothRockGeo(1.55, 19), baseRockMat);
  baseRock.scale.set(1.22, 0.62, 1.15);
  baseRock.position.y = 0.4;
  baseRock.castShadow = true;
  baseRock.receiveShadow = true;
  group.add(baseRock);

  const lowerMat = trackWet(mats.pearl, 0.72, 0.74);
  const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.86, 2.2, 20), lowerMat);
  lower.position.y = 1.9;
  lower.castShadow = true;
  lower.receiveShadow = true;
  group.add(lower);

  const stripeMat = trackWet(mats.coralRed, 0.68, 0.78);
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.64, 0.95, 20), stripeMat);
  stripe.position.y = 3.45;
  stripe.castShadow = true;
  stripe.receiveShadow = true;
  group.add(stripe);

  const upperMat = trackWet(mats.pearl, 0.8, 0.76);
  const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.56, 0.78, 20), upperMat);
  upper.position.y = 4.25;
  upper.castShadow = true;
  upper.receiveShadow = true;
  group.add(upper);

  const galleryMat = trackWet(mats.rock, 0.56, 0.82);
  const gallery = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.6, 0.18, 20), galleryMat);
  gallery.position.y = 4.72;
  gallery.castShadow = true;
  gallery.receiveShadow = true;
  group.add(gallery);

  const lanternRoom = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.58, 16), mats.lanternEmissive);
  lanternRoom.position.y = 5.06;
  group.add(lanternRoom);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.62, 20), mats.coralRed);
  roof.position.y = 5.62;
  roof.castShadow = true;
  group.add(roof);

  const beamPivot = new THREE.Group();
  beamPivot.position.y = 5.06;

  // Soft volumetric glow cone
  const beamGeo = new THREE.ConeGeometry(1.75, 13.5, 16, 1, true);
  beamGeo.rotateX(Math.PI / 2);
  beamGeo.translate(0, 0, 6.75);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xffdf99,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const beamMesh = new THREE.Mesh(beamGeo, beamMat);
  beamMesh.rotation.x = 0.28;
  beamPivot.add(beamMesh);

  // Real sweeping THREE.SpotLight illuminating waves, rocks, and sandcastle with real shadows!
  const spotLight = new THREE.SpotLight(0xffdd9c, 0, 44, 0.44, 0.64, 1.15);
  spotLight.position.set(0, 0, 0.25);
  spotLight.target.position.set(0, -4.6, 14.5);
  spotLight.castShadow = !isSoftwareGl;
  spotLight.shadow.mapSize.width = 512;
  spotLight.shadow.mapSize.height = 512;
  spotLight.shadow.bias = -0.0014;
  spotLight.shadow.camera.near = 1;
  spotLight.shadow.camera.far = 36;
  beamPivot.add(spotLight);
  beamPivot.add(spotLight.target);

  group.add(beamPivot);

  const beaconLight = new THREE.PointLight(0xffcf7a, 0, 14, 1.5);
  beaconLight.position.set(0, 5.1, 0);
  group.add(beaconLight);

  return { group, beamPivot, beaconLight, spotLight, baseRockMat, wetMaterials };
}

// Mini Wooden Sailboat
export function createSailboat(mats: SharedMaterials): {
  group: THREE.Group;
  hullMat: THREE.MeshStandardMaterial;
  sailMat: THREE.MeshStandardMaterial;
  deckMat: THREE.MeshStandardMaterial;
  mastMat: THREE.MeshStandardMaterial;
  sailMesh: THREE.Mesh;
  pennantMesh: THREE.Mesh;
  wetMaterials: WetPropMaterial[];
} {
  const g = new THREE.Group();
  const wetMaterials: WetPropMaterial[] = [];
  const trackWet = (base: THREE.MeshStandardMaterial, factor: number, wetRough: number) => {
    const mat = base.clone();
    wetMaterials.push({
      mat,
      baseHex: mat.color.getHex(),
      wetHex: mat.color.clone().multiplyScalar(factor).getHex(),
      baseRoughness: mat.roughness,
      wetRoughness: wetRough,
    });
    return mat;
  };
  const hullMat = trackWet(mats.wood, 0.5, 0.76);
  const hull = new THREE.Mesh(createBeveledSandBlock(1.05, 0.42, 2.35, 0.34, 0.08), hullMat);
  hull.castShadow = true;
  g.add(hull);
  const deckMat = trackWet(mats.driftwood, 0.54, 0.82);
  const deck = new THREE.Mesh(createBeveledSandBlock(0.84, 0.14, 1.9, 0.25, 0.03), deckMat);
  deck.position.y = 0.36;
  g.add(deck);
  const mastMat = trackWet(mats.wood, 0.58, 0.8);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.06, 2.45, 10), mastMat);
  mast.position.set(0, 1.55, 0.12);
  g.add(mast);
  const sailGeo = new THREE.PlaneGeometry(1.45, 1.95, 5, 6);
  const sPos = sailGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    const x = sPos.getX(i);
    const y = sPos.getY(i);
    // Taper top into graceful curved triangular sail billowing with breeze!
    const t = THREE.MathUtils.clamp((y + 0.975) / 1.95, 0, 1);
    sPos.setX(i, x * (1 - t * 0.88));
    sPos.setZ(i, Math.sin(t * Math.PI) * 0.24);
  }
  sailGeo.computeVertexNormals();
  const sailMat = trackWet(mats.sailWhite, 0.82, 0.86);
  const sailMesh = new THREE.Mesh(sailGeo, sailMat);
  sailMesh.rotation.y = Math.PI / 2;
  sailMesh.position.set(0, 1.65, -0.34);
  sailMesh.castShadow = true;
  g.add(sailMesh);
  const pennantMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.18), mats.flagCoral);
  pennantMesh.position.set(0.22, 2.66, 0.12);
  g.add(pennantMesh);
  g.scale.setScalar(0.85);
  return { group: g, hullMat, sailMat, deckMat, mastMat, sailMesh, pennantMesh, wetMaterials };
}
