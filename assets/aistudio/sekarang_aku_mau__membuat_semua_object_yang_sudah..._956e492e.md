Fitur yang kamu inginkan ini adalah evolusi dari sekadar meletakkan bentuk (*stamping*) menjadi **sistem parametrik interaktif**—persis seperti tool pembangun profesional di game simulasi atau editor level (*city builders / sandcastle editor*).  
Ketika user menaruh objek, objek tersebut tidak langsung "dibakar" mati ke voxel, melainkan berstatus sebagai **Live Architectural Element (SDF Node)** yang bisa dimanipulasi dengan gizmo (pindah, rotasi, ubah ukuran), di-*drag* untuk di-*expand*, dan **otomatis menyambung (*smart-linking*)** satu sama lain mengikuti kontur medan (*terrain-following spline*).  
Berikut adalah rancangan arsitektur dan panduan implementasi lengkapnya:

### **1\. Konsep Dasar: Sistem Node & Live SDF (Jangan Langsung Di-burn ke Voxel)**

Agar objek bisa dipindah, dirotasi, dan di-*expand*, pisahkan antara **Data Kerja (Nodes)** dan **Representasi Voxel**:

* **Data State (Live Node):** Game menyimpan daftar node aktif (posisi, rotasi, skala, tipe, pen-link).  
* **Voxel Rasterization:** Setiap kali node digeser, dirotasi, atau di-*expand*, *voxel grid* di area tersebut di-*re-evaluate* menggunakan fungsi SDF dari node-node tersebut.

```ts
export enum NodeShapeType {
  RoundTower = 'round_tower',
  SquareKeep = 'square_keep',
  Wall = 'wall',
  Gatehouse = 'gatehouse',
  Ziggurat = 'ziggurat'
}

export interface BuildingNode {
  id: string;
  type: NodeShapeType;
  position: { x: number; y: number; z: number };
  rotationY: number;             // Rotasi dalam radian (Q/E atau Gizmo Ring)
  scale: { x: number; y: number; z: number }; // Ukuran / bentangan
  isExpanding: boolean;          // Apakah sedang ditarik memanjang
  connectedToId?: string;        // ID node tetangga yang terhubung
  linkType?: 'straight' | 'curve' | 'diagonal';
}
```

### **2\. Gizmo Manipulasi (Pindah, Rotasi, & "Expand Handle")**

Seperti screenshot yang kamu berikan, saat sebuah objek diklik, munculkan **Gizmo UI overlay** di posisinya:

1. **Move Gizmo (Panah RGB):**  
   * Panah Merah (\$X\$), Hijau (\$Y\$), Biru (\$Z\$) untuk translasi.  
   * Saat di-*drag*, perbarui node.position.  
2. **Rotation Ring (Kuning/Cyan):**  
   * Lingkaran horizontal di sekeliling dasar objek untuk memutar node.rotationY.  
3. **Expand Handle (Tombol "+" / Panah Ganda di Sisi Objek):**  
   * Di sisi luar objek, tampilkan ikon \[+\] **atau Panah Drag**.  
   * Ketika user klik-tahan dan geser (*drag*):  
     * Ubah panjang objek (scale.z / panjang tembok) atau,  
     * Jika ditarik melewati jarak tertentu, **otomatis spawn segmen/node baru** yang otomatis terhubung (*chaining*).

### **3\. Smart Wall Linking: Menghubungkan Antar Objek Secara Otomatis**

Bagian paling menarik: **bagaimana tembok secara pintar menghubungkan dua objek (misal Menara A ke Menara B) tanpa kaku dan mengikuti kontur pasir?**

#### **A. Deteksi Koneksi Otomatis (Proximity & Graph Linking)**

Saat user menaruh atau menggeser Menara B mendekati Menara A (dalam radius tertentu, misal \$\< 4.0\$ unit), sistem otomatis membuat link:  
nodeB.connectedToId \= nodeA.id

#### **B. Menghitung Jalur Tembok Fleksibel (Terrain-Following Spline)**

Daripada garis lurus kaku yang melayang atau menembus tanah, hitung jalur tembok menggunakan **Bezier Curve / Catmull-Rom Spline** yang menempel pada permukaan pasir:

