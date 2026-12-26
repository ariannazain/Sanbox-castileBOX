import * as THREE from 'three';
import { applyDetailToMaterial } from './detail';

export interface CharacterColors {
  skin: number;
  hair: number;
  shirt: number;
  pantsOrSkirt: number;
  shoes: number;
  accent?: number;
  shorts?: number;
  belt?: number;
}

export interface CharacterOutfit {
  /** Warna motif hati timbul di dada baju (tanpa motif bila tidak diisi) */
  heartPrint?: number;
  /** Rok lipit pendek dengan pinggang kerut, menggantikan rok A-line polos */
  pleatedSkirt?: boolean;
  /** Sandal tali kulit (jari kaki terlihat) menggantikan sepatu slip-on */
  sandals?: boolean;
  /** Karakter cowok: rambut pendek acak-acakan, kaos dimasukkan ke celana pendek */
  boy?: boolean;
  /** Warna lengan & kerah raglan (kaos dua warna) */
  raglan?: number;
  /** Motif bintang di dada */
  starPrint?: number;
  /** Motif pesawat kertas + garis lintasan di dada kiri */
  planePrint?: number;
  /** Sneaker kanvas bertali dengan kaus kaki */
  sneakers?: { sole: number; lace: number; sock: number };
  /** Celana pendek dengan kelim gulung & saku belakang */
  rolledShorts?: boolean;
}

export interface NaturalCharacterRig {
  root: THREE.Group;
  body: THREE.Group;
  /** Pivot pinggang: badan atas (kaos, lengan, kepala) dapat membungkuk terpisah dari panggul */
  chest: THREE.Group;
  head: THREE.Group;
  leftFootPivot: THREE.Group;
  rightFootPivot: THREE.Group;
  eyes: THREE.Group[];
  mouthSmile: THREE.Object3D;
  mouthOpen: THREE.Object3D;
  /** Mesh yang disembunyikan pada kamera orang pertama agar tidak menutupi pandangan */
  firstPersonHidden: THREE.Object3D[];
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftForearmPivot: THREE.Group;
  rightForearmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  leftShinPivot: THREE.Group;
  rightShinPivot: THREE.Group;
  hairTail?: THREE.Group;
  colorMaterials?: {
    skin: THREE.MeshPhysicalMaterial;
    hair: THREE.MeshPhysicalMaterial;
    brow: THREE.MeshStandardMaterial;
    shirt: THREE.MeshPhysicalMaterial;
    shirtTrim: THREE.MeshPhysicalMaterial;
    skirt: THREE.MeshPhysicalMaterial;
    shorts: THREE.MeshPhysicalMaterial;
    belt: THREE.MeshStandardMaterial;
    shoe: THREE.MeshPhysicalMaterial;
    sole: THREE.MeshStandardMaterial;
    shoeInner: THREE.MeshStandardMaterial;
    accent: THREE.MeshPhysicalMaterial;
  };
}

export interface CustomChibiConfig {
  format: '3d-to-chibi';
  version: 1;
  name: string;
  preset: NaturalPresetId;
  isSkirt: boolean;
  colors: CharacterColors;
  outfit: CharacterOutfit;
  proportions: {
    headScale: number;
    overallScale: number;
  };
}

// Proporsi chibi ala figur vinyl: kepala besar (~1/3 tinggi), badan & kaki pendek-gemuk
const BODY_Y = 0.54;
const CHEST_PIVOT = 0.1;
const HEAD_R = 0.25;
const HEAD_C = new THREE.Vector3(0, 0.23, 0);
const HEAD_S = new THREE.Vector3(1.08, 1.0, 0.98);

function shade(color: number, factor: number): THREE.Color {
  return new THREE.Color(color).multiplyScalar(factor);
}

function enableShadows(obj: THREE.Object3D): void {
  obj.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
}

// Arah pada bola kepala: az = 0 menghadap depan (+Z), el = elevasi (radian)
function headDir(az: number, el: number): THREE.Vector3 {
  return new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
}

function headPoint(az: number, el: number, radiusMul = 1): THREE.Vector3 {
  const d = headDir(az, el);
  return new THREE.Vector3(
    HEAD_C.x + d.x * HEAD_R * HEAD_S.x * radiusMul,
    HEAD_C.y + d.y * HEAD_R * HEAD_S.y * radiusMul,
    HEAD_C.z + d.z * HEAD_R * HEAD_S.z * radiusMul,
  );
}

// Tempelkan objek di permukaan wajah dengan sumbu +Z menghadap normal permukaan (tanpa roll)
function placeOnHead(obj: THREE.Object3D, az: number, el: number, lift = 0): void {
  const d = headDir(az, el);
  const n = new THREE.Vector3(d.x / HEAD_S.x, d.y / HEAD_S.y, d.z / HEAD_S.z).normalize();
  obj.position.copy(headPoint(az, el)).addScaledVector(n, lift);
  const m = new THREE.Matrix4().lookAt(n, new THREE.Vector3(), new THREE.Vector3(0, 1, 0));
  obj.quaternion.setFromRotationMatrix(m);
}

