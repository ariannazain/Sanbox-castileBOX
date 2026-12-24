import * as THREE from 'three';
import {
  CELL_SIZE,
  DIR_E,
  DIR_N,
  DIR_NE,
  DIR_NW,
  DIR_S,
  DIR_SE,
  DIR_SW,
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
  umbrellaStripeMat: THREE.MeshStandardMaterial;
  wetRingAlpha: THREE.Texture;
  shadowBlobAlpha: THREE.Texture;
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
    vertexColors: true,
    roughness: 0.96,
    metalness: 0.0,
    transparent: true,
    opacity: 0.88,
  });
  const umbrellaStripeMat = new THREE.MeshStandardMaterial({
    map: textures.umbrellaStripeMap,
    roughness: 0.78,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const all = [
    sandCastle, sandDark, sandWet, wood, driftwood, rock, foliage, foliageAlt,
    palmFrondMat, grassTuftMat, shrubLeafMat,
    grass, seaweed, snowCap, coralRed, coralPink, shellPink, pearl, gold,
    starOrange, brass, glassBottle, waterPool, lanternEmissive, flagCoral,
    flagTeal, crabScoutShell, crabClawShell, crabKingShell, crabBelly,
    crabEyeWhite, crabPupil, sailWhite, collectibleRing, hiddenProxy,
    gullWhite, gullWingTip, gullBeak, cloudMat, umbrellaStripeMat,
  ];

  return {
    sandCastle, sandDark, sandWet, wood, driftwood, rock, foliage, foliageAlt,
    palmFrondMat, grassTuftMat, shrubLeafMat,
    grass, seaweed, snowCap, coralRed, coralPink, shellPink, pearl, gold,
    starOrange, brass, glassBottle, waterPool, lanternEmissive, flagCoral,
    flagTeal, crabScoutShell, crabClawShell, crabKingShell, crabBelly,
    crabEyeWhite, crabPupil, sailWhite, collectibleRing, hiddenProxy,
    gullWhite, gullWingTip, gullBeak, cloudMat, umbrellaStripeMat,
    wetRingAlpha: textures.wetRingAlpha,
    shadowBlobAlpha: textures.shadowBlobAlpha,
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

// Stratified coastal limestone boulder (flat grounded base, gentle stepped ledges, zero lumpy sphere feel!)
export function createSmoothRockGeo(radius = 0.6, seed = 1): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(radius, 20, 14);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    // Layered horizontal rock strata + angular fracture planes
    const strata = Math.sin(vy * (8.5 / Math.max(radius, 0.2)) + seed * 1.4) * 0.065;
    const ridgeA = Math.sin(vx * 3.8 + seed * 1.7) * Math.cos(vz * 3.2 - seed * 0.9) * 0.14;
    const ridgeB = Math.sin((vx + vz) * 5.2 + vy * 2.4 + seed * 0.6) * 0.075;
    const k = 1 + strata + ridgeA + ridgeB;
    // Gently flatten the underside so rocks sit solidly embedded in sand
    const ny = vy < 0 ? vy * 0.62 : vy * (0.94 + Math.cos(vx * 2.6 + seed) * 0.08);
    pos.setXYZ(i, vx * k * 1.06, ny * (1 + strata * 0.5), vz * k);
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
  trackFn?: (obj: THREE.Object3D, weight?: number) => void,
  offsetX = 0,
): THREE.Mesh[] {
  const geo = createBeveledSandBlock(size, size * 1.15, size, 0.04, 0.03);
  const out: THREE.Mesh[] = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const m = new THREE.Mesh(geo, mat);
    m.position.set(offsetX + Math.cos(a) * radius, y, Math.sin(a) * radius);
    m.rotation.y = -a;
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    if (trackFn) trackFn(m, 0.92);
    out.push(m);
  }
  return out;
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
  birdWings?: [THREE.Group, THREE.Group];
  fishTail?: THREE.Group;
  turtleFlippers?: [THREE.Group, THREE.Group, THREE.Group, THREE.Group];
  hermitBody?: THREE.Group;
  hermitClaws?: [THREE.Group, THREE.Group];
  insectWings?: [THREE.Group, THREE.Group];
  insectIsDragonfly?: boolean;
  jellyBell?: THREE.Mesh;
  jellyTentacles?: THREE.Mesh[];
  jellyMat?: THREE.MeshStandardMaterial;
  rayWings?: [THREE.Group, THREE.Group];
  clamLid?: THREE.Group;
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
        '#include <common>\nuniform float uWet;\nuniform float uWetHeight;\nuniform float uStain;\nuniform float uErosion;\nuniform float uSeed;\nuniform float uMaxH;\nvarying vec3 vLocalSandPos;',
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
         // Realistic satin-matte damp coastal sand (~0.56 roughness), drying cleanly to soft matte!
         roughnessFactor = mix(roughnessFactor, 0.56, clamp(localWet * 0.88, 0.0, 1.0));`,
      );
  };
  mat.customProgramCacheKey = () => `wet-sand-melt-v11-${maxLocalY.toFixed(1)}-${meltMode.toFixed(0)}`;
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
// Wide sloped foundation + generous overlap fuses adjacent walls/towers/gates into ONE continuous structure!
function addWallWing(
  parent: THREE.Group,
  mats: SharedMaterials,
  sandMat: THREE.MeshStandardMaterial,
  darkSandMat: THREE.MeshStandardMaterial,
  dx: number,
  dz: number,
  wallHeight: number,
  thick = 0.94,
  trackFn?: (obj: THREE.Object3D, weight?: number) => void,
): THREE.Mesh {
  const halfSpan = CELL_SIZE * 0.62; // Deep overlap eliminates cracks/seams between joined blocks!
  const isHorizontal = dx !== 0;
  const w = isHorizontal ? halfSpan : thick;
  const d = isHorizontal ? thick : halfSpan;

  // Wide flared sand apron blends walls smoothly down into the beach & neighboring aprons
  const base = new THREE.Mesh(
    createBeveledSandBlock(w + 0.22, 0.3, d + 0.22, 0.14, 0.08),
    darkSandMat,
  );
  base.position.set(dx * (halfSpan * 0.41), -0.02, dz * (halfSpan * 0.41));
  base.castShadow = true;
  base.receiveShadow = true;
  parent.add(base);

  const wing = new THREE.Mesh(
    createBeveledSandBlock(w, wallHeight, d, 0.12, 0.07),
    sandMat,
  );
  wing.position.set(dx * (halfSpan * 0.42), 0.12, dz * (halfSpan * 0.42));
  wing.castShadow = true;
  wing.receiveShadow = true;
  parent.add(wing);

  // Rounded continuous parapet lip & battlement merlon
  const parapet = new THREE.Mesh(
    createBeveledSandBlock(w + 0.06, 0.12, d + 0.06, 0.06, 0.03),
    sandMat,
  );
  parapet.position.set(dx * (halfSpan * 0.42), wallHeight + 0.08, dz * (halfSpan * 0.42));
  parapet.castShadow = true;
  parent.add(parapet);
  if (trackFn) trackFn(parapet, 0.88);

  const merlon = new THREE.Mesh(
    createBeveledSandBlock(0.32, 0.26, 0.32, 0.06, 0.04),
    sandMat,
  );
  merlon.position.set(dx * (CELL_SIZE * 0.42), wallHeight + 0.16, dz * (CELL_SIZE * 0.42));
  merlon.castShadow = true;
  parent.add(merlon);
  if (trackFn) trackFn(merlon, 0.9);

  const snow = new THREE.Mesh(
    createBeveledSandBlock(w * 0.94, 0.09, d * 0.94, 0.05, 0.02),
    mats.snowCap,
  );
  snow.position.set(dx * (halfSpan * 0.42), wallHeight + 0.18, dz * (halfSpan * 0.42));
  parent.add(snow);
  if (trackFn) trackFn(snow, 0.92);
  return snow;
}

// Helper: add a continuous diagonal wall wing connecting NE / SE / SW / NW neighbors!
function addDiagonalWallWing(
  parent: THREE.Group,
  mats: SharedMaterials,
  sandMat: THREE.MeshStandardMaterial,
  darkSandMat: THREE.MeshStandardMaterial,
  dx: number,
  dz: number,
  wallHeight: number,
  thick = 0.82,
  trackFn?: (obj: THREE.Object3D, weight?: number) => void,
): THREE.Mesh {
  const diagLen = CELL_SIZE * 0.86;
  const angle = Math.atan2(dx, dz);
  const pivot = new THREE.Group();
  pivot.rotation.y = angle;

  const base = new THREE.Mesh(
    createBeveledSandBlock(thick + 0.18, 0.3, diagLen, 0.12, 0.08),
    darkSandMat,
  );
  base.position.set(0, -0.02, diagLen * 0.44);
  base.castShadow = true;
  base.receiveShadow = true;
  pivot.add(base);

  const wing = new THREE.Mesh(
    createBeveledSandBlock(thick, wallHeight, diagLen, 0.1, 0.06),
    sandMat,
  );
  wing.position.set(0, 0.12, diagLen * 0.44);
  wing.castShadow = true;
  wing.receiveShadow = true;
  pivot.add(wing);

  const snow = new THREE.Mesh(
    createBeveledSandBlock(thick * 0.9, 0.09, diagLen * 0.92, 0.04, 0.02),
    mats.snowCap,
  );
  snow.position.set(0, wallHeight + 0.15, diagLen * 0.44);
  pivot.add(snow);
  if (trackFn) trackFn(snow, 0.9);

  parent.add(pivot);
  return snow;
}

// Helper: TRUE hollow concave wooden boat hull with curved sheer, keel taper & open cockpit well!
function createRowboatHullGeo(len = 2.05, width = 0.92, depth = 0.36): THREE.BufferGeometry {
  const outer = new THREE.Shape();
  outer.moveTo(0, len * 0.52);
  outer.quadraticCurveTo(width * 0.58, len * 0.24, width * 0.49, -len * 0.35);
  outer.quadraticCurveTo(width * 0.38, -len * 0.5, 0, -len * 0.5);
  outer.quadraticCurveTo(-width * 0.38, -len * 0.5, -width * 0.49, -len * 0.35);
  outer.quadraticCurveTo(-width * 0.58, len * 0.24, 0, len * 0.52);

  // Inner carved hull cavity so boats look like real vessels instead of solid wooden blocks!
  const thickness = Math.max(0.06, width * 0.085);
  const inner = new THREE.Path();
  inner.moveTo(0, len * 0.52 - thickness * 1.6);
  inner.quadraticCurveTo(width * 0.58 - thickness * 1.25, len * 0.24, width * 0.49 - thickness, -len * 0.35 + thickness * 0.6);
  inner.quadraticCurveTo(width * 0.38 - thickness, -len * 0.5 + thickness, 0, -len * 0.5 + thickness);
  inner.quadraticCurveTo(-width * 0.38 + thickness, -len * 0.5 + thickness, -width * 0.49 + thickness, -len * 0.35 + thickness * 0.6);
  inner.quadraticCurveTo(-width * 0.58 + thickness * 1.25, len * 0.24, 0, len * 0.52 - thickness * 1.6);
  outer.holes.push(inner);

  const wallGeo = new THREE.ExtrudeGeometry(outer, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.025,
    bevelSegments: 2,
    curveSegments: 16,
  });
  wallGeo.rotateX(-Math.PI / 2);

  // Solid tapered bottom floor plate
  const botShape = new THREE.Shape();
  botShape.moveTo(0, len * 0.48);
  botShape.quadraticCurveTo(width * 0.54, len * 0.22, width * 0.46, -len * 0.34);
  botShape.quadraticCurveTo(width * 0.34, -len * 0.47, 0, -len * 0.47);
  botShape.quadraticCurveTo(-width * 0.34, -len * 0.47, -width * 0.46, -len * 0.34);
  botShape.quadraticCurveTo(-width * 0.54, len * 0.22, 0, len * 0.48);
  const botGeo = new THREE.ExtrudeGeometry(botShape, {
    depth: Math.max(0.055, depth * 0.22),
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 14,
  });
  botGeo.rotateX(-Math.PI / 2);

  // Apply curved sheer line & keel pinch identically to walls + bottom
  const applyHullShape = (geo: THREE.BufferGeometry) => {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const keelT = THREE.MathUtils.clamp(y / depth, 0, 1);
      const taper = 0.64 + keelT * 0.36;
      const bowCurve = Math.pow(Math.max(0, z / (len * 0.52)), 2.0) * 0.16;
      const sternCurve = Math.pow(Math.max(0, -z / (len * 0.5)), 2.0) * 0.08;
      pos.setX(i, x * taper);
      pos.setY(i, y + (bowCurve + sternCurve) * (0.45 + keelT * 0.55));
    }
    geo.computeVertexNormals();
  };
  applyHullShape(wallGeo);
  applyHullShape(botGeo);

  // Merge non-indexed positions/normals/uvs cleanly
  const wNI = wallGeo.index ? wallGeo.toNonIndexed() : wallGeo;
  const bNI = botGeo.index ? botGeo.toNonIndexed() : botGeo;
  const wPos = wNI.attributes.position.array as Float32Array;
  const bPos = bNI.attributes.position.array as Float32Array;
  const wNorm = wNI.attributes.normal.array as Float32Array;
  const bNorm = bNI.attributes.normal.array as Float32Array;
  const wUv = wNI.attributes.uv.array as Float32Array;
  const bUv = bNI.attributes.uv.array as Float32Array;

  const mergedPos = new Float32Array(wPos.length + bPos.length);
  mergedPos.set(wPos, 0);
  mergedPos.set(bPos, wPos.length);
  const mergedNorm = new Float32Array(wNorm.length + bNorm.length);
  mergedNorm.set(wNorm, 0);
  mergedNorm.set(bNorm, wNorm.length);
  const mergedUv = new Float32Array(wUv.length + bUv.length);
  mergedUv.set(wUv, 0);
  mergedUv.set(bUv, wUv.length);

  wallGeo.dispose();
  botGeo.dispose();
  if (wNI !== wallGeo) wNI.dispose();
  if (bNI !== botGeo) bNI.dispose();

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(mergedPos, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(mergedNorm, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(mergedUv, 2));
  return merged;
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
  let birdWings: [THREE.Group, THREE.Group] | undefined;
  let fishTail: THREE.Group | undefined;
  let turtleFlippers: [THREE.Group, THREE.Group, THREE.Group, THREE.Group] | undefined;
  let hermitBody: THREE.Group | undefined;
  let hermitClaws: [THREE.Group, THREE.Group] | undefined;
  let insectWings: [THREE.Group, THREE.Group] | undefined;
  let insectIsDragonfly: boolean | undefined;
  let jellyBell: THREE.Mesh | undefined;
  let jellyTentacles: THREE.Mesh[] | undefined;
  let jellyMat: THREE.MeshStandardMaterial | undefined;
  let rayWings: [THREE.Group, THREE.Group] | undefined;
  let clamLid: THREE.Group | undefined;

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
    kind === 'castle_gate' ||
    kind === 'castle_bridge' ||
    kind === 'castle_fort' ||
    kind === 'turret' ||
    kind === 'breakwater' ||
    kind === 'flag' ||
    kind === 'shell' ||
    kind === 'starfish';

  const maxLocalY =
    kind === 'castle_fort'
      ? 2.8
      : kind === 'tower'
        ? 2.2 + (stackLevel - 1) * 1.05
        : kind === 'castle_gate'
          ? 2.1 + (stackLevel - 1) * 0.7
          : kind === 'castle_bridge'
            ? 1.45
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
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, kind === 'castle_fort' ? 1.72 : 1.38);
    group.add(wetBaseRing);
  }
  const activeSandMat = wetSandMat || mats.sandCastle;
  const activeSandDarkMat = wetSandDarkMat || mats.sandDark;
  const activeRockMat =
    kind === 'rockprop' || kind === 'breakwater' || kind === 'lantern' || kind === 'coral'
      ? registerWetProp(mats.rock, 0.48, 0.28)
      : mats.rock;
  const activeDriftwoodMat =
    kind === 'driftwood' ? registerWetProp(mats.driftwood, 0.48, 0.34) : mats.driftwood;
  const activeGrassMat =
    kind === 'grass' || kind === 'bush' ? registerWetProp(mats.grassTuftMat, 0.62, 0.38) : mats.grassTuftMat;
  const activeShellMat =
    kind === 'shell' || kind === 'turret' || kind === 'driftwood'
      ? registerWetProp(mats.shellPink, 0.64, 0.26)
      : mats.shellPink;
  const activeStarMat =
    kind === 'starfish' ? registerWetProp(mats.starOrange, 0.58, 0.32) : mats.starOrange;
  const activeWoodMat =
    kind === 'flag' ||
    kind === 'lantern' ||
    kind === 'breakwater' ||
    kind === 'pier_deck' ||
    kind === 'boat' ||
    kind === 'fishing_boat' ||
    kind === 'umbrella' ||
    kind === 'castle_gate' ||
    kind === 'tree'
      ? registerWetProp(mats.wood, 0.52, 0.34)
      : mats.wood;

  const hasN = (mask & DIR_N) !== 0;
  const hasE = (mask & DIR_E) !== 0;
  const hasS = (mask & DIR_S) !== 0;
  const hasW = (mask & DIR_W) !== 0;
  const hasNE = (mask & DIR_NE) !== 0;
  const hasSE = (mask & DIR_SE) !== 0;
  const hasSW = (mask & DIR_SW) !== 0;
  const hasNW = (mask & DIR_NW) !== 0;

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

    // Connected seamless wings extending to neighbors (horizontal, vertical & diagonal!)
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
    if (hasNE) {
      const s = addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, 1, -1, height);
      trackMeltPart(s, 0.88);
      snowMeshes.push(s);
    }
    if (hasSE) {
      const s = addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, 1, 1, height);
      trackMeltPart(s, 0.88);
      snowMeshes.push(s);
    }
    if (hasSW) {
      const s = addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, -1, 1, height);
      trackMeltPart(s, 0.88);
      snowMeshes.push(s);
    }
    if (hasNW) {
      const s = addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, -1, -1, height);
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
        trackMeltPart(m, 0.88);
      }
      trackMeltPart(shoulder, 0.82);
    } else if (isCornerOrEnd || stackLevel >= 2) {
      addCircularMerlons(group, activeSandMat, 0.46, height + 0.16, 6, 0.16, trackMeltPart);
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
    if (hasNE) {
      const s = addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, 1, -1, bridgeH, 0.74);
      trackMeltPart(s, 0.72);
      snowMeshes.push(s);
    }
    if (hasSE) {
      const s = addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, 1, 1, bridgeH, 0.74);
      trackMeltPart(s, 0.72);
      snowMeshes.push(s);
    }
    if (hasSW) {
      const s = addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, -1, 1, bridgeH, 0.74);
      trackMeltPart(s, 0.72);
      snowMeshes.push(s);
    }
    if (hasNW) {
      const s = addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, -1, -1, bridgeH, 0.74);
      trackMeltPart(s, 0.72);
      snowMeshes.push(s);
    }

    addCircularMerlons(group, activeSandMat, topR * 0.96, height + 0.1, 7, 0.18, trackMeltPart);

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
    const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.68, 0.34, 18), activeSandMat);
    mound.position.y = 0.17;
    mound.castShadow = true;
    mound.receiveShadow = true;
    group.add(mound);

    // Rope-wrapped collar & wooden base stake reinforcement
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.032, 8, 14), registerWetProp(mats.sandDark, 0.62, 0.85));
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.34;
    group.add(collar);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.068, 2.34, 12), activeWoodMat);
    pole.position.y = 1.27;
    pole.castShadow = true;
    group.add(pole);
    trackMeltPart(pole, 0.36);

    const upperTie = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.016, 6, 10), mats.brass);
    upperTie.rotation.x = Math.PI / 2;
    upperTie.position.y = 2.24;
    group.add(upperTie);
    trackMeltPart(upperTie, 0.36);

    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), mats.gold);
    knob.position.y = 2.45;
    group.add(knob);
    trackMeltPart(knob, 0.36);

    const fGeo = new THREE.PlaneGeometry(1.04, 0.54, 10, 3);
    const fp = fGeo.attributes.position;
    for (let i = 0; i < fp.count; i++) {
      const fx = fp.getX(i) + 0.52;
      const taper = 1 - Math.max(0, fx / 1.04) * 0.24;
      fp.setY(i, fp.getY(i) * taper);
    }
    fGeo.computeVertexNormals();
    fGeo.translate(0.52, 0, 0);
    flagMesh = new THREE.Mesh(fGeo, mats.flagCoral);
    flagMesh.position.set(0, 2.06, 0);
    flagMesh.castShadow = true;
    group.add(flagMesh);
    trackMeltPart(flagMesh, 0.36);
  } else if (kind === 'shell') {
    const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.88, 0.18, 20), activeSandMat);
    mound.position.y = 0.09;
    mound.receiveShadow = true;
    group.add(mound);

    // Lower scalloped valve resting slightly open in sand
    const lowShell = new THREE.Mesh(new THREE.SphereGeometry(0.45, 20, 12, 0, Math.PI), activeShellMat);
    lowShell.scale.set(1.05, 0.42, 0.96);
    lowShell.position.set(0, 0.19, 0.04);
    lowShell.rotation.x = Math.PI * 0.5 + 0.16;
    lowShell.castShadow = true;
    lowShell.receiveShadow = true;
    group.add(lowShell);
    trackMeltPart(lowShell, 0.28);

    // Upper scalloped fluted valve
    const bigShell = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 12, 0, Math.PI), activeShellMat);
    bigShell.position.set(0, 0.23, -0.06);
    bigShell.rotation.x = -0.34;
    bigShell.castShadow = true;
    bigShell.receiveShadow = true;
    group.add(bigShell);
    trackMeltPart(bigShell, 0.28);

    const innerPearl = new THREE.Mesh(new THREE.SphereGeometry(0.165, 18, 16), mats.pearl);
    innerPearl.position.set(0, 0.33, 0.07);
    innerPearl.castShadow = true;
    group.add(innerPearl);
    trackMeltPart(innerPearl, 0.28);

    // Spiral conch shell nestled beside main clam
    const conchCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.46, 0.18, 0.26),
      new THREE.Vector3(-0.38, 0.25, 0.2),
      new THREE.Vector3(-0.28, 0.23, 0.24),
    ]);
    const conch = new THREE.Mesh(new THREE.TubeGeometry(conchCurve, 8, 0.085, 8, false), mats.coralPink);
    conch.castShadow = true;
    group.add(conch);
    trackMeltPart(conch, 0.24);
    const conchTip = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.18, 8), mats.coralPink);
    conchTip.position.set(-0.54, 0.18, 0.28);
    conchTip.rotation.z = Math.PI * 0.48;
    group.add(conchTip);
    trackMeltPart(conchTip, 0.24);

    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 1.4 - 0.7;
      const cCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(Math.sin(a) * 0.12, 0.22, Math.cos(a) * 0.12),
        new THREE.Vector3(Math.sin(a) * 0.22, 0.44, Math.cos(a) * 0.22),
      ]);
      const branch = new THREE.Mesh(
        new THREE.TubeGeometry(cCurve, 8, 0.062, 8, false),
        i === 1 ? mats.coralPink : mats.coralRed,
      );
      branch.position.set(Math.sin(a) * 0.36, 0.16, Math.cos(a) * 0.28);
      branch.castShadow = true;
      group.add(branch);
      trackMeltPart(branch, 0.28);
    }
  } else if (kind === 'starfish') {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.9, 0.14, 20), activeSandMat);
    pad.position.y = 0.07;
    pad.receiveShadow = true;
    group.add(pad);

    // Small resting coastal pebble next to the starfish
    const peb = new THREE.Mesh(createSmoothRockGeo(0.14, 19), activeRockMat);
    peb.scale.set(1.2, 0.55, 0.95);
    peb.position.set(0.46, 0.14, -0.34);
    peb.castShadow = true;
    group.add(peb);

    const starGroup = new THREE.Group();
    starGroup.position.y = 0.18;
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), activeStarMat);
    center.scale.set(1, 0.48, 1);
    center.castShadow = true;
    starGroup.add(center);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const arm = new THREE.Mesh(new THREE.ConeGeometry(0.145, 0.64, 12), activeStarMat);
      arm.position.set(Math.cos(a) * 0.34, 0, Math.sin(a) * 0.34);
      arm.rotation.z = -Math.PI / 2;
      arm.rotation.y = -a;
      arm.scale.set(0.55, 1, 1);
      arm.castShadow = true;
      starGroup.add(arm);

      // Raised dorsal ridge bumps for tactile realism
      for (let d = 1; d <= 3; d++) {
        const dist = 0.12 + d * 0.12;
        const stud = new THREE.Mesh(new THREE.SphereGeometry(0.028 - d * 0.004, 6, 6), mats.pearl);
        stud.position.set(Math.cos(a) * dist, 0.075 - d * 0.012, Math.sin(a) * dist);
        starGroup.add(stud);
      }
    }
    group.add(starGroup);
    trackMeltPart(starGroup, 0.26);
  } else if (kind === 'lantern') {
    const base = new THREE.Mesh(createSmoothRockGeo(0.46, 23), activeRockMat);
    base.scale.set(1.12, 0.48, 1.05);
    base.position.y = 0.14;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    // Base collar stones
    for (let s = 0; s < 3; s++) {
      const sa = (s / 3) * Math.PI * 2 + 0.5;
      const st = new THREE.Mesh(createSmoothRockGeo(0.16, 40 + s), activeRockMat);
      st.scale.set(1.15, 0.58, 0.95);
      st.position.set(Math.cos(sa) * 0.34, 0.1, Math.sin(sa) * 0.34);
      st.castShadow = true;
      group.add(st);
    }

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.098, 1.56, 10), activeWoodMat);
    post.position.y = 0.96;
    post.castShadow = true;
    post.receiveShadow = true;
    group.add(post);

    const arm = new THREE.Mesh(createBeveledSandBlock(0.58, 0.085, 0.1, 0.02, 0.015), activeWoodMat);
    arm.position.set(0.2, 1.66, 0);
    arm.castShadow = true;
    group.add(arm);

    // Angled wooden brace strut supporting the hanging arm
    const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.46, 8), activeWoodMat);
    brace.position.set(0.14, 1.48, 0);
    brace.rotation.z = -0.68;
    brace.castShadow = true;
    group.add(brace);

    // Short brass hanging chain link
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.12, 6), mats.brass);
    chain.position.set(0.4, 1.58, 0);
    group.add(chain);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.23, 0.16, 8), mats.brass);
    cap.position.set(0.4, 1.52, 0);
    cap.castShadow = true;
    group.add(cap);

    const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 1), mats.lanternEmissive);
    bulb.position.set(0.4, 1.33, 0);
    group.add(bulb);

    // Four vertical brass cage ribs framing the glowing core
    for (let c = 0; c < 4; c++) {
      const ca = (c / 4) * Math.PI * 2 + Math.PI * 0.25;
      const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 6), mats.brass);
      rib.position.set(0.4 + Math.cos(ca) * 0.145, 1.33, Math.sin(ca) * 0.145);
      group.add(rib);
    }
    const bottomPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.11, 0.06, 8), mats.brass);
    bottomPlate.position.set(0.4, 1.15, 0);
    bottomPlate.castShadow = true;
    group.add(bottomPlate);

    lanternLight = new THREE.PointLight(0xffb454, 0, 8.5, 1.7);
    lanternLight.position.set(0.4, 1.36, 0);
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

    // Secondary root fork & mossy weathered patches
    const rootCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.46, 0.22, 0.02),
      new THREE.Vector3(0.68, 0.42, 0.22),
      new THREE.Vector3(0.84, 0.36, 0.36),
    ]);
    const root = new THREE.Mesh(new THREE.TubeGeometry(rootCurve, 8, 0.055, 7, false), activeDriftwoodMat);
    root.castShadow = true;
    group.add(root);
    for (let mIdx = 0; mIdx < 2; mIdx++) {
      const moss = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 8, 6),
        registerWetProp(mats.foliage, 0.52, 0.9),
      );
      moss.scale.set(1.4, 0.38, 1.0);
      moss.position.set(-0.26 + mIdx * 0.46, 0.34, mIdx === 0 ? 0.02 : -0.04);
      group.add(moss);
    }

    for (let i = 0; i < 3; i++) {
      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), activeShellMat);
      sh.position.set(-0.35 + i * 0.36, 0.14, 0.28 - i * 0.05);
      sh.scale.set(1.15, 0.72, 1.0);
      sh.castShadow = true;
      group.add(sh);
    }
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.18);
    group.add(wetBaseRing);
  } else if (kind === 'castle_gate') {
    const h = 1.85 + (stackLevel - 1) * 0.62;
    const base = new THREE.Mesh(
      createBeveledSandBlock(1.92, 0.24, 1.32, 0.16, 0.05),
      activeSandDarkMat,
    );
    base.position.y = 0;
    base.receiveShadow = true;
    group.add(base);

    for (const sx of [-0.62, 0.62]) {
      const flank = new THREE.Mesh(
        createSculptedTowerGeo(0.46, 0.38, h),
        activeSandMat,
      );
      flank.position.set(sx, 0.08, 0);
      flank.castShadow = true;
      flank.receiveShadow = true;
      group.add(flank);
      addCircularMerlons(group, activeSandMat, 0.34, h + 0.08, 5, 0.13, trackMeltPart, sx);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.56, 14), mats.coralRed);
      cone.position.set(sx, h + 0.36, 0);
      cone.castShadow = true;
      group.add(cone);
      trackMeltPart(cone, 0.92);
    }

    const lintel = new THREE.Mesh(
      createBeveledSandBlock(1.16, 0.56, 0.82, 0.1, 0.06),
      activeSandMat,
    );
    lintel.position.set(0, h - 0.62, 0);
    lintel.castShadow = true;
    lintel.receiveShadow = true;
    group.add(lintel);
    trackMeltPart(lintel, 0.86);

    // Dark recessed arch portal & wooden portcullis bars
    const portal = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.32, 0.56, 6, 12),
      activeWoodMat,
    );
    portal.scale.set(1.0, 1.0, 0.36);
    portal.position.set(0, 0.52, 0.22);
    group.add(portal);
    trackMeltPart(portal, 0.65);
    for (let b = -2; b <= 2; b++) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.82, 6), mats.brass);
      bar.position.set(b * 0.11, 0.54, 0.36);
      group.add(bar);
      trackMeltPart(bar, 0.68);
    }

    const bridgeH = Math.min(h * 0.6, 1.35);
    if (hasN) addWallWing(group, mats, activeSandMat, activeSandDarkMat, 0, -1, bridgeH, 0.82, trackMeltPart);
    if (hasE) addWallWing(group, mats, activeSandMat, activeSandDarkMat, 1, 0, bridgeH, 0.82, trackMeltPart);
    if (hasS) addWallWing(group, mats, activeSandMat, activeSandDarkMat, 0, 1, bridgeH, 0.82, trackMeltPart);
    if (hasW) addWallWing(group, mats, activeSandMat, activeSandDarkMat, -1, 0, bridgeH, 0.82, trackMeltPart);
    if (hasNE) addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, 1, -1, bridgeH, 0.74, trackMeltPart);
    if (hasSE) addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, 1, 1, bridgeH, 0.74, trackMeltPart);
    if (hasSW) addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, -1, 1, bridgeH, 0.74, trackMeltPart);
    if (hasNW) addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, -1, -1, bridgeH, 0.74, trackMeltPart);
  } else if (kind === 'castle_fort') {
    // Grand 4-tower miniature sandcastle citadel
    const plinth = new THREE.Mesh(
      createBeveledSandBlock(2.25, 0.36, 2.25, 0.24, 0.08),
      activeSandDarkMat,
    );
    plinth.position.y = 0;
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    group.add(plinth);

    const courtyard = new THREE.Mesh(
      createBeveledSandBlock(1.76, 1.02, 1.76, 0.16, 0.06),
      activeSandMat,
    );
    courtyard.position.y = 0.28;
    courtyard.castShadow = true;
    courtyard.receiveShadow = true;
    group.add(courtyard);

    const keep = new THREE.Mesh(createSculptedTowerGeo(0.62, 0.48, 1.78), activeSandMat);
    keep.position.y = 0.86;
    keep.castShadow = true;
    keep.receiveShadow = true;
    group.add(keep);

    const keepRoof = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.78, 16), mats.flagTeal);
    keepRoof.position.y = 2.98;
    keepRoof.castShadow = true;
    group.add(keepRoof);
    trackMeltPart(keepRoof, 0.94);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.82, 8), mats.wood);
    pole.position.y = 3.55;
    group.add(pole);
    trackMeltPart(pole, 0.94);
    const fGeo = new THREE.PlaneGeometry(0.64, 0.3, 5, 1);
    fGeo.translate(0.32, 0, 0);
    flagMesh = new THREE.Mesh(fGeo, mats.flagCoral);
    flagMesh.position.set(0, 3.74, 0);
    group.add(flagMesh);
    trackMeltPart(flagMesh, 0.94);

    const corners: Array<[number, number]> = [
      [-0.78, -0.78],
      [0.78, -0.78],
      [0.78, 0.78],
      [-0.78, 0.78],
    ];
    corners.forEach(([cx, cz], idx) => {
      const ct = new THREE.Mesh(createSculptedTowerGeo(0.38, 0.32, 1.56), activeSandMat);
      ct.position.set(cx, 0.26, cz);
      ct.castShadow = true;
      ct.receiveShadow = true;
      group.add(ct);
      const cap = new THREE.Mesh(
        new THREE.ConeGeometry(0.36, 0.48, 12),
        idx % 2 === 0 ? mats.coralRed : mats.flagTeal,
      );
      cap.position.set(cx, 2.02, cz);
      cap.castShadow = true;
      group.add(cap);
      trackMeltPart(cap, 0.86);
    });

    const archDoor = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.38, 4, 10), mats.wood);
    archDoor.scale.set(1, 1, 0.32);
    archDoor.position.set(0, 0.62, 0.86);
    group.add(archDoor);
    trackMeltPart(archDoor, 0.64);
    trackMeltPart(courtyard, 0.72);
    trackMeltPart(keep, 0.86);

    if (hasN) addWallWing(group, mats, activeSandMat, activeSandDarkMat, 0, -1, 1.25, 0.84, trackMeltPart);
    if (hasE) addWallWing(group, mats, activeSandMat, activeSandDarkMat, 1, 0, 1.25, 0.84, trackMeltPart);
    if (hasS) addWallWing(group, mats, activeSandMat, activeSandDarkMat, 0, 1, 1.25, 0.84, trackMeltPart);
    if (hasW) addWallWing(group, mats, activeSandMat, activeSandDarkMat, -1, 0, 1.25, 0.84, trackMeltPart);
    if (hasNE) addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, 1, -1, 1.25, 0.74, trackMeltPart);
    if (hasSE) addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, 1, 1, 1.25, 0.74, trackMeltPart);
    if (hasSW) addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, -1, 1, 1.25, 0.74, trackMeltPart);
    if (hasNW) addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, -1, -1, 1.25, 0.74, trackMeltPart);
  } else if (kind === 'pier_deck') {
    // Weathered timber coastal pier/dock deck with pilings, tidal moss collars & rope-wrapped bollards
    const deckY = 0.62;
    const spanX = hasE || hasW ? CELL_SIZE * 1.06 : 1.74;
    const spanZ = hasN || hasS ? CELL_SIZE * 1.06 : 1.74;
    const mossMat = registerWetProp(mats.foliage, 0.44, 0.76);
    const ropeMat = registerWetProp(mats.sandDark, 0.56, 0.9);
    const plankCount = 7;
    for (let i = 0; i < plankCount; i++) {
      const pz = -spanZ * 0.45 + (i / (plankCount - 1)) * (spanZ * 0.9);
      const plankJitterY = Math.sin(i * 2.3) * 0.012;
      const plank = new THREE.Mesh(
        createBeveledSandBlock(spanX + (i % 2 === 0 ? 0.02 : -0.02), 0.11, spanZ / plankCount - 0.032, 0.03, 0.018),
        activeWoodMat,
      );
      plank.position.set(0, deckY + plankJitterY, pz);
      plank.rotation.z = Math.sin(i * 1.7) * 0.012;
      plank.castShadow = true;
      plank.receiveShadow = true;
      group.add(plank);
    }
    // Deep timber support pilings with tidal green moss & barnacle collars
    for (const px of [-0.68, 0.68]) {
      for (const pz of [-0.68, 0.68]) {
        const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.135, 2.35, 10), activeWoodMat);
        pile.position.set(px, deckY - 0.94, pz);
        pile.castShadow = true;
        pile.receiveShadow = true;
        group.add(pile);

        const mossCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.148, 0.42, 10), mossMat);
        mossCollar.position.set(px, deckY - 1.15, pz);
        group.add(mossCollar);
      }
    }
    // Cross-beams & diagonal under-deck bracing
    for (const bx of [-0.56, 0.56]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, spanZ), activeWoodMat);
      beam.position.set(bx, deckY - 0.1, 0);
      group.add(beam);
    }
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 1.85), activeWoodMat);
    brace.position.set(0, deckY - 0.56, 0);
    brace.rotation.z = 0.42;
    group.add(brace);
    // Rope-wrapped bollard posts on open edges
    if (!hasW && !hasE) {
      for (const px of [-0.72, 0.72]) {
        const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.098, 0.56, 9), activeWoodMat);
        bollard.position.set(px, deckY + 0.31, 0);
        bollard.castShadow = true;
        group.add(bollard);
        for (let r = 0; r < 3; r++) {
          const coil = new THREE.Mesh(new THREE.TorusGeometry(0.096, 0.022, 6, 12), ropeMat);
          coil.rotation.x = Math.PI / 2;
          coil.position.set(px, deckY + 0.36 + r * 0.048, 0);
          group.add(coil);
        }
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.082, 8, 6), activeWoodMat);
        cap.scale.set(1, 0.55, 1);
        cap.position.set(px, deckY + 0.59, 0);
        group.add(cap);
      }
    }
    // Diagonal timber bracing wings when connected diagonally
    const addDiagDeck = (dx: number, dz: number) => {
      const len = CELL_SIZE * 0.8;
      const p = new THREE.Group();
      p.rotation.y = Math.atan2(dx, dz);
      const bridge = new THREE.Mesh(createBeveledSandBlock(1.18, 0.1, len, 0.03, 0.02), activeWoodMat);
      bridge.position.set(0, deckY, len * 0.45);
      bridge.castShadow = true;
      bridge.receiveShadow = true;
      p.add(bridge);
      group.add(p);
    };
    if (hasNE) addDiagDeck(1, -1);
    if (hasSE) addDiagDeck(1, 1);
    if (hasSW) addDiagDeck(-1, 1);
    if (hasNW) addDiagDeck(-1, -1);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.3);
    group.add(wetBaseRing);
  } else if (kind === 'umbrella') {
    // Striped curved coastal beach umbrella + woven beach towel + wooden lounge chair & beach ball
    const towelGeo = new THREE.PlaneGeometry(0.95, 1.48, 8, 10);
    towelGeo.rotateX(-Math.PI / 2);
    const tp = towelGeo.attributes.position;
    for (let i = 0; i < tp.count; i++) {
      tp.setY(i, Math.sin(tp.getX(i) * 4.5) * Math.cos(tp.getZ(i) * 3.0) * 0.016 + 0.036);
    }
    towelGeo.computeVertexNormals();
    const towelMat = registerWetProp(mats.flagTeal, 0.58, 0.72);
    towelMat.side = THREE.DoubleSide;
    const towel = new THREE.Mesh(towelGeo, towelMat);
    towel.position.set(0.28, 0.0, 0.18);
    towel.rotation.y = 0.22;
    towel.receiveShadow = true;
    towel.castShadow = true;
    group.add(towel);

    // Low wooden folding lounge backrest chair on towel
    const chairGroup = new THREE.Group();
    chairGroup.position.set(0.28, 0.05, 0.08);
    chairGroup.rotation.y = 0.22;
    const seat = new THREE.Mesh(createBeveledSandBlock(0.56, 0.05, 0.62, 0.02, 0.01), activeWoodMat);
    seat.position.set(0, 0.14, 0.14);
    seat.castShadow = true;
    chairGroup.add(seat);
    const back = new THREE.Mesh(createBeveledSandBlock(0.56, 0.05, 0.64, 0.02, 0.01), mats.pearl);
    back.position.set(0, 0.34, -0.34);
    back.rotation.x = 0.68;
    back.castShadow = true;
    chairGroup.add(back);
    for (const sx of [-0.25, 0.25]) {
      const legF = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.22, 6), activeWoodMat);
      legF.position.set(sx, 0.08, 0.36);
      legF.rotation.x = -0.2;
      chairGroup.add(legF);
      const legB = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.24, 6), activeWoodMat);
      legB.position.set(sx, 0.09, -0.2);
      legB.rotation.x = 0.35;
      chairGroup.add(legB);
    }
    group.add(chairGroup);

    // Playful striped mini beach ball beside chair
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), mats.coralRed);
    ball.position.set(-0.46, 0.16, 0.44);
    ball.castShadow = true;
    group.add(ball);
    const ballBand = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.028, 6, 14), mats.pearl);
    ballBand.position.copy(ball.position);
    ballBand.rotation.x = 0.6;
    group.add(ballBand);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.25, 10), activeWoodMat);
    pole.position.set(-0.18, 1.08, -0.08);
    pole.rotation.z = -0.18;
    pole.castShadow = true;
    group.add(pole);

    const canopyGeo = new THREE.ConeGeometry(1.28, 0.46, 16, 2, true);
    const cPos = canopyGeo.attributes.position;
    for (let i = 0; i < cPos.count; i++) {
      const y = cPos.getY(i);
      const r = Math.hypot(cPos.getX(i), cPos.getZ(i));
      // Natural scalloped parabolic umbrella curve
      cPos.setY(i, y - Math.pow(r / 1.28, 1.8) * 0.18);
    }
    canopyGeo.computeVertexNormals();
    const canopy = new THREE.Mesh(canopyGeo, mats.umbrellaStripeMat);
    canopy.position.set(0.02, 2.02, -0.08);
    canopy.rotation.z = -0.18;
    canopy.castShadow = true;
    canopy.receiveShadow = true;
    group.add(canopy);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), mats.gold);
    finial.position.set(0.06, 2.27, -0.08);
    group.add(finial);
    // Visible underside wooden support ribs & decorative center collar
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.12, 8), activeWoodMat);
    collar.position.set(-0.02, 1.84, -0.08);
    collar.rotation.z = -0.18;
    group.add(collar);
    for (let r = 0; r < 6; r++) {
      const ra = (r / 6) * Math.PI * 2;
      const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.92, 5), activeWoodMat);
      rib.position.set(-0.01 + Math.cos(ra) * 0.42, 1.9, -0.08 + Math.sin(ra) * 0.42);
      rib.rotation.z = -Math.PI * 0.44 * Math.cos(ra) - 0.18;
      rib.rotation.x = Math.PI * 0.44 * Math.sin(ra);
      group.add(rib);
    }
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.15);
    group.add(wetBaseRing);
  } else if (kind === 'boat') {
    // Detailed sculpted wooden coastal rowboat with seats & oars
    const hull = new THREE.Mesh(createRowboatHullGeo(2.08, 0.96, 0.36), activeWoodMat);
    hull.castShadow = true;
    hull.receiveShadow = true;
    group.add(hull);

    // Interior recessed dark bench seats (thwarts)
    for (const tz of [-0.46, 0.04, 0.5]) {
      const seat = new THREE.Mesh(
        createBeveledSandBlock(tz === 0.04 ? 0.78 : 0.64, 0.06, 0.22, 0.02, 0.01),
        registerWetProp(mats.driftwood, 0.52, 0.4),
      );
      seat.position.set(0, 0.28, tz);
      seat.castShadow = true;
      group.add(seat);
    }
    // Pair of wooden oars resting across the gunwales
    for (const side of [-1, 1]) {
      const oar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.48, 8), activeWoodMat);
      oar.position.set(side * 0.26, 0.41, 0.02);
      oar.rotation.x = Math.PI / 2 - 0.12;
      oar.rotation.z = side * 0.26;
      oar.castShadow = true;
      group.add(oar);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.02, 0.32), activeWoodMat);
      blade.position.set(side * 0.42, 0.48, -0.68);
      blade.rotation.y = side * 0.24;
      group.add(blade);
    }
    const bowCoil = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 6, 14), mats.sandDark);
    bowCoil.rotation.x = Math.PI / 2;
    bowCoil.position.set(0, 0.38, 0.72);
    group.add(bowCoil);
  } else if (kind === 'fishing_boat') {
    // Coastal fishing trawler with curved hull, painted wheelhouse cabin, mast & net boom
    const hull = new THREE.Mesh(createRowboatHullGeo(2.85, 1.24, 0.48), registerWetProp(mats.flagTeal, 0.54, 0.32));
    hull.castShadow = true;
    hull.receiveShadow = true;
    group.add(hull);

    const trim = new THREE.Mesh(createRowboatHullGeo(2.74, 1.16, 0.14), activeWoodMat);
    trim.position.y = 0.42;
    trim.castShadow = true;
    group.add(trim);

    const deckPlanks = new THREE.Mesh(createBeveledSandBlock(1.06, 0.06, 2.38, 0.04, 0.015), activeWoodMat);
    deckPlanks.position.set(0, 0.36, -0.02);
    deckPlanks.receiveShadow = true;
    group.add(deckPlanks);

    const cabin = new THREE.Mesh(createBeveledSandBlock(0.76, 0.76, 0.92, 0.08, 0.03), mats.pearl);
    cabin.position.set(0, 0.52, 0.22);
    cabin.castShadow = true;
    cabin.receiveShadow = true;
    group.add(cabin);

    const roof = new THREE.Mesh(createBeveledSandBlock(0.88, 0.1, 1.1, 0.05, 0.02), mats.coralRed);
    roof.position.set(0, 1.28, 0.22);
    roof.castShadow = true;
    group.add(roof);

    // Glossy recessed cabin glass panes on front & both sides
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x20485e, roughness: 0.12, metalness: 0.65 });
    const frontWin = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.26, 0.06), glassMat);
    frontWin.position.set(0, 0.96, 0.67);
    group.add(frontWin);
    for (const sx of [-0.37, 0.37]) {
      const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.44), glassMat);
      sideWin.position.set(sx, 0.96, 0.24);
      group.add(sideWin);
    }

    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.055, 1.9, 10), activeWoodMat);
    mast.position.set(0, 1.74, -0.35);
    mast.castShadow = true;
    group.add(mast);

    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 1.38, 8), activeWoodMat);
    boom.position.set(0, 1.62, -0.94);
    boom.rotation.x = Math.PI / 2 - 0.34;
    boom.castShadow = true;
    group.add(boom);

    // Rigging stay line + folded net bundle on stern deck
    const stay = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.72, 5), mats.sandDark);
    stay.position.set(0, 1.56, 0.44);
    stay.rotation.x = -0.68;
    group.add(stay);
    const netBundle = new THREE.Mesh(createSmoothRockGeo(0.24, 52), registerWetProp(mats.sandDark, 0.85, 0.6));
    netBundle.scale.set(1.4, 0.55, 1.15);
    netBundle.position.set(0, 0.49, -0.82);
    netBundle.castShadow = true;
    group.add(netBundle);

    // Red/white life buoy ring mounted on cabin flank
    const lifeRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.042, 8, 16), mats.coralRed);
    lifeRing.position.set(0.41, 0.88, 0.06);
    lifeRing.rotation.y = Math.PI / 2;
    group.add(lifeRing);

    const buoy = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mats.starOrange);
    buoy.position.set(0.54, 0.42, -0.45);
    group.add(buoy);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), mats.lanternEmissive);
    bulb.position.set(0, 2.7, -0.35);
    group.add(bulb);
  } else if (kind === 'coral') {
    // Rich multi-branch organic staghorn & dome coral cluster on seabed stone
    const baseRock = new THREE.Mesh(createSmoothRockGeo(0.58, 12), activeRockMat);
    baseRock.scale.set(1.24, 0.48, 1.15);
    baseRock.position.y = 0.14;
    baseRock.castShadow = true;
    baseRock.receiveShadow = true;
    group.add(baseRock);

    const palette = [mats.coralRed, mats.coralPink, mats.starOrange];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const dist = 0.18 + (i % 2) * 0.22;
      const h = 0.48 + (i % 3) * 0.24;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a) * dist, 0.18, Math.sin(a) * dist),
        new THREE.Vector3(Math.cos(a) * (dist + 0.14), 0.18 + h * 0.55, Math.sin(a) * (dist + 0.12)),
        new THREE.Vector3(Math.cos(a + 0.28) * (dist + 0.26), 0.18 + h, Math.sin(a + 0.22) * (dist + 0.24)),
      ]);
      const branch = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 10, 0.068 - (i % 2) * 0.014, 8, false),
        registerWetProp(palette[i % palette.length], 0.62, 0.3),
      );
      branch.castShadow = true;
      branch.receiveShadow = true;
      group.add(branch);
      // Secondary fork tip
      const forkTip = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 8, 8),
        palette[(i + 1) % palette.length],
      );
      const mid = curve.getPoint(0.65);
      forkTip.position.set(mid.x + Math.cos(a - 0.5) * 0.14, mid.y + 0.16, mid.z + Math.sin(a - 0.5) * 0.14);
      group.add(forkTip);
    }
    const brainCoral = new THREE.Mesh(
      createSmoothRockGeo(0.28, 31),
      registerWetProp(mats.coralPink, 0.65, 0.28),
    );
    brainCoral.scale.set(1.1, 0.72, 1.0);
    brainCoral.position.set(-0.22, 0.34, 0.24);
    brainCoral.castShadow = true;
    group.add(brainCoral);
  } else if (kind === 'tree') {
    // Rich coastal palm tree (reuses articulated curved trunk + painted frond cards!)
    const palm = createPalmTree(mats, 0.66 + (Math.abs(meltSeed) % 10) * 0.025, false);
    group.add(palm.group);
    grassGroup = palm.crown;
    wetMaterials.push(...palm.wetMaterials);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.25);
    group.add(wetBaseRing);
  } else if (kind === 'bush') {
    const shrub = createCoastalShrubMesh(mats, 1.08);
    group.add(shrub.group);
    wetMaterials.push(...shrub.wetMaterials);
    snowMeshes.push(...shrub.snowMeshes);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.15);
    group.add(wetBaseRing);
  } else if (kind === 'castle_bridge') {
    // Sculpted arched sandcastle bridge with side parapets, merlons & 8-way wall wings!
    const archCurve = new THREE.Shape();
    archCurve.moveTo(-1.02, 0);
    archCurve.lineTo(-1.02, 0.72);
    archCurve.quadraticCurveTo(0, 1.32, 1.02, 0.72);
    archCurve.lineTo(1.02, 0);
    archCurve.lineTo(0.46, 0);
    archCurve.absarc(0, 0, 0.46, 0, Math.PI, false);
    archCurve.closePath();
    const archGeo = new THREE.ExtrudeGeometry(archCurve, {
      depth: 1.06,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 2,
    });
    archGeo.translate(0, 0, -0.53);
    const bridgeBody = new THREE.Mesh(archGeo, activeSandMat);
    bridgeBody.castShadow = true;
    bridgeBody.receiveShadow = true;
    group.add(bridgeBody);

    // Side parapet rails & rounded merlon battlements along the curved deck
    for (const sz of [-0.46, 0.46]) {
      for (let i = -3; i <= 3; i++) {
        const px = i * 0.28;
        const deckY = 0.72 + (1 - Math.pow(px / 1.02, 2)) * 0.3;
        const merlon = new THREE.Mesh(
          createBeveledSandBlock(0.18, 0.22, 0.14, 0.04, 0.02),
          activeSandDarkMat,
        );
        merlon.position.set(px, deckY + 0.02, sz);
        merlon.castShadow = true;
        group.add(merlon);
        trackMeltPart(merlon, 0.85);
      }
    }
    // End abutment piers
    for (const sx of [-0.88, 0.88]) {
      const pier = new THREE.Mesh(
        createBeveledSandBlock(0.42, 0.96, 1.24, 0.08, 0.04),
        activeSandDarkMat,
      );
      pier.position.set(sx, 0, 0);
      pier.castShadow = true;
      pier.receiveShadow = true;
      group.add(pier);
    }
    if (hasN) addWallWing(group, mats, activeSandMat, activeSandDarkMat, 0, -1, 0.95, 0.8, trackMeltPart);
    if (hasE) addWallWing(group, mats, activeSandMat, activeSandDarkMat, 1, 0, 0.95, 0.8, trackMeltPart);
    if (hasS) addWallWing(group, mats, activeSandMat, activeSandDarkMat, 0, 1, 0.95, 0.8, trackMeltPart);
    if (hasW) addWallWing(group, mats, activeSandMat, activeSandDarkMat, -1, 0, 0.95, 0.8, trackMeltPart);
    if (hasNE) addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, 1, -1, 0.92, 0.72, trackMeltPart);
    if (hasSE) addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, 1, 1, 0.92, 0.72, trackMeltPart);
    if (hasSW) addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, -1, 1, 0.92, 0.72, trackMeltPart);
    if (hasNW) addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, -1, -1, 0.92, 0.72, trackMeltPart);
  } else if (kind === 'reef_rock') {
    // Craggy coastal reef boulder with moss patches, tiny barnacles & coral polyps
    const reefMat = registerWetProp(mats.rock, 0.44, 0.24);
    const stones: Array<[number, number, number, number]> = [
      [0, 0, 0.64, 0.76],
      [-0.5, 0.16, 0.42, 0.9],
      [0.48, -0.2, 0.4, 0.68],
      [0.18, 0.42, 0.3, 0.6],
    ];
    stones.forEach(([sx, sz, r, hs], i) => {
      const st = new THREE.Mesh(createSmoothRockGeo(r, i + 23), reefMat);
      st.position.set(sx, r * hs * 0.56, sz);
      st.scale.set(1.22, hs, 1.05);
      st.rotation.set(i * 0.22, i * 1.4, i * 0.1);
      st.castShadow = true;
      st.receiveShadow = true;
      group.add(st);
    });
    // Sea-moss cap & vibrant reef coral tufts
    const mossMat = registerWetProp(mats.foliage, 0.48, 0.8);
    const mossCap = new THREE.Mesh(createSmoothRockGeo(0.36, 41), mossMat);
    mossCap.scale.set(1.35, 0.24, 1.15);
    mossCap.position.set(-0.08, 0.54, 0.04);
    group.add(mossCap);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      const tuft = new THREE.Mesh(
        new THREE.ConeGeometry(0.08, 0.32, 7),
        i % 2 === 0 ? mats.coralPink : mats.coralRed,
      );
      tuft.position.set(Math.cos(a) * 0.42, 0.42, Math.sin(a) * 0.42);
      tuft.rotation.z = Math.cos(a) * -0.4;
      tuft.rotation.x = Math.sin(a) * 0.4;
      group.add(tuft);
    }
    // Tiny pale barnacles clustered on the seaward flank
    for (let b = 0; b < 5; b++) {
      const ba = (b / 5) * Math.PI * 1.1 - 0.55;
      const barn = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.062, 0.06, 6), mats.pearl);
      barn.position.set(Math.sin(ba) * 0.52, 0.22 + (b % 2) * 0.1, Math.cos(ba) * 0.48);
      barn.rotation.x = 0.7;
      group.add(barn);
    }
    if (hasE || hasW || hasN || hasS) {
      const bridgeStone = new THREE.Mesh(createSmoothRockGeo(0.38, 19), reefMat);
      bridgeStone.scale.set(hasE || hasW ? 1.9 : 0.85, 0.42, hasN || hasS ? 1.9 : 0.85);
      bridgeStone.position.y = 0.22;
      group.add(bridgeStone);
    }
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.32);
    group.add(wetBaseRing);
  } else if (kind === 'beach_towel') {
    // Draped woven striped coastal beach towel with rolled pillow & dark sunglasses
    const clothGeo = new THREE.PlaneGeometry(1.12, 1.78, 10, 14);
    clothGeo.rotateX(-Math.PI / 2);
    const cp = clothGeo.attributes.position;
    for (let i = 0; i < cp.count; i++) {
      const cx = cp.getX(i);
      const cz = cp.getZ(i);
      const wave = Math.sin(cx * 4.2) * Math.cos(cz * 3.1) * 0.022 + 0.038;
      cp.setY(i, wave);
    }
    clothGeo.computeVertexNormals();
    const clothMat = registerWetProp(mats.flagTeal, 0.52, 0.88);
    clothMat.map = mats.umbrellaStripeMat.map;
    clothMat.color.setHex(0xffffff);
    clothMat.side = THREE.DoubleSide;
    const cloth = new THREE.Mesh(clothGeo, clothMat);
    cloth.castShadow = true;
    cloth.receiveShadow = true;
    group.add(cloth);

    const pillow = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.62, 12),
      registerWetProp(mats.pearl, 0.68, 0.82),
    );
    pillow.rotation.z = Math.PI / 2;
    pillow.position.set(0, 0.11, -0.66);
    pillow.castShadow = true;
    group.add(pillow);

    // Woven cotton fringe tassels along both ends of the towel
    const fringeMat = registerWetProp(mats.pearl, 0.72, 0.85);
    for (const fz of [-0.91, 0.91]) {
      for (let fx = -0.44; fx <= 0.441; fx += 0.146) {
        const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.012, 0.1, 5), fringeMat);
        tassel.rotation.x = Math.PI / 2;
        tassel.position.set(fx, 0.042, fz);
        group.add(tassel);
      }
    }

    // Coastal sunglasses with bridge & glossy reflective lenses
    const glassesMat = new THREE.MeshStandardMaterial({ color: 0x16222c, roughness: 0.12, metalness: 0.75 });
    for (const sx of [-0.085, 0.085]) {
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.025, 10), glassesMat);
      lens.position.set(0.28 + sx, 0.068, -0.26);
      lens.rotation.y = -0.35;
      group.add(lens);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.015, 0.016), mats.brass);
    bridge.position.set(0.28, 0.072, -0.26);
    bridge.rotation.y = -0.35;
    group.add(bridge);

    // Pair of colorful flip-flop sandals neatly resting off the corner
    for (const side of [-1, 1]) {
      const sandal = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.14, 4, 8), mats.coralRed);
      sandal.scale.set(1.0, 1.0, 0.28);
      sandal.rotation.x = Math.PI / 2;
      sandal.rotation.z = side * 0.18;
      sandal.position.set(-0.62 + side * 0.1, 0.032, 0.56);
      sandal.castShadow = true;
      group.add(sandal);
    }
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.15);
    group.add(wetBaseRing);
  } else if (kind === 'bird') {
    // Articulated hovering coastal seagull with swept airfoil wings, feathered tail fan & eyes
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf6f7f9, roughness: 0.62 });
    const greyMat = new THREE.MeshStandardMaterial({ color: 0x8ea0b2, roughness: 0.68 });
    const tipMat = new THREE.MeshStandardMaterial({ color: 0x26313c, roughness: 0.58 });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xe88b2e, roughness: 0.38 });
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x111820, roughness: 0.15 });

    const bGroup = new THREE.Group();
    bGroup.position.y = 1.65;
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), whiteMat);
    body.scale.set(0.76, 0.72, 1.95);
    body.castShadow = true;
    bGroup.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), whiteMat);
    head.position.set(0, 0.1, 0.3);
    head.castShadow = true;
    bGroup.add(head);

    for (const ex of [-0.065, 0.065]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), eyeMat);
      eye.position.set(ex, 0.14, 0.39);
      bGroup.add(eye);
    }

    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.19, 8), beakMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.08, 0.47);
    bGroup.add(beak);

    // Tucked orange webbed feet beneath tail
    for (const fx of [-0.055, 0.055]) {
      const foot = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.12, 4), beakMat);
      foot.rotation.x = -Math.PI / 2;
      foot.position.set(fx, -0.1, -0.22);
      bGroup.add(foot);
    }

    // Fanned multi-feather tail
    const tailShape = new THREE.Shape();
    tailShape.moveTo(-0.04, 0);
    tailShape.lineTo(0.04, 0);
    tailShape.lineTo(0.14, -0.26);
    tailShape.quadraticCurveTo(0, -0.32, -0.14, -0.26);
    tailShape.closePath();
    const tailGeo = new THREE.ExtrudeGeometry(tailShape, { depth: 0.018, bevelEnabled: false });
    tailGeo.rotateX(-Math.PI / 2);
    const tail = new THREE.Mesh(tailGeo, whiteMat);
    tail.position.set(0, 0.02, -0.28);
    tail.castShadow = true;
    bGroup.add(tail);

    // Swept organic curved airfoil wings via ExtrudeGeometry
    const buildWing = (side: number): THREE.Group => {
      const piv = new THREE.Group();
      piv.position.set(side * 0.09, 0.05, 0.04);
      const innerShape = new THREE.Shape();
      innerShape.moveTo(0, 0.11);
      innerShape.quadraticCurveTo(side * 0.24, 0.13, side * 0.48, 0.03);
      innerShape.lineTo(side * 0.46, -0.12);
      innerShape.quadraticCurveTo(side * 0.22, -0.11, 0, -0.1);
      innerShape.closePath();
      const innerGeo = new THREE.ExtrudeGeometry(innerShape, { depth: 0.028, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 });
      innerGeo.rotateX(-Math.PI / 2);
      const inner = new THREE.Mesh(innerGeo, greyMat);
      inner.castShadow = true;
      piv.add(inner);

      const tipShape = new THREE.Shape();
      tipShape.moveTo(side * 0.44, 0.03);
      tipShape.quadraticCurveTo(side * 0.66, -0.02, side * 0.86, -0.16);
      tipShape.quadraticCurveTo(side * 0.68, -0.18, side * 0.42, -0.11);
      tipShape.closePath();
      const tipGeo = new THREE.ExtrudeGeometry(tipShape, { depth: 0.018, bevelEnabled: false });
      tipGeo.rotateX(-Math.PI / 2);
      const tip = new THREE.Mesh(tipGeo, tipMat);
      tip.position.y = 0.015;
      tip.castShadow = true;
      piv.add(tip);
      return piv;
    };
    const wL = buildWing(-1);
    const wR = buildWing(1);
    bGroup.add(wL, wR);
    group.add(bGroup);
    birdWings = [wL, wR];
  } else if (kind === 'fish_prop') {
    const palette = [0xf08c3a, 0x38b6d4, 0xf2c14e, 0xe86b7a];
    const fishCol = palette[Math.abs(Math.floor(meltSeed * 7)) % palette.length];
    const built = createFishMesh(fishCol);
    built.group.scale.setScalar(1.38);
    built.group.position.y = 0.22;
    group.add(built.group);
    fishTail = built.tailPivot;
  } else if (kind === 'sea_turtle') {
    const isHatchling = meltSeed > 0.62;
    const built = createSeaTurtleMesh(mats, isHatchling);
    group.add(built.group);
    turtleFlippers = built.flippers;
  } else if (kind === 'hermit_crab') {
    const built = createHermitCrabMesh(mats);
    group.add(built.group);
    hermitBody = built.bodyGroup;
    hermitClaws = built.claws;
  } else if (kind === 'butterfly') {
    const isDragonfly = meltSeed > 0.56;
    const built = createButterflyOrDragonflyMesh(mats, isDragonfly);
    group.add(built.group);
    insectWings = built.wings;
    insectIsDragonfly = isDragonfly;
  } else if (kind === 'jellyfish') {
    const hueChoice = Math.abs(Math.floor(meltSeed * 5)) % 3;
    const jColor = hueChoice === 0 ? 0x7fd6f5 : hueChoice === 1 ? 0xf29ad4 : 0xa6a8ff;
    const built = createJellyfishMesh(jColor);
    group.add(built.group);
    jellyBell = built.bell;
    jellyTentacles = built.tentacles;
    jellyMat = built.glowMat;
  } else if (kind === 'manta_ray') {
    const built = createMantaRayMesh();
    group.add(built.group);
    rayWings = built.wings;
  } else if (kind === 'living_clam') {
    const built = createLivingClamMesh(mats);
    group.add(built.group);
    clamLid = built.topLid;
  } else {
    // rockprop — smooth rounded coastal boulder cluster with barnacles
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
    for (let b = 0; b < 3; b++) {
      const barn = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.052, 0.05, 6), mats.pearl);
      barn.position.set(-0.22 + b * 0.22, 0.24, 0.44 - (b % 2) * 0.08);
      barn.rotation.x = 0.75;
      group.add(barn);
    }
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
    birdWings,
    fishTail,
    turtleFlippers,
    hermitBody,
    hermitClaws,
    insectWings,
    insectIsDragonfly,
    jellyBell,
    jellyTentacles,
    jellyMat,
    rayWings,
    clamLid,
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
  // Custom smoothly tapering curved trunk with subtle fibrous ring ridges
  const trunkSegs = 24;
  const radSegs = 12;
  const trunkPositions: number[] = [];
  const trunkUvs: number[] = [];
  const trunkIndices: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i <= trunkSegs; i++) {
    const t = i / trunkSegs;
    const pt = curve.getPoint(t);
    const tang = curve.getTangent(t).normalize();
    const binorm = new THREE.Vector3().crossVectors(tang, up).normalize();
    if (binorm.lengthSq() < 0.001) binorm.set(1, 0, 0);
    const norm = new THREE.Vector3().crossVectors(binorm, tang).normalize();
    // Flared base -> graceful taper -> subtle ring corrugations
    const flare = t < 0.18 ? Math.pow((0.18 - t) / 0.18, 1.6) * 0.15 : 0;
    const ringWave = Math.sin(t * Math.PI * 16) * 0.015;
    const radius = THREE.MathUtils.lerp(0.24, 0.115, Math.pow(t, 0.85)) + flare + ringWave;
    for (let j = 0; j <= radSegs; j++) {
      const a = (j / radSegs) * Math.PI * 2;
      const cx = Math.cos(a) * radius;
      const cy = Math.sin(a) * radius;
      trunkPositions.push(
        pt.x + binorm.x * cx + norm.x * cy,
        pt.y + binorm.y * cx + norm.y * cy,
        pt.z + binorm.z * cx + norm.z * cy,
      );
      trunkUvs.push(j / radSegs, t * 4.5);
    }
  }
  const stride = radSegs + 1;
  for (let i = 0; i < trunkSegs; i++) {
    for (let j = 0; j < radSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      trunkIndices.push(a, b, d, b, c, d);
    }
  }
  const trunkGeo = new THREE.BufferGeometry();
  trunkGeo.setAttribute('position', new THREE.Float32BufferAttribute(trunkPositions, 3));
  trunkGeo.setAttribute('uv', new THREE.Float32BufferAttribute(trunkUvs, 2));
  trunkGeo.setIndex(trunkIndices);
  trunkGeo.computeVertexNormals();
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  group.add(trunk);

  // Flared surface roots gripping the beach sand
  for (let r = 0; r < 4; r++) {
    const ra = (r / 4) * Math.PI * 2 + 0.35;
    const rootCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(ra) * 0.16, 0.24, Math.sin(ra) * 0.16),
      new THREE.Vector3(Math.cos(ra) * 0.36, 0.08, Math.sin(ra) * 0.36),
      new THREE.Vector3(Math.cos(ra) * 0.56, -0.04, Math.sin(ra) * 0.56),
    ]);
    const root = new THREE.Mesh(new THREE.TubeGeometry(rootCurve, 8, 0.055, 7, false), trunkMat);
    root.castShadow = true;
    root.receiveShadow = true;
    group.add(root);
  }

  // Fibrous bark collar rings tapering upward along trunk
  for (let i = 1; i <= 7; i++) {
    const t = i / 8;
    const pt = curve.getPoint(t);
    const r = THREE.MathUtils.lerp(0.24, 0.12, Math.pow(t, 0.85)) + 0.012;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.026, 7, 14), ringMat);
    ring.position.copy(pt);
    ring.rotation.x = Math.PI / 2 - 0.15;
    group.add(ring);
  }

  const tip = curve.getPoint(1);
  const crown = new THREE.Group();
  crown.position.copy(tip);
  group.add(crown);

  // Cluster of coconuts with stems
  for (let c = 0; c < 4; c++) {
    const a = (c / 4) * Math.PI * 2 + 0.25;
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), ringMat);
    nut.scale.set(0.92, 1.08, 0.92);
    nut.position.set(Math.cos(a) * 0.21, -0.15 - (c % 2) * 0.04, Math.sin(a) * 0.21);
    nut.castShadow = true;
    crown.add(nut);
  }

  const fronds: THREE.Group[] = [];
  const frondGeo = createCurvedPalmFrondGeo(2.75, 1.32);
  // Three natural tiers: upright young shoots, mid sunlit canopy, lower sweeping fronds
  const tiers: Array<{ count: number; pitch: number; yOff: number; scale: number; phase: number }> = [
    { count: 4, pitch: 0.44, yOff: 0.2, scale: 0.72, phase: 0.7 },
    { count: 5, pitch: 0.16, yOff: 0.08, scale: 0.96, phase: 0.35 },
    { count: 6, pitch: -0.12, yOff: -0.05, scale: 1.08, phase: 0 },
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

// Soft Fluffy Puffy Cloud with subtle shaded underbelly volume
export function createCloudMesh(mats: SharedMaterials, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const puffs: Array<[number, number, number, number]> = [
    [0, 0.22, 0, 1.38],
    [-1.12, 0.02, 0.12, 0.96],
    [1.16, -0.04, -0.08, 1.02],
    [-0.45, -0.18, 0.52, 0.8],
    [0.56, -0.14, -0.44, 0.84],
  ];
  const mat = mats.cloudMat;
  puffs.forEach(([px, py, pz, r]) => {
    const geo = new THREE.SphereGeometry(r, 14, 10);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const ny = (pos.getY(i) / r) * 0.5 + 0.5;
      // Soft cool underside shading gives clouds crisp fluffy volume
      const shade = 0.78 + ny * 0.22;
      colors[i * 3] = shade;
      colors[i * 3 + 1] = shade + (1 - ny) * 0.03;
      colors[i * 3 + 2] = Math.min(1, shade + (1 - ny) * 0.07);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const m = new THREE.Mesh(geo, mat);
    m.position.set(px, py, pz);
    m.scale.set(1.26, 0.66, 0.96);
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
  const deckMat = trackWet(mats.driftwood, 0.54, 0.82);
  const mastMat = trackWet(mats.wood, 0.58, 0.8);
  const sailMat = trackWet(mats.sailWhite, 0.82, 0.86);
  const ropeMat = trackWet(mats.sandDark, 0.56, 0.9);

  // True hollow concave wooden hull + raised bowsprit & rudder
  const hullGeo = createRowboatHullGeo(2.45, 1.08, 0.44);
  hullGeo.rotateY(Math.PI / 2);
  const hull = new THREE.Mesh(hullGeo, hullMat);
  hull.castShadow = true;
  hull.receiveShadow = true;
  g.add(hull);

  // Slatted foredeck cabin hatch & stern bench
  const foreDeck = new THREE.Mesh(createBeveledSandBlock(0.76, 0.08, 0.96, 0.16, 0.02), deckMat);
  foreDeck.position.set(0, 0.3, 0.48);
  foreDeck.castShadow = true;
  g.add(foreDeck);
  const sternSeat = new THREE.Mesh(createBeveledSandBlock(0.78, 0.06, 0.36, 0.06, 0.015), deckMat);
  sternSeat.position.set(0, 0.28, -0.78);
  g.add(sternSeat);

  // Keel rudder at stern
  const rudder = new THREE.Mesh(createBeveledSandBlock(0.05, 0.34, 0.24, 0.02, 0.01), hullMat);
  rudder.position.set(0, 0.14, -1.24);
  g.add(rudder);

  // Bowsprit spar protruding from the prow
  const bowsprit = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.036, 0.95, 8), mastMat);
  bowsprit.rotation.x = Math.PI / 2 - 0.18;
  bowsprit.position.set(0, 0.44, 1.38);
  bowsprit.castShadow = true;
  g.add(bowsprit);

  // Main mast & horizontal boom
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.058, 2.55, 10), mastMat);
  mast.position.set(0, 1.56, 0.08);
  mast.castShadow = true;
  g.add(mast);

  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.032, 1.28, 8), mastMat);
  boom.rotation.x = Math.PI / 2;
  boom.position.set(0, 0.72, -0.56);
  g.add(boom);

  // Rigging forestay & backstay lines
  const makeStay = (a: THREE.Vector3, b: THREE.Vector3) => {
    const dir = new THREE.Vector3().subVectors(b, a);
    const stay = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, dir.length(), 5), ropeMat);
    stay.position.copy(a).addScaledVector(dir, 0.5);
    stay.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    g.add(stay);
  };
  makeStay(new THREE.Vector3(0, 2.66, 0.08), new THREE.Vector3(0, 0.5, 1.72));
  makeStay(new THREE.Vector3(0, 2.66, 0.08), new THREE.Vector3(0, 0.36, -1.16));
  makeStay(new THREE.Vector3(0, 2.2, 0.08), new THREE.Vector3(-0.48, 0.38, 0.04));
  makeStay(new THREE.Vector3(0, 2.2, 0.08), new THREE.Vector3(0.48, 0.38, 0.04));

  // Billowing curved triangular mainsail
  const sailGeo = new THREE.PlaneGeometry(1.38, 1.92, 6, 7);
  const sPos = sailGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    const x = sPos.getX(i);
    const y = sPos.getY(i);
    const t = THREE.MathUtils.clamp((y + 0.96) / 1.92, 0, 1);
    sPos.setX(i, x * (1 - t * 0.9));
    sPos.setZ(i, Math.sin(t * Math.PI) * (0.24 + (1 - Math.abs(x)) * 0.06));
  }
  sailGeo.computeVertexNormals();
  const sailMesh = new THREE.Mesh(sailGeo, sailMat);
  sailMesh.rotation.y = Math.PI / 2;
  sailMesh.position.set(0, 1.66, -0.44);
  sailMesh.castShadow = true;
  g.add(sailMesh);

  // Forward jib sail between masthead & bowsprit
  const jibGeo = new THREE.PlaneGeometry(0.95, 1.56, 4, 5);
  const jPos = jibGeo.attributes.position;
  for (let i = 0; i < jPos.count; i++) {
    const x = jPos.getX(i);
    const y = jPos.getY(i);
    const t = THREE.MathUtils.clamp((y + 0.78) / 1.56, 0, 1);
    jPos.setX(i, x * (1 - t * 0.92));
    jPos.setZ(i, Math.sin(t * Math.PI) * 0.16);
  }
  jibGeo.computeVertexNormals();
  const jib = new THREE.Mesh(jibGeo, sailMat);
  jib.rotation.y = Math.PI / 2;
  jib.position.set(0, 1.38, 0.72);
  jib.castShadow = true;
  g.add(jib);

  const pennantMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.18), mats.flagCoral);
  pennantMesh.position.set(0.24, 2.74, 0.08);
  g.add(pennantMesh);
  g.scale.setScalar(0.86);
  return { group: g, hullMat, sailMat, deckMat, mastMat, sailMesh, pennantMesh, wetMaterials };
}

// 3D Wooden & Metal Beach Shovel Tool Mesh for interactive terrain digging & piling!
export function createShovelToolMesh(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const handleMat = mats.wood.clone();
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xd94f43,
    roughness: 0.38,
    metalness: 0.28,
  });

  // Curved steel/painted scoop blade
  const bladeGeo = new THREE.BoxGeometry(0.68, 0.78, 0.08, 4, 4, 1);
  const bPos = bladeGeo.attributes.position;
  for (let i = 0; i < bPos.count; i++) {
    const x = bPos.getX(i);
    const y = bPos.getY(i);
    const z = bPos.getZ(i);
    const taper = y < -0.1 ? 0.58 + ((y + 0.39) / 0.29) * 0.42 : 1.0;
    const cup = (x * x) * 0.45;
    bPos.setX(i, x * taper);
    bPos.setZ(i, z + cup);
  }
  bladeGeo.computeVertexNormals();
  const blade = new THREE.Mesh(bladeGeo, bladeMat);
  blade.position.set(0, 0.39, 0);
  blade.castShadow = true;
  g.add(blade);

  // Metal socket collar
  const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.34, 10), mats.brass);
  socket.position.set(0, 0.86, 0.03);
  g.add(socket);

  // Long wooden shaft
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 1.85, 10), handleMat);
  shaft.position.set(0, 1.84, 0.03);
  shaft.castShadow = true;
  g.add(shaft);

  // Top T-grip handle
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.44, 10), bladeMat);
  grip.rotation.z = Math.PI / 2;
  grip.position.set(0, 2.76, 0.03);
  g.add(grip);

  // Tilt naturally like holding a beach spade
  g.rotation.x = 0.36;
  return g;
}

// Colorful Plastic Sand Bucket Mold shaped like the sandcastle being built!
const BUCKET_COLORS = [0xe85848, 0x389ec7, 0xf2b946, 0x52b068, 0xd86ca2];
let bucketColorCursor = 0;

export function createSandBucketMoldMesh(
  kind: BuildableKind,
  _mats: SharedMaterials,
): { group: THREE.Group; mat: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();
  const hex = BUCKET_COLORS[bucketColorCursor++ % BUCKET_COLORS.length];
  const mat = new THREE.MeshStandardMaterial({
    color: hex,
    roughness: 0.28,
    metalness: 0.06,
    transparent: true,
    opacity: 0.96,
  });

  if (kind === 'tower') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.78, 2.25, 18), mat);
    body.position.y = 1.12;
    body.castShadow = true;
    g.add(body);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.08, 8, 20), mat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.08;
    g.add(rim);
  } else if (kind === 'castle_fort') {
    const body = new THREE.Mesh(createBeveledSandBlock(2.25, 2.15, 2.25, 0.22, 0.08), mat);
    body.position.y = 0.02;
    body.castShadow = true;
    g.add(body);
    for (const [cx, cz] of [
      [-0.78, -0.78],
      [0.78, -0.78],
      [0.78, 0.78],
      [-0.78, 0.78],
    ]) {
      const tMold = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 2.35, 12), mat);
      tMold.position.set(cx, 1.18, cz);
      g.add(tMold);
    }
  } else if (kind === 'castle_gate') {
    const body = new THREE.Mesh(createBeveledSandBlock(2.05, 1.98, 1.38, 0.18, 0.08), mat);
    body.position.y = 0.02;
    body.castShadow = true;
    g.add(body);
    const rim = new THREE.Mesh(createBeveledSandBlock(2.18, 0.16, 1.5, 0.18, 0.04), mat);
    rim.position.y = 0;
    g.add(rim);
  } else if (kind === 'castle_bridge') {
    const body = new THREE.Mesh(createBeveledSandBlock(2.16, 1.24, 1.22, 0.24, 0.1), mat);
    body.position.y = 0.02;
    body.castShadow = true;
    g.add(body);
    const archTop = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.26, 14, 1, false, 0, Math.PI), mat);
    archTop.rotation.x = Math.PI / 2;
    archTop.rotation.z = Math.PI / 2;
    archTop.position.set(0, 1.18, 0);
    g.add(archTop);
  } else {
    // Classic tapered sandcastle wall/turret bucket mold
    const body = new THREE.Mesh(createBeveledSandBlock(1.75, 1.38, 1.24, 0.2, 0.08), mat);
    body.position.y = 0.02;
    body.castShadow = true;
    g.add(body);
    const rim = new THREE.Mesh(createBeveledSandBlock(1.88, 0.14, 1.36, 0.2, 0.04), mat);
    rim.position.y = 0;
    g.add(rim);
  }

  // Curved plastic carrying handle resting across the inverted top
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.78, kind === 'tower' ? 2.15 : 1.36, 0),
    new THREE.Vector3(-0.45, kind === 'tower' ? 2.65 : 1.85, 0.25),
    new THREE.Vector3(0.45, kind === 'tower' ? 2.65 : 1.85, 0.25),
    new THREE.Vector3(0.78, kind === 'tower' ? 2.15 : 1.36, 0),
  ]);
  const handle = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 12, 0.045, 6, false), mat);
  g.add(handle);

  return { group: g, mat };
}

// Articulated Swimming Underwater Fish Mesh with sleek fusiform body, eyes, pectoral fins & forked tail
export function createFishMesh(colorHex = 0xf08c3a): {
  group: THREE.Group;
  tailPivot: THREE.Group;
} {
  const g = new THREE.Group();
  const baseColor = new THREE.Color(colorHex);
  const bellyColor = baseColor.clone().lerp(new THREE.Color(0xfff4de), 0.65);

  const bodyGeo = new THREE.SphereGeometry(0.165, 16, 12);
  const bPos = bodyGeo.attributes.position;
  const bCols = new Float32Array(bPos.count * 3);
  const dorsalTint = baseColor.clone().multiplyScalar(0.76);
  for (let i = 0; i < bPos.count; i++) {
    const x = bPos.getX(i);
    const y = bPos.getY(i);
    const z = bPos.getZ(i);
    // Streamlined curved body tapering toward tail peduncle (-Z) and rounded snout (+Z)
    const tTail = THREE.MathUtils.clamp((-z + 0.02) / 0.185, 0, 1);
    const pinch = 1.0 - tTail * 0.62;
    const arch = Math.sin(((z + 0.165) / 0.33) * Math.PI) * 0.018;
    bPos.setXYZ(i, x * 0.54 * pinch, y * 0.92 * (1 - tTail * 0.36) + arch, z * 2.02);
    const bellyT = THREE.MathUtils.clamp((-y / 0.165 + 0.12) * 0.78, 0, 1);
    const topT = THREE.MathUtils.clamp((y / 0.165 - 0.1) * 0.75, 0, 1);
    const c = baseColor.clone().lerp(bellyColor, bellyT).lerp(dorsalTint, topT * 0.65);
    bCols[i * 3] = c.r;
    bCols[i * 3 + 1] = c.g;
    bCols[i * 3 + 2] = c.b;
  }
  bodyGeo.setAttribute('color', new THREE.BufferAttribute(bCols, 3));
  bodyGeo.computeVertexNormals();

  const bodyMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.28,
    metalness: 0.22,
  });
  const finMat = new THREE.MeshStandardMaterial({
    color: bellyColor.clone().lerp(baseColor, 0.42),
    roughness: 0.38,
    transparent: true,
    opacity: 0.86,
    side: THREE.DoubleSide,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x111922,
    roughness: 0.1,
    metalness: 0.2,
  });
  const irisMat = new THREE.MeshStandardMaterial({
    color: 0xf6e6c4,
    roughness: 0.25,
  });

  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.castShadow = true;
  g.add(body);

  // Subtle curved gill plate ridge behind eyes
  const gillGeo = new THREE.TorusGeometry(0.068, 0.008, 6, 10, Math.PI * 0.75);
  for (const side of [-1, 1]) {
    const gill = new THREE.Mesh(gillGeo, finMat);
    gill.position.set(side * 0.056, 0.0, 0.125);
    gill.rotation.set(0, side * Math.PI * 0.48, side * 0.4);
    g.add(gill);
  }

  // Swept dorsal crest fin
  const dorsalGeo = new THREE.ConeGeometry(0.082, 0.21, 3);
  dorsalGeo.scale(0.16, 1.0, 1.85);
  const dorsal = new THREE.Mesh(dorsalGeo, finMat);
  dorsal.position.set(0, 0.155, -0.02);
  dorsal.rotation.x = -0.58;
  g.add(dorsal);

  // Lower anal fin
  const analGeo = new THREE.ConeGeometry(0.05, 0.11, 3);
  analGeo.scale(0.16, 1.0, 1.4);
  const anal = new THREE.Mesh(analGeo, finMat);
  anal.position.set(0, -0.105, -0.11);
  anal.rotation.x = Math.PI + 0.55;
  g.add(anal);

  // Paired pectoral & pelvic fins
  const pecGeo = new THREE.PlaneGeometry(0.135, 0.085);
  const pelGeo = new THREE.PlaneGeometry(0.08, 0.052);
  for (const side of [-1, 1]) {
    const fin = new THREE.Mesh(pecGeo, finMat);
    fin.position.set(side * 0.086, -0.02, 0.06);
    fin.rotation.set(0.28, side * 0.58, side * -0.32);
    g.add(fin);

    const pel = new THREE.Mesh(pelGeo, finMat);
    pel.position.set(side * 0.04, -0.11, 0.04);
    pel.rotation.set(0.6, side * 0.35, side * -0.5);
    g.add(pel);
  }

  // Rimmed glossy eyes
  const irisGeo = new THREE.SphereGeometry(0.028, 8, 8);
  const eyeGeo = new THREE.SphereGeometry(0.018, 8, 8);
  for (const side of [-1, 1]) {
    const iris = new THREE.Mesh(irisGeo, irisMat);
    iris.position.set(side * 0.054, 0.036, 0.215);
    g.add(iris);
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(side * 0.066, 0.038, 0.222);
    g.add(eye);
  }

  // Forked swimming tail fin
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0, -0.285);
  const tailShape = new THREE.Shape();
  tailShape.moveTo(0, 0);
  tailShape.quadraticCurveTo(-0.15, 0.125, -0.22, 0.165);
  tailShape.quadraticCurveTo(-0.11, 0.0, -0.22, -0.165);
  tailShape.quadraticCurveTo(-0.15, -0.125, 0, 0);
  const tailGeo = new THREE.ShapeGeometry(tailShape);
  tailGeo.rotateY(Math.PI / 2);
  const tail = new THREE.Mesh(tailGeo, finMat);
  tailPivot.add(tail);
  g.add(tailPivot);

  return { group: g, tailPivot };
}

// 1. Detailed Sea Turtle & Baby Hatchling with raised hexagonal scutes & 4 rowing flippers
export function createSeaTurtleMesh(
  mats: SharedMaterials,
  isHatchling = false,
): {
  group: THREE.Group;
  flippers: [THREE.Group, THREE.Group, THREE.Group, THREE.Group];
} {
  void mats;
  const g = new THREE.Group();
  const shellColor = isHatchling ? 0x5c7d5e : 0x456e50;
  const scuteColor = isHatchling ? 0x3b543e : 0x2d4b37;
  const skinColor = isHatchling ? 0x7c9c6b : 0x678a5d;
  const bellyColor = 0xd9cfa8;

  const shellMat = new THREE.MeshStandardMaterial({ color: shellColor, roughness: 0.42, metalness: 0.08 });
  const scuteMat = new THREE.MeshStandardMaterial({ color: scuteColor, roughness: 0.52 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.55 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: bellyColor, roughness: 0.6 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x161b20, roughness: 0.12 });

  // Domed carapace shell
  const domeGeo = new THREE.SphereGeometry(0.42, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56);
  domeGeo.scale(0.88, 0.46, 1.18);
  const dome = new THREE.Mesh(domeGeo, shellMat);
  dome.position.y = 0.08;
  dome.castShadow = true;
  dome.receiveShadow = true;
  g.add(dome);

  // Scalloped marginal rim & flat plastron belly
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.048, 8, 18), bellyMat);
  rim.rotation.x = Math.PI / 2;
  rim.scale.set(0.95, 1.24, 0.65);
  rim.position.y = 0.085;
  g.add(rim);
  const belly = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.28, 0.06, 14), bellyMat);
  belly.scale.set(0.96, 1, 1.22);
  belly.position.y = 0.06;
  g.add(belly);

  // Raised hexagonal scute plates across carapace
  const scuteGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.032, 6);
  const scuteOffsets: Array<[number, number, number, number]> = [
    [0, 0.258, 0.18, 1.0],
    [0, 0.275, -0.02, 1.08],
    [0, 0.242, -0.22, 0.92],
    [-0.17, 0.215, 0.1, 0.85],
    [0.17, 0.215, 0.1, 0.85],
    [-0.16, 0.205, -0.14, 0.82],
    [0.16, 0.205, -0.14, 0.82],
  ];
  for (const [sx, sy, sz, ss] of scuteOffsets) {
    const sc = new THREE.Mesh(scuteGeo, scuteMat);
    sc.position.set(sx, sy, sz);
    sc.scale.setScalar(ss);
    sc.rotation.x = sz * -0.5;
    sc.rotation.z = sx * 0.8;
    g.add(sc);
  }

  // Sculpted neck, head, beak & glossy dark eyes
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.12, 0.48);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.18, 8), skinMat);
  neck.rotation.x = Math.PI / 2 - 0.18;
  neck.position.set(0, -0.02, -0.06);
  headGroup.add(neck);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.125, 12, 10), skinMat);
  skull.scale.set(0.92, 0.82, 1.24);
  skull.position.set(0, 0.02, 0.08);
  skull.castShadow = true;
  headGroup.add(skull);
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), eyeMat);
    eye.position.set(side * 0.082, 0.055, 0.14);
    headGroup.add(eye);
  }
  g.add(headGroup);

  // Stubby tapered tail
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.18, 7), skinMat);
  tail.rotation.x = -Math.PI / 2 - 0.12;
  tail.position.set(0, 0.07, -0.52);
  g.add(tail);

  // Helper for sculpted curved paddle flipper
  const makeFlipper = (side: number, front: boolean): THREE.Group => {
    const piv = new THREE.Group();
    piv.position.set(side * (front ? 0.31 : 0.24), 0.08, front ? 0.22 : -0.32);
    const len = front ? 0.56 : 0.32;
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(len * 0.45, 0.11, len, 0.02);
    shape.quadraticCurveTo(len * 0.65, -0.11, 0, -0.06);
    shape.closePath();
    const fGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.032, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 1 });
    fGeo.rotateX(Math.PI / 2);
    if (side < 0) fGeo.scale(-1, 1, 1);
    const blade = new THREE.Mesh(fGeo, skinMat);
    blade.castShadow = true;
    blade.rotation.y = front ? side * -0.25 : side * -0.82;
    piv.add(blade);
    return piv;
  };

  const fL = makeFlipper(-1, true);
  const fR = makeFlipper(1, true);
  const bL = makeFlipper(-1, false);
  const bR = makeFlipper(1, false);
  g.add(fL, fR, bL, bR);

  g.scale.setScalar(isHatchling ? 0.52 : 1.05);
  return { group: g, flippers: [fL, fR, bL, bR] };
}

// 2. Friendly Coastal Hermit Crab with spiral conical shell, stalked eyes & animated claws
export function createHermitCrabMesh(mats: SharedMaterials): {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  claws: [THREE.Group, THREE.Group];
} {
  const g = new THREE.Group();
  const shellMat = new THREE.MeshStandardMaterial({ color: 0xe6d3b8, roughness: 0.56 });
  const bandMat = new THREE.MeshStandardMaterial({ color: 0xc97b5d, roughness: 0.52 });
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xd96846, roughness: 0.44 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x161a1e, roughness: 0.14 });
  void mats;

  // Multi-whorl spiral shell sitting angled above the crab body
  const shellGroup = new THREE.Group();
  shellGroup.position.set(0, 0.22, -0.06);
  shellGroup.rotation.set(0.32, 0.2, 0.08);
  const whorls = [
    { r: 0.22, h: 0.28, y: 0, mat: shellMat },
    { r: 0.16, h: 0.22, y: 0.14, mat: bandMat },
    { r: 0.11, h: 0.18, y: 0.26, mat: shellMat },
    { r: 0.065, h: 0.15, y: 0.36, mat: bandMat },
  ];
  whorls.forEach((w, idx) => {
    const seg = new THREE.Mesh(new THREE.ConeGeometry(w.r, w.h, 12), w.mat);
    seg.position.set(idx * 0.015, w.y, -idx * 0.03);
    seg.rotation.x = -0.35;
    seg.castShadow = true;
    shellGroup.add(seg);
  });
  g.add(shellGroup);

  // Retractable crab body emerging from shell opening
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.1, 0.16);
  const thorax = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), bodyMat);
  thorax.scale.set(1.1, 0.72, 1.0);
  bodyGroup.add(thorax);

  // Stalked eyes
  for (const side of [-1, 1]) {
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.09, 6), bodyMat);
    stalk.position.set(side * 0.042, 0.07, 0.08);
    stalk.rotation.x = 0.28;
    bodyGroup.add(stalk);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.02, 7, 7), eyeMat);
    eye.position.set(side * 0.042, 0.115, 0.095);
    bodyGroup.add(eye);
  }

  // Paired front pincer claws (left slightly larger!)
  const makeClaw = (side: number, scale: number): THREE.Group => {
    const cp = new THREE.Group();
    cp.position.set(side * 0.11, -0.01, 0.07);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.12, 6), bodyMat);
    arm.rotation.x = Math.PI / 2 - 0.2;
    arm.position.set(side * 0.02, 0, 0.05);
    cp.add(arm);
    const pincer = new THREE.Mesh(new THREE.SphereGeometry(0.055 * scale, 8, 8), bodyMat);
    pincer.scale.set(0.85, 0.78, 1.35);
    pincer.position.set(side * 0.02, 0, 0.14);
    pincer.castShadow = true;
    cp.add(pincer);
    return cp;
  };
  const cL = makeClaw(-1, 1.18);
  const cR = makeClaw(1, 0.92);
  bodyGroup.add(cL, cR);

  // 4 jointed walking legs
  for (const side of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.22, 6), bodyMat);
      leg.position.set(side * (0.14 + i * 0.02), -0.03, 0.02 - i * 0.08);
      leg.rotation.z = side * -1.05;
      leg.rotation.y = side * (i === 0 ? 0.35 : -0.25);
      bodyGroup.add(leg);
    }
  }
  g.add(bodyGroup);
  g.scale.setScalar(1.05);
  return { group: g, bodyGroup, claws: [cL, cR] };
}

// 3. Butterfly (warm patterned double wings) or Dragonfly (shimmering iridescent 4 wings)
export function createButterflyOrDragonflyMesh(
  mats: SharedMaterials,
  isDragonfly = false,
): {
  group: THREE.Group;
  wings: [THREE.Group, THREE.Group];
} {
  void mats;
  const g = new THREE.Group();

  if (isDragonfly) {
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x26b2a6,
      roughness: 0.22,
      metalness: 0.55,
    });
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0xdff7ff,
      roughness: 0.15,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
    });
    const thorax = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), bodyMat);
    thorax.scale.set(0.85, 0.85, 1.3);
    g.add(thorax);
    const abdomen = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.026, 0.36, 7), bodyMat);
    abdomen.rotation.x = Math.PI / 2;
    abdomen.position.set(0, -0.005, -0.21);
    g.add(abdomen);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), new THREE.MeshStandardMaterial({ color: 0x164e52, roughness: 0.18 }));
    head.position.set(0, 0.005, 0.08);
    g.add(head);

    const makeWingPair = (side: number): THREE.Group => {
      const piv = new THREE.Group();
      piv.position.set(side * 0.03, 0.025, 0.0);
      const wGeo = new THREE.PlaneGeometry(0.32, 0.075);
      wGeo.translate(side * 0.16, 0, 0);
      const fore = new THREE.Mesh(wGeo, wingMat);
      fore.rotation.x = -Math.PI / 2;
      fore.rotation.z = side * 0.12;
      fore.position.z = 0.03;
      const hind = new THREE.Mesh(wGeo, wingMat);
      hind.rotation.x = -Math.PI / 2;
      hind.rotation.z = side * -0.18;
      hind.position.z = -0.03;
      hind.scale.set(0.88, 1.0, 1.0);
      piv.add(fore, hind);
      return piv;
    };
    const wL = makeWingPair(-1);
    const wR = makeWingPair(1);
    g.add(wL, wR);
    g.scale.setScalar(1.22);
    return { group: g, wings: [wL, wR] };
  }

  // Butterfly with vibrant sunset-orange & cream double wings + delicate antennae
  const palette = [0xf59e0b, 0x38bdf8, 0xfb7185, 0xfacc15];
  const primaryHex = palette[Math.floor(Math.random() * palette.length)];
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.65 });
  const wingMat = new THREE.MeshStandardMaterial({
    color: primaryHex,
    roughness: 0.42,
    side: THREE.DoubleSide,
  });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.18, 4, 8), bodyMat);
  body.rotation.x = Math.PI / 2;
  g.add(body);

  for (const side of [-1, 1]) {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.1, 4), bodyMat);
    ant.position.set(side * 0.02, 0.03, 0.12);
    ant.rotation.set(0.65, 0, side * -0.35);
    g.add(ant);
  }

  const foreShape = new THREE.Shape();
  foreShape.moveTo(0, 0);
  foreShape.quadraticCurveTo(0.18, 0.18, 0.25, 0.06);
  foreShape.quadraticCurveTo(0.22, -0.04, 0, -0.02);
  const hindShape = new THREE.Shape();
  hindShape.moveTo(0, -0.01);
  hindShape.quadraticCurveTo(0.16, -0.06, 0.14, -0.17);
  hindShape.quadraticCurveTo(0.04, -0.2, 0, -0.05);

  const foreGeo = new THREE.ShapeGeometry(foreShape);
  foreGeo.rotateX(-Math.PI / 2);
  const hindGeo = new THREE.ShapeGeometry(hindShape);
  hindGeo.rotateX(-Math.PI / 2);

  const makeWing = (side: number): THREE.Group => {
    const piv = new THREE.Group();
    const f = new THREE.Mesh(foreGeo, wingMat);
    const h = new THREE.Mesh(hindGeo, wingMat);
    if (side < 0) {
      f.scale.x = -1;
      h.scale.x = -1;
    }
    piv.add(f, h);
    return piv;
  };
  const wL = makeWing(-1);
  const wR = makeWing(1);
  g.add(wL, wR);
  g.scale.setScalar(1.25);
  return { group: g, wings: [wL, wR] };
}

// 4. Translucent Bioluminescent Jellyfish with pulsating bell & waving tentacles
export function createJellyfishMesh(colorHex = 0x7fd6f5): {
  group: THREE.Group;
  bell: THREE.Mesh;
  tentacles: THREE.Mesh[];
  glowMat: THREE.MeshStandardMaterial;
} {
  const g = new THREE.Group();
  const glowMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.22,
    roughness: 0.22,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: colorHex,
    emissiveIntensity: 0.45,
    roughness: 0.3,
    transparent: true,
    opacity: 0.65,
  });

  const bellGeo = new THREE.SphereGeometry(0.24, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58);
  const bell = new THREE.Mesh(bellGeo, glowMat);
  bell.position.y = 0.08;
  g.add(bell);

  const innerCore = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), coreMat);
  innerCore.scale.set(1.0, 0.75, 1.0);
  innerCore.position.y = 0.09;
  bell.add(innerCore);

  const tentacles: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const tCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.11, 0.02, Math.sin(a) * 0.11),
      new THREE.Vector3(Math.cos(a) * 0.14, -0.18, Math.sin(a) * 0.14),
      new THREE.Vector3(Math.cos(a + 0.3) * 0.09, -0.4, Math.sin(a + 0.3) * 0.09),
      new THREE.Vector3(Math.cos(a) * 0.13, -0.58, Math.sin(a) * 0.13),
    ]);
    const tent = new THREE.Mesh(new THREE.TubeGeometry(tCurve, 10, 0.012, 5, false), glowMat);
    g.add(tent);
    tentacles.push(tent);
  }
  return { group: g, bell, tentacles, glowMat };
}

// 5. Graceful Gliding Manta Ray with articulated undulating wings & whip tail
export function createMantaRayMesh(): {
  group: THREE.Group;
  wings: [THREE.Group, THREE.Group];
} {
  const g = new THREE.Group();
  const topMat = new THREE.MeshStandardMaterial({ color: 0x3b5875, roughness: 0.34, metalness: 0.14 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xe6eef4, roughness: 0.42 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), topMat);
  body.scale.set(1.05, 0.3, 1.55);
  body.castShadow = true;
  g.add(body);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 8), bellyMat);
  belly.scale.set(1.0, 0.2, 1.4);
  belly.position.y = -0.04;
  g.add(belly);

  // Curved cephalic feeding lobes at front
  for (const side of [-1, 1]) {
    const lobe = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 6), topMat);
    lobe.rotation.x = Math.PI / 2;
    lobe.position.set(side * 0.14, 0.0, 0.38);
    g.add(lobe);
  }

  // Sculpted wide diamond wing pivots
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0.24);
  wingShape.quadraticCurveTo(0.45, 0.12, 0.85, -0.08);
  wingShape.quadraticCurveTo(0.42, -0.26, 0, -0.3);
  wingShape.closePath();
  const wGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  wGeo.rotateX(Math.PI / 2);

  const makeWing = (side: number): THREE.Group => {
    const piv = new THREE.Group();
    piv.position.set(side * 0.12, 0.02, 0.0);
    const mesh = new THREE.Mesh(wGeo, topMat);
    mesh.castShadow = true;
    if (side < 0) mesh.scale.x = -1;
    piv.add(mesh);
    return piv;
  };
  const wL = makeWing(-1);
  const wR = makeWing(1);
  g.add(wL, wR);

  // Long slender whip tail
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.95, 6), topMat);
  tail.rotation.x = -Math.PI / 2;
  tail.position.set(0, -0.01, -0.78);
  g.add(tail);

  g.scale.setScalar(0.95);
  return { group: g, wings: [wL, wR] };
}

// 6. Living Bivalve Clam with ribbed hinged valves & shimmering pearl inside
export function createLivingClamMesh(mats: SharedMaterials): {
  group: THREE.Group;
  topLid: THREE.Group;
} {
  const g = new THREE.Group();
  const shellMat = new THREE.MeshStandardMaterial({ color: 0xe8d8cc, roughness: 0.48 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xd9a8a6, roughness: 0.45 });
  const mantleMat = new THREE.MeshStandardMaterial({ color: 0xc97b84, roughness: 0.35 });

  const valveGeo = new THREE.SphereGeometry(0.28, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5);
  valveGeo.scale(1.18, 0.45, 0.95);

  const bottomValve = new THREE.Mesh(valveGeo, shellMat);
  bottomValve.rotation.x = Math.PI;
  bottomValve.position.y = 0.12;
  bottomValve.castShadow = true;
  bottomValve.receiveShadow = true;
  g.add(bottomValve);

  const mantle = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), mantleMat);
  mantle.scale.set(1.05, 0.25, 0.85);
  mantle.position.y = 0.12;
  g.add(mantle);

  const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), mats.pearl);
  pearl.position.set(0, 0.165, 0.04);
  g.add(pearl);

  const topLid = new THREE.Group();
  topLid.position.set(0, 0.12, -0.22);
  const topValve = new THREE.Mesh(valveGeo, shellMat);
  topValve.position.set(0, 0, 0.22);
  topValve.castShadow = true;
  topLid.add(topValve);
  // Subtle ribbed crest accent on upper shell
  for (let i = -2; i <= 2; i++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.38), rimMat);
    rib.position.set(i * 0.09, 0.09, 0.22);
    rib.rotation.y = i * 0.16;
    topLid.add(rib);
  }
  topLid.rotation.x = -0.38;
  g.add(topLid);
  return { group: g, topLid };
}
