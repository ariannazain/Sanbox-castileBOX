import * as THREE from 'three';

export interface ProceduralTextureSet {
  sandColor: THREE.CanvasTexture;
  sandBump: THREE.CanvasTexture;
  sandNormal: THREE.CanvasTexture;
  sandRoughness: THREE.CanvasTexture;
  castleColor: THREE.CanvasTexture;
  castleBump: THREE.CanvasTexture;
  castleNormal: THREE.CanvasTexture;
  castleRoughness: THREE.CanvasTexture;
  wetRingAlpha: THREE.CanvasTexture;
  strataColor: THREE.CanvasTexture;
  strataNormal: THREE.CanvasTexture;
  woodColor: THREE.CanvasTexture;
  rockColor: THREE.CanvasTexture;
  foamAlpha: THREE.CanvasTexture;
  collarFoamAlpha: THREE.CanvasTexture;
  puddleAlpha: THREE.CanvasTexture;
  causticsMap: THREE.CanvasTexture;
  rippleAlpha: THREE.CanvasTexture;
  shadowBlobAlpha: THREE.CanvasTexture;
  umbrellaStripeMap: THREE.CanvasTexture;
  softParticleMap: THREE.CanvasTexture;
  palmFrondMap: THREE.CanvasTexture;
  grassTuftMap: THREE.CanvasTexture;
  shrubLeafMap: THREE.CanvasTexture;
  brickColor: THREE.CanvasTexture;
  brickNormal: THREE.CanvasTexture;
  stoneBlockColor: THREE.CanvasTexture;
  stoneBlockNormal: THREE.CanvasTexture;
  earthColor: THREE.CanvasTexture;
  waterNormal: THREE.CanvasTexture;
  waterRoughness: THREE.CanvasTexture;
  crackMap: THREE.CanvasTexture;
  cloudPuffMap: THREE.CanvasTexture;
  sunCoreMap: THREE.CanvasTexture;
  sunCoronaMap: THREE.CanvasTexture;
  moonMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  return [c, ctx];
}

function seedRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Convert a grayscale bump canvas into a crisp tangent-space RGB Normal Map via Sobel gradients
function buildNormalFromBumpCanvas(
  bumpCanvas: HTMLCanvasElement,
  strength: number,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const size = bumpCanvas.width;
  const bCtx = bumpCanvas.getContext('2d', { willReadFrequently: true })!;
  const src = bCtx.getImageData(0, 0, size, size).data;

  const [nC, nCtx] = makeCanvas(size);
  const dst = nCtx.createImageData(size, size);
  const out = dst.data;

  const sample = (x: number, y: number): number => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return src[(wy * size + wx) * 4] / 255;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dX = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dY = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dZ = 1.0;
      const invLen = 1.0 / Math.hypot(dX, dY, dZ);

      const idx = (y * size + x) * 4;
      out[idx] = Math.round((-dX * invLen * 0.5 + 0.5) * 255);
      out[idx + 1] = Math.round((-dY * invLen * 0.5 + 0.5) * 255);
      out[idx + 2] = Math.round((dZ * invLen * 0.5 + 0.5) * 255);
      out[idx + 3] = 255;
    }
  }
  nCtx.putImageData(dst, 0, 0);

  const tex = new THREE.CanvasTexture(nC);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

