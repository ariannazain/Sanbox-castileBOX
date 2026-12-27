import * as THREE from 'three';
import type { SplinePathPoint } from './buildingNodes';

export type GizmoPart = 'move_x' | 'move_y' | 'move_z' | 'rotate_y' | 'expand';

/**
 * Lightweight interactive 3D manipulation gizmo overlay:
 *  - Move Arrows: X (Red), Y (Green), Z (Blue) with generous invisible pick hit-zones
 *  - Rotation Ring: Cyan horizontal ring with amber active highlight
 *  - [+] Expand / Smart-Link Handle: Floating emerald disc + crisp '+' canvas sprite
 *  - Snap Ring & Terrain-Following Preview Ribbon when dragging [+] to link nodes
 */
export class BuildingGizmo3D {
  public readonly root = new THREE.Group();
  private readonly gizmoGroup = new THREE.Group();
  private readonly hitTargets: THREE.Object3D[] = [];
  private readonly axisMats: Record<'move_x' | 'move_y' | 'move_z' | 'rotate_y', THREE.MeshBasicMaterial>;
  private readonly expandGroup = new THREE.Group();
  private readonly expandDiscMat: THREE.MeshBasicMaterial;
  private readonly snapRing: THREE.Mesh;
  private readonly snapRingMat: THREE.MeshBasicMaterial;
  private readonly previewLine: THREE.Line;
  private readonly previewLineMat: THREE.LineBasicMaterial;
  private readonly previewWallRibbon: THREE.Mesh;
  private readonly previewWallMat: THREE.MeshBasicMaterial;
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

    const hitMat = new THREE.MeshBasicMaterial({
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

      const hit = new THREE.Mesh(hitGeo, hitMat);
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
    const ringHit = new THREE.Mesh(ringHitGeo, hitMat);
    ringHit.position.y = 0.08;
    ringHit.userData.gizmoPart = 'rotate_y';
    this.gizmoGroup.add(ringHit);
    this.hitTargets.push(ringHit);

    // Subtle rotation indicator tick
    const tickGeo = new THREE.BoxGeometry(0.14, 0.08, 0.28);
    const tickMesh = new THREE.Mesh(tickGeo, makeBasic(0xfacc15, 0.96));
    tickMesh.position.set(0, 0.1, 1.38);
    tickMesh.renderOrder = 27;
    this.gizmoGroup.add(tickMesh);

    // [+] Expand / Smart-Link floating handle
    const discGeo = new THREE.CircleGeometry(0.32, 24);
    this.expandDiscMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
      depthTest: false,
      depthWrite: false,
    });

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

    const expandHit = new THREE.Mesh(discGeo, this.expandDiscMat);
    expandHit.visible = false;
    expandHit.userData.gizmoPart = 'expand';
    this.expandGroup.add(expandHit);
    this.hitTargets.push(this.plusSprite, expandHit);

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

    // Live terrain-following spline preview ribbon + centerline
    const ribbonGeo = new THREE.BufferGeometry();
    this.previewWallMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.previewWallRibbon = new THREE.Mesh(ribbonGeo, this.previewWallMat);
    this.previewWallRibbon.visible = false;
    this.previewWallRibbon.renderOrder = 23;
    this.root.add(this.previewWallRibbon);

    const lineGeo = new THREE.BufferGeometry();
    this.previewLineMat = new THREE.LineBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.95,
      depthTest: false,
    });
    this.previewLine = new THREE.Line(lineGeo, this.previewLineMat);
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
    this.gizmoGroup.scale.setScalar(Math.max(camScale, ringScale * 0.72));

    this.expandGroup.visible = Boolean(opts.showExpand);
    if (this.expandGroup.visible) {
      // Float [+] expand/link handle clearly outside the side edge along local +X
      const offsetLocal = Math.max(1.55, radius / Math.max(0.5, this.gizmoGroup.scale.x) + 0.42);
      this.expandGroup.position.set(offsetLocal, 0.62, 0);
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
      return;
    }

    const linePositions = new Float32Array(points.length * 3);
    const ribbonVerts = new Float32Array((points.length - 1) * 6 * 3);
    let rOff = 0;
    for (let i = 0; i < points.length; i++) {
      const p = points[i].pos;
      linePositions[i * 3] = p.x;
      linePositions[i * 3 + 1] = p.y + wallHeight + 0.14;
      linePositions[i * 3 + 2] = p.z;
      if (i < points.length - 1) {
        const p2 = points[i + 1].pos;
        const h1 = wallHeight;
        // Two triangles forming a translucent vertical wall ribbon hugging the terrain
        ribbonVerts[rOff++] = p.x; ribbonVerts[rOff++] = p.y; ribbonVerts[rOff++] = p.z;
        ribbonVerts[rOff++] = p2.x; ribbonVerts[rOff++] = p2.y; ribbonVerts[rOff++] = p2.z;
        ribbonVerts[rOff++] = p2.x; ribbonVerts[rOff++] = p2.y + h1; ribbonVerts[rOff++] = p2.z;

        ribbonVerts[rOff++] = p.x; ribbonVerts[rOff++] = p.y; ribbonVerts[rOff++] = p.z;
        ribbonVerts[rOff++] = p2.x; ribbonVerts[rOff++] = p2.y + h1; ribbonVerts[rOff++] = p2.z;
        ribbonVerts[rOff++] = p.x; ribbonVerts[rOff++] = p.y + h1; ribbonVerts[rOff++] = p.z;
      }
    }

    const oldLineGeo = this.previewLine.geometry;
    const nextLineGeo = new THREE.BufferGeometry();
    nextLineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    this.previewLine.geometry = nextLineGeo;
    oldLineGeo.dispose();
    this.previewLine.visible = true;

    const oldRibGeo = this.previewWallRibbon.geometry;
    const nextRibGeo = new THREE.BufferGeometry();
    nextRibGeo.setAttribute('position', new THREE.BufferAttribute(ribbonVerts, 3));
    this.previewWallRibbon.geometry = nextRibGeo;
    oldRibGeo.dispose();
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
    this.expandDiscMat.dispose();
    this.snapRingMat.dispose();
    this.previewLineMat.dispose();
    this.previewWallMat.dispose();
    Object.values(this.axisMats).forEach((m) => m.dispose());
    this.previewLine.geometry.dispose();
    this.previewWallRibbon.geometry.dispose();
    this.snapRing.geometry.dispose();
    this.root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        (obj as THREE.Mesh).geometry.dispose();
      }
    });
  }
}