```ts
// Menghitung titik-titik sepanjang jalur tembok yang fleksibel
export function generateSmartLinkPath(
  nodeA: BuildingNode,
  nodeB: BuildingNode,
  terrainHeightSampler: (x: number, z: number) => number,
  segmentCount = 12
): Array<{ pos: { x: number; y: number; z: number }; angle: number }> {
  const points: Array<{ pos: { x: number; y: number; z: number }; angle: number }> = [];

  // Tentukan apakah diagonal, curve, atau straight
  const pA = nodeA.position;
  const pB = nodeB.position;
  
  // Hitung kontrol bezier untuk kurva alami jika melengkung
  const midX = (pA.x + pB.x) * 0.5;
  const midZ = (pA.z + pB.z) * 0.5;
  
  // Berikan sedikit lengkungan (curve) jika diinginkan, atau lurus
  const isCurve = nodeB.linkType === 'curve';
  const bendAmount = isCurve ? 0.25 : 0.0; // Lengkungan lembut

  // Vektor tegak lurus untuk melengkungkan jalur
  const dx = pB.x - pA.x;
  const dz = pB.z - pA.z;
  const perpX = -dz * bendAmount;
  const perpZ = dx * bendAmount;

  const controlPt = { x: midX + perpX, z: midZ + perpZ };

  for (let s = 0; s <= segmentCount; s++) {
    const t = s / segmentCount;

    // Interpolasi Kuadratik Bezier (X dan Z)
    const x = (1 - t) * (1 - t) * pA.x + 2 * (1 - t) * t * controlPt.x + t * t * pB.x;
    const z = (1 - t) * (1 - t) * pA.z + 2 * (1 - t) * t * controlPt.z + t * t * pB.z;

    // SANGAT PENTING: Ikuti tinggi terrain pasir di titik tersebut!
    const terrainY = terrainHeightSampler(x, z);
    
    // Hitung arah tangen untuk rotasi segmen tembok di titik ini
    const nextT = Math.min(1.0, t + 0.05);
    const nextX = (1 - nextT) * (1 - nextT) * pA.x + 2 * (1 - nextT) * nextT * controlPt.x + nextT * nextT * pB.x;
    const nextZ = (1 - nextT) * (1 - nextT) * pA.z + 2 * (1 - nextT) * nextT * controlPt.z + nextT * nextT * pB.z;
    const angle = Math.atan2(nextZ - z, nextX - x);

    points.push({ pos: { x, y: terrainY, z }, angle });
  }

  return points;
}
```

### **4\. Rendering SDF Tembok yang Fleksibel ke Voxel**

Saat melukis tembok penghubung ini ke dalam voxel grid, kita melukis serangkaian segmen pendek sepanjang jalur spline tersebut, lalu menyatukannya dengan smin (*Smooth Union*) agar bagian bawahnya melekat halus pada tanah berpasir:

```ts
export function renderSmartWallSplineToVoxel(
  chunk: VoxelChunkData,
  pathPoints: Array<{ pos: { x: number; y: number; z: number }; angle: number }>,
  wallWidth = 0.28,
  wallHeight = 0.65,
  voxelSize = 0.05
) {
  // Setiap segmen pendek di sepanjang jalur di-render sebagai kotak berorientasi (OBB)
  for (let i = 0; i < pathPoints.length - 1; i++) {
    const p1 = pathPoints[i];
    const p2 = pathPoints[i + 1];

    const segmentCenter = {
      x: (p1.pos.x + p2.pos.x) * 0.5,
      y: (p1.pos.y + p2.pos.y) * 0.5,
      z: (p1.pos.z + p2.pos.z) * 0.5,
    };

    const length = Math.hypot(p2.pos.x - p1.pos.x, p2.pos.z - p1.pos.z);
    const angle = p1.angle;

    // Tembok yang mengikuti kontur lokal
    stampBuildingIntoVoxel(
      chunk,
      (p) => {
        // Transform ke ruang lokal segmen tembok
        const dx = p.x - segmentCenter.x;
        const dy = p.y - segmentCenter.y;
        const dz = p.z - segmentCenter.z;

        const rotX = dx * Math.cos(angle) + dz * Math.sin(angle);
        const rotZ = -dx * Math.sin(angle) + dz * Math.cos(angle);

        return sdBox(rotX, dy, rotZ, length * 0.55, wallHeight * 0.5, wallWidth * 0.5);
      },
      // Bounding box area segmen
      { x: segmentCenter.x - length, y: segmentCenter.y - wallHeight, z: segmentCenter.z - length },
      { x: segmentCenter.x + length, y: segmentCenter.y + wallHeight + 0.2, z: segmentCenter.z + length },
      voxelSize,
      0.08, // Smooth blending ke tanah
      MaterialType.WetSand
    );
  }
}
```

### **Alur UI & UX bagi Pemain**

1. **Klik Objek:** Memunculkan 3 panah gizmo (\$X, Y, Z\$), lingkaran rotasi, dan handle \[+ EXPAND\] di sisi objek.  
2. **Drag Panah/Ring:** Memindahkan / memutar objek secara *real-time* (voxel di-*re-render* otomatis dalam radius objek).  
3. **Klik & Drag Handle** \[+\]**:**  
   * Jika menyeret dari Menara, ia menarik keluar dinding penghubung (*wall extrusion*).  
   * Jika diarahkan ke Menara lain, kursor berubah menjadi magnet (*snapping*) lalu mengunci koneksi, secara otomatis membentuk dinding lengkung, diagonal, atau lurus mengikuti kontur pasir di bawahnya.