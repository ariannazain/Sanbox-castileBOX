import * as THREE from 'three';
import {
  createNaturalCharacter,
  createNaturalPreset,
  disposeNaturalCharacter,
  setNaturalExpression,
  type CustomChibiConfig,
  type NaturalCharacterRig,
  type NaturalExpression,
  type NaturalPresetId,
} from './naturalCharacter';

export type ExplorerGender = 'male' | 'female';
export type ExplorerCameraView = 'orbit' | 'third' | 'first';

export type ExplorerAction =
  | 'idle'
  | 'walk'
  | 'run'
  | 'jump'
  | 'swim'
  | 'dive'
  | 'surf'
  | 'play_ball'
  | 'play_sand'
  | 'crouch'
  | 'sit'
  | 'lie'
  | 'pickup'
  | 'wave'
  | 'clap'
  | 'dance'
  | 'cheer'
  | 'stretch'
  | 'look_around'
  | 'salute'
  | 'spin'
  | 'relax';

export type ExplorerItem =
  | 'none'
  | 'flashlight'
  | 'lantern'
  | 'shovel'
  | 'shell'
  | 'ball'
  | 'surfboard';

export interface ExplorerSnapshot {
  active: boolean;
  gender: ExplorerGender;
  outfit: 0 | 1;
  presetId: NaturalPresetId;
  action: ExplorerAction;
  item: ExplorerItem;
  cameraFollow: boolean;
  cameraView: ExplorerCameraView;
  inWater: boolean;
  isDiving: boolean;
  isSurfing: boolean;
  x: number;
  y: number;
  z: number;
  pickups: number;
}

export const EXPLORER_CAMERA_LABELS: Record<ExplorerCameraView, string> = {
  orbit: 'Orbit',
  third: 'Orang Ke-3',
  first: 'Orang Ke-1',
};

export const EXPLORER_ITEM_LABELS: Record<ExplorerItem, string> = {
  none: 'Kosong',
  flashlight: 'Senter',
  lantern: 'Lentera',
  shovel: 'Sekop',
  shell: 'Kerang',
  ball: 'Bola',
  surfboard: 'Selancar',
};

export const EXPLORER_ACTION_LABELS: Record<ExplorerAction, string> = {
  idle: 'Diam',
  walk: 'Jalan',
  run: 'Lari',
  jump: 'Lompat',
  swim: 'Berenang',
  dive: 'Selam',
  surf: 'Selancar',
  play_ball: 'Main Bola',
  play_sand: 'Main Pasir',
  crouch: 'Jongkok',
  sit: 'Duduk',
  lie: 'Baring',
  relax: 'Santai',
  pickup: 'Ambil',
  wave: 'Sapa',
  clap: 'Tepuk',
  dance: 'Joget',
  cheer: 'Sorak',
  stretch: 'Regang',
  look_around: 'Lihat',
  salute: 'Hormat',
  spin: 'Putar',
};

interface PoseTargets {
  hipsY: number;
  hipsRotX: number;
  hipsRotY: number;
  hipsRotZ: number;
  torsoX: number;
  torsoY: number;
  torsoZ: number;
  headX: number;
  headY: number;
  headZ: number;
  lArmX: number;
  lArmY: number;
  lArmZ: number;
  lForeX: number;
  rArmX: number;
  rArmY: number;
  rArmZ: number;
  rForeX: number;
  lLegX: number;
  lLegZ: number;
  lShinX: number;
  lFootX: number;
  rLegX: number;
  rLegZ: number;
  rShinX: number;
  rFootX: number;
}

const _lightWorldPos = new THREE.Vector3();
const _lightWorldDir = new THREE.Vector3();
const _lightTargetPos = new THREE.Vector3();
const _natTmp = new THREE.Vector3();
// Chibi rig calibration (world units): hip pivot rest height, ankle-to-sole height, lying lift
const NATURAL_BODY_Y = 0.54;
const NATURAL_ANKLE_H = 0.075;
const NATURAL_LIE_LIFT = 0.12;

function makeContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    g.addColorStop(0, 'rgba(18, 22, 28, 0.56)');
    g.addColorStop(0.55, 'rgba(18, 22, 28, 0.22)');
    g.addColorStop(1, 'rgba(18, 22, 28, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface PbrTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

function makeNormalFromHeight(
  heightCanvas: HTMLCanvasElement,
  strength: number,
  repeat?: [number, number],
): THREE.CanvasTexture {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const hCtx = heightCanvas.getContext('2d', { willReadFrequently: true });
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const oCtx = out.getContext('2d');
  if (hCtx && oCtx) {
    const src = hCtx.getImageData(0, 0, w, h).data;
    const dst = oCtx.createImageData(w, h);
    const sample = (x: number, y: number) => {
      const wx = ((x % w) + w) % w;
      const wy = ((y % h) + h) % h;
      return src[(wy * w + wx) * 4] / 255;
    };
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const dx = (sample(x - 1, y) - sample(x + 1, y)) * strength;
        const dy = (sample(x, y - 1) - sample(x, y + 1)) * strength;
        const dz = 1.0;
        const len = Math.hypot(dx, dy, dz) || 1;
        const idx = (y * w + x) * 4;
        dst.data[idx] = Math.round(((dx / len) * 0.5 + 0.5) * 255);
        dst.data[idx + 1] = Math.round(((dy / len) * 0.5 + 0.5) * 255);
        dst.data[idx + 2] = Math.round(((dz / len) * 0.5 + 0.5) * 255);
        dst.data[idx + 3] = 255;
      }
    }
    oCtx.putImageData(dst, 0, 0);
  }
  const tex = new THREE.CanvasTexture(out);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  if (repeat) tex.repeat.set(repeat[0], repeat[1]);
  return tex;
}

function makeFabricTexture(baseHex: string, weaveHex: string, stripeHex?: string): PbrTextureSet {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const h = document.createElement('canvas');
  h.width = 128;
  h.height = 128;
  const hctx = h.getContext('2d');
  const r = document.createElement('canvas');
  r.width = 128;
  r.height = 128;
  const rctx = r.getContext('2d');
  if (ctx && hctx && rctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);
    hctx.fillStyle = '#787878';
    hctx.fillRect(0, 0, 128, 128);
    rctx.fillStyle = '#d4d4d4'; // ~0.83 fabric base roughness
    rctx.fillRect(0, 0, 128, 128);
    // Fine linen/twill cross-weave
    for (let y = 0; y < 128; y += 4) {
      ctx.fillStyle = weaveHex;
      ctx.globalAlpha = 0.14;
      ctx.fillRect(0, y, 128, 1);
      hctx.fillStyle = y % 8 === 0 ? '#a8a8a8' : '#585858';
      hctx.fillRect(0, y, 128, 2);
      rctx.fillStyle = y % 8 === 0 ? '#c8c8c8' : '#e4e4e4';
      rctx.fillRect(0, y, 128, 2);
    }
    for (let x = 0; x < 128; x += 4) {
      ctx.fillStyle = weaveHex;
      ctx.globalAlpha = 0.12;
      ctx.fillRect(x, 0, 1, 128);
      hctx.fillStyle = x % 8 === 0 ? '#9c9c9c' : '#646464';
      hctx.globalAlpha = 0.55;
      hctx.fillRect(x, 0, 1, 128);
    }
    hctx.globalAlpha = 1;
    ctx.globalAlpha = 1;
    if (stripeHex) {
      ctx.fillStyle = stripeHex;
      ctx.globalAlpha = 0.24;
      for (let x = 0; x < 128; x += 16) {
        ctx.fillRect(x, 0, 3, 128);
        rctx.fillStyle = '#bcbcbc';
        rctx.fillRect(x, 0, 3, 128);
      }
      ctx.globalAlpha = 1;
    }
    // Subtle fiber variation
    for (let i = 0; i < 420; i++) {
      const px = (i * 53) % 128;
      const py = (i * 97) % 128;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
      ctx.fillRect(px, py, 2, 1);
      hctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)';
      hctx.fillRect(px, py, 2, 1);
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  const normalMap = makeNormalFromHeight(h, 1.35, [2, 2]);
  const roughnessMap = new THREE.CanvasTexture(r);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 2);
  return { map, normalMap, roughnessMap };
}

function makeSkinTextures(): PbrTextureSet {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const h = document.createElement('canvas');
  h.width = 128;
  h.height = 128;
  const hctx = h.getContext('2d');
  const r = document.createElement('canvas');
  r.width = 128;
  r.height = 128;
  const rctx = r.getContext('2d');
  if (ctx && hctx && rctx) {
    ctx.fillStyle = '#e7b58e';
    ctx.fillRect(0, 0, 128, 128);
    hctx.fillStyle = '#808080';
    hctx.fillRect(0, 0, 128, 128);
    rctx.fillStyle = '#9e9e9e'; // ~0.62 warm satin skin base
    rctx.fillRect(0, 0, 128, 128);
    // Soft sun-kissed undertone variation & micro-pores
    for (let i = 0; i < 650; i++) {
      const px = (i * 47 + 13) % 128;
      const py = (i * 83 + 29) % 128;
      const rad = i % 7 === 0 ? 3 : 1;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(220,145,112,0.08)' : 'rgba(255,222,196,0.07)';
      ctx.fillRect(px, py, rad, rad);
      hctx.fillStyle = i % 2 === 0 ? '#747474' : '#8c8c8c';
      hctx.fillRect(px, py, 1, 1);
      rctx.fillStyle = i % 4 === 0 ? '#8c8c8c' : '#b2b2b2';
      rctx.fillRect(px, py, rad, rad);
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const normalMap = makeNormalFromHeight(h, 0.45);
  const roughnessMap = new THREE.CanvasTexture(r);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  return { map, normalMap, roughnessMap };
}

function makeLeatherTextures(): PbrTextureSet {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const h = document.createElement('canvas');
  h.width = 128;
  h.height = 128;
  const hctx = h.getContext('2d');
  const r = document.createElement('canvas');
  r.width = 128;
  r.height = 128;
  const rctx = r.getContext('2d');
  if (ctx && hctx && rctx) {
    ctx.fillStyle = '#6f4326';
    ctx.fillRect(0, 0, 128, 128);
    hctx.fillStyle = '#707070';
    hctx.fillRect(0, 0, 128, 128);
    rctx.fillStyle = '#969696'; // ~0.59 oiled leather
    rctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 420; i++) {
      const px = (i * 37 + 7) % 128;
      const py = (i * 61 + 19) % 128;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(130,82,48,0.22)' : 'rgba(55,30,14,0.22)';
      ctx.beginPath();
      ctx.arc(px, py, 2.2, 0, Math.PI * 2);
      ctx.fill();
      hctx.fillStyle = i % 2 === 0 ? '#a4a4a4' : '#525252';
      hctx.beginPath();
      hctx.arc(px, py, 2.0, 0, Math.PI * 2);
      hctx.fill();
      rctx.fillStyle = i % 3 === 0 ? '#787878' : '#b4b4b4';
      rctx.beginPath();
      rctx.arc(px, py, 2.0, 0, Math.PI * 2);
      rctx.fill();
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const normalMap = makeNormalFromHeight(h, 1.5);
  const roughnessMap = new THREE.CanvasTexture(r);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  return { map, normalMap, roughnessMap };
}

function makeCorkTextures(): PbrTextureSet {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const h = document.createElement('canvas');
  h.width = 128;
  h.height = 128;
  const hctx = h.getContext('2d');
  const r = document.createElement('canvas');
  r.width = 128;
  r.height = 128;
  const rctx = r.getContext('2d');
  if (ctx && hctx && rctx) {
    ctx.fillStyle = '#a87d52';
    ctx.fillRect(0, 0, 128, 128);
    hctx.fillStyle = '#808080';
    hctx.fillRect(0, 0, 128, 128);
    rctx.fillStyle = '#e0e0e0'; // ~0.88 matte cork
    rctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 500; i++) {
      const px = (i * 71 + 11) % 128;
      const py = (i * 43 + 5) % 128;
      const w = 1 + (i % 4);
      const col = i % 3 === 0 ? '#7c5530' : i % 3 === 1 ? '#c49b6f' : '#946a42';
      ctx.fillStyle = col;
      ctx.fillRect(px, py, w, 2);
      hctx.fillStyle = i % 3 === 0 ? '#505050' : '#9c9c9c';
      hctx.fillRect(px, py, w, 2);
      rctx.fillStyle = i % 3 === 0 ? '#f0f0f0' : '#cfcfcf';
      rctx.fillRect(px, py, w, 2);
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const normalMap = makeNormalFromHeight(h, 1.4);
  const roughnessMap = new THREE.CanvasTexture(r);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  return { map, normalMap, roughnessMap };
}

function makeBeachBallTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const cols = ['#e63946', '#faf8f2', '#0284c7', '#faf8f2', '#f59e0b', '#faf8f2'];
    const w = c.width / cols.length;
    cols.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(i * w, 0, w + 1, c.height);
      // Stitched panel seam line
      ctx.fillStyle = 'rgba(20,24,30,0.22)';
      ctx.fillRect(i * w, 0, 2, c.height);
    });
    // White polar cap patch
    ctx.fillStyle = '#faf8f2';
    ctx.fillRect(0, 0, c.width, 10);
    ctx.fillRect(0, c.height - 10, c.width, 10);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSurfboardTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    // Warm cream fiberglass deck
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#fdf8ee');
    grad.addColorStop(0.5, '#f2e8d5');
    grad.addColorStop(1, '#e8dac2');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 256);
    // Bold tropical turquoise & coral racing stripes
    ctx.fillStyle = '#0f8b8d';
    ctx.fillRect(0, 62, 128, 34);
    ctx.fillStyle = '#e05a47';
    ctx.fillRect(0, 102, 128, 18);
    ctx.fillStyle = '#f4a261';
    ctx.fillRect(0, 124, 128, 10);
    // Center wood stringer
    ctx.fillStyle = '#8b5e34';
    ctx.fillRect(61, 0, 6, 256);
    // Tail traction pad diamond grid
    ctx.fillStyle = '#1f2933';
    ctx.fillRect(28, 182, 72, 62);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    for (let y = 186; y < 242; y += 6) {
      ctx.beginPath();
      ctx.moveTo(28, y);
      ctx.lineTo(100, y);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeHairTexture(baseHex: string, highlightHex: string): PbrTextureSet {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const h = document.createElement('canvas');
  h.width = 128;
  h.height = 128;
  const hctx = h.getContext('2d');
  const r = document.createElement('canvas');
  r.width = 128;
  r.height = 128;
  const rctx = r.getContext('2d');
  if (ctx && hctx && rctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);
    hctx.fillStyle = '#707070';
    hctx.fillRect(0, 0, 128, 128);
    rctx.fillStyle = '#a6a6a6';
    rctx.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 2) {
      const bright = (x * 7) % 10 < 3;
      ctx.fillStyle = bright ? highlightHex : 'rgba(15,10,6,0.28)';
      ctx.globalAlpha = 0.28 + ((x * 13) % 10) * 0.03;
      ctx.fillRect(x, 0, 1.5, 128);
      hctx.fillStyle = bright ? '#b8b8b8' : '#4a4a4a';
      hctx.fillRect(x, 0, 1.5, 128);
      rctx.fillStyle = bright ? '#707070' : '#bdbdbd';
      rctx.fillRect(x, 0, 1.5, 128);
    }
    ctx.globalAlpha = 1;
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const normalMap = makeNormalFromHeight(h, 1.5);
  const roughnessMap = new THREE.CanvasTexture(r);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  return { map, normalMap, roughnessMap };
}

function makeRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const hw = w * 0.5;
  const hh = h * 0.5;
  const cr = Math.min(r, hw * 0.9, hh * 0.9);
  const s = new THREE.Shape();
  s.moveTo(-hw + cr, -hh);
  s.lineTo(hw - cr, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  s.lineTo(hw, hh - cr);
  s.quadraticCurveTo(hw, hh, hw - cr, hh);
  s.lineTo(-hw + cr, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  s.lineTo(-hw, -hh + cr);
  s.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
  return s;
}

function makeHollowBuckleGeo(w: number, h: number, depth: number, border: number): THREE.ExtrudeGeometry {
  const outer = makeRoundedRectShape(w, h, 0.008);
  const hole = new THREE.Path();
  const iw = w * 0.5 - border;
  const ih = h * 0.5 - border;
  hole.moveTo(-iw, -ih);
  hole.lineTo(iw, -ih);
  hole.lineTo(iw, ih);
  hole.lineTo(-iw, ih);
  hole.closePath();
  outer.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(outer, {
    depth,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.003,
    bevelThickness: 0.003,
  });
  geo.center();
  return geo;
}

function makeSculptedPalmGeo(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.024, 0.006); // wrist outer
  s.bezierCurveTo(-0.032, -0.015, -0.035, -0.044, -0.029, -0.062); // knuckle outer
  s.bezierCurveTo(-0.012, -0.068, 0.014, -0.067, 0.029, -0.058); // knuckle inner
  s.bezierCurveTo(0.035, -0.04, 0.032, -0.014, 0.023, 0.006); // thenar wrist inner
  s.quadraticCurveTo(0, 0.011, -0.024, 0.006);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.016,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: 0.006,
    bevelThickness: 0.006,
  });
  geo.translate(0, 0, -0.008);
  return geo;
}

