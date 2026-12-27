Dari dua tangkapan layar yang kamu kirimkan, perkembangannya sudah jauh lebih rapi dan bentuk istananya (termasuk gerigi benteng dan gerbang lengkung) sudah sangat terbaca\! Namun, terlihat jelas dua masalah yang sedang kamu alami:

1. Pada gambar pertama (image\_43d55f.jpg), **gerbang lengkung (*gatehouse*) diletakkan bertumpuk di atas tembok**, bukannya membelah/menyatu di tengah tembok  
2. . Ini terjadi karena *raycast* penempatan membaca puncak tembok sebagai "tanah".  
3. Pada gambar kedua (image\_43bb77.jpg), saat menarik *link* tembok antar menara, segmen temboknya **saling tumpang tindih dengan sudut patah-patah yang acak** karena setiap segmen tidak mengunci arah (*tangent*) dan tidak memotong (*split*) tembok yang sudah ada  
4. .

Berikut adalah rancangan arsitektur dan solusi teknis untuk ketiga kebutuhan kamu:

### **1\. Deteksi Cerdas: *Split/Insert* di Tengah Tembok vs *Stack* di Atas Tembok**

Agar bangunan baru tidak asal bertumpuk di atas tembok, **jangan langsung gunakan** hitPoint.y **dari *raycast*** sebagai posisi bangunan. Bagi logika deteksi penempatan menjadi 3 mode otomatis berdasarkan jenis objek yang sedang dipegang pemain:

```ts
export type PlacementMode = 'ground' | 'insert_in_wall' | 'stack_on_top';

export function resolveSmartPlacement(
  hitPos: Vec3,
  hitObject: { type: 'terrain' | 'wall' | 'tower'; id?: string; wallSegment?: WallLink },
  incomingType: NodeShapeType,
  terrainHeightAt: (x: number, z: number) => number
): { mode: PlacementMode; finalPos: Vec3; splitWallId?: string } {
  const groundY = terrainHeightAt(hitPos.x, hitPos.z);

  // KASUS 1: User menaruh Gatehouse atau Tower tepat di atas jalur Wall
  if (
    hitObject.type === 'wall' &&
    (incomingType === NodeShapeType.Gatehouse || incomingType === NodeShapeType.RoundTower || incomingType === NodeShapeType.SquareKeep)
  ) {
    return {
      mode: 'insert_in_wall',
      // Paksa Y turun ke tanah (groundY), bukan di puncak tembok!
      finalPos: { x: hitPos.x, y: groundY, z: hitPos.z },
      splitWallId: hitObject.id,
    };
  }

  // KASUS 2: User memang ingin menumpuk menara di atas menara (misal: tingkat 2)
  if (
    hitObject.type === 'tower' &&
    (incomingType === NodeShapeType.RoundTower || incomingType === NodeShapeType.SquareKeep)
  ) {
    return {
      mode: 'stack_on_top',
      finalPos: { x: hitPos.x, y: hitPos.y, z: hitPos.z },
    };
  }

  // KASUS 3: Default di atas permukaan pasir
  return {
    mode: 'ground',
    finalPos: { x: hitPos.x, y: groundY, z: hitPos.z },
  };
}
```

**Apa yang terjadi saat** mode \=== 'insert\_in\_wall'**?**

1. **Hapus/Potong (*Split*) tembok lama** (Wall\_AB) di titik finalPos.  
2. Ganti menjadi dua *link* tembok baru: NodeA \-\> BangunanBaru dan BangunanBaru \-\> NodeB.  
3. Dengan begitu, **tidak ada lagi gerigi tembok yang menembus ke dalam gerbang lengkung**, dan kedua sisi tembok langsung menyatu mulus ke sisi kiri-kanan gerbang.

### **2\. Smart Scaling dengan Batasan Natural (*Smart Limits*)**

Agar pemain bisa memperbesar tinggi, lebar, dan panjang bangunan tanpa merusak proporsi diorama (atau tembus batas *chunk*), terapkan tabel batasan (*clamping*) per tipe bangunan:

