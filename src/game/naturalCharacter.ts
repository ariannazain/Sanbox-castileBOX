import * as THREE from 'three';

export interface CharacterColors {
  skin: number;
  hair: number;
  shirt: number;
  pantsOrSkirt: number;
  shoes: number;
  accent?: number;
}

export interface NaturalCharacterRig {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftForearmPivot: THREE.Group;
  rightForearmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  leftShinPivot: THREE.Group;
  rightShinPivot: THREE.Group;
  hairTail?: THREE.Group;
}

// Helper untuk membuat anggota gerak dengan sendi membulat yang menyatu tanpa celah
function createLimbSegment(
  radiusTop: number,
  radiusBottom: number,
  length: number,
  material: THREE.Material,
): THREE.Group {
  const pivot = new THREE.Group();
  const avgRadius = (radiusTop + radiusBottom) / 2;

  // CapsuleGeometry otomatis membulatkan ujung atas & bawah sehingga bertindak sebagai ball-joint mulus
  const geo = new THREE.CapsuleGeometry(avgRadius, length, 8, 16);
  const mesh = new THREE.Mesh(geo, material);

  // Posisikan mesh ke bawah sejauh setengah panjang agar titik putar (0,0,0) berada tepat di pusat bola sendi atas
  mesh.position.y = -length / 2;
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  pivot.add(mesh);
  return pivot;
}

