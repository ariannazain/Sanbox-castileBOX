import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// ---------------------------------------------------------------------------
// Beveled primitive builders: every hard primitive edge gets a small chamfer so
// light catches the edges (removes the "greybox" razor-sharp silhouette).
// ---------------------------------------------------------------------------

export function createBeveledBox(width = 1, height = 1, depth = 1): THREE.BufferGeometry {
  const minDim = Math.min(width, height, depth);
  if (minDim < 0.012) return new THREE.BoxGeometry(width, height, depth);
  const radius = Math.min(minDim * 0.18, 0.04);
  return new RoundedBoxGeometry(width, height, depth, 2, radius);
}

export function createBeveledCylinder(
  radiusTop = 1,
  radiusBottom = 1,
  height = 1,
  radialSegments = 32,
  heightSegments = 1,
  openEnded = false,
  thetaStart = 0,
  thetaLength = Math.PI * 2,
): THREE.BufferGeometry {
  const maxR = Math.max(radiusTop, radiusBottom);
  if (openEnded || thetaLength < Math.PI * 2 - 1e-4 || height < 0.02 || maxR < 0.012) {
    return new THREE.CylinderGeometry(
      radiusTop, radiusBottom, height, radialSegments, heightSegments, openEnded, thetaStart, thetaLength,
    );
  }
  const bevel = Math.min(0.035, height * 0.16, maxR * 0.22);
  const bb = Math.min(bevel, radiusBottom * 0.45);
  const bt = Math.min(bevel, radiusTop * 0.45);
  const hy = height / 2;
  const pts: THREE.Vector2[] = [];
  const arcSteps = 3;

  pts.push(new THREE.Vector2(0, -hy));
  if (bb > 0.002) {
    if (radiusBottom - bb * 1.6 > 0.001) pts.push(new THREE.Vector2(radiusBottom - bb * 1.6, -hy));
    for (let k = 0; k <= arcSteps; k++) {
      const a = -Math.PI / 2 + (k / arcSteps) * (Math.PI / 2);
      pts.push(new THREE.Vector2(radiusBottom - bb + bb * Math.cos(a), -hy + bb + bb * Math.sin(a)));
    }
  } else {
    pts.push(new THREE.Vector2(radiusBottom, -hy));
  }

  const sideAt = (y: number) => radiusBottom + (radiusTop - radiusBottom) * ((y + hy) / height);
  const yLow = -hy + Math.max(bb, 0.001) * 1.6;
  const yHigh = hy - Math.max(bt, 0.001) * 1.6;
  if (yHigh > yLow) {
    const rings = Math.max(1, Math.floor(heightSegments));
    for (let k = 0; k <= rings; k++) {
      const y = yLow + ((yHigh - yLow) * k) / rings;
      pts.push(new THREE.Vector2(sideAt(y), y));
    }
  }

  if (bt > 0.002) {
    for (let k = 0; k <= arcSteps; k++) {
      const a = (k / arcSteps) * (Math.PI / 2);
      pts.push(new THREE.Vector2(radiusTop - bt + bt * Math.cos(a), hy - bt + bt * Math.sin(a)));
    }
    if (radiusTop - bt * 1.6 > 0.001) pts.push(new THREE.Vector2(radiusTop - bt * 1.6, hy));
    pts.push(new THREE.Vector2(0, hy));
  } else if (radiusTop > 0.001) {
    pts.push(new THREE.Vector2(radiusTop, hy));
    pts.push(new THREE.Vector2(0, hy));
  } else {
    pts.push(new THREE.Vector2(0, hy));
  }

  const segs = Math.max(3, radialSegments);
  const geo = new THREE.LatheGeometry(pts, segs, thetaStart, thetaLength);

  // Arc-length V coordinates so tiling detail maps keep uniform density along the profile
  const lengths: number[] = [0];
  for (let i = 1; i < pts.length; i++) lengths.push(lengths[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const total = lengths[lengths.length - 1] || 1;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i <= segs; i++) {
    for (let j = 0; j < pts.length; j++) {
      const idx = i * pts.length + j;
      if (idx < uv.count) uv.setY(idx, lengths[j] / total);
    }
  }
  uv.needsUpdate = true;
  return geo;
}

export function createBeveledCone(
  radius = 1,
  height = 1,
  radialSegments = 32,
  heightSegments = 1,
  openEnded = false,
  thetaStart = 0,
  thetaLength = Math.PI * 2,
): THREE.BufferGeometry {
  if (openEnded || thetaLength < Math.PI * 2 - 1e-4) {
    return new THREE.ConeGeometry(radius, height, radialSegments, heightSegments, openEnded, thetaStart, thetaLength);
  }
  return createBeveledCylinder(0, radius, height, radialSegments, heightSegments, false, thetaStart, thetaLength);
}

// ---------------------------------------------------------------------------
// Procedural tileable PBR micro-detail library (normal + roughness per surface type)
// ---------------------------------------------------------------------------

export type DetailKind =
  | 'chitin'
  | 'fabric'
  | 'feather'
  | 'leaf'
  | 'paint'
  | 'metal'
  | 'wood'
  | 'stone'
  | 'skin'
  | 'rope'
  | 'plastic'
  | 'matte';

interface DetailMaps {
  normal: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
  normalScale: number;
}

const SIZE = 256;

function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

type NoiseFn = (x: number, y: number, periodX: number, periodY?: number) => number;

// Tileable value noise with a periodic lattice
function makeNoise(seed: number): NoiseFn {
  const r = rng(seed);
  const table = new Float32Array(256 * 256);
  for (let i = 0; i < table.length; i++) table[i] = r();
  return (x, y, periodX, periodY = periodX) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const fx = x - xi;
    const fy = y - yi;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const px = Math.max(1, Math.round(periodX));
    const py = Math.max(1, Math.round(periodY));
    const g = (a: number, b: number) => table[((((b % py) + py) % py) & 255) * 256 + ((((a % px) + px) % px) & 255)];
    const a = g(xi, yi);
    const b = g(xi + 1, yi);
    const c = g(xi, yi + 1);
    const d = g(xi + 1, yi + 1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
}

function fbm(noise: NoiseFn, u: number, v: number, baseFreq: number, octaves: number): number {
  let amp = 1;
  let freq = baseFreq;
  let sum = 0;
  let norm = 0;
  for (let o = 0; o < octaves; o++) {
    sum += noise(u * freq, v * freq, freq) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

function stampDots(h: Float32Array, r: () => number, count: number, minR: number, maxR: number, amount: number): void {
  for (let n = 0; n < count; n++) {
    const cx = Math.round(r() * SIZE);
    const cy = Math.round(r() * SIZE);
    const rad = minR + r() * (maxR - minR);
    const amt = amount * (0.6 + r() * 0.4);
    const ir = Math.ceil(rad);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy) / rad;
        if (d >= 1) continue;
        const x = (((cx + dx) % SIZE) + SIZE) % SIZE;
        const y = (((cy + dy) % SIZE) + SIZE) % SIZE;
        h[y * SIZE + x] += amt * Math.cos(d * Math.PI * 0.5) ** 2;
      }
    }
  }
}

function stampScratches(h: Float32Array, rough: Float32Array, r: () => number, count: number, depth: number): void {
  for (let n = 0; n < count; n++) {
    let x = r() * SIZE;
    let y = r() * SIZE;
    const ang = r() * Math.PI * 2;
    const len = 6 + r() * 34;
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    for (let s = 0; s < len; s++) {
      const ix = ((Math.round(x) % SIZE) + SIZE) % SIZE;
      const iy = ((Math.round(y) % SIZE) + SIZE) % SIZE;
      const i = iy * SIZE + ix;
      h[i] -= depth;
      rough[i] = Math.min(1, rough[i] + 0.18);
      x += dx;
      y += dy;
    }
  }
}

function heightToNormal(h: Float32Array, strength: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = SIZE;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(SIZE, SIZE);
  const at = (x: number, y: number) => h[(((y % SIZE) + SIZE) % SIZE) * SIZE + (((x % SIZE) + SIZE) % SIZE)];
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const dX = (at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1) - at(x - 1, y - 1) - 2 * at(x - 1, y) - at(x - 1, y + 1)) * strength;
      const dY = (at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1) - at(x - 1, y - 1) - 2 * at(x, y - 1) - at(x + 1, y - 1)) * strength;
      const inv = 1 / Math.hypot(dX, dY, 1);
      const i = (y * SIZE + x) * 4;
      img.data[i] = Math.round((-dX * inv * 0.5 + 0.5) * 255);
      img.data[i + 1] = Math.round((dY * inv * 0.5 + 0.5) * 255);
      img.data[i + 2] = Math.round((inv * 0.5 + 0.5) * 255);
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function grayCanvas(v: Float32Array): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = SIZE;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(SIZE, SIZE);
  for (let i = 0; i < v.length; i++) {
    const g = Math.round(THREE.MathUtils.clamp(v[i], 0, 1) * 255);
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = g;
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

interface DetailRecipe {
  strength: number;
  normalScale: number;
  repeat: [number, number];
  /** Per-texel height & roughness (0..1) */
  texel: (u: number, v: number, noise: NoiseFn) => [number, number];
  post?: (h: Float32Array, rough: Float32Array, r: () => number) => void;
}

const RECIPES: Record<DetailKind, DetailRecipe> = {
  // Crustacean carapace: broad lumps, raised tubercles & tiny pores
  chitin: {
    strength: 2.6,
    normalScale: 0.9,
    repeat: [2, 2],
    texel: (u, v, n) => [fbm(n, u, v, 6, 3) * 0.55, 0.72 + fbm(n, u + 0.3, v + 0.7, 8, 3) * 0.28],
    post: (h, _r, r) => {
      stampDots(h, r, 140, 2.5, 6, 0.32);
      stampDots(h, r, 420, 0.8, 1.6, -0.22);
    },
  },
  fabric: {
    strength: 1.6,
    normalScale: 0.75,
    repeat: [6, 6],
    texel: (u, v, n) => {
      const warp = Math.sin(u * Math.PI * 2 * 48) * 0.5 + 0.5;
      const weft = Math.sin(v * Math.PI * 2 * 48) * 0.5 + 0.5;
      const t = (Math.floor(u * 48) + Math.floor(v * 48)) % 2 === 0 ? warp : weft;
      return [t * 0.6 + fbm(n, u, v, 16, 2) * 0.25, 0.86 + t * 0.1 + fbm(n, u, v, 4, 2) * 0.04];
    },
  },
  feather: {
    strength: 1.8,
    normalScale: 0.7,
    repeat: [3, 3],
    texel: (u, v, n) => {
      const barbs = Math.sin((u * 64 + v * 22 + fbm(n, u, v, 4, 2) * 3) * Math.PI * 2) * 0.5 + 0.5;
      const vane = Math.abs(Math.sin(v * Math.PI * 2 * 4));
      return [barbs * 0.45 + vane * 0.25, 0.78 + barbs * 0.15];
    },
  },
  leaf: {
    strength: 2.0,
    normalScale: 0.65,
    repeat: [2, 2],
    texel: (u, v, n) => {
      const lu = (u * 4) % 1;
      const mid = Math.exp(-((lu - 0.5) ** 2) * 260);
      const side = Math.exp(-((((lu * 0.6 + v * 6) % 1) - 0.5) ** 2) * 140) * 0.55;
      const cells = fbm(n, u, v, 24, 2);
      return [mid * 0.6 + side * 0.4 + cells * 0.2, 0.66 + cells * 0.22 - mid * 0.1];
    },
  },
  paint: {
    strength: 1.2,
    normalScale: 0.35,
    repeat: [2, 2],
    texel: (u, v, n) => [fbm(n, u, v, 32, 2) * 0.25 + fbm(n, u, v, 4, 3) * 0.12, 0.78 + fbm(n, u + 0.5, v, 6, 3) * 0.2],
    post: (h, rough, r) => {
      stampScratches(h, rough, r, 60, 0.2);
      stampDots(h, r, 30, 2, 5, -0.25);
    },
  },
  metal: {
    strength: 1.1,
    normalScale: 0.4,
    repeat: [2, 2],
    texel: (u, v, n) => {
      const brushed = n(u * 2, v * 128, 2, 128) * 0.6 + n(u * 4, v * 64, 4, 64) * 0.4;
      return [brushed * 0.3, 0.62 + brushed * 0.25 + fbm(n, u, v, 4, 3) * 0.13];
    },
    post: (h, rough, r) => stampScratches(h, rough, r, 110, 0.25),
  },
  wood: {
    strength: 2.2,
    normalScale: 0.9,
    repeat: [1, 1],
    texel: (u, v, n) => {
      const warp = fbm(n, u, v, 3, 3) * 2.2;
      const rings = Math.sin((v * 22 + warp) * Math.PI * 2) * 0.5 + 0.5;
      const pores = n(u * 64, v * 256, 64, 256);
      return [rings * 0.55 + pores * 0.2, 0.8 + rings * 0.12 + pores * 0.08];
    },
  },
  stone: {
    strength: 2.4,
    normalScale: 0.85,
    repeat: [2, 2],
    texel: (u, v, n) => {
      const f = fbm(n, u, v, 4, 5);
      return [f * 0.8, 0.78 + f * 0.22];
    },
    post: (h, _r, r) => stampDots(h, r, 260, 0.8, 2.4, -0.3),
  },
  skin: {
    strength: 0.9,
    normalScale: 0.35,
    repeat: [3, 3],
    texel: (u, v, n) => [fbm(n, u, v, 12, 3) * 0.3, 0.7 + fbm(n, u + 0.2, v + 0.4, 6, 3) * 0.25],
    post: (h, _r, r) => stampDots(h, r, 900, 0.6, 1.1, -0.18),
  },
  rope: {
    strength: 2.4,
    normalScale: 1.0,
    repeat: [4, 2],
    texel: (u, v, n) => {
      const strand = Math.abs(Math.sin((u * 6 + v * 10) * Math.PI));
      const fibre = n(u * 128, (u + v) * 16, 128, 16);
      return [strand * 0.7 + fibre * 0.2, 0.9 + fibre * 0.1];
    },
  },
  plastic: {
    strength: 0.8,
    normalScale: 0.22,
    repeat: [2, 2],
    texel: (u, v, n) => [fbm(n, u, v, 24, 2) * 0.18, 0.72 + fbm(n, u, v, 5, 3) * 0.28],
    post: (h, rough, r) => stampScratches(h, rough, r, 35, 0.12),
  },
  matte: {
    strength: 1.6,
    normalScale: 0.55,
    repeat: [2, 2],
    texel: (u, v, n) => {
      const f = fbm(n, u, v, 8, 4);
      return [f * 0.45, 0.82 + f * 0.18];
    },
    post: (h, _r, r) => stampDots(h, r, 160, 0.8, 1.8, -0.2),
  },
};

interface DetailMapsInternal extends DetailMaps {
  kind: DetailKind;
}

const library = new Map<DetailKind, DetailMapsInternal>();
let libraryAnisotropy = 4;

export function setDetailAnisotropy(value: number): void {
  libraryAnisotropy = Math.max(1, Math.min(8, value));
}

export function getDetailMaps(kind: DetailKind): DetailMaps {
  const cached = library.get(kind);
  if (cached) return cached;
  const recipe = RECIPES[kind];
  const seed = Array.from(kind).reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const noise = makeNoise(seed);
  const h = new Float32Array(SIZE * SIZE);
  const rough = new Float32Array(SIZE * SIZE);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const [hv, rv] = recipe.texel(x / SIZE, y / SIZE, noise);
      h[y * SIZE + x] = hv;
      rough[y * SIZE + x] = rv;
    }
  }
  recipe.post?.(h, rough, rng(seed * 7 + 3));
  const toTex = (canvas: HTMLCanvasElement) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(recipe.repeat[0], recipe.repeat[1]);
    tex.anisotropy = libraryAnisotropy;
    tex.colorSpace = THREE.NoColorSpace;
    return tex;
  };
  const maps: DetailMapsInternal = {
    kind,
    normal: toTex(heightToNormal(h, recipe.strength)),
    roughness: toTex(grayCanvas(rough)),
    normalScale: recipe.normalScale,
  };
  library.set(kind, maps);
  return maps;
}

