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
  strataRoughness: THREE.CanvasTexture;
  woodColor: THREE.CanvasTexture;
  woodNormal: THREE.CanvasTexture;
  woodRoughness: THREE.CanvasTexture;
  rockColor: THREE.CanvasTexture;
  rockNormal: THREE.CanvasTexture;
  rockRoughness: THREE.CanvasTexture;
  foamAlpha: THREE.CanvasTexture;
  collarFoamAlpha: THREE.CanvasTexture;
  puddleAlpha: THREE.CanvasTexture;
  causticsMap: THREE.CanvasTexture;
  rippleAlpha: THREE.CanvasTexture;
  shadowBlobAlpha: THREE.CanvasTexture;
  umbrellaStripeMap: THREE.CanvasTexture;
  softParticleMap: THREE.CanvasTexture;
  palmFrondMap: THREE.CanvasTexture;
  palmFrondNormal: THREE.CanvasTexture;
  grassTuftMap: THREE.CanvasTexture;
  grassTuftNormal: THREE.CanvasTexture;
  shrubLeafMap: THREE.CanvasTexture;
  shrubLeafNormal: THREE.CanvasTexture;
  brickColor: THREE.CanvasTexture;
  brickNormal: THREE.CanvasTexture;
  brickRoughness: THREE.CanvasTexture;
  stoneBlockColor: THREE.CanvasTexture;
  stoneBlockNormal: THREE.CanvasTexture;
  stoneBlockRoughness: THREE.CanvasTexture;
  earthColor: THREE.CanvasTexture;
  earthNormal: THREE.CanvasTexture;
  earthRoughness: THREE.CanvasTexture;
  roofTileColor: THREE.CanvasTexture;
  roofTileNormal: THREE.CanvasTexture;
  roofTileRoughness: THREE.CanvasTexture;
  cabanaStripeColor: THREE.CanvasTexture;
  cabanaStripeNormal: THREE.CanvasTexture;
  cabanaStripeRoughness: THREE.CanvasTexture;
  warmGlowMap: THREE.CanvasTexture;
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
        Math.sin(nx * 2.0 + Math.cos(ny * 3.0) * 0.7) * 3.2 +
        Math.cos(ny * 4.0 - Math.sin(nx * 3.0) * 0.5) * 2.2;
      const n = rand();
      // Velvet-soft micro-grain spread (eliminates noisy salt-and-pepper look)
      const fine = (n + rand() - 1.0) * 6.8;
      const delta = fine + patch * 0.45;

      cd[p] = Math.min(255, Math.max(0, cd[p] + delta * 0.99));
      cd[p + 1] = Math.min(255, Math.max(0, cd[p + 1] + delta * 0.97));
      cd[p + 2] = Math.min(255, Math.max(0, cd[p + 2] + delta * 0.93));

      const bv = Math.min(255, Math.max(0, bd[p] + fine * 0.85 + patch * 0.45));
      bd[p] = bv;
      bd[p + 1] = bv;
      bd[p + 2] = bv;

      // Calm strictly matte dry coastal sand roughness (232..254)
      const rv = Math.min(254, Math.max(228, baseRoughByte + (n > 0.985 ? -10 : (n - 0.5) * 10)));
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
      if (ripple > 0.05) {
        sandCtx.fillStyle = `rgba(255,252,246,${((ripple - 0.05) * 0.065).toFixed(3)})`;
        sandCtx.fillRect(x, y, 2, 1);
      } else if (ripple < -0.05) {
        sandCtx.fillStyle = `rgba(146,136,120,${((-ripple - 0.05) * 0.06).toFixed(3)})`;
        sandCtx.fillRect(x, y, 2, 1);
      }
      const bv = Math.floor(128 + ripple * 11);
      bumpCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bumpCtx.fillRect(x, y, 2, 1);
    }
  }
  paintSandGrainLayer(sandCtx, bumpCtx, roughCtx, S, rand, 3200, 140, 246);

  const sandColor = new THREE.CanvasTexture(sandC);
  sandColor.colorSpace = THREE.SRGBColorSpace;
  sandColor.wrapS = sandColor.wrapT = THREE.RepeatWrapping;
  sandColor.repeat.set(beachRepeat, beachRepeat);
  sandColor.anisotropy = maxAnisotropy;

  const sandBump = new THREE.CanvasTexture(bumpC);
  sandBump.wrapS = sandBump.wrapT = THREE.RepeatWrapping;
  sandBump.repeat.set(beachRepeat, beachRepeat);
  sandBump.anisotropy = maxAnisotropy;

  const sandNormal = buildNormalFromBumpCanvas(bumpC, 0.48, maxAnisotropy, beachRepeat, beachRepeat);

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

  paintSandGrainLayer(castleCtx, castleBCtx, castleRCtx, S, rand, 3600, 180, 245);

  const castleColor = new THREE.CanvasTexture(castleC);
  castleColor.colorSpace = THREE.SRGBColorSpace;
  castleColor.wrapS = castleColor.wrapT = THREE.RepeatWrapping;
  castleColor.anisotropy = maxAnisotropy;

  const castleBump = new THREE.CanvasTexture(castleBC);
  castleBump.wrapS = castleBump.wrapT = THREE.RepeatWrapping;
  castleBump.anisotropy = maxAnisotropy;

  const castleNormal = buildNormalFromBumpCanvas(castleBC, 0.52, maxAnisotropy, 1, 1);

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
  g.addColorStop(0.0, '#e3d9c6');
  g.addColorStop(0.16, '#d1c3ab');
  g.addColorStop(0.38, '#b3a086');
  g.addColorStop(0.68, '#877661');
  g.addColorStop(1.0, '#5e5348');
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
  strataNormal.colorSpace = THREE.NoColorSpace;

  const [strataRC, strataRCtx] = makeCanvas(S);
  const srg = strataRCtx.createLinearGradient(0, 0, 0, S);
  // Dry bright sandy upper lip (very matte ~0.95) -> slightly denser damp lower bedrock (~0.74)
  srg.addColorStop(0.0, '#f2f2f2');
  srg.addColorStop(0.32, '#e2e2e2');
  srg.addColorStop(0.68, '#c8c8c8');
  srg.addColorStop(1.0, '#b0b0b0');
  strataRCtx.fillStyle = srg;
  strataRCtx.fillRect(0, 0, S, S);
  for (let band = 0; band < 18; band++) {
    const by = (band / 18) * S;
    strataRCtx.strokeStyle = band % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(90,90,90,0.24)';
    strataRCtx.lineWidth = 4 + rand() * 7;
    strataRCtx.beginPath();
    for (let x = 0; x <= S; x += 16) {
      const yy = by + Math.sin(x * 0.02 + band * 1.4) * 7;
      if (x === 0) strataRCtx.moveTo(x, yy);
      else strataRCtx.lineTo(x, yy);
    }
    strataRCtx.stroke();
  }
  const strataRoughness = new THREE.CanvasTexture(strataRC);
  strataRoughness.wrapS = THREE.RepeatWrapping;
  strataRoughness.wrapT = THREE.ClampToEdgeWrapping;
  strataRoughness.anisotropy = maxAnisotropy;
  strataRoughness.colorSpace = THREE.NoColorSpace;

  // 4. Weathered Coastal Wood (grain fibers, plank bevels, aligned PBR normal & roughness maps)
  const [woodC, woodCtx] = makeCanvas(S);
  const [woodBC, woodBCtx] = makeCanvas(S);
  const [woodRC, woodRCtx] = makeCanvas(S);
  woodCtx.fillStyle = '#75563f';
  woodCtx.fillRect(0, 0, S, S);
  woodBCtx.fillStyle = '#808080';
  woodBCtx.fillRect(0, 0, S, S);
  woodRCtx.fillStyle = '#d4d4d4';
  woodRCtx.fillRect(0, 0, S, S);
  for (let p = 0; p < 8; p++) {
    const py = (p * S) / 8;
    const ph = S / 8;
    const shift = Math.floor((rand() - 0.5) * 18);
    woodCtx.fillStyle = `rgb(${114 + shift}, ${84 + Math.round(shift * 0.72)}, ${61 + Math.round(shift * 0.55)})`;
    woodCtx.fillRect(0, py, S, ph - 2);
    const rVal = 196 + Math.floor((rand() - 0.5) * 32);
    woodRCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
    woodRCtx.fillRect(0, py, S, ph - 2);
    const bPlank = 138 + Math.floor((rand() - 0.5) * 26);
    woodBCtx.fillStyle = `rgb(${bPlank},${bPlank},${bPlank})`;
    woodBCtx.fillRect(0, py + 2, S, ph - 5);
    // Plank chamfer highlight top edge + deep recessed seam shadow
    woodCtx.fillStyle = 'rgba(225,198,166,0.16)';
    woodCtx.fillRect(0, py, S, 2.5);
    woodBCtx.fillStyle = '#c8c8c8';
    woodBCtx.fillRect(0, py + 1, S, 2);
    woodCtx.fillStyle = 'rgba(38,26,16,0.72)';
    woodCtx.fillRect(0, py + ph - 3, S, 3);
    woodBCtx.fillStyle = '#181818';
    woodBCtx.fillRect(0, py + ph - 3.5, S, 3.5);
    woodRCtx.fillStyle = '#fafafa';
    woodRCtx.fillRect(0, py + ph - 3.5, S, 3.5);
    // Flowing organic grain fibers mirrored into height & roughness maps
    for (let gr = 0; gr < 36; gr++) {
      const gy = py + 3 + rand() * (ph - 7);
      const isLight = rand() > 0.45;
      woodCtx.strokeStyle = isLight ? 'rgba(218,190,156,0.12)' : 'rgba(44,28,16,0.2)';
      woodBCtx.strokeStyle = isLight ? 'rgba(205,205,205,0.28)' : 'rgba(72,72,72,0.34)';
      woodRCtx.strokeStyle = isLight ? 'rgba(176,176,176,0.24)' : 'rgba(235,235,235,0.22)';
      const lw = 0.8 + rand() * 1.4;
      woodCtx.lineWidth = lw;
      woodBCtx.lineWidth = lw;
      woodRCtx.lineWidth = lw;
      woodCtx.beginPath();
      woodBCtx.beginPath();
      woodRCtx.beginPath();
      woodCtx.moveTo(0, gy);
      woodBCtx.moveTo(0, gy);
      woodRCtx.moveTo(0, gy);
      for (let gx = 32; gx <= S; gx += 32) {
        const yOff = gy + Math.sin(gx * 0.025 + gr * 1.3 + p) * 2.1;
        woodCtx.lineTo(gx, yOff);
        woodBCtx.lineTo(gx, yOff);
        woodRCtx.lineTo(gx, yOff);
      }
      woodCtx.stroke();
      woodBCtx.stroke();
      woodRCtx.stroke();
    }
    // Subtle weathered plank butt-joint + iron nail dimples
    const jx = 70 + rand() * (S - 140);
    woodCtx.fillStyle = 'rgba(34,22,14,0.58)';
    woodCtx.fillRect(jx, py, 2, ph - 2);
    woodBCtx.fillStyle = '#242424';
    woodBCtx.fillRect(jx, py, 2.5, ph - 2);
    for (const dx of [-6, 8]) {
      for (const dy of [ph * 0.28, ph * 0.72]) {
        woodCtx.fillStyle = 'rgba(46,38,34,0.68)';
        woodCtx.beginPath();
        woodCtx.arc(jx + dx, py + dy, 2.1, 0, Math.PI * 2);
        woodCtx.fill();
        woodBCtx.fillStyle = '#303030';
        woodBCtx.beginPath();
        woodBCtx.arc(jx + dx, py + dy, 2.2, 0, Math.PI * 2);
        woodBCtx.fill();
      }
    }
    // Subtle wood knot
    if (rand() > 0.35) {
      const kx = 60 + rand() * (S - 120);
      const ky = py + ph * (0.3 + rand() * 0.4);
      const kg = woodCtx.createRadialGradient(kx, ky, 1, kx, ky, 14);
      kg.addColorStop(0, 'rgba(52,34,20,0.44)');
      kg.addColorStop(1, 'rgba(52,34,20,0)');
      woodCtx.fillStyle = kg;
      woodCtx.beginPath();
      woodCtx.ellipse(kx, ky, 16, 7, 0, 0, Math.PI * 2);
      woodCtx.fill();
      const kbg = woodBCtx.createRadialGradient(kx, ky, 1, kx, ky, 13);
      kbg.addColorStop(0, 'rgba(48,48,48,0.62)');
      kbg.addColorStop(1, 'rgba(128,128,128,0)');
      woodBCtx.fillStyle = kbg;
      woodBCtx.beginPath();
      woodBCtx.ellipse(kx, ky, 15, 7, 0, 0, Math.PI * 2);
      woodBCtx.fill();
    }
  }
  const woodColor = new THREE.CanvasTexture(woodC);
  woodColor.colorSpace = THREE.SRGBColorSpace;
  woodColor.wrapS = THREE.RepeatWrapping;
  woodColor.wrapT = THREE.RepeatWrapping;
  woodColor.anisotropy = maxAnisotropy;

  const woodNormal = buildNormalFromBumpCanvas(woodBC, 1.55, maxAnisotropy, 1, 1);
  woodNormal.wrapS = THREE.RepeatWrapping;
  woodNormal.wrapT = THREE.RepeatWrapping;

  const woodRoughness = new THREE.CanvasTexture(woodRC);
  woodRoughness.wrapS = THREE.RepeatWrapping;
  woodRoughness.wrapT = THREE.RepeatWrapping;
  woodRoughness.anisotropy = maxAnisotropy;

  // 5. Layered Coastal Limestone / Granite Rock (aligned strata, fissures, normal & roughness maps)
  const [rockC, rockCtx] = makeCanvas(S);
  const [rockBC, rockBCtx] = makeCanvas(S);
  const [rockRC, rockRCtx] = makeCanvas(S);
  rockCtx.fillStyle = '#8b857c';
  rockCtx.fillRect(0, 0, S, S);
  rockBCtx.fillStyle = '#808080';
  rockBCtx.fillRect(0, 0, S, S);
  rockRCtx.fillStyle = '#dcdcdc';
  rockRCtx.fillRect(0, 0, S, S);
  // Subtle geological horizontal strata mirrored into height
  for (let band = 0; band < 14; band++) {
    const by = (band / 14) * S;
    const isRidge = band % 2 === 0;
    const lw = 6 + rand() * 14;
    rockCtx.strokeStyle = isRidge ? 'rgba(222,216,204,0.18)' : 'rgba(54,50,44,0.24)';
    rockBCtx.strokeStyle = isRidge ? 'rgba(195,195,195,0.42)' : 'rgba(72,72,72,0.44)';
    rockRCtx.strokeStyle = isRidge ? 'rgba(195,195,195,0.3)' : 'rgba(242,242,242,0.32)';
    rockCtx.lineWidth = lw;
    rockBCtx.lineWidth = lw;
    rockRCtx.lineWidth = lw;
    rockCtx.beginPath();
    rockBCtx.beginPath();
    rockRCtx.beginPath();
    for (let x = 0; x <= S; x += 16) {
      const yy = by + Math.sin((x / S) * Math.PI * 2 + band * 1.1) * 9;
      if (x === 0) {
        rockCtx.moveTo(x, yy);
        rockBCtx.moveTo(x, yy);
        rockRCtx.moveTo(x, yy);
      } else {
        rockCtx.lineTo(x, yy);
        rockBCtx.lineTo(x, yy);
        rockRCtx.lineTo(x, yy);
      }
    }
    rockCtx.stroke();
    rockBCtx.stroke();
    rockRCtx.stroke();
  }
  for (let i = 0; i < 420; i++) {
    const x = rand() * S;
    const y = rand() * S;
    const rx = 5 + rand() * 24;
    const ry = 3 + rand() * 12;
    const rot = (rand() - 0.5) * 0.6;
    const light = rand() > 0.48;
    rockCtx.fillStyle = light ? 'rgba(218,212,202,0.13)' : 'rgba(56,52,46,0.16)';
    rockBCtx.fillStyle = light ? 'rgba(182,182,182,0.22)' : 'rgba(84,84,84,0.22)';
    rockCtx.beginPath();
    rockCtx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    rockCtx.fill();
    rockBCtx.beginPath();
    rockBCtx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    rockBCtx.fill();
  }
  // Fine mineral grain speckles
  for (let i = 0; i < 4200; i++) {
    const gx = rand() * S;
    const gy = rand() * S;
    const bright = rand() > 0.5;
    rockCtx.fillStyle = bright ? 'rgba(240,234,224,0.18)' : 'rgba(42,38,34,0.22)';
    rockCtx.fillRect(gx, gy, 1.6, 1.6);
    if (i % 2 === 0) {
      rockBCtx.fillStyle = bright ? 'rgba(215,215,215,0.28)' : 'rgba(58,58,58,0.28)';
      rockBCtx.fillRect(gx, gy, 1.8, 1.8);
      rockRCtx.fillStyle = bright ? 'rgba(178,178,178,0.26)' : 'rgba(245,245,245,0.24)';
      rockRCtx.fillRect(gx, gy, 1.8, 1.8);
    }
  }
  // Crisp weathering fissures carved into both color & bump
  for (let i = 0; i < 18; i++) {
    let cx = rand() * S;
    let cy = rand() * S;
    const lw = 1.2 + rand() * 1.4;
    rockCtx.strokeStyle = 'rgba(38,35,30,0.3)';
    rockBCtx.strokeStyle = 'rgba(26,26,26,0.75)';
    rockRCtx.strokeStyle = 'rgba(250,250,250,0.65)';
    rockCtx.lineWidth = lw;
    rockBCtx.lineWidth = lw + 0.8;
    rockRCtx.lineWidth = lw + 0.8;
    rockCtx.beginPath();
    rockBCtx.beginPath();
    rockRCtx.beginPath();
    rockCtx.moveTo(cx, cy);
    rockBCtx.moveTo(cx, cy);
    rockRCtx.moveTo(cx, cy);
    for (let s = 0; s < 6; s++) {
      cx += (rand() - 0.5) * 42;
      cy += (rand() - 0.5) * 26;
      rockCtx.lineTo(cx, cy);
      rockBCtx.lineTo(cx, cy);
      rockRCtx.lineTo(cx, cy);
    }
    rockCtx.stroke();
    rockBCtx.stroke();
    rockRCtx.stroke();
  }
  const rockColor = new THREE.CanvasTexture(rockC);
  rockColor.colorSpace = THREE.SRGBColorSpace;
  rockColor.wrapS = THREE.RepeatWrapping;
  rockColor.wrapT = THREE.RepeatWrapping;
  rockColor.anisotropy = maxAnisotropy;

  const rockNormal = buildNormalFromBumpCanvas(rockBC, 1.65, maxAnisotropy, 1, 1);
  rockNormal.wrapS = THREE.RepeatWrapping;
  rockNormal.wrapT = THREE.RepeatWrapping;

  const rockRoughness = new THREE.CanvasTexture(rockRC);
  rockRoughness.wrapS = THREE.RepeatWrapping;
  rockRoughness.wrapT = THREE.RepeatWrapping;
  rockRoughness.anisotropy = maxAnisotropy;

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
  const palmFrondNormal = buildNormalFromBumpCanvas(palmC, 0.72, maxAnisotropy, 1, 1);
  palmFrondNormal.wrapS = palmFrondNormal.wrapT = THREE.ClampToEdgeWrapping;
  palmFrondNormal.colorSpace = THREE.NoColorSpace;

  // 9. Painted Natural Coastal Beach Grass Tuft Alpha-Cutout Texture (olive-sage fanning blades)
  const [grassC, grassCtx] = makeCanvas(S);
  grassCtx.clearRect(0, 0, S, S);
  const blades = 28;
  for (let i = 0; i < blades; i++) {
    const f = i / (blades - 1) - 0.5;
    const baseX = S * 0.5 + f * 128 + (rand() - 0.5) * 18;
    const h = 210 + (1 - Math.abs(f) * 1.15) * 215 + rand() * 58;
    const bend = f * 310 + (rand() - 0.5) * 85;
    const bw = 7 + rand() * 6;
    const bg = grassCtx.createLinearGradient(baseX, S, baseX + bend, S - h);
    const v = Math.floor((rand() - 0.5) * 22);
    bg.addColorStop(0, `rgb(${68 + v}, ${78 + v}, ${48 + Math.floor(v * 0.6)})`);
    bg.addColorStop(0.5, `rgb(${112 + v}, ${120 + v}, ${82 + Math.floor(v * 0.7)})`);
    bg.addColorStop(1, `rgb(${178 + v}, ${173 + v}, ${134 + Math.floor(v * 0.6)})`);
    grassCtx.fillStyle = bg;
    grassCtx.beginPath();
    grassCtx.moveTo(baseX - bw * 0.5, S);
    grassCtx.quadraticCurveTo(baseX + bend * 0.34 - bw * 0.22, S - h * 0.6, baseX + bend, S - h);
    grassCtx.quadraticCurveTo(baseX + bend * 0.34 + bw * 0.24, S - h * 0.56, baseX + bw * 0.5, S);
    grassCtx.closePath();
    grassCtx.fill();
  }
  const grassTuftMap = new THREE.CanvasTexture(grassC);
  grassTuftMap.colorSpace = THREE.SRGBColorSpace;
  grassTuftMap.anisotropy = maxAnisotropy;
  const grassTuftNormal = buildNormalFromBumpCanvas(grassC, 0.58, maxAnisotropy, 1, 1);
  grassTuftNormal.wrapS = grassTuftNormal.wrapT = THREE.ClampToEdgeWrapping;
  grassTuftNormal.colorSpace = THREE.NoColorSpace;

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
  const shrubLeafNormal = buildNormalFromBumpCanvas(shrubC, 0.65, maxAnisotropy, 1, 1);
  shrubLeafNormal.wrapS = shrubLeafNormal.wrapT = THREE.ClampToEdgeWrapping;
  shrubLeafNormal.colorSpace = THREE.NoColorSpace;

  // 11. Terracotta Brick Masonry (Color + Sobel Normal + Roughness contrast)
  const [brickC, brickCtx] = makeCanvas(256);
  const [brickBC, brickBCtx] = makeCanvas(256);
  const [brickRC, brickRCtx] = makeCanvas(256);
  brickCtx.fillStyle = '#c8bfb0';
  brickCtx.fillRect(0, 0, 256, 256);
  brickBCtx.fillStyle = '#404040';
  brickBCtx.fillRect(0, 0, 256, 256);
  brickRCtx.fillStyle = '#f6f6f6'; // Matte recessed mortar
  brickRCtx.fillRect(0, 0, 256, 256);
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
      const shade = Math.floor((rand() - 0.5) * 34);
      brickCtx.fillStyle = `rgb(${168 + shade}, ${88 + Math.round(shade * 0.55)}, ${62 + Math.round(shade * 0.45)})`;
      brickCtx.fillRect(bx, by, rw, rh);
      brickCtx.fillStyle = 'rgba(255,220,195,0.14)';
      brickCtx.fillRect(bx, by, rw, 3);
      brickCtx.fillStyle = 'rgba(60,25,18,0.22)';
      brickCtx.fillRect(bx, by + rh - 3, rw, 3);
      // Subtle porous clay flecks
      for (let f = 0; f < 6; f++) {
        brickCtx.fillStyle = rand() > 0.5 ? 'rgba(245,210,180,0.12)' : 'rgba(52,24,18,0.14)';
        brickCtx.fillRect(bx + rand() * rw, by + rand() * rh, 2, 2);
      }
      const bv = 195 + Math.floor((rand() - 0.5) * 28);
      brickBCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      brickBCtx.fillRect(bx, by, rw, rh);
      const rv = 194 + Math.floor((rand() - 0.5) * 28);
      brickRCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      brickRCtx.fillRect(bx, by, rw, rh);
    }
  }
  const brickColor = new THREE.CanvasTexture(brickC);
  brickColor.colorSpace = THREE.SRGBColorSpace;
  brickColor.wrapS = brickColor.wrapT = THREE.RepeatWrapping;
  brickColor.repeat.set(1.5, 1.5);
  brickColor.anisotropy = maxAnisotropy;
  const brickNormal = buildNormalFromBumpCanvas(brickBC, 1.9, maxAnisotropy, 1.5, 1.5);
  const brickRoughness = new THREE.CanvasTexture(brickRC);
  brickRoughness.wrapS = brickRoughness.wrapT = THREE.RepeatWrapping;
  brickRoughness.repeat.set(1.5, 1.5);
  brickRoughness.anisotropy = maxAnisotropy;

  // 12. Dressed Ashlar Stone Blocks (Color + Sobel Normal + Roughness contrast + moss/salt weathering)
  const [stC, stCtx] = makeCanvas(256);
  const [stBC, stBCtx] = makeCanvas(256);
  const [stRC, stRCtx] = makeCanvas(256);
  stCtx.fillStyle = '#5c6060';
  stCtx.fillRect(0, 0, 256, 256);
  stBCtx.fillStyle = '#383838';
  stBCtx.fillRect(0, 0, 256, 256);
  stRCtx.fillStyle = '#f5f5f5';
  stRCtx.fillRect(0, 0, 256, 256);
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
      const v = 132 + Math.floor((rand() - 0.5) * 34);
      stCtx.fillStyle = `rgb(${v}, ${v + 2}, ${v - 2})`;
      stCtx.fillRect(sx, sy, rw, rh);
      stCtx.fillStyle = 'rgba(240,236,228,0.12)';
      stCtx.fillRect(sx, sy, rw, 2.5);
      stCtx.fillStyle = 'rgba(42,40,38,0.18)';
      stCtx.fillRect(sx, sy + rh - 2.5, rw, 2.5);
      if (rand() > 0.65) {
        stCtx.fillStyle = 'rgba(72, 102, 68, 0.22)';
        stCtx.fillRect(sx, sy + rh - 8, rw, 8);
      }
      for (let p = 0; p < 10; p++) {
        stCtx.fillStyle = rand() > 0.5 ? 'rgba(245,240,230,0.12)' : 'rgba(38,38,38,0.15)';
        stCtx.fillRect(sx + rand() * rw, sy + rand() * rh, 2, 2);
      }
      const bv = 190 + Math.floor((rand() - 0.5) * 34);
      stBCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      stBCtx.fillRect(sx, sy, rw, rh);
      const rv = 192 + Math.floor((rand() - 0.5) * 30);
      stRCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      stRCtx.fillRect(sx, sy, rw, rh);
    }
  }
  const stoneBlockColor = new THREE.CanvasTexture(stC);
  stoneBlockColor.colorSpace = THREE.SRGBColorSpace;
  stoneBlockColor.wrapS = stoneBlockColor.wrapT = THREE.RepeatWrapping;
  stoneBlockColor.repeat.set(1.4, 1.4);
  stoneBlockColor.anisotropy = maxAnisotropy;
  const stoneBlockNormal = buildNormalFromBumpCanvas(stBC, 1.85, maxAnisotropy, 1.4, 1.4);
  const stoneBlockRoughness = new THREE.CanvasTexture(stRC);
  stoneBlockRoughness.wrapS = stoneBlockRoughness.wrapT = THREE.RepeatWrapping;
  stoneBlockRoughness.repeat.set(1.4, 1.4);
  stoneBlockRoughness.anisotropy = maxAnisotropy;

  // 13. Warm Adobe / Packed Earth Plaster (Color + aligned trowel normal)
  const [eC, eCtx] = makeCanvas(256);
  const [eBC, eBCtx] = makeCanvas(256);
  eCtx.fillStyle = '#c4986d';
  eCtx.fillRect(0, 0, 256, 256);
  eBCtx.fillStyle = '#808080';
  eBCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 160; i++) {
    const ex = rand() * 256;
    const ey = rand() * 256;
    const er = 12 + rand() * 32;
    const light = rand() > 0.5;
    const eg = eCtx.createRadialGradient(ex, ey, 2, ex, ey, er);
    eg.addColorStop(0, light ? 'rgba(232,196,158,0.18)' : 'rgba(130,86,52,0.18)');
    eg.addColorStop(1, 'rgba(0,0,0,0)');
    eCtx.fillStyle = eg;
    eCtx.beginPath();
    eCtx.arc(ex, ey, er, 0, Math.PI * 2);
    eCtx.fill();
    const ebg = eBCtx.createRadialGradient(ex, ey, 2, ex, ey, er);
    ebg.addColorStop(0, light ? 'rgba(176,176,176,0.34)' : 'rgba(84,84,84,0.34)');
    ebg.addColorStop(1, 'rgba(128,128,128,0)');
    eBCtx.fillStyle = ebg;
    eBCtx.beginPath();
    eBCtx.arc(ex, ey, er, 0, Math.PI * 2);
    eBCtx.fill();
  }
  for (let i = 0; i < 650; i++) {
    const gx = rand() * 256;
    const gy = rand() * 256;
    eBCtx.fillStyle = rand() > 0.5 ? 'rgba(195,195,195,0.22)' : 'rgba(65,65,65,0.22)';
    eBCtx.fillRect(gx, gy, 1.5, 1.5);
  }
  const earthColor = new THREE.CanvasTexture(eC);
  earthColor.colorSpace = THREE.SRGBColorSpace;
  earthColor.wrapS = earthColor.wrapT = THREE.RepeatWrapping;
  earthColor.anisotropy = maxAnisotropy;
  const earthNormal = buildNormalFromBumpCanvas(eBC, 1.15, maxAnisotropy, 1, 1);
  earthNormal.colorSpace = THREE.NoColorSpace;
  const [eRC, eRCtx] = makeCanvas(256);
  eRCtx.drawImage(eBC, 0, 0);
  const eRImg = eRCtx.getImageData(0, 0, 256, 256);
  for (let i = 0; i < eRImg.data.length; i += 4) {
    // Low soil crevices are slightly damper & darker in roughness; raised dry clumps are chalky matte
    const v = Math.min(250, Math.max(178, 186 + Math.round(eRImg.data[i] * 0.25)));
    eRImg.data[i] = eRImg.data[i + 1] = eRImg.data[i + 2] = v;
    eRImg.data[i + 3] = 255;
  }
  eRCtx.putImageData(eRImg, 0, 0);
  const earthRoughness = new THREE.CanvasTexture(eRC);
  earthRoughness.wrapS = earthRoughness.wrapT = THREE.RepeatWrapping;
  earthRoughness.anisotropy = maxAnisotropy;
  earthRoughness.colorSpace = THREE.NoColorSpace;

  // 13b. Overlapping Terracotta Coastal Roof Shingles (Color + Normal + Roughness)
  const [rtC, rtCtx] = makeCanvas(256);
  const [rtBC, rtBCtx] = makeCanvas(256);
  const [rtRC, rtRCtx] = makeCanvas(256);
  rtCtx.fillStyle = '#5c2419';
  rtCtx.fillRect(0, 0, 256, 256);
  rtBCtx.fillStyle = '#303030';
  rtBCtx.fillRect(0, 0, 256, 256);
  rtRCtx.fillStyle = '#dcdcdc';
  rtRCtx.fillRect(0, 0, 256, 256);
  const rtRows = 8;
  const rtCols = 6;
  const rth = 256 / rtRows;
  const rtw = 256 / rtCols;
  for (let r = 0; r < rtRows; r++) {
    const off = (r % 2) * (rtw * 0.5);
    for (let c = -1; c <= rtCols; c++) {
      const tx = c * rtw + off;
      const ty = r * rth;
      const shade = Math.floor((rand() - 0.5) * 28);
      const red = Math.min(220, Math.max(115, 174 + shade));
      const grn = Math.min(130, Math.max(52, 78 + Math.round(shade * 0.55)));
      const blu = Math.min(100, Math.max(36, 56 + Math.round(shade * 0.4)));
      const tg = rtCtx.createLinearGradient(tx, ty, tx, ty + rth);
      tg.addColorStop(0, `rgb(${Math.max(40, red - 26)},${Math.max(20, grn - 18)},${Math.max(18, blu - 14)})`);
      tg.addColorStop(0.55, `rgb(${red},${grn},${blu})`);
      tg.addColorStop(1, `rgb(${Math.min(240, red + 22)},${Math.min(180, grn + 16)},${Math.min(140, blu + 12)})`);
      rtCtx.fillStyle = tg;
      rtCtx.beginPath();
      rtCtx.moveTo(tx + 1.5, ty);
      rtCtx.lineTo(tx + rtw - 1.5, ty);
      rtCtx.lineTo(tx + rtw - 1.5, ty + rth * 0.72);
      rtCtx.quadraticCurveTo(tx + rtw * 0.5, ty + rth + 4, tx + 1.5, ty + rth * 0.72);
      rtCtx.closePath();
      rtCtx.fill();
      if (rand() > 0.8) {
        rtCtx.fillStyle = 'rgba(72, 102, 58, 0.24)';
        rtCtx.fillRect(tx + 2, ty + 2, rtw - 4, 8);
      }
      const bg = rtBCtx.createLinearGradient(tx, ty, tx, ty + rth);
      bg.addColorStop(0, '#505050');
      bg.addColorStop(0.82, '#d8d8d8');
      bg.addColorStop(1, '#262626');
      rtBCtx.fillStyle = bg;
      rtBCtx.beginPath();
      rtBCtx.moveTo(tx + 1.5, ty);
      rtBCtx.lineTo(tx + rtw - 1.5, ty);
      rtBCtx.lineTo(tx + rtw - 1.5, ty + rth * 0.72);
      rtBCtx.quadraticCurveTo(tx + rtw * 0.5, ty + rth + 4, tx + 1.5, ty + rth * 0.72);
      rtBCtx.closePath();
      rtBCtx.fill();
      const rv = 178 + Math.floor((rand() - 0.5) * 34);
      rtRCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rtRCtx.fillRect(tx + 2, ty + 2, rtw - 4, rth - 4);
    }
  }
  const roofTileColor = new THREE.CanvasTexture(rtC);
  roofTileColor.colorSpace = THREE.SRGBColorSpace;
  roofTileColor.wrapS = roofTileColor.wrapT = THREE.RepeatWrapping;
  roofTileColor.repeat.set(2.0, 2.0);
  roofTileColor.anisotropy = maxAnisotropy;
  const roofTileNormal = buildNormalFromBumpCanvas(rtBC, 2.1, maxAnisotropy, 2.0, 2.0);
  const roofTileRoughness = new THREE.CanvasTexture(rtRC);
  roofTileRoughness.wrapS = roofTileRoughness.wrapT = THREE.RepeatWrapping;
  roofTileRoughness.repeat.set(2.0, 2.0);
  roofTileRoughness.anisotropy = maxAnisotropy;

  // 13c. Vintage Coastal Cabana Striped Clapboard (powder blue & warm cream)
  const [cbC, cbCtx] = makeCanvas(256);
  const [cbBC, cbBCtx] = makeCanvas(256);
  const cbStripes = 8;
  const cbW = 256 / cbStripes;
  for (let i = 0; i < cbStripes; i++) {
    const sx = i * cbW;
    const isBlue = i % 2 === 0;
    cbCtx.fillStyle = isBlue ? '#4e8ca6' : '#f2eadb';
    cbCtx.fillRect(sx, 0, cbW, 256);
    // Subtle sun-bleached vertical board shading + bevel seam
    cbCtx.fillStyle = 'rgba(255,252,244,0.14)';
    cbCtx.fillRect(sx + 1, 0, 2, 256);
    cbCtx.fillStyle = 'rgba(32,48,60,0.28)';
    cbCtx.fillRect(sx + cbW - 2.5, 0, 2.5, 256);
    cbBCtx.fillStyle = '#c8c8c8';
    cbBCtx.fillRect(sx + 2, 0, cbW - 4, 256);
    cbBCtx.fillStyle = '#2c2c2c';
    cbBCtx.fillRect(sx, 0, 2.5, 256);
    // Delicate wood grain lines underneath painted finish
    for (let g = 0; g < 6; g++) {
      cbCtx.fillStyle = isBlue ? 'rgba(28,58,76,0.08)' : 'rgba(130,115,92,0.07)';
      cbCtx.fillRect(sx + rand() * cbW, 0, 1.2, 256);
    }
  }
  const cabanaStripeColor = new THREE.CanvasTexture(cbC);
  cabanaStripeColor.colorSpace = THREE.SRGBColorSpace;
  cabanaStripeColor.wrapS = cabanaStripeColor.wrapT = THREE.RepeatWrapping;
  cabanaStripeColor.anisotropy = maxAnisotropy;
  const cabanaStripeNormal = buildNormalFromBumpCanvas(cbBC, 1.35, maxAnisotropy, 1, 1);
  cabanaStripeNormal.colorSpace = THREE.NoColorSpace;
  const [cbRC, cbRCtx] = makeCanvas(256);
  cbRCtx.fillStyle = '#cfcfcf';
  cbRCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < cbStripes; i++) {
    const sx = i * cbW;
    // Powder-blue painted planks catch a slightly smoother satin sheen than weathered cream planks
    cbRCtx.fillStyle = i % 2 === 0 ? '#a8a8a8' : '#d8d8d8';
    cbRCtx.fillRect(sx + 2, 0, cbW - 4, 256);
    // Bevel grooves stay matte & dirty
    cbRCtx.fillStyle = '#ececec';
    cbRCtx.fillRect(sx, 0, 2.5, 256);
  }
  for (let i = 0; i < 42; i++) {
    cbRCtx.fillStyle = `rgba(242,242,242,${(0.18 + rand() * 0.25).toFixed(2)})`;
    cbRCtx.fillRect(rand() * 256, rand() * 256, 3 + rand() * 14, 10 + rand() * 34);
  }
  const cabanaStripeRoughness = new THREE.CanvasTexture(cbRC);
  cabanaStripeRoughness.wrapS = cabanaStripeRoughness.wrapT = THREE.RepeatWrapping;
  cabanaStripeRoughness.anisotropy = maxAnisotropy;
  cabanaStripeRoughness.colorSpace = THREE.NoColorSpace;

  // 13d. Soft Feathered Warm Amber Lamp Halo Sprite Texture
  const [wgC, wgCtx] = makeCanvas(128);
  const wGlow = wgCtx.createRadialGradient(64, 64, 2, 64, 64, 64);
  wGlow.addColorStop(0.0, 'rgba(255,244,205,0.92)');
  wGlow.addColorStop(0.18, 'rgba(255,198,108,0.62)');
  wGlow.addColorStop(0.46, 'rgba(255,152,66,0.22)');
  wGlow.addColorStop(0.76, 'rgba(255,120,44,0.05)');
  wGlow.addColorStop(1.0, 'rgba(255,100,32,0)');
  wgCtx.fillStyle = wGlow;
  wgCtx.fillRect(0, 0, 128, 128);
  const warmGlowMap = new THREE.CanvasTexture(wgC);
  warmGlowMap.colorSpace = THREE.SRGBColorSpace;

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
    strataRoughness,
    woodColor,
    woodNormal,
    woodRoughness,
    rockColor,
    rockNormal,
    rockRoughness,
    foamAlpha,
    collarFoamAlpha,
    puddleAlpha,
    causticsMap,
    rippleAlpha,
    shadowBlobAlpha,
    umbrellaStripeMap,
    softParticleMap,
    palmFrondMap,
    palmFrondNormal,
    grassTuftMap,
    grassTuftNormal,
    shrubLeafMap,
    shrubLeafNormal,
    brickColor,
    brickNormal,
    brickRoughness,
    stoneBlockColor,
    stoneBlockNormal,
    stoneBlockRoughness,
    earthColor,
    earthNormal,
    earthRoughness,
    roofTileColor,
    roofTileNormal,
    roofTileRoughness,
    cabanaStripeColor,
    cabanaStripeNormal,
    cabanaStripeRoughness,
    warmGlowMap,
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
      strataRoughness.dispose();
      woodColor.dispose();
      woodNormal.dispose();
      woodRoughness.dispose();
      rockColor.dispose();
      rockNormal.dispose();
      rockRoughness.dispose();
      foamAlpha.dispose();
      collarFoamAlpha.dispose();
      puddleAlpha.dispose();
      causticsMap.dispose();
      rippleAlpha.dispose();
      shadowBlobAlpha.dispose();
      umbrellaStripeMap.dispose();
      softParticleMap.dispose();
      palmFrondMap.dispose();
      palmFrondNormal.dispose();
      grassTuftMap.dispose();
      grassTuftNormal.dispose();
      shrubLeafMap.dispose();
      shrubLeafNormal.dispose();
      brickColor.dispose();
      brickNormal.dispose();
      brickRoughness.dispose();
      stoneBlockColor.dispose();
      stoneBlockNormal.dispose();
      stoneBlockRoughness.dispose();
      earthColor.dispose();
      earthNormal.dispose();
      earthRoughness.dispose();
      roofTileColor.dispose();
      roofTileNormal.dispose();
      roofTileRoughness.dispose();
      cabanaStripeColor.dispose();
      cabanaStripeNormal.dispose();
      cabanaStripeRoughness.dispose();
      warmGlowMap.dispose();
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