export function createNaturalCharacter(
  colors: CharacterColors,
  isSkirt = false,
): NaturalCharacterRig {
  const root = new THREE.Group();
  root.name = 'natural_character';

  // 1. Material PBR (Menghindari kesan plastik polos)
  const skinMat = new THREE.MeshStandardMaterial({
    color: colors.skin,
    roughness: 0.65,
    metalness: 0.02,
  });

  const shirtMat = new THREE.MeshStandardMaterial({
    color: colors.shirt,
    roughness: 0.88, // Tekstur kain matte
    metalness: 0.0,
  });

  const bottomMat = new THREE.MeshStandardMaterial({
    color: colors.pantsOrSkirt,
    roughness: 0.85,
    metalness: 0.0,
  });

  const hairMat = new THREE.MeshStandardMaterial({
    color: colors.hair,
    roughness: 0.55,
    metalness: 0.05,
  });

  const shoeMat = new THREE.MeshStandardMaterial({
    color: colors.shoes,
    roughness: 0.35, // Sedikit kilap kulit/karet sepatu
    metalness: 0.1,
  });

  // 2. Torso & Baju Bervolume (LatheGeometry menggantikan kotak/silinder kaku)
  const body = new THREE.Group();
  body.position.y = 0.78;
  root.add(body);

  const torsoProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.18, 0.02),
    new THREE.Vector2(0.21, 0.18),
    new THREE.Vector2(0.19, 0.38),
    new THREE.Vector2(0.11, 0.46), // Bahu melengkung halus
    new THREE.Vector2(0.0, 0.47),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoProfile, 20);
  const torsoMesh = new THREE.Mesh(torsoGeo, shirtMat);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  body.add(torsoMesh);

  // Kerah baju tipis agar ada bayangan mikro (ambient occlusion alami)
  const collarGeo = new THREE.TorusGeometry(0.105, 0.022, 10, 20);
  collarGeo.rotateX(Math.PI / 2);
  const collarMesh = new THREE.Mesh(collarGeo, shirtMat);
  collarMesh.position.y = 0.46;
  body.add(collarMesh);

  // Pinggul / Rok
  if (isSkirt) {
    const skirtProfile = [
      new THREE.Vector2(0.17, 0.06),
      new THREE.Vector2(0.25, -0.18), // Mengembang halus
      new THREE.Vector2(0.22, -0.19), // Ketebalan kain rok
      new THREE.Vector2(0.15, 0.05),
    ];
    const skirtGeo = new THREE.LatheGeometry(skirtProfile, 24);
    const skirtMesh = new THREE.Mesh(skirtGeo, bottomMat);
    skirtMesh.castShadow = true;
    skirtMesh.receiveShadow = true;
    body.add(skirtMesh);
  } else {
    const pelvisGeo = new THREE.SphereGeometry(0.185, 16, 12);
    pelvisGeo.scale(1.05, 0.75, 0.95);
    const pelvisMesh = new THREE.Mesh(pelvisGeo, bottomMat);
    pelvisMesh.position.y = 0.02;
    pelvisMesh.castShadow = true;
    body.add(pelvisMesh);
  }

  // 3. Leher & Kepala
  const neckGeo = new THREE.CylinderGeometry(0.065, 0.075, 0.1, 14);
  const neckMesh = new THREE.Mesh(neckGeo, skinMat);
  neckMesh.position.y = 0.49;
  body.add(neckMesh);

  const head = new THREE.Group();
  head.position.y = 0.54;
  body.add(head);

  const headGeo = new THREE.SphereGeometry(0.21, 24, 20);
  headGeo.scale(0.96, 1.04, 0.98); // Sedikit oval agar tidak bulat sempurna seperti bola
  const headMesh = new THREE.Mesh(headGeo, skinMat);
  headMesh.position.y = 0.17;
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  head.add(headMesh);

  // Mata dengan kilap (glossy)
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1e1e1e, roughness: 0.15 });
  const eyeGeo = new THREE.SphereGeometry(0.024, 12, 12);
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.075, 0.17, 0.19);
  const rightEye = leftEye.clone();
  rightEye.position.x = 0.075;
  head.add(leftEye, rightEye);

  // Rambut (Topi rambut memeluk kepala tanpa clipping)
  const hairCapGeo = new THREE.SphereGeometry(0.222, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.58);
  const hairCap = new THREE.Mesh(hairCapGeo, hairMat);
  hairCap.position.y = 0.175;
  hairCap.rotation.x = -0.18;
  hairCap.castShadow = true;
  head.add(hairCap);

  // Kuncir rambut opsional (untuk secondary motion)
  const hairTail = new THREE.Group();
  hairTail.position.set(0, 0.24, -0.2);
  const tailGeo = new THREE.CapsuleGeometry(0.055, 0.16, 8, 12);
  const tailMesh = new THREE.Mesh(tailGeo, hairMat);
  tailMesh.position.y = -0.08;
  tailMesh.rotation.x = 0.25;
  tailMesh.castShadow = true;
  hairTail.add(tailMesh);
  head.add(hairTail);

  // 4. Lengan Kiri & Kanan (Sendi Bahu & Siku Menyatu)
  const leftArmPivot = createLimbSegment(0.06, 0.052, 0.22, shirtMat);
  leftArmPivot.position.set(-0.23, 0.41, 0);
  leftArmPivot.rotation.z = -0.12; // A-pose natural agar tidak menembus pinggul
  body.add(leftArmPivot);

  const leftForearmPivot = createLimbSegment(0.05, 0.042, 0.2, skinMat);
  leftForearmPivot.position.y = -0.22; // Tepat di ujung kapsul lengan atas
  leftArmPivot.add(leftForearmPivot);

  const rightArmPivot = createLimbSegment(0.06, 0.052, 0.22, shirtMat);
  rightArmPivot.position.set(0.23, 0.41, 0);
  rightArmPivot.rotation.z = 0.12;
  body.add(rightArmPivot);

  const rightForearmPivot = createLimbSegment(0.05, 0.042, 0.2, skinMat);
  rightForearmPivot.position.y = -0.22;
  rightArmPivot.add(rightForearmPivot);

  // 5. Kaki Kiri & Kanan (Sendi Paha, Lutut, & Sepatu Membulat)
  const leftLegPivot = createLimbSegment(0.075, 0.062, 0.32, isSkirt ? skinMat : bottomMat);
  leftLegPivot.position.set(-0.1, 0.78, 0);
  root.add(leftLegPivot);

  const leftShinPivot = createLimbSegment(0.06, 0.048, 0.32, skinMat);
  leftShinPivot.position.y = -0.32;
  leftLegPivot.add(leftShinPivot);

  const leftShoeGeo = new THREE.CapsuleGeometry(0.058, 0.11, 8, 12);
  leftShoeGeo.rotateX(Math.PI / 2);
  const leftShoe = new THREE.Mesh(leftShoeGeo, shoeMat);
  leftShoe.position.set(0, -0.35, 0.035);
  leftShoe.castShadow = true;
  leftShinPivot.add(leftShoe);

  const rightLegPivot = createLimbSegment(0.075, 0.062, 0.32, isSkirt ? skinMat : bottomMat);
  rightLegPivot.position.set(0.1, 0.78, 0);
  root.add(rightLegPivot);

  const rightShinPivot = createLimbSegment(0.06, 0.048, 0.32, skinMat);
  rightShinPivot.position.y = -0.32;
  rightLegPivot.add(rightShinPivot);

  const rightShoe = leftShoe.clone();
  rightShinPivot.add(rightShoe);

  return {
    root,
    body,
    head,
    leftArmPivot,
    rightArmPivot,
    leftForearmPivot,
    rightForearmPivot,
    leftLegPivot,
    rightLegPivot,
    leftShinPivot,
    rightShinPivot,
    hairTail,
  };
}