/** Assigns a micro-detail normal/roughness set to a material that has none yet. */
export function applyDetailToMaterial<T extends THREE.MeshStandardMaterial>(
  mat: T,
  kind: DetailKind,
  normalScaleMul = 1,
): T {
  mat.userData.detailKind = kind;
  if (mat.normalMap) return mat;
  const maps = getDetailMaps(kind);
  mat.normalMap = maps.normal;
  const s = maps.normalScale * normalScaleMul;
  mat.normalScale.set(s, s);
  if (!mat.roughnessMap) mat.roughnessMap = maps.roughness;
  mat.needsUpdate = true;
  return mat;
}

function classifyMaterial(mat: THREE.MeshStandardMaterial): DetailKind | null {
  const preset = mat.userData.detailKind as DetailKind | undefined;
  if (preset) return preset;
  if (mat.userData.noDetail) return null;
  if (mat.transparent && mat.opacity < 0.95) return null;
  if (mat.alphaTest > 0 || mat.wireframe) return null;
  const emissiveStrength = Math.max(mat.emissive.r, mat.emissive.g, mat.emissive.b) * mat.emissiveIntensity;
  if (emissiveStrength > 0.45) return null;
  if (mat.metalness >= 0.5) return 'metal';
  if (mat.roughness < 0.22) return null;
  if (mat.roughness < 0.45) return 'plastic';
  if (mat.roughness < 0.72) return 'paint';
  return mat.map ? 'stone' : 'matte';
}

