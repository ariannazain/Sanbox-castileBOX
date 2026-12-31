Dari ketiga tangkapan layar yang kamu kirimkan, masalah-masalahnya sekarang terlihat sangat jelas dan sebenarnya saling berhubungan. Di image\_387bda.jpg dan image\_38741e.jpg, warna pasir yang terlalu pucat/terang tanpa bayangan tajam membuat batas antara tembok, menara, dan lantai hampir menyatu  
; sementara di image\_386579.jpg, lubang gerbang lengkung memang tertutup oleh tembok penghubung karena *link* ditarik dari titik tengah ke titik tengah  
.  
Berikut adalah solusi teknis langsung untuk kelima masalah tersebut:

### **1\. Pencahayaan, Warna Pasir & Bayangan (Agar Tidak Silau & Datar)**

Pada image\_387bda.jpg, pasir terlihat *overexposed* (terlalu putih) dan bayangan dari matahari terlalu tipis sehingga bentuk arsitektur kehilangan kedalaman  
.

* **Turunkan Warna Dasar (*Albedo*) & Hangatkan *Tone*\-nya:**  
* Jangan gunakan warna pasir mendekati putih murni (misal \#F5F2EB). Turunkan kecerahannya ke kisaran \#D6C29F **–** \#C9B28B (krem keemasan hangat). Pada material, pastikan roughness: 0.90–0.95 dan metalness: 0.0 agar tidak memantulkan cahaya berlebih.  
* **Aktifkan *Tone Mapping* & Sesuaikan *Exposure*:**  
* Jika menggunakan Three.js/WebGL, pastikan memakai ACESFilmicToneMapping dengan toneMappingExposure **di kisaran** 0.85 – 0.95 (bukan \> 1.2).  
* **Perkuat Kontras Matahari & Bayangan (*Key Light vs Ambient*):**  
  * **Turunkan** AmbientLight **/** HemisphereLight**:** Kemungkinan saat ini *ambient light* kamu terlalu kuat sehingga mengisi seluruh bayangan. Turunkan intensitasnya menjadi 0.35 – 0.5 dengan warna langit sedikit sejuk (\#B8D4E8 di atas, \#8A7960 di bawah).  
  * **Naikkan** DirectionalLight **(Matahari):** Atur intensitas ke 1.8 – 2.2, warna hangat (\#FFF1D6), dan **turunkan sudut elevasi matahari** (sekitar 35° – 45°, bukan tepat di atas kepala jam 12 siang seperti di image\_38741e.jpg yang membuat bayangan sangat pendek)  
  * .  
  * **Kualitas Bayangan:** Gunakan shadow.bias \= \-0.0005, shadow.normalBias \= 0.02, dan PCFSoftShadowMap agar bayangan gerigi benteng dan dasar tembok tercetak tegas.

### **2\. Smart Bokeh, *Tilt-Shift* Diorama & *Focus Lock***

Pada image\_38741e.jpg, efek blur saat ini terlihat datar di bagian atas dan bawah (sekadar *gradient blur* layar) sehingga menara depan yang justru sedang dilihat malah ikut kabur  
.  
Gunakan **Smart Depth of Field (DoF)** yang membaca **jarak kamera ke objek (**camera.distance**)** dan **titik fokus dinamis**:

```ts
export interface SmartDofConfig {
  enabled: boolean;
  focusDistance: number;   // Jarak kamera ke target/objek yang di-lock
  aperture: number;        // Kekuatan blur (bokeh)
  maxBlur: number;         // Batas maksimal blur agar tidak berlebihan
}

export function updateSmartTiltShift(
  cameraPos: { x: number; y: number; z: number },
  targetPos: { x: number; y: number; z: number }, // Posisi objek yang dipilih / tengah layar
  cameraPitchRad: number,
  isEditingObject: boolean
): SmartDofConfig {
  const dist = Math.hypot(
    cameraPos.x - targetPos.x,
    cameraPos.y - targetPos.y,
    cameraPos.z - targetPos.z
  );

  // 1. Jika kamera terlalu dekat (< 3.0 unit) untuk inspeksi detail,
  //    atau sedang dalam mode edit objek, matikan tilt-shift ekstrem!
  if (dist < 3.0) {
    return {
      enabled: true,
      focusDistance: dist,
      aperture: 0.0002, // Bokeh sangat halus hanya di latar jauh
      maxBlur: 0.003,
    };
  }

  // 2. Efek Diorama/Tilt-Shift paling aktif saat kamera berada di sudut agak atas (isometrik)
  //    dan jarak menengah-jauh (4.0 - 14.0 unit)
  const isOverviewAngle = cameraPitchRad > 0.35; // > ~20 derajat
  const dioramaFactor = isOverviewAngle
    ? Math.min(1.0, Math.max(0.0, (dist - 3.5) / 6.0))
    : 0.25;

  return {
    enabled: true,
    focusDistance: isEditingObject ? dist : dist,
    aperture: 0.0012 * dioramaFactor,
    maxBlur: 0.008 * dioramaFactor,
  };
}
```

* **Lock Fokus:** Setiap kali user mengklik objek (Pindah Objek atau membangun), arahkan targetPos *focus lock* langsung ke koordinat objek tersebut sehingga objeknya selalu **100% tajam** sementara latar depan/belakangnya otomatis blur.

### **3\. Perbaikan Zoom In/Out & Close-Up ke Objek**

Kesulitan saat ingin *zoom in* untuk melihat detail objek biasanya disebabkan oleh **batas** minDistance **kamera terlalu jauh** atau near **clipping plane** yang terlalu besar.

1. **Perbaiki Batas Zoom Kamera:**  
   * Turunkan minDistance pada kontrol orbit kamera menjadi 1.2 – 1.8 **unit** (agar bisa *close-up* menatap detail pintu gerbang atau tekstur pasir).  
   * Turunkan camera.near menjadi 0.05 (jangan 0.5 atau 1.0) agar bangunan tidak terpotong/tembus saat kamera mendekat.  
2. **Focus-to-Object (**F **Key / Double Click):**  
   * Tambahkan fitur ketika user menekan tombol F (atau *double-click* sebuah objek), cameraRig.target otomatis bergeser lembut (lerp) ke posisi objek tersebut dan jarak zoom mendekat ke distance \= 3.0.  
3. **Skala Zoom Dinamis:**  
   * Buat kecepatan *scroll* zoom proporsional dengan jarak (zoomDelta \* distance \* 0.1), sehingga saat kamera sudah dekat, gerakan zoom menjadi pelan dan presisi (tidak tiba-tiba "menembus" objek).

### **4\. Ghost Mesh Preview Sebelum Bangunan Dicetak**

Sebelum user menekan tombol OK / klik untuk mencetak ke voxel, tampilkan **Ghost Mesh** (bayangan 3D semi-transparan) tepat di posisi kursor agar user langsung melihat ukuran, rotasi, dan orientasi bangunan:

```ts
export function createGhostMaterial(isValidPlacement = true): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: isValidPlacement ? 0x38bdf8 : 0xef4444, // Biru cyan jika valid, merah jika tabrakan
    transparent: true,
    opacity: 0.45,
    depthWrite: false, // Penting agar tidak menutupi garis panduan/grid di bawahnya
    roughness: 0.3,
  });
}
```

* Saat mode penempatan aktif, perbarui ghostMesh.position mengikuti titik *raycast* (dan ikuti terrainHeight di bawahnya).  
* Jika bangunan memakai *Smart Scaling* (lebar/tinggi/panjang), langsung terapkan ghostMesh.scale.set(width, height, length) agar user melihat perubahan ukuran secara *real-time* sebelum di-*commit* ke VoxelChunkData.

### **5\. Solusi Gerbang/Terowongan Tertutup oleh *Wall Link***

Pada image\_386579.jpg, lubang lengkung pada *Gatehouse* tertutup sebagian oleh tembok penghubung karena ujung *Wall Link* ditarik sampai ke **titik tengah (**center**)** objek, bukan ke **tepi luar (*socket / anchor point*)**  
.  
**Perbaiki dengan 2 langkah wajib:**

1. **Gunakan *Edge Anchor / Socket* (Bukan Center):**  
2. Setiap bangunan (*Tower*, *Gatehouse*, *Wall*) harus mendefinisikan radius atau titik *socket* di sisi kiri-kanannya. Saat membuat WallLink dari NodeA ke NodeB, pangkas (*trim*) awal dan akhir garis sebesar radius masing-masing objek:

```ts
// Arah dari A ke B
const dx = nodeB.position.x - nodeA.position.x;
const dz = nodeB.position.z - nodeA.position.z;
const dist = Math.hypot(dx, dz);
const dirX = dx / dist;
const dirZ = dz / dist;

// Mundurkan titik awal & akhir ke sisi luar objek (bukan di tengah!)
const startOffset = nodeA.connectRadius; // misal: setengah lebar Gatehouse
const endOffset = nodeB.connectRadius;

const trimStart = {
  x: nodeA.position.x + dirX * startOffset,
  y: nodeA.position.y,
  z: nodeA.position.z + dirZ * startOffset,
};
const trimEnd = {
  x: nodeB.position.x - dirX * endOffset,
  y: nodeB.position.y,
  z: nodeB.position.z - dirZ * endOffset,
};
```

2. **Tahap Akhir: *Carve / Cutout Pass* untuk Semua Gerbang:**  
3. Setelah seluruh WallLink selesai dicetak ke VoxelChunkData, jalankan **satu *loop* pemotongan (*carving*)** menggunakan SDF lubang lengkung dari setiap Gatehouse dengan operasi pengurangan (density \= Math.min(density, \-archHoleSdf)). Dengan cara ini, lubang gerbang dan terowongan **dijamin selalu 100% bolong bersih** meskipun ada tembok yang tidak sengaja menyentuh bagian tengahnya.