// Natural multi-scale coastal beach sand composition:
// Smooth harmonic tonal variation + fine silica micro-grain + delicate crushed shell flecks
function paintSandGrainLayer(
  colorCtx: CanvasRenderingContext2D,
  bumpCtx: CanvasRenderingContext2D,
  roughCtx: CanvasRenderingContext2D,
  size: number,
  rand: () => number,
  mediumCount: number,
  coarseCount: number,
  baseRoughByte: number,
): void {
  const palettes = [
    'rgba(255, 253, 248, 0.36)', // pale sunlit quartz grain
    'rgba(238, 229, 212, 0.34)', // soft cream silica
    'rgba(206, 194, 174, 0.30)', // natural beach beige
    'rgba(172, 160, 142, 0.26)', // weathered mineral fleck
    'rgba(116, 108, 96, 0.22)',  // fine muted mica speck
    'rgba(252, 249, 243, 0.32)', // tiny crushed shell shard
  ];

  // Pixel-level balanced silica micro-grain (subtle, smooth, zero harsh salt-and-pepper!)
  const img = colorCtx.getImageData(0, 0, size, size);
  const bImg = bumpCtx.getImageData(0, 0, size, size);
  const rImg = roughCtx.getImageData(0, 0, size, size);
  const cd = img.data;
  const bd = bImg.data;
  const rd = rImg.data;

  for (let y = 0; y < size; y++) {
    const ny = (y / size) * Math.PI * 2;
    for (let x = 0; x < size; x++) {
      const nx = (x / size) * Math.PI * 2;
      const p = (y * size + x) * 4;
      // Seamless low-frequency organic mineral mottling
      const patch =
        Math.sin(nx * 2.0 + Math.cos(ny * 3.0) * 0.7) * 5.2 +
        Math.cos(ny * 4.0 - Math.sin(nx * 3.0) * 0.5) * 3.8;
      const n = rand();
      // Gentle normal-like grain spread instead of harsh bright/dark spikes
      const fine = (n + rand() - 1.0) * 16.5;
      const delta = fine + patch * 0.55;

      cd[p] = Math.min(255, Math.max(0, cd[p] + delta * 0.99));
      cd[p + 1] = Math.min(255, Math.max(0, cd[p + 1] + delta * 0.97));
      cd[p + 2] = Math.min(255, Math.max(0, cd[p + 2] + delta * 0.93));

      const bv = Math.min(255, Math.max(0, bd[p] + fine * 1.9 + patch * 0.8));
      bd[p] = bv;
      bd[p + 1] = bv;
      bd[p + 2] = bv;

      // Natural strictly matte dry sand roughness (218..252), rare soft quartz glint (200+)
      const rv = Math.min(254, Math.max(200, baseRoughByte + (n > 0.97 ? -26 : (n - 0.5) * 18)));
      rd[p] = rv;
      rd[p + 1] = rv;
      rd[p + 2] = rv;
      rd[p + 3] = 255;
    }
  }
  colorCtx.putImageData(img, 0, 0);
  bumpCtx.putImageData(bImg, 0, 0);
  roughCtx.putImageData(rImg, 0, 0);

  // Fine mineral grain clusters (0.7 - 1.4 px) for crisp close-up texture without polka-dots
  for (let i = 0; i < mediumCount; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 0.65 + rand() * 0.85;
    const colIdx = Math.floor(rand() * palettes.length);
    colorCtx.fillStyle = palettes[colIdx];
    colorCtx.beginPath();
    colorCtx.arc(x, y, rad, 0, Math.PI * 2);
    colorCtx.fill();

    const bv = colIdx === 4 ? 92 + Math.floor(rand() * 32) : 148 + Math.floor(rand() * 58);
    bumpCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bumpCtx.beginPath();
    bumpCtx.arc(x, y, rad, 0, Math.PI * 2);
    bumpCtx.fill();
  }

  // Rare tiny crushed shell & warm mineral flecks (0.9 - 1.9 px)
  for (let i = 0; i < coarseCount; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rx = 0.95 + rand() * 1.05;
    const ry = 0.65 + rand() * 0.72;
    const ang = rand() * Math.PI;
    const pick = rand();
    const isShell = pick > 0.74;
    const isDark = pick < 0.16;

    colorCtx.fillStyle = isShell
      ? 'rgba(255, 252, 246, 0.44)'
      : isDark
        ? 'rgba(110, 102, 92, 0.30)'
        : pick > 0.48
          ? 'rgba(244, 236, 222, 0.34)'
          : 'rgba(186, 174, 154, 0.30)';
    colorCtx.beginPath();
    colorCtx.ellipse(x, y, rx, ry, ang, 0, Math.PI * 2);
    colorCtx.fill();

    const bv = isDark ? 88 : isShell ? 206 : 168;
    bumpCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bumpCtx.beginPath();
    bumpCtx.ellipse(x, y, rx, ry, ang, 0, Math.PI * 2);
    bumpCtx.fill();

    const rv = isShell ? 210 : 244;
    roughCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    roughCtx.beginPath();
    roughCtx.ellipse(x, y, rx, ry, ang, 0, Math.PI * 2);
    roughCtx.fill();
  }
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const rand = seedRandom(9137);
  const S = 512;
  const beachRepeat = 4.6;

  // 1. Natural Coastal Fine-Medium Beach Sand (Color + Bump + Normal + Matte Roughness)
  const [sandC, sandCtx] = makeCanvas(S);
  const [bumpC, bumpCtx] = makeCanvas(S);
  const [roughC, roughCtx] = makeCanvas(S);
  sandCtx.fillStyle = '#ece5d6';
  sandCtx.fillRect(0, 0, S, S);
  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, S, S);
  roughCtx.fillStyle = '#f2f2f2';
  roughCtx.fillRect(0, 0, S, S);

  // Subtle tileable wind-swept coastal beach ripples (seamless across UV wrap!)
  for (let y = 0; y < S; y++) {
    const ny = (y / S) * Math.PI * 2;
    for (let x = 0; x < S; x += 2) {
      const nx = (x / S) * Math.PI * 2;
      const warp = Math.sin(nx * 2.0 + Math.cos(nx * 1.0) * 0.6) * 0.65;
      const ripple =
        Math.sin(ny * 8.0 + warp) * 0.56 +
        Math.sin(ny * 16.0 + nx * 2.0 - warp * 0.5) * 0.22;
      if (ripple > 0.04) {
        sandCtx.fillStyle = `rgba(255,252,246,${((ripple - 0.04) * 0.14).toFixed(3)})`;
        sandCtx.fillRect(x, y, 2, 1);
      } else if (ripple < -0.04) {
        sandCtx.fillStyle = `rgba(146,136,120,${((-ripple - 0.04) * 0.13).toFixed(3)})`;
        sandCtx.fillRect(x, y, 2, 1);
      }
      const bv = Math.floor(128 + ripple * 28);
      bumpCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bumpCtx.fillRect(x, y, 2, 1);
    }
  }
  paintSandGrainLayer(sandCtx, bumpCtx, roughCtx, S, rand, 11000, 620, 240);

  const sandColor = new THREE.CanvasTexture(sandC);
  sandColor.colorSpace = THREE.SRGBColorSpace;
  sandColor.wrapS = sandColor.wrapT = THREE.RepeatWrapping;
  sandColor.repeat.set(beachRepeat, beachRepeat);
  sandColor.anisotropy = maxAnisotropy;

  const sandBump = new THREE.CanvasTexture(bumpC);
  sandBump.wrapS = sandBump.wrapT = THREE.RepeatWrapping;
  sandBump.repeat.set(beachRepeat, beachRepeat);
  sandBump.anisotropy = maxAnisotropy;

  const sandNormal = buildNormalFromBumpCanvas(bumpC, 1.45, maxAnisotropy, beachRepeat, beachRepeat);

  const sandRoughness = new THREE.CanvasTexture(roughC);
  sandRoughness.wrapS = sandRoughness.wrapT = THREE.RepeatWrapping;
  sandRoughness.repeat.set(beachRepeat, beachRepeat);
  sandRoughness.anisotropy = maxAnisotropy;

  // 2. Sculpted Packed Beach Sandcastle Composition (matches natural beach sand closely for cohesive unity!)
  const [castleC, castleCtx] = makeCanvas(S);
  const [castleBC, castleBCtx] = makeCanvas(S);
  const [castleRC, castleRCtx] = makeCanvas(S);
  castleCtx.fillStyle = '#e7decd';
  castleCtx.fillRect(0, 0, S, S);
  castleBCtx.fillStyle = '#808080';
  castleBCtx.fillRect(0, 0, S, S);
  castleRCtx.fillStyle = '#f0f0f0';
  castleRCtx.fillRect(0, 0, S, S);

  // Soft hand-packed horizontal bucket strata seams
  for (let band = 0; band < 16; band++) {
    const by = (band / 16) * S;
    const h = S / 16;
    castleCtx.fillStyle = band % 2 === 0 ? 'rgba(255,252,246,0.11)' : 'rgba(156,144,126,0.09)';
    castleCtx.fillRect(0, by, S, h);

    castleCtx.strokeStyle = 'rgba(136,124,108,0.16)';
    castleCtx.lineWidth = 1.8;
    castleBCtx.strokeStyle = '#626262';
    castleBCtx.lineWidth = 2.4;
    castleCtx.beginPath();
    castleBCtx.beginPath();
    for (let x = 0; x <= S; x += 16) {
      const yy = by + Math.sin((x / S) * Math.PI * 2 + band * 1.9) * 2.8;
      if (x === 0) {
        castleCtx.moveTo(x, yy);
        castleBCtx.moveTo(x, yy);
      } else {
        castleCtx.lineTo(x, yy);
        castleBCtx.lineTo(x, yy);
      }
    }
    castleCtx.stroke();
    castleBCtx.stroke();
  }

  // Subtle damp/dry sand mottling so sculpted blocks blend seamlessly with terrain
  for (let i = 0; i < 65; i++) {
    const mx = rand() * S;
    const my = rand() * S;
    const mr = 22 + rand() * 54;
    const mg = castleCtx.createRadialGradient(mx, my, 2, mx, my, mr);
    if (rand() > 0.5) {
      mg.addColorStop(0, 'rgba(255,252,245,0.11)');
      mg.addColorStop(1, 'rgba(255,252,245,0)');
    } else {
      mg.addColorStop(0, 'rgba(138,128,112,0.09)');
      mg.addColorStop(1, 'rgba(138,128,112,0)');
    }
    castleCtx.fillStyle = mg;
    castleCtx.beginPath();
    castleCtx.arc(mx, my, mr, 0, Math.PI * 2);
    castleCtx.fill();
  }

  paintSandGrainLayer(castleCtx, castleBCtx, castleRCtx, S, rand, 12500, 760, 238);

  const castleColor = new THREE.CanvasTexture(castleC);
  castleColor.colorSpace = THREE.SRGBColorSpace;
  castleColor.wrapS = castleColor.wrapT = THREE.RepeatWrapping;
  castleColor.anisotropy = maxAnisotropy;

  const castleBump = new THREE.CanvasTexture(castleBC);
  castleBump.wrapS = castleBump.wrapT = THREE.RepeatWrapping;
  castleBump.anisotropy = maxAnisotropy;

  const castleNormal = buildNormalFromBumpCanvas(castleBC, 1.65, maxAnisotropy, 1, 1);

  const castleRoughness = new THREE.CanvasTexture(castleRC);
  castleRoughness.wrapS = castleRoughness.wrapT = THREE.RepeatWrapping;
  castleRoughness.anisotropy = maxAnisotropy;

  // 2b. Soft Radial Damp Ground Stain Alpha
  const [wetRingC, wetRingCtx] = makeCanvas(256);
  wetRingCtx.clearRect(0, 0, 256, 256);
  const wg = wetRingCtx.createRadialGradient(128, 128, 22, 128, 128, 124);
  wg.addColorStop(0.0, 'rgba(255,255,255,0.92)');
  wg.addColorStop(0.55, 'rgba(255,255,255,0.62)');
  wg.addColorStop(0.84, 'rgba(255,255,255,0.22)');
  wg.addColorStop(1.0, 'rgba(255,255,255,0.0)');
  wetRingCtx.fillStyle = wg;
  wetRingCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 65; i++) {
    const a = rand() * Math.PI * 2;
    const d = 55 + rand() * 48;
    wetRingCtx.fillStyle = `rgba(255,255,255,${(0.18 + rand() * 0.2).toFixed(2)})`;
    wetRingCtx.beginPath();
    wetRingCtx.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 10 + rand() * 14, 0, Math.PI * 2);
    wetRingCtx.fill();
  }
  const wetRingAlpha = new THREE.CanvasTexture(wetRingC);

  // 3. Layered Cutaway Diorama Coastal Earth & Limestone Strata
  const [strataC, strataCtx] = makeCanvas(S);
  const g = strataCtx.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0.0, '#dfd5c2');
  g.addColorStop(0.18, '#c4b69e');
  g.addColorStop(0.42, '#9e8d77');
  g.addColorStop(0.7, '#766958');
  g.addColorStop(1.0, '#524a42');
  strataCtx.fillStyle = g;
  strataCtx.fillRect(0, 0, S, S);
  for (let band = 0; band < 18; band++) {
    const by = (band / 18) * S;
    strataCtx.strokeStyle =
      band % 2 === 0 ? 'rgba(250,246,236,0.16)' : 'rgba(54,48,42,0.2)';
    strataCtx.lineWidth = 4 + rand() * 7;
    strataCtx.beginPath();
    for (let x = 0; x <= S; x += 16) {
      const yy = by + Math.sin(x * 0.02 + band * 1.4) * 7;
      if (x === 0) strataCtx.moveTo(x, yy);
      else strataCtx.lineTo(x, yy);
    }
    strataCtx.stroke();
  }
  for (let i = 0; i < 72; i++) {
    const px = rand() * S;
    const py = 110 + rand() * (S - 130);
    const rx = 4 + rand() * 14;
    const ry = 2 + rand() * 7;
    strataCtx.fillStyle = rand() > 0.5 ? 'rgba(130,118,104,0.45)' : 'rgba(62,52,44,0.44)';
    strataCtx.beginPath();
    strataCtx.ellipse(px, py, rx, ry, rand() * 0.4, 0, Math.PI * 2);
    strataCtx.fill();
  }
  for (let i = 0; i < 12000; i++) {
    strataCtx.fillStyle = rand() > 0.5 ? 'rgba(255,244,218,0.16)' : 'rgba(34,24,14,0.22)';
    strataCtx.fillRect(rand() * S, rand() * S, 1.8, 1.8);
  }
  const strataColor = new THREE.CanvasTexture(strataC);
  strataColor.colorSpace = THREE.SRGBColorSpace;
  strataColor.wrapS = THREE.RepeatWrapping;
  strataColor.wrapT = THREE.ClampToEdgeWrapping;
  strataColor.anisotropy = maxAnisotropy;

  const strataNormal = buildNormalFromBumpCanvas(strataC, 1.45, maxAnisotropy, 1, 1);
  strataNormal.wrapS = THREE.RepeatWrapping;
  strataNormal.wrapT = THREE.ClampToEdgeWrapping;

  // 4. Weathered Coastal Wood (grain fibers, plank bevels & soft salt weathering)
  const [woodC, woodCtx] = makeCanvas(S);
  woodCtx.fillStyle = '#75563f';
  woodCtx.fillRect(0, 0, S, S);
  for (let p = 0; p < 8; p++) {
    const py = (p * S) / 8;
    const ph = S / 8;
    const shift = Math.floor((rand() - 0.5) * 16);
    woodCtx.fillStyle = `rgb(${114 + shift}, ${84 + Math.round(shift * 0.72)}, ${61 + Math.round(shift * 0.55)})`;
    woodCtx.fillRect(0, py, S, ph - 2);
    // Plank highlight top edge + recessed seam shadow
    woodCtx.fillStyle = 'rgba(225,198,166,0.14)';
    woodCtx.fillRect(0, py, S, 2);
    woodCtx.fillStyle = 'rgba(42,29,18,0.65)';
    woodCtx.fillRect(0, py + ph - 3, S, 3);
    // Flowing organic grain fibers
    for (let gr = 0; gr < 34; gr++) {
      const gy = py + 3 + rand() * (ph - 7);
      woodCtx.strokeStyle = rand() > 0.45 ? 'rgba(218,190,156,0.11)' : 'rgba(44,28,16,0.18)';
      woodCtx.lineWidth = 0.8 + rand() * 1.4;
      woodCtx.beginPath();
      woodCtx.moveTo(0, gy);
      for (let gx = 32; gx <= S; gx += 32) {
        woodCtx.lineTo(gx, gy + Math.sin(gx * 0.025 + gr * 1.3 + p) * 2.1);
      }
      woodCtx.stroke();
    }
    // Subtle wood knot
    if (rand() > 0.35) {
      const kx = 60 + rand() * (S - 120);
      const ky = py + ph * (0.3 + rand() * 0.4);
      const kg = woodCtx.createRadialGradient(kx, ky, 1, kx, ky, 14);
      kg.addColorStop(0, 'rgba(52,34,20,0.42)');
      kg.addColorStop(1, 'rgba(52,34,20,0)');
      woodCtx.fillStyle = kg;
      woodCtx.beginPath();
      woodCtx.ellipse(kx, ky, 16, 7, 0, 0, Math.PI * 2);
      woodCtx.fill();
    }
  }
  const woodColor = new THREE.CanvasTexture(woodC);
  woodColor.colorSpace = THREE.SRGBColorSpace;
  woodColor.wrapS = THREE.RepeatWrapping;
  woodColor.wrapT = THREE.RepeatWrapping;
  woodColor.anisotropy = maxAnisotropy;

  // 5. Layered Coastal Limestone / Granite Rock (striations, mineral flecks & crevice shading)
  const [rockC, rockCtx] = makeCanvas(S);
  rockCtx.fillStyle = '#8b857c';
  rockCtx.fillRect(0, 0, S, S);
  // Subtle geological horizontal strata
  for (let band = 0; band < 14; band++) {
    const by = (band / 14) * S;
    rockCtx.strokeStyle = band % 2 === 0 ? 'rgba(222,216,204,0.16)' : 'rgba(54,50,44,0.22)';
    rockCtx.lineWidth = 6 + rand() * 14;
    rockCtx.beginPath();
    for (let x = 0; x <= S; x += 16) {
      const yy = by + Math.sin((x / S) * Math.PI * 2 + band * 1.1) * 9;
      if (x === 0) rockCtx.moveTo(x, yy);
      else rockCtx.lineTo(x, yy);
    }
    rockCtx.stroke();
  }
  for (let i = 0; i < 420; i++) {
    const x = rand() * S;
    const y = rand() * S;
    const rx = 5 + rand() * 24;
    const ry = 3 + rand() * 12;
    rockCtx.fillStyle =
      rand() > 0.48 ? 'rgba(218,212,202,0.12)' : 'rgba(56,52,46,0.15)';
    rockCtx.beginPath();
    rockCtx.ellipse(x, y, rx, ry, (rand() - 0.5) * 0.6, 0, Math.PI * 2);
    rockCtx.fill();
  }
  // Fine mineral grain speckles
  for (let i = 0; i < 3800; i++) {
    rockCtx.fillStyle = rand() > 0.5 ? 'rgba(240,234,224,0.16)' : 'rgba(42,38,34,0.22)';
    rockCtx.fillRect(rand() * S, rand() * S, 1.5, 1.5);
  }
  // Subtle hairline weathering fissures
  for (let i = 0; i < 16; i++) {
    let cx = rand() * S;
    let cy = rand() * S;
    rockCtx.strokeStyle = 'rgba(42,39,35,0.24)';
    rockCtx.lineWidth = 1.1 + rand() * 1.2;
    rockCtx.beginPath();
    rockCtx.moveTo(cx, cy);
    for (let s = 0; s < 6; s++) {
      cx += (rand() - 0.5) * 42;
      cy += (rand() - 0.5) * 26;
      rockCtx.lineTo(cx, cy);
    }
    rockCtx.stroke();
  }
  const rockColor = new THREE.CanvasTexture(rockC);
  rockColor.colorSpace = THREE.SRGBColorSpace;
  rockColor.wrapS = THREE.RepeatWrapping;
  rockColor.wrapT = THREE.RepeatWrapping;
  rockColor.anisotropy = maxAnisotropy;

  // 6. Delicate Lacy Shoreline Sea-Foam Alpha (fine natural lace + tiny airy bubbles, zero solid blob look)
  const [foamC, foamCtx] = makeCanvas(S);
  foamCtx.clearRect(0, 0, S, S);
  const fg = foamCtx.createLinearGradient(0, 0, 0, S);
  fg.addColorStop(0.0, 'rgba(255,255,255,0)');
  fg.addColorStop(0.14, 'rgba(255,255,255,0.68)');
  fg.addColorStop(0.24, 'rgba(255,255,255,0.86)');
  fg.addColorStop(0.42, 'rgba(255,255,255,0.34)');
  fg.addColorStop(0.68, 'rgba(255,255,255,0.14)');
  fg.addColorStop(1.0, 'rgba(255,255,255,0)');
  foamCtx.fillStyle = fg;
  foamCtx.fillRect(0, 0, S, S);
  // Carve organic lacy gaps with destination-out so foam forms delicate coastal webbing
  foamCtx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 320; i++) {
    const x = rand() * S;
    const y = 95 + rand() * 355;
    const rx = 5 + rand() * 19;
    const ry = 4 + rand() * 14;
    foamCtx.fillStyle = `rgba(0,0,0,${(0.32 + rand() * 0.56).toFixed(2)})`;
    foamCtx.beginPath();
    foamCtx.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    foamCtx.fill();
  }
  foamCtx.globalCompositeOperation = 'source-over';
  // Fine frothy bubble filaments along leading swash edge
  for (let i = 0; i < 420; i++) {
    const x = rand() * S;
    const y = 65 + Math.pow(rand(), 1.4) * 290;
    const r = 1.6 + rand() * 6.5;
    foamCtx.fillStyle = `rgba(255,255,255,${(0.34 + rand() * 0.42).toFixed(2)})`;
    foamCtx.beginPath();
    foamCtx.arc(x, y, r, 0, Math.PI * 2);
    foamCtx.fill();
  }
  const foamAlpha = new THREE.CanvasTexture(foamC);
  foamAlpha.wrapS = THREE.RepeatWrapping;
  foamAlpha.wrapT = THREE.ClampToEdgeWrapping;
  foamAlpha.repeat.set(4, 1);

  // 6a. Soft Radial Frothy Foam Collar Alpha (for rocks/keep/pier in water — ZERO rectangular strips or outer white rings!)
  const [colC, colCtx] = makeCanvas(256);
  colCtx.clearRect(0, 0, 256, 256);
  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * Math.PI * 2 + (rand() - 0.5) * 0.25;
    const d = 58 + (rand() - 0.5) * 18;
    const rx = 18 + rand() * 18;
    const ry = 14 + rand() * 16;
    colCtx.save();
    colCtx.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d);
    colCtx.rotate(a);
    colCtx.scale(rx, ry);
    const cg = colCtx.createRadialGradient(0, 0, 0.1, 0, 0, 1.0);
    cg.addColorStop(0.0, 'rgba(255,255,255,0.46)');
    cg.addColorStop(0.55, 'rgba(255,255,255,0.22)');
    cg.addColorStop(1.0, 'rgba(255,255,255,0.0)');
    colCtx.fillStyle = cg;
    colCtx.beginPath();
    colCtx.arc(0, 0, 1.0, 0, Math.PI * 2);
    colCtx.fill();
    colCtx.restore();
  }
  const collarFoamAlpha = new THREE.CanvasTexture(colC);

  // 6b. Organic Irregular Coastal Puddle Alpha (soft feathered shore-pool lobes)
  const [pudC, pudCtx] = makeCanvas(256);
  pudCtx.clearRect(0, 0, 256, 256);
  const blobs: Array<[number, number, number, number, number]> = [
    [128, 128, 68, 52, 0.15],
    [92, 118, 42, 34, -0.35],
    [164, 134, 44, 32, 0.42],
    [122, 92, 36, 26, 0.2],
    [142, 162, 38, 28, -0.25],
    [76, 148, 24, 18, 0.5],
    [182, 108, 22, 18, -0.4],
  ];
  for (const [bx, by, rx, ry, rot] of blobs) {
    pudCtx.save();
    pudCtx.translate(bx, by);
    pudCtx.rotate(rot);
    pudCtx.scale(rx, ry);
    const pg2 = pudCtx.createRadialGradient(0, 0, 0.08, 0, 0, 1.0);
    pg2.addColorStop(0.0, 'rgba(255,255,255,0.92)');
    pg2.addColorStop(0.62, 'rgba(255,255,255,0.68)');
    pg2.addColorStop(0.86, 'rgba(255,255,255,0.22)');
    pg2.addColorStop(1.0, 'rgba(255,255,255,0.0)');
    pudCtx.fillStyle = pg2;
    pudCtx.beginPath();
    pudCtx.arc(0, 0, 1.0, 0, Math.PI * 2);
    pudCtx.fill();
    pudCtx.restore();
  }
  const puddleAlpha = new THREE.CanvasTexture(pudC);

  // 7. Underwater Sun Caustics Pattern — Organic seamless Voronoi/Worley webbing (ZERO circular rings!)
  const cauSize = 256;
  const [cauC, cauCtx] = makeCanvas(cauSize);
  const cauImg = cauCtx.createImageData(cauSize, cauSize);
  const cauData = cauImg.data;
  const cellCount = 26;
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < cellCount; i++) {
    pts.push([rand() * cauSize, rand() * cauSize]);
  }
  for (let y = 0; y < cauSize; y++) {
    for (let x = 0; x < cauSize; x++) {
      let d1 = 1e9;
      let d2 = 1e9;
      for (let i = 0; i < cellCount; i++) {
        let dx = Math.abs(x - pts[i][0]);
        let dy = Math.abs(y - pts[i][1]);
        if (dx > cauSize * 0.5) dx = cauSize - dx;
        if (dy > cauSize * 0.5) dy = cauSize - dy;
        const d = Math.hypot(dx, dy);
        if (d < d1) {
          d2 = d1;
          d1 = d;
        } else if (d < d2) {
          d2 = d;
        }
      }
      // Ridge brightness along Voronoi cell borders creates realistic shimmering caustic mesh
      const edge = Math.max(0, 1 - (d2 - d1) / 14.0);
      const ridge = Math.pow(edge, 2.6);
      const soft = Math.pow(Math.max(0, 1 - (d2 - d1) / 28.0), 3.0) * 0.25;
      const lum = Math.min(255, Math.round((ridge * 0.85 + soft) * 255));
      const idx = (y * cauSize + x) * 4;
      cauData[idx] = Math.min(255, Math.round(lum * 0.88));
      cauData[idx + 1] = Math.min(255, Math.round(lum * 0.98));
      cauData[idx + 2] = lum;
      cauData[idx + 3] = 255;
    }
  }
  cauCtx.putImageData(cauImg, 0, 0);
  const causticsMap = new THREE.CanvasTexture(cauC);
  causticsMap.wrapS = THREE.RepeatWrapping;
  causticsMap.wrapT = THREE.RepeatWrapping;
  causticsMap.repeat.set(3.2, 2.4);

  // 7a. Soft Feathered Organic Foam Ripple Alpha (replaces crisp concentric ring artifact!)
  const [ripC, ripCtx] = makeCanvas(128);
  ripCtx.clearRect(0, 0, 128, 128);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2 + (rand() - 0.5) * 0.2;
    const d = 36 + (rand() - 0.5) * 6;
    const rx = 14 + rand() * 8;
    const ry = 8 + rand() * 5;
    ripCtx.save();
    ripCtx.translate(64 + Math.cos(a) * d, 64 + Math.sin(a) * d);
    ripCtx.rotate(a + Math.PI * 0.5);
    ripCtx.scale(rx, ry);
    const rg = ripCtx.createRadialGradient(0, 0, 0.05, 0, 0, 1.0);
    rg.addColorStop(0.0, 'rgba(255,255,255,0.38)');
    rg.addColorStop(0.6, 'rgba(255,255,255,0.12)');
    rg.addColorStop(1.0, 'rgba(255,255,255,0.0)');
    ripCtx.fillStyle = rg;
    ripCtx.beginPath();
    ripCtx.arc(0, 0, 1.0, 0, Math.PI * 2);
    ripCtx.fill();
    ripCtx.restore();
  }
  const rippleAlpha = new THREE.CanvasTexture(ripC);

  // 7a-2. Very Soft Seabed Projected Shadow Blob for floating boats, driftwood & fish
  const [shC, shCtx] = makeCanvas(128);
  shCtx.clearRect(0, 0, 128, 128);
  const sg = shCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
  sg.addColorStop(0.0, 'rgba(8,26,42,0.72)');
  sg.addColorStop(0.48, 'rgba(10,30,48,0.42)');
  sg.addColorStop(0.78, 'rgba(12,34,52,0.14)');
  sg.addColorStop(1.0, 'rgba(12,34,52,0.0)');
  shCtx.fillStyle = sg;
  shCtx.fillRect(0, 0, 128, 128);
  const shadowBlobAlpha = new THREE.CanvasTexture(shC);

  // 7a-3. Crisp Coastal Striped Beach Umbrella Canopy Texture
  const [umbC, umbCtx] = makeCanvas(256);
  const stripes = 8;
  for (let i = 0; i < stripes; i++) {
    const x0 = (i / stripes) * 256;
    const w = 256 / stripes;
    umbCtx.fillStyle = i % 2 === 0 ? '#e35547' : '#f7f2e8';
    umbCtx.fillRect(x0, 0, w + 1, 256);
  }
  // Subtle stitched fabric weave tint near rim
  const umbGrad = umbCtx.createLinearGradient(0, 0, 0, 256);
  umbGrad.addColorStop(0.0, 'rgba(255,250,240,0.18)');
  umbGrad.addColorStop(0.75, 'rgba(0,0,0,0.0)');
  umbGrad.addColorStop(1.0, 'rgba(60,30,20,0.22)');
  umbCtx.fillStyle = umbGrad;
  umbCtx.fillRect(0, 0, 256, 256);
  const umbrellaStripeMap = new THREE.CanvasTexture(umbC);
  umbrellaStripeMap.colorSpace = THREE.SRGBColorSpace;
  umbrellaStripeMap.wrapS = THREE.RepeatWrapping;
  umbrellaStripeMap.wrapT = THREE.ClampToEdgeWrapping;
  umbrellaStripeMap.anisotropy = maxAnisotropy;

  // 7b. Soft Circular Radial Alpha Sprite for splashes, sand dust, snow & blossoms
  const [partC, partCtx] = makeCanvas(128);
  partCtx.clearRect(0, 0, 128, 128);
  const pg = partCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
  pg.addColorStop(0.0, 'rgba(255,255,255,1.0)');
  pg.addColorStop(0.38, 'rgba(255,255,255,0.78)');
  pg.addColorStop(0.72, 'rgba(255,255,255,0.28)');
  pg.addColorStop(1.0, 'rgba(255,255,255,0.0)');
  partCtx.fillStyle = pg;
  partCtx.fillRect(0, 0, 128, 128);
  const softParticleMap = new THREE.CanvasTexture(partC);
  softParticleMap.colorSpace = THREE.SRGBColorSpace;

  // 8. Painted Feathered Palm Frond Alpha-Cutout Texture
  const [palmC, palmCtx] = makeCanvas(S);
  palmCtx.clearRect(0, 0, S, S);
  const stemGrad = palmCtx.createLinearGradient(0, S, 0, 0);
  stemGrad.addColorStop(0, '#5a6e2e');
  stemGrad.addColorStop(0.6, '#4d7d2e');
  stemGrad.addColorStop(1, '#7ca33c');
  palmCtx.fillStyle = stemGrad;
  palmCtx.beginPath();
  palmCtx.moveTo(S * 0.482, S);
  palmCtx.lineTo(S * 0.518, S);
  palmCtx.lineTo(S * 0.503, 18);
  palmCtx.lineTo(S * 0.497, 18);
  palmCtx.closePath();
  palmCtx.fill();

  const leaflets = 26;
  for (let i = 0; i < leaflets; i++) {
    const t = i / (leaflets - 1);
    const y = S - 28 - t * (S - 54);
    const span = Math.sin(Math.pow(t, 0.72) * Math.PI) * (S * 0.46) + 22 * (1 - t);
    const width = 13 - t * 6.5;
    const droop = 16 + (1 - t) * 18;
    for (const side of [-1, 1]) {
      const tipX = S * 0.5 + side * span;
      const tipY = y - droop;
      const ctrlX = S * 0.5 + side * span * 0.52;
      const ctrlY = y - droop * 1.15;
      const lg = palmCtx.createLinearGradient(S * 0.5, y, tipX, tipY);
      const shade = i % 2 === 0 ? 0 : 12;
      lg.addColorStop(0, `rgb(${44 + shade}, ${112 + shade}, ${38})`);
      lg.addColorStop(0.55, `rgb(${68 + shade}, ${146 + shade}, ${48})`);
      lg.addColorStop(1, `rgb(${112 + shade}, ${172 + shade}, ${62})`);
      palmCtx.fillStyle = lg;
      palmCtx.beginPath();
      palmCtx.moveTo(S * 0.5, y + width * 0.35);
      palmCtx.quadraticCurveTo(ctrlX, ctrlY + width * 0.55, tipX, tipY);
      palmCtx.quadraticCurveTo(ctrlX, ctrlY - width * 0.5, S * 0.5, y - width * 0.55);
      palmCtx.closePath();
      palmCtx.fill();
    }
  }
  const palmFrondMap = new THREE.CanvasTexture(palmC);
  palmFrondMap.colorSpace = THREE.SRGBColorSpace;
  palmFrondMap.anisotropy = maxAnisotropy;

  // 9. Painted Coastal Grass Tuft Alpha-Cutout Texture
  const [grassC, grassCtx] = makeCanvas(S);
  grassCtx.clearRect(0, 0, S, S);
  const blades = 17;
  for (let i = 0; i < blades; i++) {
    const f = i / (blades - 1) - 0.5;
    const baseX = S * 0.5 + f * 170 + (rand() - 0.5) * 20;
    const h = 230 + (1 - Math.abs(f) * 1.3) * 190 + rand() * 55;
    const bend = f * 240 + (rand() - 0.5) * 90;
    const bw = 12 + rand() * 8;
    const bg = grassCtx.createLinearGradient(baseX, S, baseX + bend, S - h);
    const v = Math.floor((rand() - 0.5) * 20);
    bg.addColorStop(0, `rgb(${42 + v}, ${92 + v}, ${34})`);
    bg.addColorStop(0.55, `rgb(${84 + v}, ${148 + v}, ${54})`);
    bg.addColorStop(1, `rgb(${168 + v}, ${196 + v}, ${92})`);
    grassCtx.fillStyle = bg;
    grassCtx.beginPath();
    grassCtx.moveTo(baseX - bw * 0.5, S);
    grassCtx.quadraticCurveTo(baseX + bend * 0.35 - bw * 0.25, S - h * 0.58, baseX + bend, S - h);
    grassCtx.quadraticCurveTo(baseX + bend * 0.35 + bw * 0.28, S - h * 0.54, baseX + bw * 0.5, S);
    grassCtx.closePath();
    grassCtx.fill();
  }
  const grassTuftMap = new THREE.CanvasTexture(grassC);
  grassTuftMap.colorSpace = THREE.SRGBColorSpace;
  grassTuftMap.anisotropy = maxAnisotropy;

  // 10. Soft Layered Coastal Shrub Leaf Cluster
  const [shrubC, shrubCtx] = makeCanvas(S);
  shrubCtx.clearRect(0, 0, S, S);
  const cx = S * 0.5;
  const cy = S * 0.54;
  for (let i = 0; i < 64; i++) {
    const a = rand() * Math.PI * 2;
    const dist = Math.sqrt(rand()) * 165;
    const lx = cx + Math.cos(a) * dist;
    const ly = cy + Math.sin(a) * dist * 0.85;
    const rx = 28 + rand() * 34;
    const ry = 18 + rand() * 20;
    const bright = 1 - ly / S;
    const gCol = Math.floor(110 + bright * 68 + (rand() - 0.5) * 26);
    const rCol = Math.floor(54 + bright * 46 + (rand() - 0.5) * 20);
    shrubCtx.save();
    shrubCtx.translate(lx, ly);
    shrubCtx.rotate(a + (rand() - 0.5) * 0.6);
    shrubCtx.fillStyle = `rgb(${rCol}, ${gCol}, 46)`;
    shrubCtx.beginPath();
    shrubCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    shrubCtx.fill();
    shrubCtx.restore();
  }
  const shrubLeafMap = new THREE.CanvasTexture(shrubC);
  shrubLeafMap.colorSpace = THREE.SRGBColorSpace;
  shrubLeafMap.anisotropy = maxAnisotropy;

  // 11. Terracotta Brick Masonry (Color + Sobel Normal)
  const [brickC, brickCtx] = makeCanvas(256);
  const [brickBC, brickBCtx] = makeCanvas(256);
  brickCtx.fillStyle = '#c8bfb0';
  brickCtx.fillRect(0, 0, 256, 256);
  brickBCtx.fillStyle = '#404040';
  brickBCtx.fillRect(0, 0, 256, 256);
  const bRows = 8;
  const bCols = 4;
  const bh = 256 / bRows;
  const bw = 256 / bCols;
  for (let r = 0; r < bRows; r++) {
    const off = (r % 2) * (bw * 0.5);
    for (let c = -1; c <= bCols; c++) {
      const bx = c * bw + off + 3;
      const by = r * bh + 3;
      const rw = bw - 6;
      const rh = bh - 6;
      const shade = Math.floor((rand() - 0.5) * 32);
      brickCtx.fillStyle = `rgb(${168 + shade}, ${88 + Math.round(shade * 0.55)}, ${62 + Math.round(shade * 0.45)})`;
      brickCtx.fillRect(bx, by, rw, rh);
      brickCtx.fillStyle = 'rgba(255,220,195,0.12)';
      brickCtx.fillRect(bx, by, rw, 3);
      brickCtx.fillStyle = 'rgba(60,25,18,0.18)';
      brickCtx.fillRect(bx, by + rh - 3, rw, 3);
      const bv = 195 + Math.floor((rand() - 0.5) * 28);
      brickBCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      brickBCtx.fillRect(bx, by, rw, rh);
    }
  }
  const brickColor = new THREE.CanvasTexture(brickC);
  brickColor.colorSpace = THREE.SRGBColorSpace;
  brickColor.wrapS = brickColor.wrapT = THREE.RepeatWrapping;
  brickColor.repeat.set(1.5, 1.5);
  brickColor.anisotropy = maxAnisotropy;
  const brickNormal = buildNormalFromBumpCanvas(brickBC, 1.9, maxAnisotropy, 1.5, 1.5);

  // 12. Dressed Ashlar Stone Blocks (Color + Sobel Normal)
  const [stC, stCtx] = makeCanvas(256);
  const [stBC, stBCtx] = makeCanvas(256);
  stCtx.fillStyle = '#5c6060';
  stCtx.fillRect(0, 0, 256, 256);
  stBCtx.fillStyle = '#383838';
  stBCtx.fillRect(0, 0, 256, 256);
  const sRows = 6;
  const sCols = 3;
  const sh = 256 / sRows;
  const sw = 256 / sCols;
  for (let r = 0; r < sRows; r++) {
    const off = (r % 2) * (sw * 0.5);
    for (let c = -1; c <= sCols; c++) {
      const sx = c * sw + off + 3;
      const sy = r * sh + 3;
      const rw = sw - 6;
      const rh = sh - 6;
      const v = 132 + Math.floor((rand() - 0.5) * 32);
      stCtx.fillStyle = `rgb(${v}, ${v + 2}, ${v - 2})`;
      stCtx.fillRect(sx, sy, rw, rh);
      if (rand() > 0.7) {
        stCtx.fillStyle = 'rgba(72, 102, 68, 0.18)';
        stCtx.fillRect(sx, sy + rh - 8, rw, 8);
      }
      const bv = 190 + Math.floor((rand() - 0.5) * 34);
      stBCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      stBCtx.fillRect(sx, sy, rw, rh);
    }
  }
  const stoneBlockColor = new THREE.CanvasTexture(stC);
  stoneBlockColor.colorSpace = THREE.SRGBColorSpace;
  stoneBlockColor.wrapS = stoneBlockColor.wrapT = THREE.RepeatWrapping;
  stoneBlockColor.repeat.set(1.4, 1.4);
  stoneBlockColor.anisotropy = maxAnisotropy;
  const stoneBlockNormal = buildNormalFromBumpCanvas(stBC, 1.8, maxAnisotropy, 1.4, 1.4);

  // 13. Warm Adobe / Packed Earth Plaster
  const [eC, eCtx] = makeCanvas(256);
  eCtx.fillStyle = '#c4986d';
  eCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 160; i++) {
    const ex = rand() * 256;
    const ey = rand() * 256;
    const er = 12 + rand() * 32;
    const eg = eCtx.createRadialGradient(ex, ey, 2, ex, ey, er);
    eg.addColorStop(0, rand() > 0.5 ? 'rgba(232,196,158,0.16)' : 'rgba(130,86,52,0.16)');
    eg.addColorStop(1, 'rgba(0,0,0,0)');
    eCtx.fillStyle = eg;
    eCtx.beginPath();
    eCtx.arc(ex, ey, er, 0, Math.PI * 2);
    eCtx.fill();
  }
  const earthColor = new THREE.CanvasTexture(eC);
  earthColor.colorSpace = THREE.SRGBColorSpace;
  earthColor.wrapS = earthColor.wrapT = THREE.RepeatWrapping;
  earthColor.anisotropy = maxAnisotropy;

  // 14. Tileable Coastal Water Normal + Satin-Matte Roughness (eliminates plastic glare!)
  const wSize = 256;
  const [wBC, wBCtx] = makeCanvas(wSize);
  const wBImg = wBCtx.createImageData(wSize, wSize);
  const wBD = wBImg.data;
  const [wRC, wRCtx] = makeCanvas(wSize);
  const wRImg = wRCtx.createImageData(wSize, wSize);
  const wRD = wRImg.data;
  const TAU = Math.PI * 2;
  for (let y = 0; y < wSize; y++) {
    const v = y / wSize;
    for (let x = 0; x < wSize; x++) {
      const u = x / wSize;
      // Seamless periodic isotropic domain-warped ripples (eliminates repeating diagonal sine stripes!)
      const warpX = Math.sin(v * TAU * 2 + 0.6) * 0.08 + Math.cos(u * TAU * 2 - 1.1) * 0.06;
      const warpY = Math.cos(u * TAU * 2 + 1.4) * 0.08 + Math.sin(v * TAU * 3 + 0.3) * 0.06;
      const uu = u + warpX;
      const vv = v + warpY;
      const h1 = Math.sin(uu * TAU * 2) * Math.cos(vv * TAU * 2 + 0.5) * 0.26;
      const h2 = Math.cos((uu - vv * 0.5) * TAU * 3 + 0.8) * Math.sin((vv + uu * 0.5) * TAU * 2 - 0.4) * 0.20;
      const h3 = Math.sin(uu * TAU * 4 + 1.9) * Math.cos(vv * TAU * 4 + 2.3) * 0.14;
      const h4 = Math.cos(uu * TAU * 6 - 0.7) * Math.sin(vv * TAU * 5 + 3.1) * 0.09;
      const h5 = Math.sin((uu * 3 + vv * 5) * TAU + 0.5) * Math.cos((uu * 5 - vv * 3) * TAU) * 0.055;
      const swell = (h1 + h2 + h3 + h4 + h5) * 0.5 + 0.5;
      const bVal = Math.max(0, Math.min(255, Math.round(swell * 255)));
      // Smooth satin roughness (~0.42..0.62) keeps water silky and reflective without striped glare.
      const rough = 0.44 + (1 - Math.abs(h3 + h4) * 1.1) * 0.10 + h5 * 0.32;
      const rVal = Math.max(108, Math.min(162, Math.round(rough * 255)));
      const idx = (y * wSize + x) * 4;
      wBD[idx] = wBD[idx + 1] = wBD[idx + 2] = bVal;
      wBD[idx + 3] = 255;
      wRD[idx] = wRD[idx + 1] = wRD[idx + 2] = rVal;
      wRD[idx + 3] = 255;
    }
  }
  wBCtx.putImageData(wBImg, 0, 0);
  wRCtx.putImageData(wRImg, 0, 0);
  const waterNormal = buildNormalFromBumpCanvas(wBC, 1.15, maxAnisotropy, 3.5, 3.5);
  const waterRoughness = new THREE.CanvasTexture(wRC);
  waterRoughness.colorSpace = THREE.NoColorSpace;
  waterRoughness.wrapS = waterRoughness.wrapT = THREE.RepeatWrapping;
  waterRoughness.repeat.set(3.5, 3.5);
  waterRoughness.anisotropy = maxAnisotropy;

  // 15. Organic Branching Crack & Weathering Map (for smooth multi-stage damage on ALL assets!)
  const ckSize = 256;
  const [ckC, ckCtx] = makeCanvas(ckSize);
  ckCtx.fillStyle = '#000000';
  ckCtx.fillRect(0, 0, ckSize, ckSize);
  const drawBranchCrack = (
    sx: number,
    sy: number,
    angle: number,
    len: number,
    width: number,
    depth: number,
  ) => {
    let cx = sx;
    let cy = sy;
    let a = angle;
    const steps = Math.max(4, Math.floor(len / 5));
    for (let s = 0; s < steps; s++) {
      const seg = len / steps;
      a += (rand() - 0.5) * 0.52;
      const nx = cx + Math.cos(a) * seg;
      const ny = cy + Math.sin(a) * seg;
      const fade = 1 - (s / steps) * 0.65;
      // Soft chipped outer edge
      ckCtx.strokeStyle = `rgba(110,110,110,${(0.28 * fade).toFixed(3)})`;
      ckCtx.lineWidth = Math.max(1.2, width * 2.2 * fade);
      ckCtx.lineCap = 'round';
      for (const ox of [-ckSize, 0, ckSize]) {
        for (const oy of [-ckSize, 0, ckSize]) {
          if (Math.abs(cx + ox - ckSize / 2) > ckSize * 0.72 && Math.abs(nx + ox - ckSize / 2) > ckSize * 0.72) continue;
          if (Math.abs(cy + oy - ckSize / 2) > ckSize * 0.72 && Math.abs(ny + oy - ckSize / 2) > ckSize * 0.72) continue;
          ckCtx.beginPath();
          ckCtx.moveTo(cx + ox, cy + oy);
          ckCtx.lineTo(nx + ox, ny + oy);
          ckCtx.stroke();
        }
      }
      // Crisp deep inner fissure
      ckCtx.strokeStyle = `rgba(255,255,255,${(0.88 * fade).toFixed(3)})`;
      ckCtx.lineWidth = Math.max(0.7, width * fade);
      for (const ox of [-ckSize, 0, ckSize]) {
        for (const oy of [-ckSize, 0, ckSize]) {
          if (Math.abs(cx + ox - ckSize / 2) > ckSize * 0.72 && Math.abs(nx + ox - ckSize / 2) > ckSize * 0.72) continue;
          if (Math.abs(cy + oy - ckSize / 2) > ckSize * 0.72 && Math.abs(ny + oy - ckSize / 2) > ckSize * 0.72) continue;
          ckCtx.beginPath();
          ckCtx.moveTo(cx + ox, cy + oy);
          ckCtx.lineTo(nx + ox, ny + oy);
          ckCtx.stroke();
        }
      }
      if (depth > 0 && s > 1 && rand() < 0.36) {
        const side = rand() > 0.5 ? 1 : -1;
        drawBranchCrack(nx, ny, a + side * (0.45 + rand() * 0.55), len * (0.38 + rand() * 0.25), width * 0.62, depth - 1);
      }
      cx = nx;
      cy = ny;
    }
  };
  for (let i = 0; i < 14; i++) {
    drawBranchCrack(rand() * ckSize, rand() * ckSize, rand() * TAU, 38 + rand() * 58, 2.2 + rand() * 1.4, 2);
  }
  const crackMap = new THREE.CanvasTexture(ckC);
  crackMap.colorSpace = THREE.NoColorSpace;
  crackMap.wrapS = crackMap.wrapT = THREE.RepeatWrapping;
  crackMap.anisotropy = maxAnisotropy;

  // 16. Soft Painterly Cloud Puff Sprite Texture (airy organic wisps, warm sunlit crown!)
  const cpSize = 256;
  const [cpC, cpCtx] = makeCanvas(cpSize);
  cpCtx.clearRect(0, 0, cpSize, cpSize);
  for (let i = 0; i < 18; i++) {
    const ang = (i / 18) * TAU + (rand() - 0.5) * 0.4;
    const dist = i === 0 ? 0 : 18 + rand() * 50;
    const px = cpSize * 0.5 + Math.cos(ang) * dist;
    const py = cpSize * 0.5 + Math.sin(ang) * dist * 0.72;
    const pr = 42 + rand() * 48;
    const cg = cpCtx.createRadialGradient(px, py - pr * 0.14, 4, px, py, pr);
    const shade = py < cpSize * 0.52 ? 255 : 230;
    cg.addColorStop(0, `rgba(${shade},${Math.min(255, shade + 2)},${Math.min(255, shade + 8)},0.46)`);
    cg.addColorStop(0.55, `rgba(${shade - 6},${shade - 2},${Math.min(255, shade + 10)},0.22)`);
    cg.addColorStop(1, 'rgba(220,232,245,0)');
    cpCtx.fillStyle = cg;
    cpCtx.beginPath();
    cpCtx.arc(px, py, pr, 0, TAU);
    cpCtx.fill();
  }
  const cloudPuffMap = new THREE.CanvasTexture(cpC);
  cloudPuffMap.colorSpace = THREE.SRGBColorSpace;
  cloudPuffMap.anisotropy = maxAnisotropy;

  // 17. Sun Core Texture (warm limb-darkened solar disc with feathered edge)
  const scSize = 256;
  const [scC, scCtx] = makeCanvas(scSize);
  const scG = scCtx.createRadialGradient(scSize / 2, scSize / 2, 12, scSize / 2, scSize / 2, scSize / 2);
  scG.addColorStop(0, 'rgba(255,254,245,1)');
  scG.addColorStop(0.36, 'rgba(255,246,214,0.98)');
  scG.addColorStop(0.52, 'rgba(255,214,132,0.84)');
  scG.addColorStop(0.68, 'rgba(255,178,94,0.34)');
  scG.addColorStop(1, 'rgba(255,150,70,0)');
  scCtx.fillStyle = scG;
  scCtx.fillRect(0, 0, scSize, scSize);
  const sunCoreMap = new THREE.CanvasTexture(scC);
  sunCoreMap.colorSpace = THREE.SRGBColorSpace;

  // 18. Sun Corona Texture (soft atmospheric halo + delicate feathered rays)
  const snSize = 256;
  const [snC, snCtx] = makeCanvas(snSize);
  snCtx.clearRect(0, 0, snSize, snSize);
  const snBase = snCtx.createRadialGradient(snSize / 2, snSize / 2, 8, snSize / 2, snSize / 2, snSize / 2);
  snBase.addColorStop(0, 'rgba(255,244,205,0.68)');
  snBase.addColorStop(0.24, 'rgba(255,218,145,0.34)');
  snBase.addColorStop(0.58, 'rgba(255,186,108,0.09)');
  snBase.addColorStop(1, 'rgba(255,165,92,0)');
  snCtx.fillStyle = snBase;
  snCtx.fillRect(0, 0, snSize, snSize);
  snCtx.save();
  snCtx.translate(snSize / 2, snSize / 2);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU + (rand() - 0.5) * 0.14;
    const len = 78 + rand() * 44;
    const rayW = 0.045 + rand() * 0.06;
    const rg = snCtx.createRadialGradient(0, 0, 12, 0, 0, len);
    rg.addColorStop(0, 'rgba(255,242,200,0.22)');
    rg.addColorStop(0.6, 'rgba(255,212,135,0.08)');
    rg.addColorStop(1, 'rgba(255,190,110,0)');
    snCtx.fillStyle = rg;
    snCtx.beginPath();
    snCtx.moveTo(0, 0);
    snCtx.arc(0, 0, len, a - rayW, a + rayW);
    snCtx.closePath();
    snCtx.fill();
  }
  snCtx.restore();
  const sunCoronaMap = new THREE.CanvasTexture(snC);
  sunCoronaMap.colorSpace = THREE.SRGBColorSpace;

  // 19. Soft Moon Disc Texture (subtle organic lunar maria/craters for night mode!)
  const mnSize = 256;
  const [mnC, mnCtx] = makeCanvas(mnSize);
  const mnBase = mnCtx.createRadialGradient(mnSize * 0.46, mnSize * 0.44, 10, mnSize / 2, mnSize / 2, mnSize * 0.34);
  mnBase.addColorStop(0, 'rgba(248,252,255,1)');
  mnBase.addColorStop(0.75, 'rgba(218,230,248,0.96)');
  mnBase.addColorStop(0.96, 'rgba(182,202,232,0.55)');
  mnBase.addColorStop(1, 'rgba(160,185,220,0)');
  mnCtx.fillStyle = mnBase;
  mnCtx.beginPath();
  mnCtx.arc(mnSize / 2, mnSize / 2, mnSize * 0.36, 0, TAU);
  mnCtx.fill();
  mnCtx.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 16; i++) {
    const cx = mnSize * 0.5 + (rand() - 0.5) * 115;
    const cy = mnSize * 0.5 + (rand() - 0.5) * 115;
    const cr = 8 + rand() * 20;
    const cg = mnCtx.createRadialGradient(cx, cy, 1, cx, cy, cr);
    cg.addColorStop(0, 'rgba(148,168,198,0.22)');
    cg.addColorStop(1, 'rgba(148,168,198,0)');
    mnCtx.fillStyle = cg;
    mnCtx.beginPath();
    mnCtx.arc(cx, cy, cr, 0, TAU);
    mnCtx.fill();
  }
  mnCtx.globalCompositeOperation = 'source-over';
  const moonMap = new THREE.CanvasTexture(mnC);
  moonMap.colorSpace = THREE.SRGBColorSpace;

  return {
    sandColor,
    sandBump,
    sandNormal,
    sandRoughness,
    castleColor,
    castleBump,
    castleNormal,
    castleRoughness,
    wetRingAlpha,
    strataColor,
    strataNormal,
    woodColor,
    rockColor,
    foamAlpha,
    collarFoamAlpha,
    puddleAlpha,
    causticsMap,
    rippleAlpha,
    shadowBlobAlpha,
    umbrellaStripeMap,
    softParticleMap,
    palmFrondMap,
    grassTuftMap,
    shrubLeafMap,
    brickColor,
    brickNormal,
    stoneBlockColor,
    stoneBlockNormal,
    earthColor,
    waterNormal,
    waterRoughness,
    crackMap,
    cloudPuffMap,
    sunCoreMap,
    sunCoronaMap,
    moonMap,
    dispose: () => {
      sandColor.dispose();
      sandBump.dispose();
      sandNormal.dispose();
      sandRoughness.dispose();
      castleColor.dispose();
      castleBump.dispose();
      castleNormal.dispose();
      castleRoughness.dispose();
      wetRingAlpha.dispose();
      strataColor.dispose();
      strataNormal.dispose();
      woodColor.dispose();
      rockColor.dispose();
      foamAlpha.dispose();
      collarFoamAlpha.dispose();
      puddleAlpha.dispose();
      causticsMap.dispose();
      rippleAlpha.dispose();
      shadowBlobAlpha.dispose();
      umbrellaStripeMap.dispose();
      softParticleMap.dispose();
      palmFrondMap.dispose();
      grassTuftMap.dispose();
      shrubLeafMap.dispose();
      brickColor.dispose();
      brickNormal.dispose();
      stoneBlockColor.dispose();
      stoneBlockNormal.dispose();
      earthColor.dispose();
      waterNormal.dispose();
      waterRoughness.dispose();
      crackMap.dispose();
      cloudPuffMap.dispose();
      sunCoreMap.dispose();
      sunCoronaMap.dispose();
      moonMap.dispose();
    },
  };
}
