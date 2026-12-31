Dari kedua tangkapan layar yang kamu kirimkan (image\_36271c.jpg dan image\_3626d9.jpg), masalahnya langsung terlihat sangat jelas: **tsunami dan banjir justru menciptakan paku-paku/gunung pasir raksasa yang lancip, bersudut tajam, dan patah-patah**, sementara menara pasir di depannya malah tetap berdiri utuh tanpa dampak berarti  
.  
Berikut adalah diagnosis dan solusi teknis lengkap untuk keempat masalah yang kamu temukan:

### **1\. Solusi Tumpukan Pasir Menggunung, Lancip & Bersudut (Tsunami/Banjir)**

**Penyebab di gambar:** Saat ombak besar memindahkan pasir (*sediment transport*), massa pasir yang terangkut hanya **ditambahkan secara vertikal tanpa batas kemiringan (*angle of repose*)**, sehingga terbentuk paku/tebing pasir tinggi yang kaku  
. Bentuknya yang kotak dan bersudut tajam juga menandakan *normal* segitiga belum dihaluskan dan *deposit* menumpuk per satu sel tunggal.  
**Perbaikan Logic (Wajib Diterapkan):**

1. **Clamp *Deposit* & Terapkan *Laplacian Smoothing* saat Pengendapan:**  
2. Jangan menumpahkan seluruh suspendedSand ke satu sel (x, z). Sebarkan ke sel tersebut **dan 4 tetangganya** (kernel lembut 3x3), serta batasi tinggi maksimal tumpukan dalam satu *frame* (maxDepositPerTick).  
3. **Paksa *Thermal Erosion* Aktif Lebih Kuat Saat Tsunami:**  
4. Pada saat waterDepth \> 0.3 atau ombak besar aktif, turunkan ambang stabilitas pasir (talusThreshold) hingga mendekati 0.05 agar gunung pasir lancip **langsung merosot rata** dan melebar membentuk dataran landai.  
5. **Skala *Damage* Bangunan Sesuai Energi Ombak:**  
6. Hitung energi ombak secara dinamis:  
7. \$\$\\text{waveEnergy} \= \\text{waterDepth} \\times \\text{speed}^2\$\$  
8. Jika waveEnergy tinggi (tsunami/banjir), kalikan damage ke density bangunan dan **langsung turunkan** wetness **struktur** agar tembok serta menara pasir ikut tergerus, retak, dan ambruk terseret arus—bukan tetap berdiri kaku seperti beton  
9. .  
10. **Sapu *Normal Vector* (Anti-Sudut Patah):**  
11. Pastikan permukaan gundukan pasir (bukan sudut gerigi benteng) menggunakan **Smooth Gradient Normals** (dihitung dari selisih density tetangga) agar gundukan hasil ombak terlihat lembut dan organik.

```ts
// Contoh pengendapan lembut & erosi berbasis energi ombak
export function applyWaveSedimentAndDamage(
  grid: WaterGrid,
  chunk: VoxelChunkData,
  x: number,
  z: number,
  dt: number
) {
  const i = grid.idx(x, z);
  const depth = grid.waterDepth[i];
  const speed = Math.hypot(grid.velX[i], grid.velZ[i]);
  const waveEnergy = depth * (speed * speed);

  // 1. Jika ombak kuat (tsunami/banjir), kikis pasir & bangunan lebih agresif
  if (waveEnergy > 0.15) {
    const erodeAmount = Math.min(0.4 * dt, waveEnergy * 0.25 * dt);
    grid.terrainHeight[i] -= erodeAmount;
    grid.suspendedSand[i] += erodeAmount;
    // Turunkan density voxel di kolom (x, z) agar bangunan ikut hancur
  } else if (grid.suspendedSand[i] > 0.001 && speed < 0.25) {
    // 2. Pengendapan lembut ke 5 titik (tengah + 4 tetangga) agar TIDAK menggunung lancip
    const deposit = Math.min(grid.suspendedSand[i], 0.08 * dt);
    grid.suspendedSand[i] -= deposit;

    grid.terrainHeight[i] += deposit * 0.4;
    const spread = deposit * 0.15;
    if (x > 0) grid.terrainHeight[grid.idx(x - 1, z)] += spread;
    if (x < grid.config.width - 1) grid.terrainHeight[grid.idx(x + 1, z)] += spread;
    if (z > 0) grid.terrainHeight[grid.idx(x, z - 1)] += spread;
    if (z < grid.config.depth - 1) grid.terrainHeight[grid.idx(x, z + 1)] += spread;
  }
}
```

