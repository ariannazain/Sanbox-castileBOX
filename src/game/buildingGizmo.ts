import * as THREE from 'three';
import type { SplinePathPoint } from './buildingNodes';

export type GizmoPart = 'move_x' | 'move_y' | 'move_z' | 'rotate_y' | 'expand';

const MAX_PREVIEW_POINTS = 64;

/**
 * Lightweight interactive 3D manipulation gizmo overlay:
 *  - Move Arrows: X (Red), Y (Green), Z (Blue) with generous invisible pick hit-zones
 *  - Rotation Ring: Cyan horizontal ring with amber active highlight
 *  - [+] Expand / Smart-Link Handle: Billboarded emerald '+' sprite (consistent hit box from any angle)
 *  - Zero-allocation dynamic preview ribbon + centerline + snap ring during [+] drag
 */
export class BuildingGizmo3D {
  public readonly root = new THREE.Group();
  private readonly gizmoGroup = new THREE.Group();
  private readonly hitTargets: THREE.Object3D[] = [];
  private readonly axisMats: Record<'move_x' | 'move_y' | 'move_z' | 'rotate_y', THREE.MeshBasicMaterial>;
  private readonly hitMat: THREE.MeshBasicMaterial;
  private readonly tickMat: THREE.MeshBasicMaterial;
  private readonly expandGroup = new THREE.Group();
  private readonly snapRing: THREE.Mesh;
  private readonly snapRingMat: THREE.MeshBasicMaterial;
  private readonly previewLine: THREE.Line;
  private readonly previewLineMat: THREE.LineBasicMaterial;
  private readonly previewLinePositions: Float32Array;
  private readonly previewLineAttr: THREE.BufferAttribute;
  private readonly previewWallRibbon: THREE.Mesh;
  private readonly previewWallMat: THREE.MeshBasicMaterial;
  private readonly previewRibbonPositions: Float32Array;
  private readonly previewRibbonAttr: THREE.BufferAttribute;
  private readonly plusTex: THREE.CanvasTexture;
  private readonly plusSprite: THREE.Sprite;
  private readonly plusMat: THREE.SpriteMaterial;
  private activePart: GizmoPart | null = null;
  private hoverPart: GizmoPart | null = null;

