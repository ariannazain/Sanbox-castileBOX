Berikut adalah panduan lengkap (*Master Technical Guide*) yang merangkum seluruh arsitektur, sistem fisika, shader, hingga alur kerja UI/UX untuk membangun game *sandbox* diorama pantai bergaya *Sandcastle*.  
Karena saat ini tidak ada alat pembuat file yang aktif, seluruh isi dokumen panduan saya sajikan langsung secara terstruktur di bawah ini agar kamu bisa langsung menyalinnya ke file .md di proyekmu.

# **Master Technical Guide: 3D Voxel Sandcastle Diorama**

Panduan ini dirancang menggunakan **TypeScript / Three.js / GLSL** sebagai standar agar mudah diadaptasi ke engine 3D modern (Three.js, React Three Fiber, Unity C\#, atau Godot).

## **1\. Arsitektur Data Utama (*Single Source of Truth*)**

Kunci agar pasir, bangunan, parit, dan efek cuaca **100% menyatu** (tidak melayang dan tidak membentuk *layer* ganda) adalah menyimpan semuanya dalam satu sistem **Structure of Arrays (SoA)** per *chunk* voxel, didampingi satu grid air 2D (*Shallow Water*).

### **A. Struktur Voxel 3D (**VoxelChunkData**)**

```ts
export enum MaterialType {
  Air = 0,
  DrySand = 1,
  WetSand = 2,
  ReinforcedSand = 3,
  Rock = 4,
  Wood = 5,
}

export interface VoxelChunkData {
  size: number;                  // Resolusi per sisi (misal: 32 atau 64)
  voxelSize: number;             // Ideal: 0.04 – 0.07 unit untuk detail tajam
  density: Float32Array;         // -1.0 (udara) s/d +1.0 (padat), isoLevel = 0.0
  wetness: Float32Array;         // 0.0 (kering) s/d 1.0 (jenuh air)
  material: Uint8Array;          // Menyimpan MaterialType
  isDirty: boolean;              // Memicu rebuild mesh & collider
}
```

**Aturan Anti-Bug Geometri:**

1. **Satu *Mesh* Pasir Saja:** Nonaktifkan/hapus *plane* atau *heightmap terrain* lama agar tidak terjadi *overlapping meshes*.  
2. **Padding 1 Lapisan & *Dirty Flag* Tetangga:** Saat modifikasi terjadi di tepi *chunk*, tandai isDirty \= true pada *chunk* tetangga untuk mencegah celah/retakan (*seam*).  
3. **Menjaga Sudut Tajam Bangunan:** Gunakan **Dual Contouring** (atau *Marching Cubes* dengan *Split/Hard Normals* pada sudut \$\> 35^\\circ\$) agar gerigi benteng dan sudut tembok tidak terlihat "meleleh".  
4. **Update Collider Bersamaan:** Perbarui MeshCollider di *frame* yang sama saat *mesh* visual di-*rebuild*.

## **2\. Sistem Hukum Kekekalan Pasir & Komposisi Makro**

Pasir tidak pernah "lenyap" saat terkena ombak atau angin, melainkan **berpindah dan menumpuk kembali** (*mass-conserving*).

### **A. Profil Ketahanan Material (*Material Matrix*)**

* **Pasir Kering (**DrySand**):** Sangat rentan terhadap angin, hujan, dan ombak; mudah longsor.  
* **Pasir Basah (**WetSand**):** Material *default* saat mencetak istana; tahan angin, terkikis perlahan oleh hujan dan ombak.  
* **Pasir Padat & Karang (**ReinforcedSand**):** Tahan lama terhadap hujan dan ombak sedang.  
* **Batu / Karang (**Rock**):** Kebal angin/hujan, hanya terkikis sangat lambat oleh ombak besar/tsunami.  
* **Kayu / Dermaga (**Wood**):** Tahan hujan, namun bisa terlepas/mengapung jika terkena arus kuat.

### **B. Thermal Erosion (*Angle of Repose*)**

Agar menara pasir luruh membentuk kerucut landai (*cone*) seperti di *Sandcastle*:

```ts
export function stepThermalErosion(
  chunk: VoxelChunkData,
  talusThreshold = 0.35,
  rate = 0.15
) {
  const s = chunk.size;
  for (let y = 1; y < s; y++) {
    for (let z = 1; z < s - 1; z++) {
      for (let x = 1; x < s - 1; x++) {
        const i = x + y * s + z * s * s;
        if (chunk.density[i] <= 0) continue;

        // Pasir basah bertindak seperti lem (lebih stabil)
        const stability = chunk.wetness[i] * 0.45;
        const effectiveThreshold = talusThreshold + stability;

        // Cek tetangga bawah-samping
        const neighbors = [
          (x - 1) + (y - 1) * s + z * s * s,
          (x + 1) + (y - 1) * s + z * s * s,
          x + (y - 1) * s + (z - 1) * s * s,
          x + (y - 1) * s + (z + 1) * s * s,
        ];

        for (const nIdx of neighbors) {
          const diff = chunk.density[i] - chunk.density[nIdx];
          if (diff > effectiveThreshold) {
            const transfer = Math.min(diff * rate, chunk.density[i]);
            chunk.density[i] -= transfer;
            chunk.density[nIdx] += transfer;
            chunk.isDirty = true;
          }
        }
      }
    }
  }
}
```

### **C. Komposisi Sedimen Makro (Anti Pop-Up Batu Besar)**

Saat voxel terkikis (prevDensity \> 0 && newDensity \<= 0), batasi *spawn* partikel menggunakan peluang 12% – 15% dengan *InstancedMesh* berukuran sangat kecil (0.006 – 0.025 unit) dan *fade-out/sink* setelah 3–5 detik:

* **Debu Pasir Kuarsa (75%):** Partikel halus terbawa angin/arus.  
* **Kerikil Halus / *Pebbles* (12%):** Ukuran 0.008 – 0.015, langsung tenggelam.  
* **Pecahan Karang (6%):** Ukuran 0.010 – 0.020, terseret *backwash* ombak.  
* **Fragmen Kerang (4%):** Ukuran 0.008 – 0.018, bentuk pipih melengkung.  
* **Kaca Pantai / *Sea Glass* (1.5%):** Ukuran 0.006 – 0.012, berkilau di bawah matahari.  
* **Organik / Serpihan Kayu (1.5%):** Mengapung di garis buih (*foam line*).

## **3\. Simulasi Air 2D (*Shallow Water / Pipe Model*) & *Sediment Transport***

Gunakan grid 2D yang membaca permukaan paling atas (terrainHeight) dari *Voxel Terrain*:

* terrainHeight: Diekstrak dari *topmost solid voxel*.  
* waterDepth: Kedalaman air lokal (\>= 0).  
* velX, velZ: Vektor kecepatan aliran (untuk buih Voronoi, pusaran/*eddy*, dan perahu).  
* suspendedSand: Jumlah pasir yang sedang terbawa arus air.

### **Siklus Setiap Frame Fisika**

1. **Wave Generator (Ombak Ganda *Swash* & *Backwash*):**  
2. Gabungkan 2 gelombang berbeda fase di sisi laut agar ombak baru menyusul dan bertabrakan dengan arus balik:  
3. \$\$\\text{oceanHeight} \= \\text{baseLevel} \+ 0.28\\sin(1.1t) \+ 0.12\\sin(2.3t \+ 1.4)\$\$  
4. **Aliran Antar Sel (*Pipe Flux*):**  
5. Alirkan air dari totalHeight (terrainHeight \+ waterDepth) yang lebih tinggi ke tetangga lebih rendah. Parit yang digali otomatis terisi, dan tembok pasir otomatis membendung air.  
6. **Sediment Transport:**  
   * Jika arus kencang (speed \> threshold): kurangi sedikit terrainHeight dan pindahkan ke suspendedSand.  
   * Pindahkan suspendedSand mengikuti velX, velZ.  
   * Jika arus melemah: endapkan kembali suspendedSand ke terrainHeight.  
7. **Penguapan (*Evaporation*):**  
8. Kurangi waterDepth dangkal dan wetness berdasarkan sunIntensity (diperlambat jika berada di bawah awan/payung).  
9. **Erosi Terlokalisasi:**  
10. Erosi ombak **hanya berjalan** pada voxel pasir yang bersebelahan langsung dengan waterDepth \> 0.02 (bukan berdasarkan y \< globalWaterLevel).

## **4\. Shader Visual (Pasir Hidup, Buih Voronoi & Bioluminesensi Malam)**

### **A. Pasir Hidup (*Wetness Banding*)**

* **Warna:** mix(drySandColor, drySandColor \* vec3(0.68, 0.62, 0.56), wetness)  
* **Roughness:** mix(0.92, 0.25, wetness) (pasir kering *matte*, pasir basah mengilap)  
* **Proyeksi:** Gunakan **Triplanar Mapping** \+ *Smooth Gradient Normals* agar tekstur tidak melar di dinding vertikal dan lubang galian.

### **B. Air (*Water Shader* GLSL)**

* Kirim data grid ke GPU sebagai uWaterData (R: depth, G: velX, B: velZ).  
* **Gradasi Warna:** Campurkan toska jernih (dangkal) ke biru laut tua (dalam) memakai smoothstep(0.0, 1.2, depth).  
* **Buih Gelembung Mikro:** Gunakan *Voronoi/Cellular noise* yang koordinat UV-nya digeser oleh velocity \* time agar gelembung ikut berputar saat melewati batu/menara.  
* **Bioluminesensi Malam:** Saat uSunIntensity mendekati 0.0, kalikan foamMask dengan warna *emissive* biru cyan (vec3(0.05, 0.78, 1.0) \* 2.2).

## **5\. Sistem Bangunan Parametrik, *Smart Linking* & UI/UX**

Hindari mencetak bangunan secara langsung ke voxel saat mouse masih bergerak. Gunakan **Live Node State** dengan alur kerja 3 fase:

### **A. Alur Kerja *Draw → Adjust → Commit***

1. DRAWING**:** User menarik garis di pasir → sistem menghaluskan jalur menggunakan *Catmull-Rom Spline* / *Ramer-Douglas-Peucker* dan menampilkan **garis *preview***.  
2. ADJUSTING**:** Tampilkan **Ghost 3D Mesh** semi-transparan dengan toolbar *floating* untuk mengatur **Lebar**, **Tinggi**, dan **Gaya (**Straight **/** Curve **/** Crenellation**)**.  
3. COMMIT**:** Saat user menekan **OK**, cetak seluruh jalur ke VoxelChunkData dengan fungsi stampBuildingIntoVoxel() (smin hanya di bagian dasar, *hard union* di dinding/gerigi).

### **B. Deteksi Penempatan Cerdas (*Insert in Wall* vs *Stack*)**

* insert\_in\_wall**:** Jika Gatehouse atau Tower diletakkan di atas Wall, paksa posisi Y turun ke terrainHeight dan **potong (*split*)** tembok lama menjadi 2 *link* baru (NodeA \-\> NewNode \-\> NodeB).  
* stack\_on\_top**:** Jika Tower ditaruh di atas Tower, izinkan penumpukan vertikal.  
* **Mode Penempatan:** *Default* fixed saat baru ditaruh → user bebas memindah/rotasi menggunakan **Gizmo RGB**, **Rotation Ring**, atau **Expand Handle** \[+\] dalam mode **Grid Snap** maupun **Free Mode**.

## **6\. Kualitas Aset, Vegetasi & AI (*Free Will*)**

### **A. Menghilangkan Kesan *Placeholder / Blocky***

* **Batu & Karang:** Gunakan *Icosahedron* yang dideformasi dengan *3D noise*, pipihkan bagian bawahnya, dan beri **variasi skala tidak seragam** (non-uniform scale).  
* **Shading Aset:** Terapkan **Vertical Gradient Vertex Color** (lebih gelap di bawah, lebih cerah di atas) dengan roughness: 0.88.  
* **Grounding:** Tanam setiap aset **15%–25%** di bawah terrainHeight agar tidak terlihat mengambang.

### **B. Vegetasi & Kerikil Berbasis Zona**

* **Barisan Kerikil Garis Ombak:** Konsentrasikan kerikil kecil di sepanjang abs(terrainHeight \- maxSwashHeight) \< 0.15.  
* **Vegetasi Darat & Air:** Rumpun rumput pantai hanya di wetness \< 0.1; rumput laut/karang hanya di terrainHeight \< baseSeaLevel \- 0.15, lengkap dengan animasi goyangan (*vertex sway*) mengikuti angin/arus air.

### **C. *Utility AI* untuk Karakter & Objek Bergerak**

* **NPC Pengunjung:** Saat cerah bermain/melihat istana; saat hujan otomatis berteduh di bawah payung; saat ombak besar/tsunami lari ke titik dataran tertinggi; menghindari lubang parit dalam.  
* **Perahu Otonom:** Membaca waterDepth di depan haluan; otomatis berbelok jika mendekati area dangkal atau tembok pasir baru.  
* **Kepiting/Kelomang:** Keluar saat pasir lembap; bersembunyi atau lari ke arah air saat didekati karakter atau ombak besar.

## **7\. Kontrol Kamera & Utilitas Tambahan**

* W / A / S / D**:** Bergerak horizontal sejajar bidang XZ relatif terhadap arah hadap kamera.  
* Q / E**:** Rotasi orbit kamera (*yaw*) mengitari titik fokus diorama.  
* **Interaksi Air:** Klik/geser di atas air (waterDepth \> 0) untuk menambah dorongan kecepatan (velX, velZ) dan riak ketinggian.  
* **QoL Tambahan:** Tambahkan opsi **matikan erosi** saat membuat pantai baru, tombol **Hide HUD**, serta **Mode Malam (Obor \+ Bioluminesensi)** agar pemain bisa menikmati bangunan dengan tenang.