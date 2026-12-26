import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import {
  Camera,
  Check,
  Download,
  Eye,
  EyeOff,
  FileJson,
  ImagePlus,
  Play,
  RotateCcw,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import {
  applyNaturalCharacterColors,
  createNaturalCharacter,
  disposeNaturalCharacter,
  NATURAL_PRESETS,
  updateNaturalCharacterAnimation,
  type CharacterColors,
  type CharacterOutfit,
  type CustomChibiConfig,
  type NaturalCharacterMood,
  type NaturalCharacterRig,
  type NaturalPresetId,
} from './game/naturalCharacter';

const STORAGE_KEY = 'benteng_pasir_custom_chibi_v1';

type ColorKey = 'skin' | 'hair' | 'shirt' | 'pantsOrSkirt' | 'shorts' | 'belt' | 'shoes' | 'accent';
type BottomStyle = 'shorts' | 'skirtA' | 'skirtPleated';
type ShoeStyle = 'sneakers' | 'sandals' | 'slipon';
type ChestPrint = 'none' | 'heart' | 'star' | 'plane';
type PoseOption = 'idle' | 'walk' | 'wave' | 'stretch' | 'sit' | 'crouch';

const COLOR_FIELDS: Array<{ key: ColorKey; label: string }> = [
  { key: 'skin', label: 'Kulit' },
  { key: 'hair', label: 'Rambut' },
  { key: 'shirt', label: 'Atasan' },
  { key: 'pantsOrSkirt', label: 'Bawahan' },
  { key: 'shorts', label: 'Celana dalam' },
  { key: 'belt', label: 'Sabuk' },
  { key: 'shoes', label: 'Sepatu / sandal' },
  { key: 'accent', label: 'Aksen / ikat' },
];

const PRESET_LIST: Array<{ id: NaturalPresetId; label: string; short: string }> = [
  { id: 'boyA', label: 'Cowok · Raglan & sneakers', short: 'Raglan' },
  { id: 'boyB', label: 'Cowok · Kaos bintang & sandal', short: 'Bintang' },
  { id: 'girlA', label: 'Cewek · Kaos & rok A-line', short: 'Rok A-Line' },
  { id: 'girlB', label: 'Cewek · Hati & rok lipit', short: 'Rok Lipit' },
];

const POSE_OPTIONS: Array<{ id: PoseOption; label: string }> = [
  { id: 'idle', label: 'Diam' },
  { id: 'walk', label: 'Jalan' },
  { id: 'wave', label: 'Sapa' },
  { id: 'stretch', label: 'Regang' },
  { id: 'sit', label: 'Duduk' },
  { id: 'crouch', label: 'Jongkok' },
];

const DEFAULT_SNEAKERS = { sole: 0xf6f3ec, lace: 0xffffff, sock: 0xfbfbf8 };

function colorToHex(value: number | undefined, fallback = 0x808080): string {
  const num = Number.isFinite(value) ? (value as number) : fallback;
  return `#${(Math.max(0, Math.min(0xffffff, Math.round(num)))).toString(16).padStart(6, '0')}`;
}

function normalizeColors(raw: Partial<CharacterColors> | undefined, base: CharacterColors): CharacterColors {
  const pick = (v: unknown, fb: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(0xffffff, Math.round(v))) : fb;
  return {
    skin: pick(raw?.skin, base.skin),
    hair: pick(raw?.hair, base.hair),
    shirt: pick(raw?.shirt, base.shirt),
    pantsOrSkirt: pick(raw?.pantsOrSkirt, base.pantsOrSkirt),
    shorts: pick(raw?.shorts, base.shorts ?? 0x1f2a44),
    belt: pick(raw?.belt, base.belt ?? 0x6e4024),
    shoes: pick(raw?.shoes, base.shoes),
    accent: pick(raw?.accent, base.accent ?? 0xef6f5f),
  };
}

function safeFilename(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9-_]+/g, '-').replace(/^-+|-+$/g, '') || 'chibi';
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function isValidPresetId(value: unknown): value is NaturalPresetId {
  return value === 'boyA' || value === 'boyB' || value === 'girlA' || value === 'girlB';
}

function readSavedConfig(): CustomChibiConfig | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CustomChibiConfig>;
    if (!parsed || parsed.format !== '3d-to-chibi' || !isValidPresetId(parsed.preset)) return null;
    const preset = NATURAL_PRESETS[parsed.preset];
    return {
      format: '3d-to-chibi',
      version: 1,
      name: typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name.trim().slice(0, 32) : 'Chibi Pantai',
      preset: parsed.preset,
      isSkirt: typeof parsed.isSkirt === 'boolean' ? parsed.isSkirt : preset.isSkirt,
      colors: normalizeColors(parsed.colors, preset.colors),
      outfit: parsed.outfit && typeof parsed.outfit === 'object' ? { ...parsed.outfit } : { ...preset.outfit },
      proportions: {
        headScale:
          typeof parsed.proportions?.headScale === 'number'
            ? THREE.MathUtils.clamp(parsed.proportions.headScale, 0.84, 1.2)
            : 1,
        overallScale:
          typeof parsed.proportions?.overallScale === 'number'
            ? THREE.MathUtils.clamp(parsed.proportions.overallScale, 0.82, 1.18)
            : 1,
      },
    };
  } catch {
    return null;
  }
}