  constructor() {
    this.root.renderOrder = 25;
    this.gizmoGroup.visible = false;
    this.root.add(this.gizmoGroup);

    const makeBasic = (hex: number, opacity = 0.94) =>
      new THREE.MeshBasicMaterial({
        color: hex,
        transparent: true,
        opacity,
        depthTest: false,
        depthWrite: false,
      });

    this.axisMats = {
      move_x: makeBasic(0xef4444),
      move_y: makeBasic(0x22c55e),
      move_z: makeBasic(0x3b82f6),
      rotate_y: makeBasic(0x06b6d4, 0.88),
    };

    this.hitMat = new THREE.MeshBasicMaterial({
      visible: false,
      depthTest: false,
      depthWrite: false,
    });

    const addArrow = (
      part: 'move_x' | 'move_y' | 'move_z',
      dir: THREE.Vector3,
      mat: THREE.MeshBasicMaterial,
    ) => {
      const len = 1.62;
      const shaftGeo = new THREE.CylinderGeometry(0.045, 0.045, len, 10);
      const headGeo = new THREE.ConeGeometry(0.14, 0.36, 12);
      const hitGeo = new THREE.CylinderGeometry(0.24, 0.24, len + 0.55, 8);

      const g = new THREE.Group();
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      g.quaternion.copy(q);

      const shaft = new THREE.Mesh(shaftGeo, mat);
      shaft.position.y = len * 0.5;
      shaft.renderOrder = 26;
      g.add(shaft);

      const head = new THREE.Mesh(headGeo, mat);
      head.position.y = len + 0.14;
      head.renderOrder = 26;
      g.add(head);

      const hit = new THREE.Mesh(hitGeo, this.hitMat);
      hit.position.y = (len + 0.25) * 0.5;
      hit.userData.gizmoPart = part;
      g.add(hit);
      this.hitTargets.push(hit);

      this.gizmoGroup.add(g);
    };

    addArrow('move_x', new THREE.Vector3(1, 0, 0), this.axisMats.move_x);
    addArrow('move_y', new THREE.Vector3(0, 1, 0), this.axisMats.move_y);
    addArrow('move_z', new THREE.Vector3(0, 0, 1), this.axisMats.move_z);

    // Rotation Ring around object base
    const ringGeo = new THREE.TorusGeometry(1.38, 0.052, 10, 48);
    ringGeo.rotateX(Math.PI / 2);
    const ringMesh = new THREE.Mesh(ringGeo, this.axisMats.rotate_y);
    ringMesh.position.y = 0.08;
    ringMesh.renderOrder = 25;
    this.gizmoGroup.add(ringMesh);

    const ringHitGeo = new THREE.TorusGeometry(1.38, 0.22, 8, 32);
    ringHitGeo.rotateX(Math.PI / 2);
    const ringHit = new THREE.Mesh(ringHitGeo, this.hitMat);
    ringHit.position.y = 0.08;
    ringHit.userData.gizmoPart = 'rotate_y';
    this.gizmoGroup.add(ringHit);
    this.hitTargets.push(ringHit);

    // Rotation indicator tick
    const tickGeo = new THREE.BoxGeometry(0.14, 0.08, 0.28);
    this.tickMat = makeBasic(0xfacc15, 0.96);
    const tickMesh = new THREE.Mesh(tickGeo, this.tickMat);
    tickMesh.position.set(0, 0.1, 1.38);
    tickMesh.renderOrder = 27;
    this.gizmoGroup.add(tickMesh);

    // [+] Expand / Smart-Link floating handle (single billboarded sprite for consistent picking from every angle)
    this.plusTex = this.createPlusTexture();
    this.plusMat = new THREE.SpriteMaterial({
      map: this.plusTex,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    this.plusSprite = new THREE.Sprite(this.plusMat);
    this.plusSprite.scale.set(0.68, 0.68, 1);
    this.plusSprite.renderOrder = 29;
    this.plusSprite.userData.gizmoPart = 'expand';
    this.expandGroup.add(this.plusSprite);
    this.hitTargets.push(this.plusSprite);

    this.expandGroup.visible = false;
    this.gizmoGroup.add(this.expandGroup);

    // Magnetic snap target ring shown when hovering near another node during [+] drag
    const snapGeo = new THREE.RingGeometry(0.95, 1.24, 36);
    snapGeo.rotateX(-Math.PI / 2);
    this.snapRingMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthTest: false,
      depthWrite: false,
    });
    this.snapRing = new THREE.Mesh(snapGeo, this.snapRingMat);
    this.snapRing.visible = false;
    this.snapRing.renderOrder = 24;
    this.root.add(this.snapRing);

    // Pre-allocated dynamic terrain-following spline preview ribbon + centerline
    this.previewRibbonPositions = new Float32Array((MAX_PREVIEW_POINTS - 1) * 6 * 3);
    this.previewRibbonAttr = new THREE.BufferAttribute(this.previewRibbonPositions, 3);
    this.previewRibbonAttr.setUsage(THREE.DynamicDrawUsage);
    const ribbonGeo = new THREE.BufferGeometry();
    ribbonGeo.setAttribute('position', this.previewRibbonAttr);
    ribbonGeo.setDrawRange(0, 0);
    this.previewWallMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.36,
      side: THREE.DoubleSide,
      depthTest: false,
      depthWrite: false,
    });
    this.previewWallRibbon = new THREE.Mesh(ribbonGeo, this.previewWallMat);
    this.previewWallRibbon.frustumCulled = false;
    this.previewWallRibbon.visible = false;
    this.previewWallRibbon.renderOrder = 23;
    this.root.add(this.previewWallRibbon);

    this.previewLinePositions = new Float32Array(MAX_PREVIEW_POINTS * 3);
    this.previewLineAttr = new THREE.BufferAttribute(this.previewLinePositions, 3);
    this.previewLineAttr.setUsage(THREE.DynamicDrawUsage);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', this.previewLineAttr);
    lineGeo.setDrawRange(0, 0);
    this.previewLineMat = new THREE.LineBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.95,
      depthTest: false,
    });
    this.previewLine = new THREE.Line(lineGeo, this.previewLineMat);
    this.previewLine.frustumCulled = false;
    this.previewLine.visible = false;
    this.previewLine.renderOrder = 26;
    this.root.add(this.previewLine);
  }

  private createPlusTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, 128, 128);
      // Outer soft glow ring
      ctx.beginPath();
      ctx.arc(64, 64, 56, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.94)';
      ctx.fill();
      ctx.lineWidth = 8;
      ctx.strokeStyle = '#047857';
      ctx.stroke();
      // Emerald inner fill
      ctx.beginPath();
      ctx.arc(64, 64, 46, 0, Math.PI * 2);
      ctx.fillStyle = '#10b981';
      ctx.fill();
      // Bold crisp '+'
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(56, 30, 16, 68);
      ctx.fillRect(30, 56, 68, 16);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  public pick(raycaster: THREE.Raycaster): GizmoPart | null {
    if (!this.gizmoGroup.visible) return null;
    const activeTargets = this.expandGroup.visible
      ? this.hitTargets
      : this.hitTargets.filter((t) => t.userData.gizmoPart !== 'expand');
    const hits = raycaster.intersectObjects(activeTargets, false);
    if (hits.length === 0) return null;
    return (hits[0].object.userData.gizmoPart as GizmoPart) ?? null;
  }

  public setState(opts: {
    visible: boolean;
    x?: number;
    y?: number;
    z?: number;
    rotY?: number;
    radius?: number;
    showExpand?: boolean;
    camera?: THREE.Camera;
  }): void {
    this.gizmoGroup.visible = opts.visible;
    if (!opts.visible) return;
    const x = opts.x ?? 0;
    const y = opts.y ?? 0;
    const z = opts.z ?? 0;
    const radius = Math.max(0.85, opts.radius ?? 1.2);
    this.gizmoGroup.position.set(x, y, z);
    this.gizmoGroup.rotation.y = opts.rotY ?? 0;

    // Gentle camera-distance scaling so arrows stay easy to grab at any zoom
    let camScale = 1;
    if (opts.camera) {
      const dist = opts.camera.position.distanceTo(this.gizmoGroup.position);
      camScale = THREE.MathUtils.clamp(dist * 0.068, 0.72, 1.9);
    }
    const ringScale = Math.max(1.0, radius * 0.92);
    const groupScale = Math.max(camScale, ringScale * 0.72);
    this.gizmoGroup.scale.setScalar(groupScale);

    this.expandGroup.visible = Boolean(opts.showExpand);
    if (this.expandGroup.visible) {
      // Compensate both X and Y offsets by groupScale so [+] stays anchored near the node edge at every zoom
      const safeScale = Math.max(0.5, groupScale);
      const offsetLocal = Math.max(1.55, radius / safeScale + 0.42);
      const heightLocal = THREE.MathUtils.clamp(0.78 / safeScale, 0.38, 1.05);
      this.expandGroup.position.set(offsetLocal, heightLocal, 0);
    }
  }

  public setActivePart(part: GizmoPart | null): void {
    this.activePart = part;
    this.updateHighlightColors();
  }

  public setHoverPart(part: GizmoPart | null): void {
    if (this.hoverPart === part) return;
    this.hoverPart = part;
    this.updateHighlightColors();
  }

  private updateHighlightColors(): void {
    const hi = (p: GizmoPart, base: number, hot: number) =>
      this.activePart === p || this.hoverPart === p ? hot : base;

    this.axisMats.move_x.color.setHex(hi('move_x', 0xef4444, 0xfca5a5));
    this.axisMats.move_y.color.setHex(hi('move_y', 0x22c55e, 0x86efac));
    this.axisMats.move_z.color.setHex(hi('move_z', 0x3b82f6, 0x93c5fd));
    this.axisMats.rotate_y.color.setHex(hi('rotate_y', 0x06b6d4, 0xfacc15));
    const expHot = this.activePart === 'expand' || this.hoverPart === 'expand';
    this.plusSprite.scale.setScalar(expHot ? 0.84 : 0.68);
    this.plusMat.color.setHex(expHot ? 0xfef08a : 0xffffff);
  }

  public showLinkPreview(
    points: ReadonlyArray<SplinePathPoint> | null,
    wallHeight = 1.25,
    snappedTarget?: { x: number; y: number; z: number; radius: number } | null,
  ): void {
    if (!points || points.length < 2) {
      this.previewLine.visible = false;
      this.previewWallRibbon.visible = false;
      this.snapRing.visible = false;
      this.previewLine.geometry.setDrawRange(0, 0);
      this.previewWallRibbon.geometry.setDrawRange(0, 0);
      return;
    }

    const count = Math.min(points.length, MAX_PREVIEW_POINTS);
    const linePos = this.previewLinePositions;
    const ribPos = this.previewRibbonPositions;
    let rOff = 0;

    for (let i = 0; i < count; i++) {
      const p = points[i].pos;
      const baseY = p.y + 0.03;
      linePos[i * 3] = p.x;
      linePos[i * 3 + 1] = baseY + wallHeight + 0.12;
      linePos[i * 3 + 2] = p.z;
      if (i < count - 1) {
        const p2 = points[i + 1].pos;
        const baseY2 = p2.y + 0.03;
        ribPos[rOff++] = p.x; ribPos[rOff++] = baseY; ribPos[rOff++] = p.z;
        ribPos[rOff++] = p2.x; ribPos[rOff++] = baseY2; ribPos[rOff++] = p2.z;
        ribPos[rOff++] = p2.x; ribPos[rOff++] = baseY2 + wallHeight; ribPos[rOff++] = p2.z;

        ribPos[rOff++] = p.x; ribPos[rOff++] = baseY; ribPos[rOff++] = p.z;
        ribPos[rOff++] = p2.x; ribPos[rOff++] = baseY2 + wallHeight; ribPos[rOff++] = p2.z;
        ribPos[rOff++] = p.x; ribPos[rOff++] = baseY + wallHeight; ribPos[rOff++] = p.z;
      }
    }

    this.previewLineAttr.needsUpdate = true;
    this.previewLine.geometry.setDrawRange(0, count);
    this.previewLine.visible = true;

    this.previewRibbonAttr.needsUpdate = true;
    this.previewWallRibbon.geometry.setDrawRange(0, (count - 1) * 6);
    this.previewWallRibbon.visible = true;

    const isSnapped = Boolean(snappedTarget);
    this.previewWallMat.color.setHex(isSnapped ? 0x10b981 : 0x38bdf8);
    this.previewLineMat.color.setHex(isSnapped ? 0xfacc15 : 0xe0f2fe);

    if (snappedTarget) {
      this.snapRing.visible = true;
      this.snapRing.position.set(snappedTarget.x, snappedTarget.y + 0.14, snappedTarget.z);
      this.snapRing.scale.setScalar(Math.max(0.85, snappedTarget.radius * 1.05));
    } else {
      this.snapRing.visible = false;
    }
  }

  public dispose(): void {
    this.plusTex.dispose();
    this.plusMat.dispose();
    this.hitMat.dispose();
    this.tickMat.dispose();
    this.snapRingMat.dispose();
    this.previewLineMat.dispose();
    this.previewWallMat.dispose();
    Object.values(this.axisMats).forEach((m) => m.dispose());

    const disposedGeos = new Set<THREE.BufferGeometry>();
    const disposeGeo = (geo: THREE.BufferGeometry | undefined) => {
      if (!geo || disposedGeos.has(geo)) return;
      disposedGeos.add(geo);
      geo.dispose();
    };
    disposeGeo(this.previewLine.geometry);
    disposeGeo(this.previewWallRibbon.geometry);
    disposeGeo(this.snapRing.geometry);
    this.root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        disposeGeo((obj as THREE.Mesh).geometry);
      }
    });
  }
}