export function updateNaturalCharacterAnimation(
  rig: NaturalCharacterRig,
  elapsedTime: number,
  moveSpeed: number, // 0 saat diam (idle), > 0 saat berjalan
): void {
  if (moveSpeed < 0.05) {
    // --- MODE IDLE (BERNAPAS & GERAK MIKRO ALAMI) ---
    const breath = Math.sin(elapsedTime * 2.5);
    rig.body.position.y = 0.78 + breath * 0.008;
    rig.body.scale.set(1 + breath * 0.015, 1, 1 + breath * 0.015);
    rig.body.rotation.z = THREE.MathUtils.lerp(rig.body.rotation.z, 0, 0.1);

    // Kepala sedikit menoleh halus
    rig.head.rotation.y = Math.sin(elapsedTime * 0.8) * 0.08;
    rig.head.rotation.x = Math.cos(elapsedTime * 1.2) * 0.03;

    // Lengan rileks dengan sedikit tekukan siku alami
    rig.leftArmPivot.rotation.x = Math.sin(elapsedTime * 2.5) * 0.03;
    rig.rightArmPivot.rotation.x = -Math.sin(elapsedTime * 2.5) * 0.03;
    rig.leftForearmPivot.rotation.x = -0.18;
    rig.rightForearmPivot.rotation.x = -0.18;

    // Reset kaki
    rig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(rig.leftLegPivot.rotation.x, 0, 0.1);
    rig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(rig.rightLegPivot.rotation.x, 0, 0.1);
    rig.leftShinPivot.rotation.x = THREE.MathUtils.lerp(rig.leftShinPivot.rotation.x, 0, 0.1);
    rig.rightShinPivot.rotation.x = THREE.MathUtils.lerp(rig.rightShinPivot.rotation.x, 0, 0.1);

    if (rig.hairTail) {
      rig.hairTail.rotation.x = THREE.MathUtils.lerp(rig.hairTail.rotation.x, 0.12, 0.08);
      rig.hairTail.rotation.z = THREE.MathUtils.lerp(rig.hairTail.rotation.z, 0, 0.08);
    }
  } else {
    // --- MODE BERJALAN (SENDI LUTUT & SIKU MELENTUR) ---
    const walkCycle = elapsedTime * (6 + moveSpeed * 4);
    const swing = Math.sin(walkCycle);

    // Badan memantul lembut tiap langkah
    rig.body.position.y = 0.78 + Math.abs(Math.cos(walkCycle)) * 0.025;
    rig.body.scale.set(1, 1, 1);
    rig.body.rotation.z = swing * 0.04;

    // Ayunan paha & tekukan lutut (hanya menekuk ke belakang saat kaki diangkat)
    rig.leftLegPivot.rotation.x = swing * 0.55;
    rig.rightLegPivot.rotation.x = -swing * 0.55;
    rig.leftShinPivot.rotation.x = Math.max(0, -Math.cos(walkCycle)) * 0.65;
    rig.rightShinPivot.rotation.x = Math.max(0, Math.cos(walkCycle)) * 0.65;

    // Ayunan lengan berlawanan dengan kaki + siku menekuk
    rig.leftArmPivot.rotation.x = -swing * 0.45;
    rig.rightArmPivot.rotation.x = swing * 0.45;
    rig.leftForearmPivot.rotation.x = -0.35 - Math.max(0, swing) * 0.25;
    rig.rightForearmPivot.rotation.x = -0.35 - Math.max(0, -swing) * 0.25;

    // Secondary motion pada kuncir rambut
    if (rig.hairTail) {
      rig.hairTail.rotation.x = 0.2 + Math.abs(swing) * 0.25;
      rig.hairTail.rotation.z = swing * 0.12;
    }
  }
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