function ensureUVs(geo: THREE.BufferGeometry): void {
  if (geo.attributes.uv || !geo.attributes.position) return;
  if (!geo.attributes.normal) geo.computeVertexNormals();
  const pos = geo.attributes.position;
  const n = geo.attributes.normal;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(n.getX(i));
    const ny = Math.abs(n.getY(i));
    const nz = Math.abs(n.getZ(i));
    let a: number;
    let b: number;
    if (ny >= nx && ny >= nz) {
      a = pos.getX(i);
      b = pos.getZ(i);
    } else if (nx >= nz) {
      a = pos.getZ(i);
      b = pos.getY(i);
    } else {
      a = pos.getX(i);
      b = pos.getY(i);
    }
    uvs[i * 2] = a * 2;
    uvs[i * 2 + 1] = b * 2;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

const visitedMaterials = new WeakSet<THREE.Material>();
const defaultOnBeforeCompile = THREE.Material.prototype.onBeforeCompile;

function shouldApplyCozyShading(mat: THREE.MeshStandardMaterial): boolean {
  if (mat.userData.noCozyShade || mat.userData.noDetail) return false;
  if (mat.onBeforeCompile !== defaultOnBeforeCompile) return false;
  if (mat.transparent && mat.opacity < 0.95) return false;
  if (mat.alphaTest > 0 || mat.wireframe) return false;
  if (mat.metalness >= 0.72) return false;
  if (mat.roughness < 0.16) return false;
  const emissiveStrength = Math.max(mat.emissive.r, mat.emissive.g, mat.emissive.b) * mat.emissiveIntensity;
  if (emissiveStrength > 0.35) return false;
  return true;
}

/**
 * Adds subtle hand-crafted diorama shading:
 * - Local-Y height gradient (warm baked base AO -> brighter crown)
 * - Cheap world-space organic micro-grain noise
 * - Waterline damp darkening & faint olive moss-algae tint
 * - Soft warm Fresnel rim lighting to separate silhouettes from sand
 */
export function applyCozyAssetShading(mat: THREE.MeshStandardMaterial): void {
  if (!shouldApplyCozyShading(mat)) return;
  const detailKind = mat.userData.detailKind as DetailKind | undefined;
  const isWoodOrStone = detailKind === 'stone' || detailKind === 'wood' || detailKind === 'matte' || detailKind === 'chitin';
  const grainAmp = isWoodOrStone ? 0.055 : 0.025;
  const algaeStrength = detailKind === 'stone' || detailKind === 'wood' || detailKind === 'matte' ? 0.34 : 0.14;
  const rimStrength = detailKind === 'plastic' || detailKind === 'chitin' ? 0.12 : 0.085;

  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying float vCozyLocalY;
varying vec3 vCozyWorldPos;`,
      )
      .replace(
        '#include <project_vertex>',
        `vec4 cozyWp = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  cozyWp = instanceMatrix * cozyWp;
#endif
cozyWp = modelMatrix * cozyWp;
vCozyLocalY = transformed.y;
vCozyWorldPos = cozyWp.xyz;
#include <project_vertex>`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying float vCozyLocalY;
varying vec3 vCozyWorldPos;
float cozyHash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}
float cozyNoise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float n000 = cozyHash31(i);
  float n100 = cozyHash31(i + vec3(1.0, 0.0, 0.0));
  float n010 = cozyHash31(i + vec3(0.0, 1.0, 0.0));
  float n110 = cozyHash31(i + vec3(1.0, 1.0, 0.0));
  float n001 = cozyHash31(i + vec3(0.0, 0.0, 1.0));
  float n101 = cozyHash31(i + vec3(1.0, 0.0, 1.0));
  float n011 = cozyHash31(i + vec3(0.0, 1.0, 1.0));
  float n111 = cozyHash31(i + vec3(1.0, 1.0, 1.0));
  float nx00 = mix(n000, n100, f.x);
  float nx10 = mix(n010, n110, f.x);
  float nx01 = mix(n001, n101, f.x);
  float nx11 = mix(n011, n111, f.x);
  float nxy0 = mix(nx00, nx10, f.y);
  float nxy1 = mix(nx01, nx11, f.y);
  return mix(nxy0, nxy1, f.z);
}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
float cozyH = clamp((vCozyLocalY + 0.16) * 0.68, 0.0, 1.0);
float cozyAO = mix(0.82, 1.05, smoothstep(0.0, 1.0, cozyH));
vec3 cozyWarmTint = mix(vec3(1.04, 0.96, 0.88), vec3(1.0, 1.01, 1.02), cozyH);
float cozyGrain = (cozyNoise3(vCozyWorldPos * 3.8) * 0.65 + cozyNoise3(vCozyWorldPos * 11.5) * 0.35 - 0.5) * 2.0;
diffuseColor.rgb *= cozyAO * cozyWarmTint * (1.0 + cozyGrain * ${grainAmp.toFixed(3)});
float cozyWetLine = 1.0 - smoothstep(-0.08, 0.36, vCozyWorldPos.y);
vec3 cozyAlgaeTint = diffuseColor.rgb * vec3(0.58, 0.72, 0.54);
diffuseColor.rgb = mix(diffuseColor.rgb, cozyAlgaeTint, cozyWetLine * ${algaeStrength.toFixed(3)});`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
roughnessFactor = mix(roughnessFactor, min(roughnessFactor, 0.32), cozyWetLine * ${(algaeStrength * 1.15).toFixed(3)});`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
float cozyNdV = clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);
float cozyFresnel = pow(1.0 - cozyNdV, 3.1);
totalEmissiveRadiance += diffuseColor.rgb * vec3(1.02, 0.96, 0.86) * cozyFresnel * ${rimStrength.toFixed(3)};`,
      );
  };
  mat.customProgramCacheKey = () => `cozy-asset-v1-${grainAmp.toFixed(3)}-${algaeStrength.toFixed(3)}-${rimStrength.toFixed(3)}`;
  mat.needsUpdate = true;
}

/**
 * Walks an object tree and gives every untextured standard material a fitting
 * PBR micro-detail set (normal + roughness) plus cozy diorama gradient shading,
 * so no asset renders as a flat greybox.
 */
export function applyMicroDetail(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;
    const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    let needsUv = false;
    for (const m of list) {
      const std = m as THREE.MeshStandardMaterial;
      if (!std || !std.isMeshStandardMaterial) continue;
      if (!visitedMaterials.has(std)) {
        visitedMaterials.add(std);
        if (!std.normalMap && !std.bumpMap) {
          const kind = classifyMaterial(std);
          if (kind) applyDetailToMaterial(std, kind);
        }
        applyCozyAssetShading(std);
      }
      if (std.normalMap || std.roughnessMap) needsUv = true;
    }
    if (needsUv) ensureUVs(mesh.geometry);
  });
}

/** Deterministic pseudo-random in [0,1) for seeded proportion variation. */
export function seededUnit(seed: number, n: number): number {
  const s = Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453;
  return s - Math.floor(s);
}