// Gumpalan rambut pipih (penampang elips) yang mengikuti kurva dan meruncing di ujung
function createHairLockGeometry(
  points: THREE.Vector3[],
  center: THREE.Vector3,
  widthAt: (t: number) => number,
  thicknessAt: (t: number) => number,
  segments = 18,
  radial = 10,
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const positions: number[] = [];
  const indices: number[] = [];
  const uvs: number[] = [];
  const up = new THREE.Vector3();
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = curve.getPointAt(t);
    const tan = curve.getTangentAt(t).normalize();
    up.copy(p).sub(center).normalize();
    const n = up.clone().addScaledVector(tan, -up.dot(tan)).normalize();
    const b = new THREE.Vector3().crossVectors(tan, n).normalize();
    const w = Math.max(widthAt(t), 0.002);
    const th = Math.max(thicknessAt(t), 0.002);
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const v = p.clone().addScaledVector(b, Math.cos(a) * w).addScaledVector(n, Math.sin(a) * th);
      positions.push(v.x, v.y, v.z);
      uvs.push(j / radial, t);
    }
  }
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j;
      const c = a + radial + 1;
      indices.push(a, c, a + 1, a + 1, c, c + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// Jari-jari kaos pada ketinggian y (mengikuti profil lathe torso; smooth = profil spline kaos raglan)
const TORSO_PROFILE_PTS: [number, number][] = [
  [0.0, 0.0],
  [0.168, 0.0],
  [0.176, 0.08],
  [0.186, 0.16],
  [0.188, 0.24],
  [0.178, 0.3],
  [0.14, 0.35],
  [0.075, 0.375],
  [0.0, 0.38],
];
let smoothTorsoProfile: [number, number][] | null = null;
function chestRadiusAt(y: number, smooth = false): number {
  let prof: [number, number][];
  if (smooth) {
    smoothTorsoProfile ??= new THREE.SplineCurve(TORSO_PROFILE_PTS.map(([r, py]) => new THREE.Vector2(r, py)))
      .getPoints(400)
      .map((v) => [v.x, v.y] as [number, number]);
    prof = smoothTorsoProfile.slice(1, -1);
  } else {
    prof = TORSO_PROFILE_PTS.slice(1, -1);
  }
  if (y <= prof[0][1]) return prof[0][0];
  for (let i = 1; i < prof.length; i++) {
    if (y <= prof[i][1]) {
      const t = (y - prof[i - 1][1]) / Math.max(1e-6, prof[i][1] - prof[i - 1][1]);
      return THREE.MathUtils.lerp(prof[i - 1][0], prof[i][0], t);
    }
  }
  return prof[prof.length - 1][0];
}

// Pecah segitiga besar (midpoint subdivision) agar sablon bisa dilengkungkan mulus
function subdivideFlat(src: THREE.BufferGeometry, levels: number, maxEdge = 0.012): THREE.BufferGeometry {
  const geo = src.index ? src.toNonIndexed() : src;
  let pos = Array.from((geo.attributes.position as THREE.BufferAttribute).array as Float32Array);
  const uvAttr = geo.attributes.uv as THREE.BufferAttribute | undefined;
  let uv = uvAttr ? Array.from(uvAttr.array as Float32Array) : null;
  for (let l = 0; l < levels; l++) {
    const np: number[] = [];
    const nu: number[] = [];
    for (let t = 0; t < pos.length / 9; t++) {
      const p = (i: number) => [pos[t * 9 + i * 3], pos[t * 9 + i * 3 + 1], pos[t * 9 + i * 3 + 2]];
      const mid = (a: number[], b: number[]) => a.map((v, k) => (v + b[k]) / 2);
      const [a, b, c] = [p(0), p(1), p(2)];
      const d2 = (u: number[], v: number[]) => (u[0] - v[0]) ** 2 + (u[1] - v[1]) ** 2 + (u[2] - v[2]) ** 2;
      if (Math.max(d2(a, b), d2(b, c), d2(c, a)) < maxEdge * maxEdge) {
        np.push(...a, ...b, ...c);
        if (uv) for (let i = 0; i < 6; i++) nu.push(uv[t * 6 + i]);
        continue;
      }
      const [ab, bc, ca] = [mid(a, b), mid(b, c), mid(c, a)];
      for (const tri of [[a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]]) for (const v of tri) np.push(...v);
      if (uv) {
        const q = (i: number) => [uv![t * 6 + i * 2], uv![t * 6 + i * 2 + 1]];
        const [ua, ub, uc] = [q(0), q(1), q(2)];
        const [uab, ubc, uca] = [mid(ua, ub), mid(ub, uc), mid(uc, ua)];
        for (const tri of [[ua, uab, uca], [uab, ub, ubc], [uca, ubc, uc], [uab, ubc, uca]]) for (const v of tri) nu.push(...v);
      }
    }
    pos = np;
    if (uv) uv = nu;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  if (uv) out.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return out;
}

// Lengkungkan sablon datar agar menempel di permukaan dada (torso dipipihkan z ×0.86)
function bendOntoChest(geo: THREE.BufferGeometry, baseY: number, lift = -0.0006, smooth = false): void {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const R = chestRadiusAt(baseY + pos.getY(i), smooth);
    pos.setZ(i, Math.sqrt(Math.max(0, R * R - x * x)) * 0.86 + pos.getZ(i) + lift);
  }
  geo.computeVertexNormals();
}

let blushTexture: THREE.CanvasTexture | null = null;
function getBlushTexture(): THREE.CanvasTexture {
  if (blushTexture) return blushTexture;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  grad.addColorStop(0, 'rgba(240,128,128,0.75)');
  grad.addColorStop(0.55, 'rgba(240,128,128,0.35)');
  grad.addColorStop(1, 'rgba(240,128,128,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  blushTexture = new THREE.CanvasTexture(c);
  blushTexture.colorSpace = THREE.SRGBColorSpace;
  return blushTexture;
}

// Anggota gerak: kapsul dengan titik putar di pusat sendi atas
function createLimbSegment(
  radiusTop: number,
  radiusBottom: number,
  length: number,
  material: THREE.Material,
): THREE.Group {
  const pivot = new THREE.Group();
  const geo = new THREE.CapsuleGeometry(1, length, 8, 18);
  // Meruncing halus dari atas ke bawah (otot paha/betis)
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = THREE.MathUtils.clamp(0.5 - y / (length + 2), 0, 1);
    const r = THREE.MathUtils.lerp(radiusTop, radiusBottom, t);
    pos.setX(i, pos.getX(i) * r);
    pos.setZ(i, pos.getZ(i) * r);
    if (Math.abs(y) > length / 2) {
      const sign = Math.sign(y);
      pos.setY(i, sign * length / 2 + (y - sign * length / 2) * r);
    }
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.y = -length / 2;
  pivot.add(mesh);
  return pivot;
}

export function createNaturalCharacter(
  colors: CharacterColors,
  isSkirt = false,
  outfit: CharacterOutfit = {},
): NaturalCharacterRig {
  const pleated = isSkirt && !!outfit.pleatedSkirt;
  const root = new THREE.Group();
  root.name = 'natural_character';

  // ---------- Material PBR bergaya figur vinyl ----------
  const skinMat = new THREE.MeshPhysicalMaterial({
    color: colors.skin,
    roughness: 0.52,
    clearcoat: 0.18,
    clearcoatRoughness: 0.6,
    sheen: 0.4,
    sheenColor: new THREE.Color(0xffc8b0),
  });
  applyDetailToMaterial(skinMat, 'skin', 0.3);

  const hairMat = new THREE.MeshPhysicalMaterial({
    color: colors.hair,
    roughness: 0.46,
    clearcoat: 0.25,
    clearcoatRoughness: 0.45,
  });
  applyDetailToMaterial(hairMat, 'paint', 0.35);

  const shirtMat = new THREE.MeshPhysicalMaterial({
    color: colors.shirt,
    roughness: 0.86,
    sheen: 0.6,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color(colors.shirt).lerp(new THREE.Color(0xffffff), 0.45),
  });
  applyDetailToMaterial(shirtMat, 'fabric', 0.28);
  const shirtTrimMat = shirtMat.clone();
  shirtTrimMat.color = shade(colors.shirt, 0.86);

  const skirtMat = new THREE.MeshPhysicalMaterial({
    color: colors.pantsOrSkirt,
    roughness: 0.9,
    sheen: 0.7,
    sheenRoughness: 0.5,
    sheenColor: new THREE.Color(colors.pantsOrSkirt).lerp(new THREE.Color(0xffffff), 0.4),
  });
  applyDetailToMaterial(skirtMat, 'fabric', 0.38);

  const shortsMat = new THREE.MeshPhysicalMaterial({
    color: colors.shorts ?? 0x1f2a44,
    roughness: 0.85,
    sheen: 0.4,
    sheenColor: new THREE.Color(0x4a5a80),
  });
  applyDetailToMaterial(shortsMat, 'fabric', 0.9);

  const beltMat = new THREE.MeshStandardMaterial({ color: colors.belt ?? 0x6b3f22, roughness: 0.55 });
  applyDetailToMaterial(beltMat, 'skin', 1.4);
  const buckleMat = new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 0.9, roughness: 0.32 });
  applyDetailToMaterial(buckleMat, 'metal', 0.6);

  const shoeMat = new THREE.MeshPhysicalMaterial({
    color: colors.shoes,
    roughness: 0.3,
    clearcoat: 0.7,
    clearcoatRoughness: 0.2,
  });
  applyDetailToMaterial(shoeMat, 'plastic', 0.4);
  const soleMat = new THREE.MeshStandardMaterial({ color: shade(colors.shoes, 0.86), roughness: 0.7 });
  applyDetailToMaterial(soleMat, 'matte', 1);
  const shoeInnerMat = new THREE.MeshStandardMaterial({ color: shade(colors.shoes, 0.7), roughness: 0.8 });

  const eyeMat = new THREE.MeshPhysicalMaterial({
    color: 0x16100e,
    roughness: 0.1,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
  });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const browMat = new THREE.MeshStandardMaterial({ color: shade(colors.hair, 0.95), roughness: 0.6 });
  const mouthMat = new THREE.MeshStandardMaterial({ color: 0x8e3d34, roughness: 0.5 });
  const scrunchieMat = new THREE.MeshPhysicalMaterial({
    color: colors.accent ?? 0xe9605a,
    roughness: 0.8,
    sheen: 0.8,
    sheenColor: new THREE.Color(0xffb0a8),
  });
  applyDetailToMaterial(scrunchieMat, 'fabric', 1.2);
  for (const m of [eyeMat, browMat, mouthMat, shoeInnerMat]) m.userData.noDetail = true;

  // ---------- Badan ----------
  const boy = !!outfit.boy;
  const body = new THREE.Group();
  body.position.y = BODY_Y;
  root.add(body);

  // Pivot pinggang: badan atas bisa membungkuk/memutar terpisah dari panggul
  const chest = new THREE.Group();
  chest.position.y = CHEST_PIVOT;
  body.add(chest);
  const upper = new THREE.Group();
  upper.position.y = -CHEST_PIVOT;
  chest.add(upper);
  const firstPersonHidden: THREE.Object3D[] = [];

  // Sub-grup torso yang sedikit dipipihkan depan-belakang agar tidak berbentuk tabung
  const torso = new THREE.Group();
  torso.scale.set(1, 1, 0.86);
  upper.add(torso);
  firstPersonHidden.push(torso);

  const torsoProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.168, 0.0),
    new THREE.Vector2(0.176, 0.08),
    new THREE.Vector2(0.186, 0.16),
    new THREE.Vector2(0.188, 0.24),
    new THREE.Vector2(0.178, 0.3),
    new THREE.Vector2(0.14, 0.35),
    new THREE.Vector2(0.075, 0.375),
    new THREE.Vector2(0.0, 0.38),
  ];
  const raglan = outfit.raglan;
  const raglanMat = raglan !== undefined ? shirtMat.clone() : shirtMat;
  if (raglan !== undefined) {
    raglanMat.color = new THREE.Color(raglan);
    raglanMat.sheenColor = new THREE.Color(raglan).lerp(new THREE.Color(0xffffff), 0.35);
  }
  let torsoMesh: THREE.Mesh;
  if (raglan !== undefined) {
    // Kaos raglan: profil dipadatkan agar garis jahitan diagonal bahu tajam
    const dense = new THREE.SplineCurve(torsoProfile).getPoints(64);
    dense[0].set(0, 0);
    dense[dense.length - 1].set(0, 0.38);
    const torsoGeo = new THREE.LatheGeometry(dense, 120);
    const tp = torsoGeo.attributes.position as THREE.BufferAttribute;
    const vcol = new Float32Array(tp.count * 3);
    const cBody = new THREE.Color(colors.shirt);
    const cSleeve = new THREE.Color(raglan);
    const tmp = new THREE.Color();
    for (let i = 0; i < tp.count; i++) {
      const ax = Math.abs(tp.getX(i));
      const seamY = 0.378 - (ax - 0.07) * 1.09;
      const k = THREE.MathUtils.smoothstep(tp.getY(i) - seamY, -0.004, 0.004);
      tmp.copy(cBody).lerp(cSleeve, k);
      vcol[i * 3] = tmp.r;
      vcol[i * 3 + 1] = tmp.g;
      vcol[i * 3 + 2] = tmp.b;
    }
    torsoGeo.setAttribute('color', new THREE.BufferAttribute(vcol, 3));
    torsoGeo.computeVertexNormals();
    const torsoMat = shirtMat.clone();
    torsoMat.vertexColors = true;
    torsoMat.color = new THREE.Color(0xffffff);
    torsoMesh = new THREE.Mesh(torsoGeo, torsoMat);
  } else {
    torsoMesh = new THREE.Mesh(new THREE.LatheGeometry(torsoProfile, 40), shirtMat);
  }
  torso.add(torsoMesh);

  // Kerah bulat (crew neck)
  const collarGeo = new THREE.TorusGeometry(0.074, raglan !== undefined ? 0.017 : 0.014, 10, 32);
  collarGeo.rotateX(Math.PI / 2);
  const collar = new THREE.Mesh(collarGeo, raglan !== undefined ? raglanMat : shirtTrimMat);
  collar.position.y = 0.366;
  torso.add(collar);

  // Kerutan kain kecil di sisi badan
  const foldGeo = new THREE.CapsuleGeometry(0.008, 0.05, 4, 8);
  for (const side of [-1, 1]) {
    for (let k = 0; k < 2; k++) {
      const fold = new THREE.Mesh(foldGeo, shirtMat);
      fold.position.set(side * 0.18, 0.17 + k * 0.05, 0.04 - k * 0.03);
      fold.rotation.set(0.2, 0, side * (0.9 + k * 0.2));
      torso.add(fold);
    }
  }
  if (boy) {
    // Kaos dimasukkan: kerutan kain mengumpul tepat di atas ikat pinggang
    const tuckGeo = new THREE.CapsuleGeometry(0.007, 0.03, 4, 8);
    for (let k = 0; k < 7; k++) {
      const a = (k / 6 - 0.5) * 2.2;
      const tuck = new THREE.Mesh(tuckGeo, shirtMat);
      tuck.position.set(Math.sin(a) * 0.181, 0.158, Math.cos(a) * 0.181);
      tuck.rotation.set(0, a, (k % 2 ? 0.25 : -0.2));
      torso.add(tuck);
    }
  }

  // Panggul celana pendek (terlihat dari bawah rok)
  const pelvisGeo = new THREE.SphereGeometry(0.17, 24, 14);
  pelvisGeo.scale(1.0, 0.55, 0.85);
  const pelvis = new THREE.Mesh(pelvisGeo, shortsMat);
  pelvis.position.y = -0.01;
  body.add(pelvis);

  // Motif sablon timbul yang melengkung mengikuti dada
  const addChestPrint = (shape: THREE.Shape, color: number, x: number, y: number, rotZ = 0): THREE.Mesh => {
    const ext = new THREE.ExtrudeGeometry(shape, {
      depth: 0.002,
      bevelEnabled: true,
      bevelThickness: 0.0016,
      bevelSize: 0.0018,
      bevelSegments: 3,
      curveSegments: 20,
    });
    const geo = subdivideFlat(ext, 5);
    ext.dispose();
    geo.rotateZ(rotZ);
    geo.translate(x, 0, 0);
    bendOntoChest(geo, y, raglan !== undefined ? 0.0008 : -0.0006, raglan !== undefined);
    const mat = new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.62,
      sheen: 0.5,
      sheenColor: new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.4),
    });
    applyDetailToMaterial(mat, 'fabric', 0.25);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = y;
    upper.add(mesh);
    firstPersonHidden.push(mesh);
    return mesh;
  };

  if (outfit.heartPrint !== undefined) {
    const heart = new THREE.Shape();
    heart.moveTo(0, -0.036);
    heart.bezierCurveTo(-0.014, -0.024, -0.047, -0.004, -0.045, 0.016);
    heart.bezierCurveTo(-0.043, 0.037, -0.013, 0.041, 0, 0.02);
    heart.bezierCurveTo(0.013, 0.041, 0.043, 0.037, 0.045, 0.016);
    heart.bezierCurveTo(0.047, -0.004, 0.014, -0.024, 0, -0.036);
    addChestPrint(heart, outfit.heartPrint, 0, 0.235);
  }
  if (outfit.starPrint !== undefined) {
    const star = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const r = i % 2 === 0 ? 0.056 : 0.025;
      const px = Math.sin(a) * r;
      const py = Math.cos(a) * r;
      if (i === 0) star.moveTo(px, py);
      else star.lineTo(px, py);
    }
    star.closePath();
    addChestPrint(star, outfit.starPrint, 0, 0.245);
  }
  if (outfit.planePrint !== undefined) {
    // Pesawat kertas dua sayap (sayap bawah lebih gelap memberi kesan lipatan)
    const wingTop = new THREE.Shape();
    wingTop.moveTo(0.062, 0.022);
    wingTop.lineTo(-0.05, 0.058);
    wingTop.lineTo(-0.026, 0.006);
    wingTop.closePath();
    const wingLow = new THREE.Shape();
    wingLow.moveTo(0.062, 0.022);
    wingLow.lineTo(-0.026, 0.006);
    wingLow.lineTo(-0.036, -0.03);
    wingLow.closePath();
    addChestPrint(wingTop, outfit.planePrint, 0.07, 0.25, 0.22);
    addChestPrint(wingLow, shade(outfit.planePrint, 0.78).getHex(), 0.07, 0.25, 0.22);
    // Garis lintasan terbang berulir di belakang pesawat
    const trail2d = [
      [0.03, 0.252],
      [0.0, 0.244],
      [-0.032, 0.238],
      [-0.052, 0.252],
      [-0.04, 0.268],
      [-0.026, 0.25],
      [-0.052, 0.226],
      [-0.105, 0.218],
    ];
    const trailPts = trail2d.map(([tx, ty]) => {
      const R = chestRadiusAt(ty, raglan !== undefined);
      return new THREE.Vector3(tx, ty, Math.sqrt(R * R - tx * tx) * 0.86 + 0.0022);
    });
    const trailGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trailPts), 64, 0.0032, 6, false);
    const trailMat = new THREE.MeshStandardMaterial({ color: raglan ?? 0x2c3e66, roughness: 0.7 });
    trailMat.userData.noDetail = true;
    const trail = new THREE.Mesh(trailGeo, trailMat);
    upper.add(trail);
    firstPersonHidden.push(trail);
  }

  if (pleated) {
    // Rok lipit pendek: lipatan pisau (knife pleat) tajam yang makin dalam ke arah kelim
    const pleatedGeo = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.178, 0.11),
        new THREE.Vector2(0.19, 0.08),
        new THREE.Vector2(0.226, 0.0),
        new THREE.Vector2(0.266, -0.075),
        new THREE.Vector2(0.282, -0.1),
        new THREE.Vector2(0.284, -0.112),
        new THREE.Vector2(0.27, -0.11),
        new THREE.Vector2(0.236, -0.06),
        new THREE.Vector2(0.196, 0.02),
        new THREE.Vector2(0.178, 0.1),
      ].reverse(),
      240,
    );
    const pleatCount = 18;
    const pp = pleatedGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pp.count; i++) {
      const x = pp.getX(i);
      const y = pp.getY(i);
      const z = pp.getZ(i);
      const r = Math.hypot(x, z);
      if (r < 1e-5) continue;
      const a = Math.atan2(x, z);
      const u = (((a / (Math.PI * 2)) * pleatCount) % 1 + 1) % 1;
      const saw = u < 0.85 ? u / 0.85 : (1 - u) / 0.15;
      const depth = THREE.MathUtils.smoothstep(0.09 - y, 0, 0.16);
      const nr = r + (saw - 0.5) * 0.024 * depth;
      const ruffle = y < -0.09 ? Math.sin(a * pleatCount * 2) * 0.004 : 0;
      pp.setXYZ(i, (x / r) * nr, y + ruffle, (z / r) * nr * 0.92);
    }
    pleatedGeo.computeVertexNormals();
    body.add(new THREE.Mesh(pleatedGeo, skirtMat));

    // Pinggang kerut (gathered waistband) yang menyembul di atas ikat pinggang
    const bandGeo = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.172, 0.096),
        new THREE.Vector2(0.19, 0.1),
        new THREE.Vector2(0.197, 0.125),
        new THREE.Vector2(0.196, 0.165),
        new THREE.Vector2(0.194, 0.192),
        new THREE.Vector2(0.184, 0.204),
        new THREE.Vector2(0.176, 0.2),
      ],
      160,
    );
    const bp = bandGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < bp.count; i++) {
      const x = bp.getX(i);
      const z = bp.getZ(i);
      const r = Math.hypot(x, z);
      if (r < 1e-5) continue;
      const a = Math.atan2(x, z);
      const nr = r + Math.sin(a * 46) * 0.0028;
      bp.setXYZ(i, (x / r) * nr, bp.getY(i), (z / r) * nr * 0.92);
    }
    bandGeo.computeVertexNormals();
    const bandMat = skirtMat.clone();
    bandMat.color = shade(colors.pantsOrSkirt, 0.93);
    body.add(new THREE.Mesh(bandGeo, bandMat));
  } else if (isSkirt) {
    // Rok A-line mengembang dengan lipatan lembut & gulungan kelim
    const skirtGeo = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.172, 0.135),
        new THREE.Vector2(0.186, 0.12),
        new THREE.Vector2(0.196, 0.07),
        new THREE.Vector2(0.226, 0.0),
        new THREE.Vector2(0.266, -0.07),
        new THREE.Vector2(0.29, -0.105),
        new THREE.Vector2(0.298, -0.116),
        new THREE.Vector2(0.294, -0.126),
        new THREE.Vector2(0.28, -0.122),
        new THREE.Vector2(0.256, -0.085),
        new THREE.Vector2(0.204, 0.0),
        new THREE.Vector2(0.172, 0.1),
        new THREE.Vector2(0.172, 0.135),
      ].reverse(),
      120,
    );
    const sp = skirtGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < sp.count; i++) {
      const x = sp.getX(i);
      const y = sp.getY(i);
      const z = sp.getZ(i);
      const r = Math.hypot(x, z);
      if (r < 1e-5) continue;
      const a = Math.atan2(x, z);
      const depth = THREE.MathUtils.smoothstep(0.1 - y, 0, 0.22);
      const nr = r + (Math.sin(a * 9) * 0.011 + Math.sin(a * 23 + 1.3) * 0.003) * depth;
      sp.setXYZ(i, (x / r) * nr, y, (z / r) * nr * 0.92);
    }
    skirtGeo.computeVertexNormals();
    body.add(new THREE.Mesh(skirtGeo, skirtMat));
  } else {
    const shortsTopGeo = outfit.rolledShorts
      ? new THREE.CylinderGeometry(0.177, 0.197, 0.19, 32)
      : new THREE.CylinderGeometry(0.176, 0.19, 0.14, 32);
    shortsTopGeo.scale(1, 1, 0.86);
    const shortsTop = new THREE.Mesh(shortsTopGeo, shortsMat);
    shortsTop.position.y = outfit.rolledShorts ? 0.035 : 0.06;
    body.add(shortsTop);
    if (outfit.rolledShorts) pelvis.scale.set(1.12, 0.7, 1.05);
    if (outfit.rolledShorts) {
      const seamMat = new THREE.MeshStandardMaterial({ color: shade(colors.shorts ?? 0x1f2a44, 0.72), roughness: 0.8 });
      seamMat.userData.noDetail = true;
      // Saku belakang tempel (rounded patch) dengan lengkung mengikuti pantat
      const pocket = new THREE.Shape();
      pocket.moveTo(-0.034, 0.03);
      pocket.lineTo(0.034, 0.03);
      pocket.lineTo(0.032, -0.022);
      pocket.quadraticCurveTo(0, -0.04, -0.032, -0.022);
      pocket.closePath();
      for (const side of [-1, 1]) {
        const geo = new THREE.ExtrudeGeometry(pocket, {
          depth: 0.003,
          bevelEnabled: true,
          bevelThickness: 0.002,
          bevelSize: 0.002,
          bevelSegments: 2,
        });
        const pp = geo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < pp.count; i++) {
          const x = pp.getX(i) + side * 0.075;
          const r = 0.188;
          pp.setXYZ(i, x, pp.getY(i), Math.sqrt(Math.max(0, r * r - x * x)) * 0.86 + pp.getZ(i) - 0.002);
        }
        geo.computeVertexNormals();
        const pm = new THREE.Mesh(geo, shortsMat);
        pm.rotation.y = Math.PI;
        pm.position.y = 0.045;
        body.add(pm);
      }
      // Jahitan resleting depan & garis saku samping miring
      const flyGeo = new THREE.CapsuleGeometry(0.003, 0.07, 2, 6);
      const fly = new THREE.Mesh(flyGeo, seamMat);
      fly.position.set(0.012, 0.04, 0.163);
      fly.rotation.x = -0.12;
      body.add(fly);
      const slashGeo = new THREE.CapsuleGeometry(0.0028, 0.065, 2, 6);
      for (const side of [-1, 1]) {
        const slash = new THREE.Mesh(slashGeo, seamMat);
        slash.position.set(side * 0.135, 0.07, 0.115);
        slash.rotation.set(0, side * 0.75, side * 0.55);
        body.add(slash);
      }
    }
  }

  // Ikat pinggang kulit + gesper emas
  const beltGroup = new THREE.Group();
  // Pada rok lipit, ikat pinggang sedikit lebih lebar agar melingkari pinggang kerut
  const beltWiden = pleated ? 1.06 : 1;
  beltGroup.scale.set(beltWiden, 1, (isSkirt ? 0.92 : 0.86) * beltWiden);
  beltGroup.position.y = 0.122;
  body.add(beltGroup);
  const beltGeo = new THREE.CylinderGeometry(0.192, 0.192, 0.034, 48, 1, true);
  const beltMesh = new THREE.Mesh(beltGeo, beltMat);
  beltMat.side = THREE.DoubleSide;
  beltGroup.add(beltMesh);
  for (const dy of [-0.017, 0.017]) {
    const edgeGeo = new THREE.TorusGeometry(0.192, 0.004, 6, 48);
    edgeGeo.rotateX(Math.PI / 2);
    const edge = new THREE.Mesh(edgeGeo, beltMat);
    edge.position.y = dy;
    beltGroup.add(edge);
  }
  const buckleShape = new THREE.Shape();
  buckleShape.moveTo(-0.028, -0.022);
  buckleShape.lineTo(0.028, -0.022);
  buckleShape.lineTo(0.028, 0.022);
  buckleShape.lineTo(-0.028, 0.022);
  buckleShape.closePath();
  const hole = new THREE.Path();
  hole.moveTo(-0.018, -0.013);
  hole.lineTo(-0.018, 0.013);
  hole.lineTo(0.018, 0.013);
  hole.lineTo(0.018, -0.013);
  hole.closePath();
  buckleShape.holes.push(hole);
  const buckleGeo = new THREE.ExtrudeGeometry(buckleShape, {
    depth: 0.006,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.0025,
    bevelSegments: 2,
  });
  const buckle = new THREE.Mesh(buckleGeo, buckleMat);
  buckle.position.set(-0.04, 0, 0.194);
  buckle.rotation.y = -0.2;
  beltGroup.add(buckle);
  const prongGeo = new THREE.CylinderGeometry(0.003, 0.003, 0.03, 6);
  prongGeo.rotateZ(Math.PI / 2);
  const prong = new THREE.Mesh(prongGeo, buckleMat);
  prong.position.set(-0.04, 0, 0.2);
  prong.rotation.y = -0.2;
  beltGroup.add(prong);
  for (const lx of [0.06, 0.1]) {
    const loopGeo = new THREE.CylinderGeometry(0.0035, 0.0035, 0.012, 8);
    const holeMark = new THREE.Mesh(loopGeo, mouthMat);
    holeMark.rotation.x = Math.PI / 2;
    const a = Math.asin(lx / 0.192);
    holeMark.position.set(Math.sin(a) * 0.194, 0, Math.cos(a) * 0.194);
    beltGroup.add(holeMark);
  }
  if (outfit.rolledShorts) {
    // Tali sabuk (belt loop) dari kain celana
    const loopGeo = new THREE.BoxGeometry(0.014, 0.046, 0.007);
    for (const a of [-2.3, -1.25, -0.55, 0.55, 1.25, 2.3, Math.PI]) {
      const loop = new THREE.Mesh(loopGeo, shortsMat);
      loop.position.set(Math.sin(a) * 0.197, 0, Math.cos(a) * 0.197);
      loop.rotation.y = a;
      beltGroup.add(loop);
    }
  }

  // ---------- Leher & Kepala ----------
  const neckGeo = new THREE.CylinderGeometry(0.058, 0.066, 0.08, 18);
  const neck = new THREE.Mesh(neckGeo, skinMat);
  neck.position.y = 0.39;
  upper.add(neck);
  firstPersonHidden.push(neck);

  const head = new THREE.Group();
  head.position.y = 0.37;
  upper.add(head);
  firstPersonHidden.push(head);

  const headGeo = new THREE.SphereGeometry(HEAD_R, 48, 36);
  // Pipi tembam: bagian bawah wajah sedikit melebar, dagu membulat lembut
  const hp = headGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < hp.count; i++) {
    const x = hp.getX(i);
    const y = hp.getY(i);
    const z = hp.getZ(i);
    const ny = y / HEAD_R;
    const cheek = Math.exp(-((ny + 0.35) ** 2) / 0.08) * 0.06 * Math.max(0, z / HEAD_R + 0.2);
    const flatFront = z > 0 ? 1 - 0.05 * (z / HEAD_R) ** 3 : 1;
    hp.setXYZ(i, x * (1 + cheek), y, z * flatFront);
  }
  headGeo.scale(HEAD_S.x, HEAD_S.y, HEAD_S.z);
  headGeo.computeVertexNormals();
  const headMesh = new THREE.Mesh(headGeo, skinMat);
  headMesh.position.copy(HEAD_C);
  head.add(headMesh);

  // Mata besar mengilap dengan dua titik pantulan cahaya
  const eyeGeo = new THREE.SphereGeometry(0.04, 24, 18);
  eyeGeo.scale(0.86, 1.08, 0.42);
  const glintBigGeo = new THREE.CircleGeometry(0.0095, 16);
  const glintSmallGeo = new THREE.CircleGeometry(0.0045, 12);
  const browGeo = new THREE.TorusGeometry(0.05, 0.0065, 6, 20, Math.PI * 0.42);
  browGeo.rotateZ(Math.PI / 2 - Math.PI * 0.21);
  const eyes: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    const eye = new THREE.Group();
    placeOnHead(eye, side * 0.42, -0.06, -0.006);
    eye.add(new THREE.Mesh(eyeGeo, eyeMat));
    const g1 = new THREE.Mesh(glintBigGeo, glintMat);
    g1.position.set(0.012, 0.014, 0.0155);
    const g2 = new THREE.Mesh(glintSmallGeo, glintMat);
    g2.position.set(-0.01, -0.016, 0.0145);
    eye.add(g1, g2);
    head.add(eye);
    eyes.push(eye);

    const brow = new THREE.Mesh(browGeo, browMat);
    placeOnHead(brow, side * 0.43, 0.02, -0.004);
    brow.rotateZ(-side * 0.08);
    head.add(brow);

    // Rona pipi lembut (gradien transparan)
    const blush = new THREE.Mesh(
      new THREE.PlaneGeometry(0.1, 0.07),
      new THREE.MeshStandardMaterial({
        map: getBlushTexture(),
        transparent: true,
        depthWrite: false,
        roughness: 0.6,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    );
    placeOnHead(blush, side * 0.62, -0.3, 0.004);
    head.add(blush);

    // Telinga bulat dengan cekungan
    const earGeo = new THREE.SphereGeometry(0.046, 16, 12);
    earGeo.scale(0.42, 1, 0.78);
    const ear = new THREE.Mesh(earGeo, skinMat);
    placeOnHead(ear, side * Math.PI * 0.5, -0.06, 0.004);
    ear.rotateY(-side * 0.25);
    head.add(ear);
    const innerEarGeo = new THREE.SphereGeometry(0.026, 12, 8);
    innerEarGeo.scale(0.3, 1, 0.6);
    const innerEar = new THREE.Mesh(innerEarGeo, new THREE.MeshStandardMaterial({ color: shade(colors.skin, 0.82), roughness: 0.6 }));
    placeOnHead(innerEar, side * Math.PI * 0.5, -0.06, 0.018);
    head.add(innerEar);
  }

  // Hidung kancing kecil & senyum tipis
  const noseGeo = new THREE.SphereGeometry(0.019, 14, 10);
  noseGeo.scale(1.1, 0.85, 0.7);
  const nose = new THREE.Mesh(noseGeo, skinMat);
  placeOnHead(nose, 0, -0.2, -0.002);
  head.add(nose);
  const smileArc = Math.PI * 0.62;
  const mouthGeo = new THREE.TorusGeometry(0.032, 0.0048, 8, 20, smileArc);
  mouthGeo.rotateZ(-Math.PI / 2 - smileArc / 2);
  const mouth = new THREE.Mesh(mouthGeo, mouthMat);
  placeOnHead(mouth, 0, -0.33, -0.002);
  mouth.translateY(0.03);
  head.add(mouth);

  // Mulut terbuka gembira (dipakai saat emot: sorak, joget, lompat, dll.)
  const mouthOpen = new THREE.Group();
  placeOnHead(mouthOpen, 0, -0.34, 0.001);
  const openGeo = new THREE.CircleGeometry(0.03, 24, Math.PI, Math.PI);
  openGeo.scale(1, 0.95, 1);
  const openMat = new THREE.MeshStandardMaterial({ color: 0x6e2621, roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -2 });
  openMat.userData.noDetail = true;
  const tongueGeo = new THREE.CircleGeometry(0.014, 16, Math.PI, Math.PI);
  tongueGeo.scale(1.2, 0.8, 1);
  const tongueMat = new THREE.MeshStandardMaterial({ color: 0xe57d78, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -3 });
  tongueMat.userData.noDetail = true;
  const openMesh = new THREE.Mesh(openGeo, openMat);
  openMesh.position.y = 0.012;
  const tongue = new THREE.Mesh(tongueGeo, tongueMat);
  tongue.position.set(0, -0.006, 0.0005);
  mouthOpen.add(openMesh, tongue);
  mouthOpen.visible = false;
  head.add(mouthOpen);

  // ---------- Rambut ----------
  // Topi rambut: bola yang hanya menonjol di atas garis rambut (depan tinggi, samping di atas telinga, belakang sampai tengkuk)
  const capGeo = new THREE.SphereGeometry(HEAD_R, 72, 48);
  const cp = capGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < cp.count; i++) {
    const v = new THREE.Vector3(cp.getX(i), cp.getY(i), cp.getZ(i)).divideScalar(HEAD_R);
    const el = Math.asin(THREE.MathUtils.clamp(v.y, -1, 1));
    const az = Math.atan2(v.x, v.z);
    const c = Math.cos(az);
    const hairline = boy
      ? c >= 0
        ? THREE.MathUtils.lerp(0.2, 0.55, c)
        : THREE.MathUtils.lerp(0.2, -0.45, -c)
      : c >= 0
        ? THREE.MathUtils.lerp(0.1, 0.5, c)
        : THREE.MathUtils.lerp(0.1, -0.8, -c);
    const f = THREE.MathUtils.smoothstep(el, hairline - 0.07, hairline + 0.05);
    const grooves = (Math.sin(az * 26 + el * 4) * 0.5 + Math.sin(az * 11 - el * 2) * 0.5) * 0.006 * f;
    const crown = Math.max(0, v.y) * 0.03 * f;
    const r = HEAD_R * (THREE.MathUtils.lerp(0.9, 1.07, f) + crown) + grooves;
    cp.setXYZ(i, v.x * r, v.y * r, v.z * r);
  }
  capGeo.scale(HEAD_S.x, HEAD_S.y, HEAD_S.z);
  capGeo.computeVertexNormals();
  const hairCap = new THREE.Mesh(capGeo, hairMat);
  hairCap.position.copy(HEAD_C);
  head.add(hairCap);

  const lockCenter = HEAD_C.clone();
  const surf = (az: number, el: number, mul: number) => headPoint(az, el, mul);
  let hairTail: THREE.Group | undefined;

  if (boy) {
    // Poni acak berujung runcing, menyapu sedikit ke samping (gaya rambut cowok tousled)
    const fringe = [
      { az: -0.86, end: 0.42 },
      { az: -0.58, end: 0.34 },
      { az: -0.3, end: 0.4 },
      { az: -0.03, end: 0.31 },
      { az: 0.25, end: 0.38 },
      { az: 0.53, end: 0.33 },
      { az: 0.82, end: 0.44 },
    ];
    for (const [i, b] of fringe.entries()) {
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 5; k++) {
        const t = k / 5;
        const el = THREE.MathUtils.lerp(1.2, b.end, t);
        const az = b.az * THREE.MathUtils.lerp(0.3, 1, t) + 0.12 * t * t;
        const bulge = Math.sin(t * Math.PI) * 0.06 + 1.08 + (i % 2) * 0.01;
        pts.push(surf(az, el, bulge));
      }
      // Ujung sedikit mencuat keluar agar siluet poni bertekstur
      pts[5].addScaledVector(headDir(b.az, b.end), 0.012);
      const w = 0.05 + (i % 3) * 0.008;
      const geo = createHairLockGeometry(
        pts,
        lockCenter,
        (t) => w * (t < 0.6 ? 1 - t * 0.2 : (1 - t) * 2.2),
        (t) => 0.022 * (t < 0.7 ? 1 : (1 - t) * 3.3) + 0.003,
      );
      head.add(new THREE.Mesh(geo, hairMat));
    }

    // Gumpalan acak di atas kepala (volume tousled)
    const tufts = [
      { az: -0.5, len: 0.55 },
      { az: 0.35, len: 0.5 },
      { az: 1.4, len: 0.5 },
      { az: -1.45, len: 0.5 },
      { az: 2.3, len: 0.55 },
      { az: -2.3, len: 0.55 },
      { az: Math.PI, len: 0.5 },
    ];
    for (const [i, tf] of tufts.entries()) {
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 4; k++) {
        const t = k / 4;
        const el = THREE.MathUtils.lerp(1.45, 1.45 - tf.len, t);
        const az = tf.az + (i % 2 ? 0.18 : -0.18) * t;
        pts.push(surf(az, el, 1.09 + Math.sin(t * Math.PI) * 0.05));
      }
      const geo = createHairLockGeometry(
        pts,
        lockCenter,
        (t) => 0.06 * (t < 0.6 ? 1 : (1 - t) * 2.5),
        (t) => 0.024 * (t < 0.7 ? 1 : (1 - t) * 3.3) + 0.003,
        14,
        8,
      );
      head.add(new THREE.Mesh(geo, hairMat));
    }

    // Helai samping pendek di atas telinga (cambang)
    for (const side of [-1, 1]) {
      for (const [k, off] of [0, 0.3, 0.6].entries()) {
        const az = side * (1.0 + off);
        const pts = [surf(az * 0.8, 0.95, 1.07), surf(az, 0.55, 1.1), surf(az + side * 0.04, 0.24, 1.1)];
        const tip = surf(az + side * 0.02, 0.1 + k * 0.04, 1.08);
        pts.push(tip);
        const geo = createHairLockGeometry(
          pts,
          lockCenter,
          (t) => 0.05 * (t < 0.6 ? 1 : (1 - t) * 2.5),
          (t) => 0.02 * (t < 0.75 ? 1 : (1 - t) * 4) + 0.003,
          16,
          8,
        );
        head.add(new THREE.Mesh(geo, hairMat));
      }
    }

    // Helai belakang pendek sampai tengkuk
    for (let i = 0; i < 9; i++) {
      const az = Math.PI + (i / 8 - 0.5) * 2.3;
      const end = -0.38 - (i % 2) * 0.07;
      const pts = [surf(az * 0.98, 1.05, 1.08), surf(az, 0.45, 1.11), surf(az, -0.05, 1.1), surf(az, end, 1.05)];
      const geo = createHairLockGeometry(
        pts,
        lockCenter,
        (t) => 0.062 * (t < 0.7 ? 1 : (1 - t) * 3.3),
        (t) => 0.02 * (t < 0.8 ? 1 : (1 - t) * 5) + 0.003,
        16,
        8,
      );
      head.add(new THREE.Mesh(geo, hairMat));
    }

    // Jambul kecil (cowlick) di ubun-ubun
    for (const [k, a] of [-0.5, 0.4].entries()) {
      const base = surf(Math.PI * 0.85 + a * 0.3, 1.25, 1.06);
      const outDir = base.clone().sub(lockCenter).normalize();
      const pts = [
        base,
        base.clone().addScaledVector(outDir, 0.04).add(new THREE.Vector3(a * 0.02, 0.02, 0.01)),
        base.clone().addScaledVector(outDir, 0.07).add(new THREE.Vector3(a * 0.05, 0.035, 0.035 - k * 0.01)),
      ];
      const geo = createHairLockGeometry(
        pts,
        lockCenter,
        (t) => 0.026 * (1 - t) + 0.003,
        (t) => 0.014 * (1 - t) + 0.002,
        10,
        8,
      );
      head.add(new THREE.Mesh(geo, hairMat));
    }
  } else {

  // Poni: gumpalan tebal menyapu ke satu sisi, berujung lancip di atas alis
  const bangs = [
    { az: -0.95, end: 0.2, len: 0.0 },
    { az: -0.68, end: 0.34, len: 0.0 },
    { az: -0.4, end: 0.3, len: 0.0 },
    { az: -0.12, end: 0.36, len: 0.0 },
    { az: 0.16, end: 0.31, len: 0.0 },
    { az: 0.44, end: 0.35, len: 0.0 },
    { az: 0.72, end: 0.3, len: 0.0 },
    { az: 0.98, end: 0.18, len: 0.0 },
  ];
  for (const [i, b] of bangs.entries()) {
    const sweep = 0.16;
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 5; k++) {
      const t = k / 5;
      const el = THREE.MathUtils.lerp(1.15, b.end, t);
      const az = b.az * THREE.MathUtils.lerp(0.35, 1, t) + sweep * t * t;
      const bulge = Math.sin(t * Math.PI) * 0.05 + 1.075 + (i % 2) * 0.008;
      pts.push(surf(az, el, bulge));
    }
    const w = 0.052 + (i % 3) * 0.008;
    const geo = createHairLockGeometry(
      pts,
      lockCenter,
      (t) => w * (t < 0.75 ? 1 - t * 0.15 : (1 - t) * 3.4),
      (t) => 0.024 * (t < 0.8 ? 1 : (1 - t) * 5) + 0.003,
    );
    head.add(new THREE.Mesh(geo, hairMat));
  }

  // Helai samping di depan telinga, menjuntai sampai pipi dan sedikit melengkung keluar
  for (const side of [-1, 1]) {
    for (const [k, off] of [0, 0.22].entries()) {
      const az = side * (1.12 + off);
      const pts = [
        surf(az * 0.7, 0.85, 1.07),
        surf(az, 0.45, 1.09),
        surf(az, 0.05, 1.1),
      ];
      const low = surf(az, -0.25, 1.1);
      pts.push(low);
      const tip = low.clone();
      tip.y -= 0.09 - k * 0.03;
      tip.x += side * 0.012;
      tip.z += 0.01;
      pts.push(tip);
      const geo = createHairLockGeometry(
        pts,
        lockCenter,
        (t) => (0.05 - k * 0.01) * (t < 0.7 ? 1 : (1 - t) * 3.3),
        (t) => 0.022 * (t < 0.8 ? 1 : (1 - t) * 5) + 0.003,
        22,
      );
      head.add(new THREE.Mesh(geo, hairMat));
    }
  }

  // Helai belakang memberi volume & alur pada kepala bagian belakang
  for (let i = 0; i < 9; i++) {
    const az = Math.PI + (i / 8 - 0.5) * 2.0;
    const pts = [surf(az * 0.98, 1.0, 1.08), surf(az, 0.4, 1.1), surf(az, -0.25, 1.1), surf(az, -0.62, 1.04)];
    const geo = createHairLockGeometry(
      pts,
      lockCenter,
      (t) => 0.06 * (t < 0.8 ? 1 : (1 - t) * 5),
      (t) => 0.02 * (t < 0.85 ? 1 : (1 - t) * 6.6) + 0.003,
      16,
      8,
    );
    head.add(new THREE.Mesh(geo, hairMat));
  }

  // Kuncir kuda tinggi dengan scrunchie (secondary motion lewat hairTail)
  const tailAz = Math.PI * 0.8;
  const tailEl = 0.62;
  const hairTailGroup = new THREE.Group();
  hairTail = hairTailGroup;
  hairTailGroup.position.copy(surf(tailAz, tailEl, 1.12));
  head.add(hairTailGroup);
  const outward = headDir(tailAz, 0).setY(0).normalize();
  const sideways = new THREE.Vector3(0, 1, 0).cross(outward).normalize();

  const scrunchieGeo = new THREE.TorusGeometry(0.044, 0.022, 14, 40);
  const sp2 = scrunchieGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < sp2.count; i++) {
    const x = sp2.getX(i);
    const y = sp2.getY(i);
    const a = Math.atan2(y, x);
    const ring = Math.hypot(x, y);
    const k = 1 + Math.sin(a * 11) * 0.12 * ((ring - 0.044) / 0.022);
    sp2.setXY(i, (x / ring) * (0.044 + (ring - 0.044) * k), (y / ring) * (0.044 + (ring - 0.044) * k));
  }
  scrunchieGeo.computeVertexNormals();
  const scrunchie = new THREE.Mesh(scrunchieGeo, scrunchieMat);
  const tieDir = headDir(tailAz, tailEl);
  scrunchie.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tieDir);
  hairTailGroup.add(scrunchie);

  const tailPts = [
    new THREE.Vector3(0, 0, 0),
    outward.clone().multiplyScalar(0.07).setY(0.045),
    outward.clone().multiplyScalar(0.15).setY(-0.02),
    outward.clone().multiplyScalar(0.17).setY(-0.15),
    outward.clone().multiplyScalar(0.13).addScaledVector(sideways, 0.03).setY(-0.27),
    outward.clone().multiplyScalar(0.18).addScaledVector(sideways, 0.06).setY(-0.34),
  ];
  const tailCenter = outward.clone().multiplyScalar(-0.4).setY(-0.1);
  const tailGeo = createHairLockGeometry(
    tailPts,
    tailCenter,
    (t) => (t < 0.35 ? 0.05 + t * 0.07 : 0.0745 * (1 - (t - 0.35) / 0.65) ** 0.8),
    (t) => (t < 0.35 ? 0.045 + t * 0.05 : 0.0625 * (1 - (t - 0.35) / 0.65) ** 0.8),
    28,
    14,
  );
  hairTailGroup.add(new THREE.Mesh(tailGeo, hairMat));
  for (const s of [-1, 1]) {
    const strandPts = tailPts.map((p, i) =>
      p.clone().addScaledVector(sideways, s * 0.035 * Math.sin((i / 5) * Math.PI)).setY(p.y - (i > 2 ? 0.01 : 0)),
    );
    strandPts[5].addScaledVector(sideways, s * 0.03).y += 0.04;
    const geo = createHairLockGeometry(
      strandPts.slice(1),
      tailCenter,
      (t) => 0.03 * (1 - t) + 0.002,
      (t) => 0.026 * (1 - t) + 0.002,
      18,
      8,
    );
    hairTailGroup.add(new THREE.Mesh(geo, hairMat));
  }
  }

  // ---------- Lengan ----------
  const sleeveGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.0, 0.07),
      new THREE.Vector2(0.05, 0.062),
      new THREE.Vector2(0.07, 0.03),
      new THREE.Vector2(0.078, -0.04),
      new THREE.Vector2(0.085, -0.1),
      new THREE.Vector2(0.083, -0.114),
      new THREE.Vector2(0.062, -0.119),
      new THREE.Vector2(0.0, -0.119),
    ].reverse(),
    32,
  );
  const sleeveHemGeo = new THREE.TorusGeometry(0.083, 0.007, 8, 32);
  sleeveHemGeo.rotateX(Math.PI / 2);
  const handGeo = new THREE.SphereGeometry(0.052, 18, 14);
  handGeo.scale(0.66, 1.08, 0.92);
  const thumbGeo = new THREE.CapsuleGeometry(0.016, 0.03, 4, 10);
  const fingerLineGeo = new THREE.CapsuleGeometry(0.0025, 0.03, 2, 6);
  const fingerMat = new THREE.MeshStandardMaterial({ color: shade(colors.skin, 0.8), roughness: 0.6 });
  fingerMat.userData.noDetail = true;

  const buildArm = (side: number) => {
    const armPivot = createLimbSegment(0.05, 0.045, 0.15, skinMat);
    armPivot.position.set(side * 0.2, 0.3, 0);
    armPivot.rotation.z = side * 0.36;
    const sleeve = new THREE.Mesh(sleeveGeo, raglan !== undefined ? raglanMat : shirtMat);
    const hem = new THREE.Mesh(sleeveHemGeo, raglan !== undefined ? raglanMat : shirtTrimMat);
    hem.position.y = -0.112;
    armPivot.add(sleeve, hem);
    upper.add(armPivot);

    const forearmPivot = createLimbSegment(0.045, 0.04, 0.12, skinMat);
    forearmPivot.position.y = -0.16;
    armPivot.add(forearmPivot);
    const hand = new THREE.Group();
    hand.position.y = -0.17;
    hand.rotation.z = -side * 0.12;
    hand.add(new THREE.Mesh(handGeo, skinMat));
    const thumb = new THREE.Mesh(thumbGeo, skinMat);
    thumb.position.set(-side * 0.012, 0.012, 0.04);
    thumb.rotation.set(0.7, 0, -side * 0.3);
    hand.add(thumb);
    // Garis halus pemisah jari
    for (let f = 0; f < 3; f++) {
      const line = new THREE.Mesh(fingerLineGeo, fingerMat);
      line.position.set(side * 0.0335, -0.025, -0.022 + f * 0.018);
      line.rotation.z = side * 0.25;
      hand.add(line);
    }
    forearmPivot.add(hand);
    return { armPivot, forearmPivot };
  };
  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // ---------- Kaki ----------
  const shortsLegGeo = new THREE.CylinderGeometry(0.09, 0.096, 0.19, 24);
  const shortsHemGeo = new THREE.TorusGeometry(0.095, 0.008, 8, 24);
  shortsHemGeo.rotateX(Math.PI / 2);

  // Sepatu slip-on: badan membulat, sol tebal, bukaan atas
  const shoeGeo = new THREE.SphereGeometry(1, 32, 20);
  const sh = shoeGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < sh.count; i++) {
    let y = sh.getY(i);
    const z = sh.getZ(i);
    if (y < 0) y *= 0.35;
    const toeLift = z > 0.4 ? (z - 0.4) * 0.15 : 0;
    sh.setXYZ(i, sh.getX(i) * (z > 0 ? 1 : 0.92), y + toeLift * (y < 0 ? 1 : 0), z);
  }
  shoeGeo.scale(0.074, 0.07, 0.118);
  shoeGeo.computeVertexNormals();
  const soleGeo = new THREE.CapsuleGeometry(1, 1, 6, 24);
  soleGeo.rotateX(Math.PI / 2);
  soleGeo.scale(0.079, 0.016, 0.058);
  const openingGeo = new THREE.CircleGeometry(1, 24);
  openingGeo.rotateX(-Math.PI / 2);
  openingGeo.scale(0.05, 1, 0.062);

  // Sneakers: sol putih tebal, pelindung ujung, tali sepatu & kaus kaki
  const sneaker = outfit.sneakers;
  const sneakerSoleMat = new THREE.MeshStandardMaterial({ color: sneaker?.sole ?? 0xf4f1ea, roughness: 0.62 });
  applyDetailToMaterial(sneakerSoleMat, 'plastic', 0.6);
  const laceMat = new THREE.MeshStandardMaterial({ color: sneaker?.lace ?? 0xffffff, roughness: 0.75 });
  laceMat.userData.noDetail = true;
  const sockMat = new THREE.MeshPhysicalMaterial({ color: sneaker?.sock ?? 0xffffff, roughness: 0.92, sheen: 0.6 });
  applyDetailToMaterial(sockMat, 'fabric', 1.4);
  const sneakerSoleGeo = new THREE.CapsuleGeometry(1, 1, 6, 24);
  sneakerSoleGeo.rotateX(Math.PI / 2);
  sneakerSoleGeo.scale(0.08, 0.024, 0.06);
  const toeCapGeo = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  toeCapGeo.rotateX(Math.PI / 2);
  toeCapGeo.scale(0.064, 0.032, 0.046);
  const laceGeo = new THREE.CapsuleGeometry(0.0055, 0.05, 3, 6);
  laceGeo.rotateZ(Math.PI / 2);
  const sockGeo = new THREE.CylinderGeometry(0.058, 0.056, 0.075, 18);
  const sockRibGeo = new THREE.TorusGeometry(0.058, 0.006, 6, 20);
  sockRibGeo.rotateX(Math.PI / 2);

  // Celana pendek dengan lipatan gulung di ujung
  const rolledLegGeo = new THREE.CylinderGeometry(0.093, 0.098, 0.17, 24);
  const cuffGeo = new THREE.CylinderGeometry(0.104, 0.104, 0.04, 24, 1, true);
  const cuffEdgeGeo = new THREE.TorusGeometry(0.104, 0.006, 6, 24);
  cuffEdgeGeo.rotateX(Math.PI / 2);
  const cuffMat = shortsMat.clone();
  cuffMat.side = THREE.DoubleSide;
  cuffMat.color = shade(colors.shorts ?? 0x1f2a44, 1.12);

  // Sandal tali kulit: alas tebal, kaki bertelanjang dengan jari, tali jari & tali pergelangan
  const strapMat = new THREE.MeshStandardMaterial({ color: colors.shoes, roughness: 0.55 });
  applyDetailToMaterial(strapMat, 'skin', 1.3);
  const sandalSoleMat = new THREE.MeshStandardMaterial({ color: shade(colors.shoes, 0.72), roughness: 0.75 });
  applyDetailToMaterial(sandalSoleMat, 'stone', 0.6);
  const sandalSoleGeo = new THREE.CapsuleGeometry(1, 1, 6, 24);
  sandalSoleGeo.rotateX(Math.PI / 2);
  sandalSoleGeo.scale(0.066, 0.014, 0.074);
  const footGeo = new THREE.SphereGeometry(1, 28, 18);
  const fg = footGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < fg.count; i++) {
    const y = fg.getY(i);
    const z = fg.getZ(i);
    fg.setXYZ(i, fg.getX(i) * (z > 0 ? 1 : 0.86), y < 0 ? y * 0.3 : y * (1 - Math.max(0, z) * 0.45), z);
  }
  footGeo.scale(0.058, 0.05, 0.1);
  footGeo.computeVertexNormals();
  const toeGeo = new THREE.SphereGeometry(0.0105, 10, 8);
  toeGeo.scale(1, 0.8, 1.1);
  const toeStrapGeo = new THREE.TorusGeometry(0.058, 0.0055, 6, 24, Math.PI);
  toeStrapGeo.scale(1, 0.72, 2.6);
  const ankleStrapGeo = new THREE.TorusGeometry(0.06, 0.0055, 6, 28);
  ankleStrapGeo.rotateX(Math.PI / 2);
  ankleStrapGeo.scale(1, 2.4, 1);
  const strapPostGeo = new THREE.CapsuleGeometry(0.006, 0.05, 3, 6);
  strapPostGeo.scale(1, 1, 2.2);
  const sandalBuckleGeo = new THREE.TorusGeometry(0.009, 0.0025, 6, 4);
  sandalBuckleGeo.rotateZ(Math.PI / 4);

  const buildSandal = (side: number): THREE.Group => {
    const sandal = new THREE.Group();
    sandal.position.set(0, -0.035, 0.028);
    sandal.rotation.y = side * 0.08;
    const footbed = new THREE.Mesh(sandalSoleGeo, sandalSoleMat);
    footbed.position.y = -0.004;
    const foot = new THREE.Mesh(footGeo, skinMat);
    foot.position.y = 0.02;
    sandal.add(footbed, foot);
    // Jari kaki kecil berderet di ujung telapak
    for (let t = 0; t < 5; t++) {
      const toe = new THREE.Mesh(toeGeo, skinMat);
      const tx = (t - 2) * 0.0205 * -side;
      const size = t === (side < 0 ? 4 : 0) ? 1.25 : 1 - Math.abs(t - 2) * 0.05;
      toe.position.set(tx, 0.019, 0.096 - Math.abs(t - 2) * 0.006 - (t === (side < 0 ? 0 : 4) ? 0.008 : 0));
      toe.scale.setScalar(size);
      sandal.add(toe);
    }
    const toeStrap = new THREE.Mesh(toeStrapGeo, strapMat);
    toeStrap.position.set(0, 0.016, 0.04);
    const ankleStrap = new THREE.Mesh(ankleStrapGeo, strapMat);
    ankleStrap.position.set(0, 0.07, -0.028);
    sandal.add(toeStrap, ankleStrap);
    for (const sx of [-1, 1]) {
      const post = new THREE.Mesh(strapPostGeo, strapMat);
      post.position.set(sx * 0.058, 0.032, -0.03);
      post.rotation.z = -sx * 0.12;
      sandal.add(post);
    }
    const heel = new THREE.Mesh(strapPostGeo, strapMat);
    heel.position.set(0, 0.032, -0.09);
    heel.rotation.set(-0.15, Math.PI / 2, 0);
    sandal.add(heel);
    const sandalBuckle = new THREE.Mesh(sandalBuckleGeo, buckleMat);
    sandalBuckle.position.set(side * 0.06, 0.07, -0.02);
    sandalBuckle.rotation.y = side * Math.PI * 0.5;
    sandal.add(sandalBuckle);
    return sandal;
  };

  const buildLeg = (side: number) => {
    const legPivot = createLimbSegment(0.076, 0.066, 0.2, skinMat);
    legPivot.position.set(side * 0.088, BODY_Y, 0);
    if (outfit.rolledShorts) {
      const shorts = new THREE.Mesh(rolledLegGeo, shortsMat);
      shorts.position.y = -0.07;
      const cuff = new THREE.Mesh(cuffGeo, cuffMat);
      cuff.position.y = -0.163;
      const edgeTop = new THREE.Mesh(cuffEdgeGeo, shortsMat);
      edgeTop.position.y = -0.143;
      const edgeBot = new THREE.Mesh(cuffEdgeGeo, cuffMat);
      edgeBot.position.y = -0.183;
      legPivot.add(shorts, cuff, edgeTop, edgeBot);
    } else {
      const shorts = new THREE.Mesh(shortsLegGeo, shortsMat);
      shorts.position.y = -0.075;
      const hem = new THREE.Mesh(shortsHemGeo, shortsMat);
      hem.position.y = -0.168;
      legPivot.add(shorts, hem);
    }
    root.add(legPivot);

    const shinPivot = createLimbSegment(0.066, 0.054, 0.17, skinMat);
    shinPivot.position.y = -0.2;
    legPivot.add(shinPivot);

    // Pivot pergelangan kaki agar telapak bisa ditekuk saat jongkok/berenang
    const footPivot = new THREE.Group();
    footPivot.position.y = -0.245;
    shinPivot.add(footPivot);

    if (outfit.sandals) {
      footPivot.add(buildSandal(side));
      return { legPivot, shinPivot, footPivot };
    }

    const shoe = new THREE.Group();
    shoe.position.set(0, -0.035, 0.028);
    shoe.rotation.y = side * 0.08;
    const shoeUpper = new THREE.Mesh(shoeGeo, shoeMat);
    shoeUpper.position.y = 0.022;
    shoe.add(shoeUpper);
    if (sneaker) {
      const sole = new THREE.Mesh(sneakerSoleGeo, sneakerSoleMat);
      sole.position.y = -0.002;
      const toeCap = new THREE.Mesh(toeCapGeo, sneakerSoleMat);
      toeCap.position.set(0, 0.004, 0.074);
      const opening = new THREE.Mesh(openingGeo, shoeInnerMat);
      opening.position.set(0, 0.075, -0.035);
      shoe.add(sole, toeCap, opening);
      for (let l = 0; l < 3; l++) {
        const lace = new THREE.Mesh(laceGeo, laceMat);
        const z = l * 0.026 - 0.004;
        lace.position.set(0, 0.025 + 0.07 * Math.sqrt(1 - (z / 0.118) ** 2), z);
        lace.rotation.x = 0.35 + l * 0.12;
        shoe.add(lace);
      }
      // Kaus kaki putih dengan rib di bagian atas
      const sock = new THREE.Mesh(sockGeo, sockMat);
      sock.position.y = 0.03;
      const rib = new THREE.Mesh(sockRibGeo, sockMat);
      rib.position.y = 0.06;
      footPivot.add(sock, rib);
    } else {
      const sole = new THREE.Mesh(soleGeo, soleMat);
      sole.position.y = -0.006;
      const opening = new THREE.Mesh(openingGeo, shoeInnerMat);
      opening.position.set(0, 0.075, -0.035);
      shoe.add(sole, opening);
    }
    footPivot.add(shoe);
    return { legPivot, shinPivot, footPivot };
  };
  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  enableShadows(root);
  root.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.Material | undefined;
    if (m && (m as THREE.MeshStandardMaterial).transparent) o.castShadow = false;
  });
  root.scale.setScalar(1.12);

  return {
    root,
    body,
    chest,
    head,
    leftArmPivot: leftArm.armPivot,
    rightArmPivot: rightArm.armPivot,
    leftForearmPivot: leftArm.forearmPivot,
    rightForearmPivot: rightArm.forearmPivot,
    leftLegPivot: leftLeg.legPivot,
    rightLegPivot: rightLeg.legPivot,
    leftShinPivot: leftLeg.shinPivot,
    rightShinPivot: rightLeg.shinPivot,
    leftFootPivot: leftLeg.footPivot,
    rightFootPivot: rightLeg.footPivot,
    eyes,
    mouthSmile: mouth,
    mouthOpen,
    firstPersonHidden,
    hairTail,
    colorMaterials: {
      skin: skinMat,
      hair: hairMat,
      brow: browMat,
      shirt: shirtMat,
      shirtTrim: shirtTrimMat,
      skirt: skirtMat,
      shorts: shortsMat,
      belt: beltMat,
      shoe: shoeMat,
      sole: soleMat,
      shoeInner: shoeInnerMat,
      accent: scrunchieMat,
    },
  };
}

