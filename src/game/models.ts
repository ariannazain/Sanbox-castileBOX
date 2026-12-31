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
import {
  applyDetailToMaterial,
  applyFoliageTranslucencyShading,
  applyMicroDetail,
  createBeveledBox,
  createBeveledCone,
  createBeveledCylinder,
  seededUnit,
} from './detail';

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
  volumetricFireOuterMat: THREE.ShaderMaterial;
  volumetricFireCoreMat: THREE.ShaderMaterial;
  fireUniforms: VolumetricFireUniforms;
  redPaintMat: THREE.MeshStandardMaterial;
  whitePaintMat: THREE.MeshStandardMaterial;
  surfTealMat: THREE.MeshStandardMaterial;
  cabanaStripeMat: THREE.MeshStandardMaterial;
  rustIronMat: THREE.MeshStandardMaterial;
  tussockMat: THREE.MeshStandardMaterial;
  lavenderMat: THREE.MeshStandardMaterial;
  wetRingAlpha: THREE.Texture;
  shadowBlobAlpha: THREE.Texture;
  cloudPuffMap: THREE.Texture;
  crackMap: THREE.Texture;
  warmGlowMap: THREE.Texture;
  sandWorldUniforms?: SandWorldUniforms;
  dispose: () => void;
}

export interface VolumetricFireUniforms {
  uTime: { value: number };
  uWindVec: { value: THREE.Vector2 };
  uRainAmt: { value: number };
}

export interface SandWorldUniforms {
  uWetMap: { value: THREE.Texture | null };
  uBoxMin: { value: THREE.Vector2 };
  uBoxSize: { value: THREE.Vector2 };
  uCloudTime: { value: number };
  uCloudOpacity: { value: number };
  uSunOffset: { value: THREE.Vector2 };
  uRainAmt: { value: number };
  uWeatherDarken: { value: number };
  uLightningFlash: { value: number };
  uHasWorldSand: { value: number };
  uBeamPos?: { value: THREE.Vector3 };
  uBeamDir?: { value: THREE.Vector3 };
  uBeamIntensity?: { value: number };
  uLampPos?: { value: THREE.Vector3 };
  uLampColor?: { value: THREE.Color };
  uLampIntensity?: { value: number };
  uLamp2Pos?: { value: THREE.Vector3 };
  uLamp2Color?: { value: THREE.Color };
  uLamp2Intensity?: { value: number };
  uWaterLevel?: { value: number };
}

export interface DestructiblePart {
  obj: THREE.Object3D;
  basePos: THREE.Vector3;
  baseRot: THREE.Euler;
  baseScale: THREE.Vector3;
  threshold: number;
  kind: 'roof' | 'wall' | 'plank' | 'pole' | 'trim' | 'door' | 'window';
  fallDirX: number;
  fallDirZ: number;
  fallDist: number;
  tiltAxis: 'x' | 'z';
  tiltAmount: number;
  seed: number;
}

export function createSharedMaterials(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): SharedMaterials {
  const sandCastle = new THREE.MeshStandardMaterial({
    map: textures.castleColor,
    normalMap: textures.castleNormal,
    normalScale: new THREE.Vector2(0.42, 0.42),
    roughnessMap: textures.castleRoughness,
    color: 0xd6c29f,
    roughness: 0.93,
    metalness: 0.0,
  });
  const sandDark = new THREE.MeshStandardMaterial({
    map: textures.castleColor,
    normalMap: textures.castleNormal,
    normalScale: new THREE.Vector2(0.46, 0.46),
    roughnessMap: textures.castleRoughness,
    color: 0xb49f7d,
    roughness: 0.94,
    metalness: 0.0,
  });
  const sandWet = new THREE.MeshStandardMaterial({
    map: textures.sandColor,
    normalMap: textures.sandNormal,
    normalScale: new THREE.Vector2(0.34, 0.34),
    roughnessMap: textures.sandRoughness,
    color: 0x8d8476,
    roughness: 0.72,
    metalness: 0.0,
  });
  const wood = new THREE.MeshStandardMaterial({
    map: textures.woodColor,
    normalMap: textures.woodNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: textures.woodRoughness,
    color: 0xb68b5e,
    roughness: 0.96,
    metalness: 0.03,
  });
  const driftwood = new THREE.MeshStandardMaterial({
    map: textures.woodColor,
    normalMap: textures.woodNormal,
    normalScale: new THREE.Vector2(0.95, 0.95),
    roughnessMap: textures.woodRoughness,
    color: 0xc8b59e,
    roughness: 0.98,
    metalness: 0.01,
  });
  const rock = new THREE.MeshStandardMaterial({
    map: textures.rockColor,
    normalMap: textures.rockNormal,
    normalScale: new THREE.Vector2(1.05, 1.05),
    roughnessMap: textures.rockRoughness,
    color: 0xa49e93,
    roughness: 0.96,
    metalness: 0.03,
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
    normalMap: textures.palmFrondNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    alphaTest: 0.42,
    color: 0xffffff,
    roughness: 0.58,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const grassTuftMat = new THREE.MeshStandardMaterial({
    map: textures.grassTuftMap,
    normalMap: textures.grassTuftNormal,
    normalScale: new THREE.Vector2(0.38, 0.38),
    alphaTest: 0.35,
    color: 0xffffff,
    roughness: 0.68,
    metalness: 0.01,
    side: THREE.DoubleSide,
  });
  const shrubLeafMat = new THREE.MeshStandardMaterial({
    map: textures.shrubLeafMap,
    normalMap: textures.shrubLeafNormal,
    normalScale: new THREE.Vector2(0.48, 0.48),
    alphaTest: 0.38,
    color: 0xffffff,
    roughness: 0.70,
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
    color: 0x3b693c,
    roughness: 0.72,
    metalness: 0.01,
    emissive: 0x0f2213,
    emissiveIntensity: 0.08,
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
    roughness: 0.3,
    metalness: 0.14,
  });
  const crabClawShell = new THREE.MeshStandardMaterial({
    color: 0xc24229,
    roughness: 0.26,
    metalness: 0.18,
  });
  const crabKingShell = new THREE.MeshStandardMaterial({
    color: 0x8f2238,
    roughness: 0.22,
    metalness: 0.28,
  });
  const crabBelly = new THREE.MeshStandardMaterial({
    color: 0xf2cfa0,
    roughness: 0.82,
    metalness: 0.01,
  });
  const crabEyeWhite = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.12 });
  const crabPupil = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.08 });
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
    roughness: 0.82,
    metalness: 0.0,
  });
  const gullWingTip = new THREE.MeshStandardMaterial({
    color: 0x4b5563,
    roughness: 0.86,
    metalness: 0.0,
  });
  const gullBeak = new THREE.MeshStandardMaterial({
    color: 0xee962f,
    roughness: 0.36,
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
    normalScale: new THREE.Vector2(1.25, 1.25),
    roughnessMap: textures.brickRoughness,
    color: 0xffffff,
    roughness: 0.96,
    metalness: 0.02,
  });
  const stoneBlockMat = new THREE.MeshStandardMaterial({
    map: textures.stoneBlockColor,
    normalMap: textures.stoneBlockNormal,
    normalScale: new THREE.Vector2(1.32, 1.32),
    roughnessMap: textures.stoneBlockRoughness,
    color: 0xdce0dc,
    roughness: 0.96,
    metalness: 0.03,
  });
  const earthMat = new THREE.MeshStandardMaterial({
    map: textures.earthColor,
    normalMap: textures.earthNormal,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: textures.earthRoughness,
    color: 0xe0b992,
    roughness: 0.96,
    metalness: 0.01,
  });
  const roofTileMat = new THREE.MeshStandardMaterial({
    map: textures.roofTileColor,
    normalMap: textures.roofTileNormal,
    normalScale: new THREE.Vector2(1.35, 1.35),
    roughnessMap: textures.roofTileRoughness,
    color: 0xffffff,
    roughness: 0.92,
    metalness: 0.03,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({
    map: textures.woodColor,
    normalMap: textures.woodNormal,
    normalScale: new THREE.Vector2(0.95, 0.95),
    roughnessMap: textures.woodRoughness,
    color: 0x765234,
    roughness: 0.98,
    metalness: 0.03,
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
  const cabanaStripeMat = new THREE.MeshStandardMaterial({
    map: textures.cabanaStripeColor,
    normalMap: textures.cabanaStripeNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: textures.cabanaStripeRoughness,
    color: 0xffffff,
    roughness: 0.76,
    metalness: 0.02,
  });
  const rustIronMat = new THREE.MeshStandardMaterial({
    color: 0x59493f,
    normalMap: textures.rockNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: textures.rockRoughness,
    roughness: 0.74,
    metalness: 0.62,
  });
  const tussockMat = new THREE.MeshStandardMaterial({
    color: 0xb99d62,
    roughness: 0.86,
    metalness: 0.01,
    side: THREE.DoubleSide,
  });
  const lavenderMat = new THREE.MeshStandardMaterial({
    color: 0x9b82bf,
    roughness: 0.72,
    metalness: 0.01,
  });

  // PBR micro-detail per surface family (normal + roughness break-up instead of flat colour)
  for (const m of [crabScoutShell, crabClawShell, crabKingShell, starOrange, shellPink]) applyDetailToMaterial(m, 'chitin');
  applyDetailToMaterial(crabBelly, 'skin', 1.6);
  for (const m of [gullWhite, gullWingTip]) applyDetailToMaterial(m, 'feather');
  applyDetailToMaterial(gullBeak, 'plastic', 1.5);
  for (const m of [foliage, foliageAlt, grass, seaweed, pineLeafMat, tussockMat]) applyDetailToMaterial(m, 'leaf');
  for (const m of [mossMat, lavenderMat]) applyDetailToMaterial(m, 'matte', 1.6);
  for (const m of [coralRed, coralPink]) applyDetailToMaterial(m, 'stone');
  applyDetailToMaterial(ropeMat, 'rope');
  for (const m of [flagCoral, flagTeal, sailWhite, umbrellaStripeMat]) applyDetailToMaterial(m, 'fabric');
  for (const m of [ironMat, brass, gold]) applyDetailToMaterial(m, 'metal');
  for (const m of [redPaintMat, whitePaintMat, surfTealMat]) applyDetailToMaterial(m, 'paint');

  // Explicit surface family tags so already-normal-mapped materials get exact wetness, moss, wear & SSS profiles
  for (const m of [sandCastle, sandDark, sandWet, earthMat]) m.userData.detailKind = 'matte';
  for (const m of [wood, driftwood, darkWoodMat]) m.userData.detailKind = 'wood';
  for (const m of [rock, brickMat, stoneBlockMat, roofTileMat]) m.userData.detailKind = 'stone';
  cabanaStripeMat.userData.detailKind = 'paint';
  rustIronMat.userData.detailKind = 'metal';

  // Dedicated backlit subsurface scattering (SSS) + rain gloss for alpha-cutout foliage cards
  applyFoliageTranslucencyShading(palmFrondMat, 0.50, 0.90);
  applyFoliageTranslucencyShading(grassTuftMat, 0.42, 0.85);
  applyFoliageTranslucencyShading(shrubLeafMat, 0.36, 0.88);

  crabEyeWhite.userData.noDetail = true;
  crabPupil.userData.noDetail = true;
  pearl.userData.noDetail = true;

  const fireUniforms: VolumetricFireUniforms = {
    uTime: { value: 0 },
    uWindVec: { value: new THREE.Vector2(0.12, -0.05) },
    uRainAmt: { value: 0 },
  };
  const volumetricFireOuterMat = createVolumetricFireMaterial(fireUniforms, 0.0);
  const volumetricFireCoreMat = createVolumetricFireMaterial(fireUniforms, 1.0);

  const all: THREE.Material[] = [
    sandCastle, sandDark, sandWet, wood, driftwood, rock, foliage, foliageAlt,
    palmFrondMat, grassTuftMat, shrubLeafMat,
    grass, seaweed, snowCap, coralRed, coralPink, shellPink, pearl, gold,
    starOrange, brass, glassBottle, waterPool, lanternEmissive, flagCoral,
    flagTeal, crabScoutShell, crabClawShell, crabKingShell, crabBelly,
    crabEyeWhite, crabPupil, sailWhite, collectibleRing, hiddenProxy,
    gullWhite, gullWingTip, gullBeak, cloudMat, umbrellaStripeMat,
    brickMat, stoneBlockMat, earthMat, roofTileMat, darkWoodMat,
    ironMat, ropeMat, mossMat, pineLeafMat, flameMat, volumetricFireOuterMat, volumetricFireCoreMat,
    redPaintMat, whitePaintMat, surfTealMat,
    cabanaStripeMat, rustIronMat, tussockMat, lavenderMat,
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
    ironMat, ropeMat, mossMat, pineLeafMat, flameMat, volumetricFireOuterMat, volumetricFireCoreMat,
    fireUniforms, redPaintMat, whitePaintMat, surfTealMat,
    cabanaStripeMat, rustIronMat, tussockMat, lavenderMat,
    wetRingAlpha: textures.wetRingAlpha,
    shadowBlobAlpha: textures.shadowBlobAlpha,
    cloudPuffMap: textures.cloudPuffMap,
    crackMap: textures.crackMap,
    warmGlowMap: textures.warmGlowMap,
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

// Exported multi-blade fanned underwater seagrass tuft (natural layered olive clumps)
export function createSeagrassTuftGeo(): THREE.BufferGeometry {
  const blades: THREE.BufferGeometry[] = [];
  const count = 7;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (i % 2) * 0.22;
    const h = 0.42 + (i % 3) * 0.16;
    const w = 0.075 + (i % 2) * 0.022;
    const g = new THREE.PlaneGeometry(w, h, 1, 5);
    g.translate(0, h * 0.5, 0);
    const pos = g.attributes.position;
    for (let k = 0; k < pos.count; k++) {
      const x = pos.getX(k);
      const y = pos.getY(k);
      const t = THREE.MathUtils.clamp(y / h, 0, 1);
      const taper = Math.max(0.08, 1.0 - t * 0.88);
      const flare = 0.03 + t * t * (0.14 + (i % 3) * 0.05);
      pos.setXYZ(k, x * taper, y * (1.0 - t * 0.14), flare);
    }
    g.rotateY(a);
    g.computeVertexNormals();
    blades.push(g);
  }
  return mergeSimpleGeos(blades);
}

// Exported low-poly branching coral reef cluster for shallow lagoon seabed
export function createSubmergedCoralClusterGeo(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const lobes = [
    { x: 0, y: 0.16, z: 0, r: 0.12, sx: 0.9, sy: 1.55, sz: 0.9, rx: 0.08, rz: -0.06 },
    { x: 0.14, y: 0.12, z: 0.05, r: 0.095, sx: 0.85, sy: 1.35, sz: 0.85, rx: 0.22, rz: -0.34 },
    { x: -0.13, y: 0.11, z: -0.04, r: 0.09, sx: 0.82, sy: 1.28, sz: 0.82, rx: -0.2, rz: 0.36 },
    { x: 0.04, y: 0.10, z: -0.13, r: 0.085, sx: 0.85, sy: 1.22, sz: 0.85, rx: -0.36, rz: -0.12 },
    { x: -0.05, y: 0.09, z: 0.13, r: 0.08, sx: 0.88, sy: 1.15, sz: 0.88, rx: 0.32, rz: 0.18 },
    { x: 0.0, y: 0.04, z: 0.0, r: 0.16, sx: 1.25, sy: 0.52, sz: 1.15, rx: 0, rz: 0 },
  ];
  for (const l of lobes) {
    const g = new THREE.DodecahedronGeometry(l.r, 0);
    g.scale(l.sx, l.sy, l.sz);
    g.rotateX(l.rx);
    g.rotateZ(l.rz);
    g.translate(l.x, l.y, l.z);
    g.computeVertexNormals();
    parts.push(g);
  }
  return mergeSimpleGeos(parts);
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

// Sculpted coastal limestone boulder via icosahedron + planar facet cuts + 4 silhouette archetypes
export function createSmoothRockGeo(radius = 0.6, seed = 1): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(radius, 2);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const archetype = Math.abs(Math.floor(seed)) % 4;
  // Archetype proportions: 0=flat slab, 1=tall spire, 2=chunky boulder, 3=stepped ledge
  const ax = archetype === 0 ? 1.32 : archetype === 1 ? 0.86 : archetype === 2 ? 1.08 : 1.18;
  const ay = archetype === 0 ? 0.56 : archetype === 1 ? 1.28 : archetype === 2 ? 0.92 : 0.72;
  const az = archetype === 0 ? 1.12 : archetype === 1 ? 0.82 : archetype === 2 ? 1.04 : 1.14;

  // Deterministic planar facet cut normals (real chiseled rock faces for crabs/NPCs & crisp light breaks)
  const makePlane = (k: number) => {
    const a = seededUnit(seed, k * 3 + 1) * Math.PI * 2;
    const elev = 0.25 + seededUnit(seed, k * 3 + 2) * 0.65;
    const nx = Math.cos(a) * Math.sqrt(Math.max(0.05, 1 - elev * elev));
    const nz = Math.sin(a) * Math.sqrt(Math.max(0.05, 1 - elev * elev));
    const dist = radius * (0.58 + seededUnit(seed, k * 3 + 3) * 0.24);
    return { nx, ny: elev, nz, dist };
  };
  const planes = [makePlane(0), makePlane(1), makePlane(2)];

  for (let i = 0; i < pos.count; i++) {
    let vx = pos.getX(i);
    let vy = pos.getY(i);
    let vz = pos.getZ(i);

    // Multi-frequency organic 3D displacement (no stretched sphere silhouette)
    const n1 = Math.sin(vx * 3.4 + seed * 1.7) * Math.cos(vz * 2.9 - seed * 0.9);
    const n2 = Math.sin((vx - vz) * 4.8 + vy * 3.1 + seed * 2.1);
    const strataFreq = (archetype === 3 ? 11.5 : 7.2) / Math.max(radius, 0.22);
    const strataRaw = Math.sin(vy * strataFreq + seed * 1.3);
    const strata = (archetype === 3 ? Math.sign(strataRaw) * Math.pow(Math.abs(strataRaw), 0.65) : strataRaw) * (archetype === 3 ? 0.085 : 0.048);
    const disp = 1 + n1 * 0.13 + n2 * 0.07 + strata;

    vx *= disp * ax;
    vy *= disp * ay;
    vz *= disp * az;

    // Gentle spire taper for tall coastal crags
    if (archetype === 1 && vy > 0) {
      const taper = 1 - Math.min(0.42, (vy / Math.max(radius * ay, 0.2)) * 0.34);
      vx *= taper;
      vz *= taper;
    }

    // Apply planar fracture cuts softly so vertices form believable rock ledges
    for (let p = 0; p < planes.length; p++) {
      const pl = planes[p];
      const dot = vx * pl.nx + vy * pl.ny + vz * pl.nz;
      const limit = pl.dist * (p === 0 ? ay * 0.92 : 1.0);
      if (dot > limit) {
        const excess = (dot - limit) * 0.72;
        vx -= pl.nx * excess;
        vy -= pl.ny * excess;
        vz -= pl.nz * excess;
      }
    }

    // Broaden & flatten underside so every rock sits solidly embedded in sand
    if (vy < 0) {
      vy *= 0.46;
      vx *= 1.06;
      vz *= 1.06;
    }
    pos.setXYZ(i, vx, vy, vz);
  }
  g.computeVertexNormals();
  return g;
}

// =========================================================================
// Shared Organic Satwa (Fauna) Craft Helpers
// - Gradient vertex coloring (warm AO underside -> sunlit upper crest)
// - Lightweight Fresnel rim light (silhouettes separate cleanly from sand/sea)
// - Unified sculpted organic starfish geometry & hand-painted wing textures
// =========================================================================
interface VertexGradientOptions {
  edgeHex?: number;
  edgeStrength?: number;
  noiseAmp?: number;
  noiseFreq?: number;
  seed?: number;
}

function applyVerticalVertexGradient(
  geo: THREE.BufferGeometry,
  bottomHex: number,
  topHex: number,
  opts?: VertexGradientOptions,
): THREE.BufferGeometry {
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const cBot = new THREE.Color(bottomHex);
  const cTop = new THREE.Color(topHex);
  const cEdge = opts?.edgeHex !== undefined ? new THREE.Color(opts.edgeHex) : null;
  const edgeStrength = opts?.edgeStrength ?? 0;
  const noiseAmp = opts?.noiseAmp ?? 0.035;
  const noiseFreq = opts?.noiseFreq ?? 9.5;
  const seed = opts?.seed ?? 1.7;

  const minY = bb ? bb.min.y : -0.5;
  const spanY = bb ? Math.max(0.0001, bb.max.y - bb.min.y) : 1;
  const maxR = bb
    ? Math.max(0.001, Math.hypot((bb.max.x - bb.min.x) * 0.5, (bb.max.z - bb.min.z) * 0.5))
    : 1;
  const cx = bb ? (bb.max.x + bb.min.x) * 0.5 : 0;
  const cz = bb ? (bb.max.z + bb.min.z) * 0.5 : 0;

  const cols = new Float32Array(pos.count * 3);
  const col = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    let t = THREE.MathUtils.clamp((y - minY) / spanY, 0, 1);
    t = t * t * (3 - 2 * t);
    col.copy(cBot).lerp(cTop, t);
    if (cEdge && edgeStrength > 0) {
      const rNorm = THREE.MathUtils.clamp(Math.hypot(x - cx, z - cz) / maxR, 0, 1);
      col.lerp(cEdge, Math.pow(rNorm, 1.35) * edgeStrength);
    }
    if (noiseAmp > 0) {
      const n =
        Math.sin(x * noiseFreq + seed * 3.1) *
        Math.cos(z * noiseFreq * 0.9 - seed * 1.9 + y * noiseFreq * 0.5);
      col.multiplyScalar(1 + n * noiseAmp);
    }
    cols[i * 3] = col.r;
    cols[i * 3 + 1] = col.g;
    cols[i * 3 + 2] = col.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  return geo;
}

const _defaultMatOnBeforeCompile = THREE.Material.prototype.onBeforeCompile;
const _faunaGlintMat = new THREE.MeshBasicMaterial({ color: 0xfffdf8 });

function applyFaunaFresnelRim(
  mat: THREE.MeshStandardMaterial,
  rimHex = 0xfff3d8,
  strength = 0.24,
  power = 2.6,
): THREE.MeshStandardMaterial {
  if (mat.onBeforeCompile !== _defaultMatOnBeforeCompile) return mat;
  const rc = new THREE.Color(rimHex);
  const r = rc.r.toFixed(3);
  const g = rc.g.toFixed(3);
  const b = rc.b.toFixed(3);
  const s = strength.toFixed(3);
  const p = power.toFixed(2);
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
float faunaNdV = clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);
float faunaRim = pow(1.0 - faunaNdV, ${p});
totalEmissiveRadiance += vec3(${r}, ${g}, ${b}) * faunaRim * ${s};`,
    );
  };
  mat.customProgramCacheKey = () => `fauna-rim-v1-${r}-${g}-${b}-${s}-${p}`;
  mat.needsUpdate = true;
  return mat;
}

function addFaunaEyeGlint(
  parent: THREE.Object3D,
  eyeRadius: number,
  x: number,
  y: number,
  z: number,
  eyeMat: THREE.Material,
  glintOffset = new THREE.Vector3(0.28, 0.34, 0.72),
): void {
  const eye = new THREE.Mesh(new THREE.SphereGeometry(eyeRadius, 10, 8), eyeMat);
  eye.position.set(x, y, z);
  parent.add(eye);
  const glint = new THREE.Mesh(new THREE.SphereGeometry(eyeRadius * 0.32, 6, 5), _faunaGlintMat);
  glint.position.set(
    x + (x >= 0 ? -1 : 1) * eyeRadius * glintOffset.x,
    y + eyeRadius * glintOffset.y,
    z + eyeRadius * glintOffset.z,
  );
  parent.add(glint);
}

// Unified organic 5-arm starfish with asymmetric curled arms, plump dorsal ridges, bumps & AO vertex colors
function createSculptedStarfishGeo(
  outerR = 0.62,
  height = 0.16,
  seed = 1,
  bottomHex = 0xa93c23,
  topHex = 0xf48b44,
  tipHex = 0xf6b963,
): THREE.BufferGeometry {
  const armCount = 5;
  const angSegs = 60;
  const radSegs = 12;
  const armLenBias: number[] = [];
  const armAngBias: number[] = [];
  const armCurlBias: number[] = [];
  for (let i = 0; i < armCount; i++) {
    armLenBias.push(0.92 + seededUnit(seed, i * 3 + 1) * 0.18);
    armAngBias.push((seededUnit(seed, i * 3 + 2) - 0.5) * 0.13);
    armCurlBias.push((seededUnit(seed, i * 3 + 3) - 0.5) * 0.22);
  }

  const evalArmRadius = (theta: number): { rMax: number; ridge: number } => {
    let bestWave = 0;
    let bestLen = 1;
    for (let i = 0; i < armCount; i++) {
      const center = (i / armCount) * Math.PI * 2 + armAngBias[i];
      let d = Math.atan2(Math.sin(theta - center), Math.cos(theta - center));
      const armSpan = (Math.PI * 2) / armCount;
      const w = Math.max(0, 1 - Math.abs(d) / (armSpan * 0.52));
      const shaped = Math.pow(w, 1.45);
      if (shaped > bestWave) {
        bestWave = shaped;
        bestLen = armLenBias[i];
      }
    }
    const rMax = outerR * (0.24 + bestWave * 0.76 * bestLen);
    return { rMax, ridge: bestWave };
  };

  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const cBot = new THREE.Color(bottomHex);
  const cTop = new THREE.Color(topHex);
  const cTip = new THREE.Color(tipHex);
  const col = new THREE.Color();

  const pushVert = (x: number, y: number, z: number, rNorm: number, ridge: number, isTop: boolean) => {
    positions.push(x, y, z);
    const hNorm = THREE.MathUtils.clamp((y + height * 0.18) / (height * 1.15), 0, 1);
    col.copy(cBot).lerp(cTop, isTop ? Math.pow(hNorm, 0.72) : hNorm * 0.36);
    if (isTop) {
      col.lerp(cTip, Math.pow(rNorm, 1.8) * 0.34 + Math.pow(ridge, 3.0) * 0.14);
    }
    colors.push(col.r, col.g, col.b);
  };

  // Top shell surface (center vertex = 0, then rings 1..radSegs)
  pushVert(0, height * 0.94, 0, 0, 1, true);
  for (let ir = 1; ir <= radSegs; ir++) {
    const t = ir / radSegs;
    for (let ia = 0; ia < angSegs; ia++) {
      const theta = (ia / angSegs) * Math.PI * 2;
      const { rMax, ridge } = evalArmRadius(theta);
      const r = t * rMax;
      const armIdx = Math.floor((((theta + Math.PI / armCount) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)) / ((Math.PI * 2) / armCount));
      const curl = Math.sin(t * Math.PI * 0.9) * armCurlBias[armIdx % armCount] * t * outerR * 0.16;
      const px = Math.cos(theta) * r - Math.sin(theta) * curl;
      const pz = Math.sin(theta) * r + Math.cos(theta) * curl;
      // Plump rounded arm cross-section tapering gracefully toward tips
      const dome = Math.sqrt(Math.max(0, 1 - t * t));
      const ridgeCrest = Math.pow(ridge, 2.0) * (1 - t * 0.58) * 0.44;
      const bumps =
        t > 0.12 && t < 0.88 && ridge > 0.65
          ? Math.max(0, Math.sin(t * 28 + seed) * Math.pow(ridge, 4)) * 0.09
          : 0;
      const tipLift = Math.pow(t, 2.4) * (0.08 + seededUnit(seed, armIdx + 9) * 0.06) * ridge;
      const y = height * (dome * 0.76 + ridgeCrest + bumps) + tipLift * height;
      pushVert(px, y, pz, t, ridge, true);
    }
  }

  // Bottom shell surface (flattened slightly for grounded sand contact)
  const botCenterIdx = positions.length / 3;
  pushVert(0, -height * 0.12, 0, 0, 0, false);
  const botStartRing = positions.length / 3;
  for (let ir = 1; ir <= radSegs; ir++) {
    const t = ir / radSegs;
    for (let ia = 0; ia < angSegs; ia++) {
      const theta = (ia / angSegs) * Math.PI * 2;
      const { rMax, ridge } = evalArmRadius(theta);
      const r = t * rMax;
      const armIdx = Math.floor((((theta + Math.PI / armCount) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)) / ((Math.PI * 2) / armCount));
      const curl = Math.sin(t * Math.PI * 0.9) * armCurlBias[armIdx % armCount] * t * outerR * 0.16;
      const px = Math.cos(theta) * r - Math.sin(theta) * curl;
      const pz = Math.sin(theta) * r + Math.cos(theta) * curl;
      const tipLift = Math.pow(t, 2.8) * (0.04 + seededUnit(seed, armIdx + 9) * 0.05) * ridge;
      const y = -height * 0.14 * (1 - t * t) + tipLift * height;
      pushVert(px, y, pz, t, ridge, false);
    }
  }

  // Stitch top surface triangles (CCW upward)
  for (let ia = 0; ia < angSegs; ia++) {
    const next = (ia + 1) % angSegs;
    indices.push(0, 1 + next, 1 + ia);
  }
  for (let ir = 1; ir < radSegs; ir++) {
    const r0 = 1 + (ir - 1) * angSegs;
    const r1 = 1 + ir * angSegs;
    for (let ia = 0; ia < angSegs; ia++) {
      const next = (ia + 1) % angSegs;
      indices.push(r0 + ia, r0 + next, r1 + next);
      indices.push(r0 + ia, r1 + next, r1 + ia);
    }
  }

  // Stitch bottom surface triangles (CCW downward)
  for (let ia = 0; ia < angSegs; ia++) {
    const next = (ia + 1) % angSegs;
    indices.push(botCenterIdx, botStartRing + ia, botStartRing + next);
  }
  for (let ir = 1; ir < radSegs; ir++) {
    const r0 = botStartRing + (ir - 1) * angSegs;
    const r1 = botStartRing + ir * angSegs;
    for (let ia = 0; ia < angSegs; ia++) {
      const next = (ia + 1) % angSegs;
      indices.push(r0 + ia, r1 + next, r0 + next);
      indices.push(r0 + ia, r1 + ia, r1 + next);
    }
  }

  // Stitch outer rounded edge seam
  const topEdge = 1 + (radSegs - 1) * angSegs;
  const botEdge = botStartRing + (radSegs - 1) * angSegs;
  for (let ia = 0; ia < angSegs; ia++) {
    const next = (ia + 1) % angSegs;
    indices.push(topEdge + ia, topEdge + next, botEdge + next);
    indices.push(topEdge + ia, botEdge + next, botEdge + ia);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

const _butterflyTexCache = new Map<number, THREE.CanvasTexture>();
function createButterflyWingTexture(primaryHex: number): THREE.CanvasTexture {
  const cached = _butterflyTexCache.get(primaryHex);
  if (cached) return cached;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const base = new THREE.Color(primaryHex);
    const bright = base.clone().lerp(new THREE.Color(0xfff5d6), 0.36);
    const deep = base.clone().multiplyScalar(0.55);
    const grad = ctx.createRadialGradient(34, 128, 12, 120, 128, 210);
    grad.addColorStop(0, `#${deep.getHexString()}`);
    grad.addColorStop(0.28, `#${bright.getHexString()}`);
    grad.addColorStop(0.72, `#${base.getHexString()}`);
    grad.addColorStop(0.92, '#221c18');
    grad.addColorStop(1, '#1a1512');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Delicate dark organic wing veins radiating outward
    ctx.strokeStyle = 'rgba(28, 20, 16, 0.72)';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    const rays = [-0.85, -0.52, -0.22, 0.06, 0.36, 0.68, 0.96];
    for (const ang of rays) {
      ctx.beginPath();
      ctx.moveTo(18, 128);
      ctx.quadraticCurveTo(
        118,
        128 + Math.sin(ang) * 72,
        252,
        128 + Math.sin(ang) * 145,
      );
      ctx.stroke();
    }
    // Cross vein cell arc
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(92, 128, 42, 58, 0, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();

    // Soft velvety outer margin dots
    ctx.fillStyle = 'rgba(255, 248, 232, 0.9)';
    for (let i = 0; i < 8; i++) {
      const y = 26 + i * 29;
      ctx.beginPath();
      ctx.arc(232 - Math.abs(i - 3.5) * 4, y, i % 2 === 0 ? 5.5 : 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  _butterflyTexCache.set(primaryHex, tex);
  return tex;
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

// Helper: smoothly tapered sand tower shaft with hand-molded battered silhouette & subtle organic irregularity
function createSculptedTowerGeo(rBot: number, rTop: number, height: number, seed = 0): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(rBot * 1.24, 0),
    new THREE.Vector2(rBot * 1.15, height * 0.07),
    new THREE.Vector2(rBot * 1.07, height * 0.16),
    new THREE.Vector2(rBot * 0.99, height * 0.30),
    new THREE.Vector2(THREE.MathUtils.lerp(rBot, rTop, 0.54), height * 0.58),
    new THREE.Vector2(rTop * 1.01, height * 0.84),
    new THREE.Vector2(rTop * 1.06, height * 0.91),
    new THREE.Vector2(rTop * 1.08, height * 0.96),
    new THREE.Vector2(rTop * 1.01, height),
    new THREE.Vector2(0.001, height),
  ];
  const geo = new THREE.LatheGeometry(pts, 24);
  // Subtle organic hand-packed sand irregularity (keeps seams watertight & silhouettes soft!)
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    const r = Math.hypot(px, pz);
    if (r < 0.02) continue;
    const ang = Math.atan2(pz, px);
    const hn = THREE.MathUtils.clamp(py / Math.max(height, 0.2), 0, 1);
    const wobble =
      1 +
      (Math.sin(ang * 3.0 + hn * 4.2 + seed * 2.1) * 0.024 +
        Math.cos(ang * 5.0 - hn * 2.8 + seed * 1.3) * 0.014) *
        (0.45 + 0.55 * (1 - hn));
    pos.setX(i, px * wobble);
    pos.setZ(i, pz * wobble);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  applyWorldBoxUVs(geo, 1.04);
  return geo;
}

// Helper: soft additive warm amber halo sprite for lanterns, lighthouses, stone lanterns & flames
function createGlowHaloSprite(
  tex: THREE.Texture,
  colorHex: number,
  size: number,
  baseOpacity = 0.0,
): THREE.Sprite {
  const mat = new THREE.SpriteMaterial({
    map: tex,
    color: colorHex,
    transparent: true,
    opacity: baseOpacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(size, size, 1);
  sprite.userData.baseHaloSize = size;
  return sprite;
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
  const geo = createBeveledSandBlock(size, size * 1.16, size, Math.min(0.06, size * 0.26), Math.min(0.045, size * 0.2));
  const out: THREE.Mesh[] = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + Math.sin(i * 2.7 + radius * 5) * 0.045;
    const hVar = 0.88 + Math.abs(Math.sin(i * 4.3 + y * 2.1)) * 0.22;
    const wVar = 0.94 + Math.abs(Math.cos(i * 3.1 + radius)) * 0.14;
    const m = new THREE.Mesh(geo, mat);
    m.position.set(offsetX + Math.cos(a) * radius, y - size * 0.08 * (1 - hVar), Math.sin(a) * radius);
    m.rotation.y = -a + Math.sin(i * 5.2) * 0.06;
    m.scale.set(wVar, hVar, wVar);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    if (trackFn) trackFn(m, 0.92);
    out.push(m);
  }
  return out;
}

export function createVolumetricFireMaterial(
  uniforms: VolumetricFireUniforms,
  coreBias = 0.0,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: uniforms.uTime,
      uWindVec: uniforms.uWindVec,
      uRainAmt: uniforms.uRainAmt,
      uCoreBias: { value: coreBias },
    },
    vertexShader: `
      uniform float uTime;
      uniform vec2 uWindVec;
      uniform float uCoreBias;
      varying float vHeight;
      varying vec3 vLocalPos;
      varying vec3 vNormalW;
      varying vec3 vViewDirW;
      void main() {
        vec3 p = position;
        float h = clamp(p.y / 0.72, 0.0, 1.0);
        vHeight = h;
        float phase = uTime * (6.2 + uCoreBias * 2.4);
        float sway = h * h;
        p.x += (sin(phase + p.y * 8.5) * 0.055 + uWindVec.x * 0.24) * sway;
        p.z += (cos(phase * 0.85 + p.y * 7.2) * 0.048 + uWindVec.y * 0.24) * sway;
        vLocalPos = p;
        vec4 wPos = modelMatrix * vec4(p, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDirW = normalize(cameraPosition - wPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * wPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uRainAmt;
      uniform float uCoreBias;
      varying float vHeight;
      varying vec3 vLocalPos;
      varying vec3 vNormalW;
      varying vec3 vViewDirW;
      float vHash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float vNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(vHash(i), vHash(i + vec2(1.0, 0.0)), f.x),
          mix(vHash(i + vec2(0.0, 1.0)), vHash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }
      float vFbm(vec2 p) {
        float s = 0.0;
        float a = 0.5;
        for (int i = 0; i < 3; i++) {
          s += vNoise(p) * a;
          p = p * 2.04 + vec2(1.7, 9.2);
          a *= 0.5;
        }
        return s;
      }
      void main() {
        float rainKeep = clamp(1.0 - uRainAmt * 0.88, 0.0, 1.0);
        if (rainKeep <= 0.04) discard;
        vec2 uvA = vec2(vLocalPos.x * 5.5 + vLocalPos.z * 3.8, vHeight * 3.4 - uTime * (2.6 + uCoreBias * 0.9));
        vec2 uvB = vec2(vLocalPos.z * 6.2 - vLocalPos.x * 4.1, vHeight * 5.2 - uTime * 3.8);
        float turb = vFbm(uvA) * 0.65 + vNoise(uvB) * 0.35;
        float radial = clamp(abs(dot(normalize(vNormalW), normalize(vViewDirW))), 0.0, 1.0);
        float shellSoft = pow(radial, mix(1.35, 1.0, uCoreBias));
        float shapeMask = smoothstep(0.02, 0.20, vHeight) * (1.0 - smoothstep(0.45, 0.98, vHeight - (turb - 0.5) * 0.38));
        float density = clamp((shapeMask * shellSoft * (0.68 + turb * 0.82)) * rainKeep, 0.0, 1.0);
        if (density < 0.04) discard;
        // Physical blackbody ramp: white-hot core -> luminous amber -> crimson curling tips
        vec3 tipCol = vec3(0.95, 0.22, 0.04);
        vec3 midCol = vec3(1.0, 0.58, 0.12);
        vec3 coreCol = vec3(1.0, 0.95, 0.72);
        float heat = clamp((1.0 - vHeight * 0.92) * 0.65 + turb * 0.35 + uCoreBias * 0.32, 0.0, 1.0);
        vec3 col = mix(tipCol, midCol, smoothstep(0.18, 0.58, heat));
        col = mix(col, coreCol, smoothstep(0.62, 0.96, heat));
        gl_FragColor = vec4(col * (1.18 + uCoreBias * 0.35), density * mix(0.84, 0.96, uCoreBias));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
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

// Sculpted tapered organic tube along any 3D curve (tentacles, spiral shells, S-necks, bodies, tails)
function createTaperedTubeGeo(
  curve: THREE.CatmullRomCurve3,
  tubularSegments: number,
  radiusAt: (t: number, angle: number) => number,
  radialSegments = 10,
  capEnds = true,
): THREE.BufferGeometry {
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  const b = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    curve.getPointAt(t, p);
    n.copy(frames.normals[i]);
    b.copy(frames.binormals[i]);
    for (let j = 0; j <= radialSegments; j++) {
      const u = j / radialSegments;
      const angle = u * Math.PI * 2;
      const r = Math.max(0.002, radiusAt(t, angle));
      const sinA = Math.sin(angle);
      const cosA = -Math.cos(angle);
      const vx = p.x + r * (cosA * n.x + sinA * b.x);
      const vy = p.y + r * (cosA * n.y + sinA * b.y);
      const vz = p.z + r * (cosA * n.z + sinA * b.z);
      positions.push(vx, vy, vz);
      uvs.push(u, t);
    }
  }

  const stride = radialSegments + 1;
  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * stride + j;
      const c = (i + 1) * stride + j;
      const d = (i + 1) * stride + j + 1;
      const e = i * stride + j + 1;
      indices.push(a, c, e, c, d, e);
    }
  }

  if (capEnds) {
    const p0 = curve.getPointAt(0);
    const startCenter = positions.length / 3;
    positions.push(p0.x, p0.y, p0.z);
    uvs.push(0.5, 0);
    for (let j = 0; j < radialSegments; j++) {
      indices.push(startCenter, j + 1, j);
    }
    const p1 = curve.getPointAt(1);
    const endCenter = positions.length / 3;
    positions.push(p1.x, p1.y, p1.z);
    uvs.push(0.5, 1);
    const lastRow = tubularSegments * stride;
    for (let j = 0; j < radialSegments; j++) {
      indices.push(endCenter, lastRow + j, lastRow + j + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// Realistic rounded miniature wheel with bulged tire sidewall, recessed rim & spoke lug hub
function createSculptedWheel(
  radius: number,
  width: number,
  tireMat: THREE.Material,
  rimMat: THREE.Material,
  spokes = 5,
): THREE.Group {
  const wg = new THREE.Group();
  const profile = [
    new THREE.Vector2(radius * 0.56, -width * 0.44),
    new THREE.Vector2(radius * 0.88, -width * 0.5),
    new THREE.Vector2(radius, -width * 0.34),
    new THREE.Vector2(radius * 1.02, 0),
    new THREE.Vector2(radius, width * 0.34),
    new THREE.Vector2(radius * 0.88, width * 0.5),
    new THREE.Vector2(radius * 0.56, width * 0.44),
  ];
  const tireGeo = new THREE.LatheGeometry(profile, 18);
  tireGeo.rotateZ(Math.PI / 2);
  const tire = new THREE.Mesh(tireGeo, tireMat);
  tire.castShadow = true;
  tire.receiveShadow = true;
  wg.add(tire);

  const rimDish = new THREE.Mesh(
    createBeveledCylinder(radius * 0.58, radius * 0.58, width * 0.62, 16),
    rimMat,
  );
  rimDish.rotation.z = Math.PI / 2;
  wg.add(rimDish);

  const hubCap = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.24, 10, 8),
    rimMat,
  );
  hubCap.scale.set(0.55, 1, 1);
  hubCap.position.x = width * 0.31;
  wg.add(hubCap);
  const hubCapL = hubCap.clone();
  hubCapL.position.x = -width * 0.31;
  wg.add(hubCapL);

  const spokeGeo = createBeveledBox(width * 0.14, radius * 0.52, radius * 0.14);
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2;
    const sp = new THREE.Mesh(spokeGeo, rimMat);
    sp.position.set(width * 0.32, Math.cos(a) * radius * 0.28, Math.sin(a) * radius * 0.28);
    sp.rotation.x = a;
    wg.add(sp);
  }
  return wg;
}

// Extruded pitched gabled roof slab (overhanging eaves, crisp ridge, real gable profile)
function createGabledRoofGeo(width: number, depth: number, ridgeH: number, thick = 0.08): THREE.BufferGeometry {
  const hw = width * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-hw, 0);
  s.lineTo(0, ridgeH);
  s.lineTo(hw, 0);
  s.lineTo(hw - thick * 0.9, -thick * 0.55);
  s.lineTo(0, ridgeH - thick);
  s.lineTo(-hw + thick * 0.9, -thick * 0.55);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -depth * 0.5);
  geo.computeVertexNormals();
  return geo;
}

// Radially corrugated scalloped bivalve shell valve
function createScallopedValveGeo(radius = 0.28, ribs = 9, depthScale = 0.45): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(radius, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    const angle = Math.atan2(x, z + radius * 0.65);
    const radialT = THREE.MathUtils.clamp(r / radius, 0, 1);
    const wave = Math.cos(angle * ribs * 1.45) * 0.028 * radialT * (0.4 + 0.6 * radialT);
    const fan = 1.0 + Math.sin(angle * 0.5) * 0.05;
    pos.setXYZ(i, x * 1.16 * fan, y * depthScale + wave, z * 0.96 + wave * 0.35);
  }
  geo.computeVertexNormals();
  return geo;
}

// Logarithmic spiral ribbed conch / turban shell geometry
function createSpiralShellGeo(radius = 0.2, turns = 2.15, ribs = 8): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  const steps = 18;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const theta = t * turns * Math.PI * 2;
    const grow = Math.pow(t, 1.35);
    const r = radius * (0.08 + grow * 0.78);
    const rise = (1 - t) * radius * 1.05;
    pts.push(new THREE.Vector3(Math.cos(theta) * r, rise, Math.sin(theta) * r));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return createTaperedTubeGeo(
    curve,
    24,
    (t, angle) => {
      const baseR = radius * (0.06 + Math.pow(t, 1.25) * 0.44);
      const ribWave = 1 + Math.sin(angle * ribs + t * 14) * 0.095;
      return baseR * ribWave;
    },
    10,
    true,
  );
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

  const wetSetup = createWettableSandMaterial(mats.sandCastle, 5.2, 1.0, 2.7, undefined, mats.crackMap, false, mats.sandWorldUniforms);
  const wetSandMat = wetSetup.mat;
  const wetUniforms = wetSetup.uniforms;
  const wetSandDarkMat = createWettableSandMaterial(
    mats.sandDark,
    5.2,
    1.0,
    2.7,
    wetUniforms,
    mats.crackMap,
    false,
    mats.sandWorldUniforms,
  ).mat;
  const wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 4.35);
  wetBaseRing.scale.set(1.0, 1.0, 0.72);
  wetBaseRing.position.y = 0.095;
  group.add(wetBaseRing);

  // Keep base merges directly into beach heightfield sand (no floating AO disc halo!)
  const aoShadow = createContactShadowDisc(mats.wetRingAlpha, 4.4, 3.15, 0.14);
  aoShadow.position.y = 0.045;
  group.add(aoShadow);

  // Broad sculpted sand terrace plinth
  const plinth = new THREE.Mesh(createBeveledSandBlock(7.0, 0.72, 4.5, 0.65, 0.14), wetSandDarkMat);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  // Main keep seats directly onto the sculpted beach heightfield mound (zero blocky pad!)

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

  // Architectural buttresses, stepped parapet molding & recessed courtyard arches along main keep facade
  for (const bx of [-1.72, -1.08, 1.08, 1.72]) {
    const buttress = new THREE.Mesh(createBeveledSandBlock(0.32, 1.82, 0.48, 0.08, 0.04), wetSandDarkMat);
    buttress.position.set(bx, 0.62, 1.72);
    buttress.castShadow = true;
    buttress.receiveShadow = true;
    group.add(buttress);
    const capSlope = new THREE.Mesh(createBeveledSandBlock(0.38, 0.14, 0.56, 0.04, 0.02), wetSandMat);
    capSlope.position.set(bx, 2.46, 1.70);
    group.add(capSlope);
    trackKeepPart(capSlope, 0.72);
  }
  const bodyCornice = new THREE.Mesh(createBeveledSandBlock(5.96, 0.16, 3.58, 0.35, 0.06), wetSandDarkMat);
  bodyCornice.position.y = 2.62;
  bodyCornice.castShadow = true;
  group.add(bodyCornice);
  trackKeepPart(bodyCornice, 0.78);
  // Front curtain-wall stepped merlons flanking central citadel
  for (const mx of [-1.78, -1.24, -0.7, 0.7, 1.24, 1.78]) {
    const merlon = new THREE.Mesh(createBeveledSandBlock(0.34, 0.32, 0.28, 0.05, 0.03), wetSandMat);
    merlon.position.set(mx, 2.78, 1.56);
    merlon.castShadow = true;
    group.add(merlon);
    trackKeepPart(merlon, 0.8);
    const coping = new THREE.Mesh(createBeveledSandBlock(0.4, 0.08, 0.34, 0.03, 0.015), wetSandDarkMat);
    coping.position.set(mx, 3.1, 1.56);
    group.add(coping);
    trackKeepPart(coping, 0.82);
  }
  // Recessed Gothic lancet windows along front & back courtyard walls
  for (const wx of [-1.4, 1.4]) {
    for (const wz of [1.68, -1.68]) {
      const archWin = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.42, 4, 8), mats.darkWoodMat);
      archWin.scale.set(1, 1, 0.35);
      archWin.position.set(wx, 1.72, wz);
      group.add(archWin);
      trackKeepPart(archWin, 0.62);
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 6, 12, Math.PI), wetSandDarkMat);
      trim.position.set(wx, 1.94, wz + (wz > 0 ? 0.04 : -0.04));
      group.add(trim);
      trackKeepPart(trim, 0.65);
      const sill = new THREE.Mesh(createBeveledSandBlock(0.38, 0.07, 0.16, 0.02, 0.01), wetSandDarkMat);
      sill.position.set(wx, 1.4, wz + (wz > 0 ? 0.05 : -0.05));
      group.add(sill);
      trackKeepPart(sill, 0.62);
    }
  }

  // Central citadel (smooth LatheGeometry!)
  const citadel = new THREE.Mesh(createSculptedTowerGeo(1.36, 1.12, 2.85), wetSandMat);
  citadel.position.set(0, 2.1, -0.15);
  citadel.castShadow = true;
  citadel.receiveShadow = true;
  group.add(citadel);
  // Rope-twist decorative belt & corbel machicolation ring on citadel
  const citBelt = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.085, 8, 28), wetSandDarkMat);
  citBelt.rotation.x = Math.PI / 2;
  citBelt.position.set(0, 3.35, -0.15);
  group.add(citBelt);
  trackKeepPart(citBelt, 0.78);
  const citCorbel = new THREE.Mesh(createBeveledCylinder(1.26, 1.12, 0.22, 24), wetSandDarkMat);
  citCorbel.position.set(0, 4.74, -0.15);
  citCorbel.castShadow = true;
  group.add(citCorbel);
  trackKeepPart(citCorbel, 0.84);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const cw = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.34, 4, 8), mats.darkWoodMat);
    cw.position.set(Math.sin(a) * 1.17, 4.02, -0.15 + Math.cos(a) * 1.17);
    cw.rotation.y = a;
    group.add(cw);
    trackKeepPart(cw, 0.82);
  }
  // Seashell medallions around citadel drum
  for (const ang of [0, Math.PI / 2, -Math.PI / 2]) {
    const med = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8, 0, Math.PI), mats.shellPink);
    med.position.set(Math.sin(ang) * 1.28, 3.35, -0.15 + Math.cos(ang) * 1.28);
    med.rotation.y = ang + Math.PI;
    group.add(med);
    trackKeepPart(med, 0.8);
  }
  addCircularMerlons(group, wetSandMat, 1.1, 4.92, 9, 0.24);

  // Conical coral roof
  const roof = new THREE.Mesh(createBeveledCone(1.38, 1.65, 18), mats.coralRed);
  roof.position.set(0, 5.7, -0.15);
  roof.castShadow = true;
  group.add(roof);
  trackKeepPart(roof, 0.85);

  const roofSnow = new THREE.Mesh(createBeveledCone(1.41, 0.72, 18), mats.snowCap);
  roofSnow.position.set(0, 6.16, -0.15);
  group.add(roofSnow);
  trackKeepPart(roofSnow, 0.85);
  snowMeshes.push(roofSnow);

  // Flagpole & waving pennant
  const mainPole = new THREE.Mesh(createBeveledCylinder(0.05, 0.06, 1.45, 8), mats.wood);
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
    const tBelt = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.06, 8, 22), wetSandDarkMat);
    tBelt.rotation.x = Math.PI / 2;
    tBelt.position.set(cx, 0.45 + tH * 0.5, cz);
    group.add(tBelt);
    trackKeepPart(tBelt, 0.72);
    const tCollar = new THREE.Mesh(createBeveledCylinder(0.8, 0.69, 0.18, 18), wetSandDarkMat);
    tCollar.position.set(cx, 0.45 + tH - 0.12, cz);
    group.add(tCollar);
    trackKeepPart(tCollar, 0.8);
    // Corner buttress footing around bastion base
    const outX = cx > 0 ? 1 : -1;
    const outZ = cz > 0 ? 1 : -1;
    const foot = new THREE.Mesh(createBeveledCylinder(0.28, 0.38, 0.92, 10), wetSandDarkMat);
    foot.position.set(cx + outX * 0.64, 0.88, cz + outZ * 0.48);
    foot.castShadow = true;
    group.add(foot);
    addCircularMerlons(group, wetSandMat, 0.66, 0.45 + tH, 7, 0.19);

    const cap = new THREE.Mesh(
      createBeveledCone(0.76, 0.92, 16),
      idx % 2 === 0 ? mats.flagTeal : mats.coralRed,
    );
    cap.position.set(cx, 0.45 + tH + 0.48, cz);
    cap.castShadow = true;
    group.add(cap);
    trackKeepPart(cap, 0.85);

    const capSnow = new THREE.Mesh(createBeveledCone(0.78, 0.44, 16), mats.snowCap);
    capSnow.position.set(cx, 0.45 + tH + 0.72, cz);
    group.add(capSnow);
    trackKeepPart(capSnow, 0.85);
    snowMeshes.push(capSnow);

    // Small arched window slots with carved sills & hoods
    const win = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.24, 4, 8), mats.darkWoodMat);
    win.position.set(cx, 0.45 + tH * 0.66, cz + (cz > 0 ? 0.69 : -0.69));
    group.add(win);
    trackKeepPart(win, 0.65);
    const wHood = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.032, 6, 10, Math.PI), wetSandDarkMat);
    wHood.position.set(cx, 0.45 + tH * 0.66 + 0.12, cz + (cz > 0 ? 0.71 : -0.71));
    group.add(wHood);
    trackKeepPart(wHood, 0.66);

    if (idx < 2) {
      const p = new THREE.Mesh(createBeveledCylinder(0.03, 0.035, 0.88, 6), mats.wood);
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

  // Carved radiating voussoir stones around grand gate arch
  for (let vi = 0; vi < 7; vi++) {
    const va = (vi / 6) * Math.PI;
    const vStone = new THREE.Mesh(
      createBeveledSandBlock(vi === 3 ? 0.24 : 0.16, vi === 3 ? 0.28 : 0.2, 0.16, 0.03, 0.015),
      vi % 2 === 0 ? wetSandDarkMat : wetSandMat,
    );
    vStone.position.set(Math.cos(va) * 0.58, 1.52 + Math.sin(va) * 0.58, 1.94);
    vStone.rotation.z = va - Math.PI / 2;
    group.add(vStone);
    trackKeepPart(vStone, 0.64);
  }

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

  return {
    group,
    flags,
    lanternLight,
    wetSandMat,
    wetSandDarkMat,
    wetUniforms,
    wetBaseRing,
    meltAttachments,
    snowMeshes,
  };
}

export interface WetSandUniforms {
  uWet: { value: number };
  uWetHeight: { value: number };
  uStain: { value: number };
  uErosion: { value: number };
  uMeltMode: { value: number };
  uSeed: { value: number };
  uImpactDir: { value: THREE.Vector2 };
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
  glowHalos?: THREE.Sprite[];
  flameMeshes?: THREE.Object3D[];
  beamPivot?: THREE.Group;
  wetSandMat?: THREE.MeshStandardMaterial;
  wetSandDarkMat?: THREE.MeshStandardMaterial;
  wetUniforms?: WetSandUniforms;
  wetMaterials?: WetPropMaterial[];
  wetBaseRing?: THREE.Mesh;
  meltAttachments?: MeltAttachment[];
  destructibleParts?: DestructiblePart[];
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
  crackMap?: THREE.Texture,
  useVertexColors = false,
  worldUniforms?: SandWorldUniforms,
): { mat: THREE.MeshStandardMaterial; uniforms: WetSandUniforms } {
  const uniforms: WetSandUniforms = sharedUniforms || {
    uWet: { value: 0 },
    uWetHeight: { value: 0.65 },
    uStain: { value: 0 },
    uErosion: { value: 0 },
    uMeltMode: { value: meltMode },
    uSeed: { value: seed },
    uImpactDir: { value: new THREE.Vector2(0, 1) },
  };
  const fallbackBoxMin = new THREE.Vector2(-12, -12);
  const fallbackBoxSize = new THREE.Vector2(24, 24);
  const fallbackSunOff = new THREE.Vector2(0, 0);
  const hasWetSampler = Boolean(worldUniforms?.uWetMap?.value);
  const mat = baseMat.clone();
  if (useVertexColors) mat.vertexColors = true;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWet = uniforms.uWet;
    shader.uniforms.uWetHeight = uniforms.uWetHeight;
    shader.uniforms.uStain = uniforms.uStain;
    shader.uniforms.uErosion = uniforms.uErosion;
    shader.uniforms.uMeltMode = uniforms.uMeltMode;
    shader.uniforms.uSeed = uniforms.uSeed;
    shader.uniforms.uImpactDir = uniforms.uImpactDir;
    shader.uniforms.uMaxH = { value: maxLocalY };
    shader.uniforms.uHasCrackMap = { value: crackMap ? 1.0 : 0.0 };
    if (crackMap) shader.uniforms.uCrackMap = { value: crackMap };
    shader.uniforms.uHasWorldSand = worldUniforms ? worldUniforms.uHasWorldSand : { value: 0.0 };
    if (worldUniforms?.uWetMap?.value) {
      shader.uniforms.uWetMap = worldUniforms.uWetMap;
    }
    shader.uniforms.uBoxMin = worldUniforms ? worldUniforms.uBoxMin : { value: fallbackBoxMin };
    shader.uniforms.uBoxSize = worldUniforms ? worldUniforms.uBoxSize : { value: fallbackBoxSize };
    shader.uniforms.uCloudTime = worldUniforms ? worldUniforms.uCloudTime : { value: 0.0 };
    shader.uniforms.uCloudOpacity = worldUniforms ? worldUniforms.uCloudOpacity : { value: 0.0 };
    shader.uniforms.uSunOffset = worldUniforms ? worldUniforms.uSunOffset : { value: fallbackSunOff };
    shader.uniforms.uRainAmt = worldUniforms ? worldUniforms.uRainAmt : { value: 0.0 };
    shader.uniforms.uWeatherDarken = worldUniforms ? worldUniforms.uWeatherDarken : { value: 0.0 };
    shader.uniforms.uLightningFlash = worldUniforms ? worldUniforms.uLightningFlash : { value: 0.0 };
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uErosion;
         uniform float uMeltMode;
         uniform float uSeed;
         uniform float uMaxH;
         uniform vec2 uImpactDir;
         varying vec3 vLocalSandPos;
         varying vec3 vLocalSandNrm;
         varying vec3 vWorldSandPos;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vLocalSandPos = transformed;
         vLocalSandNrm = normal;
         if (uMeltMode > 0.5 && uErosion > 0.001) {
           float hNormV = clamp(transformed.y / max(uMaxH, 0.5), 0.0, 1.0);
           vec2 impDir = normalize(uImpactDir + vec2(0.0001, 0.0001));
           vec2 radial = transformed.xz + vec2(0.0001);
           float radLen = length(radial);
           vec2 radDir = radial / max(radLen, 0.0001);
           float dirDot = dot(radDir, impDir);
           float faceHit = smoothstep(-0.32, 0.90, dirDot);
           float backSheltered = 1.0 - faceHit;
           float uneven = 0.72 + 0.28 * sin(transformed.x * 5.0 + transformed.z * 4.2 + uSeed) * cos(transformed.x * 2.9 - transformed.z * 3.1 + uSeed * 0.63);

           // Sandcastle-style 4-stage continuous erosion (zero mesh replacement!):
           // Stage 1 (0..0.25): soft edge rounding
           // Stage 2 (0.25..0.65): directional slump & volume flow outward
           // Stage 3 (0.65..1.0): deep breach notch on impacted face
           // Stage 4 (1.0..1.6): continuous wash-out flattening seamlessly into the beach heightfield!
           float e = clamp(uErosion, 0.0, 1.65);
           float roundT = smoothstep(0.0, 0.35, e);
           float slumpT = smoothstep(0.15, 0.95, e);
           float breachT = smoothstep(0.45, 1.05, e);
           float washOutT = smoothstep(0.92, 1.58, e);

           // Stage 1 & 2: round shoulders downward (volume flows down & outward)
           float cornerRound = roundT * smoothstep(0.45, 1.0, hNormV) * 0.14;
           float slumpDrop = slumpT * (0.22 + faceHit * 0.58) * uneven * (0.22 + hNormV * 0.72);
           // Stage 3: localized breach saddle carved into wave-hit wall
           float breachNotch = breachT * faceHit * exp(-pow((dot(radDir, vec2(-impDir.y, impDir.x))) / 0.55, 2.0)) * smoothstep(0.08, 0.72, hNormV) * 0.42;
           float totalDrop = clamp(cornerRound + slumpDrop + breachNotch, 0.0, 0.92);
           float yScale = mix(max(0.08, 1.0 - totalDrop), 0.045, washOutT);
           transformed.y *= yScale;

           // Outward apron spread as wet sand slumps toward its angle of repose!
           float baseSpread = 1.0 + (slumpT * (0.16 + faceHit * 0.22) + washOutT * 0.38) * (1.0 - hNormV * 0.65);
           float gouge = (slumpT * 0.14 + breachT * 0.26) * faceHit * smoothstep(0.15, 0.88, hNormV);
           transformed.xz = transformed.xz * baseSpread - impDir * gouge;
           transformed.xz += impDir * (slumpT * backSheltered * (1.0 - hNormV) * 0.10);
           // Gently pull top inward while rounding off crests
           transformed.xz = mix(transformed.xz, transformed.xz * 0.84, roundT * hNormV * 0.42);
           // Wash-out gently embeds flattened base edge downward into terrain mound
           transformed.y -= washOutT * 0.09 * smoothstep(0.0, 0.2, hNormV);
         }
         vWorldSandPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uWet;
         uniform float uWetHeight;
         uniform float uStain;
         uniform float uErosion;
         uniform float uSeed;
         uniform float uMaxH;
         uniform vec2 uImpactDir;
         uniform float uHasCrackMap;
         uniform float uHasWorldSand;
         ${hasWetSampler ? 'uniform sampler2D uWetMap;' : ''}
         uniform vec2 uBoxMin;
         uniform vec2 uBoxSize;
         uniform float uCloudTime;
         uniform float uCloudOpacity;
         uniform vec2 uSunOffset;
         uniform float uRainAmt;
         uniform float uWeatherDarken;
         uniform float uLightningFlash;
         ${crackMap ? 'uniform sampler2D uCrackMap;' : ''}
         varying vec3 vLocalSandPos;
         varying vec3 vLocalSandNrm;
         varying vec3 vWorldSandPos;`,
      )
      .replace('void main() {', 'void main() {\n  float localWet = 0.0;\n  float localCrack = 0.0;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         float hNorm = clamp(vLocalSandPos.y / max(uMaxH, 0.5), 0.0, 1.0);
         // Seamless natural base shading (no dark AO band seam on wet/dry beach!)
         float baseSoftAO = 1.0 - 0.07 * exp(-pow((vLocalSandPos.y - 0.02) / 0.16, 2.0));
         diffuseColor.rgb *= baseSoftAO;

         // Subtle procedural embedded micro-pebbles & quartz flecks matching beach sand
         vec3 pebNrm = normalize(vLocalSandNrm + vec3(0.0001));
         float vertMask = smoothstep(0.92, 0.34, abs(pebNrm.y)) * (0.62 + 0.38 * (1.0 - hNorm));
         vec3 pebP = vLocalSandPos * 6.8 + vec3(uSeed * 1.13, 0.0, uSeed * 0.71);
         vec3 pebCell = floor(pebP);
         vec3 pebFrac = fract(pebP) - 0.5;
         float pebH = fract(sin(dot(pebCell, vec3(127.1, 311.7, 74.7))) * 43758.5453);
         float pebH2 = fract(sin(dot(pebCell, vec3(269.5, 183.3, 246.1))) * 43758.5453);
         vec3 pebCenter = (vec3(pebH, pebH2, fract(pebH * 7.3 + pebH2 * 3.1)) - 0.5) * 0.54;
         float pebDist = length(pebFrac - pebCenter);
         float pebSize = mix(0.08, 0.16, pebH2);
         float pebMask = step(0.64, pebH) * (1.0 - smoothstep(pebSize * 0.45, pebSize, pebDist)) * (0.3 + 0.7 * vertMask);
         vec3 pebCol = pebH2 > 0.72
           ? diffuseColor.rgb * vec3(1.13, 1.10, 1.05)
           : (pebH2 > 0.38 ? diffuseColor.rgb * vec3(0.72, 0.66, 0.59) : diffuseColor.rgb * vec3(0.50, 0.45, 0.40));
         diffuseColor.rgb = mix(diffuseColor.rgb, pebCol, pebMask * 0.52);

         // Unified beach+castle moisture! Combines global uWetMap + uRainAmt with local wave splash line
         vec2 fImpDir = normalize(uImpactDir + vec2(0.0001, 0.0001));
         float fFaceHit = smoothstep(-0.4, 0.9, dot(normalize(vLocalSandPos.xz + vec2(0.0001)), fImpDir));
         float waveEdge = sin(vLocalSandPos.x * 4.8 + vLocalSandPos.z * 3.9 + uSeed) * 0.08 + cos(vLocalSandPos.x * 9.5 + uSeed * 0.5) * 0.025 + fFaceHit * 0.08 * uWet;
         float wetMask = 1.0 - smoothstep(uWetHeight - 0.14 + waveEdge, uWetHeight + 0.06 + waveEdge, hNorm);
         float stainLine = exp(-pow((hNorm - (uWetHeight + waveEdge)) / 0.068, 2.0)) * uStain;
         float saltRim = exp(-pow((hNorm - (uWetHeight + waveEdge + 0.078)) / 0.044, 2.0)) * uStain * (1.0 - uWet * 0.55);
         float objWet = clamp(wetMask * uWet * 0.92 + stainLine * 0.64 + wetMask * uStain * 0.28, 0.0, 1.0);

         float worldDynWet = 0.0;
         if (uHasWorldSand > 0.5) {
           vec2 wetUv = clamp((vWorldSandPos.xz - uBoxMin) / max(uBoxSize, vec2(0.001)), 0.0, 1.0);
           float mapWet = ${hasWetSampler ? 'texture2D(uWetMap, wetUv).r' : '0.0'};
           // Match beachMat rain darkening uniformly across base & upper walls!
           float rainWet = uRainAmt * 0.64;
           worldDynWet = max(mapWet * mix(1.0, 0.72, smoothstep(0.0, 0.75, hNorm)), rainWet);
         }
         localWet = max(objWet, worldDynWet);
         // EXACT SAME 3-band optical wet gradient as beachMat!
         float wA = sin(vWorldSandPos.x * 1.15 + vWorldSandPos.z * 0.85) * cos(vWorldSandPos.x * 0.58 - vWorldSandPos.z * 1.28);
         float wB = sin(vWorldSandPos.x * 2.45 - vWorldSandPos.z * 2.15 + 1.3) * 0.5 + 0.5;
         float wetNoise = clamp(0.86 + 0.08 * wA + 0.08 * wB, 0.74, 1.0);
         float wEff = clamp(localWet * wetNoise, 0.0, 1.0);
         float whisperWet = smoothstep(0.02, 0.28, wEff);
         float midWet = smoothstep(0.18, 0.62, wEff);
         float deepWet = smoothstep(0.55, 0.96, wEff);
         vec3 baseDry = diffuseColor.rgb;
         vec3 colWhisper = baseDry * vec3(0.82, 0.78, 0.74);
         vec3 colMid = baseDry * vec3(0.54, 0.48, 0.42);
         vec3 colDeep = baseDry * vec3(0.32, 0.27, 0.22);
         vec3 wetGrad = mix(baseDry, colWhisper, whisperWet);
         wetGrad = mix(wetGrad, colMid, midWet);
         wetGrad = mix(wetGrad, colDeep, deepWet);
         diffuseColor.rgb = wetGrad;
         diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.90, 0.86), saltRim * 0.20 * (1.0 - uRainAmt));

         // Exact same drifting cloud shadows & overcast darkening as beachMat!
         if (uHasWorldSand > 0.5) {
           vec2 cp = (vWorldSandPos.xz + uSunOffset) * 0.13 + vec2(uCloudTime * 0.022, uCloudTime * 0.007);
           float c1 = sin(cp.x * 1.45 + sin(cp.y * 1.15) * 1.1) * 0.5 + 0.5;
           float c2 = cos(cp.x * 0.85 - cp.y * 1.75 + 1.4) * 0.5 + 0.5;
           float cloudMask = smoothstep(0.52, 0.88, c1 * c2 * 1.15) * uCloudOpacity * 0.85;
           diffuseColor.rgb *= (1.0 - cloudMask) * (1.0 - uWeatherDarken * 0.26);
           diffuseColor.rgb += vec3(0.84, 0.91, 1.0) * uLightningFlash * (0.20 + localWet * 0.30);
         }

         // Smooth multi-stage directional weathering & organic slump fissures (fades softly as sand washes flat)
         float washOutFade = 1.0 - smoothstep(1.05, 1.55, uErosion);
         float wearT = smoothstep(0.04, 0.65, uErosion) * (0.62 + 0.38 * fFaceHit) * washOutFade;
         float crackT = smoothstep(0.14, 0.90, uErosion) * (0.55 + 0.45 * fFaceHit) * washOutFade;
         if (wearT > 0.001) {
           float baseScour = (1.0 - smoothstep(0.0, 0.85, hNorm)) * 0.55 + 0.45;
           vec3 wornTone = diffuseColor.rgb * vec3(0.76, 0.72, 0.67);
           diffuseColor.rgb = mix(diffuseColor.rgb, wornTone, wearT * baseScour * 0.48);
         }
         if (crackT > 0.001) {
           vec3 triN = pow(abs(normalize(vLocalSandNrm + vec3(0.0001))), vec3(2.6));
           triN /= max(0.0001, triN.x + triN.y + triN.z);
           vec2 seedOff = vec2(fract(uSeed * 0.37), fract(uSeed * 0.73));
           float texCrack = 0.0;
           ${crackMap
             ? `float cx = texture2D(uCrackMap, vLocalSandPos.zy * 0.55 + seedOff).r;
                float cy = texture2D(uCrackMap, vLocalSandPos.xz * 0.55 + seedOff * 1.3).r;
                float cz = texture2D(uCrackMap, vLocalSandPos.xy * 0.55 - seedOff * 0.8).r;
                texCrack = cx * triN.x + cy * triN.y + cz * triN.z;`
             : `texCrack = 0.0;`}
           vec2 fp = vLocalSandPos.xz * 2.4 + vec2(vLocalSandPos.y * 1.65, uSeed * 0.61);
           fp += vec2(sin(fp.y * 3.4 + uSeed) * 0.11, cos(fp.x * 3.1 - uSeed * 0.7) * 0.11);
           vec2 nCell = floor(fp);
           vec2 fCell = fract(fp);
           float md1 = 8.0, md2 = 8.0;
           for (int j = -1; j <= 1; j++) {
             for (int i = -1; i <= 1; i++) {
               vec2 g = vec2(float(i), float(j));
               vec2 h = fract(sin(vec2(dot(nCell + g, vec2(127.1, 311.7)), dot(nCell + g, vec2(269.5, 183.3)))) * 43758.5453);
               vec2 r = g + (0.16 + 0.68 * h) - fCell;
               float d = dot(r, r);
               if (d < md1) { md2 = md1; md1 = d; } else if (d < md2) { md2 = d; }
             }
           }
           float vorEdge = sqrt(md2) - sqrt(md1);
           float fineCrack = (1.0 - smoothstep(0.0, mix(0.022, 0.068, crackT), vorEdge));
           float combinedRaw = max(texCrack * smoothstep(0.06, 0.78, crackT + 0.12), fineCrack * 0.68 * crackT);
           float threshold = mix(0.76, 0.10, crackT);
           float fissureCore = smoothstep(threshold, threshold + 0.24, combinedRaw);
           float fissureLip = exp(-pow((combinedRaw - (threshold - 0.06)) / 0.11, 2.0)) * crackT * (1.0 - fissureCore);
           localCrack = clamp(fissureCore * (0.55 + 0.45 * crackT), 0.0, 1.0);
           diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.12, 1.09, 1.04), fissureLip * 0.30);
           diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.32, 0.27, 0.22), localCrack * 0.82);
         }`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
         roughnessFactor = mix(roughnessFactor, 0.56, smoothstep(0.06, 0.48, localWet) * 0.85);
         roughnessFactor = mix(roughnessFactor, 0.34, smoothstep(0.48, 0.94, localWet) * 0.90);
         roughnessFactor = mix(roughnessFactor, 0.98, localCrack * 0.85);`,
      );
  };
  mat.customProgramCacheKey = () => `wet-sand-melt-v16-${maxLocalY.toFixed(1)}-${meltMode.toFixed(0)}-${crackMap ? 1 : 0}-${useVertexColors ? 1 : 0}-${hasWetSampler ? 1 : 0}`;
  return { mat, uniforms };
}

/**
 * World-space Triplanar wet-sand material for chunked 3D SDF Surface Nets geometry.
 * Requires NO mesh UVs — projects sand grain seamlessly across vertical walls, hollow arches,
 * overhangs & curved scoop craters, sharing exact beachMat wetness/rain/cloud-shadow uniforms.
 */
export function createTriplanarVoxelSandMaterial(
  baseMat: THREE.MeshStandardMaterial,
  worldUniforms?: SandWorldUniforms,
  triMap?: THREE.Texture | null,
  triNormalMap?: THREE.Texture | null,
  triRoughnessMap?: THREE.Texture | null,
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color: baseMat.color.clone(),
    roughness: 0.93,
    metalness: 0.0,
    side: THREE.DoubleSide,
    // FrontSide shadow casting eliminates double-sided self-shadow acne on thin voxel walls & rims
    shadowSide: THREE.FrontSide,
  });
  const fallbackBoxMin = new THREE.Vector2(-12, -12);
  const fallbackBoxSize = new THREE.Vector2(24, 24);
  const fallbackSunOff = new THREE.Vector2(0, 0);
  const fallbackBeamPos = new THREE.Vector3(0, 5, 0);
  const fallbackBeamDir = new THREE.Vector3(0, -1, 0);
  const fallbackLampPos = new THREE.Vector3(0, -10, 0);
  const fallbackLampCol = new THREE.Color(0xffb86c);
  const hasWetSampler = Boolean(worldUniforms?.uWetMap?.value);
  const texToSample = triMap ?? baseMat.map ?? null;
  const nrmToSample = triNormalMap ?? baseMat.normalMap ?? null;
  const roughToSample = triRoughnessMap ?? baseMat.roughnessMap ?? null;
  const hasTriMap = Boolean(texToSample);
  const hasTriNormal = Boolean(nrmToSample);
  const hasTriRough = Boolean(roughToSample);

  if (texToSample) {
    texToSample.wrapS = THREE.RepeatWrapping;
    texToSample.wrapT = THREE.RepeatWrapping;
  }
  if (nrmToSample) {
    nrmToSample.wrapS = THREE.RepeatWrapping;
    nrmToSample.wrapT = THREE.RepeatWrapping;
  }
  if (roughToSample) {
    roughToSample.wrapS = THREE.RepeatWrapping;
    roughToSample.wrapT = THREE.RepeatWrapping;
  }

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uHasWorldSand = worldUniforms ? worldUniforms.uHasWorldSand : { value: 0.0 };
    if (worldUniforms?.uWetMap?.value) {
      shader.uniforms.uWetMap = worldUniforms.uWetMap;
    }
    if (texToSample) {
      shader.uniforms.uTriMap = { value: texToSample };
    }
    if (nrmToSample) {
      shader.uniforms.uTriNormalMap = { value: nrmToSample };
    }
    if (roughToSample) {
      shader.uniforms.uTriRoughMap = { value: roughToSample };
    }
    shader.uniforms.uBoxMin = worldUniforms ? worldUniforms.uBoxMin : { value: fallbackBoxMin };
    shader.uniforms.uBoxSize = worldUniforms ? worldUniforms.uBoxSize : { value: fallbackBoxSize };
    shader.uniforms.uCloudTime = worldUniforms ? worldUniforms.uCloudTime : { value: 0.0 };
    shader.uniforms.uCloudOpacity = worldUniforms ? worldUniforms.uCloudOpacity : { value: 0.0 };
    shader.uniforms.uSunOffset = worldUniforms ? worldUniforms.uSunOffset : { value: fallbackSunOff };
    shader.uniforms.uRainAmt = worldUniforms ? worldUniforms.uRainAmt : { value: 0.0 };
    shader.uniforms.uWeatherDarken = worldUniforms ? worldUniforms.uWeatherDarken : { value: 0.0 };
    shader.uniforms.uLightningFlash = worldUniforms ? worldUniforms.uLightningFlash : { value: 0.0 };
    shader.uniforms.uBeamPos = worldUniforms?.uBeamPos ?? { value: fallbackBeamPos };
    shader.uniforms.uBeamDir = worldUniforms?.uBeamDir ?? { value: fallbackBeamDir };
    shader.uniforms.uBeamIntensity = worldUniforms?.uBeamIntensity ?? { value: 0.0 };
    shader.uniforms.uLampPos = worldUniforms?.uLampPos ?? { value: fallbackLampPos };
    shader.uniforms.uLampColor = worldUniforms?.uLampColor ?? { value: fallbackLampCol };
    shader.uniforms.uLampIntensity = worldUniforms?.uLampIntensity ?? { value: 0.0 };
    shader.uniforms.uLamp2Pos = worldUniforms?.uLamp2Pos ?? { value: fallbackLampPos };
    shader.uniforms.uLamp2Color = worldUniforms?.uLamp2Color ?? { value: fallbackLampCol };
    shader.uniforms.uLamp2Intensity = worldUniforms?.uLamp2Intensity ?? { value: 0.0 };
    shader.uniforms.uWaterLevel = worldUniforms?.uWaterLevel ?? { value: 0.14 };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vTriWorldPos;
         varying vec3 vTriWorldNrm;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vec4 triWp = modelMatrix * vec4(transformed, 1.0);
         vTriWorldPos = triWp.xyz;
         vTriWorldNrm = normalize(mat3(modelMatrix) * objectNormal);`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uHasWorldSand;
         ${hasWetSampler ? 'uniform sampler2D uWetMap;' : ''}
         ${hasTriMap ? 'uniform sampler2D uTriMap;' : ''}
         ${hasTriNormal ? 'uniform sampler2D uTriNormalMap;' : ''}
         ${hasTriRough ? 'uniform sampler2D uTriRoughMap;' : ''}
         uniform vec2 uBoxMin;
         uniform vec2 uBoxSize;
         uniform float uCloudTime;
         uniform float uCloudOpacity;
         uniform vec2 uSunOffset;
         uniform float uRainAmt;
         uniform float uWeatherDarken;
         uniform float uLightningFlash;
         uniform vec3 uBeamPos;
         uniform vec3 uBeamDir;
         uniform float uBeamIntensity;
         uniform vec3 uLampPos;
         uniform vec3 uLampColor;
         uniform float uLampIntensity;
         uniform vec3 uLamp2Pos;
         uniform vec3 uLamp2Color;
         uniform float uLamp2Intensity;
         uniform float uWaterLevel;
         varying vec3 vTriWorldPos;
         varying vec3 vTriWorldNrm;`,
      )
      .replace(
        'void main() {',
        `void main() {
  float triLocalWet = 0.0;
  vec3 triWGlobal = vec3(0.0, 1.0, 0.0);`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         vec3 triN = normalize(vTriWorldNrm + vec3(0.0001));
         // Sharp triplanar blend weights keep vertical walls & hollow arch tunnels crisp
         vec3 triW = pow(abs(triN), vec3(4.0));
         triW /= max(0.0001, triW.x + triW.y + triW.z);
         triWGlobal = triW;
         // Exact match to beachMat repeat scale (1 tile per 5.4 world units)
         const float triScale = 0.185185;

         ${hasTriMap
           ? `vec3 tx = texture2D(uTriMap, vTriWorldPos.zy * triScale).rgb;
              vec3 ty = texture2D(uTriMap, vec2(vTriWorldPos.x, -vTriWorldPos.z) * triScale).rgb;
              vec3 tz = texture2D(uTriMap, vTriWorldPos.xy * triScale).rgb;
              vec3 triTex = tx * triW.x + ty * triW.y + tz * triW.z;
              // Gentle micro-grain contrast so vertical walls match horizontal beach sand smoothly
              float grainLum = dot(triTex, vec3(0.299, 0.587, 0.114));
              float microSlope = clamp((grainLum - 0.52) * 0.10 * (1.0 - abs(triN.y) * 0.55), -0.03, 0.03);
              diffuseColor.rgb *= triTex * (1.0 + microSlope);`
           : ''}

         // Subtle world-space 3D flecks & micro-pebbles (softened so walls read as the same beach sand)
         vec3 pebP = vTriWorldPos * 6.5;
         vec3 pebCell = floor(pebP);
         vec3 pebFrac = fract(pebP) - 0.5;
         float pebH = fract(sin(dot(pebCell, vec3(127.1, 311.7, 74.7))) * 43758.5453);
         float pebH2 = fract(sin(dot(pebCell, vec3(269.5, 183.3, 246.1))) * 43758.5453);
         vec3 pebCenter = (vec3(pebH, pebH2, fract(pebH * 7.3 + pebH2 * 3.1)) - 0.5) * 0.52;
         float pebDist = length(pebFrac - pebCenter);
         float pebSize = mix(0.08, 0.16, pebH2);
         float pebMask = step(0.70, pebH) * (1.0 - smoothstep(pebSize * 0.45, pebSize, pebDist));
         vec3 pebCol = pebH2 > 0.72
           ? diffuseColor.rgb * vec3(1.10, 1.08, 1.04)
           : (pebH2 > 0.38 ? diffuseColor.rgb * vec3(0.80, 0.75, 0.69) : diffuseColor.rgb * vec3(0.64, 0.59, 0.54));
         diffuseColor.rgb = mix(diffuseColor.rgb, pebCol, pebMask * 0.22);

         // Cavity AO for hollow arch vaults, undersides & steep sculpted cliff walls + subtle sun-bleached crest highlight
         float underhangAO = mix(1.0, 0.82, smoothstep(0.08, -0.88, triN.y));
         float steepAO = mix(1.0, 0.94, 1.0 - smoothstep(0.15, 0.78, abs(triN.y)));
         diffuseColor.rgb *= underhangAO * steepAO;
         vec3 sView = normalize(cameraPosition - vTriWorldPos);
         // Subtle dry-sand crest / worn-rim highlight at grazing angles on elevated walls
         float triEdgeWear = pow(1.0 - clamp(abs(dot(triN, sView)), 0.0, 1.0), 2.8)
           * smoothstep(0.28, 1.1, vTriWorldPos.y - uWaterLevel);
         diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.09, 1.06, 0.99), triEdgeWear * 0.22);

         // Exact same beach+castle unified moisture, rain, cloud shadows, sparkle, beams & lightning as beachMat!
         if (uHasWorldSand > 0.5) {
           vec2 wetUv = clamp((vTriWorldPos.xz - uBoxMin) / max(uBoxSize, vec2(0.001)), 0.0, 1.0);
           float mapWet = ${hasWetSampler ? 'texture2D(uWetMap, wetUv).r' : '0.0'};
           // Stay 1:1 with beachMat wetness along the beach floor & castle base; only dry slightly high on towers
           float hFade = smoothstep(1.2, 3.6, max(0.0, vTriWorldPos.y));
           float rainWet = uRainAmt * 0.64;
           // Natural sinuous tidal wet-sand swash band hugging the curved shoreline even at calm tide!
           float swashCurve =
             sin(vTriWorldPos.x * 0.42 + 0.6) * 0.08 +
             cos(vTriWorldPos.x * 0.85 - vTriWorldPos.z * 0.25) * 0.045;
           float elevAboveWater = vTriWorldPos.y - uWaterLevel;
           float tidalBand = (1.0 - smoothstep(-0.04, 0.34 + swashCurve, elevAboveWater))
             * smoothstep(0.30, 0.85, triN.y);
           triLocalWet = max(max(mapWet * mix(1.0, 0.80, hFade), tidalBand * 0.84), rainWet);

           float wA = sin(vTriWorldPos.x * 0.92 + vTriWorldPos.z * 0.72) * cos(vTriWorldPos.x * 0.48 - vTriWorldPos.z * 1.10);
           float wB = sin(vTriWorldPos.x * 2.15 - vTriWorldPos.z * 1.85 + 1.3) * 0.5 + 0.5;
           float wetNoise = clamp(0.84 + 0.11 * wA + 0.09 * wB, 0.70, 1.04);
           float wEff = clamp(triLocalWet * wetNoise, 0.0, 1.0);
           float whisperWet = smoothstep(0.04, 0.26, wEff);
           float midWet = smoothstep(0.18, 0.56, wEff);
           float deepWet = smoothstep(0.48, 0.92, wEff);
           vec3 baseDry = diffuseColor.rgb;
           // Distinct sunlit warm golden sand -> rich damp taupe-brown wet shoreline band
           vec3 colWhisper = baseDry * vec3(0.82, 0.76, 0.66);
           vec3 colMid = baseDry * vec3(0.56, 0.49, 0.39);
           vec3 colDeep = baseDry * vec3(0.37, 0.31, 0.23);
           vec3 wetGrad = mix(baseDry, colWhisper, whisperWet);
           wetGrad = mix(wetGrad, colMid, midWet);
           wetGrad = mix(wetGrad, colDeep, deepWet);
           diffuseColor.rgb = wetGrad;
           float dampAmt = clamp(whisperWet * 0.28 + midWet * 0.44 + deepWet * 0.28, 0.0, 1.0);

           vec2 cp = (vTriWorldPos.xz + uSunOffset) * 0.13 + vec2(uCloudTime * 0.022, uCloudTime * 0.007);
           float c1 = sin(cp.x * 1.45 + sin(cp.y * 1.15) * 1.1) * 0.5 + 0.5;
           float c2 = cos(cp.x * 0.85 - cp.y * 1.75 + 1.4) * 0.5 + 0.5;
           float cloudMask = smoothstep(0.52, 0.88, c1 * c2 * 1.15) * uCloudOpacity * 0.85;
           diffuseColor.rgb *= (1.0 - cloudMask) * (1.0 - uWeatherDarken * 0.26);

           // Matched quartz/mica sparkle (projected cleanly in 3D so walls & roofs match beachMat!)
           vec2 qPlane = triW.y >= max(triW.x, triW.z)
             ? vTriWorldPos.xz
             : (triW.x >= triW.z ? vTriWorldPos.zy : vTriWorldPos.xy);
           vec2 qCell = floor(qPlane * 28.0);
           float qHash = fract(sin(dot(qCell, vec2(127.1, 311.7))) * 43758.5453);
           float qGlint = smoothstep(0.992, 0.9995, qHash)
             * max(0.0, sin(qHash * 62.83 + sView.x * 18.0 + sView.z * 14.0))
             * (1.0 - smoothstep(0.05, 0.35, triLocalWet))
             * (1.0 - uWeatherDarken * 0.88)
             * (1.0 - cloudMask * 0.9);
           diffuseColor.rgb += vec3(1.0, 0.97, 0.9) * qGlint * 0.075;

           // Matched rotating lighthouse beam reflection + wet specular sheen
           vec3 toSand = vTriWorldPos - uBeamPos;
           float sBeamDist = max(0.01, length(toSand));
           vec3 sBeamL = toSand / sBeamDist;
           float sBeamAlign = pow(max(dot(sBeamL, normalize(uBeamDir)), 0.0001), 6.2);
           float sBeamAtten = smoothstep(42.0, 2.2, sBeamDist);
           float sBeamSpec = pow(max(dot(triN, normalize(sView - sBeamL)), 0.0001), 18.0) * (0.25 + triLocalWet * 0.95);
           diffuseColor.rgb += vec3(1.0, 0.89, 0.58) * sBeamAlign * sBeamAtten * uBeamIntensity * (0.95 + sBeamSpec * 0.72);

           // Matched campfire / lantern / mini-lighthouse local warm glow
           if (uLampIntensity > 0.01) {
             vec3 d1 = vTriWorldPos - uLampPos;
             float dist1 = length(d1);
             float att1 = 1.0 / (1.0 + dist1 * dist1 * 0.24);
             float wetGl1 = pow(max(dot(triN, normalize(sView - normalize(d1 + vec3(0.0, 0.01, 0.0)))), 0.0001), 16.0) * triLocalWet;
             diffuseColor.rgb += uLampColor * att1 * uLampIntensity * (0.62 + wetGl1 * 0.72);
           }
           if (uLamp2Intensity > 0.01) {
             vec3 d2 = vTriWorldPos - uLamp2Pos;
             float dist2 = length(d2);
             float att2 = 1.0 / (1.0 + dist2 * dist2 * 0.24);
             float wetGl2 = pow(max(dot(triN, normalize(sView - normalize(d2 + vec3(0.0, 0.01, 0.0)))), 0.0001), 16.0) * triLocalWet;
             diffuseColor.rgb += uLamp2Color * att2 * uLamp2Intensity * (0.62 + wetGl2 * 0.72);
           }

           // Preserve natural underwater seabed depth darkening on upward-facing wet ocean floors (keep steep pit walls damp sand brown!)
           float seabedDeep = (1.0 - smoothstep(-2.05, uWaterLevel - 0.05, vTriWorldPos.y))
             * smoothstep(0.25, 0.82, triN.y)
             * smoothstep(0.18, 0.72, triLocalWet);
           diffuseColor.rgb *= mix(vec3(1.0), vec3(0.34, 0.56, 0.72), seabedDeep);

           // Matched wet fresnel film sheen & storm lightning bounce
           float wetFres = pow(max(1.0 - max(dot(triN, sView), 0.0), 0.0001), 3.4);
           diffuseColor.rgb += mix(vec3(0.76, 0.86, 0.94), vec3(0.95, 0.92, 0.84), 0.35) * wetFres * dampAmt * 0.065 * (1.0 - uWeatherDarken * 0.45);
           diffuseColor.rgb += vec3(0.84, 0.91, 1.0) * uLightningFlash * (0.22 + triLocalWet * 0.34);
         }`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
         ${hasTriRough
           ? `const float triRScale = 0.185185;
              float rX = texture2D(uTriRoughMap, vTriWorldPos.zy * triRScale).g;
              float rY = texture2D(uTriRoughMap, vec2(vTriWorldPos.x, -vTriWorldPos.z) * triRScale).g;
              float rZ = texture2D(uTriRoughMap, vTriWorldPos.xy * triRScale).g;
              roughnessFactor *= (rX * triWGlobal.x + rY * triWGlobal.y + rZ * triWGlobal.z);`
           : ''}
         roughnessFactor = mix(roughnessFactor, 0.54, smoothstep(0.06, 0.46, triLocalWet) * 0.85);
         roughnessFactor = mix(roughnessFactor, 0.24, smoothstep(0.50, 0.94, triLocalWet) * 0.92);`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
         ${hasTriNormal
           ? `const float triNScale = 0.185185;
              float nStrength = 0.42 * mix(1.0, 0.58, triLocalWet);
              vec2 tnx = (texture2D(uTriNormalMap, vTriWorldPos.zy * triNScale).xy * 2.0 - 1.0) * nStrength;
              vec2 tny = (texture2D(uTriNormalMap, vec2(vTriWorldPos.x, -vTriWorldPos.z) * triNScale).xy * 2.0 - 1.0) * nStrength;
              vec2 tnz = (texture2D(uTriNormalMap, vTriWorldPos.xy * triNScale).xy * 2.0 - 1.0) * nStrength;
              vec3 nDeltaWorld =
                vec3(0.0, tnx.y, tnx.x) * triWGlobal.x +
                vec3(tny.x, 0.0, -tny.y) * triWGlobal.y +
                vec3(tnz.x, tnz.y, 0.0) * triWGlobal.z;
              vec3 nDeltaView = normalize(mat3(viewMatrix) * (normalize(vTriWorldNrm + nDeltaWorld)));
              float nBlend = length(nDeltaWorld);
              normal = normalize(mix(normal, nDeltaView * (gl_FrontFacing ? 1.0 : -1.0), clamp(nBlend * 1.4, 0.0, 0.85)));`
           : ''}`,
      );
  };
  mat.customProgramCacheKey = () =>
    `triplanar-voxel-sand-v8-${hasWetSampler ? 1 : 0}-${hasTriMap ? 1 : 0}-${hasTriNormal ? 1 : 0}-${hasTriRough ? 1 : 0}`;
  return mat;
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
    1.0,
    undefined,
    mats.crackMap,
    false,
    mats.sandWorldUniforms,
  );
  const { mat: wetSandDarkMat } = createWettableSandMaterial(
    mats.sandDark,
    maxLocalY,
    0.0,
    1.0,
    wetUniforms,
    mats.crackMap,
    false,
    mats.sandWorldUniforms,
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
      createBeveledCone(0.58, 0.74, 14),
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
      createBeveledCylinder(0.04, 0.05, 1.38, 8),
      registerRemnantWet(mats.wood, 0.52, 0.82),
    );
    pole.position.set(0.12, 0.16, -0.18);
    pole.rotation.set(-1.38, 0.32, 0.2);
    group.add(pole);
  } else if (kind === 'lantern') {
    const post = new THREE.Mesh(
      createBeveledCylinder(0.06, 0.08, 1.15, 8),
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
  } else if (
    kind === 'wood_wall' ||
    kind === 'wood_cabin' ||
    kind === 'boardwalk' ||
    kind === 'lifeguard_tower' ||
    kind === 'dock_bollard' ||
    kind === 'crates_barrels'
  ) {
    // Splintered timber collapse rubble: snapped planks, angled beam & drifted sand
    const wMat = registerRemnantWet(mats.wood, 0.5, 0.38);
    const dwMat = registerRemnantWet(mats.darkWoodMat, 0.48, 0.4);
    for (let pi = 0; pi < 4; pi++) {
      const plank = new THREE.Mesh(createBeveledSandBlock(0.95 - pi * 0.12, 0.075, 0.22, 0.02, 0.01), pi % 2 === 0 ? wMat : dwMat);
      plank.position.set((pi - 1.5) * 0.22, 0.16 + (pi % 2) * 0.08, (pi % 2 === 0 ? 1 : -1) * 0.18);
      plank.rotation.set((pi % 2 === 0 ? 0.18 : -0.22), pi * 0.72 + 0.3, (pi - 1.5) * 0.14);
      plank.castShadow = true;
      plank.receiveShadow = true;
      group.add(plank);
    }
    const stub = new THREE.Mesh(createBeveledCylinder(0.06, 0.085, 0.52, 8), dwMat);
    stub.position.set(-0.34, 0.22, -0.18);
    stub.rotation.set(0.28, 0.4, -0.52);
    stub.castShadow = true;
    group.add(stub);
  } else if (kind === 'brick_wall' || kind === 'brick_house') {
    // Crumbled terracotta brick masonry fragment + scattered loose bricks
    const bMat = registerRemnantWet(mats.coralRed, 0.54, 0.74);
    const mMat = registerRemnantWet(mats.stoneBlockMat, 0.52, 0.78);
    const shard = new THREE.Mesh(createBeveledSandBlock(0.72, 0.42, 0.56, 0.06, 0.03), bMat);
    shard.position.set(-0.14, 0.2, 0.08);
    shard.rotation.set(0.24, 0.48, -0.28);
    shard.castShadow = true;
    shard.receiveShadow = true;
    group.add(shard);
    for (let bi = 0; bi < 5; bi++) {
      const a = (bi / 5) * Math.PI * 2 + 0.35;
      const br = new THREE.Mesh(createBeveledSandBlock(0.24, 0.11, 0.13, 0.02, 0.01), bi % 2 === 0 ? bMat : mMat);
      br.position.set(Math.cos(a) * 0.46, 0.14, Math.sin(a) * 0.42);
      br.rotation.set(Math.sin(bi * 3) * 0.35, a + 0.6, Math.cos(bi * 2) * 0.28);
      br.castShadow = true;
      group.add(br);
    }
  } else if (
    kind === 'stone_wall' ||
    kind === 'stone_chapel' ||
    kind === 'ruin_column' ||
    kind === 'stone_lantern' ||
    kind === 'mini_lighthouse'
  ) {
    // Toppled weathered stone blocks & cracked drum rubble
    const sMat = registerRemnantWet(mats.stoneBlockMat, 0.5, 0.66);
    const rMat = registerRemnantWet(mats.rock, 0.48, 0.72);
    const drum = new THREE.Mesh(createBeveledCylinder(0.26, 0.3, 0.54, 10), kind === 'mini_lighthouse' ? registerRemnantWet(mats.coralRed, 0.56, 0.72) : sMat);
    drum.position.set(0.08, 0.24, -0.1);
    drum.rotation.set(1.22, 0.42, 0.3);
    drum.castShadow = true;
    drum.receiveShadow = true;
    group.add(drum);
    for (let si = 0; si < 4; si++) {
      const a = (si / 4) * Math.PI * 2 + 0.5;
      const blk = new THREE.Mesh(createSmoothRockGeo(0.22 + (si % 2) * 0.06, 31 + si), si % 2 === 0 ? sMat : rMat);
      blk.position.set(Math.cos(a) * 0.48, 0.15, Math.sin(a) * 0.44);
      blk.scale.set(1.2, 0.65, 1.0);
      blk.castShadow = true;
      group.add(blk);
    }
  } else if (kind === 'beach_cabana' || kind === 'umbrella' || kind === 'beach_chair') {
    // Bent pole + crumpled fabric canopy/sheet flattened over damp sand
    const pMat = registerRemnantWet(mats.wood, 0.52, 0.68);
    const cMat = registerRemnantWet(mats.flagTeal, 0.56, 0.78);
    const pole = new THREE.Mesh(createBeveledCylinder(0.036, 0.048, 1.18, 8), pMat);
    pole.position.set(-0.08, 0.18, -0.12);
    pole.rotation.set(-1.32, 0.38, 0.25);
    pole.castShadow = true;
    group.add(pole);
    const sheet = new THREE.Mesh(createBeveledSandBlock(0.95, 0.09, 0.76, 0.06, 0.04), cMat);
    sheet.position.set(0.14, 0.17, 0.16);
    sheet.rotation.set(0.18, -0.45, 0.14);
    sheet.castShadow = true;
    sheet.receiveShadow = true;
    group.add(sheet);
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

  // Wide flared organic sand apron blends walls smoothly down into the beach & neighboring aprons
  const base = new THREE.Mesh(
    createBeveledSandBlock(w + 0.34, 0.34, d + 0.34, 0.18, 0.11),
    darkSandMat,
  );
  base.position.set(dx * (halfSpan * 0.42), -0.03, dz * (halfSpan * 0.42));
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

// Relative proportion jitter amplitude for organic kinds (rocks, flora, fauna)
const ORGANIC_PROPORTION_JITTER: Partial<Record<BuildableKind, number>> = {
  shell: 0.22, starfish: 0.2, grass: 0.24, bush: 0.2, tree: 0.14, coral: 0.22, reef_rock: 0.2,
  driftwood: 0.2, rockprop: 0.24, boulder_cluster: 0.18, coastal_pine: 0.14, kelp_cluster: 0.22,
  sea_oat: 0.24, hibiscus_bush: 0.18, seagrass_bed: 0.2, sea_anemone: 0.2, fan_coral: 0.2,
  barnacle_rock: 0.2, bird: 0.12, fish_prop: 0.14, sea_turtle: 0.12, hermit_crab: 0.14,
  butterfly: 0.12, jellyfish: 0.16, manta_ray: 0.12, living_clam: 0.14, seahorse: 0.12,
  dolphin: 0.1, pelican: 0.1, octopus: 0.14, tussock_flowers: 0.22,
};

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
  const glowHalos: THREE.Sprite[] = [];
  const flameMeshes: THREE.Object3D[] = [];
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
    kind === 'square_tower' ||
    kind === 'cone_spire' ||
    kind === 'castle_gate' ||
    kind === 'castle_bridge' ||
    kind === 'castle_fort' ||
    kind === 'sand_dome' ||
    kind === 'sand_pyramid' ||
    kind === 'sand_arch' ||
    kind === 'sand_stairs' ||
    kind === 'turret' ||
    kind === 'breakwater' ||
    kind === 'flag' ||
    kind === 'shell' ||
    kind === 'starfish';

  const maxLocalY =
    kind === 'castle_fort'
      ? 2.95
      : kind === 'tower' || kind === 'square_tower'
        ? 2.25 + (stackLevel - 1) * 1.05
        : kind === 'cone_spire'
          ? 2.1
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
      undefined,
      mats.crackMap,
      false,
      mats.sandWorldUniforms,
    );
    wetSandMat = wetSetup.mat;
    wetUniforms = wetSetup.uniforms;
    wetSandDarkMat = createWettableSandMaterial(
      mats.sandDark,
      maxLocalY,
      useShaderMelt ? 1.0 : 0.0,
      meltSeed,
      wetUniforms,
      mats.crackMap,
      false,
      mats.sandWorldUniforms,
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

    // Sculpted central pier (rounds corners beautifully with hand-packed variation!)
    const pier = new THREE.Mesh(
      createSculptedTowerGeo(isCornerOrEnd ? 0.68 : 0.6, isCornerOrEnd ? 0.56 : 0.5, height + 0.18, meltSeed),
      activeSandMat,
    );
    pier.castShadow = true;
    pier.receiveShadow = true;
    group.add(pier);

    // Wide organic sand fillet skirt so wall flows naturally out of beach dunes
    const skirt = new THREE.Mesh(
      createBeveledCylinder(0.68, 0.94, 0.3, 18),
      activeSandDarkMat,
    );
    skirt.position.y = 0.14;
    skirt.receiveShadow = true;
    group.add(skirt);

    // Soft sculpted sand shoulder transition (replaces hard mechanical torus ring!)
    if (isCornerOrEnd) {
      const shoulderBand = new THREE.Mesh(
        createBeveledCylinder(0.58, 0.66, 0.24, 16),
        activeSandMat,
      );
      shoulderBand.position.y = height * 0.42;
      group.add(shoulderBand);
      trackMeltPart(shoulderBand, 0.58);
    }

    if (isCornerOrEnd) {
      const slit = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.22, 4, 6), mats.darkWoodMat);
      slit.scale.set(1, 1, 0.35);
      slit.position.set(0, height * 0.64, 0.56);
      group.add(slit);
      trackMeltPart(slit, 0.68);
      const med = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6, 0, Math.PI), activeShellMat);
      med.position.set(0, height * 0.88, 0.54);
      med.rotation.y = Math.PI;
      group.add(med);
      trackMeltPart(med, 0.84);
    }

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
      createBeveledCylinder(isCornerOrEnd ? 0.6 : 0.54, isCornerOrEnd ? 0.56 : 0.5, 0.11, 16),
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
      const sill = new THREE.Mesh(createBeveledBox(0.24, 0.06, 0.14), activeSandDarkMat);
      sill.position.set(0, height * 0.56, 0.53);
      group.add(sill);
      trackMeltPart(sill, 0.62);
    }
    if (stackLevel >= 3) {
      const roof = new THREE.Mesh(createBeveledCone(0.56, 0.62, 14), mats.coralRed);
      roof.position.y = height + 0.52;
      roof.castShadow = true;
      group.add(roof);
      trackMeltPart(roof, 0.92);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), mats.brass);
      finial.position.y = height + 0.85;
      group.add(finial);
      trackMeltPart(finial, 0.95);
      const rSnow = new THREE.Mesh(createBeveledCone(0.58, 0.28, 14), mats.snowCap);
      rSnow.position.y = height + 0.7;
      group.add(rSnow);
      trackMeltPart(rSnow, 0.92);
      snowMeshes.push(rSnow);
    } else {
      const capSnow = new THREE.Mesh(createBeveledCylinder(0.54, 0.56, 0.08, 12), mats.snowCap);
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
      const post = new THREE.Mesh(createBeveledCylinder(0.08, 0.1, 0.72, 10), activeWoodMat);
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

    const skirt = new THREE.Mesh(createBeveledCylinder(baseR * 0.98, baseR * 1.22, 0.34, 22), activeSandDarkMat);
    skirt.position.y = 0.17;
    skirt.receiveShadow = true;
    group.add(skirt);

    // Four flared coastal sand buttresses anchoring the watchtower base
    for (let bi = 0; bi < 4; bi++) {
      const ba = (bi / 4) * Math.PI * 2 + Math.PI / 4;
      const bt = new THREE.Mesh(
        createBeveledSandBlock(0.28, 0.88, 0.34, 0.06, 0.03),
        activeSandDarkMat,
      );
      bt.position.set(Math.cos(ba) * (baseR * 0.92), 0.12, Math.sin(ba) * (baseR * 0.92));
      bt.rotation.y = -ba + Math.PI / 2;
      bt.castShadow = true;
      bt.receiveShadow = true;
      group.add(bt);
    }

    const shaft = new THREE.Mesh(createSculptedTowerGeo(baseR, topR, height, meltSeed), activeSandMat);
    shaft.position.y = 0.1;
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    group.add(shaft);

    // Corbeled tooth blocks beneath the watchtower upper collar
    for (let ci = 0; ci < 8; ci++) {
      const ca = (ci / 8) * Math.PI * 2;
      const corb = new THREE.Mesh(createBeveledSandBlock(0.14, 0.16, 0.16, 0.03, 0.015), activeSandDarkMat);
      corb.position.set(Math.cos(ca) * (topR + 0.06), height - 0.14, Math.sin(ca) * (topR + 0.06));
      corb.rotation.y = -ca;
      group.add(corb);
      trackMeltPart(corb, 0.8);
    }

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
      createBeveledCone(topR + 0.08, 0.85, 16),
      stackLevel >= 3 ? mats.coralRed : mats.flagTeal,
    );
    roof.position.y = height + 0.56;
    roof.castShadow = true;
    group.add(roof);
    trackMeltPart(roof, 0.92);

    const roofSnow = new THREE.Mesh(createBeveledCone(topR + 0.1, 0.4, 16), mats.snowCap);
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
    const upperCollar = new THREE.Mesh(createBeveledCylinder(topR + 0.14, topR + 0.02, 0.16, 18), activeSandDarkMat);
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
        const sill = new THREE.Mesh(createBeveledBox(0.28, 0.06, 0.12), activeSandDarkMat);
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
      const p = new THREE.Mesh(createBeveledCylinder(0.032, 0.04, 0.9, 6), mats.darkWoodMat);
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
    const plinth = new THREE.Mesh(createBeveledCylinder(0.92, 1.04, 0.24, 16), activeSandDarkMat);
    plinth.position.y = 0.12;
    plinth.receiveShadow = true;
    group.add(plinth);
    const base = new THREE.Mesh(createSculptedTowerGeo(0.86, 0.68, 1.15), activeSandMat);
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);
    for (let ti = 0; ti < 6; ti++) {
      const ta = (ti / 6) * Math.PI * 2;
      const rib = new THREE.Mesh(createBeveledSandBlock(0.14, 0.92, 0.18, 0.03, 0.015), activeSandDarkMat);
      rib.position.set(Math.cos(ta) * 0.78, 0.14, Math.sin(ta) * 0.78);
      rib.rotation.y = -ta + Math.PI / 2;
      group.add(rib);
    }

    const brassRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.09, 10, 20), mats.brass);
    brassRing.rotation.x = Math.PI / 2;
    brassRing.position.y = 1.18;
    group.add(brassRing);
    trackMeltPart(brassRing, 0.85);

    turretHead = new THREE.Group();
    turretHead.position.y = 1.4;
    const conch = new THREE.Mesh(createBeveledCone(0.46, 0.98, 14), activeShellMat);
    conch.rotation.x = Math.PI / 2;
    conch.position.z = -0.08;
    conch.castShadow = true;
    turretHead.add(conch);

    const barrel = new THREE.Mesh(createBeveledCylinder(0.18, 0.24, 0.72, 12), mats.brass);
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
      const cheek = new THREE.Mesh(createBeveledBox(0.1, 0.28, 0.42), mats.darkWoodMat);
      cheek.position.set(sx, -0.06, 0.05);
      turretHead.add(cheek);
    }
    group.add(turretHead);
    trackMeltPart(turretHead, 0.85);
  } else if (kind === 'flag') {
    const mound = new THREE.Mesh(createBeveledCylinder(0.36, 0.68, 0.34, 18), activeSandMat);
    mound.position.y = 0.17;
    mound.castShadow = true;
    mound.receiveShadow = true;
    group.add(mound);

    // Rope-wrapped collar & wooden base stake reinforcement
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.032, 8, 14), registerWetProp(mats.sandDark, 0.62, 0.85));
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.34;
    group.add(collar);

    const pole = new THREE.Mesh(createBeveledCylinder(0.044, 0.068, 2.34, 12), activeWoodMat);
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
    const mound = new THREE.Mesh(createSmoothRockGeo(0.76, 4), activeSandMat);
    mound.scale.set(1.22, 0.24, 1.14);
    mound.position.y = 0.04;
    mound.receiveShadow = true;
    group.add(mound);

    // Lower fluted scalloped valve nestled slightly open in sand
    const lowShell = new THREE.Mesh(createScallopedValveGeo(0.46, 10, 0.42), activeShellMat);
    lowShell.position.set(0, 0.16, 0.06);
    lowShell.rotation.x = Math.PI + 0.16;
    lowShell.castShadow = true;
    lowShell.receiveShadow = true;
    group.add(lowShell);
    trackMeltPart(lowShell, 0.28);

    // Upper scalloped fluted valve lifted to reveal glowing pearl
    const bigShell = new THREE.Mesh(createScallopedValveGeo(0.48, 10, 0.48), activeShellMat);
    bigShell.position.set(0, 0.24, -0.06);
    bigShell.rotation.x = -0.78;
    bigShell.castShadow = true;
    bigShell.receiveShadow = true;
    group.add(bigShell);
    trackMeltPart(bigShell, 0.28);

    const innerPearl = new THREE.Mesh(new THREE.SphereGeometry(0.155, 18, 16), mats.pearl);
    innerPearl.position.set(0, 0.27, 0.06);
    innerPearl.castShadow = true;
    group.add(innerPearl);
    trackMeltPart(innerPearl, 0.28);

    // Logarithmic spiral conch shell nestled beside main clam
    const conch = new THREE.Mesh(createSpiralShellGeo(0.22, 2.2, 7), mats.coralPink);
    conch.position.set(-0.44, 0.14, 0.26);
    conch.rotation.set(0.92, 0.55, 0.42);
    conch.castShadow = true;
    conch.receiveShadow = true;
    group.add(conch);
    trackMeltPart(conch, 0.24);

    // Organic tapered coral shoots framing the shells
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 1.4 - 0.7;
      const cCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(Math.sin(a) * 0.12, 0.22, Math.cos(a) * 0.12),
        new THREE.Vector3(Math.sin(a) * 0.24, 0.44, Math.cos(a) * 0.24),
      ]);
      const branch = new THREE.Mesh(
        createTaperedTubeGeo(cCurve, 10, (t, ang) => THREE.MathUtils.lerp(0.072, 0.022, t) * (1 + Math.sin(ang * 5 + t * 8) * 0.08), 8),
        i === 1 ? mats.coralPink : mats.coralRed,
      );
      branch.position.set(Math.sin(a) * 0.36, 0.12, Math.cos(a) * 0.28);
      branch.castShadow = true;
      group.add(branch);
      trackMeltPart(branch, 0.28);
    }
  } else if (kind === 'starfish') {
    const pad = new THREE.Mesh(createBeveledCylinder(0.7, 0.94, 0.085, 22), activeSandMat);
    pad.position.y = 0.042;
    pad.receiveShadow = true;
    group.add(pad);

    // Small resting coastal pebble next to the starfish
    const peb = new THREE.Mesh(createSmoothRockGeo(0.13, 19 + Math.round(meltSeed * 7)), activeRockMat);
    peb.scale.set(1.2, 0.5, 0.9);
    peb.position.set(0.49, 0.088, -0.36);
    peb.castShadow = true;
    peb.receiveShadow = true;
    group.add(peb);

    const starPalette: Array<[number, number, number]> = [
      [0xa62f18, 0xf26729, 0xffad42],
      [0x8f2238, 0xe44b5a, 0xf8967c],
      [0xa44712, 0xf48b1d, 0xffcb52],
    ];
    const [bHex, tHex, tipHex] = starPalette[Math.abs(Math.floor(meltSeed * 11)) % starPalette.length];
    const starMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.26,
      metalness: 0.04,
    });
    applyFaunaFresnelRim(starMat, 0xffe4b8, 0.22, 2.7);

    const starGroup = new THREE.Group();
    starGroup.position.y = 0.135; // flush-nestled onto the damp sand pad with all 5 arms clear above sand
    const starGeo = createSculptedStarfishGeo(0.68, 0.24, Math.max(1, meltSeed * 13), bHex, tHex, tipHex);
    const starMesh = new THREE.Mesh(starGeo, starMat);
    starMesh.castShadow = true;
    starMesh.receiveShadow = true;
    starGroup.add(starMesh);

    // Delicate pale dorsal papilla studs following arm centerlines
    const studMat = new THREE.MeshStandardMaterial({ color: 0xfae7cf, roughness: 0.34 });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      for (let d = 1; d <= 3; d++) {
        const dist = 0.15 + d * 0.125;
        const stud = new THREE.Mesh(new THREE.SphereGeometry(0.024 - d * 0.004, 7, 6), studMat);
        stud.scale.set(1.1, 0.6, 1.1);
        stud.position.set(Math.cos(a) * dist, 0.215 - d * 0.04, Math.sin(a) * dist);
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

    const post = new THREE.Mesh(createBeveledCylinder(0.072, 0.098, 1.56, 10), activeWoodMat);
    post.position.y = 0.96;
    post.castShadow = true;
    post.receiveShadow = true;
    group.add(post);

    const arm = new THREE.Mesh(createBeveledSandBlock(0.58, 0.085, 0.1, 0.02, 0.015), activeWoodMat);
    arm.position.set(0.2, 1.66, 0);
    arm.castShadow = true;
    group.add(arm);

    // Angled wooden brace strut supporting the hanging arm
    const brace = new THREE.Mesh(createBeveledCylinder(0.032, 0.036, 0.46, 8), activeWoodMat);
    brace.position.set(0.14, 1.48, 0);
    brace.rotation.z = -0.68;
    brace.castShadow = true;
    group.add(brace);

    // Short brass hanging chain link
    const chain = new THREE.Mesh(createBeveledCylinder(0.014, 0.014, 0.12, 6), mats.brass);
    chain.position.set(0.4, 1.58, 0);
    group.add(chain);

    const cap = new THREE.Mesh(createBeveledCone(0.23, 0.16, 8), mats.brass);
    cap.position.set(0.4, 1.52, 0);
    cap.castShadow = true;
    group.add(cap);

    const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 1), mats.lanternEmissive);
    bulb.position.set(0.4, 1.33, 0);
    group.add(bulb);

    // Four vertical brass cage ribs framing the glowing core
    for (let c = 0; c < 4; c++) {
      const ca = (c / 4) * Math.PI * 2 + Math.PI * 0.25;
      const rib = new THREE.Mesh(createBeveledCylinder(0.012, 0.012, 0.34, 6), mats.brass);
      rib.position.set(0.4 + Math.cos(ca) * 0.145, 1.33, Math.sin(ca) * 0.145);
      group.add(rib);
    }
    const bottomPlate = new THREE.Mesh(createBeveledCylinder(0.17, 0.11, 0.06, 8), mats.brass);
    bottomPlate.position.set(0.4, 1.15, 0);
    bottomPlate.castShadow = true;
    group.add(bottomPlate);

    lanternLight = new THREE.PointLight(0xffb454, 0, 8.5, 1.7);
    lanternLight.position.set(0.4, 1.36, 0);
    group.add(lanternLight);
    const lHalo = createGlowHaloSprite(mats.warmGlowMap, 0xffc66c, 1.25, 0);
    lHalo.position.set(0.4, 1.34, 0);
    group.add(lHalo);
    glowHalos.push(lHalo);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.05);
    group.add(wetBaseRing);
  } else if (kind === 'grass') {
    // Organic curved ribbon beach grass clump with beveled dune pebbles & layered varied-height tufts
    const padMat = registerWetProp(mats.sandDark, 0.56, 0.84);
    const padPts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.76, 0),
      new THREE.Vector2(0.68, 0.08),
      new THREE.Vector2(0.52, 0.13),
      new THREE.Vector2(0.01, 0.14),
    ];
    const sandPad = new THREE.Mesh(new THREE.LatheGeometry(padPts, 18), padMat);
    sandPad.receiveShadow = true;
    group.add(sandPad);
    // Tiny dune pebbles nestled around root base for micro-detail
    const pebbleMat = registerWetProp(mats.rock, 0.48, 0.36);
    for (let pi = 0; pi < 3; pi++) {
      const pa = pi * 2.2 + 0.5;
      const peb = new THREE.Mesh(createSmoothRockGeo(0.075 + (pi % 2) * 0.02, 70 + pi * 9), pebbleMat);
      peb.scale.set(1.2, 0.48, 0.92);
      peb.position.set(Math.cos(pa) * 0.44, 0.06, Math.sin(pa) * 0.44);
      peb.castShadow = true;
      group.add(peb);
    }

    grassGroup = new THREE.Group();
    grassGroup.position.y = 0.08;
    const tuftGeo = createCurvedGrassTuftGeo();
    const offsets: Array<[number, number, number, number, number]> = [
      [0, 0, 1.12, 0, 0.04],
      [-0.31, 0.21, 0.86, 0.9, 0.12],
      [0.34, -0.17, 0.9, 2.1, 0.1],
      [-0.18, -0.34, 0.78, 3.4, 0.15],
      [0.25, 0.31, 0.76, 4.6, 0.14],
      [-0.08, 0.14, 0.94, 5.4, 0.08],
    ];
    for (const [ox, oz, s, ry, tilt] of offsets) {
      const tuft = new THREE.Mesh(tuftGeo, activeGrassMat);
      tuft.position.set(ox, 0, oz);
      tuft.rotation.set(tilt * Math.sin(ry), ry, tilt * Math.cos(ry));
      tuft.scale.set(s * (0.94 + (ry % 0.2)), s * (0.92 + ((ry * 1.7) % 0.26)), s);
      tuft.castShadow = true;
      tuft.receiveShadow = true;
      grassGroup.add(tuft);
    }
    group.add(grassGroup);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.08);
    group.add(wetBaseRing);
  } else if (kind === 'driftwood') {
    // Organic tapered weathered driftwood branch with twisted bark ridges, forked stubs, moss tufts & barnacle cones
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.82, 0.07, 0.22),
      new THREE.Vector3(-0.24, 0.24, -0.05),
      new THREE.Vector3(0.32, 0.19, 0.08),
      new THREE.Vector3(0.84, 0.08, -0.18),
    ]);
    const log = new THREE.Mesh(
      createTaperedTubeGeo(
        curve,
        20,
        (t, ang) => {
          const swell = 0.19 - Math.abs(t - 0.32) * 0.16;
          const bark = 1 + Math.sin(ang * 5 + t * 11) * 0.09 + Math.cos(ang * 3 - t * 7) * 0.06;
          return Math.max(0.045, swell * bark);
        },
        10,
      ),
      activeDriftwoodMat,
    );
    log.castShadow = true;
    log.receiveShadow = true;
    group.add(log);

    const twigCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.18, 0.22, -0.02),
      new THREE.Vector3(0.08, 0.48, -0.22),
      new THREE.Vector3(0.38, 0.56, -0.36),
    ]);
    const twig = new THREE.Mesh(
      createTaperedTubeGeo(twigCurve, 12, (t, ang) => THREE.MathUtils.lerp(0.092, 0.018, t) * (1 + Math.sin(ang * 4 + t * 9) * 0.08), 8),
      activeDriftwoodMat,
    );
    twig.castShadow = true;
    twig.receiveShadow = true;
    group.add(twig);

    // Secondary root fork tapering naturally to weathered points
    const rootCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.46, 0.17, 0.02),
      new THREE.Vector3(0.68, 0.38, 0.22),
      new THREE.Vector3(0.88, 0.31, 0.38),
    ]);
    const root = new THREE.Mesh(
      createTaperedTubeGeo(rootCurve, 10, (t) => THREE.MathUtils.lerp(0.068, 0.014, t), 7),
      activeDriftwoodMat,
    );
    root.castShadow = true;
    group.add(root);

    // Irregular low mossy cushions hugging upper bark grain
    const mossMat = registerWetProp(mats.foliage, 0.52, 0.88);
    for (let mIdx = 0; mIdx < 2; mIdx++) {
      const moss = new THREE.Mesh(createSmoothRockGeo(0.125, 81 + mIdx * 7), mossMat);
      moss.scale.set(1.45, 0.34, 0.96);
      moss.position.set(-0.26 + mIdx * 0.46, 0.3, mIdx === 0 ? 0.02 : -0.04);
      moss.rotation.y = mIdx * 1.1;
      group.add(moss);
    }

    // Clustered faceted coastal barnacle cones & tiny scalloped shell
    const barnDarkMat = new THREE.MeshStandardMaterial({ color: 0x3b352d, roughness: 0.9 });
    for (let i = 0; i < 4; i++) {
      const br = 0.048 + (i % 2) * 0.016;
      const barn = new THREE.Mesh(createBeveledCylinder(br * 0.48, br, 0.062, 6), activeShellMat);
      barn.position.set(-0.4 + i * 0.25, 0.13 + (i % 2) * 0.04, 0.2 - i * 0.03);
      barn.rotation.set(0.32 + (i % 2) * 0.18, i * 1.3, 0.15);
      barn.castShadow = true;
      group.add(barn);
      const aperture = new THREE.Mesh(createBeveledCylinder(br * 0.26, br * 0.26, 0.014, 6), barnDarkMat);
      aperture.position.set(barn.position.x, barn.position.y + 0.028, barn.position.z);
      aperture.rotation.copy(barn.rotation);
      group.add(aperture);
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
      const cone = new THREE.Mesh(createBeveledCone(0.42, 0.56, 14), mats.coralRed);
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
      const bar = new THREE.Mesh(createBeveledCylinder(0.025, 0.025, 0.82, 6), mats.brass);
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
      const cross = new THREE.Mesh(createBeveledBox(0.56, 0.045, 0.05), mats.ironMat);
      cross.position.set(0, by, 0.37);
      group.add(cross);
      trackMeltPart(cross, 0.68);
    }
    // Arch keystone, radiating voussoirs, flanking tower arrow-slits & brass sconce braziers
    for (let vi = 0; vi < 5; vi++) {
      const va = (vi / 4) * Math.PI;
      const vStone = new THREE.Mesh(
        createBeveledSandBlock(vi === 2 ? 0.22 : 0.14, vi === 2 ? 0.24 : 0.17, 0.14, 0.025, 0.012),
        vi % 2 === 0 ? activeSandDarkMat : activeSandMat,
      );
      vStone.position.set(Math.cos(va) * 0.34, 0.82 + Math.sin(va) * 0.34, 0.41);
      vStone.rotation.z = va - Math.PI / 2;
      group.add(vStone);
      trackMeltPart(vStone, 0.78);
    }
    for (const sx of [-0.62, 0.62]) {
      const gSlit = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.24, 4, 6), mats.darkWoodMat);
      gSlit.scale.set(1, 1, 0.35);
      gSlit.position.set(sx, h * 0.62, 0.39);
      group.add(gSlit);
      trackMeltPart(gSlit, 0.76);
      const gBelt = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.042, 6, 16), activeSandDarkMat);
      gBelt.rotation.x = Math.PI / 2;
      gBelt.position.set(sx, h * 0.46, 0);
      group.add(gBelt);
      trackMeltPart(gBelt, 0.72);
      const sconce = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), mats.lanternEmissive);
      sconce.position.set(sx, 0.92, 0.44);
      group.add(sconce);
      trackMeltPart(sconce, 0.68);
    }
    const gCrest = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8, 0, Math.PI), activeShellMat);
    gCrest.position.set(0, h - 0.22, 0.44);
    gCrest.rotation.y = Math.PI;
    group.add(gCrest);
    trackMeltPart(gCrest, 0.88);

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

    const keepRoof = new THREE.Mesh(createBeveledCone(0.56, 0.78, 16), mats.flagTeal);
    keepRoof.position.y = 2.98;
    keepRoof.castShadow = true;
    group.add(keepRoof);
    trackMeltPart(keepRoof, 0.94);

    const pole = new THREE.Mesh(createBeveledCylinder(0.03, 0.04, 0.82, 8), mats.wood);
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
        createBeveledCone(0.36, 0.48, 12),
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
    // Front courtyard stone-trimmed entrance steps, corner buttresses, waist belts & shell crest
    const step = new THREE.Mesh(createBeveledSandBlock(0.76, 0.14, 0.34, 0.03, 0.015), activeSandDarkMat);
    step.position.set(0, 0.16, 1.12);
    step.receiveShadow = true;
    group.add(step);
    for (const [cx, cz] of corners) {
      const belt = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.04, 6, 14), activeSandDarkMat);
      belt.rotation.x = Math.PI / 2;
      belt.position.set(cx, 1.18, cz);
      group.add(belt);
      trackMeltPart(belt, 0.78);
      const col = new THREE.Mesh(createBeveledCylinder(0.39, 0.33, 0.12, 14), activeSandDarkMat);
      col.position.set(cx, 1.76, cz);
      group.add(col);
      trackMeltPart(col, 0.84);
    }
    const fCrest = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8, 0, Math.PI), activeShellMat);
    fCrest.position.set(0, 1.14, 0.9);
    fCrest.rotation.y = Math.PI;
    group.add(fCrest);
    trackMeltPart(fCrest, 0.76);
    const keepBelt = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.048, 8, 18), activeSandDarkMat);
    keepBelt.rotation.x = Math.PI / 2;
    keepBelt.position.y = 1.78;
    group.add(keepBelt);
    trackMeltPart(keepBelt, 0.86);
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
      const pz = -spanZ * 0.45 + (i / (plankCount - 1)) * (spanZ * 0.9) + (seededUnit(meltSeed, i * 7 + 1) - 0.5) * 0.018;
      const plankJitterY = (seededUnit(meltSeed, i * 7 + 2) - 0.5) * 0.022;
      const plankLen = spanX + (seededUnit(meltSeed, i * 7 + 3) - 0.5) * 0.095;
      const plankThick = 0.105 + (seededUnit(meltSeed, i * 7 + 4) - 0.5) * 0.024;
      const plank = new THREE.Mesh(
        createBeveledSandBlock(plankLen, plankThick, spanZ / plankCount - 0.036, 0.03, 0.018),
        activeWoodMat,
      );
      plank.position.set((seededUnit(meltSeed, i * 7 + 5) - 0.5) * 0.03, deckY + plankJitterY, pz);
      plank.rotation.y = (seededUnit(meltSeed, i * 7 + 6) - 0.5) * 0.052;
      plank.rotation.z = (seededUnit(meltSeed, i * 7 + 7) - 0.5) * 0.032;
      plank.castShadow = true;
      plank.receiveShadow = true;
      group.add(plank);
    }
    // Deep timber support pilings with tidal green moss & barnacle collars
    for (const px of [-0.68, 0.68]) {
      for (const pz of [-0.68, 0.68]) {
        const pile = new THREE.Mesh(createBeveledCylinder(0.11, 0.135, 2.35, 10), activeWoodMat);
        pile.position.set(px, deckY - 0.94, pz);
        pile.castShadow = true;
        pile.receiveShadow = true;
        group.add(pile);

        const mossCollar = new THREE.Mesh(createBeveledCylinder(0.132, 0.148, 0.42, 10), mossMat);
        mossCollar.position.set(px, deckY - 1.15, pz);
        group.add(mossCollar);
      }
    }
    // Cross-beams & diagonal under-deck bracing
    for (const bx of [-0.56, 0.56]) {
      const beam = new THREE.Mesh(createBeveledBox(0.14, 0.16, spanZ), activeWoodMat);
      beam.position.set(bx, deckY - 0.1, 0);
      group.add(beam);
    }
    const brace = new THREE.Mesh(createBeveledBox(0.08, 0.1, 1.85), activeWoodMat);
    brace.position.set(0, deckY - 0.56, 0);
    brace.rotation.z = 0.42;
    group.add(brace);
    // Rope-wrapped bollard posts on open edges
    if (!hasW && !hasE) {
      for (const px of [-0.72, 0.72]) {
        const bollard = new THREE.Mesh(createBeveledCylinder(0.082, 0.098, 0.56, 9), activeWoodMat);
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
      const legF = new THREE.Mesh(createBeveledCylinder(0.02, 0.022, 0.22, 6), activeWoodMat);
      legF.position.set(sx, 0.08, 0.36);
      legF.rotation.x = -0.2;
      chairGroup.add(legF);
      const legB = new THREE.Mesh(createBeveledCylinder(0.02, 0.022, 0.24, 6), activeWoodMat);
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

    const pole = new THREE.Mesh(createBeveledCylinder(0.045, 0.055, 2.25, 10), activeWoodMat);
    pole.position.set(-0.18, 1.08, -0.08);
    pole.rotation.z = -0.18;
    pole.castShadow = true;
    group.add(pole);

    const canopyGeo = createBeveledCone(1.3, 0.48, 32, 4, true);
    const cPos = canopyGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < cPos.count; i++) {
      const x = cPos.getX(i);
      const y = cPos.getY(i);
      const z = cPos.getZ(i);
      const r = Math.hypot(x, z);
      const rNorm = THREE.MathUtils.clamp(r / 1.3, 0, 1);
      const ang = Math.atan2(z, x);
      // Natural 8-panel scalloped parabolic sag between radial wooden ribs
      const ribSag = Math.abs(Math.sin(ang * 4));
      const droop = Math.pow(rNorm, 1.7) * 0.19;
      const panelDip = ribSag * Math.pow(rNorm, 1.15) * 0.085;
      const hemExpand = 1 + (1 - ribSag) * 0.045 * rNorm;
      cPos.setXYZ(i, x * hemExpand, y - droop - panelDip, z * hemExpand);
    }
    canopyGeo.computeVertexNormals();
    const canopy = new THREE.Mesh(canopyGeo, mats.umbrellaStripeMat);
    canopy.position.set(0.02, 2.02, -0.08);
    canopy.rotation.z = -0.18;
    canopy.castShadow = true;
    canopy.receiveShadow = true;
    group.add(canopy);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 10), mats.gold);
    finial.scale.set(1, 0.85, 1);
    finial.position.set(0.06, 2.27, -0.08);
    group.add(finial);
    // Visible underside wooden support ribs (8 ribs matching scalloped canopy panels) & center collar
    const collar = new THREE.Mesh(createBeveledCylinder(0.075, 0.075, 0.12, 8), activeWoodMat);
    collar.position.set(-0.02, 1.84, -0.08);
    collar.rotation.z = -0.18;
    group.add(collar);
    for (let r = 0; r < 8; r++) {
      const ra = (r / 8) * Math.PI * 2;
      const rib = new THREE.Mesh(createBeveledCylinder(0.011, 0.014, 1.12, 6), activeWoodMat);
      rib.position.set(-0.01 + Math.cos(ra) * 0.5, 1.88, -0.08 + Math.sin(ra) * 0.5);
      rib.rotation.z = -Math.PI * 0.44 * Math.cos(ra) - 0.18;
      rib.rotation.x = Math.PI * 0.44 * Math.sin(ra);
      group.add(rib);
    }
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.15);
    group.add(wetBaseRing);
  } else if (kind === 'boat') {
    // Detailed sculpted wooden coastal rowboat with curved thwarts, brass oarlocks, tapered paddle oars & anchor rope coil
    const hull = new THREE.Mesh(createRowboatHullGeo(2.08, 0.96, 0.36), activeWoodMat);
    hull.castShadow = true;
    hull.receiveShadow = true;
    group.add(hull);
    const gunwale = new THREE.Mesh(createRowboatHullGeo(2.14, 1.02, 0.065), registerWetProp(mats.driftwood, 0.52, 0.4));
    gunwale.position.y = 0.32;
    group.add(gunwale);

    // Interior contoured bench seats (thwarts)
    for (const tz of [-0.46, 0.04, 0.5]) {
      const seat = new THREE.Mesh(
        createBeveledSandBlock(tz === 0.04 ? 0.78 : 0.64, 0.055, 0.22, 0.03, 0.012),
        registerWetProp(mats.driftwood, 0.52, 0.4),
      );
      seat.position.set(0, 0.28, tz);
      seat.castShadow = true;
      group.add(seat);
    }
    // Sculpted teardrop paddle blade shape
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(0, 0);
    bladeShape.quadraticCurveTo(0.075, 0.14, 0.052, 0.3);
    bladeShape.quadraticCurveTo(0, 0.36, -0.052, 0.3);
    bladeShape.quadraticCurveTo(-0.075, 0.14, 0, 0);
    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1 });
    bladeGeo.rotateX(-Math.PI / 2);

    // Pair of wooden oars resting in tiny brass oarlocks
    for (const side of [-1, 1]) {
      const lock = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.009, 6, 10, Math.PI), mats.brass);
      lock.position.set(side * 0.46, 0.39, 0.05);
      lock.rotation.y = Math.PI / 2;
      group.add(lock);
      const oar = new THREE.Mesh(createBeveledCylinder(0.02, 0.025, 1.48, 8), activeWoodMat);
      oar.position.set(side * 0.28, 0.41, 0.02);
      oar.rotation.x = Math.PI / 2 - 0.12;
      oar.rotation.z = side * 0.26;
      oar.castShadow = true;
      group.add(oar);
      const blade = new THREE.Mesh(bladeGeo, activeWoodMat);
      blade.position.set(side * 0.43, 0.49, -0.58);
      blade.rotation.y = side * 0.24;
      blade.rotation.x = -0.12;
      group.add(blade);
    }
    for (let i = 0; i < 2; i++) {
      const bowCoil = new THREE.Mesh(new THREE.TorusGeometry(0.11 - i * 0.03, 0.022, 6, 14), mats.ropeMat);
      bowCoil.rotation.x = Math.PI / 2;
      bowCoil.position.set(0, 0.38 + i * 0.015, 0.72);
      group.add(bowCoil);
    }
  } else if (kind === 'fishing_boat') {
    // Detailed coastal fishing trawler with curved hull, tire fenders, raked wheelhouse, nav lights, radar dome & net bundle
    const hull = new THREE.Mesh(createRowboatHullGeo(2.9, 1.28, 0.5), registerWetProp(mats.flagTeal, 0.54, 0.32));
    hull.castShadow = true;
    hull.receiveShadow = true;
    group.add(hull);

    const trim = new THREE.Mesh(createRowboatHullGeo(2.8, 1.2, 0.14), activeWoodMat);
    trim.position.y = 0.44;
    trim.castShadow = true;
    group.add(trim);

    const deckPlanks = new THREE.Mesh(createBeveledSandBlock(1.08, 0.06, 2.42, 0.06, 0.018), activeWoodMat);
    deckPlanks.position.set(0, 0.38, -0.02);
    deckPlanks.receiveShadow = true;
    group.add(deckPlanks);

    // Rubber tire fenders hung along both flanks
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x22252a, roughness: 0.9 });
    for (const sx of [-0.62, 0.62]) {
      for (const tz of [-0.45, 0.35]) {
        const tire = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.038, 7, 14), tireMat);
        tire.rotation.y = Math.PI / 2;
        tire.position.set(sx, 0.28, tz);
        tire.castShadow = true;
        group.add(tire);
      }
    }

    // Sloped raked coastal wheelhouse cabin
    const cabin = new THREE.Mesh(createBeveledSandBlock(0.78, 0.78, 0.94, 0.09, 0.03), mats.pearl);
    cabin.position.set(0, 0.41, 0.22);
    cabin.castShadow = true;
    cabin.receiveShadow = true;
    group.add(cabin);

    const roof = new THREE.Mesh(createBeveledSandBlock(0.9, 0.11, 1.18, 0.07, 0.025), mats.coralRed);
    roof.position.set(0, 1.19, 0.24);
    roof.castShadow = true;
    group.add(roof);

    // Navigation sidelights (red port / green starboard) + brass horn + roof radar dome
    const portLight = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), new THREE.MeshStandardMaterial({ color: 0xe84040, emissive: 0xd02020, emissiveIntensity: 0.65 }));
    portLight.position.set(-0.41, 1.18, 0.45);
    group.add(portLight);
    const stbdLight = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), new THREE.MeshStandardMaterial({ color: 0x35d06a, emissive: 0x18a048, emissiveIntensity: 0.65 }));
    stbdLight.position.set(0.41, 1.18, 0.45);
    group.add(stbdLight);
    const radarDome = new THREE.Mesh(createBeveledCylinder(0.14, 0.16, 0.09, 14), mats.pearl);
    radarDome.position.set(0, 1.38, 0.36);
    group.add(radarDome);

    // Glossy recessed cabin glass panes on front & sides
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x20485e, roughness: 0.1, metalness: 0.68 });
    const frontWin = new THREE.Mesh(createBeveledSandBlock(0.6, 0.28, 0.06, 0.03, 0.01), glassMat);
    frontWin.position.set(0, 0.84, 0.68);
    group.add(frontWin);
    for (const sx of [-0.39, 0.39]) {
      const sideWin = new THREE.Mesh(createBeveledSandBlock(0.05, 0.26, 0.46, 0.025, 0.01), glassMat);
      sideWin.position.set(sx, 0.84, 0.24);
      group.add(sideWin);
    }

    // Steel mast, cross-tree yardarm, derrick boom & stay line
    const mast = new THREE.Mesh(createBeveledCylinder(0.034, 0.055, 1.94, 10), activeWoodMat);
    mast.position.set(0, 1.76, -0.35);
    mast.castShadow = true;
    group.add(mast);
    const yard = new THREE.Mesh(createBeveledCylinder(0.02, 0.022, 0.92, 8), activeWoodMat);
    yard.rotation.z = Math.PI / 2;
    yard.position.set(0, 2.28, -0.35);
    group.add(yard);
    const boom = new THREE.Mesh(createBeveledCylinder(0.025, 0.036, 1.38, 8), activeWoodMat);
    boom.position.set(0, 1.62, -0.94);
    boom.rotation.x = Math.PI / 2 - 0.34;
    boom.castShadow = true;
    group.add(boom);
    const stay = new THREE.Mesh(createBeveledCylinder(0.008, 0.008, 1.72, 5), mats.sandDark);
    stay.position.set(0, 1.56, 0.44);
    stay.rotation.x = -0.68;
    group.add(stay);

    // Rolled fishing net bundle & coiled hawser on stern deck
    const netBundle = new THREE.Mesh(createSmoothRockGeo(0.24, 52), registerWetProp(mats.sandDark, 0.85, 0.6));
    netBundle.scale.set(1.42, 0.55, 1.15);
    netBundle.position.set(0, 0.51, -0.84);
    netBundle.castShadow = true;
    group.add(netBundle);
    const fishCrate = new THREE.Mesh(createBeveledSandBlock(0.32, 0.18, 0.24, 0.02, 0.01), activeWoodMat);
    fishCrate.position.set(-0.24, 0.43, -0.45);
    fishCrate.rotation.y = 0.25;
    group.add(fishCrate);

    // Painted lifebuoy mounted on cabin flank
    const lifeRing = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.042, 8, 16), mats.coralRed);
    lifeRing.position.set(0.42, 0.86, 0.04);
    lifeRing.rotation.y = Math.PI / 2;
    group.add(lifeRing);
    for (let s = 0; s < 4; s++) {
      const a = (s / 4) * Math.PI * 2;
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.044, 6, 6, 0.45), mats.pearl);
      band.position.copy(lifeRing.position);
      band.rotation.y = Math.PI / 2;
      band.rotation.x = a;
      group.add(band);
    }

    const buoy = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 10), mats.starOrange);
    buoy.position.set(0.54, 0.44, -0.45);
    group.add(buoy);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), mats.lanternEmissive);
    bulb.position.set(0, 2.74, -0.35);
    group.add(bulb);
  } else if (kind === 'coral') {
    // Rich multi-branch organic staghorn & dome coral cluster on faceted seabed stone
    const baseRock = new THREE.Mesh(createSmoothRockGeo(0.62, 12), activeRockMat);
    baseRock.scale.set(1.24, 0.44, 1.15);
    baseRock.position.y = 0.08;
    baseRock.castShadow = true;
    baseRock.receiveShadow = true;
    group.add(baseRock);

    const palette = [mats.coralRed, mats.coralPink, mats.starOrange];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const dist = 0.18 + (i % 2) * 0.22;
      const h = 0.48 + (i % 3) * 0.24;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a) * dist, 0.12, Math.sin(a) * dist),
        new THREE.Vector3(Math.cos(a) * (dist + 0.14), 0.12 + h * 0.55, Math.sin(a) * (dist + 0.12)),
        new THREE.Vector3(Math.cos(a + 0.28) * (dist + 0.26), 0.12 + h, Math.sin(a + 0.22) * (dist + 0.24)),
      ]);
      const branchMat = registerWetProp(palette[i % palette.length], 0.72, 0.34);
      const branch = new THREE.Mesh(
        createTaperedTubeGeo(
          curve,
          12,
          (t, ang) => THREE.MathUtils.lerp(0.088 - (i % 2) * 0.015, 0.026, t) * (1 + Math.sin(ang * 5 + t * 10) * 0.08),
          8,
        ),
        branchMat,
      );
      branch.castShadow = true;
      branch.receiveShadow = true;
      group.add(branch);

      // Tapered secondary fork shoot branching organically from main stalk
      const mid = curve.getPoint(0.58);
      const forkCurve = new THREE.CatmullRomCurve3([
        mid.clone(),
        new THREE.Vector3(mid.x + Math.cos(a - 0.55) * 0.11, mid.y + 0.12, mid.z + Math.sin(a - 0.55) * 0.11),
        new THREE.Vector3(mid.x + Math.cos(a - 0.65) * 0.19, mid.y + 0.22, mid.z + Math.sin(a - 0.65) * 0.19),
      ]);
      const fork = new THREE.Mesh(
        createTaperedTubeGeo(forkCurve, 7, (t) => THREE.MathUtils.lerp(0.052, 0.018, t), 7),
        branchMat,
      );
      fork.castShadow = true;
      group.add(fork);
    }
    const brainCoral = new THREE.Mesh(
      createSmoothRockGeo(0.28, 31),
      registerWetProp(mats.coralPink, 0.76, 0.32),
    );
    brainCoral.scale.set(1.12, 0.66, 1.0);
    brainCoral.position.set(-0.22, 0.28, 0.24);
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
    // Radiating carved voussoir arch stones & glowing pier sconces on both bridge faces
    for (const sz of [-0.56, 0.56]) {
      for (let vi = 0; vi < 7; vi++) {
        const va = (vi / 6) * Math.PI;
        const vStone = new THREE.Mesh(
          createBeveledSandBlock(vi === 3 ? 0.18 : 0.12, vi === 3 ? 0.2 : 0.15, 0.09, 0.02, 0.01),
          vi % 2 === 0 ? activeSandDarkMat : activeSandMat,
        );
        vStone.position.set(Math.cos(va) * 0.48, Math.sin(va) * 0.48, sz);
        vStone.rotation.z = va - Math.PI / 2;
        group.add(vStone);
        trackMeltPart(vStone, 0.65);
      }
    }
    for (const sx of [-0.88, 0.88]) {
      const fTrim = new THREE.Mesh(createBeveledSandBlock(0.48, 0.12, 1.32, 0.04, 0.02), activeSandDarkMat);
      fTrim.position.set(sx, 0.48, 0);
      group.add(fTrim);
      trackMeltPart(fTrim, 0.7);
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
      const sx = Math.cos(a) * 0.42;
      const sz = Math.sin(a) * 0.42;
      const stalkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx, 0.28, sz),
        new THREE.Vector3(sx + Math.cos(a) * 0.09, 0.46, sz + Math.sin(a) * 0.09),
        new THREE.Vector3(sx + Math.cos(a + 0.3) * 0.16, 0.62, sz + Math.sin(a + 0.3) * 0.16),
      ]);
      const tuft = new THREE.Mesh(
        createTaperedTubeGeo(stalkCurve, 8, (t) => THREE.MathUtils.lerp(0.068, 0.02, t), 7),
        i % 2 === 0 ? mats.coralPink : mats.coralRed,
      );
      tuft.castShadow = true;
      group.add(tuft);
    }
    // Tiny pale barnacles clustered on the seaward flank
    for (let b = 0; b < 5; b++) {
      const ba = (b / 5) * Math.PI * 1.1 - 0.55;
      const barn = new THREE.Mesh(createBeveledCylinder(0.032, 0.062, 0.06, 6), mats.pearl);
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
      createBeveledCylinder(0.11, 0.11, 0.62, 12),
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
        const tassel = new THREE.Mesh(createBeveledCylinder(0.015, 0.012, 0.1, 5), fringeMat);
        tassel.rotation.x = Math.PI / 2;
        tassel.position.set(fx, 0.042, fz);
        group.add(tassel);
      }
    }

    // Coastal sunglasses with bridge & glossy reflective lenses
    const glassesMat = new THREE.MeshStandardMaterial({ color: 0x16222c, roughness: 0.12, metalness: 0.75 });
    for (const sx of [-0.085, 0.085]) {
      const lens = new THREE.Mesh(createBeveledCylinder(0.055, 0.05, 0.025, 10), glassesMat);
      lens.position.set(0.28 + sx, 0.068, -0.26);
      lens.rotation.y = -0.35;
      group.add(lens);
    }
    const bridge = new THREE.Mesh(createBeveledBox(0.07, 0.015, 0.016), mats.brass);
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
    // Articulated hovering coastal seagull with vertex-graded Lathe fuselage, hooked bill, notched airfoil wings & Fresnel rim
    const bodyMat = applyFaunaFresnelRim(
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.84, metalness: 0.0 }),
      0xfff6e5,
      0.2,
      2.6,
    );
    const wingMat = applyFaunaFresnelRim(
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0.0 }),
      0xeaf2fb,
      0.18,
      2.8,
    );
    const beakMat = applyFaunaFresnelRim(
      new THREE.MeshStandardMaterial({ color: 0xe88b2e, roughness: 0.34, metalness: 0.05 }),
      0xffe6b0,
      0.22,
      2.4,
    );
    const spotMat = new THREE.MeshStandardMaterial({ color: 0xd93c32, roughness: 0.36 });
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x111820, roughness: 0.08 });

    const bGroup = new THREE.Group();
    bGroup.position.y = 1.65;

    // Streamlined feathered torso via LatheGeometry with warm-belly to sunlit-back gradient
    const torsoPts = [
      new THREE.Vector2(0.006, -0.34),
      new THREE.Vector2(0.052, -0.25),
      new THREE.Vector2(0.118, -0.09),
      new THREE.Vector2(0.145, 0.06),
      new THREE.Vector2(0.125, 0.21),
      new THREE.Vector2(0.082, 0.31),
      new THREE.Vector2(0.064, 0.36),
      new THREE.Vector2(0.004, 0.39),
    ];
    const bodyGeo = new THREE.LatheGeometry(torsoPts, 18);
    bodyGeo.rotateX(Math.PI / 2);
    bodyGeo.scale(0.92, 0.88, 1.0);
    applyVerticalVertexGradient(bodyGeo, 0xd8d2c7, 0xfafbfd, { noiseAmp: 0.025, seed: 2.1 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.castShadow = true;
    bGroup.add(body);

    // Sculpted neck-blended head with slight brow contour
    const headGeo = new THREE.SphereGeometry(0.115, 16, 12);
    headGeo.scale(0.9, 0.92, 1.16);
    applyVerticalVertexGradient(headGeo, 0xddd8ce, 0xfbfcfd, { noiseAmp: 0.02, seed: 4.3 });
    const head = new THREE.Mesh(headGeo, bodyMat);
    head.position.set(0, 0.1, 0.31);
    head.castShadow = true;
    bGroup.add(head);

    for (const ex of [-0.068, 0.068]) {
      addFaunaEyeGlint(bGroup, 0.02, ex, 0.135, 0.4, eyeMat);
    }

    // Hooked seagull bill (CatmullRomCurve3 tapered tube + red gonys spot)
    const beakCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.086, 0.40),
      new THREE.Vector3(0, 0.082, 0.51),
      new THREE.Vector3(0, 0.056, 0.57),
    ]);
    const beak = new THREE.Mesh(
      createTaperedTubeGeo(beakCurve, 8, (t) => THREE.MathUtils.lerp(0.032, 0.007, t), 8),
      beakMat,
    );
    bGroup.add(beak);
    const spot = new THREE.Mesh(new THREE.SphereGeometry(0.013, 6, 5), spotMat);
    spot.position.set(0, 0.066, 0.532);
    bGroup.add(spot);

    // Tucked webbed orange feet beneath tail
    const footShape = new THREE.Shape();
    footShape.moveTo(0, 0);
    footShape.lineTo(-0.042, -0.11);
    footShape.quadraticCurveTo(0, -0.09, 0.042, -0.11);
    footShape.closePath();
    const footGeo = new THREE.ExtrudeGeometry(footShape, { depth: 0.014, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 });
    footGeo.rotateX(Math.PI / 2);
    for (const fx of [-0.055, 0.055]) {
      const foot = new THREE.Mesh(footGeo, beakMat);
      foot.position.set(fx, -0.092, -0.19);
      bGroup.add(foot);
    }

    // Fanned scalloped multi-feather tail
    const tailShape = new THREE.Shape();
    tailShape.moveTo(-0.042, 0);
    tailShape.lineTo(0.042, 0);
    tailShape.lineTo(0.16, -0.25);
    tailShape.quadraticCurveTo(0.09, -0.31, 0.05, -0.28);
    tailShape.quadraticCurveTo(0, -0.34, -0.05, -0.28);
    tailShape.quadraticCurveTo(-0.09, -0.31, -0.16, -0.25);
    tailShape.closePath();
    const tailGeo = new THREE.ExtrudeGeometry(tailShape, { depth: 0.018, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 1 });
    tailGeo.rotateX(-Math.PI / 2);
    applyVerticalVertexGradient(tailGeo, 0xd4cfc5, 0xfafbfd, { noiseAmp: 0.025, seed: 5.5 });
    const tail = new THREE.Mesh(tailGeo, bodyMat);
    tail.position.set(0, 0.02, -0.26);
    tail.castShadow = true;
    bGroup.add(tail);

    // Swept arched airfoil wings with scalloped primary feather tips & vertex shading
    const buildWing = (side: number): THREE.Group => {
      const piv = new THREE.Group();
      piv.position.set(side * 0.09, 0.055, 0.04);
      const innerShape = new THREE.Shape();
      innerShape.moveTo(0, 0.12);
      innerShape.quadraticCurveTo(side * 0.25, 0.16, side * 0.49, 0.05);
      innerShape.lineTo(side * 0.47, -0.13);
      innerShape.quadraticCurveTo(side * 0.22, -0.12, 0, -0.1);
      innerShape.closePath();
      const innerGeo = new THREE.ExtrudeGeometry(innerShape, { depth: 0.028, bevelEnabled: true, bevelSize: 0.009, bevelThickness: 0.009, bevelSegments: 2 });
      innerGeo.rotateX(-Math.PI / 2);
      applyVerticalVertexGradient(innerGeo, 0x7b8c9d, 0xdfe7ee, { noiseAmp: 0.03, seed: side + 3 });
      const inner = new THREE.Mesh(innerGeo, wingMat);
      inner.rotation.z = side * 0.1;
      inner.castShadow = true;
      piv.add(inner);

      const tipShape = new THREE.Shape();
      tipShape.moveTo(side * 0.44, 0.05);
      tipShape.quadraticCurveTo(side * 0.68, -0.01, side * 0.89, -0.15);
      tipShape.lineTo(side * 0.80, -0.18);
      tipShape.lineTo(side * 0.72, -0.16);
      tipShape.lineTo(side * 0.62, -0.185);
      tipShape.quadraticCurveTo(side * 0.52, -0.15, side * 0.42, -0.12);
      tipShape.closePath();
      const tipGeo = new THREE.ExtrudeGeometry(tipShape, { depth: 0.018, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 1 });
      tipGeo.rotateX(-Math.PI / 2);
      applyVerticalVertexGradient(tipGeo, 0x1e2731, 0x4f5d6b, { edgeHex: 0x161d24, edgeStrength: 0.4, noiseAmp: 0.03 });
      const tip = new THREE.Mesh(tipGeo, wingMat);
      tip.position.y = 0.042;
      tip.rotation.z = side * -0.14;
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
    // Classic European sculpted sand dome pavilion with stepped plinth, fluted pilasters, arched entrance & brass cupola
    const plinthLow = new THREE.Mesh(createBeveledCylinder(0.92, 1.04, 0.14, 24), activeSandDarkMat);
    plinthLow.position.y = 0.07;
    plinthLow.receiveShadow = true;
    group.add(plinthLow);
    const plinth = new THREE.Mesh(createBeveledCylinder(0.80, 0.88, 0.20, 24), activeSandMat);
    plinth.position.y = 0.22;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    group.add(plinth);
    const drum = new THREE.Mesh(createBeveledCylinder(0.7, 0.74, 0.78, 22), activeSandMat);
    drum.position.y = 0.68;
    drum.castShadow = true;
    drum.receiveShadow = true;
    group.add(drum);
    trackMeltPart(drum, 0.74);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const pil = new THREE.Mesh(createBeveledCylinder(0.068, 0.082, 0.74, 10), activeSandDarkMat);
      pil.position.set(Math.cos(a) * 0.71, 0.66, Math.sin(a) * 0.71);
      pil.castShadow = true;
      group.add(pil);
      trackMeltPart(pil, 0.74);
      const capB = new THREE.Mesh(createBeveledCylinder(0.095, 0.068, 0.08, 10), activeSandMat);
      capB.position.set(Math.cos(a) * 0.71, 1.03, Math.sin(a) * 0.71);
      group.add(capB);
      trackMeltPart(capB, 0.82);
    }
    // Arched carved doorway with shell medallion & framed bronze side windows
    const doorFrame = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.048, 8, 14, Math.PI), activeSandDarkMat);
    doorFrame.position.set(0, 0.56, 0.70);
    group.add(doorFrame);
    const doorCrest = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8, 0, Math.PI), activeShellMat);
    doorCrest.position.set(0, 0.84, 0.71);
    doorCrest.rotation.y = Math.PI;
    group.add(doorCrest);
    const doorRecess = new THREE.Mesh(createBeveledBox(0.32, 0.44, 0.14), mats.darkWoodMat);
    doorRecess.position.set(0, 0.42, 0.64);
    group.add(doorRecess);
    for (const wx of [-0.54, 0.54]) {
      const win = new THREE.Mesh(createBeveledCylinder(0.075, 0.075, 0.16, 12), mats.brass);
      win.rotation.x = Math.PI / 2;
      win.position.set(wx, 0.72, 0.46);
      group.add(win);
      const glass = new THREE.Mesh(createBeveledCylinder(0.052, 0.052, 0.18, 10), mats.darkWoodMat);
      glass.rotation.x = Math.PI / 2;
      glass.position.set(wx, 0.72, 0.46);
      group.add(glass);
    }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.075, 10, 28), activeSandDarkMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1.08;
    group.add(ring);
    trackMeltPart(ring, 0.85);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.7, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), activeSandMat);
    dome.position.y = 1.06;
    dome.castShadow = true;
    dome.receiveShadow = true;
    group.add(dome);
    trackMeltPart(dome, 0.9);
    // Raised meridian ribs along dome surface for authentic masonry relief
    for (let i = 0; i < 4; i++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.69, 0.028, 6, 20, Math.PI), activeSandDarkMat);
      rib.position.y = 1.06;
      rib.rotation.y = (i / 4) * Math.PI;
      group.add(rib);
      trackMeltPart(rib, 0.91);
    }
    const cupola = new THREE.Mesh(createBeveledCylinder(0.18, 0.22, 0.28, 12), activeSandDarkMat);
    cupola.position.y = 1.82;
    cupola.castShadow = true;
    group.add(cupola);
    trackMeltPart(cupola, 0.95);
    const spire = new THREE.Mesh(createBeveledCone(0.15, 0.36, 12), mats.brass);
    spire.position.y = 2.10;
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
      // Carved corner buttress pilasters stepping cleanly up each pyramid tier
      const cw = w * 0.48;
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const pil = new THREE.Mesh(
            createBeveledSandBlock(0.14, h * 0.92, 0.14, 0.025, 0.012),
            idx % 2 === 0 ? activeSandDarkMat : activeSandMat,
          );
          pil.position.set(sx * cw, y - h / 2, sz * cw);
          pil.castShadow = true;
          group.add(pil);
          trackMeltPart(pil, 0.62 + idx * 0.1);
        }
      }
    });
    const capCollar = new THREE.Mesh(createBeveledSandBlock(0.56, 0.09, 0.56, 0.04, 0.015), activeSandDarkMat);
    capCollar.position.y = 1.48;
    group.add(capCollar);
    trackMeltPart(capCollar, 0.92);
    const cap = new THREE.Mesh(createBeveledCone(0.4, 0.56, 4), mats.brass);
    cap.rotation.y = Math.PI / 4;
    cap.position.y = 1.76;
    cap.castShadow = true;
    group.add(cap);
    trackMeltPart(cap, 0.95);
    // Real stepped grand staircase with carved flanking balustrades
    for (let s = 0; s < 6; s++) {
      const stepH = 0.16;
      const step = new THREE.Mesh(
        createBeveledSandBlock(0.46, stepH, 0.22, 0.03, 0.012),
        s % 2 === 0 ? activeSandDarkMat : activeSandMat,
      );
      step.position.set(0, stepH * (s + 0.5), 0.94 - s * 0.11);
      step.castShadow = true;
      step.receiveShadow = true;
      group.add(step);
      trackMeltPart(step, 0.62 + s * 0.04);
    }
    for (const sx of [-0.27, 0.27]) {
      const rail = new THREE.Mesh(createBeveledSandBlock(0.10, 0.24, 0.92, 0.025, 0.01), activeSandDarkMat);
      rail.position.set(sx, 0.52, 0.68);
      rail.rotation.x = 0.72;
      rail.castShadow = true;
      group.add(rail);
      trackMeltPart(rail, 0.7);
      const finial = new THREE.Mesh(createBeveledCylinder(0.06, 0.09, 0.22, 8), mats.brass);
      finial.position.set(sx, 0.22, 1.02);
      group.add(finial);
    }
    // Arched temple portal at summit
    const portalArch = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.042, 7, 12, Math.PI), activeSandDarkMat);
    portalArch.position.set(0, 1.12, 0.44);
    group.add(portalArch);
    const entry = new THREE.Mesh(createBeveledBox(0.24, 0.34, 0.18), mats.darkWoodMat);
    entry.position.set(0, 0.98, 0.40);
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
    const baseL = new THREE.Mesh(createBeveledCylinder(0.36, 0.44, 0.24, 14), activeSandDarkMat);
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
      const capRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 7, 14), activeSandDarkMat);
      capRing.rotation.x = Math.PI / 2;
      capRing.position.set(sx, 1.24, 0);
      group.add(capRing);
      trackMeltPart(capRing, 0.8);
      const sideMed = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 6, 0, Math.PI), activeShellMat);
      sideMed.position.set(sx, 0.86, 0.27);
      sideMed.rotation.y = Math.PI;
      group.add(sideMed);
      trackMeltPart(sideMed, 0.78);
      const top = new THREE.Mesh(createBeveledCone(0.28, 0.34, 12), activeSandDarkMat);
      top.position.set(sx, 1.72, 0);
      top.castShadow = true;
      group.add(top);
      trackMeltPart(top, 0.9);
      const fin = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), mats.brass);
      fin.position.set(sx, 1.92, 0);
      group.add(fin);
      trackMeltPart(fin, 0.94);
    }
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.22, 12, 22, Math.PI), activeSandMat);
    arch.position.y = 1.24;
    arch.castShadow = true;
    arch.receiveShadow = true;
    group.add(arch);
    trackMeltPart(arch, 0.88);
    // Radiating carved voussoir arch blocks framing both front and back faces
    for (let vi = 0; vi < 7; vi++) {
      const va = (vi / 6) * Math.PI;
      const vStone = new THREE.Mesh(
        createBeveledSandBlock(vi === 3 ? 0.2 : 0.13, vi === 3 ? 0.24 : 0.18, 0.42, 0.025, 0.012),
        vi % 2 === 0 ? activeSandDarkMat : activeSandMat,
      );
      vStone.position.set(Math.cos(va) * 0.62, 1.24 + Math.sin(va) * 0.62, 0);
      vStone.rotation.z = va - Math.PI / 2;
      group.add(vStone);
      trackMeltPart(vStone, 0.89);
    }
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), activeShellMat);
    crown.position.set(0, 1.96, 0.12);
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
    const plinth = new THREE.Mesh(createBeveledSandBlock(0.94, 0.2, 0.94, 0.06, 0.025), capMat);
    plinth.position.y = 0;
    plinth.receiveShadow = true;
    group.add(plinth);
    const pier = new THREE.Mesh(createBeveledSandBlock(0.76, height - 0.14, 0.76, 0.04, 0.02), bMat);
    pier.position.y = 0.16;
    pier.castShadow = true;
    pier.receiveShadow = true;
    group.add(pier);
    // Molded stone cornice + beveled pyramidal pier finial
    const cap = new THREE.Mesh(createBeveledSandBlock(0.88, 0.12, 0.88, 0.05, 0.025), capMat);
    cap.position.y = height;
    cap.castShadow = true;
    group.add(cap);
    const finial = new THREE.Mesh(createBeveledCone(0.42, 0.18, 4), capMat);
    finial.rotation.y = Math.PI / 4;
    finial.position.y = height + 0.19;
    group.add(finial);
    const addWing = (dx: number, dz: number, len = CELL_SIZE * 0.68) => {
      const ang = Math.atan2(dx, dz);
      const piv = new THREE.Group();
      piv.rotation.y = ang;
      const base = new THREE.Mesh(createBeveledSandBlock(0.7, 0.19, len, 0.04, 0.02), capMat);
      base.position.set(0, 0, len * 0.46);
      base.receiveShadow = true;
      piv.add(base);
      const wall = new THREE.Mesh(createBeveledSandBlock(0.54, height * 0.9 - 0.12, len, 0.03, 0.015), bMat);
      wall.position.set(0, 0.16, len * 0.46);
      wall.castShadow = true;
      wall.receiveShadow = true;
      piv.add(wall);
      const cope = new THREE.Mesh(createBeveledSandBlock(0.64, 0.11, len, 0.035, 0.02), capMat);
      cope.position.set(0, height * 0.92, len * 0.46);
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
      const span = new THREE.Mesh(createBeveledSandBlock(1.68, height * 0.88 - 0.12, 0.56, 0.04, 0.018), bMat);
      span.position.y = 0.16;
      span.castShadow = true;
      span.receiveShadow = true;
      group.add(span);
      const sc = new THREE.Mesh(createBeveledSandBlock(1.76, 0.11, 0.66, 0.04, 0.022), capMat);
      sc.position.y = height * 0.9;
      group.add(sc);
      for (const bx of [-0.56, 0.56]) {
        const buttress = new THREE.Mesh(createBeveledSandBlock(0.28, height * 0.54, 0.78, 0.035, 0.018), capMat);
        buttress.position.set(bx, 0, 0);
        buttress.castShadow = true;
        group.add(buttress);
      }
    }
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.3);
    group.add(wetBaseRing);
  } else if (kind === 'brick_house') {
    const bMat = registerWetProp(mats.brickMat, 0.48, 0.44);
    const stoneMat = registerWetProp(mats.stoneBlockMat, 0.46, 0.42);
    const roofMat = registerWetProp(mats.roofTileMat, 0.52, 0.38);
    const dWood = registerWetProp(mats.darkWoodMat, 0.54, 0.4);
    const winGlass = new THREE.MeshStandardMaterial({ color: 0xffe49e, emissive: 0xffa840, emissiveIntensity: 0.45, roughness: 0.22 });
    const shutterMat = new THREE.MeshStandardMaterial({ color: 0x3b6e6d, roughness: 0.62 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9b25f, roughness: 0.28, metalness: 0.85 });

    // Beveled stone foundation plinth + front stoop steps
    const plinth = new THREE.Mesh(createBeveledSandBlock(1.98, 0.26, 1.72, 0.08, 0.03), stoneMat);
    plinth.position.y = 0;
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    group.add(plinth);
    const step = new THREE.Mesh(createBeveledSandBlock(0.68, 0.14, 0.32, 0.04, 0.018), stoneMat);
    step.position.set(0, 0.0, 0.92);
    group.add(step);
    const step2 = new THREE.Mesh(createBeveledSandBlock(0.56, 0.12, 0.22, 0.03, 0.015), stoneMat);
    step2.position.set(0, 0.12, 0.84);
    group.add(step2);

    // Brick walls with corner stone quoins
    const body = new THREE.Mesh(createBeveledSandBlock(1.74, 1.18, 1.46, 0.06, 0.025), bMat);
    body.position.y = 0.24;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    for (const qx of [-0.84, 0.84]) {
      for (const qz of [-0.7, 0.7]) {
        for (let r = 0; r < 5; r++) {
          const quoin = new THREE.Mesh(createBeveledSandBlock(0.14, 0.18, 0.14, 0.02, 0.01), stoneMat);
          quoin.position.set(qx, 0.26 + r * 0.23, qz);
          group.add(quoin);
        }
      }
    }

    // Real extruded pitched gabled roof with overhanging eaves, stone gable walls & ridge tile beam
    const roof = new THREE.Mesh(createGabledRoofGeo(1.78, 2.02, 0.82, 0.1), roofMat);
    roof.rotation.y = Math.PI / 2;
    roof.position.set(0, 1.4, 0);
    roof.castShadow = true;
    group.add(roof);
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-0.71, 0);
    gableShape.lineTo(0, 0.72);
    gableShape.lineTo(0.71, 0);
    gableShape.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.14, bevelEnabled: false });
    const gLeft = new THREE.Mesh(gableGeo, bMat);
    gLeft.rotation.y = Math.PI / 2;
    gLeft.position.set(-0.85, 1.4, 0);
    group.add(gLeft);
    const gRight = gLeft.clone();
    gRight.position.x = 0.71;
    group.add(gRight);
    const ridgeCap = new THREE.Mesh(createBeveledCylinder(0.065, 0.065, 2.08, 10), roofMat);
    ridgeCap.rotation.z = Math.PI / 2;
    ridgeCap.position.set(0, 2.22, 0);
    group.add(ridgeCap);

    // Stepped brick chimney with stone crown & terracotta flue pots
    const chim = new THREE.Mesh(createBeveledSandBlock(0.32, 0.78, 0.32, 0.03, 0.015), bMat);
    chim.position.set(0.5, 1.66, -0.34);
    chim.castShadow = true;
    group.add(chim);
    const chimCrown = new THREE.Mesh(createBeveledSandBlock(0.38, 0.08, 0.38, 0.025, 0.015), stoneMat);
    chimCrown.position.set(0.5, 2.42, -0.34);
    group.add(chimCrown);
    for (const fx of [-0.06, 0.06]) {
      const pot = new THREE.Mesh(createBeveledCylinder(0.042, 0.052, 0.16, 10), roofMat);
      pot.position.set(0.5 + fx, 2.55, -0.34);
      group.add(pot);
    }

    // Recessed arched oak door with small porch canopy & brass doorknob
    const doorFrame = new THREE.Mesh(createBeveledSandBlock(0.52, 0.78, 0.12, 0.04, 0.015), stoneMat);
    doorFrame.position.set(0, 0.24, 0.72);
    group.add(doorFrame);
    const door = new THREE.Mesh(createBeveledSandBlock(0.38, 0.68, 0.08, 0.03, 0.012), dWood);
    door.position.set(0, 0.25, 0.75);
    group.add(door);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), brassMat);
    knob.position.set(0.12, 0.56, 0.8);
    group.add(knob);
    const porchRoof = new THREE.Mesh(createBeveledSandBlock(0.7, 0.07, 0.36, 0.03, 0.015), roofMat);
    porchRoof.position.set(0, 1.06, 0.86);
    porchRoof.rotation.x = 0.28;
    group.add(porchRoof);
    for (const bx of [-0.26, 0.26]) {
      const brk = new THREE.Mesh(createBeveledCylinder(0.025, 0.025, 0.24, 6), dWood);
      brk.position.set(bx, 0.96, 0.83);
      brk.rotation.x = -0.65;
      group.add(brk);
    }

    // Mullioned glowing windows with coastal teal shutters & wooden flower boxes
    for (const wx of [-0.52, 0.52]) {
      const win = new THREE.Mesh(createBeveledBox(0.28, 0.32, 0.06), winGlass);
      win.position.set(wx, 0.86, 0.72);
      group.add(win);
      // Cross muntin bars
      const vBar = new THREE.Mesh(createBeveledBox(0.025, 0.32, 0.075), dWood);
      vBar.position.set(wx, 0.86, 0.726);
      group.add(vBar);
      const hBar = new THREE.Mesh(createBeveledBox(0.28, 0.025, 0.075), dWood);
      hBar.position.set(wx, 0.86, 0.726);
      group.add(hBar);
      for (const side of [-1, 1]) {
        const sh = new THREE.Mesh(createBeveledBox(0.11, 0.34, 0.04), shutterMat);
        sh.position.set(wx + side * 0.2, 0.86, 0.735);
        sh.rotation.y = side * 0.16;
        group.add(sh);
      }
      const box = new THREE.Mesh(createBeveledSandBlock(0.36, 0.1, 0.14, 0.02, 0.01), dWood);
      box.position.set(wx, 0.62, 0.78);
      group.add(box);
      const flowers = new THREE.Mesh(createSmoothRockGeo(0.09, wx > 0 ? 11 : 17), mats.mossMat);
      flowers.scale.set(1.6, 0.58, 0.72);
      flowers.position.set(wx, 0.72, 0.79);
      group.add(flowers);
    }

    const addCourtyardLink = (dx: number, dz: number, len = CELL_SIZE * 0.68) => {
      const piv = new THREE.Group();
      piv.rotation.y = Math.atan2(dx, dz);
      const deck = new THREE.Mesh(createBeveledSandBlock(1.22, 0.24, len, 0.05, 0.02), stoneMat);
      deck.position.set(0, 0, len * 0.45);
      deck.receiveShadow = true;
      piv.add(deck);
      const wall = new THREE.Mesh(createBeveledSandBlock(0.54, 0.88, len, 0.04, 0.015), bMat);
      wall.position.set(0, 0.18, len * 0.45);
      wall.castShadow = true;
      wall.receiveShadow = true;
      piv.add(wall);
      const cope = new THREE.Mesh(createBeveledSandBlock(0.64, 0.11, len, 0.03, 0.02), stoneMat);
      cope.position.set(0, 1.02, len * 0.45);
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
    // Lathed battered medieval stone turret base + beveled merlons
    const pierPts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.64, 0),
      new THREE.Vector2(0.62, 0.22),
      new THREE.Vector2(0.55, height * 0.85),
      new THREE.Vector2(0.6, height * 0.92),
      new THREE.Vector2(0.6, height),
      new THREE.Vector2(0.01, height),
    ];
    const pier = new THREE.Mesh(new THREE.LatheGeometry(pierPts, 10), sMat);
    pier.castShadow = true;
    pier.receiveShadow = true;
    group.add(pier);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const m = new THREE.Mesh(createBeveledSandBlock(0.24, 0.24, 0.24, 0.03, 0.015), sMat);
      m.position.set(Math.cos(a) * 0.38, height, Math.sin(a) * 0.38);
      m.castShadow = true;
      group.add(m);
    }
    const addWing = (dx: number, dz: number, len = CELL_SIZE * 0.68) => {
      const piv = new THREE.Group();
      piv.rotation.y = Math.atan2(dx, dz);
      const base = new THREE.Mesh(createBeveledSandBlock(0.78, 0.22, len, 0.05, 0.02), sMat);
      base.position.set(0, 0, len * 0.46);
      base.receiveShadow = true;
      piv.add(base);
      const w = new THREE.Mesh(createBeveledSandBlock(0.62, height * 0.9 - 0.14, len, 0.04, 0.018), sMat);
      w.position.set(0, 0.18, len * 0.46);
      w.castShadow = true;
      w.receiveShadow = true;
      piv.add(w);
      const cope = new THREE.Mesh(createBeveledSandBlock(0.7, 0.12, len, 0.035, 0.02), sMat);
      cope.position.set(0, height * 0.9, len * 0.46);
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
      const span = new THREE.Mesh(createBeveledSandBlock(1.68, height * 0.88 - 0.12, 0.66, 0.06, 0.022), sMat);
      span.position.y = 0.16;
      span.castShadow = true;
      span.receiveShadow = true;
      group.add(span);
      for (const mx of [-0.52, 0, 0.52]) {
        const m = new THREE.Mesh(createBeveledSandBlock(0.3, 0.25, 0.3, 0.035, 0.015), sMat);
        m.position.set(mx, height * 0.88, 0.16);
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
    // Detailed coastal stone chapel with extruded gabled roof, recessed arched doorway, tracery rose window, bell-arch belfry & cross
    const sMat = registerWetProp(mats.stoneBlockMat, 0.46, 0.38);
    const roofMat = registerWetProp(mats.roofTileMat, 0.48, 0.4);
    const dWood = registerWetProp(mats.darkWoodMat, 0.56, 0.42);
    const base = new THREE.Mesh(createBeveledSandBlock(1.98, 0.24, 2.08, 0.08, 0.03), sMat);
    base.position.y = 0.0;
    base.receiveShadow = true;
    group.add(base);
    // Entry step stone
    const step = new THREE.Mesh(createBeveledSandBlock(0.84, 0.12, 0.36, 0.04, 0.02), sMat);
    step.position.set(0, 0.18, 1.04);
    group.add(step);

    const nave = new THREE.Mesh(createBeveledSandBlock(1.46, 1.24, 1.66, 0.06, 0.025), sMat);
    nave.position.set(0, 0.22, 0.08);
    nave.castShadow = true;
    nave.receiveShadow = true;
    group.add(nave);

    // Real extruded pitched gabled roof with overhanging eaves (replaces 4-sided pyramid cone!)
    const naveRoof = new THREE.Mesh(createGabledRoofGeo(1.76, 1.88, 0.68, 0.09), roofMat);
    naveRoof.position.set(0, 1.44, 0.08);
    naveRoof.castShadow = true;
    group.add(naveRoof);

    // Stone gable triangle front & back filling the roof peak cleanly
    const gShape = new THREE.Shape();
    gShape.moveTo(-0.71, 0);
    gShape.lineTo(0, 0.58);
    gShape.lineTo(0.71, 0);
    gShape.closePath();
    const gGeo = new THREE.ExtrudeGeometry(gShape, { depth: 0.14, bevelEnabled: false });
    const gFront = new THREE.Mesh(gGeo, sMat);
    gFront.position.set(0, 1.44, 0.76);
    group.add(gFront);
    const gBack = gFront.clone();
    gBack.position.set(0, 1.44, -0.74);
    group.add(gBack);

    // Stepped stone corner buttresses
    for (const sx of [-0.75, 0.75]) {
      for (const bz of [-0.26, 0.38]) {
        const bLow = new THREE.Mesh(createBeveledSandBlock(0.22, 0.56, 0.24, 0.03, 0.015), sMat);
        bLow.position.set(sx, 0.22, bz);
        bLow.castShadow = true;
        group.add(bLow);
        const bHigh = new THREE.Mesh(createBeveledSandBlock(0.16, 0.42, 0.18, 0.025, 0.01), sMat);
        bHigh.position.set(sx * 0.96, 0.78, bz);
        group.add(bHigh);
      }
      // Side lancet windows
      for (const wz of [-0.04, 0.48]) {
        const frame = new THREE.Mesh(createBeveledBox(0.06, 0.44, 0.2), sMat);
        frame.position.set(sx * 0.97, 0.92, wz);
        group.add(frame);
        const glass = new THREE.Mesh(createBeveledBox(0.08, 0.36, 0.14), mats.lanternEmissive);
        glass.position.set(sx * 0.97, 0.92, wz);
        group.add(glass);
      }
    }

    // Bell tower steeple with open belfry arch & hanging brass bell
    const steeple = new THREE.Mesh(createBeveledSandBlock(0.68, 1.85, 0.68, 0.05, 0.02), sMat);
    steeple.position.set(0, 0.22, -0.56);
    steeple.castShadow = true;
    group.add(steeple);
    for (const px of [-0.23, 0.23]) {
      for (const pz of [-0.79, -0.33]) {
        const col = new THREE.Mesh(createBeveledCylinder(0.075, 0.08, 0.46, 8), sMat);
        col.position.set(px, 2.28, pz);
        col.castShadow = true;
        group.add(col);
      }
    }
    const bell = new THREE.Mesh(new THREE.LatheGeometry([
      new THREE.Vector2(0, 0.22),
      new THREE.Vector2(0.06, 0.2),
      new THREE.Vector2(0.09, 0.1),
      new THREE.Vector2(0.14, 0.0),
    ], 12), mats.brass);
    bell.position.set(0, 2.15, -0.56);
    group.add(bell);
    const bCap = new THREE.Mesh(createBeveledSandBlock(0.74, 0.1, 0.74, 0.04, 0.02), sMat);
    bCap.position.set(0, 2.5, -0.56);
    group.add(bCap);
    const spire = new THREE.Mesh(createBeveledCone(0.46, 1.05, 8), roofMat);
    spire.position.set(0, 3.12, -0.56);
    spire.castShadow = true;
    group.add(spire);
    const finialV = new THREE.Mesh(createBeveledCylinder(0.022, 0.026, 0.34, 6), mats.brass);
    finialV.position.set(0, 3.74, -0.56);
    group.add(finialV);
    const finialH = new THREE.Mesh(createBeveledCylinder(0.02, 0.02, 0.22, 6), mats.brass);
    finialH.rotation.z = Math.PI / 2;
    finialH.position.set(0, 3.78, -0.56);
    group.add(finialH);

    // Recessed arched oak doorway with stone arch surround & brass ring handle
    const archTrim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.055, 8, 16, Math.PI), sMat);
    archTrim.position.set(0, 0.72, 0.905);
    group.add(archTrim);
    const door = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.34, 4, 12), dWood);
    door.scale.set(1, 1, 0.24);
    door.position.set(0, 0.56, 0.9);
    group.add(door);
    const knocker = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.01, 6, 10), mats.brass);
    knocker.position.set(0.08, 0.56, 0.96);
    group.add(knocker);

    // Sculpted tracery rose window on front gable
    const roseRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 8, 18), sMat);
    roseRing.position.set(0, 1.38, 0.92);
    group.add(roseRing);
    const roseGlass = new THREE.Mesh(new THREE.CircleGeometry(0.2, 16), mats.lanternEmissive);
    roseGlass.position.set(0, 1.38, 0.91);
    group.add(roseGlass);
    for (let i = 0; i < 4; i++) {
      const sp = new THREE.Mesh(createBeveledBox(0.024, 0.38, 0.04), sMat);
      sp.position.set(0, 1.38, 0.925);
      sp.rotation.z = (i / 4) * Math.PI;
      group.add(sp);
    }

    const addStoneLink = (dx: number, dz: number, len = CELL_SIZE * 0.68) => {
      const piv = new THREE.Group();
      piv.rotation.y = Math.atan2(dx, dz);
      const slab = new THREE.Mesh(createBeveledSandBlock(1.24, 0.22, len, 0.06, 0.02), sMat);
      slab.position.set(0, 0.0, len * 0.46);
      slab.receiveShadow = true;
      piv.add(slab);
      const wall = new THREE.Mesh(createBeveledSandBlock(0.6, 0.94, len, 0.05, 0.02), sMat);
      wall.position.set(0, 0.08, len * 0.46);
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
      const log = new THREE.Mesh(createBeveledCylinder(0.105, 0.12, h, 8), wMat);
      log.position.set(px, h / 2, pz);
      log.castShadow = true;
      log.receiveShadow = true;
      group.add(log);
      const tip = new THREE.Mesh(createBeveledCone(0.105, 0.22, 8), wMat);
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
        const log = new THREE.Mesh(createBeveledCylinder(0.102, 0.116, h, 8), wMat);
        log.position.set(0, h / 2, tz);
        log.castShadow = true;
        log.receiveShadow = true;
        piv.add(log);
        const tip = new THREE.Mesh(createBeveledCone(0.102, 0.2, 8), wMat);
        tip.position.set(0, h + 0.1, tz);
        tip.castShadow = true;
        piv.add(tip);
      }
      const rail = new THREE.Mesh(createBeveledBox(0.28, 0.11, len), rMat);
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
      const rail = new THREE.Mesh(createBeveledBox(1.5, 0.11, 0.26), rMat);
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
    const roofMat = registerWetProp(mats.roofTileMat, 0.5, 0.38);
    const deck = new THREE.Mesh(createBeveledSandBlock(2.0, 0.16, 1.98, 0.05, 0.02), dwMat);
    deck.position.y = 0.16;
    deck.receiveShadow = true;
    deck.castShadow = true;
    group.add(deck);
    // Individual veranda deck planks on front porch
    for (let i = 0; i < 6; i++) {
      const plank = new THREE.Mesh(createBeveledBox(0.29, 0.035, 0.62), wMat);
      plank.position.set(-0.78 + i * 0.31, 0.33, 0.62);
      plank.receiveShadow = true;
      group.add(plank);
    }
    for (const px of [-0.82, 0.82]) {
      for (const pz of [-0.8, 0.8]) {
        const pile = new THREE.Mesh(createBeveledCylinder(0.08, 0.1, 0.38, 10), dwMat);
        pile.position.set(px, 0.14, pz);
        group.add(pile);
      }
    }
    const body = new THREE.Mesh(createBeveledSandBlock(1.6, 1.06, 1.24, 0.05, 0.02), wMat);
    body.position.set(0, 0.31, -0.2);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    // Horizontal clapboard timber strips around cabin siding
    for (let r = 0; r < 4; r++) {
      const strip = new THREE.Mesh(createBeveledBox(1.65, 0.045, 1.28), dwMat);
      strip.position.set(0, 0.44 + r * 0.24, -0.2);
      group.add(strip);
    }
    // Real pitched gabled shingle roof extending over front porch
    const cabinRoof = new THREE.Mesh(createGabledRoofGeo(1.94, 2.08, 0.66, 0.085), roofMat);
    cabinRoof.position.set(0, 1.35, -0.02);
    cabinRoof.castShadow = true;
    group.add(cabinRoof);
    const cg = new THREE.Shape();
    cg.moveTo(-0.79, 0);
    cg.lineTo(0, 0.56);
    cg.lineTo(0.79, 0);
    cg.closePath();
    const cgGeo = new THREE.ExtrudeGeometry(cg, { depth: 0.12, bevelEnabled: false });
    const cgFront = new THREE.Mesh(cgGeo, wMat);
    cgFront.position.set(0, 1.35, 0.3);
    group.add(cgFront);
    const cgBack = cgFront.clone();
    cgBack.position.z = -0.82;
    group.add(cgBack);

    // Turned porch posts & coastal porch railing
    for (const px of [-0.82, 0.82]) {
      const post = new THREE.Mesh(createBeveledCylinder(0.052, 0.068, 1.06, 10), dwMat);
      post.position.set(px, 0.84, 0.82);
      post.castShadow = true;
      group.add(post);
      const railTop = new THREE.Mesh(createBeveledBox(0.46, 0.05, 0.06), dwMat);
      railTop.position.set(px * 0.72, 0.64, 0.82);
      group.add(railTop);
      for (const bx of [-0.14, 0, 0.14]) {
        const bal = new THREE.Mesh(createBeveledCylinder(0.018, 0.018, 0.32, 6), wMat);
        bal.position.set(px * 0.72 + bx, 0.48, 0.82);
        group.add(bal);
      }
    }
    const door = new THREE.Mesh(createBeveledSandBlock(0.4, 0.68, 0.08, 0.03, 0.01), dwMat);
    door.position.set(-0.26, 0.32, 0.44);
    group.add(door);
    const win = new THREE.Mesh(createBeveledBox(0.38, 0.34, 0.07), mats.lanternEmissive);
    win.position.set(0.36, 0.82, 0.43);
    group.add(win);
    const wFrameH = new THREE.Mesh(createBeveledBox(0.44, 0.03, 0.09), dwMat);
    wFrameH.position.set(0.36, 0.82, 0.44);
    group.add(wFrameH);
    const wFrameV = new THREE.Mesh(createBeveledBox(0.03, 0.38, 0.09), dwMat);
    wFrameV.position.set(0.36, 0.82, 0.44);
    group.add(wFrameV);
    const chim = new THREE.Mesh(createBeveledSandBlock(0.26, 0.72, 0.26, 0.03, 0.015), mats.stoneBlockMat);
    chim.position.set(0.5, 1.48, -0.42);
    chim.castShadow = true;
    group.add(chim);
    const addDeckLink = (dx: number, dz: number, len = CELL_SIZE * 0.68) => {
      const piv = new THREE.Group();
      piv.rotation.y = Math.atan2(dx, dz);
      const bridge = new THREE.Mesh(createBeveledSandBlock(1.26, 0.16, len, 0.04, 0.018), dwMat);
      bridge.position.set(0, 0.16, len * 0.46);
      bridge.receiveShadow = true;
      piv.add(bridge);
      const rail = new THREE.Mesh(createBeveledSandBlock(0.42, 0.74, len, 0.03, 0.015), wMat);
      rail.position.set(0, 0.28, len * 0.46);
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
    // Organic plastered coastal adobe dwelling with rounded buttressed corners, timber vigas, arched door & domed hearth oven
    const eMat = registerWetProp(mats.earthMat, 0.56, 0.55);
    const dwMat = registerWetProp(mats.darkWoodMat, 0.5, 0.45);
    const thatchMat = registerWetProp(mats.ropeMat, 0.58, 0.88);
    const plinth = new THREE.Mesh(createBeveledSandBlock(1.94, 0.24, 1.72, 0.24, 0.05), eMat);
    plinth.position.y = 0;
    plinth.receiveShadow = true;
    group.add(plinth);
    const main = new THREE.Mesh(createBeveledSandBlock(1.58, 1.12, 1.4, 0.28, 0.08), eMat);
    main.position.y = 0.2;
    main.castShadow = true;
    main.receiveShadow = true;
    group.add(main);
    const parapet = new THREE.Mesh(createBeveledSandBlock(1.68, 0.22, 1.5, 0.24, 0.06), eMat);
    parapet.position.y = 1.24;
    parapet.castShadow = true;
    group.add(parapet);
    // Curved woven pergola awning over the doorway
    const awning = new THREE.Mesh(createBeveledSandBlock(0.76, 0.06, 0.42, 0.06, 0.015), thatchMat);
    awning.position.set(-0.22, 0.96, 0.88);
    awning.rotation.x = 0.22;
    group.add(awning);
    for (let i = -2; i <= 2; i++) {
      const viga = new THREE.Mesh(createBeveledCylinder(0.045, 0.052, 1.72, 8), dwMat);
      viga.rotation.x = Math.PI / 2;
      viga.position.set(i * 0.28, 1.22, 0);
      group.add(viga);
    }
    // Rounded arch doorway recess
    const door = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.34, 6, 12), dwMat);
    door.scale.set(1, 1, 0.28);
    door.position.set(-0.22, 0.54, 0.72);
    group.add(door);
    const win = new THREE.Mesh(new THREE.CircleGeometry(0.14, 14), mats.lanternEmissive);
    win.position.set(0.38, 0.82, 0.725);
    group.add(win);
    const winRim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.028, 8, 14), dwMat);
    winRim.position.set(0.38, 0.82, 0.725);
    group.add(winRim);
    // Sculpted beehive adobe bread oven with dark arch mouth
    const ovenPts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.34, 0),
      new THREE.Vector2(0.33, 0.16),
      new THREE.Vector2(0.22, 0.38),
      new THREE.Vector2(0.07, 0.52),
      new THREE.Vector2(0.06, 0.6),
      new THREE.Vector2(0.01, 0.6),
    ];
    const oven = new THREE.Mesh(new THREE.LatheGeometry(ovenPts, 14), eMat);
    oven.position.set(0.84, 0.18, 0.18);
    oven.castShadow = true;
    group.add(oven);
    const addAdobeLink = (dx: number, dz: number, len = CELL_SIZE * 0.68) => {
      const piv = new THREE.Group();
      piv.rotation.y = Math.atan2(dx, dz);
      const wing = new THREE.Mesh(createBeveledSandBlock(0.86, 0.96, len, 0.18, 0.05), eMat);
      wing.position.set(0, 0, len * 0.46);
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
    // Classical weathered temple ruins with fluted shafts, molded Attic bases, Ionic volute capitals & mossy fallen drum
    const sMat = registerWetProp(mats.stoneBlockMat, 0.44, 0.34);
    const mMat = registerWetProp(mats.mossMat, 0.56, 0.86);
    const slab = new THREE.Mesh(createBeveledSandBlock(1.86, 0.24, 1.48, 0.08, 0.03), sMat);
    slab.position.y = 0;
    slab.receiveShadow = true;
    slab.castShadow = true;
    group.add(slab);

    const makeFlutedColumn = (h: number, px: number, pz: number, withCap: boolean) => {
      const colGrp = new THREE.Group();
      colGrp.position.set(px, 0.22, pz);
      const basePts = [
        new THREE.Vector2(0.01, 0),
        new THREE.Vector2(0.28, 0),
        new THREE.Vector2(0.28, 0.07),
        new THREE.Vector2(0.22, 0.14),
        new THREE.Vector2(0.2, h - (withCap ? 0.18 : 0)),
        new THREE.Vector2(0.01, h - (withCap ? 0.18 : 0)),
      ];
      const shaft = new THREE.Mesh(new THREE.LatheGeometry(basePts, 14), sMat);
      shaft.castShadow = true;
      colGrp.add(shaft);
      // Carved vertical flutes
      for (let f = 0; f < 8; f++) {
        const a = (f / 8) * Math.PI * 2;
        const rib = new THREE.Mesh(createBeveledCylinder(0.022, 0.025, h - 0.32, 6), sMat);
        rib.position.set(Math.cos(a) * 0.195, h * 0.48, Math.sin(a) * 0.195);
        colGrp.add(rib);
      }
      if (withCap) {
        const neck = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.045, 8, 14), sMat);
        neck.rotation.x = Math.PI / 2;
        neck.position.y = h - 0.16;
        colGrp.add(neck);
        const abacus = new THREE.Mesh(createBeveledSandBlock(0.52, 0.13, 0.52, 0.04, 0.02), sMat);
        abacus.position.y = h - 0.12;
        colGrp.add(abacus);
      }
      group.add(colGrp);
    };

    makeFlutedColumn(1.74, -0.52, 0, true);
    makeFlutedColumn(1.06, 0.46, -0.04, false);
    // Fallen weathered drum resting at an angle
    const fallen = new THREE.Mesh(createBeveledCylinder(0.185, 0.195, 0.88, 12), sMat);
    fallen.rotation.set(0.08, 0.42, Math.PI / 2);
    fallen.position.set(0.24, 0.36, 0.46);
    fallen.castShadow = true;
    group.add(fallen);
    const lintel = new THREE.Mesh(createBeveledSandBlock(0.96, 0.24, 0.44, 0.04, 0.02), sMat);
    lintel.position.set(-0.24, 1.94, 0);
    lintel.rotation.z = -0.14;
    lintel.castShadow = true;
    group.add(lintel);
    const moss = new THREE.Mesh(createSmoothRockGeo(0.26, 83), mMat);
    moss.scale.set(1.3, 0.28, 1.1);
    moss.position.set(-0.5, 2.02, 0.1);
    group.add(moss);
    const addRuinLink = (dx: number, dz: number, len = CELL_SIZE * 0.68) => {
      const piv = new THREE.Group();
      piv.rotation.y = Math.atan2(dx, dz);
      const step = new THREE.Mesh(createBeveledSandBlock(0.98, 0.22, len, 0.06, 0.02), sMat);
      step.position.set(0, 0, len * 0.46);
      step.receiveShadow = true;
      piv.add(step);
      const beam = new THREE.Mesh(createBeveledSandBlock(0.36, 0.22, len, 0.04, 0.015), sMat);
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
    // Organic coastal timber boardwalk with staggered weathered planks, side curb rails & buried anchor stakes
    const wMat = registerWetProp(mats.wood, 0.52, 0.42);
    const dwMat = registerWetProp(mats.darkWoodMat, 0.5, 0.4);
    const ropeMat = registerWetProp(mats.ropeMat, 0.58, 0.9);
    const center = new THREE.Mesh(createBeveledSandBlock(1.42, 0.1, 1.42, 0.04, 0.015), dwMat);
    center.position.y = 0.0;
    group.add(center);
    for (let i = 0; i < 5; i++) {
      const z = -0.54 + i * 0.27 + (seededUnit(meltSeed, i + 41) - 0.5) * 0.016;
      const pThick = 0.085 + (seededUnit(meltSeed, i + 51) - 0.5) * 0.018;
      const p = new THREE.Mesh(createBeveledSandBlock(1.5 + (seededUnit(meltSeed, i + 3) - 0.5) * 0.1, pThick, 0.222, 0.03, 0.012), wMat);
      p.position.set(
        (i % 2 === 0 ? 1 : -1) * 0.022 + (seededUnit(meltSeed, i + 11) - 0.5) * 0.035,
        0.095 + (seededUnit(meltSeed, i + 19) - 0.5) * 0.024,
        z,
      );
      p.rotation.y = (seededUnit(meltSeed, i + 27) - 0.5) * 0.056;
      p.rotation.z = (seededUnit(meltSeed, i + 33) - 0.5) * 0.026;
      p.castShadow = true;
      p.receiveShadow = true;
      group.add(p);
    }
    const addCornerStake = (sx: number, sz: number, h = 0.72) => {
      const stake = new THREE.Mesh(createBeveledCylinder(0.044, 0.058, h, 8), dwMat);
      stake.position.set(sx, 0.21 - h * 0.5, sz);
      stake.rotation.set((seededUnit(meltSeed, sx * 7 + sz * 13) - 0.5) * 0.06, 0, (seededUnit(meltSeed, sz * 9 - sx * 5) - 0.5) * 0.06);
      stake.castShadow = true;
      group.add(stake);
    };
    const addWalkArm = (dx: number, dz: number, len = CELL_SIZE * 0.68) => {
      const piv = new THREE.Group();
      piv.rotation.y = Math.atan2(dx, dz);
      const rail = new THREE.Mesh(createBeveledSandBlock(1.12, 0.09, len, 0.03, 0.012), dwMat);
      rail.position.set(0, 0.01, len * 0.46);
      piv.add(rail);
      // Low weathered wooden curb rails guiding feet along edges
      for (const side of [-0.66, 0.66]) {
        const curb = new THREE.Mesh(createBeveledSandBlock(0.085, 0.065, len * 0.94, 0.02, 0.01), dwMat);
        curb.position.set(side, 0.145, len * 0.48);
        curb.castShadow = true;
        curb.receiveShadow = true;
        piv.add(curb);
        const stake = new THREE.Mesh(createBeveledCylinder(0.04, 0.052, 0.68, 7), dwMat);
        stake.position.set(side * 1.03, -0.14, len * 0.78);
        stake.castShadow = true;
        piv.add(stake);
      }
      const planks = Math.max(4, Math.round(len / 0.28));
      for (let i = 0; i < planks; i++) {
        const tz = (i + 0.5) * (len / planks);
        const plank = new THREE.Mesh(
          createBeveledSandBlock(1.38 + (seededUnit(meltSeed, i * 3 + dx + dz) - 0.5) * 0.06, 0.085, len / planks - 0.032, 0.025, 0.012),
          wMat,
        );
        plank.position.set((seededUnit(meltSeed, i * 5 + 2) - 0.5) * 0.03, 0.095 + (seededUnit(meltSeed, i * 7 + 4) - 0.5) * 0.018, tz);
        plank.rotation.y = (seededUnit(meltSeed, i * 11 + 1) - 0.5) * 0.04;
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
    // Corner anchor stakes plunging into sand dunes on unconnected corners
    if (!hasN && !hasW) addCornerStake(-0.68, -0.64);
    if (!hasN && !hasE) addCornerStake(0.68, -0.64);
    if (!hasS && !hasW) addCornerStake(-0.68, 0.64);
    if (!hasS && !hasE) addCornerStake(0.68, 0.64);
    if (mask === 0) {
      for (const px of [-0.66, 0.66]) {
        const post = new THREE.Mesh(createBeveledCylinder(0.056, 0.072, 0.96, 10), dwMat);
        post.position.set(px, 0.02, 0);
        post.castShadow = true;
        group.add(post);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 6), dwMat);
        cap.position.set(px, 0.5, 0);
        group.add(cap);
        const coil = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.016, 6, 12), ropeMat);
        coil.rotation.x = Math.PI / 2;
        coil.position.set(px, 0.36, 0);
        group.add(coil);
      }
      for (const sz of [-0.66, 0.66]) {
        const curb = new THREE.Mesh(createBeveledSandBlock(1.36, 0.062, 0.08, 0.02, 0.01), dwMat);
        curb.position.set(0, 0.145, sz);
        curb.castShadow = true;
        group.add(curb);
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
      const st = new THREE.Mesh(createBeveledCylinder(r * 0.92, r, h, 8), sMat);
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
    // Sculpted coastal red-and-white striped lighthouse with flared stone plinth, gallery stanchions, faceted Fresnel lens & copper cupola dome
    const rockMat = registerWetProp(mats.stoneBlockMat, 0.44, 0.32);
    const wPaint = registerWetProp(mats.whitePaintMat, 0.58, 0.36);
    const rPaint = registerWetProp(mats.redPaintMat, 0.54, 0.36);
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xdff5ff, roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.55 });
    const base = new THREE.Mesh(createSmoothRockGeo(0.84, 31), rockMat);
    base.scale.set(1.25, 0.46, 1.25);
    base.position.y = 0.26;
    base.receiveShadow = true;
    base.castShadow = true;
    group.add(base);
    // Curved flared masonry collar
    const collar = new THREE.Mesh(new THREE.LatheGeometry([
      new THREE.Vector2(0.72, 0.32),
      new THREE.Vector2(0.68, 0.48),
      new THREE.Vector2(0.62, 0.54),
    ], 22), rockMat);
    collar.castShadow = true;
    group.add(collar);
    // Smooth tapered striped tower bands
    const stripes: Array<[number, number, number, number, THREE.Material]> = [
      [0.62, 0.53, 0.68, 0.82, wPaint],
      [0.53, 0.45, 0.64, 1.48, rPaint],
      [0.45, 0.37, 0.62, 2.1, wPaint],
      [0.37, 0.32, 0.48, 2.64, rPaint],
    ];
    stripes.forEach(([rB, rT, h, y, m]) => {
      const seg = new THREE.Mesh(createBeveledCylinder(rT, rB, h, 24), m);
      seg.position.y = y;
      seg.castShadow = true;
      seg.receiveShadow = true;
      group.add(seg);
    });
    // Tiny arched porthole windows climbing the spiral stair
    for (const [ang, wy] of [[0.5, 1.35], [-0.45, 1.98]] as const) {
      const pFrame = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.016, 6, 12), mats.ironMat);
      pFrame.position.set(Math.sin(ang) * 0.47, wy, Math.cos(ang) * 0.47);
      pFrame.rotation.y = ang;
      group.add(pFrame);
      const pGlass = new THREE.Mesh(new THREE.CircleGeometry(0.062, 12), mats.lanternEmissive);
      pGlass.position.set(Math.sin(ang) * 0.468, wy, Math.cos(ang) * 0.468);
      pGlass.rotation.y = ang;
      group.add(pGlass);
    }
    // Iron gallery deck with 10 individual stanchion posts & handrail ring
    const balcony = new THREE.Mesh(new THREE.LatheGeometry([
      new THREE.Vector2(0.32, 2.82),
      new THREE.Vector2(0.47, 2.91),
      new THREE.Vector2(0.49, 2.98),
      new THREE.Vector2(0.01, 2.98),
    ], 22), mats.ironMat);
    group.add(balcony);
    const rail = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.02, 8, 24), mats.ironMat);
    rail.rotation.x = Math.PI / 2;
    rail.position.y = 3.16;
    group.add(rail);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const post = new THREE.Mesh(createBeveledCylinder(0.014, 0.014, 0.19, 6), mats.ironMat);
      post.position.set(Math.cos(a) * 0.455, 3.07, Math.sin(a) * 0.455);
      group.add(post);
    }
    // Faceted Fresnel lantern core + outer glass drum + mullions
    const bulb = new THREE.Mesh(createBeveledCylinder(0.18, 0.18, 0.34, 14), mats.lanternEmissive);
    bulb.position.y = 3.18;
    group.add(bulb);
    const glass = new THREE.Mesh(createBeveledCylinder(0.28, 0.28, 0.42, 16), glassMat);
    glass.position.y = 3.2;
    group.add(glass);
    // Curved cupola dome + vent ball + lightning finial
    const domePts = [
      new THREE.Vector2(0.38, 3.38),
      new THREE.Vector2(0.36, 3.46),
      new THREE.Vector2(0.28, 3.64),
      new THREE.Vector2(0.14, 3.76),
      new THREE.Vector2(0.055, 3.82),
      new THREE.Vector2(0.012, 3.86),
    ];
    const cap = new THREE.Mesh(new THREE.LatheGeometry(domePts, 20), rPaint);
    cap.castShadow = true;
    group.add(cap);
    const spire = new THREE.Mesh(createBeveledCylinder(0.008, 0.022, 0.26, 8), mats.ironMat);
    spire.position.y = 3.96;
    group.add(spire);
    // Arched timber entry door with tiny pitched hood
    const door = new THREE.Mesh(createBeveledSandBlock(0.28, 0.48, 0.12, 0.05, 0.015), mats.darkWoodMat);
    door.position.set(0, 0.48, 0.6);
    group.add(door);
    const hood = new THREE.Mesh(createBeveledSandBlock(0.38, 0.08, 0.22, 0.03, 0.012), rPaint);
    hood.position.set(0, 0.96, 0.62);
    hood.rotation.x = 0.28;
    group.add(hood);
    lanternLight = new THREE.PointLight(0xffd27a, 2.2, 14, 1.4);
    lanternLight.position.set(0, 3.24, 0);
    group.add(lanternLight);
    const lhHalo = createGlowHaloSprite(mats.warmGlowMap, 0xffe096, 2.05, 0);
    lhHalo.position.set(0, 3.2, 0);
    group.add(lhHalo);
    glowHalos.push(lhHalo);
    beamPivot = new THREE.Group();
    beamPivot.position.set(0, 3.22, 0);
    const miniBeamGeo = createBeveledCylinder(0.18, 2.25, 11.5, 24, 1, true);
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
    // Detailed coastal lifeguard lookout tower with X-braced stilts, slatted deck railings, gabled roof, stair treads & rescue torpedo buoy
    const wPaint = registerWetProp(mats.whitePaintMat, 0.52, 0.34);
    const rPaint = registerWetProp(mats.redPaintMat, 0.48, 0.34);
    const wMat = registerWetProp(mats.wood, 0.52, 0.42);
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x3b6f86, roughness: 0.14, metalness: 0.42 });

    // Angled stilt legs + cross X-bracing
    for (const px of [-0.52, 0.52]) {
      for (const pz of [-0.5, 0.5]) {
        const leg = new THREE.Mesh(createBeveledCylinder(0.056, 0.072, 1.48, 8), wMat);
        leg.position.set(px, 0.72, pz);
        leg.rotation.z = px > 0 ? 0.09 : -0.09;
        leg.castShadow = true;
        group.add(leg);
      }
      // Side X-braces
      for (const rot of [0.68, -0.68]) {
        const brace = new THREE.Mesh(createBeveledBox(0.045, 1.38, 0.045), wMat);
        brace.position.set(px * 0.99, 0.72, 0);
        brace.rotation.x = rot;
        group.add(brace);
      }
    }
    // Slatted plank lookout deck + perimeter balcony railing
    const deck = new THREE.Mesh(createBeveledSandBlock(1.42, 0.12, 1.46, 0.04, 0.015), wMat);
    deck.position.y = 1.38;
    deck.castShadow = true;
    deck.receiveShadow = true;
    group.add(deck);
    for (const sx of [-0.66, 0.66]) {
      const rail = new THREE.Mesh(createBeveledBox(0.05, 0.05, 1.36), wPaint);
      rail.position.set(sx, 1.82, 0);
      group.add(rail);
      for (const pz of [-0.64, 0, 0.64]) {
        const p = new THREE.Mesh(createBeveledBox(0.05, 0.36, 0.05), wPaint);
        p.position.set(sx, 1.64, pz);
        group.add(p);
      }
    }

    // Coastal lookout booth with red siding band, recessed windows & open shade shutters
    const booth = new THREE.Mesh(createBeveledSandBlock(0.96, 0.88, 0.96, 0.04, 0.02), wPaint);
    booth.position.y = 1.48;
    booth.castShadow = true;
    group.add(booth);
    const band = new THREE.Mesh(createBeveledBox(1.01, 0.22, 1.01), rPaint);
    band.position.y = 1.72;
    group.add(band);
    for (let i = 0; i < 4; i++) {
      const piv = new THREE.Group();
      piv.rotation.y = (i * Math.PI) / 2;
      const win = new THREE.Mesh(createBeveledBox(0.54, 0.3, 0.05), glassMat);
      win.position.set(0, 2.04, 0.48);
      piv.add(win);
      // Hinged slanted wooden storm shutter awning above each lookout window
      const awning = new THREE.Mesh(createBeveledBox(0.62, 0.04, 0.32), rPaint);
      awning.position.set(0, 2.22, 0.62);
      awning.rotation.x = 0.42;
      piv.add(awning);
      group.add(piv);
    }

    // Extruded pitched overhanging gabled roof (replaces 4-sided cone!)
    const roof = new THREE.Mesh(createGabledRoofGeo(1.42, 1.38, 0.44, 0.07), rPaint);
    roof.position.set(0, 2.34, 0);
    roof.castShadow = true;
    group.add(roof);

    // Individual wooden stair stringers + 7 slatted stair treads (replaces flat plank ramp!)
    for (const sx of [-0.21, 0.21]) {
      const str = new THREE.Mesh(createBeveledBox(0.05, 0.09, 1.72), wMat);
      str.position.set(sx, 0.72, 1.02);
      str.rotation.x = 0.78;
      str.castShadow = true;
      group.add(str);
      const hr = new THREE.Mesh(createBeveledBox(0.04, 0.04, 1.72), wPaint);
      hr.position.set(sx, 1.08, 1.02);
      hr.rotation.x = 0.78;
      group.add(hr);
    }
    for (let s = 0; s < 7; s++) {
      const t = s / 6;
      const tread = new THREE.Mesh(createBeveledBox(0.46, 0.045, 0.14), wMat);
      tread.position.set(0, THREE.MathUtils.lerp(0.18, 1.32, t), THREE.MathUtils.lerp(1.56, 0.56, t));
      tread.castShadow = true;
      group.add(tread);
    }

    // Hanging red/white lifebuoy ring on side
    const buoy = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.048, 8, 16), rPaint);
    buoy.position.set(0.52, 1.76, 0.36);
    buoy.rotation.y = Math.PI / 2;
    group.add(buoy);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.4);
    group.add(wetBaseRing);
  } else if (kind === 'dock_bollard') {
    const dwMat = registerWetProp(mats.darkWoodMat, 0.48, 0.36);
    const rMat = registerWetProp(mats.ropeMat, 0.56, 0.88);
    const base = new THREE.Mesh(createBeveledCylinder(0.32, 0.38, 0.12, 12), mats.ironMat);
    base.position.y = 0.06;
    base.receiveShadow = true;
    group.add(base);
    for (let bi = 0; bi < 4; bi++) {
      const ba = (bi / 4) * Math.PI * 2 + Math.PI / 4;
      const bolt = new THREE.Mesh(createBeveledCylinder(0.032, 0.032, 0.06, 6), mats.ironMat);
      bolt.position.set(Math.cos(ba) * 0.27, 0.13, Math.sin(ba) * 0.27);
      group.add(bolt);
    }
    const post = new THREE.Mesh(createBeveledCylinder(0.15, 0.19, 0.78, 12), dwMat);
    post.position.y = 0.46;
    post.castShadow = true;
    group.add(post);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), mats.ironMat);
    cap.scale.set(1, 0.58, 1);
    cap.position.y = 0.84;
    group.add(cap);
    // Cast-iron cross mooring horn
    const horn = new THREE.Mesh(createBeveledCylinder(0.046, 0.046, 0.62, 8), mats.ironMat);
    horn.rotation.z = Math.PI / 2;
    horn.position.y = 0.66;
    horn.castShadow = true;
    group.add(horn);
    for (let i = 0; i < 4; i++) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.185 + (i === 0 ? 0.015 : 0), 0.034, 8, 16), rMat);
      coil.rotation.x = Math.PI / 2 + (i % 2 === 0 ? 0.05 : -0.05);
      coil.position.y = 0.22 + i * 0.065;
      group.add(coil);
    }
    const ropeTailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.18, 0.24, 0.04),
      new THREE.Vector3(0.28, 0.12, 0.22),
      new THREE.Vector3(0.36, 0.035, 0.34),
      new THREE.Vector3(0.22, 0.03, 0.46),
    ]);
    const ropeTail = new THREE.Mesh(new THREE.TubeGeometry(ropeTailCurve, 12, 0.032, 7, false), rMat);
    ropeTail.castShadow = true;
    group.add(ropeTail);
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
      const rock = new THREE.Mesh(createSmoothRockGeo(r, i * 3 + 45), rMat);
      rock.position.set(x, r * hs * 0.36, z);
      rock.scale.set(1.16, hs, 1.02);
      rock.rotation.set(i * 0.14, i * 1.15, i * 0.09);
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
    // Wind-swept coastal pine sculpted with crooked curved trunk, bark collar rings, exposed roots, pine cones & multi-tone needle pads
    const trunkMat = registerWetProp(mats.darkWoodMat, 0.52, 0.58);
    const leafMat = registerWetProp(mats.pineLeafMat, 0.58, 0.74);
    const leafLightMat = registerWetProp(mats.foliage, 0.62, 0.68);
    const coneMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.88 }), 0.52, 0.6);
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.08, 0.75, 0.03),
      new THREE.Vector3(0.2, 1.65, -0.02),
      new THREE.Vector3(0.24, 2.55, 0.04),
      new THREE.Vector3(0.18, 3.28, 0.02),
    ]);
    const trunk = new THREE.Mesh(
      createTaperedTubeGeo(trunkCurve, 16, (t) => THREE.MathUtils.lerp(0.22, 0.052, t) + Math.sin(t * 22) * 0.008, 12),
      trunkMat,
    );
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    group.add(trunk);
    // Bark ridge collar rings for tactile micro-detail
    for (let k = 1; k <= 5; k++) {
      const kt = k / 6.2;
      const kp = trunkCurve.getPoint(kt);
      const kr = THREE.MathUtils.lerp(0.21, 0.075, kt);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(kr, 0.016, 6, 12), trunkMat);
      ring.position.copy(kp);
      ring.rotation.x = Math.PI / 2 - 0.08;
      group.add(ring);
    }
    // Surface buttress roots gripping the sand
    for (let r = 0; r < 5; r++) {
      const a = (r / 5) * Math.PI * 2 + 0.4;
      const len = 0.48 + (r % 2) * 0.14;
      const rootCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a) * 0.08, 0.32, Math.sin(a) * 0.08),
        new THREE.Vector3(Math.cos(a) * (len * 0.56), 0.1, Math.sin(a) * (len * 0.56)),
        new THREE.Vector3(Math.cos(a) * len, -0.02, Math.sin(a) * len),
      ]);
      const root = new THREE.Mesh(
        createTaperedTubeGeo(rootCurve, 7, (t) => THREE.MathUtils.lerp(0.082, 0.02, t), 7),
        trunkMat,
      );
      root.castShadow = true;
      group.add(root);
    }
    // Wind-bent branches supporting layered organic needle cushions & hanging pine cones
    const padData: Array<[number, number, number, number, number]> = [
      [-0.58, 1.68, 0.12, 0.58, 0.22],
      [0.74, 1.84, -0.22, 0.64, 0.24],
      [0.12, 1.98, 0.58, 0.54, 0.21],
      [-0.44, 2.34, -0.34, 0.54, 0.2],
      [0.64, 2.48, 0.26, 0.58, 0.22],
      [0.02, 2.66, -0.46, 0.5, 0.19],
      [0.34, 3.06, 0.12, 0.48, 0.19],
      [-0.14, 3.16, -0.06, 0.44, 0.18],
      [0.18, 3.46, 0.02, 0.38, 0.21],
    ];
    const pineCrown = new THREE.Group();
    padData.forEach(([px, py, pz, rx, ry], i) => {
      const origin = trunkCurve.getPoint(THREE.MathUtils.clamp(py / 3.4, 0.3, 0.96));
      const bCurve = new THREE.CatmullRomCurve3([
        origin,
        new THREE.Vector3((origin.x + px) * 0.5, (origin.y + py) * 0.5 - 0.05, (origin.z + pz) * 0.5),
        new THREE.Vector3(px, py - 0.06, pz),
      ]);
      const branch = new THREE.Mesh(
        createTaperedTubeGeo(bCurve, 7, (t) => THREE.MathUtils.lerp(0.056, 0.018, t), 7),
        trunkMat,
      );
      branch.castShadow = true;
      pineCrown.add(branch);
      const pad = new THREE.Mesh(createSmoothRockGeo(rx, 41 + i * 7), leafMat);
      pad.scale.set(1.26, ry / rx, 1.12);
      pad.position.set(px, py + 0.04, pz);
      pad.rotation.y = i * 1.1;
      pad.castShadow = true;
      pad.receiveShadow = true;
      pineCrown.add(pad);
      // Sunlit upper sub-lobe with slight roughness/color contrast
      const sub = new THREE.Mesh(createSmoothRockGeo(rx * 0.64, 83 + i * 5), i % 2 === 0 ? leafLightMat : leafMat);
      sub.scale.set(1.18, (ry / rx) * 1.15, 1.05);
      sub.position.set(px + Math.cos(i * 2.3) * rx * 0.42, py + 0.12, pz + Math.sin(i * 2.3) * rx * 0.42);
      sub.castShadow = true;
      pineCrown.add(sub);
      // Hanging sculpted pine cone beneath lower branches
      if (i % 2 === 0 && i < 6) {
        const pineCone = new THREE.Mesh(
          new THREE.LatheGeometry([
            new THREE.Vector2(0.001, 0),
            new THREE.Vector2(0.036, 0.02),
            new THREE.Vector2(0.046, 0.065),
            new THREE.Vector2(0.028, 0.115),
            new THREE.Vector2(0.001, 0.13),
          ], 8),
          coneMat,
        );
        pineCone.position.set(px * 0.78, py - 0.13, pz * 0.78);
        pineCone.rotation.z = Math.PI + (i - 2) * 0.08;
        pineCrown.add(pineCone);
      }
    });
    grassGroup = pineCrown;
    group.add(pineCrown);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.42);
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
    // Organic beach stone ring campfire with ash bed, charred split driftwood, glowing embers & curved flame tongues
    const sMat = registerWetProp(mats.stoneBlockMat, 0.46, 0.36);
    const wMat = registerWetProp(mats.darkWoodMat, 0.5, 0.52);
    const ashMat = new THREE.MeshStandardMaterial({ color: 0x3b3530, roughness: 0.96 });
    const emberMat = new THREE.MeshStandardMaterial({ color: 0xff6b24, emissive: 0xff4c12, emissiveIntensity: 1.4, roughness: 0.6 });
    const ashBed = new THREE.Mesh(createBeveledCylinder(0.42, 0.48, 0.06, 14), ashMat);
    ashBed.position.y = 0.03;
    group.add(ashBed);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const stone = new THREE.Mesh(createSmoothRockGeo(0.145 + (i % 2) * 0.025, i + 12), sMat);
      stone.position.set(Math.cos(a) * 0.48, 0.09, Math.sin(a) * 0.48);
      stone.scale.set(1.18, 0.66, 0.96);
      stone.rotation.y = a;
      stone.castShadow = true;
      group.add(stone);
    }
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.2;
      const logCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a) * 0.38, 0.08, Math.sin(a) * 0.38),
        new THREE.Vector3(Math.cos(a) * 0.14, 0.24, Math.sin(a) * 0.14),
        new THREE.Vector3(Math.cos(a + 0.3) * 0.03, 0.36, Math.sin(a + 0.3) * 0.03),
      ]);
      const log = new THREE.Mesh(
        createTaperedTubeGeo(logCurve, 6, (t) => THREE.MathUtils.lerp(0.068, 0.044, t), 7),
        wMat,
      );
      log.castShadow = true;
      group.add(log);
    }
    for (let e = 0; e < 6; e++) {
      const a = (e / 6) * Math.PI * 2;
      const coal = new THREE.Mesh(createSmoothRockGeo(0.065, 30 + e), emberMat);
      coal.position.set(Math.cos(a) * 0.14, 0.11, Math.sin(a) * 0.14);
      group.add(coal);
    }
    // Layered volumetric turbulent flames (outer tongues + incandescent inner core + angled side lick)
    const flamePts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.22, 0.09),
      new THREE.Vector2(0.26, 0.24),
      new THREE.Vector2(0.17, 0.46),
      new THREE.Vector2(0.06, 0.68),
      new THREE.Vector2(0.005, 0.80),
    ];
    const flameOuter = new THREE.Mesh(new THREE.LatheGeometry(flamePts, 14), mats.volumetricFireOuterMat);
    flameOuter.position.y = 0.09;
    flameOuter.renderOrder = 6;
    group.add(flameOuter);
    flameMeshes.push(flameOuter);
    const flameCore = new THREE.Mesh(
      new THREE.LatheGeometry(flamePts.map((p) => new THREE.Vector2(p.x * 0.62, p.y * 0.66)), 12),
      mats.volumetricFireCoreMat,
    );
    flameCore.position.y = 0.11;
    flameCore.renderOrder = 7;
    group.add(flameCore);
    flameMeshes.push(flameCore);
    const flameLick = new THREE.Mesh(
      new THREE.LatheGeometry(flamePts.map((p) => new THREE.Vector2(p.x * 0.48, p.y * 0.72)), 10),
      mats.volumetricFireOuterMat,
    );
    flameLick.position.set(0.08, 0.10, -0.05);
    flameLick.rotation.z = -0.26;
    flameLick.renderOrder = 6;
    group.add(flameLick);
    flameMeshes.push(flameLick);
    lanternLight = new THREE.PointLight(0xff8a2c, 2.2, 9.5, 1.6);
    lanternLight.position.set(0, 0.64, 0);
    group.add(lanternLight);
    const cfHalo = createGlowHaloSprite(mats.warmGlowMap, 0xff9b40, 1.7, 0.35);
    cfHalo.position.set(0, 0.56, 0);
    group.add(cfHalo);
    glowHalos.push(cfHalo);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.15);
    group.add(wetBaseRing);
  } else if (kind === 'beach_chair') {
    // Sculpted folding teak-and-canvas sling beach deck chair with curved sagging fabric & headrest pillow
    const wMat = registerWetProp(mats.wood, 0.52, 0.42);
    const clothMat = registerWetProp(mats.umbrellaStripeMat, 0.58, 0.82);
    for (const sx of [-0.34, 0.34]) {
      const fLeg = new THREE.Mesh(createBeveledCylinder(0.026, 0.028, 0.46, 8), wMat);
      fLeg.position.set(sx, 0.22, 0.34);
      fLeg.rotation.x = 0.16;
      fLeg.castShadow = true;
      group.add(fLeg);
      const bLeg = new THREE.Mesh(createBeveledCylinder(0.026, 0.028, 0.92, 8), wMat);
      bLeg.position.set(sx, 0.42, -0.26);
      bLeg.rotation.x = -0.44;
      bLeg.castShadow = true;
      group.add(bLeg);
      // Curved bent armrest profile
      const armCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx, 0.43, -0.34),
        new THREE.Vector3(sx, 0.45, 0.04),
        new THREE.Vector3(sx, 0.43, 0.42),
      ]);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(armCurve, 10, 0.028, 8, false), wMat));
    }
    // Cross dowel bars front & top
    for (const [cy, cz] of [[0.28, 0.40], [0.80, -0.42]] as Array<[number, number]>) {
      const bar = new THREE.Mesh(createBeveledCylinder(0.024, 0.024, 0.72, 8), wMat);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, cy, cz);
      group.add(bar);
    }
    // Gently sagging continuous canvas sling extruded cleanly from front dowel to upper backrest
    const slingShape = new THREE.Shape();
    slingShape.moveTo(0.42, 0.29);
    slingShape.quadraticCurveTo(0.08, 0.18, -0.14, 0.34);
    slingShape.quadraticCurveTo(-0.32, 0.56, -0.42, 0.80);
    slingShape.lineTo(-0.45, 0.78);
    slingShape.quadraticCurveTo(-0.35, 0.54, -0.16, 0.31);
    slingShape.quadraticCurveTo(0.08, 0.14, 0.44, 0.26);
    slingShape.closePath();
    const slingGeo = new THREE.ExtrudeGeometry(slingShape, { depth: 0.62, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1 });
    slingGeo.rotateY(-Math.PI / 2);
    slingGeo.translate(0.31, 0, 0);
    const sling = new THREE.Mesh(slingGeo, clothMat);
    sling.castShadow = true;
    sling.receiveShadow = true;
    group.add(sling);
    // Soft bolster headrest pillow
    const pillow = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.36, 5, 10), mats.whitePaintMat);
    pillow.rotation.z = Math.PI / 2;
    pillow.position.set(0, 0.70, -0.32);
    pillow.castShadow = true;
    group.add(pillow);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.06);
    group.add(wetBaseRing);
  } else if (kind === 'surfboard') {
    // Authentic shaped tapered fiberglass surfboard with center stringer, curved rocker & 3 thruster skeg fins
    const sMat = registerWetProp(mats.surfTealMat, 0.24, 0.12);
    const mound = new THREE.Mesh(createSmoothRockGeo(0.36, 61), activeSandMat);
    mound.scale.set(1.25, 0.38, 1.0);
    mound.position.y = 0.06;
    group.add(mound);
    const sbShape = new THREE.Shape();
    sbShape.moveTo(0, 1.05);
    sbShape.quadraticCurveTo(0.28, 0.64, 0.29, 0.12);
    sbShape.quadraticCurveTo(0.28, -0.58, 0.14, -0.92);
    sbShape.lineTo(-0.14, -0.92);
    sbShape.quadraticCurveTo(-0.28, -0.58, -0.29, 0.12);
    sbShape.quadraticCurveTo(-0.28, 0.64, 0, 1.05);
    const sbGeo = new THREE.ExtrudeGeometry(sbShape, {
      depth: 0.046,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.018,
      bevelSegments: 3,
    });
    sbGeo.translate(0, 0, -0.023);
    const boardGroup = new THREE.Group();
    boardGroup.position.set(0, 0.88, 0);
    boardGroup.rotation.z = -0.18;
    const board = new THREE.Mesh(sbGeo, sMat);
    board.castShadow = true;
    boardGroup.add(board);
    const stripe = new THREE.Mesh(createBeveledBox(0.058, 1.88, 0.096), mats.whitePaintMat);
    stripe.position.y = 0.04;
    boardGroup.add(stripe);
    // 3 curved thruster fins on underside
    const finShape = new THREE.Shape();
    finShape.moveTo(0, 0);
    finShape.quadraticCurveTo(0.14, 0.02, 0.18, -0.14);
    finShape.quadraticCurveTo(0.04, -0.12, 0, -0.18);
    finShape.closePath();
    const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.014, bevelEnabled: false });
    finGeo.rotateY(Math.PI / 2);
    const finC = new THREE.Mesh(finGeo, mats.whitePaintMat);
    finC.position.set(-0.007, -0.62, -0.04);
    boardGroup.add(finC);
    for (const sx of [-0.14, 0.14]) {
      const f = finC.clone();
      f.position.set(sx, -0.5, -0.04);
      f.scale.setScalar(0.76);
      boardGroup.add(f);
    }
    group.add(boardGroup);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 0.92);
    group.add(wetBaseRing);
  } else if (kind === 'crates_barrels') {
    // Bulged oak stave barrel (LatheGeometry) with riveted iron hoops + framed diagonal-braced cargo crates
    const wMat = registerWetProp(mats.wood, 0.54, 0.42);
    const dwMat = registerWetProp(mats.darkWoodMat, 0.48, 0.4);
    const makeCrate = (size: number, px: number, py: number, pz: number, ry: number) => {
      const cg = new THREE.Group();
      cg.position.set(px, py, pz);
      cg.rotation.y = ry;
      const core = new THREE.Mesh(createBeveledBox(size * 0.88, size * 0.88, size * 0.88), wMat);
      core.castShadow = true;
      core.receiveShadow = true;
      cg.add(core);
      const hs = size * 0.46;
      const thick = size * 0.095;
      // Corner framing rails
      for (const sx of [-hs, hs]) {
        for (const sz of [-hs, hs]) {
          const post = new THREE.Mesh(createBeveledBox(thick, size * 0.96, thick), dwMat);
          post.position.set(sx, 0, sz);
          cg.add(post);
        }
      }
      // Top & bottom edge trims + diagonal cross brace on each face
      for (let i = 0; i < 4; i++) {
        const f = new THREE.Group();
        f.rotation.y = (i * Math.PI) / 2;
        for (const sy of [-hs * 0.94, hs * 0.94]) {
          const r = new THREE.Mesh(createBeveledBox(size * 0.98, thick, thick * 0.72), dwMat);
          r.position.set(0, sy, hs);
          f.add(r);
        }
        const diag = new THREE.Mesh(createBeveledBox(size * 1.18, thick * 0.78, thick * 0.5), dwMat);
        diag.position.set(0, 0, hs);
        diag.rotation.z = Math.PI / 4;
        f.add(diag);
        cg.add(f);
      }
      group.add(cg);
    };
    makeCrate(0.66, -0.24, 0.33, 0.12, 0.24);
    makeCrate(0.42, -0.22, 0.87, 0.10, -0.32);

    // Real bulged wooden stave barrel (LatheGeometry) with recessed top lid & iron hoops
    const bProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.22, 0.0),
      new THREE.Vector2(0.275, 0.20),
      new THREE.Vector2(0.295, 0.38),
      new THREE.Vector2(0.275, 0.56),
      new THREE.Vector2(0.225, 0.76),
      new THREE.Vector2(0.205, 0.76),
      new THREE.Vector2(0.195, 0.70),
      new THREE.Vector2(0.0, 0.70),
    ];
    const barrel = new THREE.Mesh(new THREE.LatheGeometry(bProfile, 18), dwMat);
    barrel.position.set(0.38, 0, -0.16);
    barrel.castShadow = true;
    barrel.receiveShadow = true;
    group.add(barrel);
    for (const [hy, hr] of [[0.14, 0.268], [0.38, 0.30], [0.62, 0.268]] as Array<[number, number]>) {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(hr, 0.018, 6, 20), mats.ironMat);
      hoop.rotation.x = Math.PI / 2;
      hoop.position.set(0.38, hy, -0.16);
      group.add(hoop);
    }
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.28);
    group.add(wetBaseRing);
  } else if (kind === 'lifebuoy') {
    // Authentic alternating red/white striped lifebuoy ring (smooth torus arc segments — no blocky white boxes!) with grab rope on chamfered mooring post
    const rPaint = registerWetProp(mats.redPaintMat, 0.42, 0.26);
    const wPaint = registerWetProp(mats.whitePaintMat, 0.44, 0.26);
    const post = new THREE.Mesh(createBeveledCylinder(0.06, 0.078, 1.02, 10), registerWetProp(mats.wood, 0.52, 0.42));
    post.position.y = 0.51;
    post.castShadow = true;
    group.add(post);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.066, 10, 8), registerWetProp(mats.wood, 0.52, 0.42));
    cap.position.y = 1.02;
    group.add(cap);
    const ringGroup = new THREE.Group();
    ringGroup.position.set(0, 0.64, 0.13);
    for (let i = 0; i < 8; i++) {
      const seg = new THREE.Mesh(
        new THREE.TorusGeometry(0.31, 0.092, 12, 8, Math.PI / 4 + 0.02),
        i % 2 === 0 ? rPaint : wPaint,
      );
      seg.rotation.z = (i * Math.PI) / 4;
      seg.castShadow = true;
      ringGroup.add(seg);
    }
    // Draped perimeter grab rope
    const ropePts: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const sag = Math.abs(Math.sin(a * 2)) * 0.04;
      const rr = 0.42 + sag;
      ropePts.push(new THREE.Vector3(Math.cos(a) * rr, Math.sin(a) * rr, 0));
    }
    ringGroup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ropePts, true), 32, 0.015, 6, true), mats.ropeMat));
    group.add(ringGroup);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 0.94);
    group.add(wetBaseRing);
  } else if (kind === 'toy_car') {
    // Sculpted vintage coastal convertible coupe with curved fenders, cabin, seats, chrome trim & spoked wheels
    const bodyMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0xd9483b, roughness: 0.26, metalness: 0.14 }), 0.26, 0.14);
    const creamMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0xf4ead5, roughness: 0.42, metalness: 0.02 }), 0.42, 0.2);
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x9cd6e8, roughness: 0.08, metalness: 0.25, transparent: true, opacity: 0.78 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x242322, roughness: 0.88, metalness: 0.02 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xebe6dc, roughness: 0.16, metalness: 0.82 });
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x9e5f34, roughness: 0.64, metalness: 0.02 });

    // Sculpted side-profile extruded chassis (curved hood, sloped trunk, arched fenders)
    const side = new THREE.Shape();
    side.moveTo(-0.62, 0.14);
    side.lineTo(-0.60, 0.30);
    side.quadraticCurveTo(-0.56, 0.42, -0.34, 0.42);
    side.lineTo(-0.18, 0.44);
    side.quadraticCurveTo(0.06, 0.45, 0.22, 0.46);
    side.quadraticCurveTo(0.42, 0.46, 0.56, 0.38);
    side.quadraticCurveTo(0.64, 0.32, 0.63, 0.14);
    side.lineTo(-0.62, 0.14);
    const chassisGeo = new THREE.ExtrudeGeometry(side, {
      depth: 0.68,
      bevelEnabled: true,
      bevelThickness: 0.065,
      bevelSize: 0.045,
      bevelSegments: 4,
    });
    chassisGeo.rotateY(-Math.PI / 2);
    chassisGeo.translate(0.34, 0, 0);
    const chassis = new THREE.Mesh(chassisGeo, bodyMat);
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    group.add(chassis);

    // Cream classic racing side stripe accent
    const stripeGeo = createBeveledBox(0.83, 0.06, 0.96);
    const stripe = new THREE.Mesh(stripeGeo, creamMat);
    stripe.position.set(0, 0.27, 0);
    group.add(stripe);

    // Flared wheel-arch fenders hugging each tire
    for (const sx of [-0.36, 0.36]) {
      for (const sz of [-0.37, 0.37]) {
        const arch = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.046, 8, 16, Math.PI), bodyMat);
        arch.rotation.y = Math.PI / 2;
        arch.position.set(sx, 0.17, sz);
        arch.castShadow = true;
        group.add(arch);

        const w = createSculptedWheel(0.155, 0.125, tireMat, chromeMat, 5);
        w.position.set(sx + Math.sign(sx) * 0.025, 0.155, sz);
        group.add(w);
      }
    }

    // Open-top cockpit interior with sculpted leather seats & dashboard
    const cockpitWell = new THREE.Mesh(createBeveledBox(0.54, 0.1, 0.56), seatMat);
    cockpitWell.position.set(0, 0.42, -0.1);
    group.add(cockpitWell);
    for (const sx of [-0.14, 0.14]) {
      const seatBack = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.12, 4, 8), seatMat);
      seatBack.scale.set(1.2, 1, 0.55);
      seatBack.position.set(sx, 0.5, -0.26);
      seatBack.rotation.x = -0.22;
      group.add(seatBack);
    }
    const steering = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.012, 6, 14), chromeMat);
    steering.position.set(-0.14, 0.53, 0.08);
    steering.rotation.x = 0.72;
    group.add(steering);

    // Swept chrome-framed windshield
    const wsFrame = new THREE.Mesh(createBeveledBox(0.64, 0.03, 0.03), chromeMat);
    wsFrame.position.set(0, 0.63, 0.08);
    group.add(wsFrame);
    for (const sx of [-0.31, 0.31]) {
      const pillar = new THREE.Mesh(createBeveledCylinder(0.014, 0.016, 0.24, 6), chromeMat);
      pillar.position.set(sx, 0.53, 0.13);
      pillar.rotation.x = -0.45;
      group.add(pillar);
    }
    const wsGlass = new THREE.Mesh(createBeveledBox(0.59, 0.21, 0.025), glassMat);
    wsGlass.position.set(0, 0.53, 0.13);
    wsGlass.rotation.x = -0.45;
    group.add(wsGlass);

    // Rounded chrome bumpers front & rear
    const bumperCurveF = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.38, 0.15, 0.62),
      new THREE.Vector3(-0.2, 0.15, 0.68),
      new THREE.Vector3(0.2, 0.15, 0.68),
      new THREE.Vector3(0.38, 0.15, 0.62),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(bumperCurveF, 12, 0.032, 8, false), chromeMat));
    const bumperRear = new THREE.Mesh(new THREE.TubeGeometry(bumperCurveF, 12, 0.032, 8, false), chromeMat);
    bumperRear.rotation.y = Math.PI;
    group.add(bumperRear);

    // Chrome bezel headlights + red ruby taillights
    const lampMat = new THREE.MeshStandardMaterial({ color: 0xfff5c4, emissive: 0xffd56a, emissiveIntensity: 0.45, roughness: 0.12 });
    const tailMat = new THREE.MeshStandardMaterial({ color: 0xd92b2b, emissive: 0x991818, emissiveIntensity: 0.3, roughness: 0.2 });
    for (const sx of [-0.24, 0.24]) {
      const bezel = new THREE.Mesh(createBeveledCylinder(0.08, 0.075, 0.08, 12), chromeMat);
      bezel.rotation.x = Math.PI / 2;
      bezel.position.set(sx, 0.3, 0.61);
      group.add(bezel);
      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), lampMat);
      lens.scale.set(1, 1, 0.5);
      lens.position.set(sx, 0.3, 0.64);
      group.add(lens);
      const tl = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), tailMat);
      tl.scale.set(1, 1, 0.5);
      tl.position.set(sx, 0.28, -0.64);
      group.add(tl);
    }
    // Slatted front chrome grille
    const grille = new THREE.Mesh(createBeveledCylinder(0.085, 0.085, 0.04, 12), chromeMat);
    grille.scale.set(1.5, 1, 0.72);
    grille.rotation.x = Math.PI / 2;
    grille.position.set(0, 0.24, 0.64);
    group.add(grille);

    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.08);
    group.add(wetBaseRing);
  } else if (kind === 'motorbike') {
    // Classic coastal beach scooter / cruiser with spoked wheels, curved fenders, leather seat, chrome handlebars & round headlamp
    const tealMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0x2c8a8a, roughness: 0.28, metalness: 0.16 }), 0.28, 0.16);
    const creamMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0xf4ead5, roughness: 0.4, metalness: 0.04 }), 0.4, 0.12);
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x222220, roughness: 0.88, metalness: 0.02 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xede8df, roughness: 0.16, metalness: 0.82 });
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x8a4d27, roughness: 0.68, metalness: 0.02 });
    const lampMat = new THREE.MeshStandardMaterial({ color: 0xfff5c8, emissive: 0xffd56a, emissiveIntensity: 0.5, roughness: 0.12 });
    const tailMat = new THREE.MeshStandardMaterial({ color: 0xd92b2b, emissive: 0x991818, emissiveIntensity: 0.35, roughness: 0.2 });

    // Front & rear spoked wheels
    const wheelF = createSculptedWheel(0.22, 0.11, tireMat, chromeMat, 6);
    wheelF.position.set(0, 0.22, 0.54);
    group.add(wheelF);
    const wheelR = createSculptedWheel(0.22, 0.12, tireMat, chromeMat, 6);
    wheelR.position.set(0, 0.22, -0.52);
    group.add(wheelR);

    // Curved front & rear fenders
    for (const [z, rotX] of [[0.54, 0], [-0.52, -0.18]] as const) {
      const fender = new THREE.Mesh(new THREE.TorusGeometry(0.265, 0.048, 8, 16, Math.PI * 0.92), tealMat);
      fender.rotation.y = Math.PI / 2;
      fender.rotation.x = rotX;
      fender.position.set(0, 0.22, z);
      fender.scale.set(1, 1, 1.35);
      fender.castShadow = true;
      group.add(fender);
    }

    // Sculpted side-profile scooter body / fuel tank & step-through deck
    const bodyShape = new THREE.Shape();
    bodyShape.moveTo(-0.56, 0.24);
    bodyShape.quadraticCurveTo(-0.52, 0.52, -0.18, 0.52);
    bodyShape.lineTo(0.08, 0.42);
    bodyShape.quadraticCurveTo(0.22, 0.38, 0.32, 0.58);
    bodyShape.quadraticCurveTo(0.4, 0.72, 0.48, 0.68);
    bodyShape.lineTo(0.44, 0.28);
    bodyShape.lineTo(0.18, 0.18);
    bodyShape.lineTo(-0.22, 0.18);
    bodyShape.closePath();
    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.035,
      bevelSegments: 3,
    });
    bodyGeo.rotateY(-Math.PI / 2);
    bodyGeo.translate(0.12, 0, 0);
    const chassis = new THREE.Mesh(bodyGeo, tealMat);
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    group.add(chassis);

    // Cream side accent panels
    for (const sx of [-0.155, 0.155]) {
      const panel = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.24, 4, 8), creamMat);
      panel.rotation.x = Math.PI / 2;
      panel.scale.set(0.32, 1, 0.85);
      panel.position.set(sx, 0.42, -0.26);
      group.add(panel);
    }

    // Stitched brown leather seat
    const seat = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.34, 6, 10), seatMat);
    seat.rotation.x = Math.PI / 2 - 0.05;
    seat.scale.set(1.08, 1, 0.68);
    seat.position.set(0, 0.59, -0.2);
    seat.castShadow = true;
    group.add(seat);

    // Front telescopic chrome forks
    for (const sx of [-0.085, 0.085]) {
      const fork = new THREE.Mesh(createBeveledCylinder(0.022, 0.024, 0.56, 8), chromeMat);
      fork.position.set(sx, 0.48, 0.46);
      fork.rotation.x = -0.34;
      group.add(fork);
    }

    // Chrome handlebar + grips + side mirrors
    const barCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.34, 0.86, 0.28),
      new THREE.Vector3(-0.16, 0.88, 0.36),
      new THREE.Vector3(0, 0.84, 0.38),
      new THREE.Vector3(0.16, 0.88, 0.36),
      new THREE.Vector3(0.34, 0.86, 0.28),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(barCurve, 16, 0.022, 8, false), chromeMat));
    for (const sx of [-0.34, 0.34]) {
      const grip = new THREE.Mesh(createBeveledCylinder(0.028, 0.028, 0.11, 8), seatMat);
      grip.rotation.z = Math.PI / 2;
      grip.position.set(sx * 0.92, 0.86, 0.29);
      group.add(grip);

      const stalk = new THREE.Mesh(createBeveledCylinder(0.008, 0.008, 0.16, 6), chromeMat);
      stalk.position.set(sx * 0.68, 0.95, 0.32);
      stalk.rotation.z = -Math.sign(sx) * 0.35;
      group.add(stalk);
      const mirror = new THREE.Mesh(createBeveledCylinder(0.048, 0.048, 0.018, 10), chromeMat);
      mirror.rotation.x = Math.PI / 2;
      mirror.position.set(sx * 0.78, 1.03, 0.32);
      group.add(mirror);
    }

    // Round vintage headlight + bezel + ruby taillight
    const bezel = new THREE.Mesh(createBeveledCylinder(0.088, 0.082, 0.09, 12), chromeMat);
    bezel.rotation.x = Math.PI / 2;
    bezel.position.set(0, 0.73, 0.44);
    group.add(bezel);
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), lampMat);
    lens.scale.set(1, 1, 0.55);
    lens.position.set(0, 0.73, 0.48);
    group.add(lens);
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), tailMat);
    tail.scale.set(1.2, 0.8, 0.6);
    tail.position.set(0, 0.48, -0.6);
    group.add(tail);

    // Chrome exhaust pipe along right side + kickstand
    const exhaust = new THREE.Mesh(createBeveledCylinder(0.028, 0.036, 0.62, 8), chromeMat);
    exhaust.rotation.x = Math.PI / 2 + 0.08;
    exhaust.position.set(0.17, 0.21, -0.34);
    group.add(exhaust);

    const stand = new THREE.Mesh(createBeveledCylinder(0.012, 0.012, 0.26, 6), chromeMat);
    stand.position.set(-0.14, 0.1, -0.05);
    stand.rotation.z = 0.42;
    group.add(stand);

    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 0.92);
    group.add(wetBaseRing);
  } else if (kind === 'toy_truck') {
    // Detailed miniature beach dump truck with sculpted cab, exhaust stack, ribbed tipping bed & 6 treaded wheels
    const yellowMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0xeba928, roughness: 0.3, metalness: 0.1 }), 0.3, 0.16);
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x262422, roughness: 0.86, metalness: 0.04 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdcdad4, roughness: 0.22, metalness: 0.75 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x9ed2e6, roughness: 0.1, metalness: 0.24, transparent: true, opacity: 0.82 });

    // Frame rail chassis
    for (const sx of [-0.24, 0.24]) {
      const rail = new THREE.Mesh(createBeveledBox(0.1, 0.11, 1.46), darkMat);
      rail.position.set(sx, 0.22, 0);
      rail.castShadow = true;
      group.add(rail);
    }

    // Curved extruded truck cab profile (sloped hood + rounded roof)
    const cabProfile = new THREE.Shape();
    cabProfile.moveTo(0.14, 0.24);
    cabProfile.lineTo(0.14, 0.74);
    cabProfile.quadraticCurveTo(0.14, 0.84, 0.24, 0.84);
    cabProfile.lineTo(0.46, 0.83);
    cabProfile.quadraticCurveTo(0.54, 0.82, 0.56, 0.66);
    cabProfile.lineTo(0.58, 0.54);
    cabProfile.quadraticCurveTo(0.75, 0.52, 0.76, 0.40);
    cabProfile.lineTo(0.75, 0.24);
    cabProfile.closePath();
    const cabGeo = new THREE.ExtrudeGeometry(cabProfile, {
      depth: 0.66,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.035,
      bevelSegments: 3,
    });
    cabGeo.rotateY(-Math.PI / 2);
    cabGeo.translate(0.33, 0, 0);
    const cab = new THREE.Mesh(cabGeo, yellowMat);
    cab.castShadow = true;
    cab.receiveShadow = true;
    group.add(cab);

    // Recessed panoramic cab windshield & side windows
    const frontGlass = new THREE.Mesh(createBeveledBox(0.62, 0.22, 0.04), glassMat);
    frontGlass.position.set(0, 0.67, 0.57);
    frontGlass.rotation.x = -0.18;
    group.add(frontGlass);
    const sideGlass = new THREE.Mesh(createBeveledBox(0.78, 0.21, 0.28), glassMat);
    sideGlass.position.set(0, 0.67, 0.36);
    group.add(sideGlass);

    // Chrome grille, dual headlights, bumper & vertical exhaust stack
    const grille = new THREE.Mesh(createBeveledBox(0.44, 0.16, 0.05), chromeMat);
    grille.position.set(0, 0.38, 0.78);
    group.add(grille);
    const bumper = new THREE.Mesh(createBeveledCylinder(0.045, 0.045, 0.86, 10), chromeMat);
    bumper.rotation.z = Math.PI / 2;
    bumper.position.set(0, 0.22, 0.78);
    group.add(bumper);
    const exhaust = new THREE.Mesh(createBeveledCylinder(0.032, 0.036, 0.74, 8), chromeMat);
    exhaust.position.set(0.38, 0.62, 0.14);
    exhaust.castShadow = true;
    group.add(exhaust);

    // Sculpted ribbed dump hopper bed with curved upper lip & real sand mound
    const bedGroup = new THREE.Group();
    bedGroup.position.set(0, 0.31, -0.34);
    bedGroup.rotation.x = -0.14;
    const bedFloor = new THREE.Mesh(createBeveledBox(0.84, 0.08, 0.92), yellowMat);
    bedFloor.castShadow = true;
    bedGroup.add(bedFloor);
    for (const sx of [-0.39, 0.39]) {
      const sideWall = new THREE.Mesh(createBeveledBox(0.08, 0.38, 0.92), yellowMat);
      sideWall.position.set(sx, 0.19, 0);
      sideWall.castShadow = true;
      bedGroup.add(sideWall);
      for (const rz of [-0.32, 0, 0.32]) {
        const rib = new THREE.Mesh(createBeveledBox(0.11, 0.36, 0.06), yellowMat);
        rib.position.set(sx, 0.19, rz);
        bedGroup.add(rib);
      }
    }
    const frontShield = new THREE.Mesh(createBeveledBox(0.86, 0.5, 0.08), yellowMat);
    frontShield.position.set(0, 0.28, 0.44);
    frontShield.castShadow = true;
    bedGroup.add(frontShield);
    const tailGate = new THREE.Mesh(createBeveledBox(0.82, 0.34, 0.07), yellowMat);
    tailGate.position.set(0, 0.18, -0.44);
    tailGate.castShadow = true;
    bedGroup.add(tailGate);
    const sandPile = new THREE.Mesh(createSmoothRockGeo(0.38, 19), mats.sandCastle);
    sandPile.scale.set(0.95, 0.58, 1.05);
    sandPile.position.set(0, 0.34, 0);
    sandPile.castShadow = true;
    bedGroup.add(sandPile);
    group.add(bedGroup);

    // 6 chunky treaded wheels with yellow rim hubs
    for (const sx of [-0.42, 0.42]) {
      for (const sz of [-0.54, -0.14, 0.48]) {
        const w = createSculptedWheel(0.185, 0.15, darkMat, yellowMat, 6);
        w.position.set(sx, 0.185, sz);
        group.add(w);
      }
    }
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.28);
    group.add(wetBaseRing);
  } else if (kind === 'army_soldier') {
    // Classic sculpted molded olive-green miniature toy soldier (anatomical tapered limbs, M1 helmet with chinstrap, pouches, beveled rifle)
    const plastic = registerWetProp(new THREE.MeshStandardMaterial({ color: 0x4b7738, roughness: 0.44, metalness: 0.04 }), 0.44, 0.22);
    const helmetMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0x3b602b, roughness: 0.68, metalness: 0.06 }), 0.68, 0.28);
    const gearMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0x345324, roughness: 0.74, metalness: 0.02 }), 0.74, 0.3);
    const bootMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0x2f4b23, roughness: 0.32, metalness: 0.14 }), 0.32, 0.16);

    // Organic molded oval base with soft beveled rim
    const base = new THREE.Mesh(createBeveledCylinder(0.3, 0.335, 0.048, 24), plastic);
    base.scale.set(1.06, 1, 0.88);
    base.position.y = 0.024;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    // Anatomical striding legs with smooth thigh/knee/calf muscle taper (16 tubular x 12 radial segs)
    const makeLeg = (pts: THREE.Vector3[], footZ: number, footX: number) => {
      const lCurve = new THREE.CatmullRomCurve3(pts);
      const legMesh = new THREE.Mesh(
        createTaperedTubeGeo(
          lCurve,
          16,
          (t) => {
            // t=0 ankle/boot, t=0.35 calf swell, t=0.52 knee dip, t=0.82 thigh swell
            const calf = Math.exp(-Math.pow((t - 0.32) / 0.18, 2)) * 0.011;
            const knee = -Math.exp(-Math.pow((t - 0.52) / 0.1, 2)) * 0.008;
            const thigh = Math.exp(-Math.pow((t - 0.82) / 0.22, 2)) * 0.016;
            return 0.052 + t * 0.012 + calf + knee + thigh;
          },
          12,
        ),
        plastic,
      );
      legMesh.castShadow = true;
      group.add(legMesh);
      const boot = new THREE.Mesh(new THREE.CapsuleGeometry(0.046, 0.092, 5, 10), bootMat);
      boot.rotation.x = Math.PI / 2;
      boot.scale.set(0.94, 1, 0.72);
      boot.position.set(footX, 0.072, footZ);
      boot.castShadow = true;
      group.add(boot);
    };
    makeLeg([new THREE.Vector3(-0.08, 0.07, 0.14), new THREE.Vector3(-0.086, 0.24, 0.092), new THREE.Vector3(-0.07, 0.42, 0.01)], 0.18, -0.08);
    makeLeg([new THREE.Vector3(0.085, 0.07, -0.14), new THREE.Vector3(0.092, 0.25, -0.082), new THREE.Vector3(0.07, 0.42, -0.01)], -0.1, 0.085);

    // Tapered sculpted torso jacket (LatheGeometry with flared coat skirt & belt waist)
    const torsoProfile = [
      new THREE.Vector2(0.0, 0.34),
      new THREE.Vector2(0.145, 0.36),
      new THREE.Vector2(0.124, 0.45),
      new THREE.Vector2(0.144, 0.54),
      new THREE.Vector2(0.158, 0.65),
      new THREE.Vector2(0.118, 0.71),
      new THREE.Vector2(0.058, 0.73),
    ];
    const torsoGeo = new THREE.LatheGeometry(torsoProfile, 18);
    torsoGeo.scale(1.06, 1, 0.72);
    const torso = new THREE.Mesh(torsoGeo, plastic);
    torso.castShadow = true;
    group.add(torso);

    // Molded webbing belt, beveled ammo pouches, canteen & backpack with bedroll straps
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.018, 8, 20), gearMat);
    belt.rotation.x = Math.PI / 2;
    belt.scale.set(1.02, 0.74, 1);
    belt.position.y = 0.45;
    group.add(belt);

    const pouchShape = new THREE.Shape();
    pouchShape.moveTo(-0.024, -0.028);
    pouchShape.lineTo(0.024, -0.028);
    pouchShape.quadraticCurveTo(0.032, -0.028, 0.032, -0.018);
    pouchShape.lineTo(0.032, 0.018);
    pouchShape.quadraticCurveTo(0.032, 0.028, 0.024, 0.028);
    pouchShape.lineTo(-0.024, 0.028);
    pouchShape.quadraticCurveTo(-0.032, 0.028, -0.032, 0.018);
    pouchShape.lineTo(-0.032, -0.018);
    pouchShape.quadraticCurveTo(-0.032, -0.028, -0.024, -0.028);
    const ammoPouchGeo = new THREE.ExtrudeGeometry(pouchShape, { depth: 0.024, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 2 });
    ammoPouchGeo.center();
    for (const sx of [-0.075, 0.075]) {
      const ap = new THREE.Mesh(ammoPouchGeo, gearMat);
      ap.position.set(sx, 0.452, 0.104);
      ap.rotation.y = sx > 0 ? 0.35 : -0.35;
      group.add(ap);
    }
    // Rounded field canteen on left hip
    const canteen = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), bootMat);
    canteen.scale.set(0.58, 1.05, 0.92);
    canteen.position.set(-0.142, 0.425, -0.01);
    group.add(canteen);

    const pack = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.12, 5, 10), gearMat);
    pack.scale.set(1.35, 1, 0.72);
    pack.position.set(0, 0.58, -0.125);
    group.add(pack);
    const bedroll = new THREE.Mesh(createBeveledCylinder(0.04, 0.04, 0.22, 12), plastic);
    bedroll.rotation.z = Math.PI / 2;
    bedroll.position.set(0, 0.68, -0.13);
    group.add(bedroll);
    for (const sx of [-0.068, 0.068]) {
      const rollStrap = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.007, 6, 12), gearMat);
      rollStrap.rotation.y = Math.PI / 2;
      rollStrap.position.set(sx, 0.68, -0.13);
      group.add(rollStrap);
    }

    // Sculpted neck, jawed head with nose/chin contour, brimmed M1 helmet & chinstrap
    const neck = new THREE.Mesh(createBeveledCylinder(0.048, 0.058, 0.062, 12), plastic);
    neck.position.set(0, 0.74, 0.01);
    group.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 12), plastic);
    head.scale.set(0.92, 1.06, 1.03);
    head.position.set(0, 0.81, 0.02);
    head.castShadow = true;
    group.add(head);
    const nose = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.018, 3, 6), plastic);
    nose.position.set(0, 0.808, 0.104);
    nose.rotation.x = -0.35;
    group.add(nose);
    const chin = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), plastic);
    chin.scale.set(0.95, 0.7, 0.8);
    chin.position.set(0, 0.758, 0.072);
    group.add(chin);

    const helmetDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.114, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
      helmetMat,
    );
    helmetDome.position.set(0, 0.835, 0.012);
    helmetDome.scale.set(1.06, 0.94, 1.18);
    helmetDome.castShadow = true;
    group.add(helmetDome);
    const helmetBrim = new THREE.Mesh(new THREE.TorusGeometry(0.114, 0.014, 8, 22), helmetMat);
    helmetBrim.rotation.x = Math.PI / 2 - 0.1;
    helmetBrim.scale.set(1.05, 1.18, 1);
    helmetBrim.position.set(0, 0.822, 0.018);
    group.add(helmetBrim);
    // Helmet chinstrap curving neatly under jaw
    const chinStrap = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.007, 6, 16, Math.PI), gearMat);
    chinStrap.rotation.x = Math.PI * 0.82;
    chinStrap.position.set(0, 0.815, 0.034);
    group.add(chinStrap);

    // Anatomical aiming arms (smooth tapered shoulder-bicep-elbow-forearm-wrist curves)
    const armRadius = (t: number) => {
      const bicep = Math.exp(-Math.pow((t - 0.24) / 0.2, 2)) * 0.01;
      const elbow = -Math.exp(-Math.pow((t - 0.5) / 0.1, 2)) * 0.006;
      const forearm = Math.exp(-Math.pow((t - 0.72) / 0.16, 2)) * 0.005;
      return 0.036 + bicep + elbow + forearm + (1 - t) * 0.008;
    };
    const armR = new THREE.Mesh(
      createTaperedTubeGeo(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.15, 0.65, 0.01),
          new THREE.Vector3(0.19, 0.56, 0.12),
          new THREE.Vector3(0.11, 0.6, 0.22),
        ]),
        14,
        armRadius,
        10,
      ),
      plastic,
    );
    armR.castShadow = true;
    group.add(armR);
    const armL = new THREE.Mesh(
      createTaperedTubeGeo(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.15, 0.65, 0.01),
          new THREE.Vector3(-0.14, 0.57, 0.18),
          new THREE.Vector3(0.06, 0.62, 0.34),
        ]),
        14,
        armRadius,
        10,
      ),
      plastic,
    );
    armL.castShadow = true;
    group.add(armL);

    // Sculpted beveled M1 rifle silhouette (zero BoxGeometry!) + tapered barrel + sling
    const rifleGroup = new THREE.Group();
    rifleGroup.position.set(0.09, 0.61, 0.26);
    rifleGroup.rotation.x = -0.1;
    const rifleShape = new THREE.Shape();
    rifleShape.moveTo(-0.27, -0.056); // butt heel
    rifleShape.lineTo(-0.27, 0.016);  // butt toe
    rifleShape.quadraticCurveTo(-0.14, 0.02, -0.07, 0.004); // wrist slope
    rifleShape.lineTo(-0.04, 0.038);  // receiver top
    rifleShape.lineTo(0.18, 0.034);   // handguard
    rifleShape.lineTo(0.18, -0.006);  // front barrel band
    rifleShape.lineTo(-0.05, -0.016);
    rifleShape.quadraticCurveTo(-0.14, -0.038, -0.27, -0.056);
    const rifleStockGeo = new THREE.ExtrudeGeometry(rifleShape, {
      depth: 0.028,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.005,
      bevelThickness: 0.005,
    });
    rifleStockGeo.translate(0, 0, -0.014);
    rifleStockGeo.rotateY(-Math.PI / 2);
    const rifleBody = new THREE.Mesh(rifleStockGeo, bootMat);
    rifleBody.castShadow = true;
    rifleGroup.add(rifleBody);

    const barrel = new THREE.Mesh(createBeveledCylinder(0.012, 0.019, 0.36, 10), bootMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.022, 0.35);
    rifleGroup.add(barrel);
    const muzzleRing = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.004, 6, 10), gearMat);
    muzzleRing.position.set(0, 0.022, 0.5);
    rifleGroup.add(muzzleRing);
    const sight = new THREE.Mesh(createBeveledCone(0.009, 0.032, 6), bootMat);
    sight.position.set(0, 0.042, 0.505);
    rifleGroup.add(sight);
    group.add(rifleGroup);

    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 0.52);
    group.add(wetBaseRing);
  } else if (kind === 'army_jeep') {
    // Classic Willys beach reconnaissance jeep with arched fenders, slotted grille, dual seats, roll bar & treaded tires
    const olive = registerWetProp(new THREE.MeshStandardMaterial({ color: 0x4b7038, roughness: 0.42, metalness: 0.06 }), 0.42, 0.22);
    const darkOlive = new THREE.MeshStandardMaterial({ color: 0x355028, roughness: 0.54, metalness: 0.04 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x262922, roughness: 0.85, metalness: 0.02 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xaad6e4, roughness: 0.12, metalness: 0.22, transparent: true, opacity: 0.65 });

    // Sculpted side body profile
    const jProfile = new THREE.Shape();
    jProfile.moveTo(-0.62, 0.18);
    jProfile.lineTo(-0.62, 0.44);
    jProfile.lineTo(-0.18, 0.44);
    jProfile.lineTo(-0.12, 0.34);
    jProfile.lineTo(0.18, 0.34);
    jProfile.lineTo(0.22, 0.5);
    jProfile.lineTo(0.58, 0.49);
    jProfile.quadraticCurveTo(0.64, 0.48, 0.64, 0.4);
    jProfile.lineTo(0.64, 0.18);
    jProfile.closePath();
    const tubGeo = new THREE.ExtrudeGeometry(jProfile, {
      depth: 0.68,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.028,
      bevelSegments: 2,
    });
    tubGeo.rotateY(-Math.PI / 2);
    tubGeo.translate(0.34, 0, 0);
    const tub = new THREE.Mesh(tubGeo, olive);
    tub.castShadow = true;
    tub.receiveShadow = true;
    group.add(tub);

    // Flared arched mudguards & 4 treaded wheels
    for (const sx of [-0.38, 0.38]) {
      for (const sz of [-0.4, 0.4]) {
        const fender = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.048, 7, 14, Math.PI), olive);
        fender.rotation.y = Math.PI / 2;
        fender.position.set(sx, 0.19, sz);
        group.add(fender);

        const w = createSculptedWheel(0.185, 0.13, tireMat, olive, 5);
        w.position.set(sx + Math.sign(sx) * 0.03, 0.185, sz);
        group.add(w);
      }
    }

    // Slotted front radiator grille & round recessed headlamps
    for (let i = -2; i <= 2; i++) {
      const slot = new THREE.Mesh(createBeveledBox(0.032, 0.18, 0.04), darkOlive);
      slot.position.set(i * 0.072, 0.36, 0.665);
      group.add(slot);
    }
    const lampMat = new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffd268, emissiveIntensity: 0.35, roughness: 0.2 });
    for (const sx of [-0.24, 0.24]) {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 8), lampMat);
      lamp.scale.set(1, 1, 0.55);
      lamp.position.set(sx, 0.38, 0.67);
      group.add(lamp);
    }

    // Dual front seats, rear bench, steering wheel & tubular roll bar
    for (const sx of [-0.16, 0.16]) {
      const back = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.11, 4, 8), darkOlive);
      back.scale.set(1.25, 1, 0.52);
      back.position.set(sx, 0.5, -0.14);
      back.rotation.x = -0.18;
      group.add(back);
    }
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.014, 6, 12), tireMat);
    wheel.position.set(-0.16, 0.54, 0.12);
    wheel.rotation.x = 0.65;
    group.add(wheel);

    // Windshield frame + dual glass panes
    const wsPiv = new THREE.Group();
    wsPiv.position.set(0, 0.48, 0.2);
    wsPiv.rotation.x = -0.22;
    const wsTop = new THREE.Mesh(createBeveledCylinder(0.018, 0.018, 0.72, 6), olive);
    wsTop.rotation.z = Math.PI / 2;
    wsTop.position.y = 0.26;
    wsPiv.add(wsTop);
    for (const sx of [-0.35, 0, 0.35]) {
      const post = new THREE.Mesh(createBeveledCylinder(0.016, 0.018, 0.28, 6), olive);
      post.position.set(sx, 0.13, 0);
      wsPiv.add(post);
    }
    const wsPane = new THREE.Mesh(createBeveledBox(0.66, 0.21, 0.02), glassMat);
    wsPane.position.y = 0.13;
    wsPiv.add(wsPane);
    group.add(wsPiv);

    // Tubular rear roll cage hoop + spare tire + jerry can
    const rollCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.32, 0.42, -0.44),
      new THREE.Vector3(-0.31, 0.78, -0.44),
      new THREE.Vector3(0.31, 0.78, -0.44),
      new THREE.Vector3(0.32, 0.42, -0.44),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(rollCurve, 14, 0.022, 7, false), darkOlive));
    const spare = createSculptedWheel(0.16, 0.1, tireMat, olive, 5);
    spare.rotation.y = Math.PI / 2;
    spare.position.set(0.04, 0.38, -0.68);
    group.add(spare);
    const jerry = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.12, 4, 8), darkOlive);
    jerry.scale.set(0.75, 1, 1.1);
    jerry.position.set(-0.22, 0.4, -0.68);
    group.add(jerry);

    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.1);
    group.add(wetBaseRing);
  } else if (kind === 'toy_robot') {
    // Charming retro tin-toy robot with rounded beveled body, visor dome head, accordion limbs, pincers & spring antenna
    const blue = registerWetProp(new THREE.MeshStandardMaterial({ color: 0x4b87a6, roughness: 0.28, metalness: 0.45 }), 0.28, 0.16);
    const chrome = new THREE.MeshStandardMaterial({ color: 0xd6dadc, roughness: 0.2, metalness: 0.78 });
    const accent = new THREE.MeshStandardMaterial({ color: 0xe6723e, roughness: 0.32, metalness: 0.15 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x243440, roughness: 0.45, metalness: 0.4 });

    // Rounded domed feet & accordion-ringed legs
    for (const sx of [-0.145, 0.145]) {
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), chrome);
      foot.scale.set(0.85, 0.85, 1.38);
      foot.position.set(sx, 0.0, 0.04);
      foot.castShadow = true;
      group.add(foot);
      for (let r = 0; r < 4; r++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.02, 7, 12), r % 2 === 0 ? chrome : darkMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(sx, 0.11 + r * 0.06, 0);
        group.add(ring);
      }
      // Shoulder ball joint + accordion arm + curved pincer claw
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), accent);
      shoulder.position.set(sx * 1.9, 0.64, 0);
      group.add(shoulder);
      const armCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx * 1.95, 0.63, 0),
        new THREE.Vector3(sx * 2.25, 0.5, 0.06),
        new THREE.Vector3(sx * 2.15, 0.42, 0.22),
      ]);
      const arm = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 10, 0.036, 8, false), chrome);
      arm.castShadow = true;
      group.add(arm);
      const claw = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.015, 6, 12, Math.PI * 1.45), accent);
      claw.position.set(sx * 2.14, 0.41, 0.25);
      claw.rotation.y = Math.PI / 2;
      claw.rotation.z = Math.PI * 0.78;
      group.add(claw);
    }

    // Rounded barrel torso (LatheGeometry with tapered waist & rounded shoulders)
    const torsoProfile = [
      new THREE.Vector2(0.0, 0.31),
      new THREE.Vector2(0.16, 0.33),
      new THREE.Vector2(0.21, 0.43),
      new THREE.Vector2(0.23, 0.62),
      new THREE.Vector2(0.19, 0.73),
      new THREE.Vector2(0.11, 0.76),
    ];
    const torsoGeo = new THREE.LatheGeometry(torsoProfile, 16);
    torsoGeo.scale(1.12, 1, 0.74);
    const torso = new THREE.Mesh(torsoGeo, blue);
    torso.castShadow = true;
    torso.receiveShadow = true;
    group.add(torso);

    // Chest control dial plate + rotary knobs + wind-up key on back
    const panel = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.14, 4, 8), chrome);
    panel.rotation.z = Math.PI / 2;
    panel.scale.set(0.85, 1, 0.28);
    panel.position.set(0, 0.56, 0.168);
    group.add(panel);
    const screen = new THREE.Mesh(new THREE.CircleGeometry(0.056, 14), darkMat);
    screen.position.set(-0.06, 0.56, 0.195);
    group.add(screen);
    for (let i = 0; i < 2; i++) {
      const knob = new THREE.Mesh(createBeveledCylinder(0.022, 0.024, 0.032, 10), accent);
      knob.rotation.x = Math.PI / 2;
      knob.position.set(0.05 + i * 0.055, 0.56, 0.192);
      group.add(knob);
    }
    const windKey = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.015, 6, 12), chrome);
    windKey.position.set(0, 0.55, -0.2);
    group.add(windKey);

    // Neck collar + domed retro helmet head + glowing lens eyes + ear dials
    const collar = new THREE.Mesh(createBeveledCylinder(0.095, 0.115, 0.06, 14), chrome);
    collar.position.y = 0.78;
    group.add(collar);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.175, 16, 12), blue);
    head.scale.set(1.12, 0.92, 0.94);
    head.position.y = 0.94;
    head.castShadow = true;
    group.add(head);
    const visor = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.16, 4, 8), darkMat);
    visor.rotation.z = Math.PI / 2;
    visor.scale.set(1, 1, 0.45);
    visor.position.set(0, 0.96, 0.148);
    group.add(visor);
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xfff5b8, emissive: 0xffd266, emissiveIntensity: 0.75 });
    for (const sx of [-0.068, 0.068]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), eyeMat);
      eye.position.set(sx, 0.96, 0.172);
      group.add(eye);
      const ear = new THREE.Mesh(createBeveledCylinder(0.056, 0.056, 0.04, 12), accent);
      ear.rotation.z = Math.PI / 2;
      ear.position.set(sx * 2.95, 0.94, 0);
      group.add(ear);
    }
    const antCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.09, 0),
      new THREE.Vector3(0.03, 1.15, 0),
      new THREE.Vector3(-0.03, 1.21, 0),
      new THREE.Vector3(0, 1.27, 0),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(antCurve, 12, 0.012, 6, false), chrome));
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), accent);
    tip.position.y = 1.29;
    group.add(tip);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 0.68);
    group.add(wetBaseRing);
  } else if (kind === 'rubber_duck') {
    // Smooth organic classic rubber duck sculpted from continuous curved body + upturned tail + scalloped wings + smiling bill
    const duckMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0xf6c938, roughness: 0.22, metalness: 0.04 }), 0.22, 0.14);
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xec7c26, roughness: 0.26, metalness: 0.02 });
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x161618, roughness: 0.1 });
    const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    // Continuous sculpted body curve (plump chest -> smooth arched back -> perky upturned duck tail)
    const bodyCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.29, -0.36),
      new THREE.Vector3(0, 0.19, -0.18),
      new THREE.Vector3(0, 0.17, 0.06),
      new THREE.Vector3(0, 0.23, 0.24),
      new THREE.Vector3(0, 0.36, 0.23),
    ]);
    const bodyGeo = createTaperedTubeGeo(
      bodyCurve,
      20,
      (t, a) => {
        const base =
          t < 0.2
            ? THREE.MathUtils.lerp(0.03, 0.16, t / 0.2)
            : t < 0.68
            ? 0.21 + Math.sin(((t - 0.2) / 0.48) * Math.PI) * 0.055
            : THREE.MathUtils.lerp(0.19, 0.11, (t - 0.68) / 0.32);
        // Slightly wider side-to-side, flatter bottom so duck sits flush on waves
        const squash = Math.abs(Math.sin(a)) * 0.86 + Math.abs(Math.cos(a)) * 1.08;
        return base * squash;
      },
      16,
    );
    const body = new THREE.Mesh(bodyGeo, duckMat);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Sculpted cheeked duck head + delicate tuft
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.168, 18, 14), duckMat);
    head.scale.set(1.02, 0.96, 1.06);
    head.position.set(0, 0.44, 0.22);
    head.castShadow = true;
    group.add(head);

    // Contoured smiling duck bill (ExtrudeGeometry)
    const billShape = new THREE.Shape();
    billShape.moveTo(-0.088, 0);
    billShape.quadraticCurveTo(0, 0.052, 0.088, 0);
    billShape.quadraticCurveTo(0.082, -0.04, 0, -0.042);
    billShape.quadraticCurveTo(-0.082, -0.04, -0.088, 0);
    const billGeo = new THREE.ExtrudeGeometry(billShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.018,
      bevelSegments: 2,
    });
    const beak = new THREE.Mesh(billGeo, beakMat);
    beak.position.set(0, 0.405, 0.31);
    beak.rotation.x = 0.08;
    group.add(beak);

    // Scalloped folded side wings (ExtrudeGeometry) + glossy eyes with bright catchlights
    const wShape = new THREE.Shape();
    wShape.moveTo(0, 0.08);
    wShape.quadraticCurveTo(0.18, 0.08, 0.24, -0.02);
    wShape.quadraticCurveTo(0.16, -0.1, 0, -0.08);
    wShape.closePath();
    const wGeo = new THREE.ExtrudeGeometry(wShape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    wGeo.rotateY(-Math.PI / 2);
    for (const sx of [-1, 1]) {
      const wing = new THREE.Mesh(wGeo, duckMat);
      wing.position.set(sx * 0.215, 0.21, 0.04);
      wing.rotation.y = sx * 0.18;
      wing.rotation.z = sx * -0.14;
      wing.castShadow = true;
      group.add(wing);

      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), eyeMat);
      eye.position.set(sx * 0.075, 0.48, 0.36);
      group.add(eye);
      const gl = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 6), shineMat);
      gl.position.set(sx * 0.075 + 0.01, 0.492, 0.382);
      group.add(gl);
    }
  } else if (kind === 'beach_ball') {
    // Classic glossy striped beach ball with raised seam piping & molded valve caps
    const colors = [0xea634c, 0xfbf6ec, 0x3b8ec4, 0xf2c249, 0xea634c, 0xfbf6ec];
    for (let i = 0; i < 6; i++) {
      const seg = new THREE.Mesh(
        new THREE.SphereGeometry(0.34, 12, 16, (i / 6) * Math.PI * 2, Math.PI / 3),
        registerWetProp(new THREE.MeshStandardMaterial({ color: colors[i], roughness: 0.2, metalness: 0.06 }), 0.2, 0.12),
      );
      seg.position.y = 0.34;
      seg.castShadow = true;
      group.add(seg);
    }
    const capTop = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), mats.whitePaintMat);
    capTop.scale.set(1, 0.35, 1);
    capTop.position.y = 0.672;
    group.add(capTop);
    const capBot = capTop.clone();
    capBot.position.y = 0.008;
    group.add(capBot);
  } else if (kind === 'sand_bucket') {
    // Tapered ribbed plastic beach bucket (LatheGeometry) with arched handle, grip & real curved toy shovel
    const bucketMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0x2d92c4, roughness: 0.28, metalness: 0.04 }), 0.28, 0.16);
    const shovelMat = new THREE.MeshStandardMaterial({ color: 0xe04a38, roughness: 0.3, metalness: 0.04 });
    const profile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.20, 0.0),
      new THREE.Vector2(0.215, 0.08),
      new THREE.Vector2(0.23, 0.14),
      new THREE.Vector2(0.25, 0.26),
      new THREE.Vector2(0.268, 0.38),
      new THREE.Vector2(0.285, 0.42),
      new THREE.Vector2(0.295, 0.45),
      new THREE.Vector2(0.262, 0.46),
      new THREE.Vector2(0.255, 0.39),
      new THREE.Vector2(0.0, 0.39),
    ];
    const body = new THREE.Mesh(new THREE.LatheGeometry(profile, 22), bucketMat);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    // Decorative embossed rings around bucket wall
    for (const ry of [0.16, 0.30]) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.228 + ry * 0.12, 0.014, 6, 22), bucketMat);
      band.rotation.x = Math.PI / 2;
      band.position.y = ry;
      group.add(band);
    }
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.016, 8, 20, Math.PI), mats.whitePaintMat);
    handle.position.y = 0.43;
    handle.rotation.x = 0.56;
    group.add(handle);
    const sandFill = new THREE.Mesh(createSmoothRockGeo(0.24, 41), mats.sandCastle);
    sandFill.scale.set(1.04, 0.46, 1.04);
    sandFill.position.y = 0.39;
    group.add(sandFill);

    // Sculpted mini beach shovel (concave scoop blade + tapered shaft + D-handle)
    const shGroup = new THREE.Group();
    shGroup.position.set(0.07, 0.41, 0.02);
    shGroup.rotation.z = -0.34;
    const scoop = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 8, 0, Math.PI), shovelMat);
    scoop.scale.set(0.9, 1.45, 0.52);
    scoop.position.y = 0.0;
    shGroup.add(scoop);
    const shaft = new THREE.Mesh(createBeveledCylinder(0.022, 0.025, 0.46, 8), shovelMat);
    shaft.position.y = 0.28;
    shaft.castShadow = true;
    shGroup.add(shaft);
    const grip = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.018, 7, 14), shovelMat);
    grip.position.y = 0.54;
    shGroup.add(grip);
    group.add(shGroup);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 0.68);
    group.add(wetBaseRing);
  } else if (kind === 'seahorse') {
    // Graceful sculpted ribbed golden-coral seahorse with vertex gradient AO, Fresnel rim & scalloped fin
    const sMat = applyFaunaFresnelRim(
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.26, metalness: 0.08 }),
      0xffe0a3,
      0.26,
      2.4,
    );
    const crestMat = applyFaunaFresnelRim(
      new THREE.MeshStandardMaterial({
        color: 0xf7cf86,
        roughness: 0.34,
        transparent: true,
        opacity: 0.84,
        side: THREE.DoubleSide,
      }),
      0xfff2c6,
      0.28,
      2.2,
    );
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.08 });

    // Continuous S-curved tapered seahorse body with tight curled tail spiral & ribbed dorsal plates
    const sCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.11, -0.02),
      new THREE.Vector3(0, 0.05, 0.07),
      new THREE.Vector3(0, 0.09, 0.13),
      new THREE.Vector3(0, 0.22, 0.09),
      new THREE.Vector3(0, 0.38, 0.11),
      new THREE.Vector3(0, 0.54, 0.01),
      new THREE.Vector3(0, 0.64, 0.07),
    ]);
    const bodyGeo = createTaperedTubeGeo(
      sCurve,
      32,
      (t, a) => {
        const rib = 1.0 + Math.sin(t * 62) * 0.09;
        const base =
          t < 0.28
            ? THREE.MathUtils.lerp(0.015, 0.048, t / 0.28)
            : t < 0.68
            ? 0.048 + Math.sin(((t - 0.28) / 0.4) * Math.PI) * 0.072
            : THREE.MathUtils.lerp(0.058, 0.08, (t - 0.68) / 0.32);
        const belly = Math.cos(a) > 0 && t > 0.3 && t < 0.72 ? 1.2 : 0.92;
        return base * rib * belly;
      },
      14,
    );
    applyVerticalVertexGradient(bodyGeo, 0x9c4c1b, 0xf6bc59, { noiseAmp: 0.045, seed: 3.7 });
    const body = new THREE.Mesh(bodyGeo, sMat);
    body.castShadow = true;
    group.add(body);

    // Sculpted horse-like contoured head, cheek ridges, coronet crown & trumpet snout
    const headProfile = [
      new THREE.Vector2(0.004, -0.1),
      new THREE.Vector2(0.068, -0.05),
      new THREE.Vector2(0.088, 0.01),
      new THREE.Vector2(0.078, 0.075),
      new THREE.Vector2(0.046, 0.115),
      new THREE.Vector2(0.004, 0.125),
    ];
    const headGeo = new THREE.LatheGeometry(headProfile, 14);
    headGeo.rotateX(Math.PI / 2 - 0.22);
    headGeo.scale(0.84, 0.95, 1.0);
    applyVerticalVertexGradient(headGeo, 0xab541e, 0xf8c86a, { noiseAmp: 0.035, seed: 5.1 });
    const head = new THREE.Mesh(headGeo, sMat);
    head.position.set(0, 0.66, 0.1);
    head.castShadow = true;
    group.add(head);

    const snoutGeo = createTaperedTubeGeo(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.65, 0.14),
        new THREE.Vector3(0, 0.635, 0.24),
        new THREE.Vector3(0, 0.63, 0.315),
      ]),
      10,
      (t) => THREE.MathUtils.lerp(0.038, 0.016, t) + (t > 0.85 ? 0.013 : 0),
      10,
    );
    applyVerticalVertexGradient(snoutGeo, 0xb85e24, 0xf4c062, { noiseAmp: 0.03 });
    group.add(new THREE.Mesh(snoutGeo, sMat));

    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const spCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a) * 0.018, 0.72, 0.08 + Math.sin(a) * 0.018),
        new THREE.Vector3(Math.cos(a) * 0.036, 0.77, 0.08 + Math.sin(a) * 0.036),
        new THREE.Vector3(Math.cos(a) * 0.045, 0.805, 0.08 + Math.sin(a) * 0.045),
      ]);
      const spGeo = createTaperedTubeGeo(spCurve, 6, (t) => THREE.MathUtils.lerp(0.019, 0.005, t), 6);
      applyVerticalVertexGradient(spGeo, 0xb35c20, 0xfad37b);
      group.add(new THREE.Mesh(spGeo, sMat));
    }
    for (const sx of [-0.068, 0.068]) {
      addFaunaEyeGlint(group, 0.022, sx, 0.68, 0.135, eyeMat);
    }

    // Delicate scalloped translucent dorsal fin
    const finShape = new THREE.Shape();
    finShape.moveTo(0, 0.02);
    finShape.quadraticCurveTo(0.11, 0.09, 0.14, 0.03);
    finShape.quadraticCurveTo(0.11, 0.0, 0.145, -0.03);
    finShape.quadraticCurveTo(0.11, -0.09, 0, -0.06);
    finShape.closePath();
    const finPivot = new THREE.Group();
    finPivot.position.set(0, 0.41, -0.01);
    const fin = new THREE.Mesh(new THREE.ShapeGeometry(finShape), crestMat);
    fin.rotation.y = Math.PI / 2;
    finPivot.add(fin);
    group.add(finPivot);
    fishTail = finPivot;
  } else if (kind === 'dolphin') {
    // Sleek sculpted bottlenose dolphin with unified counter-shaded vertex colors & wet Fresnel sheen
    const dMat = applyFaunaFresnelRim(
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.18, metalness: 0.12 }),
      0xd8f3ff,
      0.28,
      2.3,
    );
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x101720, roughness: 0.06 });

    // Continuous graceful arched body hull (bottlenose rostrum -> melon forehead -> muscular torso -> slender peduncle)
    const dCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.21, -0.58),
      new THREE.Vector3(0, 0.24, -0.28),
      new THREE.Vector3(0, 0.265, 0.05),
      new THREE.Vector3(0, 0.255, 0.34),
      new THREE.Vector3(0, 0.20, 0.56),
      new THREE.Vector3(0, 0.185, 0.74),
    ]);
    const bodyGeo = createTaperedTubeGeo(
      dCurve,
      32,
      (t, a) => {
        let r = 0.12;
        if (t < 0.38) r = THREE.MathUtils.lerp(0.044, 0.21, Math.sin((t / 0.38) * Math.PI * 0.5));
        else if (t < 0.68) r = THREE.MathUtils.lerp(0.21, 0.17, (t - 0.38) / 0.3);
        else if (t < 0.84) r = THREE.MathUtils.lerp(0.17, 0.078, (t - 0.68) / 0.16);
        else r = THREE.MathUtils.lerp(0.054, 0.026, (t - 0.84) / 0.16);
        return r * (Math.abs(Math.sin(a)) * 0.94 + Math.abs(Math.cos(a)) * 0.88);
      },
      18,
    );
    applyVerticalVertexGradient(bodyGeo, 0xeaf2f7, 0x3b7699, { noiseAmp: 0.02, seed: 1.3 });
    const body = new THREE.Mesh(bodyGeo, dMat);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Curved falcate dorsal fin (ExtrudeGeometry with vertex gradient)
    const dorsShape = new THREE.Shape();
    dorsShape.moveTo(-0.14, 0);
    dorsShape.quadraticCurveTo(-0.04, 0.16, 0.08, 0.26);
    dorsShape.quadraticCurveTo(-0.06, 0.15, -0.19, -0.02);
    dorsShape.closePath();
    const dorsGeo = new THREE.ExtrudeGeometry(dorsShape, {
      depth: 0.032,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
    dorsGeo.rotateY(-Math.PI / 2);
    dorsGeo.translate(0.016, 0, 0);
    applyVerticalVertexGradient(dorsGeo, 0x5c94b2, 0x2f607d, { noiseAmp: 0.02 });
    const dorsal = new THREE.Mesh(dorsGeo, dMat);
    dorsal.position.set(0, 0.41, 0.02);
    dorsal.castShadow = true;
    group.add(dorsal);

    // Swept pectoral flippers (ExtrudeGeometry with gradient)
    const flipShape = new THREE.Shape();
    flipShape.moveTo(0, 0.05);
    flipShape.quadraticCurveTo(0.18, 0.03, 0.34, -0.14);
    flipShape.quadraticCurveTo(0.14, -0.1, 0, -0.06);
    flipShape.closePath();
    const flipGeo = new THREE.ExtrudeGeometry(flipShape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.008,
      bevelSegments: 2,
    });
    flipGeo.rotateX(Math.PI / 2);
    applyVerticalVertexGradient(flipGeo, 0xcadce6, 0x3b7699, { noiseAmp: 0.015 });
    for (const sx of [-1, 1]) {
      const flip = new THREE.Mesh(flipGeo, dMat);
      flip.position.set(sx * 0.14, 0.19, 0.24);
      if (sx < 0) flip.scale.x = -1;
      flip.rotation.z = sx * -0.42;
      flip.castShadow = true;
      group.add(flip);

      addFaunaEyeGlint(group, 0.023, sx * 0.128, 0.252, 0.445, eyeMat);
    }

    // Crescent-shaped dolphin tail flukes
    const flukeShape = new THREE.Shape();
    flukeShape.moveTo(0, 0.06);
    flukeShape.quadraticCurveTo(0.19, 0.02, 0.34, -0.15);
    flukeShape.quadraticCurveTo(0.15, -0.06, 0, -0.04);
    flukeShape.quadraticCurveTo(-0.15, -0.06, -0.34, -0.15);
    flukeShape.quadraticCurveTo(-0.19, 0.02, 0, 0.06);
    flukeShape.closePath();
    const flukeGeo = new THREE.ExtrudeGeometry(flukeShape, {
      depth: 0.026,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.008,
      bevelSegments: 2,
    });
    flukeGeo.rotateX(Math.PI / 2);
    applyVerticalVertexGradient(flukeGeo, 0xbdd2de, 0x336988, { noiseAmp: 0.015 });
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.21, -0.56);
    const fluke = new THREE.Mesh(flukeGeo, dMat);
    fluke.castShadow = true;
    tailPivot.add(fluke);
    group.add(tailPivot);
    fishTail = tailPivot;
  } else if (kind === 'pelican') {
    // Sculpted standing coastal pelican with vertex-graded plumage, matte feathers & layered scalloped wings
    const featherMat = applyFaunaFresnelRim(
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.84, metalness: 0.0 }),
      0xfff4df,
      0.2,
      2.6,
    );
    const beakMat = applyFaunaFresnelRim(
      new THREE.MeshStandardMaterial({ color: 0xe39638, roughness: 0.36, metalness: 0.04 }),
      0xffe5b2,
      0.2,
      2.4,
    );
    const pouchMat = new THREE.MeshStandardMaterial({ color: 0xd97d46, roughness: 0.44, metalness: 0.02 });
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x18191c, roughness: 0.08 });

    // Sculpted legs & triangular webbed feet (ExtrudeGeometry)
    const footShape = new THREE.Shape();
    footShape.moveTo(0, -0.04);
    footShape.lineTo(-0.085, 0.12);
    footShape.quadraticCurveTo(0, 0.095, 0.085, 0.12);
    footShape.closePath();
    const footGeo = new THREE.ExtrudeGeometry(footShape, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 1 });
    footGeo.rotateX(Math.PI / 2);
    for (const sx of [-0.085, 0.085]) {
      const legCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx, 0.02, -0.01),
        new THREE.Vector3(sx * 1.02, 0.18, -0.03),
        new THREE.Vector3(sx * 0.96, 0.35, 0.01),
      ]);
      const leg = new THREE.Mesh(
        createTaperedTubeGeo(legCurve, 8, (t) => THREE.MathUtils.lerp(0.02, 0.028, t), 8),
        beakMat,
      );
      leg.castShadow = true;
      group.add(leg);
      const foot = new THREE.Mesh(footGeo, beakMat);
      foot.position.set(sx, 0.022, 0.01);
      group.add(foot);
    }

    // Organic teardrop torso with warm shadowed belly to sunlit ivory back gradient
    const bodyProfile = [
      new THREE.Vector2(0, -0.35),
      new THREE.Vector2(0.092, -0.27),
      new THREE.Vector2(0.195, -0.09),
      new THREE.Vector2(0.225, 0.08),
      new THREE.Vector2(0.18, 0.22),
      new THREE.Vector2(0.082, 0.295),
      new THREE.Vector2(0, 0.315),
    ];
    const bodyGeo = new THREE.LatheGeometry(bodyProfile, 18);
    bodyGeo.rotateX(Math.PI / 2 - 0.38);
    bodyGeo.scale(0.92, 0.94, 1.0);
    applyVerticalVertexGradient(bodyGeo, 0xcac0ae, 0xf6f0e4, { noiseAmp: 0.03, seed: 1.9 });
    const body = new THREE.Mesh(bodyGeo, featherMat);
    body.position.set(0, 0.48, -0.02);
    body.castShadow = true;
    group.add(body);

    // Graceful S-curved pelican neck
    const neckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.56, 0.12),
      new THREE.Vector3(0, 0.67, 0.08),
      new THREE.Vector3(0, 0.80, 0.14),
      new THREE.Vector3(0, 0.89, 0.20),
    ]);
    const neckGeo = createTaperedTubeGeo(neckCurve, 16, (t) => THREE.MathUtils.lerp(0.106, 0.068, t), 12);
    applyVerticalVertexGradient(neckGeo, 0xd4cab8, 0xf8f3e9, { noiseAmp: 0.025 });
    const neck = new THREE.Mesh(neckGeo, featherMat);
    neck.castShadow = true;
    group.add(neck);

    // Sculpted head + feather crest tuft + eyes with glint
    const headGeo = new THREE.SphereGeometry(0.112, 16, 12);
    headGeo.scale(0.92, 0.94, 1.16);
    applyVerticalVertexGradient(headGeo, 0xd8d0c0, 0xfaf5eb, { noiseAmp: 0.02 });
    const head = new THREE.Mesh(headGeo, featherMat);
    head.position.set(0, 0.91, 0.20);
    head.castShadow = true;
    group.add(head);

    const tuftGeo = createTaperedTubeGeo(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.99, 0.17),
        new THREE.Vector3(0, 1.02, 0.09),
        new THREE.Vector3(0, 0.99, 0.02),
      ]),
      6,
      (t) => THREE.MathUtils.lerp(0.036, 0.008, t),
      6,
    );
    applyVerticalVertexGradient(tuftGeo, 0xcabfae, 0xf0e8d8);
    group.add(new THREE.Mesh(tuftGeo, featherMat));

    for (const sx of [-0.082, 0.082]) {
      addFaunaEyeGlint(group, 0.021, sx, 0.935, 0.252, eyeMat);
    }

    // Iconic hooked upper bill + sagging curved gular throat pouch
    const billCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.905, 0.27),
      new THREE.Vector3(0, 0.885, 0.46),
      new THREE.Vector3(0, 0.855, 0.64),
      new THREE.Vector3(0, 0.822, 0.685),
    ]);
    const upperBill = new THREE.Mesh(
      createTaperedTubeGeo(billCurve, 12, (t) => THREE.MathUtils.lerp(0.052, 0.014, t), 8),
      beakMat,
    );
    upperBill.scale.set(0.88, 0.72, 1);
    group.add(upperBill);
    const pouchCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.85, 0.24),
      new THREE.Vector3(0, 0.775, 0.42),
      new THREE.Vector3(0, 0.835, 0.625),
    ]);
    const pouch = new THREE.Mesh(
      createTaperedTubeGeo(pouchCurve, 12, (t) => Math.sin(t * Math.PI) * 0.07 + 0.014, 10),
      pouchMat,
    );
    pouch.scale.set(0.82, 1.16, 1);
    group.add(pouch);

    // Layered scalloped folded wings with individual sculpted primary feather blades (no sphere tips!)
    const wShape = new THREE.Shape();
    wShape.moveTo(0, 0.14);
    wShape.quadraticCurveTo(0.24, 0.13, 0.34, -0.07);
    wShape.quadraticCurveTo(0.18, -0.18, 0, -0.12);
    wShape.closePath();
    const wGeo = new THREE.ExtrudeGeometry(wShape, {
      depth: 0.044,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.014,
      bevelSegments: 2,
    });
    wGeo.rotateY(-Math.PI / 2);
    applyVerticalVertexGradient(wGeo, 0x8f8372, 0xd8cec0, { noiseAmp: 0.035, seed: 3.1 });

    const primShape = new THREE.Shape();
    primShape.moveTo(0, 0.06);
    primShape.quadraticCurveTo(0.18, 0.03, 0.28, -0.08);
    primShape.lineTo(0.22, -0.11);
    primShape.lineTo(0.16, -0.09);
    primShape.lineTo(0.08, -0.11);
    primShape.quadraticCurveTo(0.02, -0.06, 0, -0.04);
    primShape.closePath();
    const primGeo = new THREE.ExtrudeGeometry(primShape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 1,
    });
    primGeo.rotateY(-Math.PI / 2);
    applyVerticalVertexGradient(primGeo, 0x2c2723, 0x5d534a, { noiseAmp: 0.03 });

    const wLPivot = new THREE.Group();
    wLPivot.position.set(-0.19, 0.50, -0.02);
    const wingL = new THREE.Mesh(wGeo, featherMat);
    wingL.castShadow = true;
    wLPivot.add(wingL);
    const tipL = new THREE.Mesh(primGeo, featherMat);
    tipL.position.set(-0.02, -0.06, -0.2);
    tipL.castShadow = true;
    wLPivot.add(tipL);
    group.add(wLPivot);

    const wRPivot = new THREE.Group();
    wRPivot.position.set(0.19, 0.50, -0.02);
    const wingR = new THREE.Mesh(wGeo, featherMat);
    wingR.castShadow = true;
    wRPivot.add(wingR);
    const tipR = new THREE.Mesh(primGeo, featherMat);
    tipR.position.set(0.02, -0.06, -0.2);
    tipR.castShadow = true;
    wRPivot.add(tipR);
    group.add(wRPivot);
    birdWings = [wLPivot, wRPivot];
  } else if (kind === 'octopus') {
    // Organic bulbous coastal octopus with vertex-graded mottled mantle, wet slimy sheen & 8 asymmetrical curled arms
    const oMat = applyFaunaFresnelRim(
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.24, metalness: 0.08 }),
      0xffb4a2,
      0.28,
      2.4,
    );
    const cupMat = new THREE.MeshStandardMaterial({ color: 0xf4d4c8, roughness: 0.36, metalness: 0.02 });
    const eyeW = new THREE.MeshStandardMaterial({ color: 0xfbf6ee, roughness: 0.14 });
    const eyeP = new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.06 });

    // Bulbous pear-shaped mantle with subtle organic surface dimpling
    const mProfile = [
      new THREE.Vector2(0.0, 0.12),
      new THREE.Vector2(0.18, 0.14),
      new THREE.Vector2(0.24, 0.24),
      new THREE.Vector2(0.275, 0.36),
      new THREE.Vector2(0.23, 0.49),
      new THREE.Vector2(0.13, 0.585),
      new THREE.Vector2(0.0, 0.615),
    ];
    const mantleGeo = new THREE.LatheGeometry(mProfile, 22);
    const mp = mantleGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < mp.count; i++) {
      const vx = mp.getX(i);
      const vy = mp.getY(i);
      const vz = mp.getZ(i);
      const n = 1 + Math.sin(vx * 14 + vy * 9) * Math.cos(vz * 13) * 0.045;
      mp.setXYZ(i, vx * n, vy, vz * 1.08 * n);
    }
    mantleGeo.computeVertexNormals();
    applyVerticalVertexGradient(mantleGeo, 0x8d2f24, 0xe8735b, { noiseAmp: 0.075, noiseFreq: 13, seed: 2.7 });
    const mantle = new THREE.Mesh(mantleGeo, oMat);
    mantle.position.set(0, -0.02, -0.03);
    mantle.castShadow = true;
    group.add(mantle);
    jellyBell = mantle;

    // Expressive sculpted eyes with eyelid ridge & catchlight glint
    for (const sx of [-0.12, 0.12]) {
      const brow = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.019, 7, 14, Math.PI), oMat);
      brow.position.set(sx, 0.23, 0.205);
      brow.rotation.z = sx * -0.8;
      group.add(brow);
      const ew = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), eyeW);
      ew.position.set(sx, 0.21, 0.205);
      group.add(ew);
      const ep = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), eyeP);
      ep.scale.set(1.15, 0.72, 0.65);
      ep.position.set(sx, 0.21, 0.252);
      group.add(ep);
      const gl = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 5), _faunaGlintMat);
      gl.position.set(sx + (sx > 0 ? -0.01 : 0.01), 0.226, 0.272);
      group.add(gl);
    }

    // 8 gracefully curled asymmetrical tapered tentacles + two-row pale suction cups
    const tentArr: THREE.Mesh[] = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + (seededUnit(meltSeed + 3, i) - 0.5) * 0.14;
      const sway = (i % 2 === 0 ? 1 : -1) * (0.25 + seededUnit(meltSeed + 7, i) * 0.14);
      const tipLift = 0.055 + seededUnit(meltSeed + 11, i) * 0.05;
      const reach = 0.48 + seededUnit(meltSeed + 13, i) * 0.09;
      const tCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a) * 0.14, 0.14, Math.sin(a) * 0.14),
        new THREE.Vector3(Math.cos(a + sway * 0.35) * 0.30, 0.08, Math.sin(a + sway * 0.35) * 0.30),
        new THREE.Vector3(Math.cos(a + sway * 0.85) * (reach * 0.86), 0.032, Math.sin(a + sway * 0.85) * (reach * 0.86)),
        new THREE.Vector3(Math.cos(a + sway * 1.45) * reach, tipLift, Math.sin(a + sway * 1.45) * reach),
      ]);
      const armGeo = createTaperedTubeGeo(tCurve, 16, (t) => THREE.MathUtils.lerp(0.064, 0.013, t), 9);
      applyVerticalVertexGradient(armGeo, 0x862b21, 0xe4745c, { noiseAmp: 0.06, seed: i + 1 });
      const arm = new THREE.Mesh(armGeo, oMat);
      arm.castShadow = true;
      group.add(arm);
      for (const ct of [0.24, 0.44, 0.64, 0.8]) {
        const pt = tCurve.getPointAt(ct);
        const cup = new THREE.Mesh(new THREE.SphereGeometry(0.022 * (1.12 - ct * 0.48), 6, 6), cupMat);
        cup.scale.set(1, 0.52, 1);
        cup.position.set(pt.x, pt.y - 0.02, pt.z);
        group.add(cup);
      }
      tentArr.push(arm);
    }
    jellyTentacles = tentArr;
  } else if (kind === 'sea_oat') {
    // Arching coastal sea oats with basal blade collar, tapered culms & feathery golden spikelets
    const stemMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0x7c8f4b, roughness: 0.72 }), 0.74, 0.48);
    const leafMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0x6c8241, roughness: 0.68, side: THREE.DoubleSide }), 0.7, 0.44);
    const plumeMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0xd9bb72, roughness: 0.88 }), 0.86, 0.58);
    grassGroup = new THREE.Group();
    // Arching basal leaf blades framing the base
    for (let li = 0; li < 8; li++) {
      const la = (li / 8) * Math.PI * 2 + 0.15;
      const bGeo = new THREE.PlaneGeometry(0.052, 0.42 + (li % 2) * 0.12, 1, 4);
      bGeo.translate(0, 0.21, 0);
      const bp = bGeo.attributes.position as THREE.BufferAttribute;
      for (let vi = 0; vi < bp.count; vi++) {
        const t = bp.getY(vi) / 0.46;
        bp.setX(vi, bp.getX(vi) * (1 - t * 0.78));
        bp.setZ(vi, t * t * 0.26);
      }
      bGeo.computeVertexNormals();
      const b = new THREE.Mesh(bGeo, leafMat);
      b.rotation.y = la;
      grassGroup.add(b);
    }
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + (i % 2) * 0.18;
      const r = 0.05 + (i % 3) * 0.085;
      const h = 0.86 + (i % 4) * 0.22;
      const sway = 0.34 + (i % 3) * 0.12;
      const stemCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r),
        new THREE.Vector3(Math.cos(a) * (r + sway * 0.25), h * 0.56, Math.sin(a) * (r + sway * 0.25)),
        new THREE.Vector3(Math.cos(a) * (r + sway), h * 0.96, Math.sin(a) * (r + sway)),
        new THREE.Vector3(Math.cos(a) * (r + sway * 1.42), h * 0.76, Math.sin(a) * (r + sway * 1.42)),
      ]);
      const stem = new THREE.Mesh(
        createTaperedTubeGeo(stemCurve, 10, (t) => THREE.MathUtils.lerp(0.019, 0.006, t), 6),
        stemMat,
      );
      stem.castShadow = true;
      grassGroup.add(stem);
      for (let s = 0; s < 5; s++) {
        const pt = stemCurve.getPoint(0.64 + s * 0.082);
        const grain = new THREE.Mesh(new THREE.OctahedronGeometry(0.036 - s * 0.004, 1), plumeMat);
        grain.scale.set(0.64, 1.55, 0.48);
        grain.position.set(pt.x, pt.y - 0.025, pt.z);
        grain.rotation.z = -Math.cos(a) * 0.56;
        grain.rotation.x = Math.sin(a) * 0.56;
        grassGroup.add(grain);
      }
    }
    group.add(grassGroup);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 0.88);
    group.add(wetBaseRing);
  } else if (kind === 'hibiscus_bush') {
    // Lush tropical shrub with curved woody branches, waxy layered leaf clusters, green calyx cups, buds & beveled 5-petal hibiscus blossoms
    const leafMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0x3b7a3f, roughness: 0.48, metalness: 0.04 }), 0.62, 0.28);
    const darkLeafMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0x2c5c30, roughness: 0.58, metalness: 0.02 }), 0.68, 0.34);
    const stemMat = registerWetProp(mats.darkWoodMat, 0.55, 0.56);
    const stamenMat = new THREE.MeshStandardMaterial({ color: 0xf4d259, roughness: 0.46 });
    const flowerColors = [0xdf4c62, 0xee744b, 0xf2b544];
    grassGroup = new THREE.Group();
    for (let s = 0; s < 5; s++) {
      const a = (s / 5) * Math.PI * 2 + 0.15;
      const sc = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(Math.cos(a) * 0.16, 0.24, Math.sin(a) * 0.16),
        new THREE.Vector3(Math.cos(a) * 0.3, 0.46, Math.sin(a) * 0.3),
      ]);
      const st = new THREE.Mesh(createTaperedTubeGeo(sc, 7, (t) => THREE.MathUtils.lerp(0.038, 0.014, t), 6), stemMat);
      st.castShadow = true;
      grassGroup.add(st);
    }
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.2;
      const rad = 0.21 + (i % 2) * 0.1;
      const puff = new THREE.Mesh(createSmoothRockGeo(rad, 15 + i * 5), i % 2 === 0 ? leafMat : darkLeafMat);
      puff.position.set(Math.cos(a) * 0.26, 0.25 + (i % 3) * 0.14, Math.sin(a) * 0.26);
      puff.scale.set(1.24, 0.78, 1.08);
      puff.castShadow = true;
      puff.receiveShadow = true;
      grassGroup.add(puff);
    }
    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, 0);
    petalShape.quadraticCurveTo(0.056, 0.04, 0.05, 0.098);
    petalShape.quadraticCurveTo(0, 0.132, -0.05, 0.098);
    petalShape.quadraticCurveTo(-0.056, 0.04, 0, 0);
    const petalGeo = new THREE.ExtrudeGeometry(petalShape, {
      depth: 0.007,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.003,
      bevelThickness: 0.002,
    });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.4;
      const fMat = new THREE.MeshStandardMaterial({ color: flowerColors[i % flowerColors.length], roughness: 0.46 });
      const flower = new THREE.Group();
      flower.position.set(Math.cos(a) * 0.39, 0.46 + (i % 2) * 0.15, Math.sin(a) * 0.39);
      flower.lookAt(Math.cos(a) * 2.2, 0.95, Math.sin(a) * 2.2);
      const calyx = new THREE.Mesh(createBeveledCone(0.035, 0.055, 6), darkLeafMat);
      calyx.rotation.x = Math.PI / 2;
      calyx.position.z = -0.022;
      flower.add(calyx);
      for (let p = 0; p < 5; p++) {
        const pt = new THREE.Mesh(petalGeo, fMat);
        pt.rotation.z = (p / 5) * Math.PI * 2;
        pt.rotation.x = -0.32;
        flower.add(pt);
      }
      const stamen = new THREE.Mesh(createBeveledCylinder(0.007, 0.011, 0.098, 6), stamenMat);
      stamen.rotation.x = Math.PI / 2;
      stamen.position.z = 0.048;
      flower.add(stamen);
      const pollen = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 5), stamenMat);
      pollen.position.z = 0.098;
      flower.add(pollen);
      grassGroup.add(flower);
    }
    group.add(grassGroup);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.08);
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
    // Fleshy lathed coral-pink sea anemone with curved tapered swaying tentacles & bulbous glowing tips
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x9b4562, roughness: 0.48 });
    const tipMat = new THREE.MeshStandardMaterial({ color: 0xf4a0b8, roughness: 0.32, emissive: 0x621c38, emissiveIntensity: 0.22 });
    const footPts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.32, 0),
      new THREE.Vector2(0.28, 0.1),
      new THREE.Vector2(0.25, 0.22),
      new THREE.Vector2(0.29, 0.28),
      new THREE.Vector2(0.14, 0.24),
      new THREE.Vector2(0.01, 0.2),
    ];
    const foot = new THREE.Mesh(new THREE.LatheGeometry(footPts, 16), baseMat);
    foot.castShadow = true;
    group.add(foot);
    const tentArr: THREE.Mesh[] = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const ring = i % 2 === 0 ? 0.18 : 0.09;
      const len = i % 2 === 0 ? 0.34 : 0.42;
      const tc = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a) * ring, 0.24, Math.sin(a) * ring),
        new THREE.Vector3(Math.cos(a) * (ring + 0.12), 0.24 + len * 0.56, Math.sin(a) * (ring + 0.12)),
        new THREE.Vector3(Math.cos(a + 0.18) * (ring + 0.22), 0.24 + len, Math.sin(a + 0.18) * (ring + 0.22)),
      ]);
      const t = new THREE.Mesh(
        createTaperedTubeGeo(tc, 7, (u) => THREE.MathUtils.lerp(0.032, 0.014, u), 6),
        tipMat,
      );
      group.add(t);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 5), tipMat);
      const end = tc.getPoint(1);
      bulb.position.copy(end);
      group.add(bulb);
      tentArr.push(t);
    }
    jellyTentacles = tentArr;
  } else if (kind === 'fan_coral') {
    // Organic curved lattice sea fan / gorgonian coral (replaces flat PlaneGeometry rectangles!)
    const fMat = registerWetProp(new THREE.MeshStandardMaterial({ color: 0xd66642, roughness: 0.54 }), 0.54, 0.36);
    const fMatDark = registerWetProp(new THREE.MeshStandardMaterial({ color: 0xb64a2e, roughness: 0.58 }), 0.58, 0.36);
    const rock = new THREE.Mesh(createSmoothRockGeo(0.24, 41), activeRockMat);
    rock.scale.set(1.25, 0.45, 1.15);
    rock.position.y = 0.08;
    group.add(rock);
    const fanGroup = new THREE.Group();
    const rays: Array<[number, number, number]> = [
      [0, 1.04, 0],
      [-0.28, 0.94, 0.05],
      [0.28, 0.94, -0.04],
      [-0.52, 0.74, 0.08],
      [0.52, 0.74, -0.06],
      [-0.68, 0.5, 0.06],
      [0.68, 0.5, -0.05],
    ];
    rays.forEach(([tx, ty, tz], i) => {
      const c = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.14, 0),
        new THREE.Vector3(tx * 0.48, ty * 0.55 + 0.1, tz * 0.4),
        new THREE.Vector3(tx, ty + 0.1, tz),
      ]);
      const branch = new THREE.Mesh(
        createTaperedTubeGeo(c, 8, (u) => THREE.MathUtils.lerp(0.036, 0.012, u), 6),
        i % 2 === 0 ? fMat : fMatDark,
      );
      branch.castShadow = true;
      fanGroup.add(branch);
      // Cross lattice lace connecting neighboring ribs
      if (i > 0 && i < rays.length - 1) {
        for (const t of [0.38, 0.65, 0.86]) {
          const pA = c.getPoint(t);
          const pB = new THREE.Vector3(tx * 0.42 * t, pA.y + 0.02, tz * 0.4);
          const laceCurve = new THREE.CatmullRomCurve3([pA, pB]);
          fanGroup.add(
            new THREE.Mesh(
              createTaperedTubeGeo(laceCurve, 4, (u) => THREE.MathUtils.lerp(0.014, 0.009, u), 5),
              fMat,
            ),
          );
        }
      }
    });
    group.add(fanGroup);
    grassGroup = fanGroup;
  } else if (kind === 'barnacle_rock') {
    // Dark volcanic coastal rock cluster encrusted with mossy algae & sculpted hollow volcano barnacles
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
    const moss = new THREE.Mesh(createSmoothRockGeo(0.36, 61), mossMat);
    moss.scale.set(1.25, 0.28, 0.95);
    moss.position.set(0, 0.58, -0.02);
    group.add(moss);
    const barnGeo = new THREE.LatheGeometry([
      new THREE.Vector2(0.052, 0),
      new THREE.Vector2(0.042, 0.032),
      new THREE.Vector2(0.024, 0.058),
      new THREE.Vector2(0.015, 0.042),
    ], 7);
    for (let b = 0; b < 9; b++) {
      const a = (b / 9) * Math.PI * 2;
      const barn = new THREE.Mesh(barnGeo, barnMat);
      barn.position.set(Math.cos(a) * 0.42, 0.2 + (b % 2) * 0.08, Math.sin(a) * 0.38);
      barn.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6);
      group.add(barn);
    }
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.24);
    group.add(wetBaseRing);
  } else if (kind === 'sand_stairs') {
    // Sculpted 5-step coastal sand stairway with beveled organic cheek walls & flared sand fillets
    const stepCount = 5;
    for (let i = 0; i < stepCount; i++) {
      const t = i / (stepCount - 1);
      const stepH = 0.22;
      const stepD = 0.36;
      const yBase = i * stepH;
      const zPos = 0.68 - i * 0.31;
      const blockH = yBase + stepH;
      const riser = new THREE.Mesh(
        createBeveledSandBlock(1.24, blockH, stepD + 0.08, 0.045, 0.022),
        i % 2 === 0 ? activeSandMat : activeSandDarkMat,
      );
      riser.position.set(0, 0, zPos);
      riser.castShadow = true;
      riser.receiveShadow = true;
      group.add(riser);
      if (i > 0) trackMeltPart(riser, 0.28 + t * 0.45);
      // Rounded step nosing lip for crisp sunlit highlight read
      const nosing = new THREE.Mesh(
        createBeveledCylinder(0.032, 0.032, 1.2, 8),
        activeSandMat,
      );
      nosing.rotation.z = Math.PI / 2;
      nosing.position.set(0, blockH - 0.02, zPos + stepD * 0.46);
      nosing.receiveShadow = true;
      group.add(nosing);
      trackMeltPart(nosing, 0.35 + t * 0.45);
    }
    // Tapered flanking cheek walls rising organically with stairs + finial bollards
    for (const sx of [-0.74, 0.74]) {
      const cheekShape = new THREE.Shape();
      cheekShape.moveTo(-0.88, 0);
      cheekShape.lineTo(0.88, 0);
      cheekShape.lineTo(0.88, 0.38);
      cheekShape.quadraticCurveTo(0.05, 0.88, -0.78, 1.32);
      cheekShape.lineTo(-0.88, 1.32);
      cheekShape.closePath();
      const cheekGeo = new THREE.ExtrudeGeometry(cheekShape, {
        depth: 0.24,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.035,
        bevelSegments: 2,
      });
      cheekGeo.rotateY(-Math.PI / 2);
      cheekGeo.translate(0.12, 0, 0);
      cheekGeo.computeVertexNormals();
      applyWorldBoxUVs(cheekGeo, 1.08);
      const cheek = new THREE.Mesh(cheekGeo, activeSandDarkMat);
      cheek.position.x = sx;
      cheek.castShadow = true;
      cheek.receiveShadow = true;
      group.add(cheek);
      trackMeltPart(cheek, 0.62);
      // Sculpted lower entry post with brass shell cap
      const post = new THREE.Mesh(createSculptedTowerGeo(0.19, 0.16, 0.56), activeSandMat);
      post.position.set(sx, 0, 0.82);
      post.castShadow = true;
      group.add(post);
      trackMeltPart(post, 0.45);
      const shellCap = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), activeShellMat);
      shellCap.scale.set(1.1, 0.62, 1.1);
      shellCap.position.set(sx, 0.59, 0.82);
      group.add(shellCap);
      trackMeltPart(shellCap, 0.55);
      // Upper terrace bollard
      const topPost = new THREE.Mesh(createSculptedTowerGeo(0.2, 0.17, 1.46), activeSandMat);
      topPost.position.set(sx, 0, -0.78);
      topPost.castShadow = true;
      group.add(topPost);
      trackMeltPart(topPost, 0.85);
    }
  } else if (kind === 'stone_lantern') {
    // Traditional carved coastal volcanic stone tōrō lantern with moss, warm glowing firebox lattice & curved pagoda cap
    const stMat = registerWetProp(mats.stoneBlockMat, 0.44, 0.34);
    const rkMat = registerWetProp(mats.rock, 0.42, 0.36);
    const mMat = registerWetProp(mats.mossMat, 0.54, 0.62);
    // Stepped stone foundation pad & tiny river pebbles
    const plinth = new THREE.Mesh(createBeveledCylinder(0.46, 0.54, 0.18, 6), rkMat);
    plinth.position.y = 0.09;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    group.add(plinth);
    const pedestal = new THREE.Mesh(createBeveledCylinder(0.18, 0.25, 0.62, 8), stMat);
    pedestal.position.y = 0.48;
    pedestal.castShadow = true;
    pedestal.receiveShadow = true;
    group.add(pedestal);
    // Middle lotus collar platform (chūdai)
    const collar = new THREE.Mesh(createBeveledCylinder(0.32, 0.22, 0.14, 6), rkMat);
    collar.position.y = 0.84;
    collar.castShadow = true;
    group.add(collar);
    // Firebox warm amber glowing paper core + 4 carved stone corner struts
    const core = new THREE.Mesh(createBeveledCylinder(0.15, 0.15, 0.34, 6), mats.lanternEmissive);
    core.position.y = 1.07;
    group.add(core);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const strut = new THREE.Mesh(createBeveledBox(0.055, 0.36, 0.055), stMat);
      strut.position.set(Math.cos(a) * 0.2, 1.07, Math.sin(a) * 0.2);
      strut.rotation.y = -a;
      strut.castShadow = true;
      group.add(strut);
    }
    // Sweeping hexagonal curved pagoda roof (kasa)
    const roofPts = [
      new THREE.Vector2(0.005, 0.42),
      new THREE.Vector2(0.14, 0.34),
      new THREE.Vector2(0.32, 0.18),
      new THREE.Vector2(0.56, 0.06),
      new THREE.Vector2(0.59, 0.11),
      new THREE.Vector2(0.54, 0.0),
      new THREE.Vector2(0.01, 0.0),
    ];
    const roof = new THREE.Mesh(new THREE.LatheGeometry(roofPts, 6), rkMat);
    roof.position.y = 1.24;
    roof.castShadow = true;
    roof.receiveShadow = true;
    group.add(roof);
    // Lotus jewel finial (hōju)
    const finialPts = [
      new THREE.Vector2(0.005, 0.26),
      new THREE.Vector2(0.065, 0.16),
      new THREE.Vector2(0.11, 0.08),
      new THREE.Vector2(0.09, 0),
    ];
    const finial = new THREE.Mesh(new THREE.LatheGeometry(finialPts, 10), stMat);
    finial.position.y = 1.62;
    finial.castShadow = true;
    group.add(finial);
    // Subtle moss cushions on weathered roof lip and base
    for (let m = 0; m < 3; m++) {
      const ma = m * 2.1 + 0.4;
      const moss = new THREE.Mesh(createSmoothRockGeo(0.11, 60 + m), mMat);
      moss.scale.set(1.3, 0.35, 0.9);
      moss.position.set(Math.cos(ma) * 0.36, m === 0 ? 0.18 : 1.35, Math.sin(ma) * 0.36);
      group.add(moss);
    }
    lanternLight = new THREE.PointLight(0xffb454, 0, 9.2, 1.65);
    lanternLight.position.set(0, 1.09, 0);
    group.add(lanternLight);
    const sHalo = createGlowHaloSprite(mats.warmGlowMap, 0xffbe62, 1.45, 0);
    sHalo.position.set(0, 1.08, 0);
    group.add(sHalo);
    glowHalos.push(sHalo);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.15);
    group.add(wetBaseRing);
  } else if (kind === 'beach_cabana') {
    // Classic vintage blue-and-cream striped coastal changing cabana with teak deck, shingle roof & warm sconce
    const wMat = registerWetProp(mats.wood, 0.52, 0.38);
    const dWood = registerWetProp(mats.darkWoodMat, 0.54, 0.4);
    const stripeMat = registerWetProp(mats.cabanaStripeMat, 0.58, 0.46);
    const roofMat = registerWetProp(mats.roofTileMat, 0.48, 0.38);
    const trimMat = registerWetProp(mats.whitePaintMat, 0.62, 0.44);
    // Slatted raised timber deck + entry step
    const deck = new THREE.Mesh(createBeveledSandBlock(1.56, 0.18, 1.72, 0.05, 0.02), wMat);
    deck.position.y = 0.0;
    deck.castShadow = true;
    deck.receiveShadow = true;
    group.add(deck);
    const step = new THREE.Mesh(createBeveledSandBlock(0.84, 0.11, 0.36, 0.03, 0.015), wMat);
    step.position.set(0, 0.0, 0.94);
    step.castShadow = true;
    step.receiveShadow = true;
    group.add(step);
    // Striped clapboard cabin body + white corner trim pilasters
    const body = new THREE.Mesh(createBeveledSandBlock(1.26, 1.38, 1.18, 0.04, 0.018), stripeMat);
    body.position.set(0, 0.17, -0.08);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    for (const sx of [-0.62, 0.62]) {
      for (const sz of [-0.66, 0.5]) {
        const pil = new THREE.Mesh(createBeveledBox(0.08, 1.4, 0.08), trimMat);
        pil.position.set(sx, 0.87, sz);
        pil.castShadow = true;
        group.add(pil);
      }
    }
    // Front veranda awning posts
    for (const sx of [-0.62, 0.62]) {
      const p = new THREE.Mesh(createBeveledCylinder(0.048, 0.056, 1.36, 8), trimMat);
      p.position.set(sx, 0.86, 0.72);
      p.castShadow = true;
      group.add(p);
    }
    // Extruded pitched shingled roof with overhanging fascia & ridge cap
    const roof = new THREE.Mesh(createGabledRoofGeo(1.66, 1.88, 0.62, 0.08), roofMat);
    roof.position.set(0, 1.54, 0.05);
    roof.castShadow = true;
    roof.receiveShadow = true;
    group.add(roof);
    const ridge = new THREE.Mesh(createBeveledCylinder(0.048, 0.048, 1.9, 8), trimMat);
    ridge.rotation.x = Math.PI / 2;
    ridge.position.set(0, 2.15, 0.05);
    group.add(ridge);
    // White gable triangle panels front & back
    const gShape = new THREE.Shape();
    gShape.moveTo(-0.62, 0);
    gShape.lineTo(0, 0.5);
    gShape.lineTo(0.62, 0);
    gShape.closePath();
    const gGeo = new THREE.ExtrudeGeometry(gShape, { depth: 0.08, bevelEnabled: false });
    const gFront = new THREE.Mesh(gGeo, stripeMat);
    gFront.position.set(0, 1.54, 0.45);
    group.add(gFront);
    const gBack = gFront.clone();
    gBack.position.set(0, 1.54, -0.68);
    group.add(gBack);
    // Louvered wooden changing door with white frame & brass handle
    const dFrame = new THREE.Mesh(createBeveledBox(0.62, 1.06, 0.08), trimMat);
    dFrame.position.set(0, 0.7, 0.51);
    group.add(dFrame);
    const door = new THREE.Mesh(createBeveledBox(0.5, 0.96, 0.09), dWood);
    door.position.set(0, 0.69, 0.515);
    group.add(door);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), mats.brass);
    knob.position.set(0.17, 0.66, 0.58);
    group.add(knob);
    // Round porthole windows on side walls with warm glowing glass
    for (const sx of [-0.64, 0.64]) {
      const pRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 8, 16), trimMat);
      pRing.rotation.y = Math.PI / 2;
      pRing.position.set(sx, 1.04, -0.06);
      group.add(pRing);
      const pGlass = new THREE.Mesh(new THREE.CircleGeometry(0.145, 14), mats.lanternEmissive);
      pGlass.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
      pGlass.position.set(sx + (sx > 0 ? 0.008 : -0.008), 1.04, -0.06);
      group.add(pGlass);
    }
    // Warm porch sconce hanging beside doorway
    const sconce = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 1), mats.lanternEmissive);
    sconce.position.set(-0.42, 1.24, 0.58);
    group.add(sconce);
    lanternLight = new THREE.PointLight(0xffbe68, 0, 7.2, 1.7);
    lanternLight.position.set(-0.42, 1.24, 0.68);
    group.add(lanternLight);
    const cbHalo = createGlowHaloSprite(mats.warmGlowMap, 0xffca7a, 0.95, 0);
    cbHalo.position.set(-0.42, 1.24, 0.6);
    group.add(cbHalo);
    glowHalos.push(cbHalo);
    // Coral life-buoy mounted on right exterior wall for coastal storytelling
    const buoy = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.055, 8, 16), mats.flagCoral);
    buoy.rotation.y = Math.PI / 2;
    buoy.position.set(0.67, 0.72, -0.06);
    buoy.castShadow = true;
    group.add(buoy);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.65);
    group.add(wetBaseRing);
  } else if (kind === 'tiki_torch') {
    // Segmented bamboo tiki torch with lashed hemp rope bands, woven oil basket & animated flame
    const bamMat = registerWetProp(mats.wood, 0.56, 0.42);
    const rMat = registerWetProp(mats.ropeMat, 0.52, 0.78);
    const sMat = registerWetProp(mats.rock, 0.46, 0.36);
    // Small base pebble collar anchoring pole in sand
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.3;
      const peb = new THREE.Mesh(createSmoothRockGeo(0.11, 80 + i), sMat);
      peb.scale.set(1.15, 0.58, 0.95);
      peb.position.set(Math.cos(a) * 0.14, 0.05, Math.sin(a) * 0.14);
      peb.castShadow = true;
      group.add(peb);
    }
    const pole = new THREE.Mesh(createBeveledCylinder(0.048, 0.058, 1.65, 10), bamMat);
    pole.position.y = 0.82;
    pole.castShadow = true;
    group.add(pole);
    // Bamboo joint node rings
    for (const ny of [0.38, 0.78, 1.18]) {
      const node = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.014, 6, 10), bamMat);
      node.rotation.x = Math.PI / 2;
      node.position.y = ny;
      group.add(node);
    }
    // Flared woven basket torch cup
    const cupPts = [
      new THREE.Vector2(0.052, 0),
      new THREE.Vector2(0.095, 0.12),
      new THREE.Vector2(0.175, 0.32),
      new THREE.Vector2(0.19, 0.38),
      new THREE.Vector2(0.145, 0.38),
      new THREE.Vector2(0.06, 0.16),
    ];
    const cup = new THREE.Mesh(new THREE.LatheGeometry(cupPts, 10), rMat);
    cup.position.y = 1.44;
    cup.castShadow = true;
    group.add(cup);
    // Hemp lashing rings & brass oil canister neck
    for (const ly of [1.46, 1.54, 1.78]) {
      const lash = new THREE.Mesh(new THREE.TorusGeometry(ly > 1.7 ? 0.185 : 0.09 + (ly - 1.46) * 0.3, 0.018, 6, 12), rMat);
      lash.rotation.x = Math.PI / 2;
      lash.position.y = ly;
      group.add(lash);
    }
    const nozzle = new THREE.Mesh(createBeveledCylinder(0.062, 0.088, 0.08, 10), mats.brass);
    nozzle.position.y = 1.84;
    group.add(nozzle);
    // Layered volumetric flickering torch flame (animated via shared fireUniforms + flameMeshes)
    const tPts = [
      new THREE.Vector2(0.008, 0),
      new THREE.Vector2(0.12, 0.09),
      new THREE.Vector2(0.135, 0.20),
      new THREE.Vector2(0.08, 0.36),
      new THREE.Vector2(0.008, 0.50),
    ];
    const fOut = new THREE.Mesh(new THREE.LatheGeometry(tPts, 12), mats.volumetricFireOuterMat);
    fOut.position.y = 1.83;
    fOut.renderOrder = 6;
    group.add(fOut);
    flameMeshes.push(fOut);
    const fCore = new THREE.Mesh(
      new THREE.LatheGeometry(tPts.map((p) => new THREE.Vector2(p.x * 0.58, p.y * 0.66)), 10),
      mats.volumetricFireCoreMat,
    );
    fCore.position.y = 1.85;
    fCore.renderOrder = 7;
    group.add(fCore);
    flameMeshes.push(fCore);
    lanternLight = new THREE.PointLight(0xff9636, 0, 8.6, 1.65);
    lanternLight.position.set(0, 2.08, 0);
    group.add(lanternLight);
    const tHalo = createGlowHaloSprite(mats.warmGlowMap, 0xffaa4c, 1.38, 0.25);
    tHalo.position.set(0, 2.05, 0);
    group.add(tHalo);
    glowHalos.push(tHalo);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 0.85);
    group.add(wetBaseRing);
  } else if (kind === 'tussock_flowers') {
    // Matte ochre coastal dune tussock grass paired with delicate lavender & cream wildflowers (sways in wind!)
    const padMat = registerWetProp(mats.sandDark, 0.58, 0.9);
    const tusMat = registerWetProp(mats.tussockMat, 0.64, 0.62);
    const lavMat = registerWetProp(mats.lavenderMat, 0.66, 0.56);
    const mound = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0.005, 0),
        new THREE.Vector2(0.68, 0),
        new THREE.Vector2(0.56, 0.08),
        new THREE.Vector2(0.32, 0.13),
        new THREE.Vector2(0.005, 0.14),
      ], 16),
      padMat,
    );
    mound.receiveShadow = true;
    group.add(mound);
    grassGroup = new THREE.Group();
    grassGroup.position.y = 0.06;
    // Graceful arching tussock grass ribbons
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + seededUnit(meltSeed, 20 + i) * 0.35;
      const len = 0.52 + seededUnit(meltSeed, 40 + i) * 0.34;
      const flare = 0.26 + seededUnit(meltSeed, 60 + i) * 0.28;
      const bladeShape = new THREE.Shape();
      bladeShape.moveTo(-0.042, 0);
      bladeShape.quadraticCurveTo(-0.032, len * 0.55, 0, len);
      bladeShape.quadraticCurveTo(0.032, len * 0.55, 0.042, 0);
      bladeShape.closePath();
      const bGeo = new THREE.ShapeGeometry(bladeShape, 5);
      const bp = bGeo.attributes.position;
      for (let vi = 0; vi < bp.count; vi++) {
        const y = bp.getY(vi);
        const t = y / len;
        bp.setZ(vi, t * t * flare);
      }
      bGeo.computeVertexNormals();
      const blade = new THREE.Mesh(bGeo, i % 4 === 0 ? mats.grass : tusMat);
      blade.rotation.y = a;
      blade.position.set(Math.cos(a) * 0.09, 0, Math.sin(a) * 0.09);
      blade.castShadow = true;
      grassGroup.add(blade);
    }
    // Delicate lavender & cream wildflower spikes peeking through tussock
    const creamMat = mats.whitePaintMat;
    for (let f = 0; f < 9; f++) {
      const fa = (f / 9) * Math.PI * 2 + 0.28;
      const fr = 0.14 + (f % 3) * 0.11;
      const fh = 0.56 + (f % 3) * 0.14;
      const stem = new THREE.Mesh(createBeveledCylinder(0.01, 0.014, fh, 5), mats.grass);
      stem.position.set(Math.cos(fa) * fr, fh * 0.48, Math.sin(fa) * fr);
      stem.rotation.z = Math.cos(fa) * -0.18;
      stem.rotation.x = Math.sin(fa) * 0.18;
      grassGroup.add(stem);
      const tipX = Math.cos(fa) * (fr + fh * 0.16);
      const tipZ = Math.sin(fa) * (fr + fh * 0.16);
      const useCream = f % 3 === 1;
      for (let b = 0; b < 3; b++) {
        const bud = new THREE.Mesh(
          new THREE.SphereGeometry(useCream ? 0.042 : 0.036, 7, 6),
          useCream ? creamMat : lavMat,
        );
        bud.position.set(tipX, fh * 0.86 + b * 0.055, tipZ);
        bud.scale.set(1.0, 1.35, 1.0);
        grassGroup.add(bud);
      }
    }
    group.add(grassGroup);
  } else if (kind === 'sea_anchor') {
    // Forged weathered iron ship anchor with cross stock, curved flukes, coiled hemp rope & barnacle clusters
    const iMat = registerWetProp(mats.rustIronMat, 0.54, 0.34);
    const rMat = registerWetProp(mats.ropeMat, 0.48, 0.72);
    const bMat = registerWetProp(mats.shellPink, 0.65, 0.42);
    const anchorTilt = new THREE.Group();
    anchorTilt.position.set(0, 0.22, 0.05);
    anchorTilt.rotation.x = -0.34;
    anchorTilt.rotation.z = 0.18;
    // Main forged shank
    const shank = new THREE.Mesh(createBeveledCylinder(0.072, 0.105, 1.48, 10), iMat);
    shank.position.y = 0.68;
    shank.castShadow = true;
    shank.receiveShadow = true;
    anchorTilt.add(shank);
    // Crown hub + curved tapered arms & sharp triangular flukes
    const crown = new THREE.Mesh(createBeveledCylinder(0.125, 0.135, 0.22, 10), iMat);
    crown.rotation.z = Math.PI / 2;
    crown.position.y = 0.04;
    crown.castShadow = true;
    anchorTilt.add(crown);
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.62, 0.54, 0),
      new THREE.Vector3(-0.46, 0.16, 0),
      new THREE.Vector3(0, -0.02, 0),
      new THREE.Vector3(0.46, 0.16, 0),
      new THREE.Vector3(0.62, 0.54, 0),
    ]);
    const arms = new THREE.Mesh(
      createTaperedTubeGeo(armCurve, 18, (t) => 0.058 + Math.sin(t * Math.PI) * 0.042, 8),
      iMat,
    );
    arms.castShadow = true;
    anchorTilt.add(arms);
    for (const sx of [-1, 1]) {
      const fluke = new THREE.Mesh(createBeveledCone(0.16, 0.34, 4), iMat);
      fluke.scale.set(1.0, 1.0, 0.38);
      fluke.position.set(sx * 0.65, 0.58, 0);
      fluke.rotation.z = sx * -0.44;
      fluke.castShadow = true;
      anchorTilt.add(fluke);
    }
    // Cross stock beam near top + heavy end balls + hinged shackle ring
    const stock = new THREE.Mesh(createBeveledCylinder(0.055, 0.055, 1.02, 8), iMat);
    stock.rotation.x = Math.PI / 2;
    stock.position.set(0, 1.24, 0);
    stock.castShadow = true;
    anchorTilt.add(stock);
    for (const sz of [-0.52, 0.52]) {
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.088, 10, 8), iMat);
      ball.position.set(0, 1.24, sz);
      anchorTilt.add(ball);
    }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.036, 8, 16), iMat);
    ring.position.set(0, 1.56, 0);
    ring.castShadow = true;
    anchorTilt.add(ring);
    // Tiny scattered pale barnacles along lower arms
    for (let b = 0; b < 5; b++) {
      const barn = new THREE.Mesh(createBeveledCone(0.046, 0.055, 6), bMat);
      barn.position.set(-0.34 + b * 0.16, 0.08 + (b % 2) * 0.08, 0.08);
      barn.rotation.x = 0.6;
      anchorTilt.add(barn);
    }
    group.add(anchorTilt);
    // Coiled thick hemp mooring rope resting softly around anchor base
    for (let c = 0; c < 3; c++) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.32 + c * 0.075, 0.042, 8, 18), rMat);
      coil.rotation.x = Math.PI / 2;
      coil.position.set(0.36, 0.05 + (c === 1 ? 0.03 : 0), 0.24);
      coil.castShadow = true;
      group.add(coil);
    }
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.45);
    group.add(wetBaseRing);
  } else if (kind === 'wind_chime') {
    // Rustic curved driftwood frame holding swaying translucent sea-glass & pearl-shell wind chimes
    const dMat = registerWetProp(mats.driftwood, 0.5, 0.42);
    const rMat = registerWetProp(mats.ropeMat, 0.54, 0.78);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x8be2dc,
      roughness: 0.16,
      metalness: 0.05,
      transparent: true,
      opacity: 0.82,
      clearcoat: 0.85,
    });
    // Left & right slightly bowed driftwood legs
    for (const sx of [-0.52, 0.52]) {
      const legCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx * 1.12, 0, 0),
        new THREE.Vector3(sx * 1.02, 0.85, sx > 0 ? 0.06 : -0.05),
        new THREE.Vector3(sx * 0.9, 1.62, 0),
      ]);
      const leg = new THREE.Mesh(
        createTaperedTubeGeo(legCurve, 10, (t) => THREE.MathUtils.lerp(0.064, 0.042, t), 7),
        dMat,
      );
      leg.castShadow = true;
      group.add(leg);
    }
    // Crossbar driftwood branch + rope lashings
    const barCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.68, 1.54, 0.03),
      new THREE.Vector3(0, 1.6, -0.03),
      new THREE.Vector3(0.68, 1.52, 0.02),
    ]);
    const bar = new THREE.Mesh(createTaperedTubeGeo(barCurve, 12, () => 0.048, 7), dMat);
    bar.castShadow = true;
    group.add(bar);
    for (const sx of [-0.46, 0.46]) {
      const lash = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.02, 6, 10), rMat);
      lash.position.set(sx, 1.56, 0);
      lash.rotation.y = Math.PI / 4;
      group.add(lash);
    }
    // Hanging strands attached to grassGroup so wind naturally sways them!
    grassGroup = new THREE.Group();
    grassGroup.position.set(0, 1.54, 0);
    for (let i = 0; i < 5; i++) {
      const hx = (i - 2) * 0.17;
      const strandLen = 0.46 + (2 - Math.abs(i - 2)) * 0.16;
      const cord = new THREE.Mesh(createBeveledCylinder(0.008, 0.008, strandLen, 5), rMat);
      cord.position.set(hx, -strandLen * 0.5, 0);
      grassGroup.add(cord);
      // Translucent sea-glass tile / pearl shell droplet
      const drop = new THREE.Mesh(
        i % 2 === 0 ? new THREE.OctahedronGeometry(0.082, 0) : createBeveledCylinder(0.055, 0.082, 0.032, 8),
        i % 2 === 0 ? glassMat : mats.shellPink,
      );
      drop.position.set(hx, -strandLen - 0.06, 0);
      drop.scale.set(0.9, 1.25, 0.45);
      grassGroup.add(drop);
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.034, 7, 6), mats.pearl);
      bead.position.set(hx, -strandLen * 0.46, 0);
      grassGroup.add(bead);
    }
    group.add(grassGroup);
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.05);
    group.add(wetBaseRing);
  } else if (kind === 'sluice_gate') {
    // Timber & stone coastal sluice gate frame with movable gate board (userData.gateBoard)
    const woodMat = registerWetProp(mats.wood, 0.56, 0.72);
    const darkWoodMat = registerWetProp(mats.driftwood, 0.58, 0.68);
    const stoneMat = registerWetProp(mats.rock, 0.54, 0.78);
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xc99c4a, roughness: 0.34, metalness: 0.72 });

    // Twin stone wing piers
    for (const sx of [-0.74, 0.74]) {
      const pier = new THREE.Mesh(createBeveledSandBlock(0.38, 1.18, 0.48, 0.08, 0.03), stoneMat);
      pier.position.set(sx, 0.59, 0);
      pier.castShadow = true;
      pier.receiveShadow = true;
      group.add(pier);
      const post = new THREE.Mesh(createBeveledSandBlock(0.14, 1.62, 0.16, 0.03, 0.015), darkWoodMat);
      post.position.set(sx * 0.8, 0.81, 0);
      post.castShadow = true;
      group.add(post);
    }
    // Overhead beam & winch crank
    const header = new THREE.Mesh(createBeveledSandBlock(1.78, 0.18, 0.24, 0.04, 0.02), darkWoodMat);
    header.position.set(0, 1.62, 0);
    header.castShadow = true;
    group.add(header);
    const crank = new THREE.Mesh(createBeveledCylinder(0.055, 0.055, 0.36, 10), brassMat);
    crank.position.set(0, 1.78, 0);
    crank.rotation.z = Math.PI / 2;
    group.add(crank);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.026, 7, 14), brassMat);
    wheel.position.set(0.24, 1.78, 0);
    wheel.rotation.y = Math.PI / 2;
    group.add(wheel);

    // Movable timber gate plank board (closed = y 0.46, open = y 1.18)
    const gateBoard = new THREE.Group();
    gateBoard.position.set(0, 0.46, 0);
    gateBoard.name = 'sluiceGateBoard';
    for (let i = 0; i < 4; i++) {
      const plank = new THREE.Mesh(createBeveledSandBlock(1.14, 0.2, 0.1, 0.02, 0.01), woodMat);
      plank.position.set(0, -0.3 + i * 0.21, 0);
      plank.castShadow = true;
      gateBoard.add(plank);
    }
    for (const sx of [-0.36, 0.36]) {
      const brace = new THREE.Mesh(createBeveledSandBlock(0.08, 0.86, 0.13, 0.015, 0.008), brassMat);
      brace.position.set(sx, 0.02, 0);
      gateBoard.add(brace);
    }
    group.add(gateBoard);
    group.userData.gateBoard = gateBoard;
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.48);
    group.add(wetBaseRing);
  } else if (kind === 'water_pump') {
    // Coastal brass & timber water pump with spinning paddle rotor & outlet spout
    const woodMat = registerWetProp(mats.wood, 0.56, 0.72);
    const stoneMat = registerWetProp(mats.rock, 0.54, 0.78);
    const brassMat = new THREE.MeshStandardMaterial({ color: 0x3b8f9f, roughness: 0.32, metalness: 0.58 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xd0a250, roughness: 0.32, metalness: 0.72 });

    const plinth = new THREE.Mesh(createBeveledSandBlock(1.18, 0.28, 1.18, 0.1, 0.03), stoneMat);
    plinth.position.set(0, 0.14, 0);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    group.add(plinth);

    const body = new THREE.Mesh(createBeveledCylinder(0.32, 0.38, 0.86, 12), brassMat);
    body.position.set(0, 0.68, 0);
    body.castShadow = true;
    group.add(body);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 7, 14), trimMat);
    collar.position.set(0, 1.02, 0);
    collar.rotation.x = Math.PI / 2;
    group.add(collar);

    // Directional discharge nozzle facing -Z (inland into moats/canals by default)
    const spout = new THREE.Mesh(createBeveledCylinder(0.11, 0.14, 0.76, 10), trimMat);
    spout.position.set(0, 0.74, -0.46);
    spout.rotation.x = Math.PI / 2;
    spout.castShadow = true;
    group.add(spout);

    // Animated water stream glow tip + paddle wheel rotor
    const pumpRotor = new THREE.Group();
    pumpRotor.position.set(0, 1.12, 0);
    pumpRotor.name = 'pumpRotor';
    for (let i = 0; i < 4; i++) {
      const blade = new THREE.Mesh(createBeveledSandBlock(0.76, 0.06, 0.14, 0.015, 0.008), woodMat);
      blade.rotation.y = (i * Math.PI) / 4;
      pumpRotor.add(blade);
    }
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), trimMat);
    pumpRotor.add(cap);
    group.add(pumpRotor);
    group.userData.pumpRotor = pumpRotor;

    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.38);
    group.add(wetBaseRing);
  } else if (kind === 'square_tower') {
    // 02. Square sandcastle tower thumbnail/preview matching reference image
    const bodyH = 1.68;
    const shaft = new THREE.Mesh(createBeveledSandBlock(1.48, bodyH, 1.48, 0.08, 0.04), activeSandMat);
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    group.add(shaft);
    const collar = new THREE.Mesh(createBeveledSandBlock(1.66, 0.24, 1.66, 0.07, 0.03), activeSandDarkMat);
    collar.position.y = bodyH - 0.1;
    collar.castShadow = true;
    collar.receiveShadow = true;
    group.add(collar);
    const mPts: Array<[number, number]> = [
      [-0.64, -0.64], [0, -0.64], [0.64, -0.64],
      [-0.64, 0],                  [0.64, 0],
      [-0.64, 0.64],  [0, 0.64],  [0.64, 0.64],
    ];
    for (const [mx, mz] of mPts) {
      const m = new THREE.Mesh(createBeveledSandBlock(0.32, 0.3, 0.32, 0.03, 0.02), activeSandMat);
      m.position.set(mx, bodyH + 0.12, mz);
      m.castShadow = true;
      group.add(m);
    }
    const door = new THREE.Mesh(createBeveledBox(0.46, 0.72, 0.12), activeSandDarkMat);
    door.position.set(0, 0.36, 0.72);
    group.add(door);
  } else if (kind === 'cone_spire') {
    // 06. Cone spire sandcastle thumbnail/preview matching reference image
    const cone = new THREE.Mesh(createBeveledCone(0.95, 2.05, 24), activeSandMat);
    cone.position.y = 1.02;
    cone.castShadow = true;
    cone.receiveShadow = true;
    group.add(cone);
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
      const barn = new THREE.Mesh(createBeveledCylinder(0.028, 0.052, 0.05, 6), mats.pearl);
      barn.position.set(-0.22 + b * 0.22, 0.24, 0.44 - (b % 2) * 0.08);
      barn.rotation.x = 0.75;
      group.add(barn);
    }
    wetBaseRing = createSoftWetStainMesh(mats.wetRingAlpha, 1.25);
    group.add(wetBaseRing);
  }


  // Seeded proportion variation so repeated organic props/creatures never look copy-pasted
  const organicJitter = ORGANIC_PROPORTION_JITTER[kind];
  if (organicJitter) {
    const uni = 1 + (seededUnit(meltSeed, 11) - 0.5) * organicJitter * 0.8;
    const jx = uni * (1 + (seededUnit(meltSeed, 12) - 0.5) * organicJitter);
    const jy = uni * (1 + (seededUnit(meltSeed, 13) - 0.5) * organicJitter * 1.3);
    const jz = uni * (1 + (seededUnit(meltSeed, 14) - 0.5) * organicJitter);
    for (const child of group.children) {
      if (child === wetBaseRing) continue;
      child.position.x *= jx;
      child.position.y *= jy;
      child.position.z *= jz;
      child.scale.x *= jx;
      child.scale.y *= jy;
      child.scale.z *= jz;
    }
  }

  // Modular progressive destruction parts for non-sand structures (replaces single-mound swap!)
  const destructibleParts: DestructiblePart[] = [];
  const MODULAR_DESTRUCTIBLE_KINDS = new Set<BuildableKind>([
    'brick_house', 'brick_wall', 'stone_chapel', 'stone_wall', 'ruin_column',
    'wood_cabin', 'wood_wall', 'earth_house', 'boardwalk', 'pier_deck',
    'mini_lighthouse', 'lifeguard_tower', 'beach_cabana', 'umbrella',
    'beach_chair', 'crates_barrels', 'stone_lantern', 'tiki_torch', 'campfire',
  ]);
  if (MODULAR_DESTRUCTIBLE_KINDS.has(kind)) {
    group.updateMatrixWorld(true);
    const totalBox = new THREE.Box3();
    const childBox = new THREE.Box3();
    const candidateEntries: Array<{ obj: THREE.Object3D; box: THREE.Box3 }> = [];
    for (const child of group.children) {
      if (child === wetBaseRing || child === beamPivot || child === flagMesh || child === grassGroup) continue;
      if (glowHalos.includes(child as THREE.Sprite)) continue;
      if (flameMeshes.includes(child)) continue;
      if ((child as THREE.Light).isLight) continue;
      let hasSolidMesh = false;
      child.traverse((o) => {
        if ((o as THREE.Mesh).isMesh && (o as THREE.Mesh).material !== mats.hiddenProxy) hasSolidMesh = true;
      });
      if (!hasSolidMesh) continue;
      childBox.setFromObject(child);
      if (childBox.isEmpty()) continue;
      totalBox.union(childBox);
      candidateEntries.push({ obj: child, box: childBox.clone() });
    }
    const baseMinY = totalBox.isEmpty() ? 0 : totalBox.min.y;
    const totalH = Math.max(0.45, totalBox.isEmpty() ? 1 : totalBox.max.y - baseMinY);
    const isWalk = kind === 'boardwalk' || kind === 'pier_deck';
    const centerVec = new THREE.Vector3();
    const sizeVec = new THREE.Vector3();
    candidateEntries.forEach(({ obj, box }, idx) => {
      box.getCenter(centerVec);
      box.getSize(sizeVec);
      const relTop = (box.max.y - baseMinY) / totalH;
      const relBot = (box.min.y - baseMinY) / totalH;
      const relMid = (centerVec.y - baseMinY) / totalH;
      const s1 = seededUnit(meltSeed + idx * 1.37, 17);
      const s2 = seededUnit(meltSeed + idx * 2.13, 31);
      const s3 = seededUnit(meltSeed + idx * 0.79, 43);
      const radLen = Math.hypot(centerVec.x, centerVec.z);
      const dirX = radLen > 0.08 ? centerVec.x / radLen : (s1 - 0.5) * 1.8;
      const dirZ = radLen > 0.08 ? centerVec.z / radLen : (s2 - 0.5) * 1.8;

      // Keep wide flat bottom plinth/foundation anchored unless this is a boardwalk/deck plank
      if (!isWalk && relBot < 0.08 && relTop < 0.28 && Math.max(sizeVec.x, sizeVec.z) > 0.95) {
        return;
      }

      let partKind: DestructiblePart['kind'] = 'wall';
      let threshold = 0.52;
      let fallDist = 0.18;
      let tiltAmount = 0.28;
      if (isWalk) {
        partKind = sizeVec.y > sizeVec.x * 2 && sizeVec.y > sizeVec.z * 2 ? 'pole' : 'plank';
        threshold = 0.16 + s1 * 0.62;
        fallDist = partKind === 'plank' ? 0.05 + s2 * 0.09 : 0.08 + s2 * 0.14;
        tiltAmount = (s3 > 0.5 ? 1 : -1) * (partKind === 'plank' ? 0.14 + s2 * 0.34 : 0.28 + s2 * 0.45);
      } else if (relMid > 0.64 || relTop > 0.84) {
        partKind = 'roof';
        threshold = 0.28 + s1 * 0.24;
        fallDist = Math.max(0.28, (box.min.y - baseMinY) * (0.48 + s2 * 0.38));
        tiltAmount = (s3 > 0.5 ? 1 : -1) * (0.38 + s2 * 0.55);
      } else if (Math.max(sizeVec.x, sizeVec.z) < 0.52 && sizeVec.y > 0.55) {
        partKind = 'pole';
        threshold = 0.24 + s1 * 0.32;
        fallDist = Math.max(0.08, (box.min.y - baseMinY) * 0.35);
        tiltAmount = (s3 > 0.5 ? 1 : -1) * (0.35 + s2 * 0.68);
      } else if (radLen > 0.52 && Math.min(sizeVec.x, sizeVec.z) < 0.28) {
        partKind = 'trim';
        threshold = 0.16 + s1 * 0.28;
        fallDist = Math.max(0.14, (box.min.y - baseMinY) * (0.55 + s2 * 0.32));
        tiltAmount = (s3 > 0.5 ? 1 : -1) * (0.55 + s2 * 0.72);
      } else {
        partKind = 'wall';
        threshold = 0.50 + s1 * 0.30;
        fallDist = Math.max(0.06, (box.min.y - baseMinY) * 0.28);
        tiltAmount = (s3 > 0.5 ? 1 : -1) * (0.14 + s2 * 0.26);
      }

      destructibleParts.push({
        obj,
        basePos: obj.position.clone(),
        baseRot: obj.rotation.clone(),
        baseScale: obj.scale.clone(),
        threshold,
        kind: partKind,
        fallDirX: dirX,
        fallDirZ: dirZ,
        fallDist,
        tiltAxis: Math.abs(dirZ) > Math.abs(dirX) ? 'x' : 'z',
        tiltAmount,
        seed: meltSeed + idx * 3.17,
      });
    });
  }

  applyMicroDetail(group);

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
    glowHalos: glowHalos.length > 0 ? glowHalos : undefined,
    flameMeshes: flameMeshes.length > 0 ? flameMeshes : undefined,
    beamPivot,
    wetSandMat,
    wetSandDarkMat,
    wetUniforms,
    wetMaterials: wetMaterials.length > 0 ? wetMaterials : undefined,
    wetBaseRing,
    meltAttachments: meltAttachments.length > 0 ? meltAttachments : undefined,
    destructibleParts: destructibleParts.length > 0 ? destructibleParts : undefined,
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
  // Inner rig carries per-crab proportion variation (engine drives the outer group scale every frame)
  const rig = new THREE.Group();
  group.add(rig);
  const rand = Math.random;
  const baseShellMat =
    kind === 'king' ? mats.crabKingShell : kind === 'claw' ? mats.crabClawShell : mats.crabScoutShell;
  const shellMat = baseShellMat.clone();
  shellMat.color.offsetHSL((rand() - 0.5) * 0.03, (rand() - 0.5) * 0.1, (rand() - 0.5) * 0.07);
  shellMat.vertexColors = true;
  applyFaunaFresnelRim(shellMat, 0xffe2be, 0.24, 2.5);
  const baseHex = shellMat.color.getHex();
  const wetHex = shellMat.color.clone().multiplyScalar(0.68).getHex();
  const baseRoughness = shellMat.roughness;
  const tipMat = shellMat.clone();
  tipMat.vertexColors = false;
  tipMat.color.multiplyScalar(0.26);
  tipMat.roughness = 0.26;
  const jointMat = shellMat.clone();
  jointMat.vertexColors = false;
  jointMat.color.lerp(new THREE.Color(0xf2d6b0), 0.38);
  jointMat.roughness = 0.74;
  const scale = kind === 'king' ? 1.52 : kind === 'claw' ? 1.15 : 0.85;

  // --- Carapace: wide shoulders, serrated front margin, H-shaped grooves & raised tubercles ---
  const carGeo = new THREE.SphereGeometry(0.46, 44, 30);
  const cp = carGeo.attributes.position as THREE.BufferAttribute;
  const tubercles: THREE.Vector3[] = [];
  for (let i = 0; i < 26; i++) {
    const a = rand() * Math.PI * 2;
    const rr = 0.12 + rand() * 0.26;
    tubercles.push(new THREE.Vector3(Math.cos(a) * rr * 1.28, 0, Math.sin(a) * rr * 0.92));
  }
  const tmp = new THREE.Vector3();
  for (let i = 0; i < cp.count; i++) {
    const x = cp.getX(i);
    let y = cp.getY(i);
    const z = cp.getZ(i);
    const ang = Math.atan2(z, x);
    const equator = 1 - Math.min(1, Math.abs(y) / 0.12);
    // Anterolateral teeth along the front half of the rim
    const teeth = z < 0.02 ? Math.max(0, Math.sin(ang * 18)) ** 3 * 0.05 * equator : 0;
    const shoulder = Math.max(0, Math.abs(x) - 0.18) * 0.12 * (z < 0 ? 1 : 0.4);
    let nx = x * 1.28 + Math.sign(x) * (teeth + shoulder);
    let nz = z * 0.92 - (z < -0.3 ? teeth * 0.5 : 0);
    if (y < 0) y *= 0.62;
    let ny = y * 0.52;
    if (y > 0) {
      // Gastric/cardiac groove pattern
      const grooveL = Math.exp(-((Math.abs(x) - 0.15) ** 2) * 900) * (z < 0.2 ? 1 : 0.3);
      const grooveT = Math.exp(-((z - 0.08) ** 2) * 700) * (Math.abs(x) < 0.3 ? 1 : 0);
      ny -= (grooveL + grooveT) * 0.018;
      for (const tb of tubercles) {
        tmp.set(nx - tb.x, 0, nz - tb.z);
        ny += Math.exp(-tmp.lengthSq() * 900) * 0.014;
      }
      // Frontal notch between eyes
      ny -= Math.exp(-(x * x) * 260) * Math.max(0, -z - 0.32) * 0.18;
    }
    if (z < -0.36 && Math.abs(x) < 0.12) nz += (0.12 - Math.abs(x)) * 0.25;
    nx *= 1;
    cp.setXYZ(i, nx, ny, nz);
  }
  carGeo.computeVertexNormals();
  // Neutral warm-AO vertex gradient multiplies cleanly with dynamic shellMat.color wetness tinting
  applyVerticalVertexGradient(carGeo, 0x7d5e54, 0xffffff, {
    edgeHex: 0x9e7d70,
    edgeStrength: 0.26,
    noiseAmp: 0.045,
    noiseFreq: 14,
    seed: rand() * 10,
  });
  const body = new THREE.Mesh(carGeo, shellMat);
  body.position.y = 0.34;
  body.castShadow = true;
  body.receiveShadow = true;
  rig.add(body);

  // Raised shell lip separating carapace from underside (bevelled silhouette edge)
  const lipGeo = new THREE.TorusGeometry(0.455, 0.024, 8, 56);
  lipGeo.rotateX(Math.PI / 2);
  lipGeo.scale(1.28, 1, 0.92);
  applyVerticalVertexGradient(lipGeo, 0x785c52, 0xe8d9d2, { noiseAmp: 0.02 });
  const lip = new THREE.Mesh(lipGeo, shellMat);
  lip.position.y = 0.335;
  lip.castShadow = true;
  rig.add(lip);

  const bellyGeo = new THREE.SphereGeometry(0.4, 22, 14);
  bellyGeo.scale(1.16, 0.3, 0.82);
  const belly = new THREE.Mesh(bellyGeo, mats.crabBelly);
  belly.position.y = 0.24;
  rig.add(belly);
  // Sculpted curved abdominal apron plates on the underside (replaces raw box plates)
  for (let s = 0; s < 4; s++) {
    const pw = 0.13 - s * 0.02;
    const pShape = new THREE.Shape();
    pShape.moveTo(-pw, 0);
    pShape.quadraticCurveTo(0, 0.042, pw, 0);
    pShape.quadraticCurveTo(0, -0.028, -pw, 0);
    pShape.closePath();
    const plateGeo = new THREE.ExtrudeGeometry(pShape, { depth: 0.024, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.005, bevelSegments: 1 });
    plateGeo.rotateX(Math.PI / 2);
    const plate = new THREE.Mesh(plateGeo, mats.crabBelly);
    plate.position.set(0, 0.16, 0.055 + s * 0.072);
    rig.add(plate);
  }

  // Sculpted organic curved mouthparts (maxillipeds) under the front margin
  const mpShape = new THREE.Shape();
  mpShape.moveTo(-0.042, -0.032);
  mpShape.quadraticCurveTo(-0.05, 0.03, 0, 0.036);
  mpShape.quadraticCurveTo(0.05, 0.03, 0.042, -0.032);
  mpShape.quadraticCurveTo(0, -0.022, -0.042, -0.032);
  mpShape.closePath();
  const mpGeo = new THREE.ExtrudeGeometry(mpShape, { depth: 0.026, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1 });
  for (const sx of [-1, 1]) {
    const mp = new THREE.Mesh(mpGeo, jointMat);
    mp.position.set(sx * 0.052, 0.27, -0.415);
    mp.rotation.x = 0.3;
    mp.rotation.y = sx * -0.18;
    rig.add(mp);
  }

  // --- Eyes: socket ring, stalk, glossy eyeball with pupil & specular glint ---
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const sx of [-0.18, 0.18]) {
    const socketGeo = new THREE.TorusGeometry(0.045, 0.016, 8, 16);
    applyVerticalVertexGradient(socketGeo, 0x82655a, 0xf2e8e2);
    const socket = new THREE.Mesh(socketGeo, shellMat);
    socket.position.set(sx * 0.95, 0.47, -0.27);
    socket.rotation.x = Math.PI / 2 - 0.4;
    rig.add(socket);
    const stalk = new THREE.Mesh(
      createTaperedTubeGeo(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(sx * 0.95, 0.46, -0.25),
          new THREE.Vector3(sx * 0.98, 0.55, -0.3),
          new THREE.Vector3(sx, 0.62, -0.32),
        ]),
        8,
        (t) => THREE.MathUtils.lerp(0.036, 0.026, t) * (1 + Math.sin(t * Math.PI * 3) * 0.08),
        8,
      ),
      jointMat,
    );
    rig.add(stalk);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 12), mats.crabEyeWhite);
    eye.position.set(sx, 0.67, -0.33);
    rig.add(eye);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), mats.crabPupil);
    pupil.position.set(sx * 1.02, 0.672, -0.38);
    pupil.scale.set(1, 1.15, 0.7);
    rig.add(pupil);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), glintMat);
    glint.position.set(sx * 1.02 + 0.012, 0.688, -0.403);
    rig.add(glint);
    // Short antenna between the eye stalks
    const ant = new THREE.Mesh(
      createTaperedTubeGeo(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(sx * 0.35, 0.42, -0.4),
          new THREE.Vector3(sx * 0.55, 0.5, -0.5),
          new THREE.Vector3(sx * 0.9, 0.52, -0.56),
        ]),
        8,
        (t) => THREE.MathUtils.lerp(0.012, 0.003, t),
        5,
      ),
      tipMat,
    );
    rig.add(ant);
  }

  // Sculpted royal pointed crown for King Crab
  if (kind === 'king') {
    const crownGroup = new THREE.Group();
    crownGroup.position.set(0, 0.58, -0.05);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 10, 28), mats.gold);
    band.rotation.x = Math.PI / 2;
    crownGroup.add(band);
    const innerBand = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.016, 6, 28), mats.brass);
    innerBand.rotation.x = Math.PI / 2;
    innerBand.position.y = 0.05;
    crownGroup.add(innerBand);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const point = new THREE.Mesh(createBeveledCone(0.056, 0.19, 8), mats.gold);
      point.position.set(Math.cos(a) * 0.22, 0.1, Math.sin(a) * 0.22);
      point.rotation.z = -Math.cos(a) * 0.18;
      point.rotation.x = Math.sin(a) * 0.18;
      crownGroup.add(point);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), mats.pearl);
      ball.position.set(Math.cos(a) * 0.24, 0.2, Math.sin(a) * 0.24);
      crownGroup.add(ball);
      const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.03, 0), mats.coralRed);
      jewel.position.set(Math.cos(a) * 0.262, 0.02, Math.sin(a) * 0.262);
      crownGroup.add(jewel);
    }
    rig.add(crownGroup);
  }

  // --- Chelipeds: merus, carpus knuckle, ridged palm, toothed fingers with dark tips ---
  const claws: THREE.Group[] = [];
  const majorSide = rand() < 0.5 ? -1 : 1;
  const majorBoost = 1 + (kind === 'claw' ? 0.22 : 0.1) + rand() * 0.14;
  for (const side of [-1, 1]) {
    const cs = (kind === 'claw' ? 1.28 : 1.0) * (side === majorSide ? majorBoost : 0.94);
    const cGroup = new THREE.Group();
    cGroup.position.set(side * 0.52, 0.31, -0.22);
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(side * 0.18, 0.02, -0.06),
      new THREE.Vector3(side * 0.24, 0.08, -0.24),
    ]);
    const armGeo = createTaperedTubeGeo(armCurve, 12, (t, a) => THREE.MathUtils.lerp(0.06, 0.076, t) * (1 + Math.max(0, Math.sin(a)) * 0.18), 10);
    applyVerticalVertexGradient(armGeo, 0x7c5f55, 0xffffff, { noiseAmp: 0.03 });
    const arm = new THREE.Mesh(armGeo, shellMat);
    arm.castShadow = true;
    cGroup.add(arm);
    const knuckle = new THREE.Mesh(new THREE.SphereGeometry(0.07 * cs, 12, 10), jointMat);
    knuckle.position.set(side * 0.23, 0.08, -0.22);
    cGroup.add(knuckle);

    const palmGeo = new THREE.SphereGeometry(0.145 * cs, 20, 14);
    const pp = palmGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pp.count; i++) {
      const y = pp.getY(i);
      const z = pp.getZ(i);
      // Dorsal ridge + slight flattening of the inner face
      const ridge = Math.exp(-(pp.getX(i) ** 2) * 600) * Math.max(0, y) * 0.35;
      pp.setY(i, y + ridge);
      pp.setZ(i, z * (1 + Math.max(0, -z) * 0.6));
    }
    palmGeo.computeVertexNormals();
    applyVerticalVertexGradient(palmGeo, 0x7a5c52, 0xffffff, { noiseAmp: 0.045 });
    const palm = new THREE.Mesh(palmGeo, shellMat);
    palm.scale.set(0.95, 0.72, 1.18);
    palm.position.set(side * 0.22, 0.1, -0.3);
    palm.castShadow = true;
    cGroup.add(palm);
    for (let k = 0; k < 4; k++) {
      const spike = new THREE.Mesh(createBeveledCone(0.016 * cs, 0.05 * cs, 6), tipMat);
      spike.position.set(side * 0.22, 0.1 + 0.1 * cs, -0.38 + k * 0.05 * cs);
      spike.rotation.x = -0.4;
      cGroup.add(spike);
    }

    const makeFinger = (pts: THREE.Vector3[], r0: number) => {
      const curve = new THREE.CatmullRomCurve3(pts);
      const fingerGeo = createTaperedTubeGeo(curve, 10, (t) => THREE.MathUtils.lerp(r0 * cs, 0.012, t ** 0.85), 9);
      applyVerticalVertexGradient(fingerGeo, 0x806156, 0xfaf2ee, { noiseAmp: 0.025 });
      const finger = new THREE.Mesh(fingerGeo, shellMat);
      finger.castShadow = true;
      cGroup.add(finger);
      const tip = new THREE.Mesh(
        createTaperedTubeGeo(
          new THREE.CatmullRomCurve3([curve.getPointAt(0.72), curve.getPointAt(0.88), curve.getPointAt(1)]),
          6,
          (t) => THREE.MathUtils.lerp(r0 * cs * 0.36, 0.008, t),
          7,
        ),
        tipMat,
      );
      cGroup.add(tip);
      for (let k = 1; k <= 3; k++) {
        const p = curve.getPointAt(0.18 + k * 0.15);
        const tooth = new THREE.Mesh(createBeveledCone(0.012 * cs, 0.03 * cs, 5), jointMat);
        tooth.position.copy(p);
        tooth.position.y += pts[0].y > 0.1 ? -0.026 * cs : 0.022 * cs;
        tooth.rotation.x = pts[0].y > 0.1 ? Math.PI : 0;
        cGroup.add(tooth);
      }
    };
    makeFinger(
      [
        new THREE.Vector3(side * 0.22, 0.125, -0.36),
        new THREE.Vector3(side * 0.18, 0.165, -0.49 * (0.9 + cs * 0.1)),
        new THREE.Vector3(side * 0.09, 0.12, -0.58 * (0.9 + cs * 0.1)),
      ],
      0.06,
    );
    makeFinger(
      [
        new THREE.Vector3(side * 0.22, 0.062, -0.36),
        new THREE.Vector3(side * 0.16, 0.05, -0.47 * (0.9 + cs * 0.1)),
        new THREE.Vector3(side * 0.08, 0.082, -0.55 * (0.9 + cs * 0.1)),
      ],
      0.05,
    );

    rig.add(cGroup);
    claws.push(cGroup);
  }

  // --- 4 pairs of walking legs: merus / carpus / dactyl with knuckles, hip-pivoted ---
  const legs: THREE.Mesh[] = [];
  const legLen = 1 + (rand() - 0.5) * 0.16;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const zOff = -0.12 + i * 0.16;
      const splay = (i - 1.5) * 0.1;
      const hip = new THREE.Vector3(side * 0.44, 0.27, zOff);
      const knee = new THREE.Vector3(side * 0.3 * legLen, 0.1, splay * 0.6);
      const ankle = knee.clone().add(new THREE.Vector3(side * 0.16 * legLen, -0.12, splay * 0.5));
      const toe = ankle.clone().add(new THREE.Vector3(side * 0.08 * legLen, -0.17, splay * 0.3));
      const thick = 1 - i * 0.06;

      const merusGeo = createTaperedTubeGeo(
        new THREE.CatmullRomCurve3([new THREE.Vector3(), knee.clone().multiplyScalar(0.5).add(new THREE.Vector3(0, 0.04, 0)), knee]),
        10,
        (t, a) => THREE.MathUtils.lerp(0.046, 0.036, t) * thick * (1 + Math.max(0, Math.sin(a)) * 0.15),
        8,
      );
      applyVerticalVertexGradient(merusGeo, 0x82655a, 0xf7efe9);
      const merus = new THREE.Mesh(merusGeo, shellMat);
      merus.position.copy(hip);
      merus.castShadow = true;
      const kneeBall = new THREE.Mesh(new THREE.SphereGeometry(0.036 * thick, 10, 8), jointMat);
      kneeBall.position.copy(knee);
      merus.add(kneeBall);
      const carpusGeo = createTaperedTubeGeo(new THREE.CatmullRomCurve3([knee, knee.clone().lerp(ankle, 0.5).add(new THREE.Vector3(0, 0.01, 0)), ankle]), 8, () => 0.03 * thick, 8);
      applyVerticalVertexGradient(carpusGeo, 0x806358, 0xf4ece6);
      const carpus = new THREE.Mesh(carpusGeo, shellMat);
      carpus.castShadow = true;
      merus.add(carpus);
      const ankleBall = new THREE.Mesh(new THREE.SphereGeometry(0.028 * thick, 8, 8), jointMat);
      ankleBall.position.copy(ankle);
      merus.add(ankleBall);
      const dactylGeo = createTaperedTubeGeo(new THREE.CatmullRomCurve3([ankle, ankle.clone().lerp(toe, 0.5).add(new THREE.Vector3(side * 0.01, 0, 0)), toe]), 8, (t) => THREE.MathUtils.lerp(0.026, 0.005, t) * thick, 7);
      applyVerticalVertexGradient(dactylGeo, 0x76584e, 0xe8ddd6);
      const dactyl = new THREE.Mesh(dactylGeo, shellMat);
      dactyl.castShadow = true;
      merus.add(dactyl);
      const claw = new THREE.Mesh(
        createTaperedTubeGeo(new THREE.CatmullRomCurve3([ankle.clone().lerp(toe, 0.6), ankle.clone().lerp(toe, 0.8), toe]), 4, (t) => THREE.MathUtils.lerp(0.014, 0.004, t) * thick, 6),
        tipMat,
      );
      merus.add(claw);
      rig.add(merus);
      legs.push(merus);
    }
  }

  rig.scale.set(1 + (rand() - 0.5) * 0.12, 1 + (rand() - 0.5) * 0.18, 1 + (rand() - 0.5) * 0.1);
  group.scale.setScalar(scale);
  applyMicroDetail(group);
  return { group, claws, legs, shellMat, baseHex, wetHex, baseRoughness };
}

// Collectible Coastal Treasures
export function createCollectibleMesh(
  kind: CollectibleKind,
  mats: SharedMaterials,
): THREE.Group {
  const g = new THREE.Group();
  if (kind === 'coin') {
    const disc = new THREE.Mesh(createBeveledCylinder(0.38, 0.38, 0.11, 20), mats.gold);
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
    const starMat = applyFaunaFresnelRim(
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.24, metalness: 0.18 }),
      0xfff0c0,
      0.3,
      2.4,
    );
    const star = new THREE.Mesh(
      createSculptedStarfishGeo(0.56, 0.15, 7, 0xb87616, 0xf6c945, 0xfff0a3),
      starMat,
    );
    star.rotation.x = Math.PI / 2 - 0.18;
    star.position.y = 0.56;
    star.castShadow = true;
    g.add(star);
  } else {
    const body = new THREE.Mesh(createBeveledCylinder(0.24, 0.28, 0.62, 14), mats.glassBottle);
    body.position.y = 0.46;
    g.add(body);
    const neck = new THREE.Mesh(createBeveledCylinder(0.1, 0.16, 0.26, 12), mats.glassBottle);
    neck.position.y = 0.88;
    g.add(neck);
    const cork = new THREE.Mesh(createBeveledCylinder(0.1, 0.08, 0.14, 10), mats.wood);
    cork.position.y = 1.04;
    g.add(cork);
    const scroll = new THREE.Mesh(createBeveledCylinder(0.08, 0.08, 0.42, 8), mats.sandCastle);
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

export function createPalmTree(mats: SharedMaterials, scale = 1, blossom = false, seed = 0): PalmVisual {
  void blossom;
  const sRand = (n: number) => Math.abs(Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453) % 1;
  const leanX = 0.92 + sRand(1) * 0.52;
  const leanZ = (sRand(2) - 0.5) * 0.55;
  const height = 4.15 + sRand(3) * 0.85;

  const group = new THREE.Group();
  const wetMaterials: WetPropMaterial[] = [];
  const trackWet = (base: THREE.MeshStandardMaterial, factor: number, wetRough: number, tint = 0) => {
    const mat = base.clone();
    if (tint !== 0) mat.color.offsetHSL(tint * 0.025, tint * 0.05, tint * 0.04);
    wetMaterials.push({
      mat,
      baseHex: mat.color.getHex(),
      wetHex: mat.color.clone().multiplyScalar(factor).getHex(),
      baseRoughness: mat.roughness,
      wetRoughness: wetRough,
    });
    return mat;
  };
  const trunkMat = trackWet(mats.wood, 0.52, 0.72, (sRand(4) - 0.5) * 0.6);
  const ringMat = trackWet(mats.sandDark, 0.56, 0.78);
  const frondMat = trackWet(mats.palmFrondMat, 0.62, 0.42, (sRand(5) - 0.5) * 0.7);
  const rachisMat = trackWet(mats.foliage, 0.58, 0.48);

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(leanX * 0.28, height * 0.34, leanZ * 0.22),
    new THREE.Vector3(leanX * 0.66, height * 0.68, leanZ * 0.65),
    new THREE.Vector3(leanX, height, leanZ),
  ]);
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
    const flare = t < 0.18 ? Math.pow((0.18 - t) / 0.18, 1.6) * 0.16 : 0;
    const ringWave = Math.sin(t * Math.PI * 18) * 0.017;
    const radius = THREE.MathUtils.lerp(0.245, 0.112, Math.pow(t, 0.85)) + flare + ringWave;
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

  // Flared surface buttress roots gripping sand
  for (let r = 0; r < 5; r++) {
    const ra = (r / 5) * Math.PI * 2 + 0.35 + sRand(10 + r) * 0.25;
    const rl = 0.52 + sRand(15 + r) * 0.16;
    const rootCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(ra) * 0.15, 0.26, Math.sin(ra) * 0.15),
      new THREE.Vector3(Math.cos(ra) * (rl * 0.62), 0.08, Math.sin(ra) * (rl * 0.62)),
      new THREE.Vector3(Math.cos(ra) * rl, -0.04, Math.sin(ra) * rl),
    ]);
    const root = new THREE.Mesh(createTaperedTubeGeo(rootCurve, 7, (t) => THREE.MathUtils.lerp(0.064, 0.018, t), 7), trunkMat);
    root.castShadow = true;
    root.receiveShadow = true;
    group.add(root);
  }

  // Fibrous bark collar rings tapering upward along trunk
  for (let i = 1; i <= 8; i++) {
    const t = i / 9;
    const pt = curve.getPoint(t);
    const r = THREE.MathUtils.lerp(0.24, 0.12, Math.pow(t, 0.85)) + 0.012;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 7, 14), ringMat);
    ring.position.copy(pt);
    ring.rotation.x = Math.PI / 2 - 0.14;
    group.add(ring);
  }

  const tip = curve.getPoint(1);
  const crown = new THREE.Group();
  crown.position.copy(tip);
  group.add(crown);

  // Cluster of coconuts with woody stems
  const nutCount = 4 + (Math.floor(sRand(20) * 2) % 2);
  for (let c = 0; c < nutCount; c++) {
    const a = (c / nutCount) * Math.PI * 2 + 0.25;
    const stalk = new THREE.Mesh(createBeveledCylinder(0.012, 0.015, 0.14, 6), rachisMat);
    stalk.position.set(Math.cos(a) * 0.16, -0.06, Math.sin(a) * 0.16);
    stalk.rotation.z = -Math.cos(a) * 0.55;
    stalk.rotation.x = Math.sin(a) * 0.55;
    crown.add(stalk);
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.145 + sRand(30 + c) * 0.02, 12, 10), ringMat);
    nut.scale.set(0.92, 1.08, 0.92);
    nut.position.set(Math.cos(a) * 0.22, -0.15 - (c % 2) * 0.04, Math.sin(a) * 0.22);
    nut.castShadow = true;
    crown.add(nut);
  }

  const fronds: THREE.Group[] = [];
  const frondGeo = createCurvedPalmFrondGeo(2.78, 1.34);
  // Sculpted curved woody midrib spine for close-up micro-detail
  const ribCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.9, 0.34, 0),
    new THREE.Vector3(1.85, 0.22, 0),
    new THREE.Vector3(2.65, -0.45, 0),
  ]);
  const ribGeo = createTaperedTubeGeo(ribCurve, 10, (t) => THREE.MathUtils.lerp(0.036, 0.008, t), 5);
  const tiers: Array<{ count: number; pitch: number; yOff: number; scale: number; phase: number }> = [
    { count: 4, pitch: 0.44, yOff: 0.2, scale: 0.72, phase: 0.7 + sRand(40) * 0.5 },
    { count: 5, pitch: 0.16, yOff: 0.08, scale: 0.96, phase: 0.35 + sRand(41) * 0.4 },
    { count: 6, pitch: -0.12, yOff: -0.05, scale: 1.08, phase: sRand(42) * 0.35 },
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

      const rib = new THREE.Mesh(ribGeo, rachisMat);
      rib.scale.setScalar(tier.scale);
      pivot.add(rib);

      crown.add(pivot);
      fronds.push(pivot);
    }
  });

  group.scale.setScalar(scale * (0.94 + sRand(45) * 0.14));
  return { group, crown, fronds, wetMaterials };
}

// Coastal Shrub with tapered woody branches, layered alpha-cutout leaf cards & tiny coastal buds
export function createCoastalShrubMesh(
  mats: SharedMaterials,
  scale = 1,
  seed = 0,
): { group: THREE.Group; wetMaterials: WetPropMaterial[]; snowMeshes: THREE.Mesh[] } {
  const sRand = (n: number) => Math.abs(Math.sin(seed * 19.31 + n * 41.73) * 19843.21) % 1;
  const g = new THREE.Group();
  const wetMaterials: WetPropMaterial[] = [];
  const snowMeshes: THREE.Mesh[] = [];
  const trackWet = (base: THREE.MeshStandardMaterial, factor: number, wetRough: number, tint = 0) => {
    const mat = base.clone();
    if (tint !== 0) mat.color.offsetHSL(tint * 0.03, tint * 0.06, tint * 0.04);
    wetMaterials.push({
      mat,
      baseHex: mat.color.getHex(),
      wetHex: mat.color.clone().multiplyScalar(factor).getHex(),
      baseRoughness: mat.roughness,
      wetRoughness: wetRough,
    });
    return mat;
  };
  const twigMat = trackWet(mats.wood, 0.52, 0.72);
  const leafMat = trackWet(mats.shrubLeafMat, 0.62, 0.44, (sRand(1) - 0.5) * 0.7);
  const berryMat = new THREE.MeshStandardMaterial({ color: 0xe2725b, roughness: 0.42 });

  const cardGeo = new THREE.PlaneGeometry(1.18, 1.06, 2, 2);
  const pos = cardGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, -(x * x + y * y) * 0.3);
  }
  cardGeo.computeVertexNormals();

  // Branching tapered woody skeleton
  for (let b = 0; b < 4; b++) {
    const a = (b / 4) * Math.PI * 2 + sRand(2 + b) * 0.3;
    const twigCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(Math.cos(a) * 0.2, 0.26, Math.sin(a) * 0.2),
      new THREE.Vector3(Math.cos(a) * 0.44, 0.48 + sRand(6 + b) * 0.1, Math.sin(a) * 0.44),
    ]);
    const twig = new THREE.Mesh(
      createTaperedTubeGeo(twigCurve, 7, (t) => THREE.MathUtils.lerp(0.052, 0.015, t), 6),
      twigMat,
    );
    twig.castShadow = true;
    g.add(twig);
  }

  // 7 overlapping soft angled leaf cluster cards with varied scale
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.25 + sRand(10 + i) * 0.3;
    const card = new THREE.Mesh(cardGeo, leafMat);
    const rad = i < 5 ? 0.32 + sRand(20 + i) * 0.1 : 0.08;
    const y = i < 5 ? 0.4 + sRand(30 + i) * 0.08 : 0.64;
    card.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
    card.rotation.set(-0.35 + (i % 2) * 0.28, a, (i % 3 - 1) * 0.18);
    card.scale.setScalar(0.8 + sRand(40 + i) * 0.28);
    card.castShadow = true;
    card.receiveShadow = true;
    g.add(card);
    if (i < 3) {
      const berry = new THREE.Mesh(new THREE.SphereGeometry(0.036, 7, 6), berryMat);
      berry.position.set(Math.cos(a + 0.2) * (rad + 0.18), y + 0.08, Math.sin(a + 0.2) * (rad + 0.18));
      g.add(berry);
    }
  }
  const topCap = new THREE.Mesh(cardGeo, leafMat);
  topCap.position.set(0, 0.66, 0);
  topCap.rotation.set(-Math.PI / 2 + 0.18, 0.5, 0);
  topCap.scale.setScalar(0.95);
  topCap.castShadow = true;
  topCap.receiveShadow = true;
  g.add(topCap);

  // Two low slope-hugging foliage skirts so shrubs nestle organically against dunes & masonry walls
  for (let l = 0; l < 2; l++) {
    const la = sRand(50 + l) * Math.PI * 2 + l * Math.PI * 0.92;
    const lowCard = new THREE.Mesh(cardGeo, leafMat);
    lowCard.position.set(Math.cos(la) * 0.34, 0.17 + sRand(55 + l) * 0.05, Math.sin(la) * 0.34);
    lowCard.rotation.set(-0.98, la, (l === 0 ? 1 : -1) * 0.16);
    lowCard.scale.setScalar(0.92 + sRand(58 + l) * 0.18);
    lowCard.castShadow = true;
    lowCard.receiveShadow = true;
    g.add(lowCard);
  }

  // Organic sculpted sand/root mound anchoring shrub into sloped terrain (shares sandCastle for live palette sync)
  const rootMound = new THREE.Mesh(
    createSmoothRockGeo(0.56, 73),
    mats.sandCastle,
  );
  rootMound.scale.set(1.24, 0.34, 1.18);
  rootMound.position.y = -0.02;
  rootMound.receiveShadow = true;
  rootMound.castShadow = true;
  g.add(rootMound);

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
      new THREE.Vector3(-0.42, 0.06, 0.06),
      new THREE.Vector3(-0.08, 0.095, -0.04),
      new THREE.Vector3(0.38, 0.06, 0.05),
    ]);
    const stick = new THREE.Mesh(createTaperedTubeGeo(curve, 12, (t) => 0.068 - t * 0.025, 8), mat);
    stick.castShadow = true;
    stick.receiveShadow = true;
    g.add(stick);
    // Natural forked twig stub
    const fork = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.06, 0.08, -0.03),
      new THREE.Vector3(0.12, 0.14, -0.18),
      new THREE.Vector3(0.24, 0.17, -0.24),
    ]);
    const stub = new THREE.Mesh(createTaperedTubeGeo(fork, 6, (t) => 0.034 - t * 0.02, 6), mat);
    stub.castShadow = true;
    g.add(stub);
  } else {
    mat = (seed % 2 === 0 ? mats.shellPink : mats.pearl).clone();
    wetFactor = 0.68;
    wetRoughness = 0.28;
    const isSpiral = seed % 3 === 0;
    const sh = new THREE.Mesh(
      isSpiral ? createSpiralShellGeo(0.14, 2.0, 7) : createScallopedValveGeo(0.18, 9, 0.42),
      mat,
    );
    sh.position.y = isSpiral ? 0.05 : 0.035;
    sh.rotation.set(isSpiral ? 1.0 : Math.PI * 0.46, seed * 0.9, isSpiral ? 0.38 : 0);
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
  const bodyMat = applyFaunaFresnelRim(
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.84, metalness: 0.0 }),
    0xfff5e2,
    0.2,
    2.6,
  );
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x11171f, roughness: 0.08 });
  const redTipMat = new THREE.MeshStandardMaterial({ color: 0xd93c32, roughness: 0.36 });

  // Continuous streamlined teardrop seagull torso via LatheGeometry with AO vertex gradient
  const torsoPts = [
    new THREE.Vector2(0.008, -0.3),
    new THREE.Vector2(0.048, -0.22),
    new THREE.Vector2(0.106, -0.06),
    new THREE.Vector2(0.12, 0.1),
    new THREE.Vector2(0.088, 0.24),
    new THREE.Vector2(0.064, 0.3),
    new THREE.Vector2(0.005, 0.34),
  ];
  const bodyGeo = new THREE.LatheGeometry(torsoPts, 16);
  bodyGeo.rotateX(Math.PI / 2);
  bodyGeo.scale(0.92, 0.86, 1.0);
  applyVerticalVertexGradient(bodyGeo, 0xd4cfc4, 0xfafbfd, { noiseAmp: 0.02, seed: 3.1 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.castShadow = true;
  group.add(body);

  // Rounded gull head + glossy eyes with catchlight + hooked yellow bill with red lower spot
  const headGeo = new THREE.SphereGeometry(0.094, 14, 12);
  headGeo.scale(0.94, 0.9, 1.1);
  applyVerticalVertexGradient(headGeo, 0xdad5ca, 0xfbfcfd, { noiseAmp: 0.02 });
  const head = new THREE.Mesh(headGeo, bodyMat);
  head.position.set(0, 0.068, 0.28);
  group.add(head);
  for (const side of [-1, 1]) {
    addFaunaEyeGlint(group, 0.017, side * 0.072, 0.086, 0.33, eyeMat);
  }
  const beakCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.056, 0.34),
    new THREE.Vector3(0, 0.052, 0.44),
    new THREE.Vector3(0, 0.032, 0.49),
  ]);
  const beak = new THREE.Mesh(
    createTaperedTubeGeo(beakCurve, 8, (t) => THREE.MathUtils.lerp(0.026, 0.006, t), 8),
    mats.gullBeak,
  );
  group.add(beak);
  const spot = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 5), redTipMat);
  spot.position.set(0, 0.042, 0.455);
  group.add(spot);

  // Scalloped fan-shaped feathered tail
  const tailShape = new THREE.Shape();
  tailShape.moveTo(-0.048, 0);
  tailShape.lineTo(-0.145, -0.22);
  tailShape.quadraticCurveTo(-0.06, -0.26, 0, -0.24);
  tailShape.quadraticCurveTo(0.06, -0.26, 0.145, -0.22);
  tailShape.lineTo(0.048, 0);
  tailShape.closePath();
  const tailGeo = new THREE.ExtrudeGeometry(tailShape, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.005, bevelSegments: 1 });
  tailGeo.rotateX(Math.PI / 2);
  applyVerticalVertexGradient(tailGeo, 0xd0cbc0, 0xfafbfd, { noiseAmp: 0.025 });
  const tail = new THREE.Mesh(tailGeo, bodyMat);
  tail.position.set(0, 0.035, -0.22);
  group.add(tail);

  // Sculpted bent airfoil gull wing (gradient inner arm + notched slate outer primaries)
  const innerShape = new THREE.Shape();
  innerShape.moveTo(0, 0.09);
  innerShape.quadraticCurveTo(0.2, 0.14, 0.38, 0.04);
  innerShape.lineTo(0.36, -0.14);
  innerShape.quadraticCurveTo(0.18, -0.1, 0, -0.1);
  innerShape.closePath();
  const innerGeo = new THREE.ExtrudeGeometry(innerShape, { depth: 0.026, bevelEnabled: true, bevelThickness: 0.009, bevelSize: 0.006, bevelSegments: 1 });
  innerGeo.rotateX(-Math.PI / 2);
  applyVerticalVertexGradient(innerGeo, 0xc3ccd4, 0xf8fafc, { noiseAmp: 0.025 });

  const outerShape = new THREE.Shape();
  outerShape.moveTo(0, 0.05);
  outerShape.quadraticCurveTo(0.22, 0.06, 0.44, -0.11);
  outerShape.lineTo(0.36, -0.14);
  outerShape.lineTo(0.28, -0.125);
  outerShape.lineTo(0.19, -0.16);
  outerShape.quadraticCurveTo(0.1, -0.145, 0, -0.14);
  outerShape.closePath();
  const outerGeo = new THREE.ExtrudeGeometry(outerShape, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.004, bevelSegments: 1 });
  outerGeo.rotateX(-Math.PI / 2);
  applyVerticalVertexGradient(outerGeo, 0x262f38, 0x62707d, { noiseAmp: 0.03 });

  const makeWing = (side: number): THREE.Group => {
    const wg = new THREE.Group();
    const inner = new THREE.Mesh(innerGeo, bodyMat);
    if (side < 0) inner.scale.x = -1;
    inner.rotation.z = side * 0.14;
    inner.castShadow = true;
    wg.add(inner);

    const tip = new THREE.Mesh(outerGeo, bodyMat);
    if (side < 0) tip.scale.x = -1;
    tip.position.set(side * 0.36, 0.048, -0.02);
    tip.rotation.z = side * -0.16;
    tip.rotation.y = side * -0.12;
    tip.castShadow = true;
    wg.add(tip);
    return wg;
  };

  const wingL = makeWing(-1);
  wingL.position.set(-0.075, 0.058, 0.02);
  const wingR = makeWing(1);
  wingR.position.set(0.075, 0.058, 0.02);
  group.add(wingL, wingR);

  group.scale.setScalar(1.25);
  return { group, wingL, wingR };
}

// Painterly Soft Volumetric Cumulus Cloud (flat atmospheric underbelly + warm lit crown + wispy feathered puff sprites!)
export function createCloudMesh(mats: SharedMaterials, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const puffs: Array<[number, number, number, number, number, number]> = [
    [0, 0.28, 0, 1.48, 0.72, 1.02],
    [-1.24, 0.06, 0.14, 1.04, 0.58, 0.90],
    [1.28, 0.02, -0.10, 1.12, 0.62, 0.92],
    [-0.58, -0.06, 0.56, 0.88, 0.46, 0.84],
    [0.64, -0.02, -0.46, 0.92, 0.48, 0.86],
    [-1.95, -0.12, -0.05, 0.72, 0.42, 0.74],
    [1.98, -0.10, 0.12, 0.76, 0.40, 0.78],
    [0.16, 0.64, -0.08, 0.96, 0.56, 0.82],
  ];
  const mat = mats.cloudMat;
  puffs.forEach(([px, py, pz, r, sy, sz]) => {
    const geo = new THREE.SphereGeometry(r, 16, 12);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      let vy = pos.getY(i);
      // Softly flatten underside like real coastal cumulus clouds resting on a condensation layer
      if (vy < 0) vy *= 0.48;
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      const organic = 1 + Math.sin(vx * 1.9 + pz) * 0.08 + Math.cos(vz * 2.1 + px) * 0.06;
      pos.setXYZ(i, vx * organic, vy * organic, vz * organic);
      const ny = THREE.MathUtils.clamp((vy / r) * 0.5 + 0.55, 0, 1);
      // Warm cream sunlit crown fading smoothly into soft cool sky-tinted underside
      const shade = 0.76 + ny * 0.24;
      colors[i * 3] = Math.min(1, shade + ny * 0.03);
      colors[i * 3 + 1] = Math.min(1, shade + 0.02);
      colors[i * 3 + 2] = Math.min(1, shade + (1 - ny) * 0.11);
    }
    geo.computeVertexNormals();
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const m = new THREE.Mesh(geo, mat);
    m.position.set(px, py, pz);
    m.scale.set(1.28, sy, sz);
    g.add(m);
  });

  // Soft wispy feathered cloud edges via billboard puff sprites so silhouettes never look blobby or hard-edged
  const spriteMat = new THREE.SpriteMaterial({
    map: mats.cloudPuffMap,
    color: 0xffffff,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
  });
  const wisps: Array<[number, number, number, number, number]> = [
    [-1.75, 0.05, 0.22, 3.8, 1.95],
    [0.0, 0.48, 0.35, 4.6, 2.35],
    [1.82, 0.04, -0.18, 3.9, 1.9],
    [-0.65, -0.05, -0.32, 3.4, 1.65],
    [0.85, 0.22, 0.28, 3.5, 1.75],
  ];
  wisps.forEach(([wx, wy, wz, sw, sh]) => {
    const sp = new THREE.Sprite(spriteMat);
    sp.position.set(wx, wy, wz);
    sp.scale.set(sw, sh, 1);
    g.add(sp);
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
  const baseRock = new THREE.Mesh(createSmoothRockGeo(1.62, 19), baseRockMat);
  baseRock.scale.set(1.26, 0.62, 1.18);
  baseRock.position.y = 0.4;
  baseRock.castShadow = true;
  baseRock.receiveShadow = true;
  group.add(baseRock);

  const plinthMat = trackWet(mats.stoneBlockMat, 0.64, 0.8);
  const plinthPts = [
    new THREE.Vector2(0, 0.68),
    new THREE.Vector2(1.06, 0.68),
    new THREE.Vector2(1.02, 0.82),
    new THREE.Vector2(0.92, 0.96),
    new THREE.Vector2(0.86, 1.08),
    new THREE.Vector2(0.9, 1.12),
    new THREE.Vector2(0.84, 1.18),
    new THREE.Vector2(0, 1.18),
  ];
  const plinth = new THREE.Mesh(new THREE.LatheGeometry(plinthPts, 24), plinthMat);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  const whiteMat = trackWet(mats.whitePaintMat, 0.76, 0.74);
  const redMat = trackWet(mats.redPaintMat, 0.7, 0.74);

  // Smooth tapered banded tower (24 radial segments for crisp coastal curves)
  const lower = new THREE.Mesh(createBeveledCylinder(0.64, 0.83, 1.66, 24), whiteMat);
  lower.position.y = 2.0;
  lower.castShadow = true;
  lower.receiveShadow = true;
  group.add(lower);

  const stripe1 = new THREE.Mesh(createBeveledCylinder(0.56, 0.64, 0.9, 24), redMat);
  stripe1.position.y = 3.28;
  stripe1.castShadow = true;
  stripe1.receiveShadow = true;
  group.add(stripe1);

  const upper = new THREE.Mesh(createBeveledCylinder(0.49, 0.56, 0.8, 24), whiteMat);
  upper.position.y = 4.13;
  upper.castShadow = true;
  upper.receiveShadow = true;
  group.add(upper);

  // Subtle decorative stone cornice collars under gallery
  const collarMat = trackWet(mats.stoneBlockMat, 0.58, 0.78);
  const collarPts = [
    new THREE.Vector2(0.46, 4.46),
    new THREE.Vector2(0.54, 4.5),
    new THREE.Vector2(0.63, 4.58),
    new THREE.Vector2(0.75, 4.64),
    new THREE.Vector2(0.78, 4.74),
    new THREE.Vector2(0.72, 4.78),
    new THREE.Vector2(0.0, 4.78),
  ];
  const gallery = new THREE.Mesh(new THREE.LatheGeometry(collarPts, 24), collarMat);
  gallery.castShadow = true;
  gallery.receiveShadow = true;
  group.add(gallery);

  // Arched wooden entry door with brass knob & stone hood on seaward/front face
  const doorFrame = new THREE.Mesh(createBeveledCylinder(0.24, 0.24, 0.14, 14, 1, false, 0, Math.PI), collarMat);
  doorFrame.rotation.z = Math.PI / 2;
  doorFrame.rotation.y = Math.PI / 2;
  doorFrame.position.set(0, 1.54, 0.76);
  group.add(doorFrame);
  const doorBody = new THREE.Mesh(createBeveledSandBlock(0.38, 0.56, 0.12, 0.04, 0.015), mats.darkWoodMat);
  doorBody.position.set(0, 1.12, 0.77);
  doorBody.castShadow = true;
  group.add(doorBody);
  const doorArch = new THREE.Mesh(createBeveledCylinder(0.19, 0.19, 0.12, 12), mats.darkWoodMat);
  doorArch.rotation.x = Math.PI / 2;
  doorArch.position.set(0, 1.58, 0.77);
  group.add(doorArch);
  const doorKnob = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), mats.brass);
  doorKnob.position.set(0.11, 1.38, 0.85);
  group.add(doorKnob);
  const doorStep = new THREE.Mesh(createBeveledSandBlock(0.56, 0.1, 0.34, 0.05, 0.018), plinthMat);
  doorStep.position.set(0, 1.06, 0.88);
  doorStep.castShadow = true;
  group.add(doorStep);

  // Porthole windows spiraling up the tower
  const portAngles = [
    { y: 2.38, a: 0.95, r: 0.74 },
    { y: 3.25, a: 2.65, r: 0.61 },
    { y: 4.02, a: -0.75, r: 0.53 },
  ];
  portAngles.forEach(({ y, a, r }) => {
    const pw = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.024, 8, 16), mats.brass);
    pw.add(ring);
    const pane = new THREE.Mesh(new THREE.CircleGeometry(0.1, 14), mats.lanternEmissive);
    pane.position.z = 0.006;
    pw.add(pane);
    pw.position.set(Math.sin(a) * r, y, Math.cos(a) * r);
    pw.rotation.y = a;
    group.add(pw);
  });

  // Iron gallery balustrade: 10 stanchion posts + top & mid handrails
  const railR = 0.72;
  const topRail = new THREE.Mesh(new THREE.TorusGeometry(railR, 0.022, 8, 28), mats.ironMat);
  topRail.rotation.x = Math.PI / 2;
  topRail.position.y = 5.04;
  topRail.castShadow = true;
  group.add(topRail);
  const midRail = new THREE.Mesh(new THREE.TorusGeometry(railR, 0.014, 6, 28), mats.ironMat);
  midRail.rotation.x = Math.PI / 2;
  midRail.position.y = 4.91;
  group.add(midRail);
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    const post = new THREE.Mesh(createBeveledCylinder(0.018, 0.02, 0.28, 6), mats.ironMat);
    post.position.set(Math.sin(ang) * railR, 4.91, Math.cos(ang) * railR);
    group.add(post);
  }

  // Lantern housing base & glass drum with mullions over glowing Fresnel core
  const lanternBase = new THREE.Mesh(createBeveledCylinder(0.42, 0.44, 0.14, 20), mats.ironMat);
  lanternBase.position.y = 4.82;
  group.add(lanternBase);

  const lanternCore = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), mats.lanternEmissive);
  lanternCore.scale.set(1, 1.15, 1);
  lanternCore.position.y = 5.1;
  group.add(lanternCore);

  const glassMat = mats.glassBottle.clone();
  glassMat.opacity = 0.42;
  glassMat.transparent = true;
  const lanternGlass = new THREE.Mesh(createBeveledCylinder(0.39, 0.39, 0.56, 20), glassMat);
  lanternGlass.position.y = 5.16;
  group.add(lanternGlass);

  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const mullion = new THREE.Mesh(createBeveledCylinder(0.013, 0.013, 0.58, 6), mats.ironMat);
    mullion.position.set(Math.sin(ang) * 0.395, 5.16, Math.cos(ang) * 0.395);
    group.add(mullion);
  }

  // Curved lathed red cupola dome + brass ventilator ball & lightning spire
  const domePts = [
    new THREE.Vector2(0.0, 5.44),
    new THREE.Vector2(0.48, 5.44),
    new THREE.Vector2(0.46, 5.5),
    new THREE.Vector2(0.4, 5.66),
    new THREE.Vector2(0.28, 5.82),
    new THREE.Vector2(0.14, 5.93),
    new THREE.Vector2(0.0, 5.96),
  ];
  const dome = new THREE.Mesh(new THREE.LatheGeometry(domePts, 24), redMat);
  dome.castShadow = true;
  group.add(dome);
  const cupolaBall = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), mats.brass);
  cupolaBall.position.y = 6.0;
  group.add(cupolaBall);
  const spire = new THREE.Mesh(createBeveledCylinder(0.008, 0.022, 0.36, 8), mats.brass);
  spire.position.y = 6.22;
  group.add(spire);

  const beamPivot = new THREE.Group();
  beamPivot.position.y = 5.1;

  // Natural volumetric feathered light beam (zero sharp cone edge!)
  const beamGeo = createBeveledCylinder(0.24, 3.65, 19.5, 32, 1, true);
  beamGeo.translate(0, -9.75, 0);
  beamGeo.rotateX(-Math.PI / 2);
  const beamMat = createVolumetricLighthouseBeamMaterial(0xffdf99);
  const beamMesh = new THREE.Mesh(beamGeo, beamMat);
  beamMesh.rotation.x = 0.24;
  beamPivot.add(beamMesh);

  // Soft volumetric opposing halo shaft for authentic coastal Fresnel lens sweep
  const backBeamGeo = createBeveledCylinder(0.2, 2.35, 11.5, 24, 1, true);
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
  const bowsprit = new THREE.Mesh(createBeveledCylinder(0.022, 0.036, 0.95, 8), mastMat);
  bowsprit.rotation.x = Math.PI / 2 - 0.18;
  bowsprit.position.set(0, 0.44, 1.38);
  bowsprit.castShadow = true;
  g.add(bowsprit);

  // Main mast & horizontal boom
  const mast = new THREE.Mesh(createBeveledCylinder(0.038, 0.058, 2.55, 10), mastMat);
  mast.position.set(0, 1.56, 0.08);
  mast.castShadow = true;
  g.add(mast);

  const boom = new THREE.Mesh(createBeveledCylinder(0.024, 0.032, 1.28, 8), mastMat);
  boom.rotation.x = Math.PI / 2;
  boom.position.set(0, 0.72, -0.56);
  g.add(boom);

  // Rigging forestay & backstay lines
  const makeStay = (a: THREE.Vector3, b: THREE.Vector3) => {
    const dir = new THREE.Vector3().subVectors(b, a);
    const stay = new THREE.Mesh(createBeveledCylinder(0.008, 0.008, dir.length(), 5), ropeMat);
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

  // Curved steel/painted scoop blade with smoothly rounded corners
  const bladeGeo = new THREE.BoxGeometry(0.68, 0.78, 0.072, 6, 6, 2);
  const bPos = bladeGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < bPos.count; i++) {
    const x = bPos.getX(i);
    const y = bPos.getY(i);
    const z = bPos.getZ(i);
    const yNorm = THREE.MathUtils.clamp((y + 0.39) / 0.78, 0, 1);
    const tipTaper = yNorm < 0.48 ? 0.42 + Math.pow(yNorm / 0.48, 0.75) * 0.58 : 1.0;
    const shoulderRound = yNorm > 0.85 ? 1 - Math.pow((yNorm - 0.85) / 0.15, 2) * 0.14 : 1.0;
    const cup = x * x * 0.52 + (1 - yNorm) * 0.05;
    bPos.setXYZ(i, x * tipTaper * shoulderRound, y, z + cup);
  }
  bladeGeo.computeVertexNormals();
  const blade = new THREE.Mesh(bladeGeo, bladeMat);
  blade.position.set(0, 0.39, 0);
  blade.castShadow = true;
  g.add(blade);

  // Metal socket collar
  const socket = new THREE.Mesh(createBeveledCylinder(0.065, 0.08, 0.34, 10), mats.brass);
  socket.position.set(0, 0.86, 0.03);
  g.add(socket);

  // Long wooden shaft
  const shaft = new THREE.Mesh(createBeveledCylinder(0.055, 0.06, 1.85, 10), handleMat);
  shaft.position.set(0, 1.84, 0.03);
  shaft.castShadow = true;
  g.add(shaft);

  // Top T-grip handle
  const grip = new THREE.Mesh(createBeveledCylinder(0.058, 0.058, 0.44, 10), bladeMat);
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
    const body = new THREE.Mesh(createBeveledCylinder(0.95, 0.78, 2.25, 18), mat);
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
      const tMold = new THREE.Mesh(createBeveledCylinder(0.42, 0.36, 2.35, 12), mat);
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
    const archTop = new THREE.Mesh(createBeveledCylinder(0.62, 0.62, 1.26, 14, 1, false, 0, Math.PI), mat);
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

  const bodyGeo = new THREE.SphereGeometry(0.165, 22, 16);
  const bPos = bodyGeo.attributes.position;
  const bCols = new Float32Array(bPos.count * 3);
  const dorsalTint = baseColor.clone().multiplyScalar(0.68).lerp(new THREE.Color(0xfff4d4), 0.14);
  for (let i = 0; i < bPos.count; i++) {
    const x = bPos.getX(i);
    const y = bPos.getY(i);
    const z = bPos.getZ(i);
    // Streamlined curved body tapering toward tail peduncle (-Z) and rounded snout (+Z)
    const tTail = THREE.MathUtils.clamp((-z + 0.02) / 0.185, 0, 1);
    const pinch = 1.0 - tTail * 0.62;
    const arch = Math.sin(((z + 0.165) / 0.33) * Math.PI) * 0.018;
    bPos.setXYZ(i, x * 0.54 * pinch, y * 0.92 * (1 - tTail * 0.36) + arch, z * 2.02);
    const bellyT = THREE.MathUtils.clamp((-y / 0.165 + 0.14) * 0.82, 0, 1);
    const topT = THREE.MathUtils.clamp((y / 0.165 - 0.1) * 0.78, 0, 1);
    const shimmer = 1 + Math.sin(z * 42 + y * 18) * 0.04;
    const c = baseColor.clone().lerp(bellyColor, bellyT).lerp(dorsalTint, topT * 0.68).multiplyScalar(shimmer);
    bCols[i * 3] = c.r;
    bCols[i * 3 + 1] = c.g;
    bCols[i * 3 + 2] = c.b;
  }
  bodyGeo.setAttribute('color', new THREE.BufferAttribute(bCols, 3));
  bodyGeo.computeVertexNormals();

  const bodyMat = applyFaunaFresnelRim(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.18,
      metalness: 0.28,
    }),
    0xdff7ff,
    0.3,
    2.2,
  );
  const finMat = applyFaunaFresnelRim(
    new THREE.MeshStandardMaterial({
      color: bellyColor.clone().lerp(baseColor, 0.45),
      roughness: 0.3,
      transparent: true,
      opacity: 0.84,
      side: THREE.DoubleSide,
    }),
    0xfff3da,
    0.26,
    2.3,
  );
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

  // Sculpted swept organic dorsal crest fin (replaces ConeGeometry!)
  const dorsalShape = new THREE.Shape();
  dorsalShape.moveTo(0.08, 0);
  dorsalShape.quadraticCurveTo(0.02, 0.13, -0.16, 0.145);
  dorsalShape.quadraticCurveTo(-0.1, 0.06, -0.13, 0);
  dorsalShape.closePath();
  const dorsalGeo = new THREE.ShapeGeometry(dorsalShape);
  dorsalGeo.rotateY(Math.PI / 2);
  const dorsal = new THREE.Mesh(dorsalGeo, finMat);
  dorsal.position.set(0, 0.11, 0.02);
  g.add(dorsal);

  // Curved lower anal fin
  const analShape = new THREE.Shape();
  analShape.moveTo(0.04, 0);
  analShape.quadraticCurveTo(-0.02, -0.09, -0.1, -0.08);
  analShape.quadraticCurveTo(-0.06, -0.03, -0.08, 0);
  analShape.closePath();
  const analGeo = new THREE.ShapeGeometry(analShape);
  analGeo.rotateY(Math.PI / 2);
  const anal = new THREE.Mesh(analGeo, finMat);
  anal.position.set(0, -0.095, -0.08);
  g.add(anal);

  // Paired curved fan-shaped pectoral & pelvic fins (replaces rectangular PlaneGeometry!)
  const pecShape = new THREE.Shape();
  pecShape.moveTo(0, 0);
  pecShape.quadraticCurveTo(0.09, 0.055, 0.14, 0.02);
  pecShape.quadraticCurveTo(0.11, -0.045, 0, -0.035);
  pecShape.closePath();
  const pecGeo = new THREE.ShapeGeometry(pecShape);
  const pelShape = new THREE.Shape();
  pelShape.moveTo(0, 0);
  pelShape.quadraticCurveTo(0.05, 0.03, 0.085, -0.025);
  pelShape.quadraticCurveTo(0.04, -0.04, 0, -0.025);
  pelShape.closePath();
  const pelGeo = new THREE.ShapeGeometry(pelShape);
  for (const side of [-1, 1]) {
    const fin = new THREE.Mesh(pecGeo, finMat);
    if (side < 0) fin.scale.x = -1;
    fin.position.set(side * 0.068, -0.015, 0.08);
    fin.rotation.set(0.24, side * 0.62, side * -0.28);
    g.add(fin);

    const pel = new THREE.Mesh(pelGeo, finMat);
    if (side < 0) pel.scale.x = -1;
    pel.position.set(side * 0.032, -0.1, 0.04);
    pel.rotation.set(0.55, side * 0.35, side * -0.5);
    g.add(pel);
  }

  // Rimmed glossy eyes with catchlight glint
  const irisGeo = new THREE.SphereGeometry(0.028, 10, 8);
  for (const side of [-1, 1]) {
    const iris = new THREE.Mesh(irisGeo, irisMat);
    iris.position.set(side * 0.054, 0.036, 0.215);
    g.add(iris);
    addFaunaEyeGlint(g, 0.019, side * 0.066, 0.038, 0.222, eyeMat);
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
  const shellBot = isHatchling ? 0x3b5840 : 0x26412f;
  const shellTop = isHatchling ? 0x769c6d : 0x5d8d64;
  const scuteBot = isHatchling ? 0x2c4230 : 0x1e3526;
  const scuteTop = isHatchling ? 0x587654 : 0x486e51;
  const skinBot = isHatchling ? 0x56724c : 0x486843;
  const skinTop = isHatchling ? 0x9ab882 : 0x86a976;

  const shellMat = applyFaunaFresnelRim(
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.08 }),
    0xdff0c4,
    0.24,
    2.5,
  );
  const scuteMat = applyFaunaFresnelRim(
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.36, metalness: 0.05 }),
    0xd6e8bc,
    0.22,
    2.6,
  );
  const skinMat = applyFaunaFresnelRim(
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.44, metalness: 0.02 }),
    0xe2efd0,
    0.2,
    2.6,
  );
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xdccfa5, roughness: 0.68 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x14191e, roughness: 0.08 });

  // Noise-sculpted domed carapace shell with radial/vertical vertex gradient
  const domeGeo = new THREE.SphereGeometry(0.42, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56);
  const dp = domeGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < dp.count; i++) {
    const vx = dp.getX(i);
    const vy = dp.getY(i);
    const vz = dp.getZ(i);
    const bump = 1 + Math.sin(vx * 11 + vz * 9) * 0.028;
    const keel = Math.exp(-(vx * vx) * 18) * 0.045 * Math.max(0, vy);
    dp.setXYZ(i, vx * 0.88 * bump, vy * 0.47 + keel, vz * 1.18 * bump);
  }
  domeGeo.computeVertexNormals();
  applyVerticalVertexGradient(domeGeo, shellBot, shellTop, {
    edgeHex: 0x2b3e2d,
    edgeStrength: 0.32,
    noiseAmp: 0.045,
    seed: 2.3,
  });
  const dome = new THREE.Mesh(domeGeo, shellMat);
  dome.position.y = 0.08;
  dome.castShadow = true;
  dome.receiveShadow = true;
  g.add(dome);

  // Scalloped marginal rim & flat plastron belly
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.046, 8, 22), bellyMat);
  rim.rotation.x = Math.PI / 2;
  rim.scale.set(0.95, 1.24, 0.62);
  rim.position.y = 0.082;
  g.add(rim);
  const belly = new THREE.Mesh(createBeveledCylinder(0.31, 0.28, 0.06, 16), bellyMat);
  belly.scale.set(0.96, 1, 1.22);
  belly.position.y = 0.058;
  g.add(belly);

  // Beveled domed hexagonal scute plates with sunlit gradient
  const scuteShape = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const x = Math.cos(a) * 0.115;
    const y = Math.sin(a) * 0.115;
    if (i === 0) scuteShape.moveTo(x, y);
    else scuteShape.lineTo(x, y);
  }
  scuteShape.closePath();
  const scuteGeo = new THREE.ExtrudeGeometry(scuteShape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  scuteGeo.rotateX(-Math.PI / 2);
  applyVerticalVertexGradient(scuteGeo, scuteBot, scuteTop, {
    edgeHex: scuteBot,
    edgeStrength: 0.35,
    noiseAmp: 0.04,
  });
  const scuteOffsets: Array<[number, number, number, number]> = [
    [0, 0.246, 0.18, 0.96],
    [0, 0.264, -0.02, 1.06],
    [0, 0.232, -0.22, 0.88],
    [-0.17, 0.207, 0.1, 0.84],
    [0.17, 0.207, 0.1, 0.84],
    [-0.16, 0.196, -0.14, 0.8],
    [0.16, 0.196, -0.14, 0.8],
  ];
  for (const [sx, sy, sz, ss] of scuteOffsets) {
    const sc = new THREE.Mesh(scuteGeo, scuteMat);
    sc.position.set(sx, sy, sz);
    sc.scale.setScalar(ss);
    sc.rotation.x = sz * -0.5;
    sc.rotation.z = sx * 0.8;
    sc.castShadow = true;
    g.add(sc);
  }

  // Sculpted curved neck (TubeGeometry — no cylinder!), contoured skull & glossy eyes with glint
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.12, 0.48);
  const neckGeo = createTaperedTubeGeo(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.035, -0.14),
      new THREE.Vector3(0, -0.015, -0.04),
      new THREE.Vector3(0, 0.015, 0.05),
    ]),
    8,
    (t) => THREE.MathUtils.lerp(0.098, 0.076, t),
    10,
  );
  applyVerticalVertexGradient(neckGeo, skinBot, skinTop, { noiseAmp: 0.04 });
  headGroup.add(new THREE.Mesh(neckGeo, skinMat));

  const skullGeo = new THREE.SphereGeometry(0.125, 16, 12);
  skullGeo.scale(0.92, 0.82, 1.24);
  applyVerticalVertexGradient(skullGeo, skinBot, skinTop, { noiseAmp: 0.04, seed: 3.1 });
  const skull = new THREE.Mesh(skullGeo, skinMat);
  skull.position.set(0, 0.02, 0.08);
  skull.castShadow = true;
  headGroup.add(skull);
  for (const side of [-1, 1]) {
    addFaunaEyeGlint(headGroup, 0.025, side * 0.082, 0.056, 0.142, eyeMat);
  }
  g.add(headGroup);

  // Stubby tapered curved tail
  const tailGeo = createTaperedTubeGeo(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.082, -0.44),
      new THREE.Vector3(0, 0.068, -0.52),
      new THREE.Vector3(0, 0.052, -0.60),
    ]),
    6,
    (t) => THREE.MathUtils.lerp(0.044, 0.01, t),
    8,
  );
  applyVerticalVertexGradient(tailGeo, skinBot, skinTop);
  g.add(new THREE.Mesh(tailGeo, skinMat));

  // Helper for sculpted curved paddle flipper with vertex gradient
  const makeFlipper = (side: number, front: boolean): THREE.Group => {
    const piv = new THREE.Group();
    piv.position.set(side * (front ? 0.31 : 0.24), 0.08, front ? 0.22 : -0.32);
    const len = front ? 0.56 : 0.32;
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(len * 0.45, 0.12, len, 0.02);
    shape.quadraticCurveTo(len * 0.65, -0.11, 0, -0.06);
    shape.closePath();
    const fGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 2 });
    fGeo.rotateX(Math.PI / 2);
    if (side < 0) fGeo.scale(-1, 1, 1);
    applyVerticalVertexGradient(fGeo, skinBot, skinTop, { noiseAmp: 0.05, seed: front ? 1.5 : 4.2 });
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

// 2. Friendly Coastal Hermit Crab with gradient ribbed spiral conch, curved eye stalks & asymmetrical claws
export function createHermitCrabMesh(mats: SharedMaterials): {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  claws: [THREE.Group, THREE.Group];
} {
  const g = new THREE.Group();
  const shellMat = applyFaunaFresnelRim(
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.05 }),
    0xffe9cc,
    0.26,
    2.5,
  );
  const bandMat = new THREE.MeshStandardMaterial({ color: 0xc27050, roughness: 0.34 });
  const bodyMat = applyFaunaFresnelRim(
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.36, metalness: 0.04 }),
    0xffceb4,
    0.22,
    2.5,
  );
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x161a1e, roughness: 0.08 });
  void mats;

  // Real continuous logarithmic spiral conch shell with ribbed vertex gradient AO
  const helixPts: THREE.Vector3[] = [];
  const turns = 3.2;
  const steps = 34;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = t * turns * Math.PI * 2;
    const r = 0.018 + Math.pow(t, 1.55) * 0.135;
    helixPts.push(new THREE.Vector3(Math.cos(ang) * r, 0.44 - t * 0.34, -0.18 + Math.sin(ang) * r));
  }
  const conchCurve = new THREE.CatmullRomCurve3(helixPts);
  const conchGeo = createTaperedTubeGeo(
    conchCurve,
    40,
    (t, a) => {
      const base = 0.02 + Math.pow(t, 1.35) * 0.185;
      const ridge = 1.0 + Math.sin(a * 7) * 0.06;
      return base * ridge;
    },
    14,
  );
  applyVerticalVertexGradient(conchGeo, 0xb26d4f, 0xf7e6cf, { noiseAmp: 0.055, noiseFreq: 18, seed: 2.1 });
  const conch = new THREE.Mesh(conchGeo, shellMat);
  conch.position.set(0, 0.08, 0.02);
  conch.rotation.x = 0.42;
  conch.castShadow = true;
  conch.receiveShadow = true;
  g.add(conch);

  // Decorative coral-brown shell aperture lip collar
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.026, 8, 18, Math.PI * 1.3), bandMat);
  lip.position.set(0.06, 0.16, 0.14);
  lip.rotation.set(0.2, 0.35, -0.4);
  g.add(lip);

  // Retractable hermit crab body emerging from shell opening
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.1, 0.16);
  const thoraxGeo = new THREE.SphereGeometry(0.11, 14, 10);
  thoraxGeo.scale(1.1, 0.72, 1.04);
  applyVerticalVertexGradient(thoraxGeo, 0x9c3f26, 0xe87d56, { noiseAmp: 0.04 });
  bodyGroup.add(new THREE.Mesh(thoraxGeo, bodyMat));

  // Curved TubeGeometry stalked eyes (no cylinder!) + glossy eyes with glint + waving antennae
  for (const side of [-1, 1]) {
    const stalkGeo = createTaperedTubeGeo(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.042, 0.032, 0.068),
        new THREE.Vector3(side * 0.048, 0.078, 0.084),
        new THREE.Vector3(side * 0.044, 0.118, 0.098),
      ]),
      6,
      (t) => THREE.MathUtils.lerp(0.017, 0.011, t),
      7,
    );
    applyVerticalVertexGradient(stalkGeo, 0xa8452a, 0xea8560);
    bodyGroup.add(new THREE.Mesh(stalkGeo, bodyMat));
    addFaunaEyeGlint(bodyGroup, 0.023, side * 0.044, 0.122, 0.1, eyeMat);
    const feeler = new THREE.Mesh(
      createTaperedTubeGeo(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.02, 0.04, 0.1),
          new THREE.Vector3(side * 0.09, 0.06, 0.19),
          new THREE.Vector3(side * 0.16, 0.04, 0.26),
        ]),
        8,
        (t) => THREE.MathUtils.lerp(0.01, 0.003, t),
        5,
      ),
      bandMat,
    );
    bodyGroup.add(feeler);
  }

  // Paired 2-part curved pincer claws (left larger!)
  const makeClaw = (side: number, scale: number): THREE.Group => {
    const cp = new THREE.Group();
    cp.position.set(side * 0.11, -0.01, 0.06);
    const armGeo = createTaperedTubeGeo(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(side * 0.06, 0.01, 0.07),
        new THREE.Vector3(side * 0.03, 0.0, 0.13),
      ]),
      8,
      () => 0.024,
      7,
    );
    applyVerticalVertexGradient(armGeo, 0x9c3d24, 0xe67b54);
    cp.add(new THREE.Mesh(armGeo, bodyMat));
    const palmGeo = new THREE.SphereGeometry(0.052 * scale, 12, 10);
    palmGeo.scale(0.85, 0.72, 1.18);
    applyVerticalVertexGradient(palmGeo, 0x993a22, 0xeb845c, { noiseAmp: 0.04 });
    const palm = new THREE.Mesh(palmGeo, bodyMat);
    palm.position.set(side * 0.02, 0.0, 0.16);
    palm.castShadow = true;
    cp.add(palm);
    const tipTopGeo = createBeveledCone(0.02 * scale, 0.082 * scale, 7);
    applyVerticalVertexGradient(tipTopGeo, 0xa34329, 0xf29f78);
    const tipTop = new THREE.Mesh(tipTopGeo, bodyMat);
    tipTop.rotation.x = Math.PI / 2 + 0.18;
    tipTop.position.set(side * 0.01, 0.018 * scale, 0.215);
    cp.add(tipTop);
    const tipBotGeo = createBeveledCone(0.016 * scale, 0.072 * scale, 7);
    applyVerticalVertexGradient(tipBotGeo, 0x9a3d24, 0xeb8c64);
    const tipBot = new THREE.Mesh(tipBotGeo, bodyMat);
    tipBot.rotation.x = Math.PI / 2 - 0.18;
    tipBot.position.set(side * 0.01, -0.016 * scale, 0.21);
    cp.add(tipBot);
    return cp;
  };
  const cL = makeClaw(-1, 1.2);
  const cR = makeClaw(1, 0.92);
  bodyGroup.add(cL, cR);

  // 4 bent jointed curved walking legs with subtle AO shading
  for (const side of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const lCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.09, -0.01, 0.02 - i * 0.06),
        new THREE.Vector3(side * 0.21, 0.02, 0.04 - i * 0.09),
        new THREE.Vector3(side * 0.27, -0.085, 0.08 - i * 0.14),
      ]);
      const legGeo = createTaperedTubeGeo(lCurve, 9, (t) => THREE.MathUtils.lerp(0.02, 0.008, t), 7);
      applyVerticalVertexGradient(legGeo, 0x963c24, 0xe87f58);
      bodyGroup.add(new THREE.Mesh(legGeo, bodyMat));
    }
  }
  g.add(bodyGroup);
  g.scale.setScalar(1.05);
  return { group: g, bodyGroup, claws: [cL, cR] };
}

// 3. Butterfly (hand-painted veined double wings & curved antennae) or Dragonfly (iridescent segmented body & 4 veined wings)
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
    const bodyMat = applyFaunaFresnelRim(
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.2,
        metalness: 0.62,
      }),
      0x8ef7ef,
      0.32,
      2.2,
    );
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0xdff7ff,
      roughness: 0.14,
      metalness: 0.18,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
    });
    const thoraxGeo = new THREE.SphereGeometry(0.055, 12, 10);
    thoraxGeo.scale(0.85, 0.85, 1.32);
    applyVerticalVertexGradient(thoraxGeo, 0x0f5f5c, 0x3ed8c8, { noiseAmp: 0.05 });
    g.add(new THREE.Mesh(thoraxGeo, bodyMat));

    // Curved segmented iridescent dragonfly abdomen
    const abdCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, -0.04),
      new THREE.Vector3(0, 0.015, -0.18),
      new THREE.Vector3(0, 0.004, -0.32),
      new THREE.Vector3(0, -0.012, -0.44),
    ]);
    const abdomenGeo = createTaperedTubeGeo(
      abdCurve,
      16,
      (t) => THREE.MathUtils.lerp(0.025, 0.012, t) * (1 + Math.sin(t * 44) * 0.14),
      8,
    );
    applyVerticalVertexGradient(abdomenGeo, 0x105552, 0x4ae0d0, { noiseAmp: 0.06, noiseFreq: 20 });
    g.add(new THREE.Mesh(abdomenGeo, bodyMat));

    const headGeo = new THREE.SphereGeometry(0.044, 12, 10);
    headGeo.scale(1.18, 0.92, 0.88);
    applyVerticalVertexGradient(headGeo, 0x0f3b3e, 0x2a8e8a);
    const head = new THREE.Mesh(headGeo, bodyMat);
    head.position.set(0, 0.006, 0.082);
    g.add(head);

    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.quadraticCurveTo(0.14, 0.045, 0.31, 0.022);
    wingShape.quadraticCurveTo(0.35, 0.0, 0.31, -0.024);
    wingShape.quadraticCurveTo(0.14, -0.04, 0, -0.012);
    wingShape.closePath();
    const wGeo = new THREE.ShapeGeometry(wingShape);
    const makeWingPair = (side: number): THREE.Group => {
      const piv = new THREE.Group();
      piv.position.set(side * 0.028, 0.025, 0.0);
      const fore = new THREE.Mesh(wGeo, wingMat);
      if (side < 0) fore.scale.x = -1;
      fore.rotation.x = -Math.PI / 2;
      fore.rotation.z = side * 0.14;
      fore.position.z = 0.03;
      const hind = new THREE.Mesh(wGeo, wingMat);
      if (side < 0) hind.scale.x = -1;
      hind.rotation.x = -Math.PI / 2;
      hind.rotation.z = side * -0.18;
      hind.position.z = -0.03;
      hind.scale.multiplyScalar(0.88);
      piv.add(fore, hind);
      return piv;
    };
    const wL = makeWingPair(-1);
    const wR = makeWingPair(1);
    g.add(wL, wR);
    g.scale.setScalar(1.22);
    return { group: g, wings: [wL, wR] };
  }

  // Butterfly with hand-painted veined, spotted matte double wings & curved clubbed antennae
  const palette = [0xf59e0b, 0x38bdf8, 0xfb7185, 0xfacc15];
  const primaryHex = palette[Math.floor(Math.random() * palette.length)];
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x26211e, roughness: 0.78 });
  const wingTex = createButterflyWingTexture(primaryHex);
  const wingMat = applyFaunaFresnelRim(
    new THREE.MeshStandardMaterial({
      map: wingTex,
      roughness: 0.78,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
    0xfff3d4,
    0.22,
    2.6,
  );

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.18, 6, 10), bodyMat);
  body.rotation.x = Math.PI / 2;
  g.add(body);

  // Curved CatmullRomCurve3 antennae (replaces straight cylinder!)
  for (const side of [-1, 1]) {
    const antCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.008, 0.015, 0.095),
      new THREE.Vector3(side * 0.032, 0.048, 0.155),
      new THREE.Vector3(side * 0.056, 0.062, 0.205),
    ]);
    const ant = new THREE.Mesh(
      createTaperedTubeGeo(antCurve, 8, (t) => (t > 0.85 ? 0.007 : 0.0035), 5),
      bodyMat,
    );
    g.add(ant);
  }

  const foreShape = new THREE.Shape();
  foreShape.moveTo(0, 0);
  foreShape.quadraticCurveTo(0.18, 0.18, 0.26, 0.06);
  foreShape.quadraticCurveTo(0.22, -0.04, 0, -0.02);
  const hindShape = new THREE.Shape();
  hindShape.moveTo(0, -0.01);
  hindShape.quadraticCurveTo(0.16, -0.06, 0.15, -0.18);
  hindShape.quadraticCurveTo(0.04, -0.21, 0, -0.05);

  const normalizeWingUVs = (geo: THREE.BufferGeometry, minX: number, spanX: number, minY: number, spanY: number) => {
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const uvs = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uvs[i * 2] = THREE.MathUtils.clamp((pos.getX(i) - minX) / spanX, 0, 1);
      uvs[i * 2 + 1] = THREE.MathUtils.clamp((pos.getY(i) - minY) / spanY, 0, 1);
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  };

  const foreGeo = new THREE.ShapeGeometry(foreShape);
  normalizeWingUVs(foreGeo, 0, 0.26, -0.04, 0.22);
  foreGeo.rotateX(-Math.PI / 2);
  const hindGeo = new THREE.ShapeGeometry(hindShape);
  normalizeWingUVs(hindGeo, 0, 0.16, -0.21, 0.2);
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

// 4. Translucent Bioluminescent Jellyfish with gradient bell, Fresnel rim & ruffled oral ribbons
export function createJellyfishMesh(colorHex = 0x7fd6f5): {
  group: THREE.Group;
  bell: THREE.Mesh;
  tentacles: THREE.Mesh[];
  glowMat: THREE.MeshStandardMaterial;
} {
  const g = new THREE.Group();
  const baseCol = new THREE.Color(colorHex);
  const crownCol = baseCol.clone().lerp(new THREE.Color(0xe0f8ff), 0.26);
  const rimCol = baseCol.clone().multiplyScalar(0.64);

  const glowMat = applyFaunaFresnelRim(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      emissive: colorHex,
      emissiveIntensity: 0.34,
      roughness: 0.18,
      transparent: true,
      opacity: 0.84,
      side: THREE.DoubleSide,
    }),
    crownCol.getHex(),
    0.44,
    2.1,
  );
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: colorHex,
    emissiveIntensity: 0.56,
    roughness: 0.26,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
  });

  // Scalloped curved translucent jellyfish umbrella bell via LatheGeometry
  const bellPts = [
    new THREE.Vector2(0.005, 0.285),
    new THREE.Vector2(0.11, 0.268),
    new THREE.Vector2(0.205, 0.2),
    new THREE.Vector2(0.258, 0.1),
    new THREE.Vector2(0.29, 0.024),
    new THREE.Vector2(0.238, 0.056),
    new THREE.Vector2(0.16, 0.13),
    new THREE.Vector2(0.005, 0.14),
  ];
  const bellGeo = new THREE.LatheGeometry(bellPts, 28);
  const bellPos = bellGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < bellPos.count; i++) {
    const x = bellPos.getX(i);
    const y = bellPos.getY(i);
    const z = bellPos.getZ(i);
    if (y < 0.09) {
      const ang = Math.atan2(z, x);
      const wave = 1 + Math.sin(ang * 12) * 0.082;
      bellPos.setX(i, x * wave);
      bellPos.setZ(i, z * wave);
    }
  }
  bellGeo.computeVertexNormals();
  applyVerticalVertexGradient(bellGeo, rimCol.getHex(), crownCol.getHex(), { noiseAmp: 0.03 });
  const bell = new THREE.Mesh(bellGeo, glowMat);
  bell.position.y = 0.04;
  g.add(bell);

  // Glowing internal clover gonads ring
  const innerCore = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.028, 7, 18), coreMat);
  innerCore.rotation.x = Math.PI / 2;
  innerCore.position.y = 0.18;
  bell.add(innerCore);

  // 4 ruffled ribbon-like central oral arms + 8 fine trailing tapered tentacles
  const tentacles: THREE.Mesh[] = [];
  for (let o = 0; o < 4; o++) {
    const a = (o / 4) * Math.PI * 2 + 0.4;
    const oCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.045, 0.1, Math.sin(a) * 0.045),
      new THREE.Vector3(Math.cos(a + 0.52) * 0.064, -0.09, Math.sin(a + 0.52) * 0.064),
      new THREE.Vector3(Math.cos(a - 0.34) * 0.048, -0.28, Math.sin(a - 0.34) * 0.048),
      new THREE.Vector3(Math.cos(a + 0.42) * 0.032, -0.46, Math.sin(a + 0.42) * 0.032),
    ]);
    const armGeo = createTaperedTubeGeo(
      oCurve,
      14,
      (t, ang) => THREE.MathUtils.lerp(0.026, 0.008, t) * (1 + Math.sin(t * 24 + ang * 2) * 0.32),
      7,
    );
    const arm = new THREE.Mesh(armGeo, coreMat);
    g.add(arm);
    tentacles.push(arm);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const tCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.21, 0.06, Math.sin(a) * 0.21),
      new THREE.Vector3(Math.cos(a) * 0.22, -0.18, Math.sin(a) * 0.22),
      new THREE.Vector3(Math.cos(a + 0.25) * 0.16, -0.44, Math.sin(a + 0.25) * 0.16),
      new THREE.Vector3(Math.cos(a) * 0.19, -0.7, Math.sin(a) * 0.19),
    ]);
    const tGeo = createTaperedTubeGeo(tCurve, 12, (t) => THREE.MathUtils.lerp(0.011, 0.003, t), 5);
    applyVerticalVertexGradient(tGeo, crownCol.getHex(), rimCol.getHex());
    const tent = new THREE.Mesh(tGeo, glowMat);
    g.add(tent);
    tentacles.push(tent);
  }
  return { group: g, bell, tentacles, glowMat };
}

// 5. Graceful Gliding Manta Ray with counter-shaded sculpted diamond hull, undulating wings & whip tail
export function createMantaRayMesh(): {
  group: THREE.Group;
  wings: [THREE.Group, THREE.Group];
} {
  const g = new THREE.Group();
  const bodyMat = applyFaunaFresnelRim(
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.22, metalness: 0.16 }),
    0xbbe8ff,
    0.26,
    2.3,
  );

  // Unified sculpted counter-shaded central hull (deep oceanic slate top -> warm pale underside)
  const hullGeo = new THREE.SphereGeometry(0.26, 22, 14);
  const hp = hullGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < hp.count; i++) {
    const x = hp.getX(i);
    const y = hp.getY(i);
    const z = hp.getZ(i);
    const snoutWide = z > 0 ? 1.15 : 0.92;
    const ridge = Math.exp(-(x * x) * 32) * Math.max(0, y) * 0.18;
    hp.setXYZ(i, x * 1.12 * snoutWide, y * (y > 0 ? 0.29 : 0.19) + ridge, z * 1.56);
  }
  hullGeo.computeVertexNormals();
  applyVerticalVertexGradient(hullGeo, 0xe8f0f6, 0x26445f, { noiseAmp: 0.03, seed: 1.7 });
  const body = new THREE.Mesh(hullGeo, bodyMat);
  body.castShadow = true;
  g.add(body);

  // Curved rolled cephalic feeding lobes (createTaperedTubeGeo with counter-shading)
  for (const side of [-1, 1]) {
    const lobeGeo = createTaperedTubeGeo(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.14, 0.01, 0.26),
        new THREE.Vector3(side * 0.175, 0.016, 0.42),
        new THREE.Vector3(side * 0.14, -0.012, 0.57),
      ]),
      10,
      (t) => THREE.MathUtils.lerp(0.052, 0.018, t),
      8,
    );
    lobeGeo.scale(0.75, 1.25, 1);
    applyVerticalVertexGradient(lobeGeo, 0xd8e6ef, 0x2b4b67);
    g.add(new THREE.Mesh(lobeGeo, bodyMat));
  }

  // Sculpted wide curved diamond pectoral wing pivots with counter-shaded gradient
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0.26);
  wingShape.quadraticCurveTo(0.45, 0.13, 0.9, -0.08);
  wingShape.quadraticCurveTo(0.42, -0.26, 0, -0.3);
  wingShape.closePath();
  const wGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.038,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  wGeo.rotateX(Math.PI / 2);
  applyVerticalVertexGradient(wGeo, 0xe4edf3, 0x2c4d69, {
    edgeHex: 0x1d354a,
    edgeStrength: 0.28,
    noiseAmp: 0.025,
  });

  const makeWing = (side: number): THREE.Group => {
    const piv = new THREE.Group();
    piv.position.set(side * 0.12, 0.02, 0.0);
    const mesh = new THREE.Mesh(wGeo, bodyMat);
    mesh.castShadow = true;
    if (side < 0) mesh.scale.x = -1;
    piv.add(mesh);
    return piv;
  };
  const wL = makeWing(-1);
  const wR = makeWing(1);
  g.add(wL, wR);

  // Gracefully curving slender whip tail
  const tailGeo = createTaperedTubeGeo(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, -0.30),
      new THREE.Vector3(0.02, -0.01, -0.64),
      new THREE.Vector3(-0.04, -0.02, -0.96),
      new THREE.Vector3(0.01, -0.01, -1.25),
    ]),
    16,
    (t) => THREE.MathUtils.lerp(0.036, 0.006, t),
    8,
  );
  applyVerticalVertexGradient(tailGeo, 0x607f99, 0x26445f);
  g.add(new THREE.Mesh(tailGeo, bodyMat));

  g.scale.setScalar(0.95);
  return { group: g, wings: [wL, wR] };
}

// 6. Living Bivalve Scallop Clam with gradient ribbed valves, ruffled mantle lip & shimmering pearl
export function createLivingClamMesh(mats: SharedMaterials): {
  group: THREE.Group;
  topLid: THREE.Group;
} {
  const g = new THREE.Group();
  const shellMat = applyFaunaFresnelRim(
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.24, metalness: 0.06 }),
    0xfff4e8,
    0.26,
    2.4,
  );
  const mantleMat = new THREE.MeshStandardMaterial({ color: 0xc9707a, roughness: 0.3, metalness: 0.04 });

  const valveGeo = createScallopedValveGeo(0.28, 9, 0.44);
  applyVerticalVertexGradient(valveGeo, 0xc99c8c, 0xf7eee5, {
    edgeHex: 0xdfb2a2,
    edgeStrength: 0.28,
    noiseAmp: 0.04,
    noiseFreq: 16,
  });

  const bottomValve = new THREE.Mesh(valveGeo, shellMat);
  bottomValve.rotation.x = Math.PI;
  bottomValve.position.y = 0.125;
  bottomValve.castShadow = true;
  bottomValve.receiveShadow = true;
  g.add(bottomValve);

  // Softly ruffled organic mantle lip
  const mantleGeo = new THREE.SphereGeometry(0.205, 18, 10);
  const mp = mantleGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < mp.count; i++) {
    const x = mp.getX(i);
    const y = mp.getY(i);
    const z = mp.getZ(i);
    const ruffle = 1 + Math.sin(Math.atan2(z, x) * 14) * 0.05;
    mp.setXYZ(i, x * 1.06 * ruffle, y * 0.26 + Math.sin(x * 24) * 0.008, z * 0.86 * ruffle);
  }
  mantleGeo.computeVertexNormals();
  const mantle = new THREE.Mesh(mantleGeo, mantleMat);
  mantle.position.y = 0.12;
  g.add(mantle);

  const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 14), mats.pearl);
  pearl.position.set(0, 0.165, 0.04);
  g.add(pearl);

  const topLid = new THREE.Group();
  topLid.position.set(0, 0.12, -0.22);
  const topValve = new THREE.Mesh(valveGeo, shellMat);
  topValve.position.set(0, 0, 0.22);
  topValve.castShadow = true;
  topLid.add(topValve);
  topLid.rotation.x = -0.4;
  g.add(topLid);
  return { group: g, topLid };
}