function extractPaletteFromImage(url: string): Promise<string[]> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const size = 64;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve([]);
          return;
        }
        ctx.drawImage(img, 0, 0, size, size);
        const data = ctx.getImageData(0, 0, size, size).data;
        const buckets = new Map<string, { r: number; g: number; b: number; count: number }>();

        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a < 180) continue;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          // Skip extreme washed-out white background or pure black void
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          if (max > 246 && max - min < 16) continue;
          if (max < 16) continue;

          const qr = Math.round(r / 24) * 24;
          const qg = Math.round(g / 24) * 24;
          const qb = Math.round(b / 24) * 24;
          const key = `${qr},${qg},${qb}`;
          const prev = buckets.get(key);
          if (prev) {
            prev.r += r;
            prev.g += g;
            prev.b += b;
            prev.count += 1;
          } else {
            buckets.set(key, { r, g, b, count: 1 });
          }
        }

        const ranked = Array.from(buckets.values())
          .sort((a, b) => b.count - a.count)
          .map((bucket) => ({
            r: Math.round(bucket.r / bucket.count),
            g: Math.round(bucket.g / bucket.count),
            b: Math.round(bucket.b / bucket.count),
          }));

        const chosen: Array<{ r: number; g: number; b: number }> = [];
        for (const c of ranked) {
          if (chosen.length >= 5) break;
          const tooClose = chosen.some((p) => {
            const dr = p.r - c.r;
            const dg = p.g - c.g;
            const db = p.b - c.b;
            return dr * dr + dg * dg + db * db < 1900;
          });
          if (!tooClose) chosen.push(c);
        }

        const hexes = chosen.map(
          (c) =>
            `#${c.r.toString(16).padStart(2, '0')}${c.g.toString(16).padStart(2, '0')}${c.b.toString(16).padStart(2, '0')}`,
        );
        resolve(hexes);
      } catch {
        resolve([]);
      }
    };
    img.onerror = () => resolve([]);
    img.src = url;
  });
}

interface ThreeDToChibiProps {
  open: boolean;
  onClose: () => void;
  onApplyToBeach?: (config: CustomChibiConfig) => void;
}

