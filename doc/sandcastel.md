# Analisa & Perbandingan: *Sandcastle* (Bubblebird Studio) vs **Benteng Pasir 3D**

Dokumen ini menganalisa pengalaman, mekanik, aset, efek visual, suara, lingkungan, serta kebebasan bermain (*sandbox freedom*) pada game referensi ***Sandcastle*** (Bubblebird Studio / Future Friends Games), lalu membandingkannya secara objektif dengan kondisi **Benteng Pasir 3D** saat ini dan mendokumentasikan perbaikan langsung yang dilakukan agar pengalaman *sandbox* setara dan semakin imersif.

---

## 1. Ringkasan Game Referensi (*Sandcastle*)

*Sandcastle* adalah game diorama pasir pantai bernuansa hangat dan menenangkan (*cozy sandbox builder*) yang berfokus pada kebebasan membentuk istana pasir layaknya bermain langsung di tepi pantai tropis:

- **Fokus utama:** Menggali parit (*moat*), menumpuk, meratakan, dan menghaluskan pasir basah; mencetak menara/dinding memakai ember & cetakan; menghias dengan harta pantai; lalu menyaksikan ombak mengalir ke parit dan menguji ketahanan bangunan.
- **Tanpa tekanan:** Mode *sandbox* santai tanpa batas waktu wajib, dilengkapi fitur **Undo** dan **Mode Foto (Kamera)** untuk mengabadikan kreasi.
- **Rasa taktil (tactile feel):** Suara pasir bergesek, deburan ombak dinamis, camar pantai jauh, angin sepoi-sepoi, dan efek pasir basah yang saling terhubung dengan elevasi air laut.

---

## 2. Tabel Perbandingan Menyeluruh

| Aspek | *Sandcastle* (Referensi) | **Benteng Pasir 3D** (Sebelum Peningkatan Ini) | Celah Utama (*Gap*) & Solusi |
| :--- | :--- | :--- | :--- |
| **Game Assets** | Ember & cetakan menara/dinding/benteng, kerang, batu, kayu apung, rumput laut, dekorasi pantai organik | 25 jenis aset (`wall`, `breakwater`, `tower`, `turret`, `castle_gate`, `castle_bridge`, `castle_fort`, `pier_deck`, `flag`, `shell`, `starfish`, `lantern`, `grass`, `bush`, `tree`, `coral`, `reef_rock`, `driftwood`, `rockprop`, `beach_towel`, `umbrella`, `boat`, `fishing_boat`, `bird`, `fish_prop`) + ember cetakan warna-warni | Variasi aset sudah sangat kaya (bahkan memiliki kapal, ikan, burung, dermaga, dan meriam kerang); perlu kebebasan **rotasi & skala manual** saat penempatan agar komposisi makin organik. |
| **Sandbox & Alat Pahatan** | Gali (*dig*), tumpuk (*raise*), **ratakan (*flatten*)**, **haluskan (*smooth*)**, ember cetakan, atur ukuran & kekuatan kuas | Hanya ada `dig` (gali) dan `raise` (tumpuk) + slider radius kuas | **Kurang:** kuas **`flatten` (ratakan)**, **`smooth` (haluskan)**, dan **slider kekuatan kuas (`brushStrength`)**. Ditambahkan langsung ke engine & tab *Medan*. |
| **Keleluasaan Pemain** | **Undo/Redo** bebas bereksperimen, rotasi & skala objek bebas, penempatan grid/bebas, **Mode Foto** (sembunyikan UI + simpan PNG), *Clear All* cepat | Penempatan Grid/Bebas sudah ada, Auto-Random sudah ada, *Reset* medan sudah ada; **belum ada Undo/Redo, rotasi/skala manual, pintasan keyboard, atau Mode Foto** | **Kritis:** Tambahkan riwayat **Undo/Redo** (`Ctrl+Z` / `Ctrl+Y`) untuk aksi bangun/hapus/pahatan pasir, kontrol **Rotasi (`Q`/`E`) & Skala**, **Mode Foto + Unduh Screenshot PNG**, serta tombol **Kosongkan**. |
| **Efek Visual & Fisika** | Pasir basah/kering reaktif, parit otomatis terisi air, ombak mengalir menyatu dengan laut, bayangan matahari lembut, erosi & runtuh perlahan | Sudah kuat: gelombang Gerstner terpadu, `wetness` 2D per piksel, *capillary stain*, *melt shader* istana pasir, genangan air (*puddles*), kaustik Voronoi, awan terklip di diorama, bayangan dasar laut perahu/ikan/burung | Sudah sangat kompetitif; perkuat indikator kuas pahatan berdasarkan alat (`dig` biru, `raise` emas, `flatten` hijau zamrud, `smooth` nila) dan umpan balik partikel halus saat meratakan/menghaluskan pasir. |
| **Sound Efek (Foley)** | Ambient ombak dinamis, **angin pantai lembut**, **kicauan burung camar sesekali**, suara pasir berbeda untuk gali/ratakan/cetak, foley kayu/kerang/batu berbeda, **klik kamera** | Ombak ambient, deburan, pasir runtuh, `playScoop`, `playBucketLift`, `playPlace`, koin, kepiting, tsunami, gempa | **Kurang:** lapisan **angin pantai (*ocean breeze*)**, **suara camar (*seagull call*)**, **sapuan pasir halus (*sand smooth/flatten*)**, **foley kontekstual per material** (kayu/batu/kerang/air), **bunyi Undo**, dan **shutter kamera**. Semua ditambahkan secara prosedural via Web Audio API. |
| **Environment & Atmosfer** | Pantai tropis dengan pasang surut, kontrol waktu/pencahayaan, tanpa mode bencana | **Lebih unggul:** 4 musim (Semi/Panas/Gugur/Dingin), 4 waktu (Pagi/Siang/Sore/Malam), posisi matahari bebas (Azimuth & Elevasi), 6 bentuk lahan (Pantai/Tanjung/Teluk/Dermaga/Palung/Kanvas Kosong), 6 skenario (Normal/Air Surut/Air Pasang/Banjir/Tsunami/Gempa Bumi) | Pertahankan seluruh keunggulan atmosfer + selaraskan intensitas angin audio dengan kondisi laut & musim. |