/**
 * Translucent 3D Ghost Wall Preview for the Draw -> Preview -> Adjust -> Commit workflow.
 * Renders a smooth centerline while drawing, then extrudes a full 3D solid preview volume
 * (with optional crenellation merlons) while adjusting before committing voxels once.
 */
export class DraftWallGhost3D {
  public readonly root = new THREE.Group();
  private readonly line: THREE.Line;
  private readonly lineMat: THREE.LineBasicMaterial;
  private readonly ghostMesh: THREE.Mesh;
  private readonly ghostMat: THREE.MeshStandardMaterial;
  private readonly merlonGroup = new THREE.Group();
  private readonly merlonGeo = new THREE.BoxGeometry(0.32, 0.24, 0.56);

  constructor() {
    this.root.visible = false;
    this.root.renderOrder = 22;

    this.lineMat = new THREE.LineBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.95,
      depthTest: false,
    });
    this.line = new THREE.Line(new THREE.BufferGeometry(), this.lineMat);
    this.line.frustumCulled = false;
    this.line.renderOrder = 26;
    this.root.add(this.line);

    this.ghostMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.28,
      roughness: 0.65,
      metalness: 0.0,
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.ghostMesh = new THREE.Mesh(new THREE.BufferGeometry(), this.ghostMat);
    this.ghostMesh.frustumCulled = false;
    this.ghostMesh.renderOrder = 21;
    this.root.add(this.ghostMesh);

    this.merlonGroup.renderOrder = 22;
    this.root.add(this.merlonGroup);
  }

  public updateLineOnly(points: ReadonlyArray<SplinePathPoint>, yOffset = 0.08): void {
    if (points.length < 2) {
      this.hide();
      return;
    }
    this.root.visible = true;
    this.ghostMesh.visible = false;
    this.merlonGroup.visible = false;
    this.line.visible = true;
    const pos = new Float32Array(points.length * 3);
    for (let i = 0; i < points.length; i++) {
      pos[i * 3] = points[i].pos.x;
      pos[i * 3 + 1] = points[i].pos.y + yOffset;
      pos[i * 3 + 2] = points[i].pos.z;
    }
    const oldGeo = this.line.geometry;
    const nextGeo = new THREE.BufferGeometry();
    nextGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.line.geometry = nextGeo;
    oldGeo.dispose();
    this.lineMat.color.setHex(0xe0f2fe);
  }

  public updateGhostVolume(
    points: ReadonlyArray<SplinePathPoint>,
    width: number,
    height: number,
    crenellated: boolean,
  ): void {
    if (points.length < 2) {
      this.hide();
      return;
    }
    this.root.visible = true;
    this.line.visible = true;
    this.ghostMesh.visible = true;
    this.merlonGroup.visible = crenellated;

    const n = points.length;
    const halfBase = width * 0.54;
    const halfTop = width * 0.36;
    const bodyH = crenellated ? Math.max(0.24, height - 0.22) : Math.max(0.28, height);

    const linePos = new Float32Array(n * 3);
    const verts: number[] = [];
    const pushQuad = (a: number[], b: number[], c: number[], d: number[]) => {
      verts.push(
        a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2],
        a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2],
      );
    };

    const rings: Array<{ bl: number[]; br: number[]; tl: number[]; tr: number[] }> = [];
    for (let i = 0; i < n; i++) {
      const p = points[i];
      const nx = -Math.sin(p.angle);
      const nz = Math.cos(p.angle);
      const by = p.pos.y - 0.05;
      const ty = p.pos.y + bodyH;
      rings.push({
        bl: [p.pos.x - nx * halfBase, by, p.pos.z - nz * halfBase],
        br: [p.pos.x + nx * halfBase, by, p.pos.z + nz * halfBase],
        tl: [p.pos.x - nx * halfTop, ty, p.pos.z - nz * halfTop],
        tr: [p.pos.x + nx * halfTop, ty, p.pos.z + nz * halfTop],
      });
      linePos[i * 3] = p.pos.x;
      linePos[i * 3 + 1] = ty + (crenellated ? 0.26 : 0.06);
      linePos[i * 3 + 2] = p.pos.z;
    }

    for (let i = 0; i < n - 1; i++) {
      const r0 = rings[i];
      const r1 = rings[i + 1];
      pushQuad(r0.bl, r1.bl, r1.tl, r0.tl); // Left side
      pushQuad(r0.br, r0.tr, r1.tr, r1.br); // Right side
      pushQuad(r0.tl, r1.tl, r1.tr, r0.tr); // Top
    }
    // End caps
    pushQuad(rings[0].br, rings[0].bl, rings[0].tl, rings[0].tr);
    pushQuad(rings[n - 1].bl, rings[n - 1].br, rings[n - 1].tr, rings[n - 1].tl);

    const oldGhost = this.ghostMesh.geometry;
    const nextGhost = new THREE.BufferGeometry();
    nextGhost.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    nextGhost.computeVertexNormals();
    this.ghostMesh.geometry = nextGhost;
    oldGhost.dispose();

    const oldLine = this.line.geometry;
    const nextLine = new THREE.BufferGeometry();
    nextLine.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
    this.line.geometry = nextLine;
    oldLine.dispose();
    this.lineMat.color.setHex(0xfacc15);

    // Sync crenellation merlons along arc length
    while (this.merlonGroup.children.length > 0) {
      this.merlonGroup.remove(this.merlonGroup.children[0]);
    }
    if (crenellated) {
      const totalArc = points[n - 1].arcLen;
      const pitch = 0.62;
      for (let arc = 0.35; arc < totalArc - 0.35; arc += pitch) {
        let seg = 0;
        while (seg < n - 2 && points[seg + 1].arcLen < arc) seg++;
        const a = points[seg];
        const b = points[seg + 1];
        const span = Math.max(1e-5, b.arcLen - a.arcLen);
        const u = THREE.MathUtils.clamp((arc - a.arcLen) / span, 0, 1);
        const mx = a.pos.x + (b.pos.x - a.pos.x) * u;
        const my = a.pos.y + (b.pos.y - a.pos.y) * u + bodyH + 0.1;
        const mz = a.pos.z + (b.pos.z - a.pos.z) * u;
        const m = new THREE.Mesh(this.merlonGeo, this.ghostMat);
        m.position.set(mx, my, mz);
        m.rotation.y = -a.angle;
        m.scale.set(1, 1, Math.max(0.45, width * 1.15));
        this.merlonGroup.add(m);
      }
    }
  }

  public hide(): void {
    this.root.visible = false;
  }

  public dispose(): void {
    this.line.geometry.dispose();
    this.lineMat.dispose();
    this.ghostMesh.geometry.dispose();
    this.merlonGeo.dispose();
    this.ghostMat.dispose();
  }
}