export default function ThreeDToChibi({ open, onClose, onApplyToBeach }: ThreeDToChibiProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const dialogRef = useRef<HTMLElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const floorRef = useRef<THREE.Mesh | null>(null);
  const rigRef = useRef<NaturalCharacterRig | null>(null);
  const poseMoodRef = useRef<PoseOption>('idle');
  const scaleRef = useRef({ headScale: 1, overallScale: 1 });
  const colorsRef = useRef<CharacterColors>(normalizeColors(undefined, NATURAL_PRESETS.boyA.colors));

  const [presetId, setPresetId] = useState<NaturalPresetId>('boyA');
  const [isSkirt, setIsSkirt] = useState<boolean>(NATURAL_PRESETS.boyA.isSkirt);
  const [outfit, setOutfit] = useState<CharacterOutfit>({ ...NATURAL_PRESETS.boyA.outfit });
  const [colors, setColors] = useState<CharacterColors>(() =>
    normalizeColors(undefined, NATURAL_PRESETS.boyA.colors),
  );
  const [activeColorKey, setActiveColorKey] = useState<ColorKey>('shirt');
  const [headScale, setHeadScale] = useState(1);
  const [overallScale, setOverallScale] = useState(1);
  const [poseMood, setPoseMood] = useState<PoseOption>('idle');
  const [name, setName] = useState('Chibi Baru');

  const [reference, setReference] = useState<File | null>(null);
  const [palette, setPalette] = useState<string[]>([]);
  const [showOverlay, setShowOverlay] = useState(true);
  const [overlayOpacity, setOverlayOpacity] = useState(0.32);

  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  const initializedRef = useRef(false);
  const referenceUrl = useMemo(() => (reference ? URL.createObjectURL(reference) : null), [reference]);

  // Keep refs synced for animation loop & zero-rebuild updates
  useEffect(() => {
    poseMoodRef.current = poseMood;
  }, [poseMood]);

  useEffect(() => {
    colorsRef.current = colors;
    if (rigRef.current) applyNaturalCharacterColors(rigRef.current, colors);
  }, [colors]);

  useEffect(() => {
    scaleRef.current = { headScale, overallScale };
    if (rigRef.current) {
      rigRef.current.root.scale.setScalar(1.12 * overallScale);
      rigRef.current.head.scale.setScalar(headScale);
    }
  }, [headScale, overallScale]);

  // Load saved custom chibi once when modal opens
  useEffect(() => {
    if (!open || initializedRef.current) return;
    initializedRef.current = true;
    const saved = readSavedConfig();
    if (!saved) return;
    setPresetId(saved.preset);
    setIsSkirt(saved.isSkirt);
    setOutfit({ ...saved.outfit });
    setColors(saved.colors);
    setName(saved.name);
    setHeadScale(saved.proportions.headScale);
    setOverallScale(saved.proportions.overallScale);
  }, [open]);

  // Extract 5 dominant colors from local reference image
  useEffect(() => {
    if (!referenceUrl) {
      setPalette([]);
      return;
    }
    let cancelled = false;
    extractPaletteFromImage(referenceUrl).then((extracted) => {
      if (!cancelled) setPalette(extracted);
    });
    return () => {
      cancelled = true;
      URL.revokeObjectURL(referenceUrl);
    };
  }, [referenceUrl]);

  // Three.js studio scene (runs once per open, zero THREE.Clock usage)
  useEffect(() => {
    if (!open || !viewportRef.current) return;
    const mount = viewportRef.current;
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(35, 1, 0.05, 40);
    camera.position.set(2.15, 1.52, 3.65);
    camera.lookAt(0, 0.78, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: false });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.className = 'relative z-10 block h-full w-full';
    mount.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.82, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 1.6;
    controls.maxDistance = 6.8;
    controls.maxPolarAngle = Math.PI * 0.48;

    scene.add(new THREE.HemisphereLight(0xfff6e8, 0x7a6f60, 2.3));
    const keyLight = new THREE.DirectionalLight(0xfff0d7, 3.0);
    keyLight.position.set(-3.5, 6, 4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xc9e6f4, 1.4);
    fillLight.position.set(3, 2.7, -3);
    scene.add(fillLight);

    const floorGeo = new THREE.CircleGeometry(1.18, 64);
    const floorMat = new THREE.MeshStandardMaterial({ color: '#e6d8b9', roughness: 0.96 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.035;
    floor.receiveShadow = true;
    scene.add(floor);
    floorRef.current = floor;

    const resize = () => {
      const width = Math.max(1, mount.clientWidth);
      const height = Math.max(1, mount.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);
    resize();

    const startTime = performance.now();
    let frameId = 0;
    const animate = (now: number) => {
      frameId = window.requestAnimationFrame(animate);
      const elapsed = (now - startTime) * 0.001;
      const rig = rigRef.current;
      if (rig) {
        const mood: NaturalCharacterMood = poseMoodRef.current;
        updateNaturalCharacterAnimation(rig, elapsed, mood === 'walk' ? 1.35 : 0, mood);
      }
      controls.update();
      renderer.render(scene, camera);
    };
    frameId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      const rig = rigRef.current;
      if (rig) {
        scene.remove(rig.root);
        disposeNaturalCharacter(rig);
        rigRef.current = null;
      }
      scene.clear();
      floorGeo.dispose();
      floorMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      rendererRef.current = null;
      cameraRef.current = null;
      floorRef.current = null;
      sceneRef.current = null;
    };
  }, [open]);

  // Structural rig rebuild ONLY when silhouette/outfit changes (NOT on color or slider drags)
  const outfitKey = JSON.stringify(outfit);
  useEffect(() => {
    const scene = sceneRef.current;
    if (!open || !scene) return;

    const parsedOutfit = JSON.parse(outfitKey) as CharacterOutfit;
    const rig = createNaturalCharacter(colorsRef.current, isSkirt, parsedOutfit);
    rig.root.scale.setScalar(1.12 * scaleRef.current.overallScale);
    rig.head.scale.setScalar(scaleRef.current.headScale);
    applyNaturalCharacterColors(rig, colorsRef.current);
    scene.add(rig.root);
    rigRef.current = rig;

    return () => {
      scene.remove(rig.root);
      disposeNaturalCharacter(rig);
      if (rigRef.current === rig) rigRef.current = null;
    };
  }, [open, presetId, isSkirt, outfitKey]);

  useEffect(() => {
    if (open) dialogRef.current?.focus();
  }, [open]);

  if (!open) return null;

  const bottomStyle: BottomStyle = !isSkirt ? 'shorts' : outfit.pleatedSkirt ? 'skirtPleated' : 'skirtA';
  const shoeStyle: ShoeStyle = outfit.sandals ? 'sandals' : outfit.sneakers ? 'sneakers' : 'slipon';
  const chestPrint: ChestPrint = outfit.heartPrint
    ? 'heart'
    : outfit.starPrint
      ? 'star'
      : outfit.planePrint
        ? 'plane'
        : 'none';

  const buildConfig = (): CustomChibiConfig => ({
    format: '3d-to-chibi',
    version: 1,
    name: name.trim() || 'Chibi Baru',
    preset: presetId,
    isSkirt,
    colors: { ...colors },
    outfit: { ...outfit },
    proportions: { headScale, overallScale },
  });

  const changePreset = (next: NaturalPresetId) => {
    const p = NATURAL_PRESETS[next];
    setPresetId(next);
    setIsSkirt(p.isSkirt);
    setOutfit({ ...p.outfit });
    setColors(normalizeColors(undefined, p.colors));
    setError('');
    setStatus('');
  };

  const changeBottomStyle = (style: BottomStyle) => {
    if (style === 'shorts') {
      setIsSkirt(false);
      setOutfit((prev) => ({ ...prev, boy: true, pleatedSkirt: false }));
    } else if (style === 'skirtA') {
      setIsSkirt(true);
      setOutfit((prev) => ({ ...prev, boy: false, pleatedSkirt: false, rolledShorts: false }));
    } else {
      setIsSkirt(true);
      setOutfit((prev) => ({ ...prev, boy: false, pleatedSkirt: true, rolledShorts: false }));
    }
  };

  const changeShoeStyle = (style: ShoeStyle) => {
    setOutfit((prev) => {
      const next: CharacterOutfit = { ...prev };
      delete next.sandals;
      delete next.sneakers;
      if (style === 'sandals') next.sandals = true;
      if (style === 'sneakers') next.sneakers = { ...DEFAULT_SNEAKERS };
      return next;
    });
  };

  const changeChestPrint = (print: ChestPrint) => {
    setOutfit((prev) => {
      const next: CharacterOutfit = { ...prev };
      delete next.heartPrint;
      delete next.starPrint;
      delete next.planePrint;
      if (print === 'heart') next.heartPrint = colors.accent ?? 0xef6f62;
      if (print === 'star') next.starPrint = 0x2aa39b;
      if (print === 'plane') next.planePrint = 0xf2c14e;
      return next;
    });
  };

  const toggleRaglan = () => {
    setOutfit((prev) => {
      const next: CharacterOutfit = { ...prev };
      if (next.raglan) delete next.raglan;
      else next.raglan = 0x2b3e63;
      return next;
    });
  };

  const toggleRolledShorts = () => {
    setOutfit((prev) => ({ ...prev, rolledShorts: !prev.rolledShorts }));
  };

  const changeColor = (key: ColorKey, hexValue: string) => {
    const parsed = Number.parseInt(hexValue.slice(1), 16);
    if (!Number.isFinite(parsed)) return;
    setColors((current) => ({ ...current, [key]: parsed }));
  };

  const applySwatchToActive = (hex: string) => {
    changeColor(activeColorKey, hex);
    const label = COLOR_FIELDS.find((f) => f.key === activeColorKey)?.label ?? activeColorKey;
    setStatus(`Warna ${label.toLowerCase()} diperbarui ke ${hex.toUpperCase()}.`);
    setError('');
  };

  const handleReference = (file: File | undefined) => {
    setError('');
    setStatus('');
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Pilih file gambar yang valid (PNG, JPG, atau WebP).');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setError('Ukuran gambar maksimal 12 MB.');
      return;
    }
    setReference(file);
    setShowOverlay(true);
  };

  const handleImportJson = async (file: File | undefined) => {
    setError('');
    setStatus('');
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<CustomChibiConfig>;
      if (!parsed || parsed.format !== '3d-to-chibi' || !isValidPresetId(parsed.preset)) {
        setError('Format JSON tidak dikenali. Gunakan file hasil simpan 3D to Chibi.');
        return;
      }
      const base = NATURAL_PRESETS[parsed.preset];
      setPresetId(parsed.preset);
      setIsSkirt(typeof parsed.isSkirt === 'boolean' ? parsed.isSkirt : base.isSkirt);
      setOutfit(parsed.outfit && typeof parsed.outfit === 'object' ? { ...parsed.outfit } : { ...base.outfit });
      setColors(normalizeColors(parsed.colors, base.colors));
      if (typeof parsed.name === 'string' && parsed.name.trim()) setName(parsed.name.trim().slice(0, 32));
      if (typeof parsed.proportions?.headScale === 'number') {
        setHeadScale(THREE.MathUtils.clamp(parsed.proportions.headScale, 0.84, 1.2));
      }
      if (typeof parsed.proportions?.overallScale === 'number') {
        setOverallScale(THREE.MathUtils.clamp(parsed.proportions.overallScale, 0.82, 1.18));
      }
      setStatus(`Desain "${parsed.name || 'Chibi'}" berhasil dimuat.`);
    } catch {
      setError('Gagal membaca file JSON. Pastikan file tidak rusak.');
    }
  };

  const handleApplyToBeach = () => {
    const config = buildConfig();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // ignore quota errors
    }
    if (onApplyToBeach) {
      onApplyToBeach(config);
      return;
    }
    setStatus(`"${config.name}" tersimpan dan siap dipakai di pantai.`);
    setError('');
  };

  const downloadConfiguration = () => {
    const config = buildConfig();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // ignore quota errors
    }
    downloadBlob(
      new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' }),
      `${safeFilename(name)}.json`,
    );
    setStatus('Konfigurasi JSON berhasil diunduh.');
    setError('');
  };

  const takeTransparentSnapshot = () => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    const floor = floorRef.current;
    if (!renderer || !scene || !camera) return;

    const prevFloor = floor ? floor.visible : true;
    const prevBg = scene.background;
    if (floor) floor.visible = false;
    scene.background = null;
    renderer.render(scene, camera);

    const dataUrl = renderer.domElement.toDataURL('image/png');
    if (floor) floor.visible = prevFloor;
    scene.background = prevBg;
    renderer.render(scene, camera);

    const anchor = document.createElement('a');
    anchor.href = dataUrl;
    anchor.download = `${safeFilename(name)}.png`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setStatus('Snapshot PNG transparan berhasil disimpan.');
    setError('');
  };

  const downloadModel = () => {
    const rig = rigRef.current;
    if (!rig || isExporting) return;
    setIsExporting(true);
    setStatus('');
    setError('');
    try {
      new GLTFExporter().parse(
        rig.root,
        (result) => {
          if (!(result instanceof ArrayBuffer)) {
            setError('Ekspor GLB tidak menghasilkan file biner yang valid.');
            setIsExporting(false);
            return;
          }
          downloadBlob(new Blob([result], { type: 'model/gltf-binary' }), `${safeFilename(name)}.glb`);
          setStatus('Model GLB berhasil dibuat dan diunduh.');
          setIsExporting(false);
        },
        (exportError) => {
          setError(exportError.message || 'Model tidak dapat diekspor sebagai GLB.');
          setIsExporting(false);
        },
        { binary: true, maxTextureSize: 1024 },
      );
    } catch (exportError) {
      setError(exportError instanceof Error ? exportError.message : 'Terjadi kesalahan saat mengekspor model.');
      setIsExporting(false);
    }
  };

  const activeColorLabel = COLOR_FIELDS.find((f) => f.key === activeColorKey)?.label ?? 'Warna';

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-[60] flex items-center justify-center bg-[#141311]/55 p-3 sm:p-6"
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.key === 'Escape') onClose();
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="chibi-tool-title"
        ref={dialogRef}
        tabIndex={-1}
        className="postcard-frame relative flex max-h-[94vh] w-full max-w-6xl flex-col rounded-[24px] text-[#2c251d] shadow-[0_24px_64px_rgba(20,19,17,0.38)] outline-none"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup 3D to Chibi"
          className="absolute -right-2.5 -top-2.5 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-[#141311] text-[#fbf5e4] shadow-[0_6px_16px_rgba(20,19,17,0.3)] transition-transform hover:scale-105 active:scale-95"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[20px] bg-[#fbf5e4]">
          {/* Header */}
          <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#d8cbb0] bg-[#f4ecd3] px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1b82d1] text-white shadow-[0_4px_12px_rgba(27,130,209,0.3)]">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h2 id="chibi-tool-title" className="font-display text-lg font-bold leading-tight text-[#2c251d] sm:text-xl">
                  Studio 3D to Chibi
                </h2>
                <p className="text-[11px] font-medium text-[#6c604e]">
                  Rancang warna, busana, &amp; pose — lalu kirim langsung ke pantai.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 pr-5 sm:pr-0">
              <label className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#cfc1a5] bg-[#fbf5e4] px-3 py-2 text-[11px] font-bold text-[#3f362b] shadow-sm transition-colors hover:bg-white">
                <FileJson className="h-3.5 w-3.5 text-[#1b82d1]" />
                <span>Impor JSON</span>
                <input
                  type="file"
                  accept="application/json,.json"
                  className="sr-only"
                  onChange={(e) => {
                    void handleImportJson(e.currentTarget.files?.[0]);
                    e.currentTarget.value = '';
                  }}
                />
              </label>
              <button
                type="button"
                onClick={handleApplyToBeach}
                className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1b82d1] px-3.5 py-2 text-[11px] font-bold text-white shadow-[0_4px_12px_rgba(27,130,209,0.3)] transition-colors hover:bg-[#166db0]"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Pakai di Pantai</span>
              </button>
            </div>
          </header>

          {/* Main Grid */}
          <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[minmax(0,1.28fr)_minmax(340px,0.72fr)] lg:overflow-hidden">
            {/* 3D Studio Viewport */}
            <div className="relative flex min-h-[320px] flex-col bg-[radial-gradient(circle_at_50%_40%,#fffaf0_0%,#f1e7ce_68%,#e5d8b8_100%)] sm:min-h-[410px] lg:min-h-0">
              <div ref={viewportRef} className="relative flex-1 overflow-hidden">
                {/* Transparent reference image overlay behind the 3D WebGL canvas */}
                {referenceUrl && showOverlay && (
                  <img
                    src={referenceUrl}
                    alt=""
                    aria-hidden="true"
                    style={{ opacity: overlayOpacity }}
                    className="pointer-events-none absolute inset-0 z-0 h-full w-full select-none object-contain p-6"
                  />
                )}
              </div>

              {/* Top Controls on Viewport */}
              <div className="pointer-events-none absolute left-3 right-3 top-3 z-20 flex items-center justify-between gap-2">
                <span className="rounded-xl border border-[#d8cbb0] bg-[#fbf5e4] px-3 py-1.5 text-[10px] font-bold text-[#5e5242] shadow-sm">
                  Seret untuk putar · Gulir untuk zoom
                </span>
                <div className="pointer-events-auto flex items-center gap-1.5">
                  {referenceUrl && (
                    <button
                      type="button"
                      onClick={() => setShowOverlay((v) => !v)}
                      className={`flex cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[10px] font-bold shadow-sm transition-colors ${
                        showOverlay
                          ? 'border-[#1b82d1] bg-[#1b82d1] text-white'
                          : 'border-[#d8cbb0] bg-[#fbf5e4] text-[#4c4236] hover:bg-white'
                      }`}
                    >
                      {showOverlay ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      <span>Overlay</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={takeTransparentSnapshot}
                    title="Simpan Snapshot PNG Transparan"
                    className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#d8cbb0] bg-[#fbf5e4] px-2.5 py-1.5 text-[10px] font-bold text-[#4c4236] shadow-sm transition-colors hover:bg-white"
                  >
                    <Camera className="h-3.5 w-3.5 text-[#1b82d1]" />
                    <span>PNG</span>
                  </button>
                </div>
              </div>

              {/* Bottom Pose Selector Bar */}
              <div className="z-20 flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#e1d4b8] bg-[#f4ecd3] px-3 py-2.5">
                <div className="flex max-w-[140px] items-center gap-1.5 truncate sm:max-w-[180px]">
                  <span className="truncate font-display text-xs font-bold text-[#2c251d]">
                    {name.trim() || 'Chibi Baru'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Pratinjau pose">
                  {POSE_OPTIONS.map((p) => {
                    const active = poseMood === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPoseMood(p.id)}
                        aria-pressed={active}
                        className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                          active
                            ? 'border-[#1b82d1] bg-[#1b82d1] text-white'
                            : 'border-[#d6c8ad] bg-[#fbf5e4] text-[#4e4437] hover:bg-white'
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Inspector Panel */}
            <aside className="dock-scroll min-h-0 space-y-4 overflow-y-auto border-t border-[#d8cbb0] bg-[#fbf5e4] p-4 sm:p-5 lg:border-l lg:border-t-0">
              {/* Name & Base Preset */}
              <div className="space-y-2.5">
                <div>
                  <label htmlFor="chibi-name" className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-[#6b5e4d]">
                    Nama karakter
                  </label>
                  <input
                    id="chibi-name"
                    value={name}
                    maxLength={32}
                    onChange={(event) => setName(event.currentTarget.value)}
                    placeholder="Contoh: Bintang Pantai"
                    className="w-full rounded-xl border border-[#d6c8ad] bg-white px-3 py-2 text-xs font-bold text-[#2c251d] outline-none focus:border-[#1b82d1]"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-[#6b5e4d]">Preset dasar</span>
                    <button
                      type="button"
                      onClick={() => changePreset(presetId)}
                      className="flex cursor-pointer items-center gap-1 text-[10px] font-bold text-[#1b82d1] hover:underline"
                    >
                      <RotateCcw className="h-3 w-3" /> Reset
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {PRESET_LIST.map((p) => {
                      const active = presetId === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => changePreset(p.id)}
                          className={`flex cursor-pointer items-center justify-between rounded-xl border px-2.5 py-2 text-left text-[11px] font-bold transition-colors ${
                            active
                              ? 'border-[#1b82d1] bg-[#eaf4fc] text-[#125a93]'
                              : 'border-[#ddd0b8] bg-[#f4ecd3] text-[#4c4235] hover:bg-[#efe4c5]'
                          }`}
                        >
                          <span className="truncate">{p.short}</span>
                          {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#1b82d1]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Smart Reference Image & Palette Extractor */}
              <div className="space-y-2 rounded-2xl border border-[#dfd3ba] bg-[#f4ecd3] p-3">
                <div className="flex items-center justify-between">
                  <label htmlFor="chibi-reference" className="text-[11px] font-bold uppercase tracking-wide text-[#5f5343]">
                    Gambar referensi &amp; palet
                  </label>
                  <span className="text-[10px] font-semibold text-[#7b6f5d]">Lokal</span>
                </div>

                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#b6a686] bg-[#fbf5e4] px-3 py-2 text-[11px] font-bold text-[#3f362a] transition-colors hover:bg-white">
                  <ImagePlus className="h-4 w-4 text-[#1b82d1]" />
                  <span>{reference ? 'Ganti gambar referensi' : 'Unggah gambar acuan'}</span>
                  <Upload className="h-3.5 w-3.5 opacity-70" />
                  <input
                    id="chibi-reference"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => handleReference(event.currentTarget.files?.[0])}
                  />
                </label>

                {referenceUrl ? (
                  <div className="space-y-2.5 pt-1">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={referenceUrl}
                        alt="Gambar referensi karakter"
                        className="h-14 w-14 shrink-0 rounded-xl border border-[#d6c8ad] bg-white object-contain"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[11px] font-bold text-[#2c251d]">
                          {reference?.name || 'Referensi terpilih'}
                        </div>
                        <button
                          type="button"
                          onClick={() => setReference(null)}
                          className="mt-0.5 cursor-pointer text-[10px] font-bold text-[#b13e34] hover:underline"
                        >
                          Hapus gambar
                        </button>
                      </div>
                    </div>

                    {showOverlay && (
                      <label className="block">
                        <span className="mb-1 flex justify-between text-[10px] font-bold text-[#5e5242]">
                          <span>Transparansi Overlay</span>
                          <span className="tabular-nums">{Math.round(overlayOpacity * 100)}%</span>
                        </span>
                        <input
                          type="range"
                          min={0.08}
                          max={0.75}
                          step={0.01}
                          value={overlayOpacity}
                          onChange={(e) => setOverlayOpacity(Number(e.currentTarget.value))}
                          className="sc-slider sc-slider-compact w-full"
                        />
                      </label>
                    )}

                    {palette.length > 0 && (
                      <div>
                        <div className="mb-1 text-[10px] font-bold text-[#5e5242]">
                          Klik warna palet → terapkan ke <span className="text-[#1b82d1]">{activeColorLabel}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {palette.map((hex) => (
                            <button
                              key={hex}
                              type="button"
                              title={`Terapkan ${hex.toUpperCase()} ke ${activeColorLabel}`}
                              onClick={() => applySwatchToActive(hex)}
                              style={{ backgroundColor: hex }}
                              className="h-7 flex-1 cursor-pointer rounded-lg border-2 border-white shadow-[0_2px_6px_rgba(20,19,17,0.2)] transition-transform hover:scale-105"
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-[10px] leading-relaxed text-[#716453]">
                    Unggah gambar untuk mengekstrak 5 warna dominan otomatis dan menampilkannya sebagai overlay transparan di belakang chibi.
                  </p>
                )}
              </div>

              {/* All 8 Material Colors */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-[#6b5e4d]">
                    Warna material (8 bagian)
                  </span>
                  <span className="text-[10px] font-bold text-[#1b82d1]">Target: {activeColorLabel}</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {COLOR_FIELDS.map(({ key, label }) => {
                    const isActive = activeColorKey === key;
                    return (
                      <div
                        key={key}
                        onClick={() => setActiveColorKey(key)}
                        className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                          isActive
                            ? 'border-[#1b82d1] bg-[#eaf4fc] text-[#125a93]'
                            : 'border-[#dfd3ba] bg-white text-[#41382d] hover:border-[#c9b99c]'
                        }`}
                      >
                        <span className="truncate">{label}</span>
                        <input
                          type="color"
                          aria-label={`Warna ${label}`}
                          value={colorToHex(colors[key])}
                          onFocus={() => setActiveColorKey(key)}
                          onChange={(event) => {
                            setActiveColorKey(key);
                            changeColor(key, event.currentTarget.value);
                          }}
                          className="h-6 w-8 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Full Outfit Controls */}
              <div className="space-y-2.5 border-t border-[#e1d4b8] pt-3">
                <div className="text-[11px] font-bold uppercase tracking-wide text-[#6b5e4d]">Detail busana</div>

                <div>
                  <span className="mb-1 block text-[10px] font-bold text-[#6c604e]">Model bawahan</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'shorts', label: 'Celana' },
                        { id: 'skirtA', label: 'Rok A-Line' },
                        { id: 'skirtPleated', label: 'Rok Lipit' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => changeBottomStyle(opt.id)}
                        className={`cursor-pointer rounded-lg border px-2 py-1.5 text-[10px] font-bold transition-colors ${
                          bottomStyle === opt.id
                            ? 'border-[#1b82d1] bg-[#1b82d1] text-white'
                            : 'border-[#d8cbb0] bg-[#f4ecd3] text-[#4c4235] hover:bg-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="mb-1 block text-[10px] font-bold text-[#6c604e]">Alas kaki</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'sneakers', label: 'Sneakers' },
                        { id: 'sandals', label: 'Sandal' },
                        { id: 'slipon', label: 'Slip-on' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => changeShoeStyle(opt.id)}
                        className={`cursor-pointer rounded-lg border px-2 py-1.5 text-[10px] font-bold transition-colors ${
                          shoeStyle === opt.id
                            ? 'border-[#1b82d1] bg-[#1b82d1] text-white'
                            : 'border-[#d8cbb0] bg-[#f4ecd3] text-[#4c4235] hover:bg-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="mb-1 block text-[10px] font-bold text-[#6c604e]">Motif dada</span>
                  <div className="grid grid-cols-4 gap-1">
                    {(
                      [
                        { id: 'none', label: 'Polos' },
                        { id: 'heart', label: 'Hati' },
                        { id: 'star', label: 'Bintang' },
                        { id: 'plane', label: 'Pesawat' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => changeChestPrint(opt.id)}
                        className={`cursor-pointer rounded-lg border px-1.5 py-1.5 text-[10px] font-bold transition-colors ${
                          chestPrint === opt.id
                            ? 'border-[#1b82d1] bg-[#1b82d1] text-white'
                            : 'border-[#d8cbb0] bg-[#f4ecd3] text-[#4c4235] hover:bg-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={toggleRaglan}
                    aria-pressed={!!outfit.raglan}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-[10px] font-bold transition-colors ${
                      outfit.raglan
                        ? 'border-[#1b82d1] bg-[#eaf4fc] text-[#125a93]'
                        : 'border-[#d8cbb0] bg-white text-[#574c3e]'
                    }`}
                  >
                    Lengan Raglan: {outfit.raglan ? 'Aktif' : 'Mati'}
                  </button>
                  <button
                    type="button"
                    disabled={isSkirt}
                    onClick={toggleRolledShorts}
                    aria-pressed={!!outfit.rolledShorts}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-[10px] font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                      outfit.rolledShorts && !isSkirt
                        ? 'border-[#1b82d1] bg-[#eaf4fc] text-[#125a93]'
                        : 'border-[#d8cbb0] bg-white text-[#574c3e]'
                    }`}
                  >
                    Kelim Gulung: {outfit.rolledShorts && !isSkirt ? 'Aktif' : 'Mati'}
                  </button>
                </div>
              </div>

              {/* Proportions */}
              <div className="space-y-3 border-t border-[#e1d4b8] pt-3">
                <label className="block">
                  <span className="mb-1 flex justify-between text-[11px] font-bold text-[#4a4034]">
                    <span>Proporsi kepala</span>
                    <span className="tabular-nums text-[#1b82d1]">{headScale.toFixed(2)}×</span>
                  </span>
                  <input
                    type="range"
                    min={0.84}
                    max={1.2}
                    step={0.01}
                    value={headScale}
                    onChange={(event) => setHeadScale(Number(event.currentTarget.value))}
                    className="sc-slider w-full"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 flex justify-between text-[11px] font-bold text-[#4a4034]">
                    <span>Ukuran keseluruhan</span>
                    <span className="tabular-nums text-[#1b82d1]">{overallScale.toFixed(2)}×</span>
                  </span>
                  <input
                    type="range"
                    min={0.82}
                    max={1.18}
                    step={0.01}
                    value={overallScale}
                    onChange={(event) => setOverallScale(Number(event.currentTarget.value))}
                    className="sc-slider w-full"
                  />
                </label>
              </div>

              {/* Export Actions */}
              <div className="grid grid-cols-2 gap-2 border-t border-[#e1d4b8] pt-3">
                <button
                  type="button"
                  onClick={downloadConfiguration}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#cfc1a5] bg-[#f4ecd3] px-3 py-2.5 text-[11px] font-bold text-[#3f362a] transition-colors hover:bg-white"
                >
                  <Download className="h-4 w-4 text-[#1b82d1]" /> Simpan JSON
                </button>
                <button
                  type="button"
                  onClick={downloadModel}
                  disabled={isExporting}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#141311] px-3 py-2.5 text-[11px] font-bold text-[#fbf5e4] transition-colors hover:bg-[#2a2722] disabled:cursor-wait disabled:opacity-60"
                >
                  <Download className="h-4 w-4" /> {isExporting ? 'Membuat GLB…' : 'Unduh GLB'}
                </button>
              </div>

              {status && (
                <p role="status" className="rounded-xl bg-[#e7f6ea] px-3 py-2 text-[11px] font-bold text-[#1f6a33]">
                  {status}
                </p>
              )}
              {error && (
                <p role="alert" className="rounded-xl bg-[#fceae8] px-3 py-2 text-[11px] font-bold text-[#9f2f27]">
                  {error}
                </p>
              )}
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