### **2\. Pathfinding NPC Manusia (Agar Tidak *Stuck* di Tumpukan/Tembok)**

Di tangkapan layar terlihat NPC berkumpul dan tampak terjebak di atas gundukan lancip serta di balik tembok  
. Untuk membuat mereka cerdas dan tidak memaksa menabrak rintangan:

* **Gunakan *Weighted A\** pada Grid 2D (berbasis** terrainHeight **dan** waterDepth**):**  
  * **Batas Kemiringan (*Max Slope*):** Jika selisih tinggi antar sel tetangga Math.abs(hNext \- hCurr) \> maxStepHeight (misal 0.35), tandai sel itu **tidak bisa dilewati (*unwalkable*)** atau beri *cost* sangat tinggi. Ini mencegah NPC memanjat tebing/tembok secara paksa.  
  * **Hindari Air Dalam & Tembok:** Beri *cost* tinggi pada sel dengan waterDepth \> 0.25 (kecuali saat mode panik tsunami mencari jalan keluar darurat) dan sel yang terdeteksi sebagai BuildingNode.  
* **Mekanisme *Anti-Stuck*:**  
* Simpan lastPosition setiap 1.0 detik. Jika jarak perpindahan NPC \$\< 0.05\$ padahal statusnya sedang berjalan ke tujuan, **batalkan rute saat ini**, cari ulang jalur (*re-path*), atau pilih titik tujuan aman terdekat (*fallback*).

### **3\. Ghost Mesh yang Menyerupai Bangunan Asli (Bukan Kotak/Silinder Polos)**

Agar pemain langsung tahu persis bentuk *Round Tower*, *Gatehouse*, atau *Wall* yang akan dicetak (termasuk gerigi benteng dan lubang gerbangnya), **jangan pakai** BoxGeometry **atau** CylinderGeometry **biasa sebagai *ghost mesh***.

* **Solusi Terbaik — Gunakan *SDF Preview Mesh*:**  
* Buat satu *chunk* kecil lokal khusus untuk *preview* (misal ukuran 16×16×16 di sekitar kursor), lalu jalankan fungsi sdfRoundTower() **/** sdfGatehouse() yang **persis sama** dengan fungsi cetak asli ke dalam *buffer* kecil tersebut, dan render menggunakan material transparan (opacity: 0.45, depthWrite: false, warna biru cyan \#38bdf8).  
* **Optimasi:** Hasil *mesh* untuk tiap tipe bangunan cukup di-*generate* **sekali lalu di-*cache***. Saat kursor bergerak, cukup geser position, rotation.y, dan scale dari *cached ghost mesh* tersebut sehingga sangat ringan di FPS.

### **4\. Auto-Align Arah Bangunan di Antara *Link Wall* / *Join Wall***

Ketika sebuah bangunan (misalnya *Gatehouse* atau *Square Keep*) ditaruh di tengah-tengah *wall link* (mode insert\_in\_wall), arah hadapnya harus otomatis sejajar tegak lurus dengan arah tembok agar pintu gerbangnya tidak menyamping atau tertutup dinding.

```ts
/**
 * Mengunci rotasi bangunan agar otomatis sejajar dengan arah WallLink
 */
export function calculateAutoAlignRotation(
  wallStart: { x: number; z: number },
  wallEnd: { x: number; z: number }
): number {
  const dx = wallEnd.x - wallStart.x;
  const dz = wallEnd.z - wallStart.z;

  // Sudut arah sepanjang tembok
  const wallAngle = Math.atan2(dx, dz);

  // Untuk Gatehouse (pintu menghadap keluar/tegak lurus tembok):
  // Tambahkan Math.PI / 2 (90 derajat) agar lubang gerbang menghadap keluar tembok
  return wallAngle + Math.PI * 0.5;
}
```

Saat mode \=== 'insert\_in\_wall':

1. Hitung node.rotationY \= calculateAutoAlignRotation(nodeA.position, nodeB.position).  
2. Kunci rotationY tersebut (*auto-fixed*) pada posisi awal.  
3. Jika setelahnya pemain ingin memutar arah pintu gerbang \$180^\\circ\$ (misalnya menghadap ke dalam halaman), cukup sediakan tombol *Flip Facing* atau putar manual melalui *Rotation Ring* gizmo.