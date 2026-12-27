import * as THREE from 'three';
import { createBuildableMesh, type SharedMaterials } from './models';
import type { BuildableKind } from './types';

interface FramingHint {
  azimuth: number; // radians
  elevation: number; // radians
  pad: number;
  mask?: number;
}

const DEFAULT_FRAMING: FramingHint = {
  azimuth: 0.62,
  elevation: 0.44,
  pad: 1.24,
};

const FRAMING_HINTS: Partial<Record<BuildableKind, FramingHint>> = {
  // Flat shore / deck pieces benefit from a slightly steeper top-down angle
  beach_towel: { azimuth: 0.55, elevation: 0.78, pad: 1.18 },
  stepping_path: { azimuth: 0.48, elevation: 0.85, pad: 1.18 },
  boardwalk: { azimuth: 0.52, elevation: 0.7, pad: 1.2, mask: 0 },
  pier_deck: { azimuth: 0.55, elevation: 0.6, pad: 1.22, mask: 0 },
  castle_bridge: { azimuth: 0.58, elevation: 0.52, pad: 1.22, mask: 0 },
  seagrass_bed: { azimuth: 0.5, elevation: 0.58, pad: 1.2 },
  starfish: { azimuth: 0.45, elevation: 0.88, pad: 1.18 },
  shell: { azimuth: 0.52, elevation: 0.68, pad: 1.18 },
  driftwood: { azimuth: 0.58, elevation: 0.56, pad: 1.2 },

  // Tall vertical assets need gentler elevation & slight extra padding
  tree: { azimuth: 0.52, elevation: 0.3, pad: 1.18 },
  coastal_pine: { azimuth: 0.5, elevation: 0.28, pad: 1.2 },
  mini_lighthouse: { azimuth: 0.62, elevation: 0.32, pad: 1.2 },
  tower: { azimuth: 0.66, elevation: 0.34, pad: 1.22 },
  turret: { azimuth: 0.64, elevation: 0.36, pad: 1.22 },
  lifeguard_tower: { azimuth: 0.66, elevation: 0.34, pad: 1.2 },
  ruin_column: { azimuth: 0.55, elevation: 0.34, pad: 1.24 },
  flag: { azimuth: 0.5, elevation: 0.3, pad: 1.22 },
  umbrella: { azimuth: 0.58, elevation: 0.44, pad: 1.22 },
  surfboard: { azimuth: 0.55, elevation: 0.34, pad: 1.2 },
  kelp_cluster: { azimuth: 0.45, elevation: 0.3, pad: 1.18 },
  sea_oat: { azimuth: 0.45, elevation: 0.32, pad: 1.2 },

  // Vehicles, boats & creatures look best from a hero 3/4 side angle
  boat: { azimuth: 0.72, elevation: 0.36, pad: 1.22 },
  fishing_boat: { azimuth: 0.72, elevation: 0.38, pad: 1.22 },
  toy_car: { azimuth: 0.68, elevation: 0.36, pad: 1.22 },
  motorbike: { azimuth: 0.78, elevation: 0.28, pad: 1.2 },
  toy_truck: { azimuth: 0.7, elevation: 0.36, pad: 1.22 },
  army_jeep: { azimuth: 0.68, elevation: 0.36, pad: 1.22 },
  army_soldier: { azimuth: 0.46, elevation: 0.26, pad: 1.18 },
  toy_robot: { azimuth: 0.46, elevation: 0.26, pad: 1.18 },
  rubber_duck: { azimuth: 0.62, elevation: 0.36, pad: 1.2 },
  bird: { azimuth: 0.65, elevation: 0.38, pad: 1.24 },
  pelican: { azimuth: 0.68, elevation: 0.34, pad: 1.24 },
  butterfly: { azimuth: 0.55, elevation: 0.62, pad: 1.24 },
  dolphin: { azimuth: 0.78, elevation: 0.3, pad: 1.22 },
  fish_prop: { azimuth: 0.9, elevation: 0.24, pad: 1.22 },
  seahorse: { azimuth: 0.72, elevation: 0.24, pad: 1.2 },
  manta_ray: { azimuth: 0.58, elevation: 0.56, pad: 1.22 },
  octopus: { azimuth: 0.52, elevation: 0.4, pad: 1.2 },
  sea_turtle: { azimuth: 0.6, elevation: 0.5, pad: 1.2 },
  hermit_crab: { azimuth: 0.58, elevation: 0.42, pad: 1.2 },
  jellyfish: { azimuth: 0.5, elevation: 0.26, pad: 1.2 },
  living_clam: { azimuth: 0.56, elevation: 0.44, pad: 1.2 },
  sand_stairs: { azimuth: 0.58, elevation: 0.42, pad: 1.22 },
  stone_lantern: { azimuth: 0.54, elevation: 0.32, pad: 1.2 },
  beach_cabana: { azimuth: 0.62, elevation: 0.34, pad: 1.2 },
  tiki_torch: { azimuth: 0.52, elevation: 0.26, pad: 1.18 },
  tussock_flowers: { azimuth: 0.52, elevation: 0.42, pad: 1.2 },
  sea_anchor: { azimuth: 0.62, elevation: 0.44, pad: 1.2 },
  wind_chime: { azimuth: 0.48, elevation: 0.28, pad: 1.2 },
  sluice_gate: { azimuth: 0.56, elevation: 0.34, pad: 1.24 },
  water_pump: { azimuth: 0.62, elevation: 0.34, pad: 1.22 },
  square_tower: { azimuth: 0.66, elevation: 0.42, pad: 1.22 },
  cone_spire: { azimuth: 0.58, elevation: 0.38, pad: 1.2 },
};