function makeSculptedHeadGeo(): THREE.BufferGeometry {
  // Smooth organic cranium-to-chin profile with cheekbone swell & tapered jaw
  const pts = [
    new THREE.Vector2(0.001, -0.02),
    new THREE.Vector2(0.075, -0.01),
    new THREE.Vector2(0.135, 0.035),
    new THREE.Vector2(0.172, 0.095),
    new THREE.Vector2(0.188, 0.16),
    new THREE.Vector2(0.194, 0.22),
    new THREE.Vector2(0.186, 0.28),
    new THREE.Vector2(0.16, 0.33),
    new THREE.Vector2(0.115, 0.365),
    new THREE.Vector2(0.055, 0.382),
    new THREE.Vector2(0.001, 0.388),
  ];
  const geo = new THREE.LatheGeometry(pts, 22);
  // Subtle facial sculpting: flatten back slightly, taper chin forward, deepen temple
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let vx = pos.getX(i);
    const vy = pos.getY(i);
    let vz = pos.getZ(i);
    const chinFactor = THREE.MathUtils.clamp((0.11 - vy) / 0.11, 0, 1);
    const browFactor = Math.exp(-Math.pow((vy - 0.22) / 0.06, 2));
    if (vz > 0) {
      vz *= 1.04 + browFactor * 0.05;
      // Gently pull chin forward & narrower
      vz += chinFactor * 0.028;
      vx *= 1.0 - chinFactor * 0.14;
    } else {
      vz *= 1.02;
    }
    // Slight oval narrowness for realistic human proportions
    vx *= 0.93;
    pos.setXYZ(i, vx, vy, vz);
  }
  geo.computeVertexNormals();
  return geo;
}

interface SkinnedLimbStation {
  y: number;
  rx: number;
  rz: number;
  zOffset?: number;
  lowerWeight?: number;
  endWeight?: number;
}

interface SkinnedLimbSpec {
  name: string;
  parent: THREE.Object3D;
  material: THREE.Material;
  anchor: [number, number, number];
  jointY: number;
  endY: number;
  endZ?: number;
  radialSegs: number;
  stations: SkinnedLimbStation[];
}

interface SkinnedLimbRig {
  root: THREE.Group;
  mesh: THREE.SkinnedMesh;
  geometry: THREE.BufferGeometry;
  skeleton: THREE.Skeleton;
  upperBone: THREE.Bone;
  lowerBone: THREE.Bone;
  endBone: THREE.Bone;
}

/**
 * Builds a single continuous, watertight SkinnedMesh limb with custom non-uniform
 * edge loops concentrated inside the bending joint (elbow/knee/ankle) and smooth
 * GPU weight-painted bone blending so skin curves naturally instead of hinging.
 */
function createSkinnedLimb(spec: SkinnedLimbSpec): SkinnedLimbRig {
  const { radialSegs, stations } = spec;
  const stride = radialSegs + 1;
  const ringCount = stations.length;
  const vertCount = ringCount * stride;

  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const skinIndices = new Uint16Array(vertCount * 4);
  const skinWeights = new Float32Array(vertCount * 4);
  const indices: number[] = [];

  const minY = stations[ringCount - 1].y;
  const maxY = stations[0].y;
  const spanY = Math.max(1e-4, maxY - minY);

  for (let r = 0; r < ringCount; r++) {
    const st = stations[r];
    const vCoord = 1 - (st.y - minY) / spanY;
    const zOff = st.zOffset ?? 0;

    // Normalized 3-bone weights (0 = upperBone, 1 = lowerBone, 2 = endBone)
    const rawEnd = THREE.MathUtils.clamp(st.endWeight ?? 0, 0, 1);
    const rawLow = THREE.MathUtils.clamp(st.lowerWeight ?? 0, 0, 1 - rawEnd);
    const rawUp = Math.max(0, 1 - rawLow - rawEnd);
    const wSum = rawUp + rawLow + rawEnd || 1;
    const w0 = rawUp / wSum;
    const w1 = rawLow / wSum;
    const w2 = rawEnd / wSum;

    for (let s = 0; s <= radialSegs; s++) {
      const u = s / radialSegs;
      const theta = u * Math.PI * 2;
      const idx = r * stride + s;
      positions[idx * 3] = Math.cos(theta) * st.rx;
      positions[idx * 3 + 1] = st.y;
      positions[idx * 3 + 2] = Math.sin(theta) * st.rz + zOff;

      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = vCoord;

      skinIndices[idx * 4] = 0;
      skinIndices[idx * 4 + 1] = 1;
      skinIndices[idx * 4 + 2] = 2;
      skinIndices[idx * 4 + 3] = 0;

      skinWeights[idx * 4] = w0;
      skinWeights[idx * 4 + 1] = w1;
      skinWeights[idx * 4 + 2] = w2;
      skinWeights[idx * 4 + 3] = 0;
    }
  }

  for (let r = 0; r < ringCount - 1; r++) {
    for (let s = 0; s < radialSegs; s++) {
      const i0 = r * stride + s;
      const i1 = i0 + 1;
      const i2 = (r + 1) * stride + s;
      const i3 = i2 + 1;
      indices.push(i0, i1, i2);
      indices.push(i1, i3, i2);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  // Weld shading normals across the radial UV wrap seam so no vertical crease shows
  const nAttr = geometry.attributes.normal;
  for (let r = 0; r < ringCount; r++) {
    const iA = r * stride;
    const iB = r * stride + radialSegs;
    const nx = nAttr.getX(iA) + nAttr.getX(iB);
    const ny = nAttr.getY(iA) + nAttr.getY(iB);
    const nz = nAttr.getZ(iA) + nAttr.getZ(iB);
    const len = Math.hypot(nx, ny, nz) || 1;
    nAttr.setXYZ(iA, nx / len, ny / len, nz / len);
    nAttr.setXYZ(iB, nx / len, ny / len, nz / len);
  }
  nAttr.needsUpdate = true;

  const upperBone = new THREE.Bone();
  upperBone.name = `${spec.name}_upper`;
  upperBone.position.set(0, 0, 0);

  const lowerBone = new THREE.Bone();
  lowerBone.name = `${spec.name}_lower`;
  lowerBone.position.set(0, spec.jointY, 0);
  upperBone.add(lowerBone);

  const endBone = new THREE.Bone();
  endBone.name = `${spec.name}_end`;
  endBone.position.set(0, spec.endY - spec.jointY, spec.endZ ?? 0);
  lowerBone.add(endBone);

  const mesh = new THREE.SkinnedMesh(geometry, spec.material);
  mesh.name = spec.name;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;

  const root = new THREE.Group();
  root.name = `${spec.name}_root`;
  root.position.set(spec.anchor[0], spec.anchor[1], spec.anchor[2]);
  root.add(mesh);
  root.add(upperBone);
  spec.parent.add(root);

  root.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton([upperBone, lowerBone, endBone]);
  mesh.bind(skeleton);

  return { root, mesh, geometry, skeleton, upperBone, lowerBone, endBone };
}

function makeSculptedTorsoGeo(isFemale: boolean): THREE.BufferGeometry {
  const chestR = isFemale ? 0.168 : 0.19;
  const waistR = isFemale ? 0.132 : 0.162;
  const hipR = isFemale ? 0.175 : 0.168;
  const pts = [
    new THREE.Vector2(0.001, -0.02),
    new THREE.Vector2(hipR * 0.92, 0.0),
    new THREE.Vector2(hipR, 0.06),
    new THREE.Vector2(waistR, 0.16),
    new THREE.Vector2(chestR * 0.94, 0.28),
    new THREE.Vector2(chestR, 0.36),
    new THREE.Vector2(chestR * 0.88, 0.43),
    new THREE.Vector2(0.115, 0.47),
    new THREE.Vector2(0.072, 0.485),
    new THREE.Vector2(0.001, 0.49),
  ];
  const geo = new THREE.LatheGeometry(pts, 20);
  // Elliptical chest/ribcage cross-section
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const shoulder = THREE.MathUtils.clamp((vy - 0.22) / 0.2, 0, 1);
    const widthScale = (isFemale ? 1.06 : 1.14) + shoulder * 0.06;
    const depthScale = isFemale ? 0.72 + Math.exp(-Math.pow((vy - 0.32) / 0.08, 2)) * 0.14 : 0.72;
    pos.setXYZ(i, vx * widthScale, vy, vz * depthScale);
  }
  geo.computeVertexNormals();
  return geo;
}

function makeHairStrandGeo(
  points: [number, number, number][],
  baseRadius: number,
  tipRadius: number,
  tubularSegs = 12,
  radialSegs = 7,
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  const geo = new THREE.TubeGeometry(curve, tubularSegs, 1, radialSegs, false);
  const pos = geo.attributes.position;
  const ring = radialSegs + 1;
  const center = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    const r = THREE.MathUtils.lerp(baseRadius, tipRadius, Math.pow(t, 0.85));
    curve.getPointAt(t, center);
    for (let j = 0; j < ring; j++) {
      const idx = i * ring + j;
      v.fromBufferAttribute(pos, idx).sub(center).multiplyScalar(r).add(center);
      pos.setXYZ(idx, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

function makeSurfboardMesh(
  surfMat: THREE.Material,
  finMat: THREE.Material,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
): THREE.Group {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.92); // Pointed nose (+Z once rotated)
  shape.bezierCurveTo(0.18, 0.74, 0.3, 0.32, 0.28, -0.18);
  shape.bezierCurveTo(0.26, -0.58, 0.19, -0.78, 0.12, -0.84);
  shape.lineTo(-0.12, -0.84); // Squash tail
  shape.bezierCurveTo(-0.19, -0.78, -0.26, -0.58, -0.28, -0.18);
  shape.bezierCurveTo(-0.3, 0.32, -0.18, 0.74, 0, 0.92);

  const deckGeo = trackGeo(
    new THREE.ExtrudeGeometry(shape, {
      depth: 0.042,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.018,
      bevelThickness: 0.016,
    }),
  );
  // Rotate flat so nose faces +Z, give subtle nose/tail rocker curve
  deckGeo.rotateX(Math.PI / 2);
  const pos = deckGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i);
    const y = pos.getY(i);
    const rocker = z > 0.35 ? Math.pow((z - 0.35) / 0.57, 2) * 0.11 : z < -0.55 ? Math.pow((-0.55 - z) / 0.3, 2) * 0.035 : 0;
    pos.setY(i, y + rocker);
  }
  deckGeo.computeVertexNormals();
  // Normalize UVs across X/Z so surfboard graphics line up cleanly
  const uv = deckGeo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getX(i) + 0.3) / 0.6;
    const v = 1 - (pos.getZ(i) + 0.85) / 1.8;
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;

  const deck = new THREE.Mesh(deckGeo, surfMat);
  deck.castShadow = true;
  deck.receiveShadow = true;
  g.add(deck);

  // Curved center fin + twin thruster side fins
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0);
  finShape.bezierCurveTo(0.08, -0.02, 0.14, -0.1, 0.12, -0.16);
  finShape.bezierCurveTo(0.06, -0.15, -0.02, -0.08, -0.06, 0);
  finShape.closePath();
  const finGeo = trackGeo(
    new THREE.ExtrudeGeometry(finShape, { depth: 0.012, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 }),
  );
  finGeo.rotateY(Math.PI / 2);
  const centerFin = new THREE.Mesh(finGeo, finMat);
  centerFin.position.set(-0.006, -0.02, -0.62);
  g.add(centerFin);

  for (const sx of [-0.14, 0.14]) {
    const sideFin = new THREE.Mesh(finGeo, finMat);
    sideFin.scale.set(0.75, 0.72, 0.72);
    sideFin.position.set(sx, -0.015, -0.5);
    sideFin.rotation.y = sx > 0 ? -0.12 : 0.12;
    g.add(sideFin);
  }

  return g;
}

export class ExplorerController {
  public readonly group = new THREE.Group();
  public active = false;
  public gender: ExplorerGender = 'male';
  public item: ExplorerItem = 'none';
  public action: ExplorerAction = 'idle';
  public cameraFollow = false;
  public cameraView: ExplorerCameraView = 'orbit';

  public x = 0;
  public y = 0;
  public z = 0;
  public vy = 0;
  public yaw = 0;
  public speed = 0;
  public grounded = true;
  public inWater = false;
  public isDiving = false;
  public isSurfing = false;
  public pickups = 0;
  public outfit: 0 | 1 = 0;

  // Chibi character model (cowok/cewek/custom) driven by the legacy pose bones
  private readonly naturalRigs = new Map<NaturalPresetId | 'custom', NaturalCharacterRig>();
  private natural: NaturalCharacterRig | null = null;
  private customActive = false;
  private natGroundOffset = 0;
  private natTime = 0;

  private persistentPose: 'none' | 'crouch' | 'sit' | 'lie' | 'relax' = 'none';
  private emoteAction: ExplorerAction | null = null;
  private emoteTimer = 0;
  private animPhase = 0;
  private swimSplashAccum = 0;
  private diveBubbleAccum = 0;
  private stepDustAccum = 0;
  private sandPlayAccum = 0;
  private ballPlayAccum = 0;
  private surfSprayAccum = 0;
  private lastYaw = 0;
  private yawVel = 0;
  private landRecoil = 0;
  private waterDepth = 0;

  // Rig pivots (real THREE.Bone skeleton drives continuous SkinnedMesh limbs)
  private readonly rigRoot = new THREE.Group();
  private readonly hips = new THREE.Group();
  private readonly torso = new THREE.Group();
  private readonly head = new THREE.Group();
  private readonly leftArm: THREE.Bone;
  private readonly rightArm: THREE.Bone;
  private readonly leftForearm: THREE.Bone;
  private readonly rightForearm: THREE.Bone;
  private readonly leftLeg: THREE.Bone;
  private readonly rightLeg: THREE.Bone;
  private readonly leftShin: THREE.Bone;
  private readonly rightShin: THREE.Bone;
  private readonly leftFoot: THREE.Bone;
  private readonly rightFoot: THREE.Bone;
  private readonly rightHandSlot = new THREE.Group();
  private readonly shadowDisc: THREE.Mesh;
  // First-person view-model: held item is shown in front of the camera instead of at the (off-screen) hip
  private fpViewModel = false;
  private fpSwayTime = 0;
  private readonly _vmOffset = new THREE.Matrix4();
  private readonly _vmInv = new THREE.Matrix4();
  private readonly _vmPos = new THREE.Vector3();
  private readonly _vmQuat = new THREE.Quaternion();
  private readonly _vmScale = new THREE.Vector3();
  private readonly _vmEuler = new THREE.Euler();

  // Gender-synced outfit meshes & materials (zero torso overlap/clipping)
  private readonly maleHair = new THREE.Group();
  private readonly femaleHair = new THREE.Group();
  private readonly ponytail = new THREE.Group();
  private readonly ponytailLower = new THREE.Group();
  private readonly maleTop = new THREE.Group();
  private readonly femaleTop = new THREE.Group();
  private readonly femaleSkirtGroup = new THREE.Group();
  private readonly femaleSashTail = new THREE.Group();
  private readonly malePouch = new THREE.Group();
  private readonly ridingSurfboard: THREE.Group;
  private readonly torsoCoreMale: THREE.Mesh;
  private readonly collarBand: THREE.Mesh;
  private readonly pelvisMesh: THREE.Mesh;
  private readonly lShoulderMesh: THREE.Mesh;
  private readonly rShoulderMesh: THREE.Mesh;
  private readonly lCuffMesh: THREE.Mesh;
  private readonly rCuffMesh: THREE.Mesh;
  private readonly lShortCuffMesh: THREE.Mesh;
  private readonly rShortCuffMesh: THREE.Mesh;
  private readonly femaleLashes = new THREE.Group();
  private readonly eyelids: THREE.Mesh[] = [];
  private blinkTimer = 2.6;
  private blinkAge = -1;
  private readonly shirtWhiteMat: THREE.MeshStandardMaterial;
  private readonly shortsNavyMat: THREE.MeshStandardMaterial;
  private readonly tunicCoralMat: THREE.MeshStandardMaterial;
  private readonly shortsSandMat: THREE.MeshStandardMaterial;

  // Visibility buckets for First-Person POV (avoid clipping inside head/torso)
  private readonly headMeshesForFp: THREE.Object3D[] = [];

  // Usable item meshes + real lights
  private readonly itemMeshes: Record<ExplorerItem, THREE.Group | null>;
  public readonly flashlightSpot: THREE.SpotLight;
  public readonly flashlightTarget = new THREE.Object3D();
  private readonly flashlightBeamMat: THREE.MeshBasicMaterial;
  private readonly flashlightBeam: THREE.Mesh;
  public readonly lanternLight: THREE.PointLight;
  private readonly lanternCoreMat: THREE.MeshStandardMaterial;

  // Disposable resources
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly textures: THREE.Texture[] = [];
  private readonly skeletons: THREE.Skeleton[] = [];

  // Pre-allocated pose scratchpad
  private readonly pose: PoseTargets = {
    hipsY: 0.72,
    hipsRotX: 0,
    hipsRotY: 0,
    hipsRotZ: 0,
    torsoX: 0,
    torsoY: 0,
    torsoZ: 0,
    headX: 0,
    headY: 0,
    headZ: 0,
    lArmX: 0,
    lArmY: 0,
    lArmZ: 0.14,
    lForeX: -0.15,
    rArmX: 0,
    rArmY: 0,
    rArmZ: -0.14,
    rForeX: -0.15,
    lLegX: 0,
    lLegZ: 0,
    lShinX: 0,
    lFootX: 0,
    rLegX: 0,
    rLegZ: 0,
    rShinX: 0,
    rFootX: 0,
  };