export function applyNaturalCharacterColors(
  rig: NaturalCharacterRig,
  colors: CharacterColors,
): void {
  const m = rig.colorMaterials;
  if (!m) return;
  m.skin.color.setHex(colors.skin);
  m.hair.color.setHex(colors.hair);
  m.brow.color.copy(shade(colors.hair, 0.95));
  m.shirt.color.setHex(colors.shirt);
  m.shirt.sheenColor.setHex(colors.shirt).lerp(new THREE.Color(0xffffff), 0.45);
  m.shirtTrim.color.copy(shade(colors.shirt, 0.86));
  m.skirt.color.setHex(colors.pantsOrSkirt);
  m.skirt.sheenColor.setHex(colors.pantsOrSkirt).lerp(new THREE.Color(0xffffff), 0.4);
  if (colors.shorts !== undefined) m.shorts.color.setHex(colors.shorts);
  if (colors.belt !== undefined) m.belt.color.setHex(colors.belt);
  m.shoe.color.setHex(colors.shoes);
  m.sole.color.copy(shade(colors.shoes, 0.86));
  m.shoeInner.color.copy(shade(colors.shoes, 0.7));
  if (colors.accent !== undefined) {
    m.accent.color.setHex(colors.accent);
    m.accent.sheenColor.setHex(colors.accent).lerp(new THREE.Color(0xffffff), 0.35);
  }
}