const THUMB_SIZE = 128;

export class AssetThumbnailGenerator {
  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private cache = new Map<BuildableKind, string>();
  private mats: SharedMaterials;
  private sharedMatSet = new Set<THREE.Material>();
  private failed = false;
  private scratchBox = new THREE.Box3();
  private scratchMeshBox = new THREE.Box3();
  private scratchCenter = new THREE.Vector3();
  private scratchSize = new THREE.Vector3();
  private webpSupported: boolean | null = null;
  private contextLostHandler: ((e: Event) => void) | null = null;

  constructor(mats: SharedMaterials) {
    this.mats = mats;
    for (const value of Object.values(mats)) {
      if (value && typeof value === 'object' && 'isMaterial' in value) {
        this.sharedMatSet.add(value as THREE.Material);
      }
    }

    this.scene = new THREE.Scene();

    // Soft warm coastal 3-point lighting matching the main diorama
    const hemi = new THREE.HemisphereLight(0xf6f9ff, 0xcbb695, 1.35);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff1d6, 2.05);
    key.position.set(4.5, 6.2, 5.2);
    this.scene.add(key);

    const fill = new THREE.DirectionalLight(0xc2dcff, 0.85);
    fill.position.set(-5.0, 2.6, -2.5);
    this.scene.add(fill);

    const rim = new THREE.DirectionalLight(0xfff4df, 0.7);
    rim.position.set(-2.2, 3.8, -5.0);
    this.scene.add(rim);