  constructor() {
    this.group.visible = false;
    this.group.name = 'playable_explorer';

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      this.geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      this.materials.push(m);
      return m;
    };
    const trackTex = <T extends THREE.Texture>(t: T): T => {
      this.textures.push(t);
      return t;
    };

    const trackPbr = (set: PbrTextureSet) => {
      trackTex(set.map);
      trackTex(set.normalMap);
      trackTex(set.roughnessMap);
      return set;
    };

    // Procedural PBR texture sets (color sRGB + normal/roughness linear)
    const skinTex = trackPbr(makeSkinTextures());
    const linenTex = trackPbr(makeFabricTexture('#f4ede1', '#d8cbb4'));
    const vestTex = trackPbr(makeFabricTexture('#1a727e', '#0f4c54', '#2b9aa6'));
    const navyTex = trackPbr(makeFabricTexture('#1e344d', '#112031'));
    const coralTex = trackPbr(makeFabricTexture('#d45b4a', '#a63f32', '#f08c7a'));
    const sandTex = trackPbr(makeFabricTexture('#d8c09c', '#b79e79'));
    const leatherTex = trackPbr(makeLeatherTextures());
    const corkTex = trackPbr(makeCorkTextures());
    const maleHairTex = trackPbr(makeHairTexture('#2a1d16', '#563c2d'));
    const femaleHairTex = trackPbr(makeHairTexture('#452618', '#7d4930'));
    const surfTex = trackTex(makeSurfboardTexture());
    const ballTex = trackTex(makeBeachBallTexture());