// Kedip mata deterministik (tiap karakter diberi offset berbeda agar tidak serempak)
export function updateNaturalBlink(rig: NaturalCharacterRig, elapsedTime: number, offset = 0): void {
  const t = (elapsedTime + offset) % 3.7;
  const k = t < 0.14 ? Math.abs(Math.cos((t / 0.14) * Math.PI)) : 1;
  const sy = Math.max(0.1, k);
  for (const e of rig.eyes) e.scale.y = sy;
}

export type NaturalExpression = 'neutral' | 'happy' | 'excited' | 'worried' | 'focused' | 'relaxed';

export function setNaturalExpression(
  rig: NaturalCharacterRig,
  expr: NaturalExpression,
  elapsedTime: number,
  offset = 0,
): void {
  const t = (elapsedTime + offset) % 3.7;
  const blink = t < 0.13 ? Math.max(0.1, Math.abs(Math.cos((t / 0.13) * Math.PI))) : 1;
  let eyeScaleX = 1.0;
  let eyeScaleY = 1.0;
  let smileScaleX = 1.0;
  let smileScaleY = 1.0;
  let smileRotZ = 0;
  let openVisible = false;
  let openScaleX = 1.0;
  let openScaleY = 1.0;

  switch (expr) {
    case 'happy':
      eyeScaleX = 1.08;
      eyeScaleY = 0.86;
      smileScaleX = 1.18;
      smileScaleY = 1.15;
      break;
    case 'excited':
      eyeScaleX = 1.12;
      eyeScaleY = 0.78;
      openVisible = true;
      openScaleX = 1.16;
      openScaleY = 1.18;
      break;
    case 'worried':
      eyeScaleX = 1.06;
      eyeScaleY = 1.18;
      smileScaleX = 0.82;
      smileScaleY = -0.65;
      break;
    case 'focused':
      eyeScaleX = 1.0;
      eyeScaleY = 0.82;
      smileScaleX = 0.78;
      smileScaleY = 0.55;
      smileRotZ = 0.06;
      break;
    case 'relaxed':
      eyeScaleX = 1.04;
      eyeScaleY = 0.62;
      smileScaleX = 1.06;
      smileScaleY = 0.92;
      break;
    default:
      break;
  }

  for (const e of rig.eyes) {
    e.scale.x = eyeScaleX;
    e.scale.y = Math.max(0.1, eyeScaleY * blink);
  }
  if (rig.mouthOpen && rig.mouthSmile) {
    rig.mouthOpen.visible = openVisible;
    rig.mouthOpen.scale.set(openScaleX, openScaleY, 1);
    rig.mouthSmile.visible = !openVisible;
    rig.mouthSmile.scale.set(smileScaleX, smileScaleY, 1);
    rig.mouthSmile.rotation.z = smileRotZ;
  }
}

