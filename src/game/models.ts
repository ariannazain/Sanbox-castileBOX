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
  brickMat: THREE.MeshStandardMaterial;
  stoneBlockMat: THREE.MeshStandardMaterial;
  earthMat: THREE.MeshStandardMaterial;
  roofTileMat: THREE.MeshStandardMaterial;
  darkWoodMat: THREE.MeshStandardMaterial;
  ironMat: THREE.MeshStandardMaterial;
  ropeMat: THREE.MeshStandardMaterial;
  mossMat: THREE.MeshStandardMaterial;
  pineLeafMat: THREE.MeshStandardMaterial;
  flameMat: THREE.MeshStandardMaterial;
  redPaintMat: THREE.MeshStandardMaterial;
  whitePaintMat: THREE.MeshStandardMaterial;
  surfTealMat: THREE.MeshStandardMaterial;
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
    color: 0x3b8f68,
    roughness: 0.52,
    metalness: 0.02,
    emissive: 0x113626,
    emissiveIntensity: 0.14,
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
  const brickMat = new THREE.MeshStandardMaterial({
    map: textures.brickColor,
    normalMap: textures.brickNormal,
    normalScale: new THREE.Vector2(1.15, 1.15),
    color: 0xffffff,
    roughness: 0.86,
    metalness: 0.02,
  });
  const stoneBlockMat = new THREE.MeshStandardMaterial({
    map: textures.stoneBlockColor,
    normalMap: textures.stoneBlockNormal,
    normalScale: new THREE.Vector2(1.25, 1.25),
    color: 0xd8dcd8,
    roughness: 0.88,
    metalness: 0.04,
  });
  const earthMat = new THREE.MeshStandardMaterial({
    map: textures.earthColor,
    color: 0xd8b18a,
    roughness: 0.94,
    metalness: 0.01,
  });
  const roofTileMat = new THREE.MeshStandardMaterial({
    color: 0xa84836,
    roughness: 0.74,
    metalness: 0.05,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({
    map: textures.woodColor,
    color: 0x5c3e26,
    roughness: 0.86,
    metalness: 0.04,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x3b4046,
    roughness: 0.42,
    metalness: 0.78,
  });
  const ropeMat = new THREE.MeshStandardMaterial({
    color: 0xc8a978,
    roughness: 0.95,
    metalness: 0.0,
  });
  const mossMat = new THREE.MeshStandardMaterial({
    color: 0x4b7042,
    roughness: 0.88,
    metalness: 0.01,
  });
  const pineLeafMat = new THREE.MeshStandardMaterial({
    color: 0x2a5c3c,
    roughness: 0.76,
    metalness: 0.01,
  });
  const flameMat = new THREE.MeshStandardMaterial({
    color: 0xffd066,
    emissive: 0xff6a14,
    emissiveIntensity: 1.45,
    roughness: 0.25,
    metalness: 0.0,
  });
  const redPaintMat = new THREE.MeshStandardMaterial({
    color: 0xcf4238,
    roughness: 0.52,
    metalness: 0.08,
  });
  const whitePaintMat = new THREE.MeshStandardMaterial({
    color: 0xf4f1ea,
    roughness: 0.56,
    metalness: 0.04,
  });
  const surfTealMat = new THREE.MeshStandardMaterial({
    color: 0x229eb3,
    roughness: 0.28,
    metalness: 0.08,
  });

  const all = [
    sandCastle, sandDark, sandWet, wood, driftwood, rock, foliage, foliageAlt,
    palmFrondMat, grassTuftMat, shrubLeafMat,
    grass, seaweed, snowCap, coralRed, coralPink, shellPink, pearl, gold,
    starOrange, brass, glassBottle, waterPool, lanternEmissive, flagCoral,
    flagTeal, crabScoutShell, crabClawShell, crabKingShell, crabBelly,
    crabEyeWhite, crabPupil, sailWhite, collectibleRing, hiddenProxy,
    gullWhite, gullWingTip, gullBeak, cloudMat, umbrellaStripeMat,
    brickMat, stoneBlockMat, earthMat, roofTileMat, darkWoodMat,
    ironMat, ropeMat, mossMat, pineLeafMat, flameMat, redPaintMat, whitePaintMat, surfTealMat,
  ];

  return {
    sandCastle, sandDark, sandWet, wood, driftwood, rock, foliage, foliageAlt,
    palmFrondMat, grassTuftMat, shrubLeafMat,
    grass, seaweed, snowCap, coralRed, coralPink, shellPink, pearl, gold,
    starOrange, brass, glassBottle, waterPool, lanternEmissive, flagCoral,
    flagTeal, crabScoutShell, crabClawShell, crabKingShell, crabBelly,
    crabEyeWhite, crabPupil, sailWhite, collectibleRing, hiddenProxy,
    gullWhite, gullWingTip, gullBeak, cloudMat, umbrellaStripeMat,
    brickMat, stoneBlockMat, earthMat, roofTileMat, darkWoodMat,
    ironMat, ropeMat, mossMat, pineLeafMat, flameMat, redPaintMat, whitePaintMat, surfTealMat,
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

export function createVolumetricLighthouseBeamMaterial(colorHex = 0xffdf99): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vViewDirW;
      void main() {
        vUv = uv;
        vec4 wPos = modelMatrix * vec4(position, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDirW = normalize(cameraPosition - wPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * wPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vViewDirW;
      void main() {
        if (uOpacity <= 0.002) discard;
        // Soft radial edge feathering eliminates hard geometric cone silhouettes!
        float fresnel = abs(dot(normalize(vNormalW), normalize(vViewDirW)));
        float edgeFade = pow(clamp(fresnel, 0.0, 1.0), 2.35);
        // Bright lantern origin fading smoothly outward into misty coastal air
        float distFromSource = clamp(1.0 - vUv.y, 0.0, 1.0);
        float lenFade = smoothstep(0.0, 0.07, distFromSource) * pow(max(0.0, 1.0 - distFromSource), 1.85);
        float alpha = edgeFade * lenFade * uOpacity;
        gl_FragColor = vec4(uColor * (1.0 + distFromSource * 0.25), alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

export function createContactShadowDisc(
  wetRingAlpha: THREE.Texture,
  _radiusX: number,
  _radiusZ = _radiusX,
  _opacity = 0.28,
): THREE.Mesh {
  // Hidden placeholder: prevents floating/tilting circular rings on slopes or tilted assets
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.01, 0.01),
    new THREE.MeshBasicMaterial({
      alphaMap: wetRingAlpha,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  mesh.visible = false;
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
  beamPivot?: THREE.Group;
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
         // Authentic jagged branching Voronoi fracture fissures driven by uErosion (no scribble stripes!)
         float dmgT = smoothstep(0.08, 0.95, uErosion);
         if (dmgT > 0.001) {
           vec2 fp = vLocalSandPos.xz * 2.1 + vec2(vLocalSandPos.y * 1.45, uSeed * 0.61);
           // Slight organic warp so fractures crack along grain instead of straight lines
           fp += vec2(
             sin(fp.y * 3.7 + uSeed) * 0.12 + cos(fp.x * 6.3 - vLocalSandPos.y * 4.1) * 0.05,
             cos(fp.x * 3.3 - uSeed * 0.8) * 0.12 + sin(fp.y * 6.1 + vLocalSandPos.y * 3.8) * 0.05
           );
           vec2 nCell = floor(fp);
           vec2 fCell = fract(fp);
           float md1 = 8.0;
           float md2 = 8.0;
           for (int j = -1; j <= 1; j++) {
             for (int i = -1; i <= 1; i++) {
               vec2 g = vec2(float(i), float(j));
               vec2 h = fract(sin(vec2(dot(nCell + g, vec2(127.1, 311.7)), dot(nCell + g, vec2(269.5, 183.3)))) * 43758.5453);
               vec2 r = g + (0.14 + 0.72 * h) - fCell;
               float d = dot(r, r);
               if (d < md1) {
                 md2 = md1;
                 md1 = d;
               } else if (d < md2) {
                 md2 = d;
               }
             }
           }
           float edgeDist = sqrt(md2) - sqrt(md1);
           float crackWidth = mix(0.025, 0.085, dmgT);
           float fissureCore = 1.0 - smoothstep(0.0, crackWidth, edgeDist);
           float fissureLip = exp(-pow((edgeDist - crackWidth * 1.25) / 0.045, 2.0)) * (1.0 - fissureCore);
           float seaScour = smoothstep(-0.7, 0.7, vLocalSandPos.z) * (0.45 + 0.55 * (1.0 - hNorm));
           float patchMask = smoothstep(0.22, 0.65, sin(vLocalSandPos.x * 1.9 + uSeed) * cos(vLocalSandPos.y * 2.1 - vLocalSandPos.z * 1.7) * 0.5 + 0.5 + dmgT * 0.45);
           float crackMask = clamp(fissureCore * dmgT * (0.65 + seaScour * 0.55) * patchMask, 0.0, 1.0);
           diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.12, 1.09, 1.04), fissureLip * dmgT * 0.28);
           diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.32, 0.27, 0.22), crackMask * 0.92);
         }`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
         // Realistic satin-matte damp coastal sand (~0.48 roughness), drying cleanly to soft matte!
         roughnessFactor = mix(roughnessFactor, 0.48, clamp(localWet * 0.92, 0.0, 1.0));`,
      );
  };
  mat.customProgramCacheKey = () => `wet-sand-melt-v12-${maxLocalY.toFixed(1)}-${meltMode.toFixed(0)}`;
  return { mat, uniforms };
}

function createSoftWetStainMesh(wetRingAlpha: THREE.Texture, _radius = 1.38): THREE.Mesh {
  // Hidden placeholder: prevents tilting circular horizon rings on sloped/tilting assets!
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.01, 0.01),
    new THREE.MeshStandardMaterial({
      alphaMap: wetRingAlpha,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  mesh.visible = false;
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
  const halfSpan = CELL_SIZE * 0.68; // Deep overlap eliminates cracks/seams between joined blocks!
  const isHorizontal = dx !== 0;
  const w = isHorizontal ? halfSpan : thick;
  const d = isHorizontal ? thick : halfSpan;

  // Wide flared sand apron blends walls smoothly down into the beach & neighboring aprons
  const base = new THREE.Mesh(
    createBeveledSandBlock(w + 0.24, 0.3, d + 0.24, 0.14, 0.08),
    darkSandMat,
  );
  base.position.set(dx * (halfSpan * 0.42), -0.02, dz * (halfSpan * 0.42));
  base.castShadow = true;
  base.receiveShadow = true;
  parent.add(base);

  const wing = new THREE.Mesh(
    createBeveledSandBlock(w, wallHeight, d, 0.12, 0.07),
    sandMat,
  );
  wing.position.set(dx * (halfSpan * 0.43), 0.12, dz * (halfSpan * 0.43));
  wing.castShadow = true;
  wing.receiveShadow = true;
  parent.add(wing);

  // Rounded continuous parapet lip & battlement merlon
  const parapet = new THREE.Mesh(
    createBeveledSandBlock(w + 0.06, 0.12, d + 0.06, 0.06, 0.03),
    sandMat,
  );
  parapet.position.set(dx * (halfSpan * 0.43), wallHeight + 0.08, dz * (halfSpan * 0.43));
  parapet.castShadow = true;
  parent.add(parapet);
  if (trackFn) trackFn(parapet, 0.88);

  const merlon = new THREE.Mesh(
    createBeveledSandBlock(0.32, 0.26, 0.32, 0.06, 0.04),
    sandMat,
  );
  merlon.position.set(dx * (CELL_SIZE * 0.43), wallHeight + 0.16, dz * (CELL_SIZE * 0.43));
  merlon.castShadow = true;
  parent.add(merlon);
  if (trackFn) trackFn(merlon, 0.9);

  const snow = new THREE.Mesh(
    createBeveledSandBlock(w * 0.94, 0.09, d * 0.94, 0.05, 0.02),
    mats.snowCap,
  );
  snow.position.set(dx * (halfSpan * 0.43), wallHeight + 0.18, dz * (halfSpan * 0.43));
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
  thick = 0.84,
  trackFn?: (obj: THREE.Object3D, weight?: number) => void,
): THREE.Mesh {
  const diagLen = CELL_SIZE * 0.92;
  const angle = Math.atan2(dx, dz);
  const pivot = new THREE.Group();
  pivot.rotation.y = angle;

  const base = new THREE.Mesh(
    createBeveledSandBlock(thick + 0.2, 0.3, diagLen, 0.12, 0.08),
    darkSandMat,
  );
  base.position.set(0, -0.02, diagLen * 0.45);
  base.castShadow = true;
  base.receiveShadow = true;
  pivot.add(base);

  const wing = new THREE.Mesh(
    createBeveledSandBlock(thick, wallHeight, diagLen, 0.1, 0.06),
    sandMat,
  );
  wing.position.set(0, 0.12, diagLen * 0.45);
  wing.castShadow = true;
  wing.receiveShadow = true;
  pivot.add(wing);

  const snow = new THREE.Mesh(
    createBeveledSandBlock(thick * 0.9, 0.09, diagLen * 0.92, 0.04, 0.02),
    mats.snowCap,
  );
  snow.position.set(0, wallHeight + 0.15, diagLen * 0.45);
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
  let beamPivot: THREE.Group | undefined;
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
    kind === 'sand_dome' ||
    kind === 'sand_pyramid' ||
    kind === 'sand_arch' ||
    kind === 'turret' ||
    kind === 'breakwater' ||
    kind === 'flag' ||
    kind === 'shell' ||
    kind === 'starfish';

  const maxLocalY =
    kind === 'castle_fort'
      ? 2.95
      : kind === 'tower'
        ? 2.25 + (stackLevel - 1) * 1.05
        : kind === 'castle_gate'
          ? 2.15 + (stackLevel - 1) * 0.7
          : kind === 'sand_pyramid'
            ? 2.25
            : kind === 'sand_dome'
              ? 2.05
              : kind === 'sand_arch'
                ? 2.1
                : kind === 'castle_bridge'
                  ? 1.48
                  : kind === 'wall'
                    ? 1.38 + (stackLevel - 1) * 0.72
                    : kind === 'turret'
                      ? 1.55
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

    // Decorative sand molding cornice & brass arrow-slit ring for richer silhouette
    const cornice = new THREE.Mesh(
      new THREE.CylinderGeometry(isCornerOrEnd ? 0.6 : 0.54, isCornerOrEnd ? 0.56 : 0.5, 0.11, 16),
      activeSandDarkMat,
    );
    cornice.position.y = height + 0.08;
    cornice.castShadow = true;
    group.add(cornice);
    trackMeltPart(cornice, 0.84);

    // Extra vertical stacking detail (Lv.2 arched windows, Lv.3 mini banner turret!)
    if (stackLevel >= 2) {
      const win = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.2, 4, 8), mats.darkWoodMat);
      win.position.set(0, height * 0.68, 0.5);
      group.add(win);
      trackMeltPart(win, 0.65);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.14), activeSandDarkMat);
      sill.position.set(0, height * 0.56, 0.53);
      group.add(sill);
      trackMeltPart(sill, 0.62);
    }
    if (stackLevel >= 3) {
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.62, 14), mats.coralRed);
      roof.position.y = height + 0.52;
      roof.castShadow = true;
      group.add(roof);
      trackMeltPart(roof, 0.92);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), mats.brass);
      finial.position.y = height + 0.85;
      group.add(finial);
      trackMeltPart(finial, 0.95);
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

    // Twisted rope lashings & tidal moss tufts on wave-breaker pilings
    const bwRopeMat = registerWetProp(mats.ropeMat, 0.58, 0.9);
    for (const px of [-0.62, 0, 0.62]) {
      const lash = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.022, 6, 12), bwRopeMat);
      lash.rotation.x = Math.PI / 2;
      lash.position.set(px, 0.5, -0.5);
      group.add(lash);
      trackMeltPart(lash, 0.32);
    }
    const bwMoss = new THREE.Mesh(createSmoothRockGeo(0.24, 53), registerWetProp(mats.mossMat, 0.55, 0.85));
    bwMoss.scale.set(1.4, 0.32, 0.9);
    bwMoss.position.set(-0.22, 0.34, 0.54);
    group.add(bwMoss);
    trackMeltPart(bwMoss, 0.3);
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

    // Mid-shaft molded stone/sand belt ring & balcony corbels
    const midBelt = new THREE.Mesh(new THREE.TorusGeometry(topR + 0.06, 0.065, 8, 20), activeSandDarkMat);
    midBelt.rotation.x = Math.PI / 2;
    midBelt.position.y = height * 0.54;
    group.add(midBelt);
    trackMeltPart(midBelt, 0.72);
    const upperCollar = new THREE.Mesh(new THREE.CylinderGeometry(topR + 0.14, topR + 0.02, 0.16, 18), activeSandDarkMat);
    upperCollar.position.y = height - 0.02;
    upperCollar.castShadow = true;
    group.add(upperCollar);
    trackMeltPart(upperCollar, 0.84);

    // Arched recessed windows with timber frames & sills on front and side faces
    for (let lv = 0; lv < stackLevel; lv++) {
      for (const ang of [0, Math.PI / 2, -Math.PI / 2]) {
        if (lv > 0 && ang !== 0) continue;
        const winG = new THREE.Group();
        winG.position.set(Math.sin(ang) * (topR + 0.08), 1.0 + lv * 1.02, Math.cos(ang) * (topR + 0.08));
        winG.rotation.y = ang;
        const win = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.22, 4, 8), mats.darkWoodMat);
        winG.add(win);
        const sill = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.12), activeSandDarkMat);
        sill.position.set(0, -0.18, 0.04);
        winG.add(sill);
        group.add(winG);
        trackMeltPart(winG, 0.62);
      }
    }

    // Brass spire finial even on Lv.1 tower
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), mats.brass);
    finial.position.y = height + 1.02;
    group.add(finial);
    trackMeltPart(finial, 0.94);

    if (stackLevel >= 2) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 0.9, 6), mats.darkWoodMat);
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

    // Reinforced bronze cheek plates & stabilizer collar
    const muzzleRing = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.036, 8, 16), mats.ironMat);
    muzzleRing.position.set(0, 0, 0.88);
    turretHead.add(muzzleRing);
    for (const sx of [-0.34, 0.34]) {
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.28, 0.42), mats.darkWoodMat);
      cheek.position.set(sx, -0.06, 0.05);
      turretHead.add(cheek);
    }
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

    // Brass finials on twin gatehouse spires & iron crossbar on portcullis
    for (const sx of [-0.62, 0.62]) {
      const gFinial = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), mats.brass);
      gFinial.position.set(sx, h + 0.66, 0);
      group.add(gFinial);
      trackMeltPart(gFinial, 0.94);
    }
    for (const by of [0.32, 0.68]) {
      const cross = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.045, 0.05), mats.ironMat);
      cross.position.set(0, by, 0.37);
      group.add(cross);
      trackMeltPart(cross, 0.68);
    }
    // Arch keystone & glowing flanking mini-torches
    const keystone = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.16), activeSandDarkMat);
    keystone.position.set(0, h - 0.86, 0.39);
    group.add(keystone);
    trackMeltPart(keystone, 0.82);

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

    const archDoor = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.38, 4, 10), mats.darkWoodMat);
    archDoor.scale.set(1, 1, 0.32);
    archDoor.position.set(0, 0.62, 0.86);
    group.add(archDoor);
    trackMeltPart(archDoor, 0.64);
    // Keep arched windows, merlon parapet trim & brass finials on corner towers
    for (const ang of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      const kw = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.2, 4, 8), mats.darkWoodMat);
      kw.position.set(Math.sin(ang) * 0.52, 2.02, Math.cos(ang) * 0.52);
      kw.rotation.y = ang;
      group.add(kw);
      trackMeltPart(kw, 0.86);
    }
    for (const [cx, cz] of corners) {
      const fin = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), mats.brass);
      fin.position.set(cx, 2.28, cz);
      group.add(fin);
      trackMeltPart(fin, 0.88);
    }
    // Front courtyard stone-trimmed entrance steps
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 0.34), activeSandDarkMat);
    step.position.set(0, 0.16, 1.12);
    step.receiveShadow = true;
    group.add(step);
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
    // End abutment piers with decorative corner bollard caps
    for (const sx of [-0.88, 0.88]) {
      const pier = new THREE.Mesh(
        createBeveledSandBlock(0.42, 0.96, 1.24, 0.08, 0.04),
        activeSandDarkMat,
      );
      pier.position.set(sx, 0, 0);
      pier.castShadow = true;
      pier.receiveShadow = true;
      group.add(pier);
      for (const sz of [-0.46, 0.46]) {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mats.brass);
        cap.position.set(sx, 1.0, sz);
        group.add(cap);
        trackMeltPart(cap, 0.88);
      }
    }
    // Arch keystone accents on both faces
    for (const sz of [-0.54, 0.54]) {
      const ks = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.08), activeSandDarkMat);
      ks.position.set(0, 0.54, sz);
      group.add(ks);
      trackMeltPart(ks, 0.65);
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
  } else if (kind === 'sand_dome') {
    // Classic European sculpted sand dome pavilion with fluted pilasters & cupola
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.96, 0.28, 20), activeSandDarkMat);
    plinth.position.y = 0.14;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    group.add(plinth);
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.74, 0.78, 20), activeSandMat);
    drum.position.y = 0.62;
    drum.castShadow = true;
    drum.receiveShadow = true;
    group.add(drum);
    trackMeltPart(drum, 0.74);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.76, 10), activeSandDarkMat);
      pil.position.set(Math.cos(a) * 0.71, 0.62, Math.sin(a) * 0.71);
      pil.castShadow = true;
      group.add(pil);
      trackMeltPart(pil, 0.74);
    }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.075, 8, 24), activeSandDarkMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1.02;
    group.add(ring);
    trackMeltPart(ring, 0.85);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.7, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), activeSandMat);
    dome.position.y = 1.0;
    dome.castShadow = true;
    dome.receiveShadow = true;
    group.add(dome);
    trackMeltPart(dome, 0.9);
    const cupola = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.28, 12), activeSandDarkMat);
    cupola.position.y = 1.76;
    cupola.castShadow = true;
    group.add(cupola);
    trackMeltPart(cupola, 0.95);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 12), mats.brass);
    spire.position.y = 2.04;
    group.add(spire);
    trackMeltPart(spire, 0.96);
    if (hasN) addWallWing(group, mats, activeSandMat, activeSandDarkMat, 0, -1, 0.96, 0.78, trackMeltPart);
    if (hasE) addWallWing(group, mats, activeSandMat, activeSandDarkMat, 1, 0, 0.96, 0.78, trackMeltPart);
    if (hasS) addWallWing(group, mats, activeSandMat, activeSandDarkMat, 0, 1, 0.96, 0.78, trackMeltPart);
    if (hasW) addWallWing(group, mats, activeSandMat, activeSandDarkMat, -1, 0, 0.96, 0.78, trackMeltPart);
    if (hasNE) addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, 1, -1, 0.9, 0.72, trackMeltPart);
    if (hasSE) addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, 1, 1, 0.9, 0.72, trackMeltPart);
    if (hasSW) addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, -1, 1, 0.9, 0.72, trackMeltPart);
    if (hasNW) addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, -1, -1, 0.9, 0.72, trackMeltPart);
  } else if (kind === 'sand_pyramid') {
    // Stepped ancient sand pyramid monument with stair ramp & golden capstone
    const tiers: Array<[number, number, number]> = [
      [1.76, 0.42, 0.21],
      [1.36, 0.4, 0.6],
      [0.98, 0.38, 0.97],
      [0.62, 0.36, 1.32],
    ];
    tiers.forEach(([w, h, y], idx) => {
      const blk = new THREE.Mesh(
        createBeveledSandBlock(w, h, w, 0.08, 0.03),
        idx % 2 === 0 ? activeSandMat : activeSandDarkMat,
      );
      blk.position.y = y - h / 2;
      blk.castShadow = true;
      blk.receiveShadow = true;
      group.add(blk);
      trackMeltPart(blk, 0.6 + idx * 0.1);
    });
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.56, 4), mats.brass);
    cap.rotation.y = Math.PI / 4;
    cap.position.y = 1.76;
    cap.castShadow = true;
    group.add(cap);
    trackMeltPart(cap, 0.95);
    const stair = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.92, 0.85), activeSandDarkMat);
    stair.position.set(0, 0.42, 0.62);
    stair.rotation.x = 0.62;
    stair.castShadow = true;
    stair.receiveShadow = true;
    group.add(stair);
    trackMeltPart(stair, 0.72);
    const entry = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.18), mats.darkWoodMat);
    entry.position.set(0, 0.98, 0.46);
    group.add(entry);
    trackMeltPart(entry, 0.78);
    if (hasN) addWallWing(group, mats, activeSandMat, activeSandDarkMat, 0, -1, 0.76, 0.88, trackMeltPart);
    if (hasE) addWallWing(group, mats, activeSandMat, activeSandDarkMat, 1, 0, 0.76, 0.88, trackMeltPart);
    if (hasS) addWallWing(group, mats, activeSandMat, activeSandDarkMat, 0, 1, 0.76, 0.88, trackMeltPart);
    if (hasW) addWallWing(group, mats, activeSandMat, activeSandDarkMat, -1, 0, 0.76, 0.88, trackMeltPart);
    if (hasNE) addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, 1, -1, 0.72, 0.74, trackMeltPart);
    if (hasSE) addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, 1, 1, 0.72, 0.74, trackMeltPart);
    if (hasSW) addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, -1, 1, 0.72, 0.74, trackMeltPart);
    if (hasNW) addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, -1, -1, 0.72, 0.74, trackMeltPart);
  } else if (kind === 'sand_arch') {
    // Artistic sculpted sand arch gateway with side shell medallions & cornice
    const baseL = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 0.24, 14), activeSandDarkMat);
    baseL.position.set(-0.62, 0.12, 0);
    baseL.castShadow = true;
    baseL.receiveShadow = true;
    group.add(baseL);
    const baseR = baseL.clone();
    baseR.position.x = 0.62;
    group.add(baseR);
    for (const sx of [-0.62, 0.62]) {
      const col = new THREE.Mesh(createSculptedTowerGeo(0.3, 0.26, 1.38), activeSandMat);
      col.position.set(sx, 0.18, 0);
      col.castShadow = true;
      col.receiveShadow = true;
      group.add(col);
      trackMeltPart(col, 0.76);
      const top = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.34, 12), activeSandDarkMat);
      top.position.set(sx, 1.72, 0);
      top.castShadow = true;
      group.add(top);
      trackMeltPart(top, 0.9);
    }
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.22, 12, 22, Math.PI), activeSandMat);
    arch.position.y = 1.24;
    arch.castShadow = true;
    arch.receiveShadow = true;
    group.add(arch);
    trackMeltPart(arch, 0.88);
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), activeShellMat);
    crown.position.set(0, 1.92, 0.12);
    group.add(crown);
    trackMeltPart(crown, 0.94);
    if (hasN) addWallWing(group, mats, activeSandMat, activeSandDarkMat, 0, -1, 0.9, 0.7, trackMeltPart);
    if (hasS) addWallWing(group, mats, activeSandMat, activeSandDarkMat, 0, 1, 0.9, 0.7, trackMeltPart);
    if (hasE) addWallWing(group, mats, activeSandMat, activeSandDarkMat, 1, 0, 0.98, 0.76, trackMeltPart);
    if (hasW) addWallWing(group, mats, activeSandMat, activeSandDarkMat, -1, 0, 0.98, 0.76, trackMeltPart);
    if (hasNE) addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, 1, -1, 0.88, 0.66, trackMeltPart);
    if (hasSE) addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, 1, 1, 0.88, 0.66, trackMeltPart);
    if (hasSW) addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, -1, 1, 0.88, 0.66, trackMeltPart);
    if (hasNW) addDiagonalWallWing(group, mats, activeSandMat, activeSandDarkMat, -1, -1, 0.88, 0.66, trackMeltPart);
  } else if (kind === 'brick_wall') {
    const bMat = registerWetProp(mats.brickMat, 0.46, 0.45);
    const capMat = registerWetProp(mats.stoneBlockMat, 0.48, 0.42);
    const height = 1.12 + (stackLevel - 1) * 0.68;
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.76, height, 0.76), bMat);
    pier.position.y = height / 2;
    pier.castShadow = true;
    pier.receiveShadow = true;
    group.add(pier);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.18, 0.92), capMat);
    plinth.position.y = 0.09;
    plinth.receiveShadow = true;
    group.add(plinth);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.12, 0.84), capMat);
    cap.position.y = height + 0.06;
    cap.castShadow = true;
    group.add(cap);
    const addWing = (dx: number, dz: number, len = CELL_SIZE * 0.68) => {
      const ang = Math.atan2(dx, dz);
      const piv = new THREE.Group();
      piv.rotation.y = ang;
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.18, len), capMat);
      base.position.set(0, 0.09, len * 0.46);
      base.receiveShadow = true;
      piv.add(base);
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.54, height * 0.92, len), bMat);
      wall.position.set(0, height * 0.46, len * 0.46);
      wall.castShadow = true;
      wall.receiveShadow = true;
      piv.add(wall);
      const cope = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, len), capMat);
      cope.position.set(0, height * 0.92 + 0.05, len * 0.46);
      piv.add(cope);
      group.add(piv);
    };
    if (hasN) addWing(0, -1);
    if (hasE) addWing(1, 0);
    if (hasS) addWing(0, 1);
    if (hasW) addWing(-1, 0);
    if (hasNE) addWing(1, -1, CELL_SIZE * 0.9);
    if (hasSE) addWing(1, 1, CELL_SIZE * 0.9);
    if (hasSW) addWing(-1, 1, CELL_SIZE * 0.9);
    if (hasNW) addWing(-1, -1, CELL_SIZE * 0.9);
    if (mask === 0) {
      const span = new THREE.Mesh(new THREE.BoxGeometry(1.66, height * 0.9, 0.56), bMat);
      span.position.y = height * 0.45;
      span.castShadow = true;
      span.receiveShadow = true;
      group.add(span);
      const sc = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.1, 0.64), capMat);
      sc.position.y = height * 0.9 + 0.05;
      group.add(sc);
      for (const bx of [-0.56, 0.56]) {
        const buttress = new THREE.Mesh(new THREE.BoxGeometry(0.26, height * 0.54, 0.76), capMat);
        buttress.position.set(bx, height * 0.27, 0);
        group.add(buttress);
      }
    }
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.3);
    group.add(wetBaseRing);
  } else if (kind === 'brick_house') {
    const bMat = registerWetProp(mats.brickMat, 0.48, 0.44);
    const stoneMat = registerWetProp(mats.stoneBlockMat, 0.46, 0.42);
    const roofMat = registerWetProp(mats.roofTileMat, 0.52, 0.38);
    const winGlass = new THREE.MeshStandardMaterial({ color: 0xffe49e, emissive: 0xffa840, emissiveIntensity: 0.45, roughness: 0.25 });
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.24, 1.68), stoneMat);
    plinth.position.y = 0.12;
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    group.add(plinth);
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.18, 1.44), bMat);
    body.position.y = 0.82;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    // Pitched terracotta tile roof
    const roofGeo = new THREE.ConeGeometry(1.42, 0.94, 4);
    roofGeo.rotateY(Math.PI / 4);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.scale.set(1.08, 1.0, 0.94);
    roof.position.y = 1.84;
    roof.castShadow = true;
    group.add(roof);
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.72, 0.28), stoneMat);
    chimney.position.set(0.46, 2.02, -0.24);
    chimney.castShadow = true;
    group.add(chimney);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.68, 0.08), mats.darkWoodMat);
    door.position.set(0, 0.58, 0.73);
    group.add(door);
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, 0.28), stoneMat);
    step.position.set(0, 0.22, 0.84);
    group.add(step);
    for (const wx of [-0.5, 0.5]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.3, 0.07), winGlass);
      win.position.set(wx, 0.88, 0.73);
      group.add(win);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.12), stoneMat);
      frame.position.set(wx, 0.71, 0.75);
      group.add(frame);
    }
    const addCourtyardLink = (dx: number, dz: number, len = CELL_SIZE * 0.68) => {
      const piv = new THREE.Group();
      piv.rotation.y = Math.atan2(dx, dz);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.22, len), stoneMat);
      deck.position.set(0, 0.11, len * 0.45);
      deck.receiveShadow = true;
      piv.add(deck);
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.92, len), bMat);
      wall.position.set(0, 0.52, len * 0.45);
      wall.castShadow = true;
      wall.receiveShadow = true;
      piv.add(wall);
      const cope = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, len), stoneMat);
      cope.position.set(0, 1.01, len * 0.45);
      piv.add(cope);
      group.add(piv);
    };
    if (hasN) addCourtyardLink(0, -1);
    if (hasE) addCourtyardLink(1, 0);
    if (hasS) addCourtyardLink(0, 1);
    if (hasW) addCourtyardLink(-1, 0);
    if (hasNE) addCourtyardLink(1, -1, CELL_SIZE * 0.88);
    if (hasSE) addCourtyardLink(1, 1, CELL_SIZE * 0.88);
    if (hasSW) addCourtyardLink(-1, 1, CELL_SIZE * 0.88);
    if (hasNW) addCourtyardLink(-1, -1, CELL_SIZE * 0.88);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.62);
    group.add(wetBaseRing);
  } else if (kind === 'stone_wall') {
    const sMat = registerWetProp(mats.stoneBlockMat, 0.44, 0.36);
    const mMat = registerWetProp(mats.mossMat, 0.56, 0.86);
    const height = 1.18 + (stackLevel - 1) * 0.7;
    const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.6, height, 8), sMat);
    pier.position.y = height / 2;
    pier.castShadow = true;
    pier.receiveShadow = true;
    group.add(pier);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.24), sMat);
      m.position.set(Math.cos(a) * 0.36, height + 0.11, Math.sin(a) * 0.36);
      m.castShadow = true;
      group.add(m);
    }
    const addWing = (dx: number, dz: number, len = CELL_SIZE * 0.68) => {
      const piv = new THREE.Group();
      piv.rotation.y = Math.atan2(dx, dz);
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.2, len), sMat);
      base.position.set(0, 0.1, len * 0.46);
      base.receiveShadow = true;
      piv.add(base);
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.62, height * 0.9, len), sMat);
      w.position.set(0, height * 0.45, len * 0.46);
      w.castShadow = true;
      w.receiveShadow = true;
      piv.add(w);
      const cope = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.11, len), sMat);
      cope.position.set(0, height * 0.9 + 0.055, len * 0.46);
      piv.add(cope);
      group.add(piv);
    };
    if (hasN) addWing(0, -1);
    if (hasE) addWing(1, 0);
    if (hasS) addWing(0, 1);
    if (hasW) addWing(-1, 0);
    if (hasNE) addWing(1, -1, CELL_SIZE * 0.9);
    if (hasSE) addWing(1, 1, CELL_SIZE * 0.9);
    if (hasSW) addWing(-1, 1, CELL_SIZE * 0.9);
    if (hasNW) addWing(-1, -1, CELL_SIZE * 0.9);
    if (mask === 0) {
      const span = new THREE.Mesh(new THREE.BoxGeometry(1.66, height * 0.88, 0.64), sMat);
      span.position.y = height * 0.44;
      span.castShadow = true;
      span.receiveShadow = true;
      group.add(span);
      for (const mx of [-0.52, 0, 0.52]) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.3), sMat);
        m.position.set(mx, height * 0.88 + 0.12, 0.16);
        m.castShadow = true;
        group.add(m);
      }
    }
    const moss = new THREE.Mesh(createSmoothRockGeo(0.24, 71), mMat);
    moss.scale.set(1.25, 0.28, 0.9);
    moss.position.set(0.26, 0.22, 0.38);
    group.add(moss);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.35);
    group.add(wetBaseRing);
  } else if (kind === 'stone_chapel') {
    // Classic European coastal stone chapel with bell steeple & rose window
    const sMat = registerWetProp(mats.stoneBlockMat, 0.46, 0.38);
    const roofMat = registerWetProp(mats.roofTileMat, 0.5, 0.4);
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.24, 2.06), sMat);
    base.position.y = 0.12;
    base.receiveShadow = true;
    group.add(base);
    const nave = new THREE.Mesh(new THREE.BoxGeometry(1.44, 1.24, 1.64), sMat);
    nave.position.set(0, 0.82, 0.08);
    nave.castShadow = true;
    nave.receiveShadow = true;
    group.add(nave);
    const naveRoof = new THREE.Mesh(new THREE.ConeGeometry(1.24, 0.78, 4), roofMat);
    naveRoof.rotation.y = Math.PI / 4;
    naveRoof.scale.set(0.94, 1.0, 1.15);
    naveRoof.position.set(0, 1.82, 0.08);
    naveRoof.castShadow = true;
    group.add(naveRoof);
    const steeple = new THREE.Mesh(new THREE.BoxGeometry(0.68, 2.18, 0.68), sMat);
    steeple.position.set(0, 1.3, -0.56);
    steeple.castShadow = true;
    group.add(steeple);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.12, 8), roofMat);
    spire.position.set(0, 2.94, -0.56);
    spire.castShadow = true;
    group.add(spire);
    const finialV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.06), mats.brass);
    finialV.position.set(0, 3.62, -0.56);
    group.add(finialV);
    const finialH = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.055, 0.055), mats.brass);
    finialH.position.set(0, 3.66, -0.56);
    group.add(finialH);
    const door = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.32, 4, 10), mats.darkWoodMat);
    door.scale.set(1, 1, 0.25);
    door.position.set(0, 0.56, 0.9);
    group.add(door);
    const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 12), mats.lanternEmissive);
    rose.rotation.x = Math.PI / 2;
    rose.position.set(0, 1.16, 0.89);
    group.add(rose);
    for (const sx of [-0.72, 0.72]) {
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.86, 0.24), sMat);
      b1.position.set(sx, 0.64, 0.36);
      group.add(b1);
      const b2 = b1.clone();
      b2.position.z = -0.22;
      group.add(b2);
    }
    const addStoneLink = (dx: number, dz: number, len = CELL_SIZE * 0.68) => {
      const piv = new THREE.Group();
      piv.rotation.y = Math.atan2(dx, dz);
      const slab = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.22, len), sMat);
      slab.position.set(0, 0.11, len * 0.46);
      slab.receiveShadow = true;
      piv.add(slab);
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.94, len), sMat);
      wall.position.set(0, 0.54, len * 0.46);
      wall.castShadow = true;
      wall.receiveShadow = true;
      piv.add(wall);
      group.add(piv);
    };
    if (hasN) addStoneLink(0, -1);
    if (hasE) addStoneLink(1, 0);
    if (hasS) addStoneLink(0, 1);
    if (hasW) addStoneLink(-1, 0);
    if (hasNE) addStoneLink(1, -1, CELL_SIZE * 0.88);
    if (hasSE) addStoneLink(1, 1, CELL_SIZE * 0.88);
    if (hasSW) addStoneLink(-1, 1, CELL_SIZE * 0.88);
    if (hasNW) addStoneLink(-1, -1, CELL_SIZE * 0.88);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.72);
    group.add(wetBaseRing);
  } else if (kind === 'wood_wall') {
    const wMat = registerWetProp(mats.darkWoodMat, 0.52, 0.42);
    const rMat = registerWetProp(mats.ropeMat, 0.58, 0.9);
    const height = 1.16 + (stackLevel - 1) * 0.62;
    const addStake = (px: number, pz: number, h: number) => {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.12, h, 8), wMat);
      log.position.set(px, h / 2, pz);
      log.castShadow = true;
      log.receiveShadow = true;
      group.add(log);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.22, 8), wMat);
      tip.position.set(px, h + 0.11, pz);
      tip.castShadow = true;
      group.add(tip);
    };
    addStake(0, 0, height + 0.14);
    const addPalisadeArm = (dx: number, dz: number, len = CELL_SIZE * 0.68) => {
      const ang = Math.atan2(dx, dz);
      const piv = new THREE.Group();
      piv.rotation.y = ang;
      const steps = len > CELL_SIZE * 0.78 ? 5 : 4;
      for (let i = 1; i <= steps; i++) {
        const tz = (i / steps) * len * 0.92;
        const h = height - (i % 2) * 0.06;
        const log = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.116, h, 8), wMat);
        log.position.set(0, h / 2, tz);
        log.castShadow = true;
        log.receiveShadow = true;
        piv.add(log);
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.102, 0.2, 8), wMat);
        tip.position.set(0, h + 0.1, tz);
        tip.castShadow = true;
        piv.add(tip);
      }
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.11, len), rMat);
      rail.position.set(0, height * 0.56, len * 0.48);
      piv.add(rail);
      const railLow = rail.clone();
      railLow.position.y = height * 0.26;
      piv.add(railLow);
      group.add(piv);
    };
    if (hasN) addPalisadeArm(0, -1);
    if (hasE) addPalisadeArm(1, 0);
    if (hasS) addPalisadeArm(0, 1);
    if (hasW) addPalisadeArm(-1, 0);
    if (hasNE) addPalisadeArm(1, -1, CELL_SIZE * 0.9);
    if (hasSE) addPalisadeArm(1, 1, CELL_SIZE * 0.9);
    if (hasSW) addPalisadeArm(-1, 1, CELL_SIZE * 0.9);
    if (hasNW) addPalisadeArm(-1, -1, CELL_SIZE * 0.9);
    if (mask === 0) {
      for (const sx of [-0.64, -0.42, -0.21, 0.21, 0.42, 0.64]) {
        addStake(sx, 0, height - Math.abs(sx) * 0.12);
      }
      const rail = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.11, 0.26), rMat);
      rail.position.set(0, height * 0.54, 0);
      group.add(rail);
      const rail2 = rail.clone();
      rail2.position.y = height * 0.26;
      group.add(rail2);
    }
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.24);
    group.add(wetBaseRing);
  } else if (kind === 'wood_cabin') {
    const wMat = registerWetProp(mats.wood, 0.52, 0.42);
    const dwMat = registerWetProp(mats.darkWoodMat, 0.5, 0.4);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.18, 1.92), dwMat);
    deck.position.y = 0.22;
    deck.receiveShadow = true;
    deck.castShadow = true;
    group.add(deck);
    for (const px of [-0.82, 0.82]) {
      for (const pz of [-0.8, 0.8]) {
        const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.095, 0.44, 8), dwMat);
        pile.position.set(px, 0.14, pz);
        group.add(pile);
      }
    }
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.58, 1.08, 1.26), wMat);
    body.position.set(0, 0.84, -0.18);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 2.0), dwMat);
    roof.position.set(0, 1.54, 0.02);
    roof.rotation.x = 0.24;
    roof.castShadow = true;
    group.add(roof);
    for (const px of [-0.8, 0.8]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 1.04, 8), dwMat);
      post.position.set(px, 0.8, 0.78);
      post.castShadow = true;
      group.add(post);
    }
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.68, 0.08), dwMat);
    door.position.set(-0.24, 0.64, 0.45);
    group.add(door);
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.08), mats.lanternEmissive);
    win.position.set(0.36, 0.82, 0.45);
    group.add(win);
    const chim = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.66, 0.24), mats.stoneBlockMat);
    chim.position.set(0.48, 1.72, -0.42);
    chim.castShadow = true;
    group.add(chim);
    const addDeckLink = (dx: number, dz: number, len = CELL_SIZE * 0.68) => {
      const piv = new THREE.Group();
      piv.rotation.y = Math.atan2(dx, dz);
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.16, len), dwMat);
      bridge.position.set(0, 0.21, len * 0.46);
      bridge.receiveShadow = true;
      piv.add(bridge);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.78, len), wMat);
      rail.position.set(0, 0.56, len * 0.46);
      rail.castShadow = true;
      piv.add(rail);
      group.add(piv);
    };
    if (hasN) addDeckLink(0, -1);
    if (hasE) addDeckLink(1, 0);
    if (hasS) addDeckLink(0, 1);
    if (hasW) addDeckLink(-1, 0);
    if (hasNE) addDeckLink(1, -1, CELL_SIZE * 0.88);
    if (hasSE) addDeckLink(1, 1, CELL_SIZE * 0.88);
    if (hasSW) addDeckLink(-1, 1, CELL_SIZE * 0.88);
    if (hasNW) addDeckLink(-1, -1, CELL_SIZE * 0.88);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.62);
    group.add(wetBaseRing);
  } else if (kind === 'earth_house') {
    // Warm packed-earth/adobe coastal house with timber vigas & flat parapet roof
    const eMat = registerWetProp(mats.earthMat, 0.56, 0.55);
    const dwMat = registerWetProp(mats.darkWoodMat, 0.5, 0.45);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.22, 1.7), eMat);
    plinth.position.y = 0.11;
    plinth.receiveShadow = true;
    group.add(plinth);
    const main = new THREE.Mesh(createBeveledSandBlock(1.58, 1.12, 1.4, 0.18, 0.06), eMat);
    main.position.y = 0.2;
    main.castShadow = true;
    main.receiveShadow = true;
    group.add(main);
    const parapet = new THREE.Mesh(createBeveledSandBlock(1.66, 0.2, 1.48, 0.14, 0.04), eMat);
    parapet.position.y = 1.28;
    parapet.castShadow = true;
    group.add(parapet);
    // Projecting wooden roof beam vigas
    for (let i = -2; i <= 2; i++) {
      const viga = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.68, 7), dwMat);
      viga.rotation.x = Math.PI / 2;
      viga.position.set(i * 0.28, 1.22, 0);
      group.add(viga);
    }
    const door = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.34, 4, 8), dwMat);
    door.scale.set(1, 1, 0.25);
    door.position.set(-0.22, 0.54, 0.72);
    group.add(door);
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.08), mats.lanternEmissive);
    win.position.set(0.38, 0.78, 0.71);
    group.add(win);
    const oven = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), eMat);
    oven.position.set(0.84, 0.18, 0.18);
    oven.castShadow = true;
    group.add(oven);
    const addAdobeLink = (dx: number, dz: number, len = CELL_SIZE * 0.68) => {
      const piv = new THREE.Group();
      piv.rotation.y = Math.atan2(dx, dz);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.96, len), eMat);
      wing.position.set(0, 0.48, len * 0.46);
      wing.castShadow = true;
      wing.receiveShadow = true;
      piv.add(wing);
      group.add(piv);
    };
    if (hasN) addAdobeLink(0, -1);
    if (hasE) addAdobeLink(1, 0);
    if (hasS) addAdobeLink(0, 1);
    if (hasW) addAdobeLink(-1, 0);
    if (hasNE) addAdobeLink(1, -1, CELL_SIZE * 0.88);
    if (hasSE) addAdobeLink(1, 1, CELL_SIZE * 0.88);
    if (hasSW) addAdobeLink(-1, 1, CELL_SIZE * 0.88);
    if (hasNW) addAdobeLink(-1, -1, CELL_SIZE * 0.88);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.56);
    group.add(wetBaseRing);
  } else if (kind === 'ruin_column') {
    // Ancient weathered temple ruins with fluted columns, broken lintel & moss
    const sMat = registerWetProp(mats.stoneBlockMat, 0.44, 0.34);
    const mMat = registerWetProp(mats.mossMat, 0.56, 0.86);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.22, 1.44), sMat);
    slab.position.y = 0.11;
    slab.receiveShadow = true;
    slab.castShadow = true;
    group.add(slab);
    const colA = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.68, 10), sMat);
    colA.position.set(-0.52, 1.04, 0);
    colA.castShadow = true;
    group.add(colA);
    const capA = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.5), sMat);
    capA.position.set(-0.52, 1.9, 0);
    group.add(capA);
    const colB = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.12, 10), sMat);
    colB.position.set(0.46, 0.74, -0.04);
    colB.castShadow = true;
    group.add(colB);
    const fallen = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.19, 0.86, 10), sMat);
    fallen.rotation.set(0.08, 0.42, Math.PI / 2);
    fallen.position.set(0.24, 0.26, 0.46);
    fallen.castShadow = true;
    group.add(fallen);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.22, 0.42), sMat);
    lintel.position.set(-0.24, 2.04, 0);
    lintel.rotation.z = -0.14;
    lintel.castShadow = true;
    group.add(lintel);
    const moss = new THREE.Mesh(createSmoothRockGeo(0.26, 83), mMat);
    moss.scale.set(1.3, 0.28, 1.1);
    moss.position.set(-0.5, 1.96, 0.1);
    group.add(moss);
    const addRuinLink = (dx: number, dz: number, len = CELL_SIZE * 0.68) => {
      const piv = new THREE.Group();
      piv.rotation.y = Math.atan2(dx, dz);
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.2, len), sMat);
      step.position.set(0, 0.1, len * 0.46);
      step.receiveShadow = true;
      piv.add(step);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, len), sMat);
      beam.position.set(0, 1.24, len * 0.46);
      beam.castShadow = true;
      piv.add(beam);
      group.add(piv);
    };
    if (hasN) addRuinLink(0, -1);
    if (hasE) addRuinLink(1, 0);
    if (hasS) addRuinLink(0, 1);
    if (hasW) addRuinLink(-1, 0);
    if (hasNE) addRuinLink(1, -1, CELL_SIZE * 0.88);
    if (hasSE) addRuinLink(1, 1, CELL_SIZE * 0.88);
    if (hasSW) addRuinLink(-1, 1, CELL_SIZE * 0.88);
    if (hasNW) addRuinLink(-1, -1, CELL_SIZE * 0.88);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.48);
    group.add(wetBaseRing);
  } else if (kind === 'boardwalk') {
    // Low coastal timber boardwalk planks that auto-connect smoothly in all 8 directions
    const wMat = registerWetProp(mats.wood, 0.52, 0.42);
    const dwMat = registerWetProp(mats.darkWoodMat, 0.5, 0.4);
    const center = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.1, 1.42), dwMat);
    center.position.y = 0.06;
    group.add(center);
    for (let i = 0; i < 5; i++) {
      const z = -0.54 + i * 0.27;
      const p = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.08, 0.23), wMat);
      p.position.set(0, 0.14 + Math.sin(i * 2.1) * 0.006, z);
      p.castShadow = true;
      p.receiveShadow = true;
      group.add(p);
    }
    const addWalkArm = (dx: number, dz: number, len = CELL_SIZE * 0.68) => {
      const piv = new THREE.Group();
      piv.rotation.y = Math.atan2(dx, dz);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.09, len), dwMat);
      rail.position.set(0, 0.055, len * 0.46);
      piv.add(rail);
      const planks = Math.max(4, Math.round(len / 0.28));
      for (let i = 0; i < planks; i++) {
        const tz = (i + 0.5) * (len / planks);
        const plank = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.08, len / planks - 0.03), wMat);
        plank.position.set(0, 0.14, tz);
        plank.castShadow = true;
        plank.receiveShadow = true;
        piv.add(plank);
      }
      group.add(piv);
    };
    if (hasN) addWalkArm(0, -1);
    if (hasE) addWalkArm(1, 0);
    if (hasS) addWalkArm(0, 1);
    if (hasW) addWalkArm(-1, 0);
    if (hasNE) addWalkArm(1, -1, CELL_SIZE * 0.9);
    if (hasSE) addWalkArm(1, 1, CELL_SIZE * 0.9);
    if (hasSW) addWalkArm(-1, 1, CELL_SIZE * 0.9);
    if (hasNW) addWalkArm(-1, -1, CELL_SIZE * 0.9);
    if (mask === 0) {
      for (const px of [-0.66, 0.66]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.46, 8), dwMat);
        post.position.set(px, 0.25, 0);
        post.castShadow = true;
        group.add(post);
      }
    }
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.18);
    group.add(wetBaseRing);
  } else if (kind === 'stepping_path') {
    // Natural flat coastal stepping stones connected seamlessly across all 8 directions
    const sMat = registerWetProp(mats.stoneBlockMat, 0.46, 0.36);
    const stones: Array<[number, number, number, number]> = [
      [-0.42, -0.34, 0.36, 0.1],
      [0.14, -0.22, 0.4, 0.11],
      [-0.14, 0.24, 0.42, 0.1],
      [0.44, 0.34, 0.32, 0.09],
    ];
    const addPathStones = (dx: number, dz: number, len = CELL_SIZE * 0.62) => {
      const mag = Math.hypot(dx, dz) || 1;
      const nx = dx / mag;
      const nz = dz / mag;
      stones.push([nx * len * 0.56, nz * len * 0.56, 0.34, 0.095]);
      stones.push([nx * len * 0.94, nz * len * 0.94, 0.3, 0.09]);
    };
    if (hasN) addPathStones(0, -1);
    if (hasE) addPathStones(1, 0);
    if (hasS) addPathStones(0, 1);
    if (hasW) addPathStones(-1, 0);
    if (hasNE) addPathStones(1, -1, CELL_SIZE * 0.84);
    if (hasSE) addPathStones(1, 1, CELL_SIZE * 0.84);
    if (hasSW) addPathStones(-1, 1, CELL_SIZE * 0.84);
    if (hasNW) addPathStones(-1, -1, CELL_SIZE * 0.84);
    stones.forEach(([sx, sz, r, h], idx) => {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r, h, 8), sMat);
      st.position.set(sx, h * 0.5, sz);
      st.rotation.y = idx * 0.7;
      st.scale.set(1.16, 1.0, 0.9);
      st.receiveShadow = true;
      st.castShadow = true;
      group.add(st);
    });
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.12);
    group.add(wetBaseRing);
  } else if (kind === 'mini_lighthouse') {
    // Iconic red-and-white striped coastal lighthouse with glowing beacon room
    const rockMat = registerWetProp(mats.stoneBlockMat, 0.44, 0.32);
    const wPaint = registerWetProp(mats.whitePaintMat, 0.58, 0.36);
    const rPaint = registerWetProp(mats.redPaintMat, 0.54, 0.36);
    const base = new THREE.Mesh(createSmoothRockGeo(0.84, 31), rockMat);
    base.scale.set(1.25, 0.46, 1.25);
    base.position.y = 0.26;
    base.receiveShadow = true;
    base.castShadow = true;
    group.add(base);
    const stripes: Array<[number, number, number, number, THREE.Material]> = [
      [0.64, 0.54, 0.68, 0.8, wPaint],
      [0.54, 0.45, 0.66, 1.46, rPaint],
      [0.45, 0.37, 0.64, 2.1, wPaint],
      [0.37, 0.32, 0.46, 2.64, rPaint],
    ];
    stripes.forEach(([rB, rT, h, y, m]) => {
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(rT, rB, h, 18), m);
      seg.position.y = y;
      seg.castShadow = true;
      seg.receiveShadow = true;
      group.add(seg);
    });
    const balcony = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.38, 0.14, 18), mats.ironMat);
    balcony.position.y = 2.94;
    group.add(balcony);
    const rail = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.025, 6, 18), mats.ironMat);
    rail.rotation.x = Math.PI / 2;
    rail.position.y = 3.12;
    group.add(rail);
    const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.4, 12), mats.lanternEmissive);
    bulb.position.y = 3.2;
    group.add(bulb);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.46, 16), rPaint);
    cap.position.y = 3.6;
    cap.castShadow = true;
    group.add(cap);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.44, 0.1), mats.darkWoodMat);
    door.position.set(0, 0.68, 0.64);
    group.add(door);
    lanternLight = new THREE.PointLight(0xffd27a, 2.2, 14, 1.4);
    lanternLight.position.set(0, 3.24, 0);
    group.add(lanternLight);
    beamPivot = new THREE.Group();
    beamPivot.position.set(0, 3.22, 0);
    const miniBeamGeo = new THREE.CylinderGeometry(0.18, 2.25, 11.5, 24, 1, true);
    miniBeamGeo.translate(0, -5.75, 0);
    miniBeamGeo.rotateX(-Math.PI / 2);
    const miniBeamMat = createVolumetricLighthouseBeamMaterial(0xffdf99);
    const miniBeamMesh = new THREE.Mesh(miniBeamGeo, miniBeamMat);
    miniBeamMesh.rotation.x = 0.24;
    beamPivot.add(miniBeamMesh);
    const miniSpot = new THREE.SpotLight(0xffe09c, 0, 26, 0.56, 0.85, 1.1);
    miniSpot.position.set(0, 0, 0.2);
    miniSpot.target.position.set(0, -3.1, 10.5);
    beamPivot.add(miniSpot);
    beamPivot.add(miniSpot.target);
    group.add(beamPivot);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.5);
    group.add(wetBaseRing);
  } else if (kind === 'lifeguard_tower') {
    // Stilted coastal lifeguard lookout booth with access ramp & red rescue buoy
    const wPaint = registerWetProp(mats.whitePaintMat, 0.56, 0.38);
    const rPaint = registerWetProp(mats.redPaintMat, 0.52, 0.38);
    const wMat = registerWetProp(mats.wood, 0.52, 0.42);
    for (const px of [-0.52, 0.52]) {
      for (const pz of [-0.5, 0.5]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 1.48, 8), wMat);
        leg.position.set(px, 0.72, pz);
        leg.rotation.z = px > 0 ? 0.09 : -0.09;
        leg.castShadow = true;
        group.add(leg);
      }
    }
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.12, 1.38), wMat);
    deck.position.y = 1.42;
    deck.castShadow = true;
    group.add(deck);
    const booth = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.88, 0.96), wPaint);
    booth.position.y = 1.92;
    booth.castShadow = true;
    group.add(booth);
    const band = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.2, 1.0), rPaint);
    band.position.y = 1.68;
    group.add(band);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.94, 0.5, 4), rPaint);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 2.6;
    roof.castShadow = true;
    group.add(roof);
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 1.56), wMat);
    ramp.position.set(0, 0.74, 0.96);
    ramp.rotation.x = 0.76;
    ramp.castShadow = true;
    group.add(ramp);
    const buoy = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.05, 8, 14), rPaint);
    buoy.position.set(0.52, 1.72, 0.44);
    buoy.rotation.y = Math.PI / 2;
    group.add(buoy);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.4);
    group.add(wetBaseRing);
  } else if (kind === 'dock_bollard') {
    const dwMat = registerWetProp(mats.darkWoodMat, 0.48, 0.36);
    const rMat = registerWetProp(mats.ropeMat, 0.56, 0.88);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.16, 12), dwMat);
    base.position.y = 0.08;
    base.receiveShadow = true;
    group.add(base);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.78, 10), dwMat);
    post.position.y = 0.46;
    post.castShadow = true;
    group.add(post);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.16, 0.12, 10), mats.ironMat);
    cap.position.y = 0.88;
    group.add(cap);
    for (let i = 0; i < 3; i++) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.035, 6, 14), rMat);
      coil.rotation.x = Math.PI / 2;
      coil.position.y = 0.28 + i * 0.07;
      group.add(coil);
    }
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 0.96);
    group.add(wetBaseRing);
  } else if (kind === 'boulder_cluster') {
    const rMat = registerWetProp(mats.stoneBlockMat, 0.42, 0.28);
    const mMat = registerWetProp(mats.mossMat, 0.52, 0.82);
    const layout: Array<[number, number, number, number]> = [
      [0, 0, 0.78, 0.92],
      [-0.64, 0.24, 0.52, 0.78],
      [0.62, -0.18, 0.48, 0.74],
      [0.24, 0.54, 0.36, 0.6],
      [-0.28, -0.52, 0.42, 0.68],
    ];
    layout.forEach(([x, z, r, hs], i) => {
      const rock = new THREE.Mesh(createSmoothRockGeo(r, i + 45), rMat);
      rock.position.set(x, r * hs * 0.52, z);
      rock.scale.set(1.18, hs, 1.02);
      rock.rotation.set(i * 0.2, i * 1.1, i * 0.15);
      rock.castShadow = true;
      rock.receiveShadow = true;
      group.add(rock);
    });
    const moss = new THREE.Mesh(createSmoothRockGeo(0.42, 67), mMat);
    moss.scale.set(1.2, 0.24, 1.1);
    moss.position.set(-0.08, 0.72, 0.04);
    group.add(moss);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.62);
    group.add(wetBaseRing);
  } else if (kind === 'coastal_pine') {
    // Tiered wind-swept coastal pine tree
    const trunkMat = registerWetProp(mats.darkWoodMat, 0.52, 0.46);
    const leafMat = registerWetProp(mats.pineLeafMat, 0.58, 0.78);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.2, 1.9, 10), trunkMat);
    trunk.position.y = 0.92;
    trunk.rotation.z = 0.08;
    trunk.castShadow = true;
    group.add(trunk);
    const tiers: Array<[number, number, number, number]> = [
      [1.04, 1.1, 1.56, 0.06],
      [0.82, 0.98, 2.24, 0.1],
      [0.6, 0.86, 2.86, 0.13],
      [0.36, 0.68, 3.38, 0.16],
    ];
    tiers.forEach(([r, h, y, ox]) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), leafMat);
      cone.position.set(ox, y, 0);
      cone.castShadow = true;
      cone.receiveShadow = true;
      group.add(cone);
    });
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.38);
    group.add(wetBaseRing);
  } else if (kind === 'mossy_arch') {
    // Natural coastal sea-arch boulder formation draped in sea moss
    const rMat = registerWetProp(mats.stoneBlockMat, 0.42, 0.26);
    const mMat = registerWetProp(mats.mossMat, 0.54, 0.84);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.34, 10, 18, Math.PI), rMat);
    arch.scale.set(1.06, 1.18, 0.96);
    arch.position.y = 0.26;
    arch.castShadow = true;
    arch.receiveShadow = true;
    group.add(arch);
    for (const sx of [-0.88, 0.88]) {
      const base = new THREE.Mesh(createSmoothRockGeo(0.46, sx > 0 ? 11 : 17), rMat);
      base.position.set(sx, 0.28, 0);
      base.scale.set(1.1, 0.88, 1.2);
      base.castShadow = true;
      base.receiveShadow = true;
      group.add(base);
    }
    const moss = new THREE.Mesh(createSmoothRockGeo(0.48, 91), mMat);
    moss.scale.set(1.4, 0.24, 0.88);
    moss.position.set(0, 1.54, 0.02);
    group.add(moss);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.68);
    group.add(wetBaseRing);
  } else if (kind === 'kelp_cluster') {
    // Lush curved ribbon kelp fronds with tiny golden float bulbs (pneumatocysts) & mossy holdfast rock
    const kelpMat = registerWetProp(mats.seaweed, 0.42, 0.34);
    const bulbMat = new THREE.MeshStandardMaterial({ color: 0xa49b46, roughness: 0.46, metalness: 0.02 });
    const rock = new THREE.Mesh(createSmoothRockGeo(0.28, 29), registerWetProp(mats.rock, 0.48, 0.34));
    rock.scale.set(1.38, 0.52, 1.25);
    rock.position.y = 0.09;
    group.add(rock);
    grassGroup = new THREE.Group();
    const bladeCount = 9;
    for (let i = 0; i < bladeCount; i++) {
      const a = (i / bladeCount) * Math.PI * 2 + (i % 2) * 0.24;
      const h = 0.92 + (i % 3) * 0.34 + (i % 4 === 0 ? 0.24 : 0);
      const bladeGeo = new THREE.PlaneGeometry(0.14, h, 2, 7);
      bladeGeo.translate(0, h * 0.5, 0);
      const bp = bladeGeo.attributes.position as THREE.BufferAttribute;
      for (let vi = 0; vi < bp.count; vi++) {
        const y = bp.getY(vi);
        const t = y / h;
        const taper = Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.92) * 0.85 + 0.2;
        const ruffle = Math.sin(t * Math.PI * 3.5 + i) * 0.045 * t;
        bp.setX(vi, bp.getX(vi) * taper + ruffle);
        bp.setZ(vi, Math.sin(t * Math.PI * 1.35 + i * 0.6) * 0.14 * t);
      }
      bladeGeo.computeVertexNormals();
      const blade = new THREE.Mesh(bladeGeo, kelpMat);
      blade.position.set(Math.cos(a) * (0.09 + (i % 2) * 0.11), 0.1, Math.sin(a) * (0.09 + (i % 2) * 0.11));
      blade.rotation.set(0.08 * Math.sin(a), a + 0.4, 0.08 * Math.cos(a));
      grassGroup.add(blade);
      if (i % 2 === 0) {
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.042, 7, 6), bulbMat);
        bulb.position.set(
          Math.cos(a) * (0.12 + (i % 2) * 0.11),
          h * 0.52 + 0.1,
          Math.sin(a) * (0.12 + (i % 2) * 0.11),
        );
        grassGroup.add(bulb);
      }
    }
    group.add(grassGroup);
  } else if (kind === 'campfire') {
    // Stone ring campfire with crossed driftwood logs & glowing embers/flame
    const sMat = registerWetProp(mats.stoneBlockMat, 0.46, 0.36);
    const wMat = registerWetProp(mats.darkWoodMat, 0.5, 0.52);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const stone = new THREE.Mesh(createSmoothRockGeo(0.16, i + 12), sMat);
      stone.position.set(Math.cos(a) * 0.48, 0.1, Math.sin(a) * 0.48);
      stone.scale.set(1.15, 0.72, 1.0);
      stone.castShadow = true;
      group.add(stone);
    }
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI;
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.76, 7), wMat);
      log.position.set(0, 0.16, 0);
      log.rotation.set(Math.PI / 2 - 0.36, a, 0);
      log.castShadow = true;
      group.add(log);
    }
    const flameOuter = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.62, 8), mats.flameMat);
    flameOuter.position.y = 0.42;
    group.add(flameOuter);
    const flameCore = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.38, 7), mats.lanternEmissive);
    flameCore.position.y = 0.34;
    group.add(flameCore);
    lanternLight = new THREE.PointLight(0xff8a2c, 2.2, 9.5, 1.6);
    lanternLight.position.set(0, 0.64, 0);
    group.add(lanternLight);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.15);
    group.add(wetBaseRing);
  } else if (kind === 'beach_chair') {
    const wMat = registerWetProp(mats.wood, 0.54, 0.44);
    const clothMat = registerWetProp(mats.umbrellaStripeMat, 0.58, 0.85);
    for (const sx of [-0.34, 0.34]) {
      const legF = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.06), wMat);
      legF.position.set(sx, 0.21, 0.38);
      legF.castShadow = true;
      group.add(legF);
      const legB = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.84, 0.06), wMat);
      legB.position.set(sx, 0.42, -0.34);
      legB.rotation.x = -0.32;
      legB.castShadow = true;
      group.add(legB);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.84), wMat);
      arm.position.set(sx, 0.44, 0.04);
      group.add(arm);
    }
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.86), clothMat);
    seat.position.set(0, 0.3, 0.08);
    seat.castShadow = true;
    group.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.56, 0.06), clothMat);
    back.position.set(0, 0.56, -0.36);
    back.rotation.x = -0.44;
    back.castShadow = true;
    group.add(back);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.06);
    group.add(wetBaseRing);
  } else if (kind === 'surfboard') {
    const sMat = registerWetProp(mats.surfTealMat, 0.62, 0.22);
    const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 0.16, 12), activeSandMat);
    mound.position.y = 0.08;
    group.add(mound);
    const board = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 1.48, 6, 12), sMat);
    board.scale.set(1.0, 1.0, 0.18);
    board.position.set(0, 0.86, 0);
    board.rotation.z = -0.18;
    board.castShadow = true;
    group.add(board);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.62, 0.1), mats.whitePaintMat);
    stripe.position.set(0, 0.86, 0);
    stripe.rotation.z = -0.18;
    group.add(stripe);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 0.92);
    group.add(wetBaseRing);
  } else if (kind === 'crates_barrels') {
    const wMat = registerWetProp(mats.wood, 0.52, 0.42);
    const dwMat = registerWetProp(mats.darkWoodMat, 0.48, 0.4);
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.62, 0.68), wMat);
    crate.position.set(-0.24, 0.31, 0.12);
    crate.rotation.y = 0.24;
    crate.castShadow = true;
    crate.receiveShadow = true;
    group.add(crate);
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.7), dwMat);
    strap.position.set(-0.24, 0.31, 0.12);
    strap.rotation.y = 0.24;
    group.add(strap);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.74, 12), dwMat);
    barrel.position.set(0.36, 0.37, -0.16);
    barrel.castShadow = true;
    group.add(barrel);
    for (const hy of [0.18, 0.56]) {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.022, 6, 14), mats.ironMat);
      hoop.rotation.x = Math.PI / 2;
      hoop.position.set(0.36, hy, -0.16);
      group.add(hoop);
    }
    const crateTop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.42), wMat);
    crateTop.position.set(-0.22, 0.8, 0.1);
    crateTop.rotation.y = -0.3;
    crateTop.castShadow = true;
    group.add(crateTop);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.28);
    group.add(wetBaseRing);
  } else if (kind === 'lifebuoy') {
    const rPaint = registerWetProp(mats.redPaintMat, 0.56, 0.34);
    const wPaint = registerWetProp(mats.whitePaintMat, 0.58, 0.34);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.96, 8), registerWetProp(mats.wood, 0.52, 0.42));
    post.position.y = 0.48;
    post.castShadow = true;
    group.add(post);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.1, 10, 20), rPaint);
    ring.position.set(0, 0.62, 0.12);
    ring.castShadow = true;
    group.add(ring);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.22), wPaint);
      band.position.set(Math.cos(a) * 0.32, 0.62 + Math.sin(a) * 0.32, 0.12);
      band.rotation.z = a;
      group.add(band);
    }
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 0.94);
    group.add(wetBaseRing);
  } else if (kind === 'toy_car') {
    // Retro beach toy car (body, cabin, windshield, 4 wheels, chrome hubcaps, headlights & bumper)
    const bodyMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0xd84a3e, roughness: 0.34, metalness: 0.08 }), 0.34, 0.2);
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x9cd1e3, roughness: 0.16, metalness: 0.18 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x2a2928, roughness: 0.86, metalness: 0.02 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xe6e1d5, roughness: 0.28, metalness: 0.55 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.24, 1.24), bodyMat);
    body.position.y = 0.24;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.24, 0.62), bodyMat);
    cabin.position.set(0, 0.46, -0.08);
    cabin.castShadow = true;
    group.add(cabin);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.16, 0.66), glassMat);
    windshield.position.set(0, 0.44, -0.08);
    group.add(windshield);
    for (const sx of [-0.39, 0.39]) {
      for (const sz of [-0.38, 0.38]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 14), tireMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(sx, 0.16, sz);
        wheel.castShadow = true;
        group.add(wheel);
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.135, 10), rimMat);
        rim.rotation.z = Math.PI / 2;
        rim.position.set(sx, 0.16, sz);
        group.add(rim);
      }
    }
    const lampMat = new THREE.MeshStandardMaterial({ color: 0xfff0b8, emissive: 0xffd56a, emissiveIntensity: 0.35, roughness: 0.2 });
    for (const sx of [-0.24, 0.24]) {
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), lampMat);
      hl.position.set(sx, 0.26, 0.62);
      group.add(hl);
    }
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.07, 0.1), rimMat);
    bumper.position.set(0, 0.14, 0.63);
    group.add(bumper);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.05);
    group.add(wetBaseRing);
  } else if (kind === 'toy_truck') {
    // Yellow mini sand dump truck with tilted bed, sand mound & 6 chunky tires
    const yellowMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0xe6a52a, roughness: 0.36, metalness: 0.04 }), 0.36, 0.22);
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x2c2a28, roughness: 0.85, metalness: 0.04 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xaad4e0, roughness: 0.18, metalness: 0.12 });
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.14, 1.48), darkMat);
    chassis.position.y = 0.22;
    chassis.castShadow = true;
    group.add(chassis);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.44, 0.56), yellowMat);
    cab.position.set(0, 0.5, 0.42);
    cab.castShadow = true;
    group.add(cab);
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.22, 0.58), glassMat);
    win.position.set(0, 0.56, 0.42);
    group.add(win);
    const bed = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.36, 0.88), yellowMat);
    bed.position.set(0, 0.46, -0.34);
    bed.rotation.x = -0.14;
    bed.castShadow = true;
    group.add(bed);
    const sandPile = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 8), mats.sandCastle);
    sandPile.scale.set(1.0, 0.52, 1.05);
    sandPile.position.set(0, 0.64, -0.34);
    group.add(sandPile);
    for (const sx of [-0.42, 0.42]) {
      for (const sz of [-0.52, -0.12, 0.46]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 12), darkMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(sx, 0.18, sz);
        w.castShadow = true;
        group.add(w);
      }
    }
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.24);
    group.add(wetBaseRing);
  } else if (kind === 'army_soldier') {
    // Classic molded olive-green toy soldier on round plastic base
    const plastic = registerWetProp(new THREE.MeshStandardMaterial({ color: 0x4f7a3d, roughness: 0.46, metalness: 0.03 }), 0.46, 0.24);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.055, 16), plastic);
    base.position.y = 0.028;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.34, 8), plastic);
    legL.position.set(-0.08, 0.22, 0.06);
    legL.rotation.x = -0.22;
    legL.castShadow = true;
    group.add(legL);
    const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.34, 8), plastic);
    legR.position.set(0.08, 0.22, -0.06);
    legR.rotation.x = 0.22;
    legR.castShadow = true;
    group.add(legR);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.15), plastic);
    torso.position.set(0, 0.52, 0);
    torso.rotation.y = 0.2;
    torso.castShadow = true;
    group.add(torso);
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.1), plastic);
    pack.position.set(0, 0.53, -0.11);
    group.add(pack);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), plastic);
    head.position.set(0, 0.76, 0.02);
    head.castShadow = true;
    group.add(head);
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), plastic);
    helmet.position.set(0, 0.78, 0.01);
    helmet.scale.set(1.08, 0.92, 1.15);
    helmet.castShadow = true;
    group.add(helmet);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.045, 0.3, 8), plastic);
    arm.position.set(0.14, 0.58, 0.12);
    arm.rotation.set(1.25, 0, -0.2);
    group.add(arm);
    const rifle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.62, 6), plastic);
    rifle.position.set(0.11, 0.62, 0.3);
    rifle.rotation.x = Math.PI / 2 - 0.14;
    rifle.castShadow = true;
    group.add(rifle);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 0.52);
    group.add(wetBaseRing);
  } else if (kind === 'army_jeep') {
    // Classic olive plastic toy military jeep
    const olive = registerWetProp(new THREE.MeshStandardMaterial({ color: 0x476c35, roughness: 0.44, metalness: 0.04 }), 0.44, 0.24);
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x2a3324, roughness: 0.78, metalness: 0.02 });
    const tub = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.24, 1.28), olive);
    tub.position.y = 0.28;
    tub.castShadow = true;
    group.add(tub);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.5), olive);
    hood.position.set(0, 0.44, 0.36);
    hood.castShadow = true;
    group.add(hood);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.28, 0.06), olive);
    frame.position.set(0, 0.54, 0.12);
    frame.rotation.x = -0.18;
    group.add(frame);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, 0.14), olive);
    seat.position.set(0, 0.46, -0.34);
    group.add(seat);
    for (const sx of [-0.4, 0.4]) {
      for (const sz of [-0.4, 0.4]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 12), tireMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(sx, 0.18, sz);
        w.castShadow = true;
        group.add(w);
      }
    }
    const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 12), tireMat);
    spare.rotation.x = Math.PI / 2;
    spare.position.set(0, 0.34, -0.68);
    group.add(spare);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.08);
    group.add(wetBaseRing);
  } else if (kind === 'toy_robot') {
    // Charming retro tin/plastic beach robot with antenna & chest dial
    const blue = registerWetProp(new THREE.MeshStandardMaterial({ color: 0x568ca8, roughness: 0.34, metalness: 0.35 }), 0.34, 0.2);
    const metal = new THREE.MeshStandardMaterial({ color: 0xc9ced1, roughness: 0.28, metalness: 0.65 });
    const accent = new THREE.MeshStandardMaterial({ color: 0xe67c4c, roughness: 0.36, metalness: 0.08 });
    for (const sx of [-0.14, 0.14]) {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.24), metal);
      foot.position.set(sx, 0.04, 0.04);
      group.add(foot);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.26, 0.12), metal);
      leg.position.set(sx, 0.2, 0);
      leg.castShadow = true;
      group.add(leg);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.34, 8), metal);
      arm.position.set(sx * 2.2, 0.52, 0.06);
      arm.rotation.x = -0.45;
      group.add(arm);
    }
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.26), blue);
    torso.position.y = 0.54;
    torso.castShadow = true;
    group.add(torso);
    const dial = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.05), accent);
    dial.position.set(0, 0.56, 0.14);
    group.add(dial);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.24), blue);
    head.position.y = 0.9;
    head.castShadow = true;
    group.add(head);
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xfff3b5, emissive: 0xffd066, emissiveIntensity: 0.55 });
    for (const sx of [-0.075, 0.075]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), eyeMat);
      eye.position.set(sx, 0.92, 0.125);
      group.add(eye);
    }
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.18, 6), metal);
    ant.position.y = 1.12;
    group.add(ant);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), accent);
    tip.position.y = 1.22;
    group.add(tip);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 0.65);
    group.add(wetBaseRing);
  } else if (kind === 'rubber_duck') {
    // Classic bright yellow floating rubber ducky
    const duckMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0xf1c232, roughness: 0.28, metalness: 0.02 }), 0.28, 0.16);
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xe67e22, roughness: 0.34, metalness: 0.02 });
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1c1c1c, roughness: 0.18 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10), duckMat);
    body.scale.set(0.95, 0.72, 1.22);
    body.position.set(0, 0.18, 0);
    body.castShadow = true;
    group.add(body);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.22, 8), duckMat);
    tail.position.set(0, 0.24, -0.3);
    tail.rotation.x = -0.82;
    group.add(tail);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.175, 14, 10), duckMat);
    head.position.set(0, 0.42, 0.22);
    head.castShadow = true;
    group.add(head);
    const beak = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 6), beakMat);
    beak.scale.set(1.15, 0.48, 1.3);
    beak.position.set(0, 0.39, 0.39);
    group.add(beak);
    for (const sx of [-0.07, 0.07]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), eyeMat);
      eye.position.set(sx, 0.46, 0.365);
      group.add(eye);
      const wing = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), duckMat);
      wing.scale.set(0.36, 0.65, 1.12);
      wing.position.set(sx * 3.1, 0.22, -0.02);
      group.add(wing);
    }
  } else if (kind === 'beach_ball') {
    // Classic glossy striped beach ball that bobs freely on waves
    const colors = [0xea634c, 0xfbf6ec, 0x3b8ec4, 0xf2c249, 0xea634c, 0xfbf6ec];
    for (let i = 0; i < 6; i++) {
      const seg = new THREE.Mesh(
        new THREE.SphereGeometry(0.34, 8, 12, (i / 6) * Math.PI * 2, Math.PI / 3),
        registerWetProp(new THREE.MeshStandardMaterial({ color: colors[i], roughness: 0.24, metalness: 0.04 }), 0.24, 0.14),
      );
      seg.position.y = 0.34;
      seg.castShadow = true;
      group.add(seg);
    }
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.04, 10), mats.whitePaintMat);
    cap.position.y = 0.675;
    group.add(cap);
  } else if (kind === 'sand_bucket') {
    // Plastic beach bucket filled with sand + tiny red shovel tucked inside
    const bucketMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0x3393bf, roughness: 0.32, metalness: 0.02 }), 0.32, 0.18);
    const shovelMat = new THREE.MeshStandardMaterial({ color: 0xd94b3d, roughness: 0.34, metalness: 0.02 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.21, 0.44, 14), bucketMat);
    body.position.y = 0.22;
    body.castShadow = true;
    group.add(body);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.028, 8, 18), bucketMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.43;
    group.add(rim);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.016, 6, 16, Math.PI), mats.whitePaintMat);
    handle.position.y = 0.42;
    handle.rotation.x = 0.48;
    group.add(handle);
    const sandFill = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), mats.sandCastle);
    sandFill.scale.set(1, 0.4, 1);
    sandFill.position.y = 0.41;
    group.add(sandFill);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.56, 6), shovelMat);
    shaft.position.set(0.08, 0.56, 0.02);
    shaft.rotation.z = -0.34;
    shaft.castShadow = true;
    group.add(shaft);
    const grip = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.018, 6, 10), shovelMat);
    grip.position.set(0.18, 0.84, 0.02);
    group.add(grip);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 0.65);
    group.add(wetBaseRing);
  } else if (kind === 'seahorse') {
    // Graceful curved golden-coral seahorse bobbing near kelp
    const sMat = new THREE.MeshStandardMaterial({ color: 0xde913c, roughness: 0.42, metalness: 0.04, emissive: 0x3b1f08, emissiveIntensity: 0.1 });
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.04, -0.06),
      new THREE.Vector3(0, 0.14, 0.06),
      new THREE.Vector3(0, 0.34, 0.09),
      new THREE.Vector3(0, 0.52, -0.02),
      new THREE.Vector3(0, 0.62, 0.08),
    ]);
    const body = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.068, 8, false), sMat);
    body.castShadow = true;
    group.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), sMat);
    head.position.set(0, 0.66, 0.11);
    group.add(head);
    const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.032, 0.14, 6), sMat);
    snout.rotation.x = Math.PI / 2 + 0.15;
    snout.position.set(0, 0.64, 0.22);
    group.add(snout);
    const finPivot = new THREE.Group();
    finPivot.position.set(0, 0.44, -0.09);
    const fin = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.14), new THREE.MeshStandardMaterial({ color: 0xf4c77b, transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
    fin.rotation.y = Math.PI / 2;
    finPivot.add(fin);
    group.add(finPivot);
    fishTail = finPivot;
  } else if (kind === 'dolphin') {
    // Sleek friendly coastal dolphin with curved body, dorsal fin, flippers & animated flukes
    const dMat = new THREE.MeshStandardMaterial({ color: 0x578da9, roughness: 0.26, metalness: 0.08 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0xd9e4eb, roughness: 0.32, metalness: 0.02 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), dMat);
    body.scale.set(0.84, 0.72, 2.25);
    body.position.y = 0.24;
    body.castShadow = true;
    group.add(body);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), bellyMat);
    belly.scale.set(0.75, 0.45, 1.9);
    belly.position.set(0, 0.14, 0.04);
    group.add(belly);
    const beak = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.085, 0.28, 8), dMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.22, 0.62);
    group.add(beak);
    const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.28, 6), dMat);
    dorsal.scale.set(0.45, 1, 1.2);
    dorsal.position.set(0, 0.48, -0.05);
    dorsal.rotation.x = -0.45;
    group.add(dorsal);
    for (const sx of [-1, 1]) {
      const flip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 6), dMat);
      flip.scale.set(0.45, 1, 1.15);
      flip.position.set(sx * 0.2, 0.16, 0.18);
      flip.rotation.z = sx * 1.15;
      flip.rotation.x = -0.35;
      group.add(flip);
    }
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.24, -0.48);
    const fluke = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.04, 0.2), dMat);
    fluke.position.z = -0.1;
    tailPivot.add(fluke);
    group.add(tailPivot);
    fishTail = tailPivot;
  } else if (kind === 'pelican') {
    // Standing coastal pelican with folded wings & iconic long pouched beak
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xe9e2d4, roughness: 0.72, metalness: 0.0 });
    const wingMat = new THREE.MeshStandardMaterial({ color: 0xc2b9a8, roughness: 0.76, metalness: 0.0 });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xe0963f, roughness: 0.48, metalness: 0.02 });
    for (const sx of [-0.08, 0.08]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.02, 0.34, 6), beakMat);
      leg.position.set(sx, 0.17, 0);
      group.add(leg);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.14), beakMat);
      foot.position.set(sx, 0.015, 0.05);
      group.add(foot);
    }
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), whiteMat);
    body.scale.set(0.88, 0.92, 1.24);
    body.position.set(0, 0.48, -0.02);
    body.castShadow = true;
    group.add(body);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.11, 0.32, 8), whiteMat);
    neck.position.set(0, 0.72, 0.14);
    neck.rotation.x = 0.2;
    group.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), whiteMat);
    head.position.set(0, 0.88, 0.19);
    head.castShadow = true;
    group.add(head);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.42, 7), beakMat);
    beak.rotation.x = Math.PI / 2 + 0.18;
    beak.position.set(0, 0.84, 0.44);
    beak.scale.set(0.85, 1, 1.3);
    group.add(beak);
    const wLPivot = new THREE.Group();
    wLPivot.position.set(-0.2, 0.5, -0.04);
    const wingL = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), wingMat);
    wingL.scale.set(0.32, 0.65, 1.15);
    wLPivot.add(wingL);
    group.add(wLPivot);
    const wRPivot = new THREE.Group();
    wRPivot.position.set(0.2, 0.5, -0.04);
    const wingR = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), wingMat);
    wingR.scale.set(0.32, 0.65, 1.15);
    wRPivot.add(wingR);
    group.add(wRPivot);
    birdWings = [wLPivot, wRPivot];
  } else if (kind === 'octopus') {
    // Charming coral-red mini octopus with domed mantle, big eyes & 8 animated tentacles
    const oMat = new THREE.MeshStandardMaterial({ color: 0xc95f4f, roughness: 0.42, metalness: 0.04 });
    const eyeW = new THREE.MeshStandardMaterial({ color: 0xfbf6ee, roughness: 0.25 });
    const eyeP = new THREE.MeshStandardMaterial({ color: 0x1e1e1e, roughness: 0.18 });
    const mantle = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), oMat);
    mantle.scale.set(0.95, 1.05, 0.95);
    mantle.position.y = 0.28;
    mantle.castShadow = true;
    group.add(mantle);
    jellyBell = mantle;
    for (const sx of [-0.11, 0.11]) {
      const ew = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), eyeW);
      ew.position.set(sx, 0.26, 0.22);
      group.add(ew);
      const ep = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), eyeP);
      ep.position.set(sx, 0.26, 0.265);
      group.add(ep);
    }
    const tentArr: THREE.Mesh[] = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.022, 0.34, 6), oMat);
      arm.position.set(Math.cos(a) * 0.28, 0.08, Math.sin(a) * 0.28);
      arm.rotation.z = -Math.cos(a) * 1.15;
      arm.rotation.x = Math.sin(a) * 1.15;
      group.add(arm);
      tentArr.push(arm);
    }
    jellyTentacles = tentArr;
  } else if (kind === 'sea_oat') {
    // Tall graceful golden coastal sea oats swaying softly in wind
    const stemMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0x7c8f4b, roughness: 0.78, side: THREE.DoubleSide }), 0.78, 0.56);
    const plumeMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0xcab06c, roughness: 0.85, side: THREE.DoubleSide }), 0.85, 0.62);
    grassGroup = new THREE.Group();
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const r = 0.08 + (i % 3) * 0.1;
      const h = 0.95 + (i % 4) * 0.24;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, h, 5), stemMat);
      stem.position.set(Math.cos(a) * r, h * 0.5, Math.sin(a) * r);
      stem.rotation.set(Math.sin(a) * 0.18, 0, Math.cos(a) * 0.2);
      stem.castShadow = true;
      grassGroup.add(stem);
      const plume = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.28, 6), plumeMat);
      plume.position.set(Math.cos(a) * (r + 0.16), h + 0.04, Math.sin(a) * (r + 0.16));
      plume.rotation.z = Math.cos(a) * 0.45;
      grassGroup.add(plume);
    }
    group.add(grassGroup);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 0.82);
    group.add(wetBaseRing);
  } else if (kind === 'hibiscus_bush') {
    // Lush tropical coastal shrub dotted with bright coral-pink hibiscus blossoms
    const leafMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0x3f7840, roughness: 0.68 }), 0.68, 0.42);
    const flowerColors = [0xdf5265, 0xe87b56, 0xf2b544];
    grassGroup = new THREE.Group();
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const rad = 0.24 + (i % 2) * 0.14;
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 1), leafMat);
      puff.position.set(Math.cos(a) * 0.24, 0.28 + (i % 3) * 0.14, Math.sin(a) * 0.24);
      puff.scale.set(1.15, 0.88, 1.05);
      puff.castShadow = true;
      grassGroup.add(puff);
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.4;
      const bloom = new THREE.Mesh(
        new THREE.SphereGeometry(0.095, 8, 6),
        new THREE.MeshStandardMaterial({ color: flowerColors[i % flowerColors.length], roughness: 0.56 }),
      );
      bloom.scale.set(1.2, 0.55, 1.2);
      bloom.position.set(Math.cos(a) * 0.36, 0.44 + (i % 2) * 0.14, Math.sin(a) * 0.36);
      bloom.lookAt(Math.cos(a) * 2, 0.9, Math.sin(a) * 2);
      grassGroup.add(bloom);
    }
    group.add(grassGroup);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.05);
    group.add(wetBaseRing);
  } else if (kind === 'seagrass_bed') {
    // Dense underwater emerald seagrass ribbons curving smoothly in current
    const sgMat = registerWetProp(mats.seaweed, 0.42, 0.32);
    grassGroup = new THREE.Group();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const rad = 0.08 + ((i * 37) % 10) * 0.052;
      const h = 0.46 + (i % 4) * 0.16;
      const geo = new THREE.PlaneGeometry(0.075, h, 1, 5);
      geo.translate(0, h * 0.5, 0);
      const gp = geo.attributes.position as THREE.BufferAttribute;
      for (let vi = 0; vi < gp.count; vi++) {
        const t = gp.getY(vi) / h;
        gp.setX(vi, gp.getX(vi) * (1 - t * 0.65));
        gp.setZ(vi, Math.sin(t * Math.PI) * 0.09 * t);
      }
      geo.computeVertexNormals();
      const leaf = new THREE.Mesh(geo, sgMat);
      leaf.position.set(Math.cos(a) * rad, 0.01, Math.sin(a) * rad);
      leaf.rotation.y = a + (i % 3) * 0.6;
      grassGroup.add(leaf);
    }
    group.add(grassGroup);
  } else if (kind === 'sea_anemone') {
    // Fleshy coral-pink sea anemone with soft swaying tentacles reacting to currents
    const baseMat = new THREE.MeshStandardMaterial({ color: 0xa24e68, roughness: 0.52 });
    const tipMat = new THREE.MeshStandardMaterial({ color: 0xec9bb0, roughness: 0.36, emissive: 0x5c1f35, emissiveIntensity: 0.16 });
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.22, 12), baseMat);
    foot.position.y = 0.11;
    foot.castShadow = true;
    group.add(foot);
    const tentArr: THREE.Mesh[] = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const r = i % 2 === 0 ? 0.16 : 0.08;
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.032, 0.32 + (i % 2) * 0.08, 6), tipMat);
      t.position.set(Math.cos(a) * r, 0.36, Math.sin(a) * r);
      t.rotation.z = -Math.cos(a) * 0.35;
      t.rotation.x = Math.sin(a) * 0.35;
      group.add(t);
      tentArr.push(t);
    }
    jellyTentacles = tentArr;
  } else if (kind === 'fan_coral') {
    // Graceful branching sea fan / gorgonian coral
    const fMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0xd16845, roughness: 0.56, side: THREE.DoubleSide }), 0.56, 0.36);
    const rock = new THREE.Mesh(createSmoothRockGeo(0.22, 41), activeRockMat);
    rock.scale.set(1.25, 0.45, 1.15);
    rock.position.y = 0.08;
    group.add(rock);
    const fanGroup = new THREE.Group();
    const branches: Array<[number, number, number, number]> = [
      [0, 0.48, 0, 0.88],
      [-0.22, 0.44, 0.38, 0.72],
      [0.22, 0.44, -0.38, 0.72],
      [-0.36, 0.34, 0.72, 0.52],
      [0.36, 0.34, -0.72, 0.52],
    ];
    branches.forEach(([bx, by, rz, h]) => {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.048, h, 6), fMat);
      b.position.set(bx, by, 0);
      b.rotation.z = rz;
      b.castShadow = true;
      fanGroup.add(b);
      const net = new THREE.Mesh(new THREE.PlaneGeometry(0.22, h * 0.75), fMat);
      net.position.set(bx * 0.9, by + 0.04, 0);
      net.rotation.z = rz * 0.85;
      fanGroup.add(net);
    });
    group.add(fanGroup);
    grassGroup = fanGroup;
  } else if (kind === 'barnacle_rock') {
    // Dark volcanic coastal rock cluster encrusted with mossy algae & white barnacles
    const rockMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0x524c44, roughness: 0.82, metalness: 0.04 }), 0.82, 0.38);
    const mossMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0x4b6e44, roughness: 0.86 }), 0.86, 0.46);
    const barnMat = new THREE.MeshStandardMaterial({ color: 0xe3dcd0, roughness: 0.72 });
    const stones: Array<[number, number, number, number]> = [
      [0, 0, 0.54, 0.76],
      [-0.4, 0.24, 0.36, 0.72],
      [0.42, -0.14, 0.32, 0.68],
    ];
    stones.forEach(([sx, sz, r, hs], i) => {
      const st = new THREE.Mesh(createSmoothRockGeo(r, i + 55), rockMat);
      st.position.set(sx, r * hs * 0.6, sz);
      st.scale.set(1.16, hs, 1.0);
      st.castShadow = true;
      st.receiveShadow = true;
      group.add(st);
    });
    const moss = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), mossMat);
    moss.scale.set(1.25, 0.32, 0.95);
    moss.position.set(0, 0.56, -0.02);
    group.add(moss);
    for (let b = 0; b < 8; b++) {
      const a = (b / 8) * Math.PI * 2;
      const barn = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.048, 0.055, 6), barnMat);
      barn.position.set(Math.cos(a) * 0.42, 0.2 + (b % 2) * 0.08, Math.sin(a) * 0.38);
      barn.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6);
      group.add(barn);
    }
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.24);
    group.add(wetBaseRing);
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
  const hpY =
    kind === 'mini_lighthouse' || kind === 'stone_chapel' || kind === 'coastal_pine'
      ? 4.05
      : kind === 'castle_fort'
        ? 3.85
        : kind === 'lifeguard_tower'
          ? 3.15
          : kind === 'tower'
            ? 3.2 + (stackLevel - 1) * 1.05
            : 2.35 + (stackLevel - 1) * 0.65;
  hpBarGroup.position.set(0, hpY, 0);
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
    beamPivot,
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

  // Natural volumetric feathered light beam (zero sharp cone edge!)
  const beamGeo = new THREE.CylinderGeometry(0.24, 3.65, 19.5, 32, 1, true);
  beamGeo.translate(0, -9.75, 0);
  beamGeo.rotateX(-Math.PI / 2);
  const beamMat = createVolumetricLighthouseBeamMaterial(0xffdf99);
  const beamMesh = new THREE.Mesh(beamGeo, beamMat);
  beamMesh.rotation.x = 0.24;
  beamPivot.add(beamMesh);

  // Soft volumetric opposing halo shaft for authentic coastal Fresnel lens sweep
  const backBeamGeo = new THREE.CylinderGeometry(0.2, 2.35, 11.5, 24, 1, true);
  backBeamGeo.translate(0, -5.75, 0);
  backBeamGeo.rotateX(Math.PI / 2);
  const backBeamMesh = new THREE.Mesh(backBeamGeo, beamMat);
  backBeamMesh.rotation.x = -0.24;
  beamPivot.add(backBeamMesh);

  // Real sweeping THREE.SpotLight illuminating sand, waves, rocks, and sandcastle with soft shadows!
  const spotLight = new THREE.SpotLight(0xffe09a, 0, 56, 0.56, 0.85, 1.05);
  spotLight.position.set(0, 0, 0.35);
  spotLight.target.position.set(0, -4.6, 16.5);
  spotLight.castShadow = !isSoftwareGl;
  spotLight.shadow.mapSize.width = 512;
  spotLight.shadow.mapSize.height = 512;
  spotLight.shadow.bias = -0.0014;
  spotLight.shadow.camera.near = 1;
  spotLight.shadow.camera.far = 42;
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
