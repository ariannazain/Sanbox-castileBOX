import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { Download, Footprints, ImagePlus, RotateCcw, Sparkles, Upload, X } from 'lucide-react';
import {
  createNaturalCharacter,
  disposeNaturalCharacter,
  NATURAL_PRESETS,
  updateNaturalCharacterAnimation,
  type CharacterColors,
  type NaturalCharacterRig,
  type NaturalPresetId,
} from './game/naturalCharacter';

type ColorKey = 'skin' | 'hair' | 'shirt' | 'pantsOrSkirt' | 'shoes';

const COLOR_FIELDS: Array<{ key: ColorKey; label: string }> = [
  { key: 'skin', label: 'Kulit' },
  { key: 'hair', label: 'Rambut' },
  { key: 'shirt', label: 'Atasan' },
  { key: 'pantsOrSkirt', label: 'Bawahan' },
  { key: 'shoes', label: 'Sepatu / sandal' },
];

const PRESET_LABELS: Record<NaturalPresetId, string> = {
  boyA: 'Cowok · Raglan & sneakers',
  boyB: 'Cowok · Kaos bintang & sandal',
  girlA: 'Cewek · Kaos merah & rok teal',
  girlB: 'Cewek · Kaos hati & rok lipit',
};

function colorToHex(value: number): string {
  return `#${value.toString(16).padStart(6, '0').slice(-6)}`;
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

interface ThreeDToChibiProps {
  open: boolean;
  onClose: () => void;
}

export default function ThreeDToChibi({ open, onClose }: ThreeDToChibiProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const dialogRef = useRef<HTMLElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rigRef = useRef<NaturalCharacterRig | null>(null);
  const walkingRef = useRef(false);
  const [presetId, setPresetId] = useState<NaturalPresetId>('boyA');
  const [colors, setColors] = useState<CharacterColors>({ ...NATURAL_PRESETS.boyA.colors });
  const [headScale, setHeadScale] = useState(1);
  const [overallScale, setOverallScale] = useState(1);
  const [walking, setWalking] = useState(false);
  const [reference, setReference] = useState<File | null>(null);
  const [name, setName] = useState('Chibi Baru');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const referenceUrl = useMemo(() => (reference ? URL.createObjectURL(reference) : null), [reference]);

  useEffect(() => {
    if (!referenceUrl) return;
    return () => URL.revokeObjectURL(referenceUrl);
  }, [referenceUrl]);

  useEffect(() => {
    walkingRef.current = walking;
  }, [walking]);

  useEffect(() => {
    if (!open || !viewportRef.current) return;
    const mount = viewportRef.current;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f5efe4');
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(35, 1, 0.05, 40);
    camera.position.set(2.25, 1.55, 3.8);
    camera.lookAt(0, 0.78, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = 'block h-full w-full';
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.82, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 1.6;
    controls.maxDistance = 7;
    controls.maxPolarAngle = Math.PI * 0.48;

    scene.add(new THREE.HemisphereLight(0xfff4e4, 0x74695c, 2.2));
    const keyLight = new THREE.DirectionalLight(0xfff0d7, 3.1);
    keyLight.position.set(-3.5, 6, 4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xc9e6f4, 1.35);
    fillLight.position.set(3, 2.7, -3);
    scene.add(fillLight);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(1.3, 64),
      new THREE.MeshStandardMaterial({ color: '#e8dcc8', roughness: 0.96 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.035;
    floor.receiveShadow = true;
    scene.add(floor);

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

    const clock = new THREE.Clock();
    let frameId = 0;
    const animate = () => {
      frameId = window.requestAnimationFrame(animate);
      const rig = rigRef.current;
      if (rig) updateNaturalCharacterAnimation(rig, clock.getElapsedTime(), walkingRef.current ? 1.35 : 0);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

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
      floor.geometry.dispose();
      (floor.material as THREE.Material).dispose();
      renderer.dispose();
      renderer.domElement.remove();
      sceneRef.current = null;
    };
  }, [open]);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!open || !scene) return;

    const preset = NATURAL_PRESETS[presetId];
    const rig = createNaturalCharacter(colors, preset.isSkirt, preset.outfit);
    rig.root.scale.setScalar(1.12 * overallScale);
    rig.head.scale.setScalar(headScale);
    scene.add(rig.root);
    rigRef.current = rig;

    return () => {
      scene.remove(rig.root);
      disposeNaturalCharacter(rig);
      if (rigRef.current === rig) rigRef.current = null;
    };
  }, [open, presetId, colors, headScale, overallScale]);

  useEffect(() => {
    if (open) dialogRef.current?.focus();
  }, [open]);

  if (!open) return null;

  const changePreset = (next: NaturalPresetId) => {
    setPresetId(next);
    setColors({ ...NATURAL_PRESETS[next].colors });
    setError('');
    setStatus('');
  };

  const changeColor = (key: ColorKey, value: string) => {
    setColors((current) => ({ ...current, [key]: Number.parseInt(value.slice(1), 16) }));
  };

  const handleReference = (file: File | undefined) => {
    setError('');
    setStatus('');
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Pilih file gambar yang valid.');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setError('Ukuran gambar maksimal 12 MB.');
      return;
    }
    setReference(file);
  };

  const downloadConfiguration = () => {
    const preset = NATURAL_PRESETS[presetId];
    const config = {
      format: '3d-to-chibi',
      version: 1,
      name: name.trim() || 'Chibi Baru',
      preset: presetId,
      colors: Object.fromEntries(COLOR_FIELDS.map(({ key }) => [key, colors[key]])),
      outfit: preset.outfit,
      proportions: { headScale, overallScale },
    };
    downloadBlob(new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' }), `${safeFilename(name)}.json`);
    setStatus('Konfigurasi desain berhasil diunduh.');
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

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-[60] flex items-center justify-center bg-[#171817]/70 p-2 backdrop-blur-sm sm:p-5"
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
        className="flex max-h-[96vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-[#e7d8c0] bg-[#fbf6ec] text-[#2c251d] shadow-2xl outline-none"
      >
        <header className="flex shrink-0 items-center justify-between border-b border-[#e4d7c3] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#2d6f8e] text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 id="chibi-tool-title" className="font-display text-lg font-bold sm:text-xl">3D to Chibi</h2>
              <p className="text-[11px] text-[#746958]">Buat karakter chibi dari referensi, langsung di browser.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup 3D to Chibi"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[#5b5144] hover:bg-black/5"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[minmax(0,1.3fr)_minmax(320px,0.7fr)] lg:overflow-hidden">
          <div className="relative min-h-[300px] bg-[#f2eadc] sm:min-h-[390px] lg:min-h-0">
            <div ref={viewportRef} className="absolute inset-0" />
            <div className="pointer-events-none absolute left-3 top-3 rounded-xl bg-[#fbf6ec]/85 px-3 py-1.5 text-[10px] font-semibold text-[#625746] shadow-sm">
              Seret untuk memutar · Gulir untuk zoom
            </div>
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
              <span className="max-w-[55%] truncate rounded-xl bg-[#fbf6ec]/90 px-3 py-2 text-xs font-bold shadow-sm">{name || 'Chibi Baru'}</span>
              <button
                type="button"
                onClick={() => setWalking((value) => !value)}
                aria-pressed={walking}
                className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold shadow-sm ${walking ? 'bg-[#2d6f8e] text-white' : 'bg-[#fbf6ec]/95 text-[#3d3429]'}`}
              >
                {walking ? <RotateCcw className="h-4 w-4" /> : <Footprints className="h-4 w-4" />}
                {walking ? 'Diamkan' : 'Uji gerak'}
              </button>
            </div>
          </div>

          <aside className="min-h-0 space-y-4 overflow-y-auto border-t border-[#e4d7c3] p-4 dock-scroll sm:p-5 lg:border-l lg:border-t-0">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="chibi-reference" className="text-xs font-bold">Gambar referensi</label>
                <span className="text-[10px] text-[#827766]">Maks. 12 MB</span>
              </div>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#bcae98] bg-white/60 px-3 py-2.5 text-xs font-semibold hover:bg-white">
                <ImagePlus className="h-4 w-4" />
                <span>{reference ? 'Ganti gambar' : 'Unggah gambar dari perangkat'}</span>
                <Upload className="h-3.5 w-3.5" />
                <input
                  id="chibi-reference"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(event) => handleReference(event.currentTarget.files?.[0])}
                />
              </label>
              {referenceUrl ? (
                <div className="mt-2 flex gap-3 rounded-xl bg-white/70 p-2">
                  <img src={referenceUrl} alt="Gambar referensi karakter" className="h-20 w-16 rounded-lg bg-[#eee5d7] object-contain" />
                  <div className="min-w-0 self-center">
                    <div className="truncate text-[11px] font-semibold">{reference?.name || 'Referensi terpilih'}</div>
                    <p className="mt-1 text-[10px] leading-relaxed text-[#746958]">Gambar hanya dipakai sebagai panduan lokal; tidak diunggah.</p>
                    <button type="button" onClick={() => setReference(null)} className="mt-1 text-[10px] font-bold text-[#9a433c] hover:underline">Hapus gambar</button>
                  </div>
                </div>
              ) : (
                <p className="mt-1.5 text-[10px] leading-relaxed text-[#827766]">Gunakan tampak depan dan samping sebagai acuan. Model tidak dianalisis otomatis; sesuaikan preset dan warna di bawah.</p>
              )}
            </div>

            <div>
              <label htmlFor="chibi-name" className="mb-1.5 block text-xs font-bold">Nama karakter</label>
              <input
                id="chibi-name"
                value={name}
                maxLength={32}
                onChange={(event) => setName(event.currentTarget.value)}
                className="w-full rounded-xl border border-[#ddd0bc] bg-white/80 px-3 py-2 text-xs outline-none focus:border-[#2d6f8e]"
              />
            </div>

            <div>
              <label htmlFor="chibi-preset" className="mb-1.5 block text-xs font-bold">Bentuk dasar &amp; busana</label>
              <select
                id="chibi-preset"
                value={presetId}
                onChange={(event) => changePreset(event.currentTarget.value as NaturalPresetId)}
                className="w-full rounded-xl border border-[#ddd0bc] bg-white/80 px-3 py-2.5 text-xs outline-none focus:border-[#2d6f8e]"
              >
                {(Object.keys(PRESET_LABELS) as NaturalPresetId[]).map((id) => <option key={id} value={id}>{PRESET_LABELS[id]}</option>)}
              </select>
            </div>

            <div>
              <div className="mb-2 text-xs font-bold">Warna material</div>
              <div className="grid grid-cols-2 gap-2">
                {COLOR_FIELDS.map(({ key, label }) => (
                  <label key={key} className="flex items-center justify-between gap-2 rounded-xl border border-[#e7ddcf] bg-white/60 px-2.5 py-2 text-[11px] font-medium">
                    <span>{label}</span>
                    <input
                      type="color"
                      aria-label={`Warna ${label}`}
                      value={colorToHex(colors[key])}
                      onChange={(event) => changeColor(key, event.currentTarget.value)}
                      className="h-7 w-9 cursor-pointer rounded-md border-0 bg-transparent p-0"
                    />
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <label className="block">
                <span className="mb-1 flex justify-between text-[11px] font-semibold"><span>Proporsi kepala</span><span>{headScale.toFixed(2)}×</span></span>
                <input type="range" min="0.84" max="1.2" step="0.01" value={headScale} onChange={(event) => setHeadScale(Number(event.currentTarget.value))} className="w-full accent-[#2d6f8e]" />
              </label>
              <label className="block">
                <span className="mb-1 flex justify-between text-[11px] font-semibold"><span>Ukuran keseluruhan</span><span>{overallScale.toFixed(2)}×</span></span>
                <input type="range" min="0.82" max="1.18" step="0.01" value={overallScale} onChange={(event) => setOverallScale(Number(event.currentTarget.value))} className="w-full accent-[#2d6f8e]" />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-[#e4d7c3] pt-3">
              <button type="button" onClick={downloadConfiguration} className="flex items-center justify-center gap-2 rounded-xl border border-[#d5c7b1] bg-white/60 px-3 py-2.5 text-[11px] font-bold hover:bg-white">
                <Download className="h-4 w-4" /> Unduh preset JSON
              </button>
              <button type="button" onClick={downloadModel} disabled={isExporting} className="flex items-center justify-center gap-2 rounded-xl bg-[#2d6f8e] px-3 py-2.5 text-[11px] font-bold text-white hover:bg-[#255d78] disabled:cursor-wait disabled:opacity-60">
                <Download className="h-4 w-4" /> {isExporting ? 'Membuat GLB…' : 'Unduh model GLB'}
              </button>
            </div>
            {status && <p role="status" className="text-[11px] font-semibold text-emerald-700">{status}</p>}
            {error && <p role="alert" className="text-[11px] font-semibold text-red-700">{error}</p>}
            <p className="text-[10px] leading-relaxed text-[#827766]">Model dibuat dari geometri prosedural proyek. GLB berisi model 3D; file JSON menyimpan preset, warna, dan proporsi.</p>
          </aside>
        </div>
      </section>
    </div>
  );
}