---

## 3. Analisa Mendalam per Kategori

### A. Game Assets
- **Kelebihan kita saat ini:** Sistem 8-arah *auto-connect* (horizontal, vertikal, diagonal) untuk dinding, menara, gerbang, jembatan pasir, kastil besar, pemecah ombak, batu karang, dan dermaga kayu membuat bentuk benteng jauh lebih mulus daripada penempatan kotak terpisah. Mekanik ember cetakan warna-warni saat menaruh bangunan pasir juga sudah hidup dan memuaskan.
- **Yang perlu disamakan dengan *Sandcastle*:** Memberi kendali **rotasi manual (`0°–360°`)** dan **skala (`0.6x–1.6x`)** ketika pemain menaruh properti dalam mode Bebas (*Free Place*) sehingga deretan kerang, kayu apung, batu, payung, perahu, dan pohon bisa ditata seperti seniman diorama.

### B. Sandbox & Seberapa Leluasa Pemain Bermain
- **Sebelumnya:** Pemain sudah bisa memilih kanvas kosong atau preset, menggali & menumpuk pasir, memilih mode grid/bebas, dan memicu ombak/skenario. Namun saat salah menggali atau menaruh bangunan, pemain **belum bisa Undo/Redo**, belum bisa **meratakan dataran tinggi** (*plateau*) untuk fondasi kastil dengan cepat, dan belum bisa **menghaluskan tepian pasir** agar transisinya lembut alami.
- **Target perbaikan langsung:**
  1. Tambah alat **`flatten` (Ratakan)** — menyamakan tinggi pasir menuju tinggi titik awal klik agar mudah membuat lantai benteng rata maupun dasar parit datar.
  2. Tambah alat **`smooth` (Haluskan)** — merata-ratakan elevasi pasir dengan tetangganya untuk membentuk bukit/tebing halus organik.
  3. Tambah **Kekuatan Kuas (`brushStrength`)** selain Radius Kuas.
  4. Tambah **Undo / Redo** (maks. 24 langkah riwayat grid, properti bebas, dan elevasi pasir!).
  5. Tambah **Rotasi (`Q`/`E` & slider)** dan **Skala (`0.6×–1.6×`)** untuk penempatan bebas.
  6. Tambah **Kosongkan Bangunan** (membersihkan blok & properti bebas tanpa menghilangkan bentuk pasir).
  7. Tambah **Mode Foto (`H`)** yang menyembunyikan seluruh UI + tombol **Simpan Foto PNG** langsung dari kanvas 3D.