    this.camera = new THREE.PerspectiveCamera(34, 1, 0.05, 60);
  }

  private ensureRenderer(): THREE.WebGLRenderer | null {
    if (this.failed) return null;
    if (this.renderer) return this.renderer;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = THUMB_SIZE;
      canvas.height = THUMB_SIZE;
      const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true,
        powerPreference: 'low-power',
      });
      renderer.setPixelRatio(1);
      renderer.setSize(THUMB_SIZE, THUMB_SIZE, false);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.setClearColor(0x000000, 0);
      const onLost = (e: Event) => {
        e.preventDefault();
        this.renderer?.dispose();
        this.renderer = null;
      };
      this.contextLostHandler = onLost;
      canvas.addEventListener('webglcontextlost', onLost, { passive: false });
      this.renderer = renderer;
      return renderer;
    } catch {
      this.failed = true;
      return null;
    }
  }

  public get(kind: BuildableKind): string | null {
    const cached = this.cache.get(kind);
    if (cached) return cached;

    const renderer = this.ensureRenderer();
    if (!renderer) return null;

    let visual: ReturnType<typeof createBuildableMesh> | null = null;
    try {
      const hint = FRAMING_HINTS[kind] ?? DEFAULT_FRAMING;
      // Disable shader melt inside thumbnail renderer so materials compile fast and match base look
      visual = createBuildableMesh(kind, this.mats, hint.mask ?? 0, 1, false, 1.0);
      const root = visual.group;

      // Hide helper rings, lights, and volumetric light shafts so bounding box & silhouette stay crisp
      if (visual.beamPivot) visual.beamPivot.visible = false;
      if (visual.wetBaseRing) visual.wetBaseRing.visible = false;
      if (visual.lanternLight) visual.lanternLight.intensity = 0;
      if (visual.glowHalos) visual.glowHalos.forEach((h) => { h.visible = false; });
      root.traverse((obj) => {
        if ((obj as THREE.Light).isLight) {
          obj.visible = false;
        }
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          if (m.material === this.mats.hiddenProxy) {
            m.visible = false;
          }
        }
      });

      this.scene.add(root);
      root.updateMatrixWorld(true);

      // Compute tight bounds across visible meshes only (zero per-icon Box3/Vector3 GC!)
      const box = this.scratchBox.makeEmpty();
      const meshBox = this.scratchMeshBox;
      root.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh && obj.visible) {
          let ancestorVisible = true;
          let cur: THREE.Object3D | null = obj;
          while (cur) {
            if (!cur.visible) {
              ancestorVisible = false;
              break;
            }
            cur = cur.parent;
          }
          if (!ancestorVisible) return;
          meshBox.setFromObject(obj);
          if (!meshBox.isEmpty()) box.union(meshBox);
        }
      });

      if (box.isEmpty()) {
        box.min.set(-0.5, 0, -0.5);
        box.max.set(0.5, 1, 0.5);
      }

      const center = box.getCenter(this.scratchCenter);
      const size = box.getSize(this.scratchSize);

      // Account for perspective foreshortening across all 3 axes using bounding sphere radius
      const horizExtent = Math.hypot(size.x, size.z);
      const vertExtent = size.y;
      const fovRad = THREE.MathUtils.degToRad(this.camera.fov);
      const sinHalf = Math.sin(fovRad * 0.5);

      const az = hint.azimuth;
      const el = hint.elevation;
      const radius = Math.max(horizExtent * 0.5, vertExtent * 0.5, 0.25);
      const projHeight = Math.max(
        vertExtent * Math.cos(el) + horizExtent * Math.sin(el) * 0.68,
        horizExtent * 0.72,
        0.35,
      );
      const dist = Math.max(
        (projHeight * 0.5 * hint.pad) / Math.tan(fovRad * 0.5),
        (radius * hint.pad) / Math.max(0.1, sinHalf) * 0.72,
        1.1,
      );

      this.camera.position.set(
        center.x + dist * Math.cos(el) * Math.sin(az),
        center.y + dist * Math.sin(el),
        center.z + dist * Math.cos(el) * Math.cos(az),
      );
      this.camera.lookAt(center);
      this.camera.updateProjectionMatrix();

      renderer.clear(true, true, true);
      renderer.render(this.scene, this.camera);

      // Compact WebP cuts thumbnail RAM by ~65-80% compared to PNG
      if (this.webpSupported === null) {
        const probe = renderer.domElement.toDataURL('image/webp', 0.82);
        this.webpSupported = probe.startsWith('data:image/webp');
        const url = this.webpSupported ? probe : renderer.domElement.toDataURL('image/png');
        this.cache.set(kind, url);
        return url;
      }
      const dataUrl = this.webpSupported
        ? renderer.domElement.toDataURL('image/webp', 0.82)
        : renderer.domElement.toDataURL('image/png');
      this.cache.set(kind, dataUrl);
      return dataUrl;
    } catch {
      return null;
    } finally {
      if (visual) {
        this.scene.remove(visual.group);
        this.disposeTemporary(visual.group);
      }
    }
  }

  private disposeTemporary(root: THREE.Object3D): void {
    const disposedGeos = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();
    root.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.isMesh) {
        if (m.geometry && !disposedGeos.has(m.geometry)) {
          disposedGeos.add(m.geometry);
          m.geometry.dispose();
        }
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        for (const mat of mats) {
          if (mat && !this.sharedMatSet.has(mat) && !disposedMats.has(mat)) {
            disposedMats.add(mat);
            mat.dispose();
          }
        }
      }
    });
  }

  public dispose(): void {
    this.cache.clear();
    if (this.renderer) {
      if (this.contextLostHandler) {
        this.renderer.domElement.removeEventListener('webglcontextlost', this.contextLostHandler);
        this.contextLostHandler = null;
      }
      this.renderer.dispose();
      this.renderer = null;
    }
  }
}