export type NaturalCharacterMood =
  | 'idle'
  | 'walk'
  | 'wave'
  | 'stretch'
  | 'crouch'
  | 'sit'
  | 'swim'
  | 'dive'
  | 'surf'
  | 'shelter'
  | 'chat';

export function updateNaturalCharacterAnimation(
  rig: NaturalCharacterRig,
  elapsedTime: number,
  moveSpeed: number, // 0 saat diam (idle), > 0 saat berjalan
  mood: NaturalCharacterMood = 'idle',
): void {
  const blinkOffset = (rig.root.id % 7) * 0.53;
  const chatTalk = mood === 'chat' && Math.sin(elapsedTime * 7.2 + blinkOffset * 2) > 0.12;
  const expr: NaturalExpression =
    mood === 'wave' || mood === 'stretch' || mood === 'surf'
      ? 'excited'
      : chatTalk
        ? 'happy'
        : mood === 'shelter'
          ? 'worried'
          : mood === 'crouch' || mood === 'dive'
            ? 'focused'
            : mood === 'sit'
              ? 'relaxed'
              : mood === 'chat'
                ? 'happy'
                : 'neutral';
  setNaturalExpression(rig, expr, elapsedTime, blinkOffset);

  if (mood === 'dive') {
    // --- MODE MENYELAM (streamlined underwater glide + gentle breaststroke kick) ---
    const glide = elapsedTime * 3.4 + blinkOffset;
    const kick = elapsedTime * 7.2 + blinkOffset;
    rig.body.position.y = THREE.MathUtils.lerp(rig.body.position.y, BODY_Y - 0.16 + Math.sin(glide) * 0.025, 0.12);
    rig.leftLegPivot.position.y = rig.body.position.y;
    rig.rightLegPivot.position.y = rig.body.position.y;
    rig.body.rotation.x = THREE.MathUtils.lerp(rig.body.rotation.x, 1.38 + Math.sin(glide * 0.7) * 0.08, 0.12);
    rig.body.rotation.y = THREE.MathUtils.lerp(rig.body.rotation.y, 0, 0.12);
    rig.body.rotation.z = THREE.MathUtils.lerp(rig.body.rotation.z, Math.sin(glide * 0.5) * 0.12, 0.12);
    rig.head.rotation.x = -0.58 + Math.sin(glide) * 0.08;
    rig.head.rotation.y = Math.sin(glide * 0.6) * 0.14;
    const sweep = Math.sin(glide);
    rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.x, -2.2 + sweep * 0.45, 0.16);
    rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.x, -2.2 + sweep * 0.45, 0.16);
    rig.leftArmPivot.rotation.z = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.z, -0.35 - Math.max(0, -sweep) * 0.62, 0.16);
    rig.rightArmPivot.rotation.z = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.z, 0.35 + Math.max(0, -sweep) * 0.62, 0.16);
    rig.leftForearmPivot.rotation.x = -0.3 - Math.max(0, -sweep) * 0.35;
    rig.rightForearmPivot.rotation.x = -0.3 - Math.max(0, -sweep) * 0.35;
    rig.leftLegPivot.rotation.x = Math.sin(kick) * 0.32;
    rig.rightLegPivot.rotation.x = -Math.sin(kick) * 0.32;
    rig.leftShinPivot.rotation.x = 0.24 + Math.max(0, Math.cos(kick)) * 0.28;
    rig.rightShinPivot.rotation.x = 0.24 + Math.max(0, -Math.cos(kick)) * 0.28;
    rig.leftFootPivot.rotation.x = THREE.MathUtils.lerp(rig.leftFootPivot.rotation.x, 0.45, 0.12);
    rig.rightFootPivot.rotation.x = THREE.MathUtils.lerp(rig.rightFootPivot.rotation.x, 0.45, 0.12);
    if (rig.hairTail) {
      rig.hairTail.rotation.x = 0.72 + Math.sin(glide) * 0.18;
      rig.hairTail.rotation.z = Math.sin(kick * 0.5) * 0.16;
    }
    return;
  }

  if (mood === 'swim') {
    // --- MODE BERENANG (freestyle stroke with natural shoulder roll) ---
    const stroke = elapsedTime * 4.4 + blinkOffset;
    const kick = elapsedTime * 9.0 + blinkOffset;
    rig.body.position.y = THREE.MathUtils.lerp(rig.body.position.y, BODY_Y - 0.12 + Math.sin(stroke) * 0.032, 0.12);
    rig.leftLegPivot.position.y = rig.body.position.y;
    rig.rightLegPivot.position.y = rig.body.position.y;
    rig.body.rotation.x = THREE.MathUtils.lerp(rig.body.rotation.x, 1.06 + Math.sin(stroke * 0.5) * 0.06, 0.12);
    rig.body.rotation.y = THREE.MathUtils.lerp(rig.body.rotation.y, 0, 0.12);
    rig.body.rotation.z = THREE.MathUtils.lerp(rig.body.rotation.z, Math.sin(stroke) * 0.18, 0.12);
    rig.head.rotation.x = -0.82;
    rig.head.rotation.y = Math.sin(stroke) * 0.22;
    rig.leftArmPivot.rotation.x = -Math.PI * 0.5 + Math.sin(stroke) * 1.18;
    rig.rightArmPivot.rotation.x = -Math.PI * 0.5 - Math.sin(stroke) * 1.18;
    rig.leftArmPivot.rotation.z = -0.35 + Math.cos(stroke) * 0.28;
    rig.rightArmPivot.rotation.z = 0.35 - Math.cos(stroke) * 0.28;
    rig.leftForearmPivot.rotation.x = -0.45 - Math.max(0, Math.sin(stroke)) * 0.38;
    rig.rightForearmPivot.rotation.x = -0.45 - Math.max(0, -Math.sin(stroke)) * 0.38;
    rig.leftLegPivot.rotation.x = Math.sin(kick) * 0.42;
    rig.rightLegPivot.rotation.x = -Math.sin(kick) * 0.42;
    rig.leftShinPivot.rotation.x = 0.28 + Math.max(0, Math.cos(kick)) * 0.32;
    rig.rightShinPivot.rotation.x = 0.28 + Math.max(0, -Math.cos(kick)) * 0.32;
    rig.leftFootPivot.rotation.x = THREE.MathUtils.lerp(rig.leftFootPivot.rotation.x, 0.4, 0.12);
    rig.rightFootPivot.rotation.x = THREE.MathUtils.lerp(rig.rightFootPivot.rotation.x, 0.4, 0.12);
    if (rig.hairTail) {
      rig.hairTail.rotation.x = 0.5 + Math.sin(stroke) * 0.2;
      rig.hairTail.rotation.z = Math.sin(stroke) * 0.22;
    }
    return;
  }

  if (mood === 'surf') {
    // --- MODE BERSELANCAR DINAMIS (stance miring, lutut pegas menapak papan, twist bahu & ayunan tangan carve) ---
    const t = elapsedTime + blinkOffset;
    const carve = Math.sin(t * 1.85) * 0.72 + Math.sin(t * 3.1 + 0.7) * 0.28;
    const pump = Math.sin(t * 3.6 + 0.4);
    const kneeFlex = 0.48 + Math.max(0, pump) * 0.22;

    rig.body.position.y = THREE.MathUtils.lerp(
      rig.body.position.y,
      BODY_Y - 0.11 - Math.max(0, pump) * 0.035 + Math.abs(carve) * 0.014,
      0.16,
    );
    rig.leftLegPivot.position.y = rig.body.position.y;
    rig.rightLegPivot.position.y = rig.body.position.y;
    // Sideways athletic surfer stance with fluid carve twist & lean
    rig.body.rotation.y = THREE.MathUtils.lerp(rig.body.rotation.y, 0.74 + carve * 0.26, 0.15);
    rig.body.rotation.x = THREE.MathUtils.lerp(rig.body.rotation.x, 0.2 + Math.max(0, pump) * 0.08, 0.15);
    rig.body.rotation.z = THREE.MathUtils.lerp(rig.body.rotation.z, carve * 0.24, 0.15);

    // Head looks forward toward the wave direction while carving
    rig.head.rotation.y = THREE.MathUtils.lerp(rig.head.rotation.y, -0.58 - carve * 0.16, 0.18);
    rig.head.rotation.x = -0.14 - Math.max(0, pump) * 0.05;
    rig.head.rotation.z = -carve * 0.1;

    // Asymmetric balance arms: lead arm reaches forward, trailing arm sweeps low near the water
    rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.x, -0.62 - carve * 0.35, 0.18);
    rig.leftArmPivot.rotation.z = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.z, -1.12 + carve * 0.28, 0.18);
    rig.leftForearmPivot.rotation.x = -0.35 - Math.abs(carve) * 0.22;

    rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.x, 0.28 + carve * 0.42, 0.18);
    rig.rightArmPivot.rotation.z = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.z, 1.05 + carve * 0.32, 0.18);
    rig.rightForearmPivot.rotation.x = -0.28 - Math.max(0, -carve) * 0.28;

    // Wide staggered athletic knees absorbing the wave chop
    rig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(rig.leftLegPivot.rotation.x, -kneeFlex - 0.16, 0.16);
    rig.leftLegPivot.rotation.z = THREE.MathUtils.lerp(rig.leftLegPivot.rotation.z, -0.22, 0.14);
    rig.leftShinPivot.rotation.x = THREE.MathUtils.lerp(rig.leftShinPivot.rotation.x, kneeFlex * 1.45, 0.16);
    rig.leftFootPivot.rotation.x = THREE.MathUtils.lerp(rig.leftFootPivot.rotation.x, -kneeFlex * 0.35, 0.16);

    rig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(rig.rightLegPivot.rotation.x, -kneeFlex + 0.18, 0.16);
    rig.rightLegPivot.rotation.z = THREE.MathUtils.lerp(rig.rightLegPivot.rotation.z, 0.22, 0.14);
    rig.rightShinPivot.rotation.x = THREE.MathUtils.lerp(rig.rightShinPivot.rotation.x, kneeFlex * 1.32, 0.16);
    rig.rightFootPivot.rotation.x = THREE.MathUtils.lerp(rig.rightFootPivot.rotation.x, -kneeFlex * 0.35, 0.16);

    if (rig.hairTail) {
      rig.hairTail.rotation.x = 0.45 + Math.abs(carve) * 0.24;
      rig.hairTail.rotation.z = -carve * 0.36;
    }
    return;
  }

  // Smoothly return body yaw and leg abduction to neutral when leaving surf stance
  rig.body.rotation.y = THREE.MathUtils.lerp(rig.body.rotation.y, 0, 0.14);
  rig.leftLegPivot.rotation.z = THREE.MathUtils.lerp(rig.leftLegPivot.rotation.z, 0, 0.14);
  rig.rightLegPivot.rotation.z = THREE.MathUtils.lerp(rig.rightLegPivot.rotation.z, 0, 0.14);
  rig.head.rotation.z = THREE.MathUtils.lerp(rig.head.rotation.z, 0, 0.14);

  const standY = BODY_Y - 0.045;

  if (moveSpeed < 0.05) {
    // --- MODE IDLE / EKSPRESI ALAMI (SAPAAN, NGOBROL, REGANG, DUDUK, JONGKOK, BERTEDUH) ---
    const breath = Math.sin(elapsedTime * 2.2);
    rig.body.scale.set(1 + breath * 0.014, 1, 1 + breath * 0.014);
    rig.body.rotation.z = THREE.MathUtils.lerp(rig.body.rotation.z, 0, 0.12);
    rig.body.rotation.x = THREE.MathUtils.lerp(rig.body.rotation.x, mood === 'shelter' ? 0.12 : 0, 0.12);

    if (mood === 'chat') {
      const g = elapsedTime * 2.8 + blinkOffset;
      const g2 = elapsedTime * 4.1 + blinkOffset;
      rig.body.position.y = THREE.MathUtils.lerp(rig.body.position.y, standY + Math.abs(Math.sin(g)) * 0.008, 0.14);
      rig.head.rotation.x = Math.sin(g2 * 0.7) * 0.09;
      rig.head.rotation.y = Math.sin(g * 0.85) * 0.16;
      rig.head.rotation.z = Math.sin(g * 0.6) * 0.07;
      rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.x, -0.78 + Math.sin(g2) * 0.28, 0.16);
      rig.rightArmPivot.rotation.z = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.z, 0.22 + Math.cos(g) * 0.18, 0.16);
      rig.rightForearmPivot.rotation.x = -0.72 + Math.sin(g2 + 0.5) * 0.34;
      rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.x, -0.58 - Math.sin(g) * 0.24, 0.16);
      rig.leftArmPivot.rotation.z = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.z, -0.18 - Math.cos(g2 * 0.6) * 0.12, 0.16);
      rig.leftForearmPivot.rotation.x = -0.68 - Math.cos(g) * 0.28;
      rig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(rig.leftLegPivot.rotation.x, 0, 0.14);
      rig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(rig.rightLegPivot.rotation.x, 0, 0.14);
      rig.leftShinPivot.rotation.x = THREE.MathUtils.lerp(rig.leftShinPivot.rotation.x, 0, 0.14);
      rig.rightShinPivot.rotation.x = THREE.MathUtils.lerp(rig.rightShinPivot.rotation.x, 0, 0.14);
      rig.leftFootPivot.rotation.x = THREE.MathUtils.lerp(rig.leftFootPivot.rotation.x, 0, 0.14);
      rig.rightFootPivot.rotation.x = THREE.MathUtils.lerp(rig.rightFootPivot.rotation.x, 0, 0.14);
    } else if (mood === 'wave') {
      rig.body.position.y = THREE.MathUtils.lerp(rig.body.position.y, standY + Math.abs(Math.sin(elapsedTime * 5.0)) * 0.012, 0.16);
      rig.head.rotation.y = Math.sin(elapsedTime * 1.8) * 0.08;
      rig.head.rotation.x = -0.05;
      rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.x, -2.55, 0.18);
      rig.rightArmPivot.rotation.z = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.z, 0.25 + Math.sin(elapsedTime * 10.2) * 0.28, 0.24);
      rig.rightForearmPivot.rotation.x = THREE.MathUtils.lerp(rig.rightForearmPivot.rotation.x, -0.55, 0.2);
      rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.x, 0.08, 0.14);
      rig.leftArmPivot.rotation.z = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.z, -0.08, 0.14);
      rig.leftForearmPivot.rotation.x = -0.22;
      rig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(rig.leftLegPivot.rotation.x, 0, 0.14);
      rig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(rig.rightLegPivot.rotation.x, 0, 0.14);
      rig.leftShinPivot.rotation.x = THREE.MathUtils.lerp(rig.leftShinPivot.rotation.x, 0, 0.14);
      rig.rightShinPivot.rotation.x = THREE.MathUtils.lerp(rig.rightShinPivot.rotation.x, 0, 0.14);
      rig.leftFootPivot.rotation.x = THREE.MathUtils.lerp(rig.leftFootPivot.rotation.x, 0, 0.14);
      rig.rightFootPivot.rotation.x = THREE.MathUtils.lerp(rig.rightFootPivot.rotation.x, 0, 0.14);
    } else if (mood === 'shelter') {
      rig.body.position.y = THREE.MathUtils.lerp(rig.body.position.y, BODY_Y - 0.068, 0.14);
      rig.head.rotation.x = 0.14;
      rig.head.rotation.y = Math.sin(elapsedTime * 1.1) * 0.18;
      rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.x, -1.95, 0.14);
      rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.x, -1.95, 0.14);
      rig.leftArmPivot.rotation.z = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.z, 0.26, 0.14);
      rig.rightArmPivot.rotation.z = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.z, -0.26, 0.14);
      rig.leftForearmPivot.rotation.x = -1.0;
      rig.rightForearmPivot.rotation.x = -1.0;
      rig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(rig.leftLegPivot.rotation.x, -0.18, 0.14);
      rig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(rig.rightLegPivot.rotation.x, -0.18, 0.14);
      rig.leftShinPivot.rotation.x = THREE.MathUtils.lerp(rig.leftShinPivot.rotation.x, 0.28, 0.14);
      rig.rightShinPivot.rotation.x = THREE.MathUtils.lerp(rig.rightShinPivot.rotation.x, 0.28, 0.14);
      rig.leftFootPivot.rotation.x = THREE.MathUtils.lerp(rig.leftFootPivot.rotation.x, -0.1, 0.14);
      rig.rightFootPivot.rotation.x = THREE.MathUtils.lerp(rig.rightFootPivot.rotation.x, -0.1, 0.14);
    } else if (mood === 'stretch') {
      const st = Math.sin(elapsedTime * 1.7);
      rig.body.position.y = THREE.MathUtils.lerp(rig.body.position.y, standY + 0.012 + st * 0.008, 0.12);
      rig.body.rotation.x = -0.07 * Math.max(0, st);
      rig.head.rotation.x = -0.16;
      rig.head.rotation.y = Math.sin(elapsedTime * 0.9) * 0.1;
      rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.x, -2.75, 0.12);
      rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.x, -2.75, 0.12);
      rig.leftArmPivot.rotation.z = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.z, -0.24, 0.12);
      rig.rightArmPivot.rotation.z = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.z, 0.24, 0.12);
      rig.leftForearmPivot.rotation.x = -0.2;
      rig.rightForearmPivot.rotation.x = -0.2;
      rig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(rig.leftLegPivot.rotation.x, 0, 0.14);
      rig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(rig.rightLegPivot.rotation.x, 0, 0.14);
      rig.leftShinPivot.rotation.x = THREE.MathUtils.lerp(rig.leftShinPivot.rotation.x, 0, 0.14);
      rig.rightShinPivot.rotation.x = THREE.MathUtils.lerp(rig.rightShinPivot.rotation.x, 0, 0.14);
      rig.leftFootPivot.rotation.x = THREE.MathUtils.lerp(rig.leftFootPivot.rotation.x, 0, 0.14);
      rig.rightFootPivot.rotation.x = THREE.MathUtils.lerp(rig.rightFootPivot.rotation.x, 0, 0.14);
    } else if (mood === 'crouch') {
      rig.body.position.y = THREE.MathUtils.lerp(rig.body.position.y, BODY_Y - 0.165, 0.14);
      rig.body.rotation.x = THREE.MathUtils.lerp(rig.body.rotation.x, 0.28, 0.14);
      rig.head.rotation.x = 0.2;
      rig.head.rotation.y = Math.sin(elapsedTime * 1.4) * 0.2;
      rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.x, -0.82, 0.14);
      rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.x, -0.92 + Math.sin(elapsedTime * 3.2) * 0.18, 0.14);
      rig.rightArmPivot.rotation.z = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.z, 0, 0.14);
      rig.leftArmPivot.rotation.z = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.z, 0, 0.14);
      rig.leftForearmPivot.rotation.x = -0.45;
      rig.rightForearmPivot.rotation.x = -0.5;
      rig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(rig.leftLegPivot.rotation.x, -0.88, 0.14);
      rig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(rig.rightLegPivot.rotation.x, -0.88, 0.14);
      rig.leftShinPivot.rotation.x = THREE.MathUtils.lerp(rig.leftShinPivot.rotation.x, 1.24, 0.14);
      rig.rightShinPivot.rotation.x = THREE.MathUtils.lerp(rig.rightShinPivot.rotation.x, 1.24, 0.14);
      rig.leftFootPivot.rotation.x = THREE.MathUtils.lerp(rig.leftFootPivot.rotation.x, -0.36, 0.14);
      rig.rightFootPivot.rotation.x = THREE.MathUtils.lerp(rig.rightFootPivot.rotation.x, -0.36, 0.14);
    } else if (mood === 'sit') {
      // Duduk santai menapak pasir: panggul & paha rata menyentuh tanah, lengan menopang santai
      rig.body.position.y = THREE.MathUtils.lerp(rig.body.position.y, 0.088, 0.12);
      rig.body.rotation.x = THREE.MathUtils.lerp(rig.body.rotation.x, -0.06, 0.12);
      rig.head.rotation.y = Math.sin(elapsedTime * 0.52 + blinkOffset) * 0.2;
      rig.head.rotation.x = -0.04 + breath * 0.018;
      rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.x, 0.18, 0.12);
      rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.x, 0.18, 0.12);
      rig.rightArmPivot.rotation.z = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.z, 0.28, 0.12);
      rig.leftArmPivot.rotation.z = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.z, -0.28, 0.12);
      rig.leftForearmPivot.rotation.x = THREE.MathUtils.lerp(rig.leftForearmPivot.rotation.x, -0.38, 0.12);
      rig.rightForearmPivot.rotation.x = THREE.MathUtils.lerp(rig.rightForearmPivot.rotation.x, -0.38, 0.12);
      rig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(rig.leftLegPivot.rotation.x, -1.5, 0.12);
      rig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(rig.rightLegPivot.rotation.x, -1.5, 0.12);
      rig.leftShinPivot.rotation.x = THREE.MathUtils.lerp(rig.leftShinPivot.rotation.x, 0.14, 0.12);
      rig.rightShinPivot.rotation.x = THREE.MathUtils.lerp(rig.rightShinPivot.rotation.x, 0.14, 0.12);
      rig.leftFootPivot.rotation.x = THREE.MathUtils.lerp(rig.leftFootPivot.rotation.x, 0.22, 0.12);
      rig.rightFootPivot.rotation.x = THREE.MathUtils.lerp(rig.rightFootPivot.rotation.x, 0.22, 0.12);
    } else {
      rig.body.position.y = THREE.MathUtils.lerp(rig.body.position.y, standY + breath * 0.006, 0.14);
      rig.head.rotation.y = Math.sin(elapsedTime * 0.8) * 0.08;
      rig.head.rotation.x = Math.cos(elapsedTime * 1.2) * 0.03;
      rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.x, Math.sin(elapsedTime * 2.2) * 0.03, 0.14);
      rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.x, -Math.sin(elapsedTime * 2.2) * 0.03, 0.14);
      rig.leftArmPivot.rotation.z = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.z, 0, 0.12);
      rig.rightArmPivot.rotation.z = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.z, 0, 0.12);
      rig.leftForearmPivot.rotation.x = -0.18;
      rig.rightForearmPivot.rotation.x = -0.18;
      rig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(rig.leftLegPivot.rotation.x, 0, 0.14);
      rig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(rig.rightLegPivot.rotation.x, 0, 0.14);
      rig.leftShinPivot.rotation.x = THREE.MathUtils.lerp(rig.leftShinPivot.rotation.x, 0, 0.14);
      rig.rightShinPivot.rotation.x = THREE.MathUtils.lerp(rig.rightShinPivot.rotation.x, 0, 0.14);
      rig.leftFootPivot.rotation.x = THREE.MathUtils.lerp(rig.leftFootPivot.rotation.x, 0, 0.14);
      rig.rightFootPivot.rotation.x = THREE.MathUtils.lerp(rig.rightFootPivot.rotation.x, 0, 0.14);
    }

    if (rig.hairTail) {
      rig.hairTail.rotation.x = THREE.MathUtils.lerp(rig.hairTail.rotation.x, 0.12, 0.08);
      rig.hairTail.rotation.z = THREE.MathUtils.lerp(rig.hairTail.rotation.z, 0, 0.08);
    }
  } else {
    // --- MODE BERJALAN / JOGGING NATURAL (TERMASUK BERTEDUH DARI HUJAN) ---
    const isShelterJog = mood === 'shelter';
    const walkCycle = elapsedTime * (isShelterJog ? 5.2 + moveSpeed * 3.0 : 5.4 + moveSpeed * 3.6);
    const swing = Math.sin(walkCycle);

    rig.body.position.y = THREE.MathUtils.lerp(
      rig.body.position.y,
      standY + Math.abs(Math.cos(walkCycle)) * (isShelterJog ? 0.018 : 0.016),
      0.22,
    );
    rig.body.scale.set(1, 1, 1);
    rig.body.rotation.x = THREE.MathUtils.lerp(rig.body.rotation.x, isShelterJog ? 0.14 : 0.04, 0.12);
    rig.body.rotation.z = swing * 0.032;

    rig.leftLegPivot.rotation.x = swing * (isShelterJog ? 0.56 : 0.52);
    rig.rightLegPivot.rotation.x = -swing * (isShelterJog ? 0.56 : 0.52);
    rig.leftShinPivot.rotation.x = Math.max(0, -Math.cos(walkCycle)) * (isShelterJog ? 0.62 : 0.58);
    rig.rightShinPivot.rotation.x = Math.max(0, Math.cos(walkCycle)) * (isShelterJog ? 0.62 : 0.58);
    rig.leftFootPivot.rotation.x = THREE.MathUtils.lerp(rig.leftFootPivot.rotation.x, 0, 0.18);
    rig.rightFootPivot.rotation.x = THREE.MathUtils.lerp(rig.rightFootPivot.rotation.x, 0, 0.18);

    if (isShelterJog) {
      // Satu tangan melindungi kepala, satu tangan mengayun santai agar tampak natural
      rig.leftArmPivot.rotation.x = -swing * 0.42;
      rig.leftArmPivot.rotation.z = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.z, -0.08, 0.12);
      rig.leftForearmPivot.rotation.x = -0.62 - Math.max(0, swing) * 0.2;
      rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.x, -1.92, 0.14);
      rig.rightArmPivot.rotation.z = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.z, -0.24, 0.14);
      rig.rightForearmPivot.rotation.x = -0.98;
    } else {
      rig.leftArmPivot.rotation.x = -swing * 0.45;
      rig.rightArmPivot.rotation.x = swing * 0.45;
      rig.leftArmPivot.rotation.z = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.z, 0, 0.12);
      rig.rightArmPivot.rotation.z = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.z, 0, 0.12);
      rig.leftForearmPivot.rotation.x = -0.35 - Math.max(0, swing) * 0.25;
      rig.rightForearmPivot.rotation.x = -0.35 - Math.max(0, -swing) * 0.25;
    }

    if (rig.hairTail) {
      rig.hairTail.rotation.x = 0.18 + Math.abs(swing) * 0.22;
      rig.hairTail.rotation.z = swing * 0.1;
    }
  }

  // Always keep hip pivots locked to body Y so torso and legs never separate while sitting/crouching/standing!
  rig.leftLegPivot.position.y = rig.body.position.y;
  rig.rightLegPivot.position.y = rig.body.position.y;
}