    // Calibrated PBR Materials
    const skinMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: skinTex.map,
        normalMap: skinTex.normalMap,
        normalScale: new THREE.Vector2(0.32, 0.32),
        roughnessMap: skinTex.roughnessMap,
        roughness: 1.0,
        metalness: 0.02,
      }),
    );
    const lipMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xc97b72, roughness: 0.52, metalness: 0.02 }),
    );
    const lowerLipMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd3887f, roughness: 0.48, metalness: 0.02 }),
    );
    const cheekMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xe0897d, roughness: 0.78, metalness: 0, transparent: true, opacity: 0.36 }),
    );
    const scleraMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf7f5f0, roughness: 0.14, metalness: 0.0 }),
    );
    const irisMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x3b2a1d, roughness: 0.1, metalness: 0.08 }),
    );
    const pupilMat = trackMat(
      new THREE.MeshBasicMaterial({ color: 0x111317 }),
    );
    const catchlightMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xffffff }));

    const maleHairMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: maleHairTex.map,
        normalMap: maleHairTex.normalMap,
        normalScale: new THREE.Vector2(0.55, 0.55),
        roughnessMap: maleHairTex.roughnessMap,
        roughness: 1.0,
        metalness: 0.04,
      }),
    );
    const femaleHairMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: femaleHairTex.map,
        normalMap: femaleHairTex.normalMap,
        normalScale: new THREE.Vector2(0.55, 0.55),
        roughnessMap: femaleHairTex.roughnessMap,
        roughness: 1.0,
        metalness: 0.06,
      }),
    );
    const vestMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: vestTex.map,
        normalMap: vestTex.normalMap,
        normalScale: new THREE.Vector2(0.65, 0.65),
        roughnessMap: vestTex.roughnessMap,
        roughness: 1.0,
        metalness: 0.02,
        side: THREE.DoubleSide,
      }),
    );
    this.shirtWhiteMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: linenTex.map,
        normalMap: linenTex.normalMap,
        normalScale: new THREE.Vector2(0.55, 0.55),
        roughnessMap: linenTex.roughnessMap,
        roughness: 1.0,
        metalness: 0.0,
      }),
    );
    const shirtWhiteMat = this.shirtWhiteMat;
    this.shortsNavyMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: navyTex.map,
        normalMap: navyTex.normalMap,
        normalScale: new THREE.Vector2(0.6, 0.6),
        roughnessMap: navyTex.roughnessMap,
        roughness: 1.0,
        metalness: 0.02,
      }),
    );
    const shortsNavyMat = this.shortsNavyMat;
    this.tunicCoralMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: coralTex.map,
        normalMap: coralTex.normalMap,
        normalScale: new THREE.Vector2(0.55, 0.55),
        roughnessMap: coralTex.roughnessMap,
        roughness: 1.0,
        metalness: 0.02,
        side: THREE.DoubleSide,
      }),
    );
    const tunicCoralMat = this.tunicCoralMat;
    this.shortsSandMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: sandTex.map,
        normalMap: sandTex.normalMap,
        normalScale: new THREE.Vector2(0.55, 0.55),
        roughnessMap: sandTex.roughnessMap,
        roughness: 1.0,
        metalness: 0.0,
      }),
    );
    const shortsSandMat = this.shortsSandMat;
    const leatherMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: leatherTex.map,
        normalMap: leatherTex.normalMap,
        normalScale: new THREE.Vector2(0.65, 0.65),
        roughnessMap: leatherTex.roughnessMap,
        roughness: 1.0,
        metalness: 0.04,
      }),
    );
    const corkMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: corkTex.map,
        normalMap: corkTex.normalMap,
        normalScale: new THREE.Vector2(0.75, 0.75),
        roughnessMap: corkTex.roughnessMap,
        roughness: 1.0,
        metalness: 0.0,
      }),
    );
    const brassMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd4a64e, roughness: 0.24, metalness: 0.88 }),
    );
    const metalMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x455566, roughness: 0.28, metalness: 0.88 }),
    );
    const woodMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x865632, roughness: 0.8, metalness: 0.02 }),
    );
    const glassTintMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x1a2634, roughness: 0.14, metalness: 0.65 }),
    );
    const pearlMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffdfd0,
        roughness: 0.22,
        metalness: 0.18,
        emissive: 0xffaa86,
        emissiveIntensity: 0.22,
      }),
    );
    const surfMat = trackMat(
      new THREE.MeshStandardMaterial({ map: surfTex, roughness: 0.22, metalness: 0.08 }),
    );
    const finMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.36, metalness: 0.18 }),
    );

    // Contact shadow
    const shadowTex = trackTex(makeContactShadowTexture());
    const shadowMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.62,
      }),
    );
    this.shadowDisc = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.12, 1.12)), shadowMat);
    this.shadowDisc.rotation.x = -Math.PI / 2;
    this.shadowDisc.position.y = 0.03;
    this.group.add(this.shadowDisc);

    // Riding surfboard attached under feet when action === 'surf'
    this.ridingSurfboard = makeSurfboardMesh(surfMat, finMat, trackGeo);
    this.ridingSurfboard.position.set(0, 0.08, 0.05);
    this.ridingSurfboard.visible = false;
    this.rigRoot.add(this.ridingSurfboard);

    this.group.add(this.rigRoot);
    this.hips.position.set(0, 0.72, 0);
    this.rigRoot.add(this.hips);

    // ── Pelvis, Shorts & Leather Belt ──
    const pelvisProfile = [
      new THREE.Vector2(0.001, -0.11),
      new THREE.Vector2(0.165, -0.1),
      new THREE.Vector2(0.186, -0.02),
      new THREE.Vector2(0.192, 0.06),
      new THREE.Vector2(0.175, 0.115),
      new THREE.Vector2(0.001, 0.12),
    ];
    const pelvisGeo = trackGeo(new THREE.LatheGeometry(pelvisProfile, 20));
    pelvisGeo.scale(1.06, 1.0, 0.78);
    this.pelvisMesh = new THREE.Mesh(pelvisGeo, shortsNavyMat);
    this.pelvisMesh.name = 'pelvis_shorts';
    this.pelvisMesh.castShadow = true;
    this.pelvisMesh.receiveShadow = true;
    this.hips.add(this.pelvisMesh);

    // Leather belt + hollow beveled brass buckle & rounded prong
    const beltGeo = trackGeo(new THREE.TorusGeometry(0.178, 0.02, 8, 22));
    const belt = new THREE.Mesh(beltGeo, leatherMat);
    belt.rotation.x = Math.PI / 2;
    belt.scale.set(1.07, 0.8, 1.0);
    belt.position.y = 0.088;
    belt.castShadow = true;
    this.hips.add(belt);
    const buckle = new THREE.Mesh(trackGeo(makeHollowBuckleGeo(0.062, 0.044, 0.014, 0.009)), brassMat);
    buckle.position.set(0, 0.088, 0.148);
    this.hips.add(buckle);
    const bucklePin = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.0045, 0.022, 3, 6)), brassMat);
    bucklePin.position.set(0, 0.088, 0.153);
    this.hips.add(bucklePin);

    // Swinging rounded beveled leather field pouch (secondary physics)
    this.malePouch.position.set(0.185, 0.07, 0.03);
    const pouchGeo = trackGeo(
      new THREE.ExtrudeGeometry(makeRoundedRectShape(0.088, 0.102, 0.022), {
        depth: 0.056,
        bevelEnabled: true,
        bevelSegments: 3,
        bevelSize: 0.009,
        bevelThickness: 0.009,
      }),
    );
    pouchGeo.center();
    pouchGeo.rotateY(Math.PI / 2);
    const pouchBody = new THREE.Mesh(pouchGeo, leatherMat);
    pouchBody.position.y = -0.06;
    pouchBody.castShadow = true;
    this.malePouch.add(pouchBody);
    const pouchFlapGeo = trackGeo(
      new THREE.ExtrudeGeometry(makeRoundedRectShape(0.094, 0.052, 0.022), {
        depth: 0.012,
        bevelEnabled: true,
        bevelSegments: 2,
        bevelSize: 0.004,
        bevelThickness: 0.004,
      }),
    );
    pouchFlapGeo.center();
    pouchFlapGeo.rotateY(Math.PI / 2);
    const pouchFlap = new THREE.Mesh(pouchFlapGeo, leatherMat);
    pouchFlap.position.set(0.032, -0.028, 0);
    pouchFlap.rotation.z = -0.14;
    this.malePouch.add(pouchFlap);
    const pouchClasp = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.011, 10, 8)), brassMat);
    pouchClasp.scale.set(0.65, 1, 1);
    pouchClasp.position.set(0.044, -0.048, 0);
    this.malePouch.add(pouchClasp);
    this.hips.add(this.malePouch);

    // Female layered pleated wrap skirt trim (sways with movement & wind)
    const skirtProfile = [
      new THREE.Vector2(0.18, 0.095),
      new THREE.Vector2(0.2, 0.045),
      new THREE.Vector2(0.235, -0.025),
      new THREE.Vector2(0.275, -0.095),
      new THREE.Vector2(0.285, -0.115),
    ];
    const skirtGeo = trackGeo(new THREE.LatheGeometry(skirtProfile, 24));
    skirtGeo.scale(1.06, 1.0, 0.84);
    const skirtPos = skirtGeo.attributes.position;
    for (let i = 0; i < skirtPos.count; i++) {
      const x = skirtPos.getX(i);
      const y = skirtPos.getY(i);
      const z = skirtPos.getZ(i);
      const ang = Math.atan2(z, x);
      const pleat = Math.sin(ang * 10) * 0.014 * THREE.MathUtils.clamp((0.08 - y) / 0.18, 0, 1);
      const r = Math.hypot(x, z) + 1e-4;
      skirtPos.setX(i, x + (x / r) * pleat);
      skirtPos.setZ(i, z + (z / r) * pleat);
    }
    skirtGeo.computeVertexNormals();
    const skirtMesh = new THREE.Mesh(skirtGeo, tunicCoralMat);
    skirtMesh.castShadow = true;
    skirtMesh.receiveShadow = true;
    this.femaleSkirtGroup.add(skirtMesh);
    this.hips.add(this.femaleSkirtGroup);

    // ── Torso Pivot & Sculpted Anatomy ──
    this.torso.position.set(0, 0.1, 0);
    this.hips.add(this.torso);

    this.torsoCoreMale = new THREE.Mesh(trackGeo(makeSculptedTorsoGeo(false)), shirtWhiteMat);
    this.torsoCoreMale.castShadow = true;
    this.torsoCoreMale.receiveShadow = true;
    this.torso.add(this.torsoCoreMale);
    this.headMeshesForFp.push(this.torsoCoreMale);

    // Shirt collar lapels (sculpted curved band, male only)
    this.collarBand = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.095, 0.018, 8, 18, Math.PI * 1.65)),
      shirtWhiteMat,
    );
    this.collarBand.rotation.x = Math.PI / 2 - 0.16;
    this.collarBand.rotation.z = Math.PI * 0.675;
    this.collarBand.position.set(0, 0.455, -0.005);
    this.torso.add(this.collarBand);
    this.headMeshesForFp.push(this.collarBand);

    // Shell necklace cord + pendant (shared coastal ornament)
    const cord = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.098, 0.007, 6, 18, Math.PI * 1.15)),
      leatherMat,
    );
    cord.rotation.x = Math.PI / 2 + 0.55;
    cord.rotation.z = Math.PI * 0.92;
    cord.position.set(0, 0.41, 0.068);
    this.torso.add(cord);
    this.headMeshesForFp.push(cord);
    const shellCharm = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.028, 1)), pearlMat);
    shellCharm.scale.set(0.9, 1.2, 0.55);
    shellCharm.position.set(0, 0.352, 0.132);
    this.torso.add(shellCharm);
    this.headMeshesForFp.push(shellCharm);

    // ── Male Tailored Utility Vest + Beveled Pockets + Cross-strap ──
    const vestPanelGeo = trackGeo(new THREE.CylinderGeometry(0.185, 0.172, 0.39, 18, 1, true, Math.PI * 0.14, Math.PI * 0.72));
    vestPanelGeo.scale(1.13, 1.0, 0.75);
    const vestL = new THREE.Mesh(vestPanelGeo, vestMat);
    vestL.rotation.y = Math.PI * 0.42;
    vestL.position.y = 0.22;
    vestL.castShadow = true;
    this.maleTop.add(vestL);
    const vestR = new THREE.Mesh(vestPanelGeo, vestMat);
    vestR.rotation.y = -Math.PI * 0.42;
    vestR.position.y = 0.22;
    vestR.castShadow = true;
    this.maleTop.add(vestR);
    // Vest hem trim band for solid visual thickness
    const vestHem = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.174, 0.011, 6, 22)), vestMat);
    vestHem.rotation.x = Math.PI / 2;
    vestHem.scale.set(1.12, 0.75, 1);
    vestHem.position.y = 0.03;
    this.maleTop.add(vestHem);
    // Front stitched beveled vest pockets & angled flaps
    const pocketGeo = trackGeo(
      new THREE.ExtrudeGeometry(makeRoundedRectShape(0.072, 0.074, 0.012), {
        depth: 0.014,
        bevelEnabled: true,
        bevelSegments: 2,
        bevelSize: 0.005,
        bevelThickness: 0.005,
      }),
    );
    pocketGeo.center();
    const flapShape = new THREE.Shape();
    flapShape.moveTo(-0.04, 0.014);
    flapShape.lineTo(0.04, 0.014);
    flapShape.lineTo(0.04, -0.004);
    flapShape.lineTo(0, -0.016);
    flapShape.lineTo(-0.04, -0.004);
    flapShape.closePath();
    const flapGeo = trackGeo(
      new THREE.ExtrudeGeometry(flapShape, {
        depth: 0.014,
        bevelEnabled: true,
        bevelSegments: 2,
        bevelSize: 0.003,
        bevelThickness: 0.003,
      }),
    );
    flapGeo.center();
    for (const sx of [-0.095, 0.095]) {
      const pocket = new THREE.Mesh(pocketGeo, vestMat);
      pocket.position.set(sx, 0.17, 0.13);
      pocket.rotation.y = sx > 0 ? 0.18 : -0.18;
      this.maleTop.add(pocket);
      const flap = new THREE.Mesh(flapGeo, vestMat);
      flap.position.set(sx, 0.206, 0.135);
      flap.rotation.y = sx > 0 ? 0.18 : -0.18;
      this.maleTop.add(flap);
      const pBtn = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.0075, 8, 6)), brassMat);
      pBtn.position.set(sx, 0.197, 0.148);
      this.maleTop.add(pBtn);
    }
    // Cross-body leather strap with brass ring
    const strapCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.145, 0.42, 0.08),
      new THREE.Vector3(-0.04, 0.29, 0.155),
      new THREE.Vector3(0.09, 0.12, 0.145),
      new THREE.Vector3(0.17, 0.03, 0.06),
    ]);
    const strapMesh = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(strapCurve, 14, 0.015, 7, false)), leatherMat);
    strapMesh.castShadow = true;
    this.maleTop.add(strapMesh);
    const strapRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.022, 0.005, 6, 12)), brassMat);
    strapRing.position.set(-0.06, 0.31, 0.156);
    this.maleTop.add(strapRing);
    // Tortoiseshell sunglasses hooked on vest neckline
    const sunG = new THREE.Group();
    for (const sx of [-0.028, 0.028]) {
      const lens = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.018, 0.008, 12)), glassTintMat);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(sx, 0, 0);
      sunG.add(lens);
      const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.021, 0.004, 6, 12)), leatherMat);
      rim.position.set(sx, 0, 0.002);
      sunG.add(rim);
    }
    sunG.position.set(0, 0.36, 0.152);
    sunG.rotation.x = -0.25;
    this.maleTop.add(sunG);
    this.torso.add(this.maleTop);
    this.headMeshesForFp.push(this.maleTop);

    // ── Female Sculpted Coastal Wrap Tunic + Sash Ribbon ──
    const tunicMesh = new THREE.Mesh(trackGeo(makeSculptedTorsoGeo(true)), tunicCoralMat);
    tunicMesh.scale.set(1.03, 0.96, 1.03);
    tunicMesh.castShadow = true;
    this.femaleTop.add(tunicMesh);
    const sash = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.152, 0.024, 8, 22)), shortsSandMat);
    sash.rotation.x = Math.PI / 2;
    sash.scale.set(1.08, 0.8, 1.0);
    sash.position.y = 0.085;
    this.femaleTop.add(sash);
    // Sash bow knot + swaying ribbon tails
    const bowKnot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.03, 10, 8)), shortsSandMat);
    bowKnot.position.set(-0.145, 0.085, 0.095);
    this.femaleTop.add(bowKnot);
    this.femaleSashTail.position.set(-0.145, 0.08, 0.095);
    for (let i = 0; i < 2; i++) {
      const tailGeo = trackGeo(
        makeHairStrandGeo(
          [
            [i * 0.022, 0, 0],
            [i * 0.035 - 0.015, -0.1, 0.018],
            [i * 0.048 - 0.025, -0.22, 0.03],
          ],
          0.022,
          0.014,
          8,
          6,
        ),
      );
      const tail = new THREE.Mesh(tailGeo, shortsSandMat);
      tail.scale.set(1, 1, 0.4);
      this.femaleSashTail.add(tail);
    }
    this.femaleTop.add(this.femaleSashTail);
    this.torso.add(this.femaleTop);
    this.headMeshesForFp.push(this.femaleTop);

    // ── Neck & Sculpted Realistic Head ──
    const neckGeo = trackGeo(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.072, 0),
          new THREE.Vector2(0.062, 0.06),
          new THREE.Vector2(0.06, 0.125),
        ],
        14,
      ),
    );
    const neck = new THREE.Mesh(neckGeo, skinMat);
    neck.position.y = 0.46;
    neck.castShadow = true;
    this.torso.add(neck);
    this.headMeshesForFp.push(neck);

    this.head.position.set(0, 0.555, 0.005);
    this.torso.add(this.head);
    this.headMeshesForFp.push(this.head);

    const skull = new THREE.Mesh(trackGeo(makeSculptedHeadGeo()), skinMat);
    skull.castShadow = true;
    skull.receiveShadow = true;
    this.head.add(skull);

    // Sculpted Ears with outer rim
    const earGeo = trackGeo(new THREE.TorusGeometry(0.028, 0.012, 8, 12, Math.PI * 1.65));
    const earInnerGeo = trackGeo(new THREE.SphereGeometry(0.025, 8, 8));
    for (const sx of [-1, 1]) {
      const ear = new THREE.Group();
      const rim = new THREE.Mesh(earGeo, skinMat);
      rim.rotation.y = sx > 0 ? Math.PI * 0.45 : -Math.PI * 0.45;
      ear.add(rim);
      const lobe = new THREE.Mesh(earInnerGeo, skinMat);
      lobe.scale.set(0.42, 1.1, 0.72);
      ear.add(lobe);
      ear.position.set(sx * 0.175, 0.165, -0.008);
      this.head.add(ear);
    }

    // Layered expressive eyes (sclera + iris + pupil + glint + blinking upper eyelid + female lashes + eyebrows)
    const scleraGeo = trackGeo(new THREE.SphereGeometry(0.032, 14, 12));
    const irisGeo = trackGeo(new THREE.SphereGeometry(0.021, 12, 10));
    const pupilGeo = trackGeo(new THREE.SphereGeometry(0.011, 8, 8));
    const glintGeo = trackGeo(new THREE.SphereGeometry(0.006, 6, 6));
    const lidGeo = trackGeo(new THREE.SphereGeometry(0.035, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56));
    const cheekGeo = trackGeo(new THREE.SphereGeometry(0.034, 8, 8));

    for (const sx of [-0.068, 0.068]) {
      const sclera = new THREE.Mesh(scleraGeo, scleraMat);
      sclera.position.set(sx, 0.185, 0.162);
      sclera.scale.set(0.95, 1.0, 0.56);
      this.head.add(sclera);

      const iris = new THREE.Mesh(irisGeo, irisMat);
      iris.position.set(sx, 0.185, 0.177);
      iris.scale.set(0.95, 1.05, 0.42);
      this.head.add(iris);

      const pupil = new THREE.Mesh(pupilGeo, pupilMat);
      pupil.position.set(sx, 0.185, 0.185);
      pupil.scale.set(0.95, 1.0, 0.35);
      this.head.add(pupil);

      const glint = new THREE.Mesh(glintGeo, catchlightMat);
      glint.position.set(sx + 0.009, 0.195, 0.19);
      this.head.add(glint);

      // Blinking upper eyelid dome
      const lid = new THREE.Mesh(lidGeo, skinMat);
      lid.position.set(sx, 0.186, 0.163);
      lid.scale.set(1.0, 1.04, 0.64);
      lid.rotation.x = -1.08; // resting open, sweeps forward to blink
      this.head.add(lid);
      this.eyelids.push(lid);

      // Subtle female curved upper eyelash wing
      const lashGeo = trackGeo(
        makeHairStrandGeo(
          [
            [sx - 0.025 * Math.sign(sx), 0.205, 0.176],
            [sx, 0.214, 0.186],
            [sx + 0.032 * Math.sign(sx), 0.208, 0.172],
          ],
          0.0048,
          0.0022,
          6,
          5,
        ),
      );
      this.femaleLashes.add(new THREE.Mesh(lashGeo, femaleHairMat));

      // Curved eyebrow strand
      const browGeo = trackGeo(
        makeHairStrandGeo(
          [
            [sx - 0.028 * Math.sign(sx), 0.228, 0.172],
            [sx, 0.238, 0.179],
            [sx + 0.032 * Math.sign(sx), 0.224, 0.166],
          ],
          0.008,
          0.0045,
          6,
          6,
        ),
      );
      const brow = new THREE.Mesh(browGeo, maleHairMat);
      this.head.add(brow);

      // Subtle warm blush
      const cheek = new THREE.Mesh(cheekGeo, cheekMat);
      cheek.position.set(sx * 1.48, 0.125, 0.148);
      cheek.scale.set(1.0, 0.54, 0.28);
      this.head.add(cheek);
    }
    this.head.add(this.femaleLashes);

    // Sculpted nose bridge, tip & subtle nostril wings
    const noseBridge = new THREE.Mesh(
      trackGeo(
        makeHairStrandGeo(
          [
            [0, 0.205, 0.182],
            [0, 0.155, 0.204],
            [0, 0.142, 0.212],
          ],
          0.014,
          0.022,
          6,
          8,
        ),
      ),
      skinMat,
    );
    this.head.add(noseBridge);
    const noseTip = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.02, 10, 8)), skinMat);
    noseTip.position.set(0, 0.142, 0.212);
    noseTip.scale.set(1.12, 0.78, 0.92);
    this.head.add(noseTip);
    for (const sx of [-0.017, 0.017]) {
      const ala = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.011, 8, 6)), skinMat);
      ala.position.set(sx, 0.136, 0.2);
      ala.scale.set(0.9, 0.7, 0.9);
      this.head.add(ala);
    }

    // Sculpted smiling upper & lower lips
    const upperLip = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.036, 0.0068, 6, 14, Math.PI * 0.92)),
      lipMat,
    );
    upperLip.position.set(0, 0.105, 0.172);
    upperLip.rotation.z = Math.PI + 0.12;
    this.head.add(upperLip);
    const lowerLip = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.0065, 0.028, 4, 8)),
      lowerLipMat,
    );
    lowerLip.rotation.z = Math.PI / 2;
    lowerLip.position.set(0, 0.094, 0.176);
    this.head.add(lowerLip);

    // ── Male Sculpted Coastal Hair (Multi-Strand Quiff) ──
    const mBase = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.198, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56)),
      maleHairMat,
    );
    mBase.scale.set(0.95, 1.04, 1.02);
    mBase.position.set(0, 0.205, -0.005);
    mBase.castShadow = true;
    this.maleHair.add(mBase);

    const maleLocks: [number, number, number][][] = [
      [[0.0, 0.36, 0.04], [0.02, 0.42, 0.12], [0.04, 0.38, 0.19]],
      [[-0.06, 0.35, 0.05], [-0.05, 0.41, 0.13], [-0.02, 0.36, 0.2]],
      [[0.06, 0.35, 0.04], [0.09, 0.4, 0.11], [0.11, 0.34, 0.17]],
      [[-0.12, 0.31, 0.01], [-0.15, 0.33, 0.08], [-0.16, 0.25, 0.12]],
      [[0.12, 0.31, 0.0], [0.15, 0.33, 0.07], [0.16, 0.25, 0.11]],
      [[-0.07, 0.34, -0.08], [-0.09, 0.32, -0.17], [-0.06, 0.2, -0.21]],
      [[0.06, 0.34, -0.08], [0.09, 0.32, -0.17], [0.07, 0.2, -0.21]],
      [[0, 0.35, -0.08], [0, 0.32, -0.19], [0, 0.16, -0.215]],
    ];
    for (const pts of maleLocks) {
      const lock = new THREE.Mesh(trackGeo(makeHairStrandGeo(pts, 0.052, 0.016, 8, 7)), maleHairMat);
      lock.castShadow = true;
      this.maleHair.add(lock);
    }
    this.head.add(this.maleHair);

    // ── Female Layered Hair + Tortoiseshell Shades + 2-Segment Swinging Ponytail ──
    const fBase = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.205, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.62)),
      femaleHairMat,
    );
    fBase.scale.set(0.96, 1.04, 1.03);
    fBase.position.set(0, 0.205, -0.008);
    fBase.castShadow = true;
    this.femaleHair.add(fBase);
    // Side-swept layered framing strands
    const femaleBangs: [number, number, number][][] = [
      [[-0.08, 0.34, 0.11], [-0.14, 0.26, 0.15], [-0.165, 0.11, 0.11]],
      [[0.08, 0.34, 0.11], [0.14, 0.26, 0.15], [0.165, 0.11, 0.11]],
      [[-0.04, 0.36, 0.1], [-0.1, 0.32, 0.17], [-0.13, 0.24, 0.17]],
      [[0.04, 0.36, 0.1], [0.1, 0.31, 0.17], [0.13, 0.24, 0.17]],
    ];
    for (const pts of femaleBangs) {
      const b = new THREE.Mesh(trackGeo(makeHairStrandGeo(pts, 0.044, 0.014, 8, 7)), femaleHairMat);
      b.castShadow = true;
      this.femaleHair.add(b);
    }
    // Sunglasses perched on top of female hair
    const fSun = sunG.clone();
    fSun.position.set(0, 0.34, 0.13);
    fSun.rotation.x = -0.68;
    fSun.scale.setScalar(1.3);
    this.femaleHair.add(fSun);

    // Coral scrunchie hairband
    const hairBand = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.056, 0.022, 8, 16)), tunicCoralMat);
    hairBand.position.set(0, 0.24, -0.2);
    this.femaleHair.add(hairBand);

    // Multi-segment ponytail with realistic curve & tapered strands
    this.ponytail.position.set(0, 0.23, -0.21);
    const tailUpper = new THREE.Mesh(
      trackGeo(
        makeHairStrandGeo(
          [
            [0, 0, 0],
            [0, -0.1, -0.07],
            [0, -0.22, -0.1],
          ],
          0.068,
          0.056,
          10,
          8,
        ),
      ),
      femaleHairMat,
    );
    tailUpper.castShadow = true;
    this.ponytail.add(tailUpper);

    this.ponytailLower.position.set(0, -0.22, -0.1);
    const tailLower = new THREE.Mesh(
      trackGeo(
        makeHairStrandGeo(
          [
            [0, 0, 0],
            [0, -0.11, -0.015],
            [0, -0.2, 0.015],
          ],
          0.056,
          0.015,
          10,
          8,
        ),
      ),
      femaleHairMat,
    );
    tailLower.castShadow = true;
    this.ponytailLower.add(tailLower);
    this.ponytail.add(this.ponytailLower);
    this.femaleHair.add(this.ponytail);
    this.head.add(this.femaleHair);

    // ── Continuous Welded Skinned Arms (5 Elbow Edge Loops + Smooth Weight Painting) ──
    const cuffGeo = trackGeo(new THREE.TorusGeometry(0.054, 0.017, 10, 16));
    // Sculpted deltoid sleeve cap matching shoulder slope
    const shoulderGeo = trackGeo(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.056, -0.095),
          new THREE.Vector2(0.064, -0.045),
          new THREE.Vector2(0.065, 0.002),
          new THREE.Vector2(0.052, 0.042),
          new THREE.Vector2(0.024, 0.062),
          new THREE.Vector2(0.001, 0.066),
        ],
        16,
      ),
    );
    shoulderGeo.scale(1.02, 1.0, 0.94);

    // Exact rest world matrices before binding Skeletons
    this.group.updateMatrixWorld(true);

    const armStations: SkinnedLimbStation[] = [
      { y: 0.026, rx: 0.001, rz: 0.001, lowerWeight: 0 },
      { y: 0.016, rx: 0.051, rz: 0.05, lowerWeight: 0 },
      { y: -0.025, rx: 0.056, rz: 0.053, lowerWeight: 0 },
      { y: -0.095, rx: 0.052, rz: 0.055, zOffset: 0.004, lowerWeight: 0 }, // Subtle bicep contour
      { y: -0.145, rx: 0.047, rz: 0.048, lowerWeight: 0 },
      // 5 densely-packed circular elbow edge loops with volume-preserving weight gradient
      { y: -0.172, rx: 0.045, rz: 0.046, zOffset: -0.003, lowerWeight: 0.08 },
      { y: -0.196, rx: 0.044, rz: 0.046, zOffset: -0.006, lowerWeight: 0.28 },
      { y: -0.22, rx: 0.043, rz: 0.047, zOffset: -0.008, lowerWeight: 0.5 }, // Reinforced elbow crease
      { y: -0.244, rx: 0.044, rz: 0.046, zOffset: -0.004, lowerWeight: 0.72 },
      { y: -0.268, rx: 0.045, rz: 0.046, lowerWeight: 0.92 },
      // Forearm belly tapering cleanly to wrist
      { y: -0.305, rx: 0.041, rz: 0.042, zOffset: 0.002, lowerWeight: 1.0 },
      { y: -0.355, rx: 0.035, rz: 0.034, lowerWeight: 1.0 },
      { y: -0.398, rx: 0.031, rz: 0.027, lowerWeight: 1.0 },
      { y: -0.425, rx: 0.029, rz: 0.025, lowerWeight: 1.0 },
      { y: -0.432, rx: 0.001, rz: 0.001, lowerWeight: 1.0 },
    ];

    const sculptedPalmGeo = trackGeo(makeSculptedPalmGeo());
    const makeHand = (isRight: boolean) => {
      const hg = new THREE.Group();
      const palm = new THREE.Mesh(sculptedPalmGeo, skinMat);
      palm.castShadow = true;
      hg.add(palm);
      // Soft rounded thenar thumb-base muscle pad
      const thenar = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.017, 10, 8)), skinMat);
      thenar.position.set(isRight ? -0.022 : 0.022, -0.026, 0.008);
      thenar.scale.set(0.85, 1.3, 0.78);
      hg.add(thenar);
      // Naturally scaled & gently curled tapered fingers (index, middle, ring, pinky)
      const fingerSpecs: [number, number, number][] = [
        [-0.02, 0.044, 0.0068],
        [-0.0065, 0.05, 0.0072],
        [0.007, 0.046, 0.0068],
        [0.0195, 0.037, 0.006],
      ];
      fingerSpecs.forEach(([baseX, fLen, rad], i) => {
        const fx = isRight ? -baseX : baseX;
        const f = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(rad, fLen * 0.68, 4, 6)), skinMat);
        f.position.set(fx, -0.068 - fLen * 0.16, 0.005 + i * 0.0005);
        f.rotation.x = 0.22 + i * 0.04;
        f.rotation.z = (fx > 0 ? -0.04 : 0.04);
        hg.add(f);
      });
      // Opposable thumb
      const thumb = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.0088, 0.03, 4, 6)), skinMat);
      thumb.position.set(isRight ? -0.035 : 0.035, -0.039, 0.014);
      thumb.rotation.z = isRight ? 0.56 : -0.56;
      thumb.rotation.x = 0.34;
      hg.add(thumb);
      return hg;
    };

    // Left Skinned Arm + wristwatch
    const lArmRig = createSkinnedLimb({
      name: 'left_arm_skinned',
      parent: this.torso,
      material: skinMat,
      anchor: [-0.235, 0.39, 0],
      jointY: -0.22,
      endY: -0.425,
      radialSegs: 16,
      stations: armStations,
    });
    this.geometries.push(lArmRig.geometry);
    this.skeletons.push(lArmRig.skeleton);
    this.leftArm = lArmRig.upperBone;
    this.leftForearm = lArmRig.lowerBone;

    this.lShoulderMesh = new THREE.Mesh(shoulderGeo, shirtWhiteMat);
    this.lShoulderMesh.castShadow = true;
    this.leftArm.add(this.lShoulderMesh);
    this.lCuffMesh = new THREE.Mesh(cuffGeo, shirtWhiteMat);
    this.lCuffMesh.rotation.x = Math.PI / 2;
    this.lCuffMesh.position.y = -0.095;
    this.leftArm.add(this.lCuffMesh);
    // Coastal wristwatch on left wrist
    const watchBand = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.032, 0.007, 6, 12)), leatherMat);
    watchBand.rotation.x = Math.PI / 2;
    watchBand.position.y = -0.175;
    this.leftForearm.add(watchBand);
    const watchDial = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.008, 12)), brassMat);
    watchDial.rotation.z = Math.PI / 2;
    watchDial.position.set(-0.034, -0.175, 0.008);
    this.leftForearm.add(watchDial);
    const lHand = makeHand(false);
    lHand.position.y = -0.205;
    this.leftForearm.add(lHand);

    // Right Skinned Arm + Hand Slot
    const rArmRig = createSkinnedLimb({
      name: 'right_arm_skinned',
      parent: this.torso,
      material: skinMat,
      anchor: [0.235, 0.39, 0],
      jointY: -0.22,
      endY: -0.425,
      radialSegs: 16,
      stations: armStations,
    });
    this.geometries.push(rArmRig.geometry);
    this.skeletons.push(rArmRig.skeleton);
    this.rightArm = rArmRig.upperBone;
    this.rightForearm = rArmRig.lowerBone;

    this.rShoulderMesh = new THREE.Mesh(shoulderGeo, shirtWhiteMat);
    this.rShoulderMesh.castShadow = true;
    this.rightArm.add(this.rShoulderMesh);
    this.rCuffMesh = new THREE.Mesh(cuffGeo, shirtWhiteMat);
    this.rCuffMesh.rotation.x = Math.PI / 2;
    this.rCuffMesh.position.y = -0.095;
    this.rightArm.add(this.rCuffMesh);
    const rHand = makeHand(true);
    rHand.position.y = -0.205;
    this.rightForearm.add(rHand);
    this.rightHandSlot.position.set(0, -0.235, 0.035);
    this.rightForearm.add(this.rightHandSlot);

    // ── Continuous Welded Skinned Legs (5 Knee + 3 Ankle Edge Loops + Smooth Weight Painting) ──
    const legStations: SkinnedLimbStation[] = [
      { y: 0.026, rx: 0.001, rz: 0.001, lowerWeight: 0 },
      { y: 0.015, rx: 0.078, rz: 0.082, lowerWeight: 0 },
      { y: -0.06, rx: 0.083, rz: 0.088, zOffset: 0.005, lowerWeight: 0 },
      { y: -0.145, rx: 0.073, rz: 0.079, zOffset: 0.006, lowerWeight: 0 }, // Quad contour
      { y: -0.198, rx: 0.062, rz: 0.066, lowerWeight: 0 },
      // 5 densely-packed circular knee edge loops with volume-preserving weight gradient
      { y: -0.226, rx: 0.059, rz: 0.062, zOffset: 0.004, lowerWeight: 0.08 },
      { y: -0.258, rx: 0.058, rz: 0.063, zOffset: 0.008, lowerWeight: 0.28 },
      { y: -0.29, rx: 0.058, rz: 0.065, zOffset: 0.012, lowerWeight: 0.5 }, // Reinforced patella/knee crease
      { y: -0.322, rx: 0.057, rz: 0.061, zOffset: 0.005, lowerWeight: 0.72 },
      { y: -0.354, rx: 0.058, rz: 0.06, zOffset: -0.002, lowerWeight: 0.92 },
      // Sculpted calf gastrocnemius bulge tapering to ankle
      { y: -0.405, rx: 0.058, rz: 0.064, zOffset: -0.007, lowerWeight: 1.0 },
      { y: -0.47, rx: 0.049, rz: 0.052, zOffset: -0.004, lowerWeight: 1.0 },
      { y: -0.518, rx: 0.041, rz: 0.043, lowerWeight: 1.0 },
      // 3 circular ankle edge loops smoothly blended into foot bone
      { y: -0.548, rx: 0.038, rz: 0.041, lowerWeight: 0.85, endWeight: 0.15 },
      { y: -0.576, rx: 0.036, rz: 0.042, zOffset: 0.004, lowerWeight: 0.5, endWeight: 0.5 },
      { y: -0.594, rx: 0.034, rz: 0.04, zOffset: 0.007, lowerWeight: 0.12, endWeight: 0.88 },
      { y: -0.602, rx: 0.001, rz: 0.001, zOffset: 0.008, lowerWeight: 0, endWeight: 1.0 },
    ];
    const shortCuffGeo = trackGeo(new THREE.CylinderGeometry(0.088, 0.094, 0.14, 16));
    const sandalBuckleGeo = trackGeo(makeHollowBuckleGeo(0.014, 0.018, 0.007, 0.003));

    const makeSandalFoot = () => {
      const fg = new THREE.Group();
      // Contoured cork sole
      const soleShape = new THREE.Shape();
      soleShape.moveTo(-0.046, -0.06);
      soleShape.bezierCurveTo(-0.056, 0.02, -0.058, 0.1, -0.03, 0.145);
      soleShape.bezierCurveTo(0.0, 0.16, 0.035, 0.155, 0.048, 0.125);
      soleShape.bezierCurveTo(0.058, 0.06, 0.054, -0.02, 0.042, -0.06);
      soleShape.bezierCurveTo(0.025, -0.082, -0.025, -0.082, -0.046, -0.06);
      const soleGeo = trackGeo(
        new THREE.ExtrudeGeometry(soleShape, { depth: 0.022, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.004, bevelSegments: 2 }),
      );
      soleGeo.rotateX(-Math.PI / 2);
      const sole = new THREE.Mesh(soleGeo, corkMat);
      sole.position.y = -0.042;
      sole.castShadow = true;
      fg.add(sole);
      // Rubber outsole tread
      const tread = new THREE.Mesh(soleGeo, leatherMat);
      tread.scale.set(1.01, 0.42, 1.01);
      tread.position.y = -0.052;
      fg.add(tread);
      // Foot body + toes
      const footBody = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.034, 0.095, 5, 10)), skinMat);
      footBody.rotation.x = Math.PI / 2;
      footBody.scale.set(1.18, 1.0, 0.72);
      footBody.position.set(0, -0.012, 0.032);
      fg.add(footBody);
      // Crossed leather sandal straps + hollow beveled brass buckle
      for (const sz of [0.022, 0.072]) {
        const strap = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.045, 0.01, 6, 12, Math.PI)), leatherMat);
        strap.position.set(0, -0.012, sz);
        strap.scale.set(1.04, 0.85, 0.9);
        fg.add(strap);
      }
      const sBuckle = new THREE.Mesh(sandalBuckleGeo, brassMat);
      sBuckle.rotation.y = Math.PI / 2;
      sBuckle.position.set(0.048, -0.002, 0.022);
      fg.add(sBuckle);
      return fg;
    };

    // Left Skinned Leg
    const lLegRig = createSkinnedLimb({
      name: 'left_leg_skinned',
      parent: this.hips,
      material: skinMat,
      anchor: [-0.102, -0.05, 0],
      jointY: -0.29,
      endY: -0.58,
      endZ: 0.008,
      radialSegs: 18,
      stations: legStations,
    });
    this.geometries.push(lLegRig.geometry);
    this.skeletons.push(lLegRig.skeleton);
    this.leftLeg = lLegRig.upperBone;
    this.leftShin = lLegRig.lowerBone;
    this.leftFoot = lLegRig.endBone;

    this.lShortCuffMesh = new THREE.Mesh(shortCuffGeo, shortsNavyMat);
    this.lShortCuffMesh.position.y = -0.07;
    this.lShortCuffMesh.castShadow = true;
    this.leftLeg.add(this.lShortCuffMesh);
    this.leftFoot.add(makeSandalFoot());

    // Right Skinned Leg
    const rLegRig = createSkinnedLimb({
      name: 'right_leg_skinned',
      parent: this.hips,
      material: skinMat,
      anchor: [0.102, -0.05, 0],
      jointY: -0.29,
      endY: -0.58,
      endZ: 0.008,
      radialSegs: 18,
      stations: legStations,
    });
    this.geometries.push(rLegRig.geometry);
    this.skeletons.push(rLegRig.skeleton);
    this.rightLeg = rLegRig.upperBone;
    this.rightShin = rLegRig.lowerBone;
    this.rightFoot = rLegRig.endBone;

    this.rShortCuffMesh = new THREE.Mesh(shortCuffGeo, shortsNavyMat);
    this.rShortCuffMesh.position.y = -0.07;
    this.rShortCuffMesh.castShadow = true;
    this.rightLeg.add(this.rShortCuffMesh);
    this.rightFoot.add(makeSandalFoot());

    // ── Sculpted Usable Hand Items ──
    // 1. Flashlight (Brushed metal + knurled ring + brass bezel + volumetric cone)
    const flashGroup = new THREE.Group();
    const flBodyProfile = [
      new THREE.Vector2(0.001, -0.08),
      new THREE.Vector2(0.032, -0.075),
      new THREE.Vector2(0.035, 0.08),
      new THREE.Vector2(0.044, 0.1),
      new THREE.Vector2(0.044, 0.14),
      new THREE.Vector2(0.068, 0.21),
      new THREE.Vector2(0.062, 0.215),
    ];
    const flGeo = trackGeo(new THREE.LatheGeometry(flBodyProfile, 16));
    flGeo.rotateX(Math.PI / 2);
    const flBody = new THREE.Mesh(flGeo, metalMat);
    flBody.castShadow = true;
    flashGroup.add(flBody);
    const flBezel = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.064, 0.008, 8, 16)), brassMat);
    flBezel.position.z = 0.21;
    flashGroup.add(flBezel);
    const flLensMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
    const flLens = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.058, 16)), flLensMat);
    flLens.position.z = 0.212;
    flashGroup.add(flLens);
    const flBtn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.011, 0.011, 0.014, 8)), tunicCoralMat);
    flBtn.position.set(0, 0.04, 0.04);
    flashGroup.add(flBtn);
    const beamAlphaCanvas = document.createElement('canvas');
    beamAlphaCanvas.width = 4;
    beamAlphaCanvas.height = 64;
    const beamCtx = beamAlphaCanvas.getContext('2d');
    if (beamCtx) {
      const grad = beamCtx.createLinearGradient(0, 0, 0, 64);
      grad.addColorStop(0.0, 'rgba(255,255,255,0.92)');
      grad.addColorStop(0.32, 'rgba(255,255,255,0.48)');
      grad.addColorStop(0.75, 'rgba(255,255,255,0.12)');
      grad.addColorStop(1.0, 'rgba(255,255,255,0.0)');
      beamCtx.fillStyle = grad;
      beamCtx.fillRect(0, 0, 4, 64);
    }
    const beamAlphaTex = trackTex(new THREE.CanvasTexture(beamAlphaCanvas));
    this.flashlightBeamMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xffe8a3,
        alphaMap: beamAlphaTex,
        transparent: true,
        opacity: 0.09,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    const beamCone = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.95, 4.6, 24, 1, true)), this.flashlightBeamMat);
    beamCone.rotation.x = -Math.PI / 2;
    beamCone.position.z = 2.52;
    this.flashlightBeam = beamCone;
    flashGroup.add(beamCone);

    this.flashlightSpot = new THREE.SpotLight(0xffe8a6, 0, 18, Math.PI * 0.2, 0.45, 1.3);
    this.flashlightSpot.position.set(0, 0, 0.22);
    this.flashlightTarget.position.set(0, -0.35, 6.0);
    flashGroup.add(this.flashlightSpot);
    flashGroup.add(this.flashlightTarget);
    this.flashlightSpot.target = this.flashlightTarget;
    this.rightHandSlot.add(flashGroup);

    // 2. Vintage Brass Harbor Lantern (cage ribs + glass + flame core)
    const lanternGroup = new THREE.Group();
    const lHandle = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.085, 0.01, 6, 14, Math.PI)), brassMat);
    lHandle.position.y = 0.04;
    lanternGroup.add(lHandle);
    const lHood = new THREE.Mesh(
      trackGeo(new THREE.LatheGeometry([new THREE.Vector2(0.001, 0.04), new THREE.Vector2(0.04, 0.03), new THREE.Vector2(0.11, -0.025), new THREE.Vector2(0.125, -0.035)], 14)),
      brassMat,
    );
    lanternGroup.add(lHood);
    this.lanternCoreMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffe2a0,
        emissive: 0xff9f38,
        emissiveIntensity: 1.9,
        roughness: 0.18,
        metalness: 0.02,
      }),
    );
    const lCore = new THREE.Mesh(
      trackGeo(new THREE.LatheGeometry([new THREE.Vector2(0.068, -0.2), new THREE.Vector2(0.086, -0.12), new THREE.Vector2(0.072, -0.04)], 14)),
      this.lanternCoreMat,
    );
    lanternGroup.add(lCore);
    // Protective brass cage bars
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const bar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.005, 0.005, 0.18, 6)), brassMat);
      bar.position.set(Math.cos(a) * 0.088, -0.125, Math.sin(a) * 0.088);
      lanternGroup.add(bar);
    }
    const lBot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.095, 0.115, 0.042, 14)), brassMat);
    lBot.position.y = -0.22;
    lanternGroup.add(lBot);
    this.lanternLight = new THREE.PointLight(0xffa94d, 0, 12, 1.5);
    this.lanternLight.position.set(0, -0.12, 0);
    lanternGroup.add(this.lanternLight);
    this.rightHandSlot.add(lanternGroup);

    // 3. Curved Wooden Beach Shovel (D-grip + curved scoop blade)
    const shovelGroup = new THREE.Group();
    const shShaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.021, 0.86, 10)), woodMat);
    shShaft.position.set(0, 0.1, 0.24);
    shShaft.rotation.x = Math.PI * 0.34;
    shovelGroup.add(shShaft);
    const shCollar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.026, 0.024, 0.08, 10)), metalMat);
    shCollar.position.set(0, -0.07, 0.51);
    shCollar.rotation.x = Math.PI * 0.34;
    shovelGroup.add(shCollar);
    const shGrip = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.042, 0.012, 6, 12)), tunicCoralMat);
    shGrip.position.set(0, 0.31, -0.14);
    shovelGroup.add(shGrip);
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(-0.095, 0);
    bladeShape.lineTo(0.095, 0);
    bladeShape.bezierCurveTo(0.11, -0.14, 0.075, -0.24, 0, -0.27);
    bladeShape.bezierCurveTo(-0.075, -0.24, -0.11, -0.14, -0.095, 0);
    const shBladeGeo = trackGeo(
      new THREE.ExtrudeGeometry(bladeShape, { depth: 0.012, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.003, bevelSegments: 2 }),
    );
    shBladeGeo.rotateX(Math.PI * 0.34 - Math.PI * 0.5);
    const shBlade = new THREE.Mesh(shBladeGeo, metalMat);
    shBlade.position.set(0, -0.09, 0.55);
    shovelGroup.add(shBlade);
    this.rightHandSlot.add(shovelGroup);

    // 4. Spiral Conch Shell (Kerang)
    const shellGroup = new THREE.Group();
    const spiralPts = [
      new THREE.Vector2(0.001, -0.11),
      new THREE.Vector2(0.045, -0.07),
      new THREE.Vector2(0.088, -0.02),
      new THREE.Vector2(0.098, 0.04),
      new THREE.Vector2(0.068, 0.09),
      new THREE.Vector2(0.036, 0.12),
      new THREE.Vector2(0.001, 0.14),
    ];
    const conchGeo = trackGeo(new THREE.LatheGeometry(spiralPts, 16));
    const conchPos = conchGeo.attributes.position;
    for (let i = 0; i < conchPos.count; i++) {
      const x = conchPos.getX(i);
      const y = conchPos.getY(i);
      const z = conchPos.getZ(i);
      const ang = Math.atan2(z, x);
      const ridge = 1 + Math.sin(ang * 9 + y * 22) * 0.14;
      conchPos.setXYZ(i, x * ridge, y, z * ridge * 0.8);
    }
    conchGeo.computeVertexNormals();
    const shBody = new THREE.Mesh(conchGeo, pearlMat);
    shBody.rotation.x = Math.PI / 2.2;
    shBody.position.set(0, 0.02, 0.11);
    shellGroup.add(shBody);
    this.rightHandSlot.add(shellGroup);

    // 5. Stitched Striped Beach Ball
    const ballGroup = new THREE.Group();
    const ballMat = trackMat(new THREE.MeshStandardMaterial({ map: ballTex, roughness: 0.28, metalness: 0.05 }));
    const ballMesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.195, 22, 18)), ballMat);
    ballMesh.position.set(0, 0.06, 0.21);
    ballMesh.castShadow = true;
    ballGroup.add(ballMesh);
    const valve = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 8)), shirtWhiteMat);
    valve.position.set(0, 0.255, 0.21);
    ballGroup.add(valve);
    this.rightHandSlot.add(ballGroup);

    // 6. Carried Surfboard (tucked under arm when holding 'surfboard')
    const carriedBoard = makeSurfboardMesh(surfMat, finMat, trackGeo);
    carriedBoard.scale.setScalar(0.84);
    carriedBoard.rotation.set(Math.PI * 0.48, 0.25, Math.PI * 0.52);
    carriedBoard.position.set(0.08, 0.08, 0.12);
    this.rightHandSlot.add(carriedBoard);

    this.itemMeshes = {
      none: null,
      flashlight: flashGroup,
      lantern: lanternGroup,
      shovel: shovelGroup,
      shell: shellGroup,
      ball: ballGroup,
      surfboard: carriedBoard,
    };

    this.setGender('male');
    this.setItem('none');
    // Legacy skinned mesh stays as an invisible pose driver; the chibi rig is what players see
    this.hips.visible = false;
    this.activateNaturalRig();
  }

  private presetId(): NaturalPresetId {
    if (this.gender === 'female') return this.outfit === 1 ? 'girlB' : 'girlA';
    return this.outfit === 1 ? 'boyB' : 'boyA';
  }

  private activateNaturalRig(): void {
    const id: NaturalPresetId | 'custom' = this.customActive && this.naturalRigs.has('custom') ? 'custom' : this.presetId();
    let rig = this.naturalRigs.get(id);
    if (!rig && id !== 'custom') {
      rig = createNaturalPreset(id);
      rig.root.name = `explorer_${id}`;
      // Legs ride on the body so crouch/sit/swim/lie poses keep the hips attached
      for (const leg of [rig.leftLegPivot, rig.rightLegPivot]) {
        rig.body.add(leg);
        leg.position.y = 0;
      }
      this.rigRoot.add(rig.root);
      this.naturalRigs.set(id, rig);
    }
    if (!rig) return;
    for (const [key, r] of this.naturalRigs) r.root.visible = key === id;
    this.natural = rig;
    this.attachHandSlotToHand();
    this.applyNaturalFirstPerson();
  }

  public applyCustomRig(config: CustomChibiConfig): void {
    const prev = this.naturalRigs.get('custom');
    if (prev) {
      this.rigRoot.remove(prev.root);
      disposeNaturalCharacter(prev);
      this.naturalRigs.delete('custom');
    }
    const rig = createNaturalCharacter(config.colors, config.isSkirt, config.outfit);
    rig.root.name = 'explorer_custom';
    rig.root.scale.setScalar(1.12 * config.proportions.overallScale);
    rig.head.scale.setScalar(config.proportions.headScale);
    for (const leg of [rig.leftLegPivot, rig.rightLegPivot]) {
      rig.body.add(leg);
      leg.position.y = 0;
    }
    this.rigRoot.add(rig.root);
    this.naturalRigs.set('custom', rig);
    this.gender = config.isSkirt ? 'female' : 'male';
    this.outfit = config.preset === 'boyB' || config.preset === 'girlB' ? 1 : 0;
    this.customActive = true;
    this.activateNaturalRig();
  }

  private attachHandSlotToHand(): void {
    this.fpViewModel = false;
    this.rightHandSlot.position.set(0, -0.19, 0.035);
    this.rightHandSlot.quaternion.identity();
    this.rightHandSlot.scale.setScalar(0.82);
    if (this.natural) this.natural.rightForearmPivot.add(this.rightHandSlot);
    else this.rightForearm.add(this.rightHandSlot);
  }

  /**
   * In first-person the hands hang far below the camera frustum, so the held item is re-parented
   * and posed like a classic FPS view-model at the lower-right of the screen.
   * Call every frame after the camera has been positioned.
   */
  public updateFirstPersonViewModel(camera: THREE.Camera, dt: number): void {
    const itemMesh = this.itemMeshes[this.item];
    const want = this.active && this.cameraView === 'first' && !!itemMesh;
    if (!want) {
      if (this.fpViewModel) this.attachHandSlotToHand();
      return;
    }
    if (!this.fpViewModel) {
      this.group.add(this.rightHandSlot);
      this.fpViewModel = true;
    }
    const moving = this.speed > 0.4 && this.grounded;
    this.fpSwayTime += dt * (moving ? 9.5 : 1.6);
    const swayAmp = moving ? 0.018 : 0.006;
    const swayX = Math.sin(this.fpSwayTime * 0.5) * swayAmp;
    const swayY = Math.abs(Math.cos(this.fpSwayTime * 0.5)) * swayAmp - swayAmp * 0.5;

    // Per-item framing in camera space (camera looks down -Z; items face +Z in the slot)
    let px = 0.24;
    let py = -0.24;
    let pz = -0.52;
    let tiltX = 0.08;
    let yawOff = 0.12;
    let scale = 0.62;
    switch (this.item) {
      case 'lantern':
        py = -0.14;
        pz = -0.56;
        tiltX = 0;
        break;
      case 'shovel':
        px = 0.3;
        py = -0.2;
        pz = -0.78;
        tiltX = 0.38;
        yawOff = 0.32;
        break;
      case 'ball':
        px = 0.3;
        py = -0.25;
        pz = -0.66;
        scale = 0.5;
        break;
      case 'shell':
        py = -0.2;
        pz = -0.46;
        break;
      case 'surfboard':
        px = 0.48;
        py = -0.5;
        pz = -0.95;
        yawOff = 0.3;
        scale = 0.55;
        break;
      default:
        break;
    }
    this._vmEuler.set(tiltX, Math.PI + yawOff, 0);
    this._vmQuat.setFromEuler(this._vmEuler);
    this._vmPos.set(px + swayX, py + swayY, pz);
    this._vmScale.setScalar(scale);
    this._vmOffset.compose(this._vmPos, this._vmQuat, this._vmScale);

    camera.updateMatrixWorld();
    this.group.updateMatrixWorld();
    this._vmInv.copy(this.group.matrixWorld).invert();
    this._vmOffset.premultiply(camera.matrixWorld).premultiply(this._vmInv);
    this._vmOffset.decompose(this.rightHandSlot.position, this.rightHandSlot.quaternion, this.rightHandSlot.scale);
  }

  private applyNaturalFirstPerson(): void {
    if (!this.natural) return;
    const hide = this.cameraView === 'first';
    for (const obj of this.natural.firstPersonHidden) obj.visible = !hide;
  }

  public getPresetId(): NaturalPresetId {
    return this.presetId();
  }

  public setPreset(id: NaturalPresetId): void {
    const nextGender: ExplorerGender = id === 'girlA' || id === 'girlB' ? 'female' : 'male';
    const nextOutfit: 0 | 1 = id === 'boyB' || id === 'girlB' ? 1 : 0;
    this.customActive = false;
    this.outfit = nextOutfit;
    this.setGender(nextGender);
  }

  public setOutfit(outfit: 0 | 1): void {
    this.customActive = false;
    this.outfit = outfit;
    this.activateNaturalRig();
  }

  public setActive(active: boolean, spawnX?: number, spawnY?: number, spawnZ?: number): void {
    this.active = active;
    this.group.visible = active;
    if (!active && this.fpViewModel) this.attachHandSlotToHand();
    if (active && spawnX !== undefined && spawnY !== undefined && spawnZ !== undefined) {
      this.x = spawnX;
      this.y = spawnY;
      this.z = spawnZ;
      this.vy = 0;
      this.grounded = true;
      this.group.position.set(this.x, this.y, this.z);
    }
    this.updateItemLightVisibility(0.5);
  }

  public setGender(gender: ExplorerGender): void {
    this.gender = gender;
    const isFemale = gender === 'female';
    const isFirst = this.cameraView === 'first';
    this.maleHair.visible = !isFemale;
    this.maleTop.visible = !isFemale && !isFirst;
    this.torsoCoreMale.visible = !isFemale && !isFirst;
    this.collarBand.visible = !isFemale && !isFirst;
    this.malePouch.visible = !isFemale;
    this.femaleHair.visible = isFemale;
    this.femaleTop.visible = isFemale && !isFirst;
    this.femaleSkirtGroup.visible = isFemale;
    this.femaleLashes.visible = isFemale;

    // Keep sleeves & shorts strictly harmonized with each gender's outfit
    const topMat = isFemale ? this.tunicCoralMat : this.shirtWhiteMat;
    const shortMat = isFemale ? this.shortsSandMat : this.shortsNavyMat;
    this.lShoulderMesh.material = topMat;
    this.rShoulderMesh.material = topMat;
    this.lCuffMesh.material = topMat;
    this.rCuffMesh.material = topMat;
    this.pelvisMesh.material = shortMat;
    this.lShortCuffMesh.material = shortMat;
    this.rShortCuffMesh.material = shortMat;
    if (this.natural) this.activateNaturalRig();
  }

  public setCameraView(view: ExplorerCameraView): void {
    this.cameraView = view;
    this.cameraFollow = view !== 'orbit';
    if (view !== 'first' && this.fpViewModel) this.attachHandSlotToHand();
    this.setFirstPersonVisible(view === 'first');
    this.flashlightBeam.visible = this.active && this.item === 'flashlight' && view !== 'first';
  }

  public setFirstPersonVisible(isFirst: boolean): void {
    for (const obj of this.headMeshesForFp) {
      obj.visible = !isFirst;
    }
    if (!isFirst) {
      // Restore gender-specific torso/sleeve visibility cleanly without overlap
      this.setGender(this.gender);
    }
    this.applyNaturalFirstPerson();
  }

  public getEyeWorldPosition(out: THREE.Vector3): THREE.Vector3 {
    if (this.natural) {
      // Follow the real animated head so every pose (sit, lie, swim, spin...) gets a matching POV
      this.natural.head.getWorldPosition(out);
      const fwd = this.action === 'lie' || this.action === 'relax' ? 0.05 : 0.16;
      out.x += Math.sin(this.yaw) * fwd;
      out.z += Math.cos(this.yaw) * fwd;
      out.y += 0.04;
      return out;
    }
    const eyeHeight =
      this.action === 'lie' || this.action === 'relax'
        ? 0.42
        : this.action === 'sit'
          ? 0.92
          : this.action === 'crouch' || this.action === 'play_sand'
            ? 1.05
            : this.action === 'dive'
              ? 0.72
              : this.action === 'swim'
                ? 0.85
                : this.isSurfing
                  ? 1.48
                  : 1.42;
    out.set(this.x + Math.sin(this.yaw) * 0.14, this.y + eyeHeight, this.z + Math.cos(this.yaw) * 0.14);
    return out;
  }

  public setItem(item: ExplorerItem): void {
    this.item = item;
    for (const k of Object.keys(this.itemMeshes) as ExplorerItem[]) {
      const m = this.itemMeshes[k];
      if (m) m.visible = k === item;
    }
    this.updateItemLightVisibility(0.5);
  }

  public triggerAction(action: ExplorerAction): void {
    // Ground-only poses make no sense while floating in deep water
    if (
      this.inWater &&
      (action === 'crouch' || action === 'sit' || action === 'lie' || action === 'relax' || action === 'play_sand' || action === 'pickup')
    ) {
      return;
    }
    if (action === 'crouch' || action === 'sit' || action === 'lie' || action === 'relax') {
      this.persistentPose = this.persistentPose === action ? 'none' : action;
      this.isSurfing = false;
      this.emoteAction = null;
      this.emoteTimer = 0;
      this.action = this.persistentPose === 'none' ? 'idle' : this.persistentPose;
      return;
    }
    if (action === 'surf') {
      if (!this.isSurfing && !this.inWater && this.waterDepth < 0.36) {
        // On dry/shallow sand: grab the board first, then paddle out to deeper water to start surfing
        this.setItem('surfboard');
        return;
      }
      this.persistentPose = 'none';
      this.isDiving = false;
      this.isSurfing = !this.isSurfing;
      this.emoteAction = null;
      this.emoteTimer = 0;
      if (this.isSurfing && this.item === 'surfboard') {
        // Hide held copy while standing on board
        const m = this.itemMeshes.surfboard;
        if (m) m.visible = false;
      } else if (!this.isSurfing && this.item === 'surfboard') {
        const m = this.itemMeshes.surfboard;
        if (m) m.visible = true;
      }
      this.action = this.isSurfing ? 'surf' : this.inWater ? 'swim' : 'idle';
      return;
    }
    if (action === 'jump') {
      this.persistentPose = 'none';
      if (this.grounded || this.inWater || this.isSurfing) {
        this.vy = this.isSurfing ? 4.8 : this.inWater ? 3.5 : 5.6;
        this.grounded = false;
        this.isDiving = false;
        this.emoteAction = 'jump';
        this.emoteTimer = 0.62;
      }
      return;
    }
    if (action === 'dive') {
      this.isSurfing = false;
      if (this.inWater) {
        this.isDiving = !this.isDiving;
        this.emoteAction = null;
        this.emoteTimer = 0;
        this.action = this.isDiving ? 'dive' : 'swim';
      } else {
        this.triggerAction('play_sand');
      }
      return;
    }
    if (action === 'play_ball') {
      this.persistentPose = 'none';
      this.isSurfing = false;
      this.emoteAction = 'play_ball';
      this.emoteTimer = 1.85;
      this.ballPlayAccum = 0.25;
      this.action = 'play_ball';
      return;
    }
    if (action === 'play_sand') {
      this.persistentPose = 'none';
      this.isSurfing = false;
      this.emoteAction = 'play_sand';
      this.emoteTimer = 2.6;
      this.sandPlayAccum = 0.15;
      this.action = 'play_sand';
      return;
    }
    if (
      action === 'pickup' ||
      action === 'wave' ||
      action === 'clap' ||
      action === 'dance' ||
      action === 'cheer' ||
      action === 'stretch' ||
      action === 'look_around' ||
      action === 'salute' ||
      action === 'spin'
    ) {
      this.persistentPose = 'none';
      // Emotes are performed at the surface, never mid-dive
      this.isDiving = false;
      this.emoteAction = action;
      this.emoteTimer =
        action === 'dance'
          ? 2.8
          : action === 'pickup'
            ? 0.72
            : action === 'spin'
              ? 1.15
              : action === 'stretch'
                ? 2.0
                : 1.7;
      this.action = action;
      return;
    }
    this.persistentPose = 'none';
    this.isSurfing = false;
    this.emoteAction = null;
    this.emoteTimer = 0;
  }

  public getFlashlightWorldInfo(outPos: THREE.Vector3, outDir: THREE.Vector3): boolean {
    if (!this.active || this.item !== 'flashlight' || this.flashlightSpot.intensity <= 0.1) {
      return false;
    }
    this.flashlightSpot.getWorldPosition(outPos);
    this.flashlightTarget.getWorldPosition(_lightTargetPos);
    outDir.copy(_lightTargetPos).sub(outPos).normalize();
    return true;
  }

  public getLanternWorldInfo(outPos: THREE.Vector3, outColor: THREE.Color): number {
    if (!this.active || this.item !== 'lantern' || this.lanternLight.intensity <= 0.1) {
      return 0;
    }
    this.lanternLight.getWorldPosition(outPos);
    outColor.copy(this.lanternLight.color);
    return this.lanternLight.intensity;
  }

  public updateItemLightVisibility(darkness: number): void {
    const showFlash = this.active && this.item === 'flashlight';
    const showLantern = this.active && this.item === 'lantern';
    const flGain = 0.35 + darkness * 0.65;
    this.flashlightSpot.intensity = showFlash ? 14 + darkness * 38 : 0;
    this.flashlightBeam.visible = showFlash && this.cameraView !== 'first';
    this.flashlightBeamMat.opacity = showFlash ? 0.03 + darkness * 0.19 : 0;
    this.lanternLight.intensity = showLantern ? 2.4 + darkness * 5.6 : 0;
    this.lanternCoreMat.emissiveIntensity = showLantern ? 1.2 + flGain * 1.5 : 0.4;
  }

  public update(
    dt: number,
    moveX: number,
    moveZ: number,
    isRunning: boolean,
    windStrength: number,
    windVecX: number,
    darkness: number,
    bounds: { halfW: number; minZ: number; maxZ: number },
    getGroundY: (x: number, z: number) => number,
    getWaterY: (x: number, z: number) => number,
    wavePushX: number,
    wavePushZ: number,
    callbacks: {
      onStepDust?: (x: number, y: number, z: number) => void;
      onWaterSplash?: (x: number, y: number, z: number, power: number) => void;
      onDiveBubble?: (x: number, y: number, z: number) => void;
      onSandPlay?: (x: number, y: number, z: number) => void;
      onBallKick?: (x: number, y: number, z: number, dirX: number, dirZ: number) => void;
      onSurfCarve?: (x: number, y: number, z: number, speed: number) => void;
    },
  ): void {
    if (!this.active) return;

    this.updateItemLightVisibility(darkness);

    const hasInput = Math.hypot(moveX, moveZ) > 0.06;
    if (hasInput && this.persistentPose !== 'none') {
      this.persistentPose = 'none';
    }
    if (
      hasInput &&
      (this.emoteAction === 'wave' ||
        this.emoteAction === 'clap' ||
        this.emoteAction === 'dance' ||
        this.emoteAction === 'stretch' ||
        this.emoteAction === 'look_around' ||
        this.emoteAction === 'salute' ||
        this.emoteAction === 'play_sand')
    ) {
      this.emoteAction = null;
      this.emoteTimer = 0;
    }

    const gY = getGroundY(this.x, this.z);
    const wY = getWaterY(this.x, this.z);
    const waterDepth = wY - gY;
    this.waterDepth = waterDepth;
    const prevInWater = this.inWater;
    this.inWater = waterDepth > 0.44;

    if (!this.inWater) {
      this.isDiving = false;
      if (this.isSurfing && waterDepth < 0.24) {
        // Automatically step off the surfboard when returning onto shallow/dry sand
        this.isSurfing = false;
        if (this.item === 'surfboard' && this.itemMeshes.surfboard) {
          this.itemMeshes.surfboard.visible = true;
        }
      }
    }

    // Horizontal movement speed (surfing is fast & carvy in water!)
    const targetSpeed = hasInput
      ? this.isSurfing && this.inWater
        ? isRunning
          ? 7.2
          : 5.4
        : this.isDiving
          ? 2.4
          : this.inWater
            ? isRunning
              ? 3.4
              : 2.2
            : isRunning
              ? 5.2
              : 2.9
      : this.isSurfing && this.inWater
        ? 1.15
        : 0;
    this.speed = THREE.MathUtils.damp(this.speed, targetSpeed, this.isSurfing ? 6 : 10, dt);

    if (hasInput) {
      if (this.cameraView !== 'first') {
        const targetYaw = Math.atan2(moveX, moveZ);
        let dYaw = targetYaw - this.yaw;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        this.yaw += dYaw * Math.min(1, dt * (this.isSurfing ? 6.5 : 11));
      }
      this.x += moveX * this.speed * dt;
      this.z += moveZ * this.speed * dt;
    }

    // Track angular turn velocity for realistic banking & secondary motion
    let dLast = this.yaw - this.lastYaw;
    while (dLast > Math.PI) dLast -= Math.PI * 2;
    while (dLast < -Math.PI) dLast += Math.PI * 2;
    this.yawVel = THREE.MathUtils.damp(this.yawVel, dLast / Math.max(dt, 0.008), 8, dt);
    this.lastYaw = this.yaw;

    // Subtle ocean wave drift / surf propulsion
    if (waterDepth > 0.14) {
      const drag = Math.min(1, waterDepth * (this.isSurfing ? 1.2 : 0.82));
      this.x += wavePushX * drag * dt;
      this.z += wavePushZ * drag * dt;
    }

    const pad = 0.65;
    this.x = THREE.MathUtils.clamp(this.x, -bounds.halfW + pad, bounds.halfW - pad);
    this.z = THREE.MathUtils.clamp(this.z, bounds.minZ + pad, bounds.maxZ - pad);

    const newGY = getGroundY(this.x, this.z);
    const newWY = getWaterY(this.x, this.z);
    const newDepth = newWY - newGY;

    if (!prevInWater && this.inWater) {
      callbacks.onWaterSplash?.(this.x, newWY, this.z, this.isSurfing ? 0.85 : 0.55);
    }

    // Vertical physics: gravity on land, buoyancy in water, planing on surfboard
    if (this.inWater) {
      const floatTarget = this.isSurfing
        ? newWY + 0.04
        : this.isDiving
          ? Math.max(newGY + 0.18, newWY - 1.05)
          : Math.max(newGY, newWY - 0.56);
      if (this.vy > 0.2) {
        this.vy -= 12.5 * dt;
        this.y += this.vy * dt;
      } else {
        this.y = THREE.MathUtils.damp(this.y, floatTarget, this.isSurfing ? 12 : this.isDiving ? 5 : 7, dt);
        this.vy = 0;
      }
      this.grounded = this.y <= newGY + 0.04;
      if (this.isSurfing) {
        this.surfSprayAccum += dt;
        if (this.surfSprayAccum > 0.12 && this.speed > 1.2) {
          this.surfSprayAccum = 0;
          callbacks.onSurfCarve?.(this.x, newWY, this.z, this.speed);
        }
      } else if (hasInput || Math.abs(wavePushZ) > 0.2) {
        this.swimSplashAccum += dt;
        if (this.swimSplashAccum > 0.25) {
          this.swimSplashAccum = 0;
          callbacks.onWaterSplash?.(this.x, newWY, this.z, this.isDiving ? 0.18 : 0.34);
        }
      }
      if (this.isDiving) {
        this.diveBubbleAccum += dt;
        if (this.diveBubbleAccum > 0.2) {
          this.diveBubbleAccum = 0;
          callbacks.onDiveBubble?.(this.x, this.y + 0.88, this.z);
        }
      }
    } else {
      this.vy -= 15.5 * dt;
      this.y += this.vy * dt;
      if (this.y <= newGY) {
        if (!this.grounded && this.vy < -2.2) {
          this.landRecoil = Math.min(1, Math.abs(this.vy) * 0.14);
          callbacks.onStepDust?.(this.x, newGY + 0.04, this.z);
        }
        this.y = newGY;
        this.vy = 0;
        this.grounded = true;
      }
      if (this.grounded && hasInput && newDepth < 0.08) {
        this.stepDustAccum += dt * (isRunning ? 1.85 : 1.0);
        if (this.stepDustAccum > 0.3) {
          this.stepDustAccum = 0;
          callbacks.onStepDust?.(this.x, newGY + 0.03, this.z);
        }
      } else if (this.grounded && hasInput && newDepth >= 0.08) {
        this.stepDustAccum += dt;
        if (this.stepDustAccum > 0.26) {
          this.stepDustAccum = 0;
          callbacks.onWaterSplash?.(this.x, newWY, this.z, 0.24);
        }
      }
    }

    this.landRecoil = THREE.MathUtils.damp(this.landRecoil, 0, 10, dt);

    // Update emote timer + action callbacks
    if (this.emoteTimer > 0) {
      this.emoteTimer -= dt;
      if (this.emoteAction === 'play_sand') {
        this.sandPlayAccum += dt;
        if (this.sandPlayAccum > 0.38) {
          this.sandPlayAccum = 0;
          const fx = this.x + Math.sin(this.yaw) * 0.58;
          const fz = this.z + Math.cos(this.yaw) * 0.58;
          callbacks.onSandPlay?.(fx, getGroundY(fx, fz), fz);
        }
      } else if (this.emoteAction === 'play_ball') {
        this.ballPlayAccum += dt;
        if (this.ballPlayAccum > 0.55) {
          this.ballPlayAccum = -99; // Fire once per kick action
          callbacks.onBallKick?.(
            this.x + Math.sin(this.yaw) * 0.55,
            this.y + 0.32,
            this.z + Math.cos(this.yaw) * 0.55,
            Math.sin(this.yaw),
            Math.cos(this.yaw),
          );
        }
      }
      if (this.emoteTimer <= 0) {
        this.emoteAction = null;
        this.emoteTimer = 0;
      }
    }

    // Resolve logical action
    if (this.emoteAction) {
      this.action = this.emoteAction;
    } else if (this.isSurfing && (this.inWater || !this.grounded)) {
      this.action = 'surf';
    } else if (this.isDiving) {
      this.action = 'dive';
    } else if (this.inWater && newDepth > 0.5) {
      this.action = 'swim';
    } else if (!this.grounded) {
      this.action = 'jump';
    } else if (this.persistentPose !== 'none') {
      this.action = this.persistentPose;
    } else if (hasInput) {
      this.action = isRunning ? 'run' : 'walk';
    } else {
      this.action = 'idle';
    }

    // Show riding surfboard underfoot while surfing (and hide carried duplicate)
    this.ridingSurfboard.visible = this.isSurfing && this.inWater;
    if (this.item === 'surfboard' && this.itemMeshes.surfboard) {
      this.itemMeshes.surfboard.visible =
        !this.ridingSurfboard.visible && this.action !== 'swim' && this.action !== 'dive';
    }
    if (this.ridingSurfboard.visible) {
      const slopeX = (getWaterY(this.x + 0.35, this.z) - getWaterY(this.x - 0.35, this.z)) * 1.1;
      const slopeZ = (getWaterY(this.x, this.z + 0.35) - getWaterY(this.x, this.z - 0.35)) * 1.1;
      this.ridingSurfboard.rotation.x = THREE.MathUtils.damp(this.ridingSurfboard.rotation.x, -slopeZ * 0.7 - 0.08, 9, dt);
      this.ridingSurfboard.rotation.z = THREE.MathUtils.damp(
        this.ridingSurfboard.rotation.z,
        THREE.MathUtils.clamp(slopeX * 0.7 - this.yawVel * 0.09, -0.45, 0.45),
        9,
        dt,
      );
    }

    // Animation phase
    const phaseRate =
      this.action === 'run'
        ? 12.2
        : this.action === 'walk'
          ? 7.6
          : this.action === 'swim'
            ? 5.6
            : this.action === 'dive'
              ? 4.6
              : this.action === 'surf'
                ? 4.2
                : this.action === 'dance'
                  ? 8.8
                  : this.action === 'play_sand'
                    ? 6.2
                    : 2.8;
    this.animPhase += dt * phaseRate;
    const t = this.animPhase;
    const s = Math.sin(t);
    const c = Math.cos(t);

    const p = this.pose;
    p.hipsY = 0.72 - this.landRecoil * 0.12;
    p.hipsRotX = 0;
    p.hipsRotY = 0;
    p.hipsRotZ = 0;
    p.torsoX = this.landRecoil * 0.16;
    p.torsoY = 0;
    p.torsoZ = 0;
    p.headX = 0;
    p.headY = 0;
    p.headZ = 0;
    p.lArmX = s * 0.035;
    p.lArmY = 0;
    p.lArmZ = 0.13 + s * 0.015;
    p.lForeX = -0.16;
    p.rArmX = -s * 0.035;
    p.rArmY = 0;
    p.rArmZ = -0.13 - s * 0.015;
    p.rForeX = -0.16;
    p.lLegX = 0;
    p.lLegZ = 0.02;
    p.lShinX = this.landRecoil * 0.25;
    p.lFootX = 0;
    p.rLegX = 0;
    p.rLegZ = -0.02;
    p.rShinX = this.landRecoil * 0.25;
    p.rFootX = 0;

    if (this.action === 'idle') {
      p.hipsY = 0.72 + s * 0.014;
      p.hipsRotZ = Math.sin(t * 0.5) * 0.025;
      p.torsoX = 0.02 + c * 0.018;
      p.torsoZ = -p.hipsRotZ * 0.8;
      p.headY = Math.sin(t * 0.37) * 0.09;
      p.headX = Math.cos(t * 0.42) * 0.03;
    } else if (this.action === 'walk') {
      p.hipsY = 0.71 + Math.abs(c) * 0.04;
      p.hipsRotY = s * 0.08;
      p.hipsRotZ = c * 0.035;
      p.torsoX = 0.09;
      p.torsoY = -s * 0.11;
      p.torsoZ = -c * 0.035;
      p.headY = s * 0.04;
      p.lLegX = s * 0.58;
      p.lShinX = Math.max(0, -c * 0.58 + 0.08);
      p.lFootX = -s * 0.18;
      p.rLegX = -s * 0.58;
      p.rShinX = Math.max(0, c * 0.58 + 0.08);
      p.rFootX = s * 0.18;
      p.lArmX = -s * 0.52;
      p.lForeX = -0.28 - Math.max(0, s * 0.22);
      p.rArmX = s * 0.52;
      p.rForeX = -0.28 - Math.max(0, -s * 0.22);
    } else if (this.action === 'run') {
      p.hipsY = 0.69 + Math.abs(c) * 0.095;
      p.hipsRotY = s * 0.14;
      p.torsoX = 0.26;
      p.torsoY = -s * 0.2;
      p.torsoZ = -c * 0.06;
      p.headX = -0.18;
      p.lLegX = s * 1.02;
      p.lShinX = Math.max(0.08, -c * 1.08 + 0.12);
      p.lFootX = -s * 0.24;
      p.rLegX = -s * 1.02;
      p.rShinX = Math.max(0.08, c * 1.08 + 0.12);
      p.rFootX = s * 0.24;
      p.lArmX = -s * 0.92;
      p.lForeX = -1.08;
      p.rArmX = s * 0.92;
      p.rForeX = -1.08;
    } else if (this.action === 'jump') {
      p.hipsY = 0.78;
      p.torsoX = -0.08;
      p.lArmX = -2.15;
      p.lArmZ = 0.3;
      p.rArmX = -2.15;
      p.rArmZ = -0.3;
      p.lLegX = -0.46;
      p.lShinX = 0.62;
      p.rLegX = 0.24;
      p.rShinX = 0.5;
    } else if (this.action === 'swim') {
      p.hipsY = 0.62 + s * 0.035;
      p.hipsRotX = 1.32;
      p.hipsRotZ = s * 0.18;
      p.torsoY = s * 0.22;
      p.headX = -0.96;
      p.headY = s * 0.16;
      p.lArmX = -2.15 + s * 1.05;
      p.lArmZ = 0.28 + Math.max(0, c) * 0.42;
      p.lForeX = -0.25 - Math.max(0, -s) * 0.55;
      p.rArmX = -2.15 - s * 1.05;
      p.rArmZ = -0.28 - Math.max(0, -c) * 0.42;
      p.rForeX = -0.25 - Math.max(0, s) * 0.55;
      p.lLegX = Math.sin(t * 2.1) * 0.38;
      p.lShinX = Math.max(0, -Math.cos(t * 2.1) * 0.28);
      p.rLegX = -Math.sin(t * 2.1) * 0.38;
      p.rShinX = Math.max(0, Math.cos(t * 2.1) * 0.28);
    } else if (this.action === 'dive') {
      // Smooth underwater breaststroke glide
      p.hipsY = 0.58 + s * 0.04;
      p.hipsRotX = 1.54;
      p.headX = -0.82;
      const sweep = Math.sin(t * 0.85);
      p.lArmX = -1.75 + sweep * 0.65;
      p.lArmZ = 0.22 + Math.max(0, -sweep) * 0.95;
      p.lForeX = -0.35;
      p.rArmX = -1.75 + sweep * 0.65;
      p.rArmZ = -0.22 - Math.max(0, -sweep) * 0.95;
      p.rForeX = -0.35;
      p.lLegX = 0.2 + s * 0.34;
      p.lShinX = 0.25 + Math.max(0, c * 0.45);
      p.rLegX = 0.2 - s * 0.34;
      p.rShinX = 0.25 + Math.max(0, -c * 0.45);
    } else if (this.action === 'surf') {
      // Athletic sideways surf stance with dynamic wave lean
      const carve = THREE.MathUtils.clamp(-this.yawVel * 0.28, -0.32, 0.32);
      p.hipsY = 0.62 + s * 0.025;
      p.hipsRotY = 1.15;
      p.hipsRotZ = carve;
      p.torsoX = 0.22;
      p.torsoY = -0.68;
      p.torsoZ = carve * 0.55;
      p.headY = -0.45;
      p.headX = -0.1;
      p.lLegX = -0.32;
      p.lLegZ = 0.28;
      p.lShinX = 0.58;
      p.rLegX = 0.28;
      p.rLegZ = -0.28;
      p.rShinX = 0.65;
      p.lArmX = -0.45;
      p.lArmZ = 1.05 + Math.sin(t) * 0.14;
      p.lForeX = -0.35;
      p.rArmX = -0.2;
      p.rArmZ = -1.1 - Math.sin(t) * 0.14;
      p.rForeX = -0.35;
    } else if (this.action === 'play_ball') {
      // Energetic soccer/beach-ball kick & celebration hop
      const kickProg = THREE.MathUtils.clamp((1.85 - this.emoteTimer) / 0.65, 0, 1);
      const kickSwing = kickProg < 1 ? Math.sin(kickProg * Math.PI) : 0;
      p.hipsY = 0.71 + kickSwing * 0.06;
      p.torsoX = 0.1 - kickSwing * 0.28;
      p.rLegX = kickSwing > 0 ? 0.55 - kickSwing * 1.9 : 0;
      p.rShinX = kickSwing > 0 ? 0.65 * (1 - kickSwing) : 0.1;
      p.lLegX = kickSwing * 0.25;
      p.lArmX = -0.55 - kickSwing * 0.7;
      p.lArmZ = 0.45;
      p.rArmX = 0.35;
      p.rArmZ = -0.55;
    } else if (this.action === 'play_sand') {
      // Kneeling joyfully, patting & scooping sand mounds
      p.hipsY = 0.36;
      p.torsoX = 0.62 + s * 0.08;
      p.headX = -0.18;
      p.lLegX = -1.25;
      p.lShinX = 1.95;
      p.rLegX = -1.05;
      p.rShinX = 1.65;
      p.lArmX = -1.1 + s * 0.28;
      p.lArmZ = 0.18;
      p.lForeX = -0.45 + c * 0.25;
      p.rArmX = -1.1 - s * 0.28;
      p.rArmZ = -0.18;
      p.rForeX = -0.45 - c * 0.25;
    } else if (this.action === 'crouch') {
      p.hipsY = 0.47;
      p.torsoX = 0.4;
      p.headX = -0.28;
      p.lLegX = -1.08;
      p.lShinX = 1.48;
      p.rLegX = -1.08;
      p.rShinX = 1.48;
      p.lArmX = -0.35;
      p.rArmX = -0.35;
    } else if (this.action === 'sit') {
      p.hipsY = 0.26;
      p.torsoX = -0.05;
      p.lLegX = -1.5;
      p.lShinX = 0.25;
      p.rLegX = -1.5;
      p.rShinX = 0.25;
      p.lArmX = -0.32;
      p.lArmZ = 0.28;
      p.rArmX = -0.32;
      p.rArmZ = -0.28;
    } else if (this.action === 'lie' || this.action === 'relax') {
      p.hipsY = 0.16;
      p.hipsRotX = -Math.PI * 0.47;
      p.headX = this.action === 'relax' ? 0.35 : 0.12;
      p.lArmX = this.action === 'relax' ? -2.2 : 0.15;
      p.lArmZ = this.action === 'relax' ? 0.55 : 0.42;
      p.lForeX = this.action === 'relax' ? -1.4 : -0.12;
      p.rArmX = this.action === 'relax' ? -2.2 : 0.15;
      p.rArmZ = this.action === 'relax' ? -0.55 : -0.42;
      p.rForeX = this.action === 'relax' ? -1.4 : -0.12;
      p.lLegX = this.action === 'relax' ? -0.35 : 0;
      p.lShinX = this.action === 'relax' ? 0.72 : 0;
    } else if (this.action === 'pickup') {
      p.hipsY = 0.48;
      p.torsoX = 0.88;
      p.headX = -0.32;
      p.lLegX = -0.72;
      p.lShinX = 0.92;
      p.rLegX = -0.5;
      p.rShinX = 0.7;
      p.rArmX = -1.4;
      p.rForeX = -0.12;
    } else if (this.action === 'wave') {
      p.torsoZ = -0.06;
      p.headZ = -0.05;
      p.rArmX = -2.48;
      p.rArmZ = -0.38 + Math.sin(t * 2.8) * 0.42;
      p.rForeX = -0.5;
    } else if (this.action === 'clap') {
      p.lArmX = -1.18;
      p.lArmZ = -0.62 + Math.abs(s) * 0.42;
      p.lArmY = 0.25;
      p.lForeX = -0.68;
      p.rArmX = -1.18;
      p.rArmZ = 0.62 - Math.abs(s) * 0.42;
      p.rArmY = -0.25;
      p.rForeX = -0.68;
    } else if (this.action === 'dance') {
      p.hipsY = 0.69 + Math.abs(s) * 0.09;
      p.hipsRotY = c * 0.32;
      p.torsoZ = Math.sin(t * 0.8) * 0.22;
      p.headY = c * 0.28;
      p.lArmX = -1.65 + s * 0.75;
      p.lArmZ = 0.58;
      p.rArmX = -1.65 - s * 0.75;
      p.rArmZ = -0.58;
      p.lLegX = s * 0.36;
      p.lShinX = Math.max(0, -s * 0.4);
      p.rLegX = -s * 0.36;
      p.rShinX = Math.max(0, s * 0.4);
    } else if (this.action === 'cheer') {
      p.hipsY = 0.72 + Math.abs(Math.sin(t * 2.0)) * 0.14;
      p.torsoX = -0.08;
      p.lArmX = -2.68;
      p.lArmZ = 0.28;
      p.rArmX = -2.68;
      p.rArmZ = -0.28;
    } else if (this.action === 'stretch') {
      const reach = Math.sin(t * 0.8) * 0.15;
      p.hipsY = 0.73;
      p.torsoX = -0.14 - Math.abs(reach) * 0.2;
      p.lArmX = -2.85;
      p.lArmZ = 0.18 + reach;
      p.rArmX = -2.85;
      p.rArmZ = -0.18 - reach;
    } else if (this.action === 'look_around') {
      p.headY = Math.sin(t * 1.1) * 0.75;
      p.torsoY = Math.sin(t * 1.1) * 0.24;
      p.rArmX = -2.05;
      p.rArmZ = -0.22;
      p.rForeX = -1.15;
    } else if (this.action === 'salute') {
      p.torsoX = -0.04;
      p.rArmX = -1.9;
      p.rArmZ = -0.52;
      p.rForeX = -1.62;
      p.lArmZ = 0.08;
    } else if (this.action === 'spin') {
      const prog = THREE.MathUtils.clamp((1.15 - this.emoteTimer) / 1.05, 0, 1);
      p.hipsRotY = THREE.MathUtils.smootherstep(prog, 0, 1) * Math.PI * 4;
      p.lArmZ = 1.1;
      p.rArmZ = -1.1;
      p.hipsY = 0.76;
    }

    // Hold hand item forward naturally when carrying items (unless surfing/swimming/emoting with both hands)
    if (
      this.item !== 'none' &&
      this.item !== 'surfboard' &&
      this.action !== 'wave' &&
      this.action !== 'clap' &&
      this.action !== 'cheer' &&
      this.action !== 'stretch' &&
      this.action !== 'salute' &&
      this.action !== 'swim' &&
      this.action !== 'dive' &&
      this.action !== 'surf' &&
      this.action !== 'play_sand' &&
      this.action !== 'lie' &&
      this.action !== 'relax'
    ) {
      p.rArmX = Math.min(p.rArmX, -0.78);
      p.rForeX = -0.26;
    } else if (this.item === 'surfboard' && !this.ridingSurfboard.visible && this.action !== 'swim' && this.action !== 'dive') {
      p.rArmZ = -0.32;
      p.rArmX = -0.28;
      p.rForeX = -0.95;
    }

    // Smooth exponential joint damping
    const k = 12;
    if (this.action !== 'spin' && Math.abs(this.hips.rotation.y) > Math.PI) {
      // Wrap leftover spin turns so the body never unwinds backwards
      this.hips.rotation.y = Math.atan2(Math.sin(this.hips.rotation.y), Math.cos(this.hips.rotation.y));
    }
    this.hips.position.y = THREE.MathUtils.damp(this.hips.position.y, p.hipsY, k, dt);
    this.hips.rotation.x = THREE.MathUtils.damp(this.hips.rotation.x, p.hipsRotX, k, dt);
    this.hips.rotation.y = THREE.MathUtils.damp(this.hips.rotation.y, p.hipsRotY, this.action === 'spin' ? 18 : k, dt);
    this.hips.rotation.z = THREE.MathUtils.damp(this.hips.rotation.z, p.hipsRotZ, k, dt);

    this.torso.rotation.x = THREE.MathUtils.damp(this.torso.rotation.x, p.torsoX, k, dt);
    this.torso.rotation.y = THREE.MathUtils.damp(this.torso.rotation.y, p.torsoY, k, dt);
    this.torso.rotation.z = THREE.MathUtils.damp(this.torso.rotation.z, p.torsoZ, k, dt);

    this.head.rotation.x = THREE.MathUtils.damp(this.head.rotation.x, p.headX, k, dt);
    this.head.rotation.y = THREE.MathUtils.damp(this.head.rotation.y, p.headY, k, dt);
    this.head.rotation.z = THREE.MathUtils.damp(this.head.rotation.z, p.headZ, k, dt);

    this.leftArm.rotation.x = THREE.MathUtils.damp(this.leftArm.rotation.x, p.lArmX, k, dt);
    this.leftArm.rotation.y = THREE.MathUtils.damp(this.leftArm.rotation.y, p.lArmY, k, dt);
    this.leftArm.rotation.z = THREE.MathUtils.damp(this.leftArm.rotation.z, p.lArmZ, k, dt);
    this.leftForearm.rotation.x = THREE.MathUtils.damp(this.leftForearm.rotation.x, p.lForeX, k, dt);

    this.rightArm.rotation.x = THREE.MathUtils.damp(this.rightArm.rotation.x, p.rArmX, k, dt);
    this.rightArm.rotation.y = THREE.MathUtils.damp(this.rightArm.rotation.y, p.rArmY, k, dt);
    this.rightArm.rotation.z = THREE.MathUtils.damp(this.rightArm.rotation.z, p.rArmZ, k, dt);
    this.rightForearm.rotation.x = THREE.MathUtils.damp(this.rightForearm.rotation.x, p.rForeX, k, dt);

    this.leftLeg.rotation.x = THREE.MathUtils.damp(this.leftLeg.rotation.x, p.lLegX, k, dt);
    this.leftLeg.rotation.z = THREE.MathUtils.damp(this.leftLeg.rotation.z, p.lLegZ, k, dt);
    this.leftShin.rotation.x = THREE.MathUtils.damp(this.leftShin.rotation.x, p.lShinX, k, dt);
    this.leftFoot.rotation.x = THREE.MathUtils.damp(this.leftFoot.rotation.x, p.lFootX, k, dt);

    this.rightLeg.rotation.x = THREE.MathUtils.damp(this.rightLeg.rotation.x, p.rLegX, k, dt);
    this.rightLeg.rotation.z = THREE.MathUtils.damp(this.rightLeg.rotation.z, p.rLegZ, k, dt);
    this.rightShin.rotation.x = THREE.MathUtils.damp(this.rightShin.rotation.x, p.rShinX, k, dt);
    this.rightFoot.rotation.x = THREE.MathUtils.damp(this.rightFoot.rotation.x, p.rFootX, k, dt);

    // ── Secondary Clothing, Hair & Ornament Physics ──
    const windSway = windVecX * (0.28 + windStrength * 0.58) + Math.sin(t * 2.1) * 0.08 * (0.3 + windStrength);
    if (this.gender === 'female') {
      const targetTailX = 0.16 + this.speed * 0.16 + windStrength * 0.2 + Math.sin(t * 1.8) * 0.06;
      this.ponytail.rotation.x = THREE.MathUtils.damp(this.ponytail.rotation.x, targetTailX, 9, dt);
      this.ponytail.rotation.z = THREE.MathUtils.damp(
        this.ponytail.rotation.z,
        windSway - this.yawVel * 0.14,
        8,
        dt,
      );
      this.ponytailLower.rotation.x = THREE.MathUtils.damp(
        this.ponytailLower.rotation.x,
        0.12 + this.speed * 0.09 + Math.sin(t * 2.4 - 0.8) * 0.12,
        7,
        dt,
      );
      this.ponytailLower.rotation.z = THREE.MathUtils.damp(
        this.ponytailLower.rotation.z,
        windSway * 0.75 + Math.cos(t * 1.9) * 0.1 * (0.3 + windStrength),
        7,
        dt,
      );
      this.femaleSkirtGroup.rotation.z = THREE.MathUtils.damp(
        this.femaleSkirtGroup.rotation.z,
        windSway * 0.22 - this.yawVel * 0.05 + Math.sin(t) * 0.04,
        10,
        dt,
      );
      this.femaleSashTail.rotation.z = THREE.MathUtils.damp(
        this.femaleSashTail.rotation.z,
        windSway * 0.55 + this.speed * 0.06,
        8,
        dt,
      );
      this.femaleSashTail.rotation.x = THREE.MathUtils.damp(
        this.femaleSashTail.rotation.x,
        0.12 + this.speed * 0.12 + windStrength * 0.18,
        8,
        dt,
      );
    } else {
      // Male leather pouch pendulum swing
      this.malePouch.rotation.z = THREE.MathUtils.damp(
        this.malePouch.rotation.z,
        Math.sin(t * 1.5) * 0.05 * (0.2 + this.speed * 0.4) - this.yawVel * 0.08 + windSway * 0.18,
        10,
        dt,
      );
      this.malePouch.rotation.x = THREE.MathUtils.damp(
        this.malePouch.rotation.x,
        -this.speed * 0.06 + Math.cos(t * 1.2) * 0.04,
        10,
        dt,
      );
    }

    // Natural eyelid blink cycle (alive facial animation)
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0 && this.blinkAge < 0) {
      this.blinkAge = 0;
    }
    let lidRotX = -1.08;
    if (this.blinkAge >= 0) {
      this.blinkAge += dt;
      const dur = 0.16;
      if (this.blinkAge >= dur) {
        this.blinkAge = -1;
        this.blinkTimer = 2.6 + Math.random() * 2.8;
      } else {
        const phase = Math.sin((this.blinkAge / dur) * Math.PI);
        lidRotX = THREE.MathUtils.lerp(-1.08, -0.02, phase);
      }
    }
    for (let i = 0; i < this.eyelids.length; i++) {
      this.eyelids[i].rotation.x = lidRotX;
    }

    // Apply world transform & contact shadow
    this.group.position.set(this.x, this.y, this.z);
    this.rigRoot.rotation.y = this.yaw;
    this.syncNaturalRig(dt, newGY, windSway, t);

    const shadowOffsetY = Math.max(0.03, newGY - this.y + 0.04);
    this.shadowDisc.position.y = shadowOffsetY;
    const airH = Math.max(0, this.y - newGY);
    const sScale = Math.max(0.45, 1.0 - airH * 0.18);
    this.shadowDisc.scale.setScalar(sScale);
    this.shadowDisc.visible = !this.inWater && this.cameraView !== 'first';
  }

  private syncNaturalRig(dt: number, groundY: number, windSway: number, t: number): void {
    const N = this.natural;
    if (!N) return;
    this.natTime += dt;
    const a = this.action;

    // Legacy hips height (0.72 rest) -> chibi body height (root is scaled 1.12)
    N.body.position.y = NATURAL_BODY_Y + ((this.hips.position.y - 0.72) * 0.8) / 1.12;
    N.body.rotation.copy(this.hips.rotation);
    N.chest.rotation.copy(this.torso.rotation);
    N.head.rotation.copy(this.head.rotation);

    // Legacy arm Z used the opposite abduction sign; mirror it and add the chunkier chibi shoulder spread
    N.leftArmPivot.rotation.set(this.leftArm.rotation.x, this.leftArm.rotation.y, -this.leftArm.rotation.z - 0.22);
    N.rightArmPivot.rotation.set(this.rightArm.rotation.x, this.rightArm.rotation.y, -this.rightArm.rotation.z + 0.22);
    N.leftForearmPivot.rotation.x = this.leftForearm.rotation.x;
    N.rightForearmPivot.rotation.x = this.rightForearm.rotation.x;

    N.leftLegPivot.rotation.set(this.leftLeg.rotation.x, 0, -this.leftLeg.rotation.z);
    N.rightLegPivot.rotation.set(this.rightLeg.rotation.x, 0, -this.rightLeg.rotation.z);
    N.leftShinPivot.rotation.x = this.leftShin.rotation.x;
    N.rightShinPivot.rotation.x = this.rightShin.rotation.x;
    N.leftFootPivot.rotation.x = this.leftFoot.rotation.x;
    N.rightFootPivot.rotation.x = this.rightFoot.rotation.x;

    // Keep the soles planted on the sand for every grounded pose (walk, crouch, sit, pickup...)
    const plantFeet =
      this.grounded && !this.inWater && a !== 'jump' && a !== 'lie' && a !== 'relax' && a !== 'surf';
    if (plantFeet) {
      N.root.position.y = this.natGroundOffset;
      const la = N.leftFootPivot.getWorldPosition(_natTmp).y;
      const ra = N.rightFootPivot.getWorldPosition(_natTmp).y;
      const err = Math.min(la, ra) - NATURAL_ANKLE_H - groundY;
      this.natGroundOffset = THREE.MathUtils.clamp(
        THREE.MathUtils.damp(this.natGroundOffset, this.natGroundOffset - err, 16, dt),
        -0.45,
        0.3,
      );
    } else {
      const lift = a === 'lie' || a === 'relax' ? NATURAL_LIE_LIFT : 0;
      this.natGroundOffset = THREE.MathUtils.damp(this.natGroundOffset, lift, 9, dt);
    }
    N.root.position.y = this.natGroundOffset;

    // Rich facial expressions mapped to the active emote / movement state
    const expr: NaturalExpression =
      a === 'cheer' || a === 'dance' || a === 'spin' || a === 'jump' || a === 'play_ball' || a === 'surf'
        ? 'excited'
        : a === 'wave' || a === 'clap' || a === 'stretch' || a === 'salute'
          ? 'happy'
          : a === 'play_sand' || a === 'pickup' || a === 'dive' || a === 'swim'
            ? 'focused'
            : a === 'sit' || a === 'lie' || a === 'relax'
              ? 'relaxed'
              : 'neutral';
    setNaturalExpression(N, expr, this.natTime, 0);

    if (N.hairTail) {
      const tx = 0.14 + this.speed * 0.07 + Math.sin(t * 1.8) * 0.05;
      N.hairTail.rotation.x = THREE.MathUtils.damp(N.hairTail.rotation.x, tx, 8, dt);
      N.hairTail.rotation.z = THREE.MathUtils.damp(N.hairTail.rotation.z, windSway * 0.6 - this.yawVel * 0.1, 8, dt);
    }
  }

  public getSnapshot(): ExplorerSnapshot {
    return {
      active: this.active,
      gender: this.gender,
      outfit: this.outfit,
      presetId: this.presetId(),
      action: this.action,
      item: this.item,
      cameraFollow: this.cameraFollow,
      cameraView: this.cameraView,
      inWater: this.inWater,
      isDiving: this.isDiving,
      isSurfing: this.isSurfing,
      x: this.x,
      y: this.y,
      z: this.z,
      pickups: this.pickups,
    };
  }

  public dispose(): void {
    this.naturalRigs.forEach((rig) => disposeNaturalCharacter(rig));
    this.naturalRigs.clear();
    this.natural = null;
    this.skeletons.forEach((s) => s.dispose());
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
    this.textures.forEach((t) => t.dispose());
    this.skeletons.length = 0;
    this.geometries.length = 0;
    this.materials.length = 0;
    this.textures.length = 0;
  }
}

export function getExplorerLightSample(
  explorer: ExplorerController,
): { pos: THREE.Vector3; dir: THREE.Vector3 } | null {
  if (!explorer.getFlashlightWorldInfo(_lightWorldPos, _lightWorldDir)) return null;
  return { pos: _lightWorldPos, dir: _lightWorldDir };
}
