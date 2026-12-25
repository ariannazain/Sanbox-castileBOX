import * as THREE from 'three';

export type ExplorerGender = 'male' | 'female';

export type ExplorerAction =
  | 'idle'
  | 'walk'
  | 'run'
  | 'jump'
  | 'swim'
  | 'dive'
  | 'crouch'
  | 'sit'
  | 'lie'
  | 'pickup'
  | 'wave'
  | 'clap'
  | 'dance'
  | 'cheer';

export type ExplorerItem =
  | 'none'
  | 'flashlight'
  | 'lantern'
  | 'shovel'
  | 'shell'
  | 'ball';

export interface ExplorerSnapshot {
  active: boolean;
  gender: ExplorerGender;
  action: ExplorerAction;
  item: ExplorerItem;
  cameraFollow: boolean;
  inWater: boolean;
  isDiving: boolean;
  x: number;
  y: number;
  z: number;
  pickups: number;
}

export const EXPLORER_ITEM_LABELS: Record<ExplorerItem, string> = {
  none: 'Kosong',
  flashlight: 'Senter',
  lantern: 'Lentera',
  shovel: 'Sekop',
  shell: 'Kerang',
  ball: 'Bola',
};

export const EXPLORER_ACTION_LABELS: Record<ExplorerAction, string> = {
  idle: 'Diam',
  walk: 'Jalan',
  run: 'Lari',
  jump: 'Lompat',
  swim: 'Berenang',
  dive: 'Selam',
  crouch: 'Jongkok',
  sit: 'Duduk',
  lie: 'Baring',
  pickup: 'Ambil',
  wave: 'Sapa',
  clap: 'Tepuk',
  dance: 'Joget',
  cheer: 'Sorak',
};

interface PoseTargets {
  hipsY: number;
  hipsRotX: number;
  torsoX: number;
  torsoZ: number;
  headX: number;
  headY: number;
  lArmX: number;
  lArmZ: number;
  lForeX: number;
  rArmX: number;
  rArmZ: number;
  rForeX: number;
  lLegX: number;
  lShinX: number;
  rLegX: number;
  rShinX: number;
}

const _lightWorldPos = new THREE.Vector3();
const _lightWorldDir = new THREE.Vector3();
const _lightTargetPos = new THREE.Vector3();

function makeContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    g.addColorStop(0, 'rgba(18, 22, 28, 0.55)');
    g.addColorStop(0.55, 'rgba(18, 22, 28, 0.22)');
    g.addColorStop(1, 'rgba(18, 22, 28, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBeachBallTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    const cols = ['#ef4444', '#f8fafc', '#0ea5e9', '#f8fafc', '#f59e0b', '#f8fafc'];
    const w = c.width / cols.length;
    cols.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(i * w, 0, w + 1, c.height);
    });
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class ExplorerController {
  public readonly group = new THREE.Group();
  public active = false;
  public gender: ExplorerGender = 'male';
  public item: ExplorerItem = 'none';
  public action: ExplorerAction = 'idle';
  public cameraFollow = false;

  public x = 0;
  public y = 0;
  public z = 0;
  public vy = 0;
  public yaw = 0;
  public speed = 0;
  public grounded = true;
  public inWater = false;
  public isDiving = false;
  public pickups = 0;

  private persistentPose: 'none' | 'crouch' | 'sit' | 'lie' = 'none';
  private emoteAction: ExplorerAction | null = null;
  private emoteTimer = 0;
  private animPhase = 0;
  private swimSplashAccum = 0;
  private diveBubbleAccum = 0;
  private stepDustAccum = 0;
  private waterDepth = 0;

  // Rig pivots
  private readonly rigRoot = new THREE.Group();
  private readonly hips = new THREE.Group();
  private readonly torso = new THREE.Group();
  private readonly head = new THREE.Group();
  private readonly leftArm = new THREE.Group();
  private readonly rightArm = new THREE.Group();
  private readonly leftForearm = new THREE.Group();
  private readonly rightForearm = new THREE.Group();
  private readonly leftLeg = new THREE.Group();
  private readonly rightLeg = new THREE.Group();
  private readonly leftShin = new THREE.Group();
  private readonly rightShin = new THREE.Group();
  private readonly rightHandSlot = new THREE.Group();
  private readonly shadowDisc: THREE.Mesh;

  // Gender-specific groups
  private readonly maleHair = new THREE.Group();
  private readonly femaleHair = new THREE.Group();
  private readonly ponytail = new THREE.Group();
  private readonly maleTop = new THREE.Group();
  private readonly femaleTop = new THREE.Group();
  private readonly femaleSkirtTrim = new THREE.Mesh();

  // Usable item meshes + real lights
  private readonly itemMeshes: Record<ExplorerItem, THREE.Group | null>;
  public readonly flashlightSpot: THREE.SpotLight;
  public readonly flashlightTarget = new THREE.Object3D();
  private readonly flashlightBeamMat: THREE.MeshBasicMaterial;
  public readonly lanternLight: THREE.PointLight;
  private readonly lanternCoreMat: THREE.MeshStandardMaterial;

  // Disposable resources
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly textures: THREE.Texture[] = [];

  // Pre-allocated pose scratchpad
  private readonly pose: PoseTargets = {
    hipsY: 0.72,
    hipsRotX: 0,
    torsoX: 0,
    torsoZ: 0,
    headX: 0,
    headY: 0,
    lArmX: 0,
    lArmZ: 0.14,
    lForeX: -0.15,
    rArmX: 0,
    rArmZ: -0.14,
    rForeX: -0.15,
    lLegX: 0,
    lShinX: 0,
    rLegX: 0,
    rShinX: 0,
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

    const skinMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xe6b48e, roughness: 0.78, metalness: 0.02 }),
    );
    const cheekMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xe58a82, roughness: 0.85, metalness: 0 }),
    );
    const eyeMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x1d242b, roughness: 0.18, metalness: 0.1 }),
    );
    const catchlightMat = trackMat(
      new THREE.MeshBasicMaterial({ color: 0xffffff }),
    );
    const maleHairMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x2b2019, roughness: 0.88, metalness: 0.03 }),
    );
    const femaleHairMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x47281a, roughness: 0.84, metalness: 0.04 }),
    );
    const vestMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x1c7f8c, roughness: 0.76, metalness: 0.02 }),
    );
    const shirtWhiteMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf6efe3, roughness: 0.84, metalness: 0.0 }),
    );
    const shortsNavyMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x20354e, roughness: 0.82, metalness: 0.02 }),
    );
    const tunicCoralMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd96150, roughness: 0.76, metalness: 0.02 }),
    );
    const shortsSandMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd9c2a0, roughness: 0.86, metalness: 0.0 }),
    );
    const sandalMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x7c4f31, roughness: 0.82, metalness: 0.04 }),
    );
    const brassMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xcfa24e, roughness: 0.28, metalness: 0.82 }),
    );
    const metalMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.34, metalness: 0.86 }),
    );
    const woodMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x8a5b35, roughness: 0.86, metalness: 0.02 }),
    );
    const pearlMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffd7c8,
        roughness: 0.28,
        metalness: 0.14,
        emissive: 0xffa685,
        emissiveIntensity: 0.24,
      }),
    );

    const shadowTex = trackTex(makeContactShadowTexture());
    const shadowMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.65,
      }),
    );
    this.shadowDisc = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.05, 1.05)), shadowMat);
    this.shadowDisc.rotation.x = -Math.PI / 2;
    this.shadowDisc.position.y = 0.03;
    this.group.add(this.shadowDisc);

    this.group.add(this.rigRoot);
    this.hips.position.set(0, 0.72, 0);
    this.rigRoot.add(this.hips);

    // Pelvis / Shorts
    const pelvisMesh = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.19, 0.2, 0.22, 12)),
      shortsNavyMat,
    );
    pelvisMesh.name = 'pelvis_shorts';
    pelvisMesh.castShadow = true;
    pelvisMesh.receiveShadow = true;
    this.hips.add(pelvisMesh);

    this.femaleSkirtTrim = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.2, 0.26, 0.14, 14)),
      tunicCoralMat,
    );
    this.femaleSkirtTrim.position.y = 0.04;
    this.femaleSkirtTrim.castShadow = true;
    this.hips.add(this.femaleSkirtTrim);

    // Torso pivot
    this.torso.position.set(0, 0.1, 0);
    this.hips.add(this.torso);

    const torsoCore = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.175, 0.28, 6, 12)),
      shirtWhiteMat,
    );
    torsoCore.position.y = 0.24;
    torsoCore.scale.set(1.1, 1.0, 0.78);
    torsoCore.castShadow = true;
    torsoCore.receiveShadow = true;
    this.torso.add(torsoCore);

    // Male teal coastal vest overlay
    const vestL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.15, 0.42, 0.29)), vestMat);
    vestL.position.set(-0.1, 0.24, 0);
    vestL.castShadow = true;
    this.maleTop.add(vestL);
    const vestR = vestL.clone();
    vestR.position.x = 0.1;
    this.maleTop.add(vestR);
    const vestBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.42, 0.12)), vestMat);
    vestBack.position.set(0, 0.24, -0.09);
    vestBack.castShadow = true;
    this.maleTop.add(vestBack);
    const strap = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.15, 0.022, 6, 14)), brassMat);
    strap.position.set(0.05, 0.22, 0.15);
    strap.scale.set(0.45, 0.45, 0.45);
    this.maleTop.add(strap);
    this.torso.add(this.maleTop);

    // Female coral coastal wrap tunic + shell pendant
    const tunicBody = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.185, 0.215, 0.4, 14)),
      tunicCoralMat,
    );
    tunicBody.scale.set(1.06, 1.0, 0.78);
    tunicBody.position.y = 0.22;
    tunicBody.castShadow = true;
    this.femaleTop.add(tunicBody);
    const sash = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.175, 0.026, 8, 16)), shortsSandMat);
    sash.rotation.x = Math.PI / 2;
    sash.scale.set(1.06, 0.78, 1.0);
    sash.position.y = 0.08;
    this.femaleTop.add(sash);
    const pendant = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.042, 0)), pearlMat);
    pendant.position.set(0, 0.34, 0.155);
    this.femaleTop.add(pendant);
    this.torso.add(this.femaleTop);

    // Neck & Head
    const neck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.068, 0.078, 0.12, 10)), skinMat);
    neck.position.y = 0.48;
    this.torso.add(neck);

    this.head.position.set(0, 0.56, 0);
    this.torso.add(this.head);

    const skull = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.22, 18, 16)), skinMat);
    skull.position.y = 0.16;
    skull.scale.set(1.0, 1.05, 0.96);
    skull.castShadow = true;
    skull.receiveShadow = true;
    this.head.add(skull);

    // Ears
    const earGeo = trackGeo(new THREE.SphereGeometry(0.048, 8, 8));
    for (const sx of [-0.215, 0.215]) {
      const ear = new THREE.Mesh(earGeo, skinMat);
      ear.position.set(sx, 0.15, -0.01);
      ear.scale.set(0.55, 1.0, 0.8);
      this.head.add(ear);
    }

    // Expressive face (+Z is forward)
    const eyeGeo = trackGeo(new THREE.SphereGeometry(0.032, 10, 10));
    const glintGeo = trackGeo(new THREE.SphereGeometry(0.011, 6, 6));
    const cheekGeo = trackGeo(new THREE.SphereGeometry(0.036, 8, 8));
    for (const sx of [-0.076, 0.076]) {
      const eye = new THREE.Mesh(eyeGeo, eyeMat);
      eye.position.set(sx, 0.17, 0.185);
      eye.scale.set(0.85, 1.15, 0.55);
      this.head.add(eye);
      const glint = new THREE.Mesh(glintGeo, catchlightMat);
      glint.position.set(sx + 0.01, 0.185, 0.205);
      this.head.add(glint);
      const cheek = new THREE.Mesh(cheekGeo, cheekMat);
      cheek.position.set(sx * 1.48, 0.11, 0.165);
      cheek.scale.set(1.0, 0.58, 0.35);
      this.head.add(cheek);
    }
    const nose = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.025, 8, 8)), skinMat);
    nose.position.set(0, 0.13, 0.218);
    this.head.add(nose);
    const smile = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.044, 0.0085, 6, 12, Math.PI)),
      maleHairMat,
    );
    smile.position.set(0, 0.095, 0.194);
    smile.rotation.z = Math.PI;
    this.head.add(smile);

    // Male short spiky coastal hair
    const mCap = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.232, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58)),
      maleHairMat,
    );
    mCap.position.y = 0.175;
    mCap.castShadow = true;
    this.maleHair.add(mCap);
    for (let i = 0; i < 6; i++) {
      const spike = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.075, 0.14, 6)), maleHairMat);
      const ang = -0.7 + i * 0.28;
      spike.position.set(Math.sin(ang) * 0.11, 0.37, Math.cos(ang) * 0.11 - 0.02);
      spike.rotation.set(0.32, ang, -Math.sin(ang) * 0.25);
      spike.castShadow = true;
      this.maleHair.add(spike);
    }
    this.head.add(this.maleHair);

    // Female bob hair + flowing ponytail with coral hairband
    const fCap = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.238, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62)),
      femaleHairMat,
    );
    fCap.position.y = 0.175;
    fCap.castShadow = true;
    this.femaleHair.add(fCap);
    // Side bangs framing face
    for (const sx of [-0.15, 0.15]) {
      const bang = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.048, 0.14, 4, 8)), femaleHairMat);
      bang.position.set(sx, 0.14, 0.12);
      bang.rotation.z = sx > 0 ? -0.18 : 0.18;
      this.femaleHair.add(bang);
    }
    const hairBand = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.068, 0.024, 8, 12)), tunicCoralMat);
    hairBand.position.set(0, 0.22, -0.22);
    this.femaleHair.add(hairBand);

    this.ponytail.position.set(0, 0.22, -0.23);
    const tailUpper = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.072, 0.24, 5, 10)), femaleHairMat);
    tailUpper.position.set(0, -0.14, -0.07);
    tailUpper.rotation.x = 0.36;
    tailUpper.castShadow = true;
    this.ponytail.add(tailUpper);
    const tailTip = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.068, 0.16, 8)), femaleHairMat);
    tailTip.position.set(0, -0.32, -0.12);
    tailTip.rotation.x = Math.PI + 0.22;
    this.ponytail.add(tailTip);
    this.femaleHair.add(this.ponytail);
    this.head.add(this.femaleHair);

    // Arms
    const upperArmGeo = trackGeo(new THREE.CapsuleGeometry(0.056, 0.18, 4, 8));
    const foreArmGeo = trackGeo(new THREE.CapsuleGeometry(0.048, 0.17, 4, 8));
    const handGeo = trackGeo(new THREE.SphereGeometry(0.052, 8, 8));

    this.leftArm.position.set(-0.25, 0.39, 0);
    const lUA = new THREE.Mesh(upperArmGeo, skinMat);
    lUA.position.y = -0.11;
    lUA.castShadow = true;
    this.leftArm.add(lUA);
    this.leftForearm.position.set(0, -0.23, 0);
    const lFA = new THREE.Mesh(foreArmGeo, skinMat);
    lFA.position.y = -0.11;
    lFA.castShadow = true;
    this.leftForearm.add(lFA);
    const lHand = new THREE.Mesh(handGeo, skinMat);
    lHand.position.y = -0.23;
    this.leftForearm.add(lHand);
    this.leftArm.add(this.leftForearm);
    this.torso.add(this.leftArm);

    this.rightArm.position.set(0.25, 0.39, 0);
    const rUA = new THREE.Mesh(upperArmGeo, skinMat);
    rUA.position.y = -0.11;
    rUA.castShadow = true;
    this.rightArm.add(rUA);
    this.rightForearm.position.set(0, -0.23, 0);
    const rFA = new THREE.Mesh(foreArmGeo, skinMat);
    rFA.position.y = -0.11;
    rFA.castShadow = true;
    this.rightForearm.add(rFA);
    const rHand = new THREE.Mesh(handGeo, skinMat);
    rHand.position.y = -0.23;
    this.rightForearm.add(rHand);
    this.rightHandSlot.position.set(0, -0.25, 0.04);
    this.rightForearm.add(this.rightHandSlot);
    this.rightArm.add(this.rightForearm);
    this.torso.add(this.rightArm);

    // Legs & Sandals
    const thighGeo = trackGeo(new THREE.CapsuleGeometry(0.072, 0.2, 4, 8));
    const shinGeo = trackGeo(new THREE.CapsuleGeometry(0.06, 0.2, 4, 8));
    const footGeo = trackGeo(new THREE.BoxGeometry(0.11, 0.06, 0.22));
    const strapGeo = trackGeo(new THREE.BoxGeometry(0.115, 0.025, 0.08));

    this.leftLeg.position.set(-0.105, -0.04, 0);
    const lThigh = new THREE.Mesh(thighGeo, skinMat);
    lThigh.position.y = -0.14;
    lThigh.castShadow = true;
    this.leftLeg.add(lThigh);
    this.leftShin.position.set(0, -0.29, 0);
    const lShinMesh = new THREE.Mesh(shinGeo, skinMat);
    lShinMesh.position.y = -0.14;
    lShinMesh.castShadow = true;
    this.leftShin.add(lShinMesh);
    const lFoot = new THREE.Mesh(footGeo, sandalMat);
    lFoot.position.set(0, -0.31, 0.05);
    lFoot.castShadow = true;
    this.leftShin.add(lFoot);
    const lStrap = new THREE.Mesh(strapGeo, shortsSandMat);
    lStrap.position.set(0, -0.275, 0.06);
    this.leftShin.add(lStrap);
    this.leftLeg.add(this.leftShin);
    this.hips.add(this.leftLeg);

    this.rightLeg.position.set(0.105, -0.04, 0);
    const rThigh = new THREE.Mesh(thighGeo, skinMat);
    rThigh.position.y = -0.14;
    rThigh.castShadow = true;
    this.rightLeg.add(rThigh);
    this.rightShin.position.set(0, -0.29, 0);
    const rShinMesh = new THREE.Mesh(shinGeo, skinMat);
    rShinMesh.position.y = -0.14;
    rShinMesh.castShadow = true;
    this.rightShin.add(rShinMesh);
    const rFoot = new THREE.Mesh(footGeo, sandalMat);
    rFoot.position.set(0, -0.31, 0.05);
    rFoot.castShadow = true;
    this.rightShin.add(rFoot);
    const rStrap = new THREE.Mesh(strapGeo, shortsSandMat);
    rStrap.position.set(0, -0.275, 0.06);
    this.rightShin.add(rStrap);
    this.rightLeg.add(this.rightShin);
    this.hips.add(this.rightLeg);

    // ── Build Usable Hand Items ──
    // 1. Flashlight (Senter)
    const flashGroup = new THREE.Group();
    const flBody = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.042, 0.036, 0.24, 12)), metalMat);
    flBody.rotation.x = Math.PI / 2;
    flBody.position.z = 0.08;
    flashGroup.add(flBody);
    const flHead = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.068, 0.042, 0.08, 14)), brassMat);
    flHead.rotation.x = Math.PI / 2;
    flHead.position.z = 0.22;
    flashGroup.add(flHead);
    const flLensMat = trackMat(
      new THREE.MeshBasicMaterial({ color: 0xfff3c4 }),
    );
    const flLens = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.058, 14)), flLensMat);
    flLens.position.z = 0.262;
    flashGroup.add(flLens);
    // Volumetric light cone
    this.flashlightBeamMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xffe8a3,
        transparent: true,
        opacity: 0.16,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    const beamCone = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(1.15, 5.2, 16, 1, true)),
      this.flashlightBeamMat,
    );
    beamCone.rotation.x = -Math.PI / 2;
    beamCone.position.z = 2.86;
    flashGroup.add(beamCone);

    this.flashlightSpot = new THREE.SpotLight(0xffe8a6, 0, 18, Math.PI * 0.2, 0.45, 1.3);
    this.flashlightSpot.position.set(0, 0, 0.27);
    this.flashlightTarget.position.set(0, -0.35, 6.0);
    flashGroup.add(this.flashlightSpot);
    flashGroup.add(this.flashlightTarget);
    this.flashlightSpot.target = this.flashlightTarget;
    this.rightHandSlot.add(flashGroup);

    // 2. Lantern (Lentera)
    const lanternGroup = new THREE.Group();
    const lHandle = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.08, 0.012, 6, 12, Math.PI)), brassMat);
    lHandle.position.y = 0.04;
    lanternGroup.add(lHandle);
    const lTop = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.11, 0.07, 8)), brassMat);
    lTop.position.y = -0.02;
    lanternGroup.add(lTop);
    this.lanternCoreMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffd27a,
        emissive: 0xff9f38,
        emissiveIntensity: 1.8,
        roughness: 0.22,
        metalness: 0.05,
      }),
    );
    const lCore = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.075, 0.075, 0.16, 8)), this.lanternCoreMat);
    lCore.position.y = -0.13;
    lanternGroup.add(lCore);
    const lBot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.095, 0.105, 0.04, 8)), brassMat);
    lBot.position.y = -0.22;
    lanternGroup.add(lBot);
    this.lanternLight = new THREE.PointLight(0xffa94d, 0, 12, 1.5);
    this.lanternLight.position.set(0, -0.13, 0);
    lanternGroup.add(this.lanternLight);
    this.rightHandSlot.add(lanternGroup);

    // 3. Shovel (Sekop)
    const shovelGroup = new THREE.Group();
    const shShaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.022, 0.85, 8)), woodMat);
    shShaft.position.set(0, 0.1, 0.24);
    shShaft.rotation.x = Math.PI * 0.34;
    shovelGroup.add(shShaft);
    const shGrip = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.045, 0.012, 6, 10)), tunicCoralMat);
    shGrip.position.set(0, 0.31, -0.14);
    shovelGroup.add(shGrip);
    const shBlade = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.11, 0.24, 4)), metalMat);
    shBlade.scale.set(1.0, 1.0, 0.22);
    shBlade.rotation.set(Math.PI * 0.34 + Math.PI, Math.PI / 4, 0);
    shBlade.position.set(0, -0.14, 0.64);
    shovelGroup.add(shBlade);
    this.rightHandSlot.add(shovelGroup);

    // 4. Glowing Shell (Kerang)
    const shellGroup = new THREE.Group();
    const shBody = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.11, 0.24, 12)), pearlMat);
    shBody.rotation.x = Math.PI / 2.2;
    shBody.position.set(0, 0.02, 0.1);
    shellGroup.add(shBody);
    const shLip = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.09, 10, 10)), pearlMat);
    shLip.scale.set(1.1, 0.55, 1.0);
    shLip.position.set(0, 0.0, 0.05);
    shellGroup.add(shLip);
    this.rightHandSlot.add(shellGroup);

    // 5. Striped Beach Ball (Bola)
    const ballGroup = new THREE.Group();
    const ballTex = trackTex(makeBeachBallTexture());
    const ballMat = trackMat(
      new THREE.MeshStandardMaterial({ map: ballTex, roughness: 0.34, metalness: 0.04 }),
    );
    const ballMesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.19, 16, 14)), ballMat);
    ballMesh.position.set(0, 0.06, 0.2);
    ballMesh.castShadow = true;
    ballGroup.add(ballMesh);
    this.rightHandSlot.add(ballGroup);

    this.itemMeshes = {
      none: null,
      flashlight: flashGroup,
      lantern: lanternGroup,
      shovel: shovelGroup,
      shell: shellGroup,
      ball: ballGroup,
    };

    this.setGender('male');
    this.setItem('none');
  }

  public setActive(active: boolean, spawnX?: number, spawnY?: number, spawnZ?: number): void {
    this.active = active;
    this.group.visible = active;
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
    this.maleHair.visible = !isFemale;
    this.maleTop.visible = !isFemale;
    this.femaleHair.visible = isFemale;
    this.femaleTop.visible = isFemale;
    this.femaleSkirtTrim.visible = isFemale;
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
    if (action === 'crouch' || action === 'sit' || action === 'lie') {
      this.persistentPose = this.persistentPose === action ? 'none' : action;
      this.emoteAction = null;
      this.emoteTimer = 0;
      this.action = this.persistentPose === 'none' ? 'idle' : this.persistentPose;
      return;
    }
    if (action === 'jump') {
      this.persistentPose = 'none';
      if (this.grounded || this.inWater) {
        this.vy = this.inWater ? 3.2 : 5.4;
        this.grounded = false;
        this.isDiving = false;
        this.emoteAction = 'jump';
        this.emoteTimer = 0.6;
      }
      return;
    }
    if (action === 'dive') {
      if (this.inWater) {
        this.isDiving = !this.isDiving;
        this.action = this.isDiving ? 'dive' : 'swim';
      } else {
        // Play quick joyful hop/duck when pressed on dry sand
        this.emoteAction = 'pickup';
        this.emoteTimer = 0.55;
      }
      return;
    }
    if (action === 'pickup' || action === 'wave' || action === 'clap' || action === 'dance' || action === 'cheer') {
      this.persistentPose = 'none';
      this.emoteAction = action;
      this.emoteTimer = action === 'dance' ? 2.4 : action === 'pickup' ? 0.72 : 1.55;
      this.action = action;
      return;
    }
    this.persistentPose = 'none';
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
    // Flashlight stays bright at night/sunset/fog/storm and subtly visible in daylight
    const flGain = 0.35 + darkness * 0.65;
    this.flashlightSpot.intensity = showFlash ? 16 + darkness * 34 : 0;
    this.flashlightBeamMat.opacity = showFlash ? 0.06 + darkness * 0.2 : 0;
    this.lanternLight.intensity = showLantern ? 2.0 + darkness * 5.2 : 0;
    this.lanternCoreMat.emissiveIntensity = showLantern ? 1.1 + flGain * 1.4 : 0.4;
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
    },
  ): void {
    if (!this.active) return;

    this.updateItemLightVisibility(darkness);

    const hasInput = Math.hypot(moveX, moveZ) > 0.06;
    if (hasInput && this.persistentPose !== 'none') {
      // Standing up cleanly when user walks/runs
      this.persistentPose = 'none';
    }
    if (hasInput && (this.emoteAction === 'wave' || this.emoteAction === 'clap' || this.emoteAction === 'dance')) {
      this.emoteAction = null;
      this.emoteTimer = 0;
    }

    const gY = getGroundY(this.x, this.z);
    const wY = getWaterY(this.x, this.z);
    const waterDepth = wY - gY;
    this.waterDepth = waterDepth;
    const prevInWater = this.inWater;
    this.inWater = waterDepth > 0.46;

    if (!this.inWater) {
      this.isDiving = false;
    }

    // Horizontal movement speed
    const targetSpeed = hasInput
      ? this.isDiving
        ? 2.2
        : this.inWater
          ? isRunning
            ? 3.2
            : 2.1
          : isRunning
            ? 5.0
            : 2.8
      : 0;
    this.speed = THREE.MathUtils.damp(this.speed, targetSpeed, 10, dt);

    if (hasInput) {
      const targetYaw = Math.atan2(moveX, moveZ);
      let dYaw = targetYaw - this.yaw;
      while (dYaw > Math.PI) dYaw -= Math.PI * 2;
      while (dYaw < -Math.PI) dYaw += Math.PI * 2;
      this.yaw += dYaw * Math.min(1, dt * 11);
      this.x += moveX * this.speed * dt;
      this.z += moveZ * this.speed * dt;
    }

    // Subtle ocean wave drift when wading/swimming
    if (waterDepth > 0.15) {
      const drag = Math.min(1, waterDepth * 0.85);
      this.x += wavePushX * drag * dt;
      this.z += wavePushZ * drag * dt;
    }

    // Clamp cleanly inside diorama
    const pad = 0.65;
    this.x = THREE.MathUtils.clamp(this.x, -bounds.halfW + pad, bounds.halfW - pad);
    this.z = THREE.MathUtils.clamp(this.z, bounds.minZ + pad, bounds.maxZ - pad);

    // Re-sample ground & water height at new X/Z
    const newGY = getGroundY(this.x, this.z);
    const newWY = getWaterY(this.x, this.z);
    const newDepth = newWY - newGY;

    // Splash when entering deep water
    if (!prevInWater && this.inWater) {
      callbacks.onWaterSplash?.(this.x, newWY, this.z, 0.55);
    }

    // Vertical physics: gravity on land, buoyancy in water
    if (this.inWater) {
      const floatTarget = this.isDiving
        ? Math.max(newGY + 0.18, newWY - 1.05)
        : Math.max(newGY, newWY - 0.58);
      if (this.vy > 0.2) {
        this.vy -= 12 * dt;
        this.y += this.vy * dt;
      } else {
        this.y = THREE.MathUtils.damp(this.y, floatTarget, this.isDiving ? 5 : 7, dt);
        this.vy = 0;
      }
      this.grounded = this.y <= newGY + 0.04;
      // Ripples & dive bubbles
      if (hasInput || Math.abs(wavePushZ) > 0.2) {
        this.swimSplashAccum += dt;
        if (this.swimSplashAccum > 0.26) {
          this.swimSplashAccum = 0;
          callbacks.onWaterSplash?.(this.x, newWY, this.z, this.isDiving ? 0.18 : 0.34);
        }
      }
      if (this.isDiving) {
        this.diveBubbleAccum += dt;
        if (this.diveBubbleAccum > 0.22) {
          this.diveBubbleAccum = 0;
          callbacks.onDiveBubble?.(this.x, this.y + 0.9, this.z);
        }
      }
    } else {
      this.vy -= 15.5 * dt;
      this.y += this.vy * dt;
      if (this.y <= newGY) {
        if (!this.grounded && this.vy < -2.2) {
          callbacks.onStepDust?.(this.x, newGY + 0.04, this.z);
        }
        this.y = newGY;
        this.vy = 0;
        this.grounded = true;
      }
      if (this.grounded && hasInput && newDepth < 0.08) {
        this.stepDustAccum += dt * (isRunning ? 1.8 : 1.0);
        if (this.stepDustAccum > 0.32) {
          this.stepDustAccum = 0;
          callbacks.onStepDust?.(this.x, newGY + 0.03, this.z);
        }
      } else if (this.grounded && hasInput && newDepth >= 0.08) {
        this.stepDustAccum += dt;
        if (this.stepDustAccum > 0.28) {
          this.stepDustAccum = 0;
          callbacks.onWaterSplash?.(this.x, newWY, this.z, 0.22);
        }
      }
    }

    // Update emote timer
    if (this.emoteTimer > 0) {
      this.emoteTimer -= dt;
      if (this.emoteTimer <= 0) {
        this.emoteAction = null;
        this.emoteTimer = 0;
      }
    }

    // Resolve current logical action
    if (this.emoteAction) {
      this.action = this.emoteAction;
    } else if (this.isDiving) {
      this.action = 'dive';
    } else if (this.inWater && this.grounded === false) {
      this.action = 'swim';
    } else if (this.inWater && newDepth > 0.52) {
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

    // Advance animation phase & compute pose targets
    const phaseRate =
      this.action === 'run'
        ? 11.5
        : this.action === 'walk'
          ? 7.2
          : this.action === 'swim'
            ? 5.2
            : this.action === 'dive'
              ? 4.4
              : this.action === 'dance'
                ? 8.5
                : 2.8;
    this.animPhase += dt * phaseRate;
    const t = this.animPhase;
    const s = Math.sin(t);
    const c = Math.cos(t);

    const p = this.pose;
    p.hipsY = 0.72;
    p.hipsRotX = 0;
    p.torsoX = 0;
    p.torsoZ = 0;
    p.headX = 0;
    p.headY = 0;
    p.lArmX = s * 0.04;
    p.lArmZ = 0.14;
    p.lForeX = -0.14;
    p.rArmX = -s * 0.04;
    p.rArmZ = -0.14;
    p.rForeX = -0.14;
    p.lLegX = 0;
    p.lShinX = 0;
    p.rLegX = 0;
    p.rShinX = 0;

    if (this.action === 'idle') {
      p.hipsY = 0.72 + s * 0.015;
      p.torsoX = 0.02 + c * 0.015;
    } else if (this.action === 'walk') {
      p.hipsY = 0.72 + Math.abs(c) * 0.035;
      p.torsoX = 0.08;
      p.torsoZ = s * 0.03;
      p.lLegX = s * 0.56;
      p.lShinX = Math.max(0, -c * 0.5);
      p.rLegX = -s * 0.56;
      p.rShinX = Math.max(0, c * 0.5);
      p.lArmX = -s * 0.48;
      p.lForeX = -0.24;
      p.rArmX = s * 0.48;
      p.rForeX = -0.24;
    } else if (this.action === 'run') {
      p.hipsY = 0.7 + Math.abs(c) * 0.08;
      p.torsoX = 0.24;
      p.torsoZ = s * 0.05;
      p.lLegX = s * 0.96;
      p.lShinX = Math.max(0, -c * 0.95);
      p.rLegX = -s * 0.96;
      p.rShinX = Math.max(0, c * 0.95);
      p.lArmX = -s * 0.85;
      p.lForeX = -0.95;
      p.rArmX = s * 0.85;
      p.rForeX = -0.95;
    } else if (this.action === 'jump') {
      p.hipsY = 0.76;
      p.torsoX = -0.06;
      p.lArmX = -2.1;
      p.rArmX = -2.1;
      p.lLegX = -0.4;
      p.lShinX = 0.55;
      p.rLegX = 0.2;
      p.rShinX = 0.45;
    } else if (this.action === 'swim' || this.action === 'dive') {
      p.hipsY = 0.62 + s * 0.04;
      p.hipsRotX = this.action === 'dive' ? 1.48 : 1.24;
      p.headX = -0.92;
      p.lArmX = -2.1 + s * 0.65;
      p.lArmZ = 0.35 + c * 0.35;
      p.rArmX = -2.1 - s * 0.65;
      p.rArmZ = -0.35 - c * 0.35;
      p.lLegX = s * 0.42;
      p.rLegX = -s * 0.42;
    } else if (this.action === 'crouch') {
      p.hipsY = 0.48;
      p.torsoX = 0.38;
      p.lLegX = -1.05;
      p.lShinX = 1.42;
      p.rLegX = -1.05;
      p.rShinX = 1.42;
      p.lArmX = -0.3;
      p.rArmX = -0.3;
    } else if (this.action === 'sit') {
      p.hipsY = 0.28;
      p.torsoX = -0.06;
      p.lLegX = -1.48;
      p.lShinX = 0.22;
      p.rLegX = -1.48;
      p.rShinX = 0.22;
      p.lArmX = -0.25;
      p.rArmX = -0.25;
    } else if (this.action === 'lie') {
      p.hipsY = 0.16;
      p.hipsRotX = -Math.PI * 0.48;
      p.headX = 0.12;
      p.lArmX = 0.18;
      p.lArmZ = 0.42;
      p.rArmX = 0.18;
      p.rArmZ = -0.42;
    } else if (this.action === 'pickup') {
      p.hipsY = 0.5;
      p.torsoX = 0.85;
      p.headX = -0.3;
      p.lLegX = -0.7;
      p.lShinX = 0.9;
      p.rLegX = -0.5;
      p.rShinX = 0.7;
      p.rArmX = -1.35;
      p.rForeX = -0.15;
    } else if (this.action === 'wave') {
      p.torsoZ = -0.06;
      p.rArmX = -2.45;
      p.rArmZ = -0.35 + Math.sin(t * 2.8) * 0.38;
      p.rForeX = -0.45;
    } else if (this.action === 'clap') {
      p.lArmX = -1.15;
      p.lArmZ = -0.22 + Math.abs(s) * 0.38;
      p.lForeX = -0.65;
      p.rArmX = -1.15;
      p.rArmZ = 0.22 - Math.abs(s) * 0.38;
      p.rForeX = -0.65;
    } else if (this.action === 'dance') {
      p.hipsY = 0.7 + Math.abs(s) * 0.08;
      p.torsoZ = Math.sin(t * 0.8) * 0.22;
      p.headY = c * 0.26;
      p.lArmX = -1.6 + s * 0.7;
      p.lArmZ = 0.55;
      p.rArmX = -1.6 - s * 0.7;
      p.rArmZ = -0.55;
      p.lLegX = s * 0.35;
      p.rLegX = -s * 0.35;
    } else if (this.action === 'cheer') {
      p.hipsY = 0.72 + Math.abs(Math.sin(t * 2.0)) * 0.14;
      p.torsoX = -0.08;
      p.lArmX = -2.65;
      p.lArmZ = 0.25;
      p.rArmX = -2.65;
      p.rArmZ = -0.25;
    }

    // Hold hand item forward naturally when carrying flashlight/lantern/shovel/shell/ball
    if (
      this.item !== 'none' &&
      this.action !== 'wave' &&
      this.action !== 'clap' &&
      this.action !== 'cheer' &&
      this.action !== 'swim' &&
      this.action !== 'dive' &&
      this.action !== 'lie'
    ) {
      p.rArmX = Math.min(p.rArmX, -0.78);
      p.rForeX = -0.25;
    }

    // Silky smooth exponential damping on every joint
    const k = 12;
    this.hips.position.y = THREE.MathUtils.damp(this.hips.position.y, p.hipsY, k, dt);
    this.hips.rotation.x = THREE.MathUtils.damp(this.hips.rotation.x, p.hipsRotX, k, dt);
    this.torso.rotation.x = THREE.MathUtils.damp(this.torso.rotation.x, p.torsoX, k, dt);
    this.torso.rotation.z = THREE.MathUtils.damp(this.torso.rotation.z, p.torsoZ, k, dt);
    this.head.rotation.x = THREE.MathUtils.damp(this.head.rotation.x, p.headX, k, dt);
    this.head.rotation.y = THREE.MathUtils.damp(this.head.rotation.y, p.headY, k, dt);

    this.leftArm.rotation.x = THREE.MathUtils.damp(this.leftArm.rotation.x, p.lArmX, k, dt);
    this.leftArm.rotation.z = THREE.MathUtils.damp(this.leftArm.rotation.z, p.lArmZ, k, dt);
    this.leftForearm.rotation.x = THREE.MathUtils.damp(this.leftForearm.rotation.x, p.lForeX, k, dt);

    this.rightArm.rotation.x = THREE.MathUtils.damp(this.rightArm.rotation.x, p.rArmX, k, dt);
    this.rightArm.rotation.z = THREE.MathUtils.damp(this.rightArm.rotation.z, p.rArmZ, k, dt);
    this.rightForearm.rotation.x = THREE.MathUtils.damp(this.rightForearm.rotation.x, p.rForeX, k, dt);

    this.leftLeg.rotation.x = THREE.MathUtils.damp(this.leftLeg.rotation.x, p.lLegX, k, dt);
    this.leftShin.rotation.x = THREE.MathUtils.damp(this.leftShin.rotation.x, p.lShinX, k, dt);
    this.rightLeg.rotation.x = THREE.MathUtils.damp(this.rightLeg.rotation.x, p.rLegX, k, dt);
    this.rightShin.rotation.x = THREE.MathUtils.damp(this.rightShin.rotation.x, p.rShinX, k, dt);

    // Ponytail secondary motion from movement speed + coastal breeze
    if (this.gender === 'female') {
      const targetTailX = 0.22 + this.speed * 0.14 + Math.sin(t * 1.6) * 0.06;
      const targetTailZ = windVecX * (0.28 + windStrength * 0.35) + Math.cos(t * 1.1) * 0.08 * (0.3 + windStrength);
      this.ponytail.rotation.x = THREE.MathUtils.damp(this.ponytail.rotation.x, targetTailX, 9, dt);
      this.ponytail.rotation.z = THREE.MathUtils.damp(this.ponytail.rotation.z, targetTailZ, 9, dt);
    }

    // Apply world transform & grounded contact shadow
    this.group.position.set(this.x, this.y, this.z);
    this.rigRoot.rotation.y = this.yaw;

    const shadowOffsetY = Math.max(0.03, newGY - this.y + 0.04);
    this.shadowDisc.position.y = shadowOffsetY;
    const airH = Math.max(0, this.y - newGY);
    const sScale = Math.max(0.45, 1.0 - airH * 0.18);
    this.shadowDisc.scale.setScalar(sScale);
    this.shadowDisc.visible = !this.inWater;
  }

  public getSnapshot(): ExplorerSnapshot {
    return {
      active: this.active,
      gender: this.gender,
      action: this.action,
      item: this.item,
      cameraFollow: this.cameraFollow,
      inWater: this.inWater,
      isDiving: this.isDiving,
      x: this.x,
      y: this.y,
      z: this.z,
      pickups: this.pickups,
    };
  }

  public dispose(): void {
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
    this.textures.forEach((t) => t.dispose());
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