export type NaturalPresetId = 'boyA' | 'boyB' | 'girlA' | 'girlB';

// Preset busana karakter chibi (dipakai NPC pantai & karakter penjelajah)
export const NATURAL_PRESETS: Record<NaturalPresetId, { colors: CharacterColors; isSkirt: boolean; outfit: CharacterOutfit }> = {
  // Kaos raglan krem lengan navy + sablon pesawat kertas, celana khaki gulung, sneakers navy
  boyA: {
    colors: { skin: 0xf5c6a2, hair: 0x6b4128, shirt: 0xf1e6cf, pantsOrSkirt: 0xc9ab7c, shoes: 0x273a5e, shorts: 0xc8a978, belt: 0x6e4024 },
    isSkirt: false,
    outfit: {
      boy: true,
      raglan: 0x2b3e63,
      planePrint: 0xf2c14e,
      rolledShorts: true,
      sneakers: { sole: 0xf6f3ec, lace: 0xffffff, sock: 0xfbfbf8 },
    },
  },
  // Kaos putih bintang teal, celana denim navy gulung, sandal kulit
  boyB: {
    colors: { skin: 0xf5c6a2, hair: 0x6b4128, shirt: 0xf7f6f2, pantsOrSkirt: 0x2c3e66, shoes: 0x9a6a3e, shorts: 0x2d4370, belt: 0x6e4024 },
    isSkirt: false,
    outfit: { boy: true, starPrint: 0x2aa39b, rolledShorts: true, sandals: true },
  },
  girlA: {
    colors: { skin: 0xf6c7a6, hair: 0x6a3b28, shirt: 0xe8655c, pantsOrSkirt: 0x2f9e98, shoes: 0xf6f4f0, shorts: 0x1f2a44, belt: 0x6e4024, accent: 0xe4564f },
    isSkirt: true,
    outfit: {},
  },
  girlB: {
    colors: { skin: 0xf6c9a8, hair: 0x6e3f2a, shirt: 0xf8f5f0, pantsOrSkirt: 0xf27f68, shoes: 0xc79a64, shorts: 0x1f2a44, belt: 0x6e4024, accent: 0xef6f5f },
    isSkirt: true,
    outfit: { heartPrint: 0xef6f62, pleatedSkirt: true, sandals: true },
  },
};

export function createNaturalPreset(id: NaturalPresetId): NaturalCharacterRig {
  const p = NATURAL_PRESETS[id];
  return createNaturalCharacter(p.colors, p.isSkirt, p.outfit);
}

export function disposeNaturalCharacter(rig: NaturalCharacterRig): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  rig.root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      geometries.add(obj.geometry);
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => materials.add(m));
      } else {
        materials.add(obj.material);
      }
    }
  });
  geometries.forEach((g) => g.dispose());
  materials.forEach((m) => m.dispose());
}