```ts
export interface DimensionLimits {
  minWidth: number;  maxWidth: number;
  minLength: number; maxLength: number;
  minHeight: number; maxHeight: number;
  maxAspectRatio: number; // Mencegah tembok terlalu tipis tapi super tinggi (tidak natural)
}

export const BUILDING_LIMITS: Record<NodeShapeType, DimensionLimits> = {
  [NodeShapeType.RoundTower]: {
    minWidth: 0.4,  maxWidth: 1.8,
    minLength: 0.4, maxLength: 1.8,
    minHeight: 0.6, maxHeight: 3.2,
    maxAspectRatio: 2.5,
  },
  [NodeShapeType.SquareKeep]: {
    minWidth: 0.5,  maxWidth: 2.2,
    minLength: 0.5, maxLength: 2.2,
    minHeight: 0.7, maxHeight: 3.0,
    maxAspectRatio: 2.2,
  },
  [NodeShapeType.Wall]: {
    minWidth: 0.25, maxWidth: 0.75,
    minLength: 0.8, maxLength: 8.0,
    minHeight: 0.35, maxHeight: 1.6,
    maxAspectRatio: 3.5,
  },
  [NodeShapeType.Gatehouse]: {
    minWidth: 0.8,  maxWidth: 2.4,
    minLength: 0.5, maxLength: 1.5,
    minHeight: 0.9, maxHeight: 2.4,
    maxAspectRatio: 2.0,
  },
  [NodeShapeType.Ziggurat]: {
    minWidth: 1.0,  maxWidth: 3.5,
    minLength: 1.0, maxLength: 3.5,
    minHeight: 0.8, maxHeight: 2.8,
    maxAspectRatio: 1.5,
  },
};

export function clampBuildingScale(node: BuildingNode, desiredScale: { x: number; y: number; z: number }) {
  const lim = BUILDING_LIMITS[node.type];
  const x = Math.max(lim.minWidth, Math.min(lim.maxWidth, desiredScale.x));
  const z = Math.max(lim.minLength, Math.min(lim.maxLength, desiredScale.z));

  // Batasi tinggi maksimal agar sebanding dengan lebar dasar (aturan gravitasi pasir)
  const baseSpan = Math.min(x, z);
  const naturalMaxHeight = Math.min(lim.maxHeight, baseSpan * lim.maxAspectRatio);
  const y = Math.max(lim.minHeight, Math.min(naturalMaxHeight, desiredScale.y));

  return { x, y, z };
}
```

### **3\. Mode Penempatan: Default *Fixed* → Bebas / *Grid Snap***

Terapkan *toggle* sederhana agar penempatan awal terasa terkendali, lalu pemain bebas menggesernya kapan saja:

* **Saat baru di-*spawn* (Default):** placementMode \= 'fixed' — posisi terkunci rapi pada titik *ground* atau *snap* ke tengah tembok.  
* **Setelah dipilih ulang (Edit Mode):** User bisa beralih antara:  
  * **Grid Mode:** pos \= Math.round(rawPos / gridSize) \* gridSize dan rotY \= Math.round(rawRot / (Math.PI / 4)) \* (Math.PI / 4\) (kelipatan 45° atau 90°).  
  * **Free Mode:** Koordinat dan rotasi bebas (0–360°) tanpa *snapping*.

### **4\. Rekomendasi Workflow *Draw Line → Preview → Adjust → Confirm* (Seperti *Sandcastle*)**

Ini adalah alasan utama kenapa tembok di image\_43bb77.jpg terlihat patah-patah  
: tembok langsung dicetak ke voxel saat mouse masih bergerak. Ubah alur kerjanya menjadi **3 fase (State Machine)** menggunakan **Ghost Preview Mesh**:

1. **Fase 1:** DRAWING **(Tarik Garis / Brush Path)**  
   * Saat user klik dan menyeret (*drag*) di pasir, **jangan ubah voxel dulu**.  
   * Simpan titik-titik lintasan kursor (rawPoints\[\]), lalu haluskan (*smooth* / *simplify*) menggunakan algoritma **Ramer-Douglas-Peucker** atau **Catmull-Rom Spline** dengan jarak antar titik minimal 0.4 unit agar tidak terjadi tumpukan segmen pendek yang patah-patah.  
   * Tampilkan **garis *preview* transparan** (warna putih/biru lembut) di atas permukaan pasir.  
2. **Fase 2:** ADJUSTING **(Tentukan Lebar, Tinggi, & Bentuk)**  
   * Begitu user melepas klik mouse, *preview* berubah menjadi **Ghost 3D Mesh** semi-transparan di sepanjang garis yang baru digambar.  
   * Munculkan *floating toolbar* kecil tepat di dekat garis dengan slider:  
     * **Lebar (**Width**)**  
     * **Tinggi (**Height**)**  
     * **Gaya (**Straight **/** Curve **/** Crenellation**)**  
   * Selama di fase ini, user masih bebas menggeser titik kontrol (*control points*) atau menekan Batal / X tanpa merusak pasir asli.  
3. **Fase 3:** COMMIT **(Tekan** OK **/ Centang)**  
   * Baru setelah user menekan OK, fungsi renderSmartWallSplineToVoxel() dipanggil **satu kali** untuk mencetak seluruh jalur *smooth spline* tersebut ke dalam VoxelChunkData dengan status MaterialType.WetSand.

Dengan alur *Draw → Adjust → Commit* dan deteksi insert\_in\_wall, tidak akan ada lagi gerbang yang menumpuk di atas tembok atau segmen tembok yang berputar acak—semua bangunan akan terasa solid, proporsional, dan menyatu alami.