### C. Efek Visual & Fisika Lingkungan
- Sistem fluida terpadu sudah menggerakkan satu bidang air laut dengan gulungan Gerstner melengkung, *whitecap* berbasis kedalaman, busa pantai tipis, kaustik bawah laut Voronoi, efek basah 2D pada pasir & semua properti, genangan air dinamis, serta fisika non-statis sehingga kayu, perahu, tikar pantai, payung, dan rumput ikut terdorong/miring saat diterpa ombak.
- Pada peningkatan ini, ditambahkan **indikator warna cincin kuas** yang berbeda untuk setiap alat pahat dan efek kepulan pasir halus saat meratakan/menghaluskan.

### D. Sound Efek (Audio Foley)
- Sebelumnya sudah realistis untuk ombak dan suara bangun pasir, tetapi belum memiliki kekayaan *soundscape* pantai santai ala *Sandcastle*.
- Perbaikan langsung yang ditambahkan ke `src/game/audio.ts`:
  - **Angin Pantai (*Coastal Wind Bed*)** berlapis filter dinamis mengikuti besar ombak & musim.
  - **Kicauan Burung Camar (*Seagull Call*)** acak lembut dari kejauhan saat siang/pagi/sore.
  - **`playSandSmooth()`** — suara gesekan halus pasir kering saat memakai *Ratakan* / *Haluskan*.
  - **`playPropPlace(kind)`** — variasi foley organik (ketukan kayu untuk perahu/dermaga, klik keras lembut untuk kerang/batu karang, bunyi padat pasir untuk istana pasir, *splash* halus untuk ikan/karang laut).
  - **`playUndo()`** — nada lembut turun untuk konfirmasi *Urungkan* / naik untuk *Ulangi*.
  - **`playShutter()`** — suara rana kamera saat mengambil foto diorama PNG.

### E. Environment
- Benteng Pasir 3D sudah melampaui standar dasar *Sandcastle* dengan 4 musim, 4 waktu, kontrol sudut & elevasi matahari manual, 6 bentuk geografis lahan, serta skenario pasang surut & cuaca ekstrem. Integrasi *soundscape* angin & camar yang mengikuti waktu hari dan musim akan membuatnya terasa benar-benar hidup.

---

## 4. Checklist Implementasi Langsung

- [x] Analisa referensi *Sandcastle* dan audit kode aktual **Benteng Pasir 3D**
- [x] Buat dokumentasi lengkap `/doc/sandcastel.md`
- [x] Tambah alat pahat pasir **`flatten` (Ratakan)** & **`smooth` (Haluskan)** + slider **Kekuatan Kuas**
- [x] Tambah sistem **Undo / Redo** (`Ctrl+Z` / `Ctrl+Y`) untuk pahatan pasir & penempatan aset
- [x] Tambah kontrol **Rotasi (`Q`/`E` / slider)** & **Skala** untuk penempatan bebas
- [x] Tambah **Mode Foto (`H`)** (sembunyikan seluruh UI) & **Unduh Foto PNG**
- [x] Tambah tombol **Kosongkan Bangunan** di tab *Medan* / *Alat*
- [x] Tambah **Angin Pantai**, **Camar Jauh**, **Suara Sapuan Pasir**, **Foley Material**, **Suara Undo/Redo**, & **Shutter Kamera** di `src/game/audio.ts`
- [x] Verifikasi akhir dengan `compile_applet` dan `lint_applet`
