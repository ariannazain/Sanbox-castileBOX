# Catatan Analisa Lengkap Game Referensi: *Sandcastle* (Bubblebird Studio / Future Friends Games)

Dokumen ini merangkum analisa visual, UI/UX, lingkungan (*environment*), fisika air, alat (*tools*), serta arah peniruan/implementasi untuk **Benteng Pasir 3D**. Analisa ini disusun berdasarkan **6 tangkapan layar asli *Sandcastle*** yang dilampirkan pengguna serta informasi publik terverifikasi mengenai mekanik inti *Sandcastle* (pemutaran langsung video YouTube `1va_x3FcjqA` tidak dapat diakses dari lingkungan ini, sehingga seluruh detail visual diverifikasi langsung dari 6 screenshot resolusi penuh).

---

## 1. Filosofi Desain Utama (*Core Identity*)

1. **Cozy Tactile Minimalism:** Layar permainan selalu bersih (**>88–92% ruang 3D bebas dari panel**). Tidak ada *sidebar* besar atau bilah *dashboard* tebal yang menutup diorama pantai.
2. **Mature Natural Coastal Palette:** Warna cenderung hangat, kalem (*desaturated matte*), menyerupai fotografi pantai asli dengan pencahayaan siang lembut dan *soft depth-of-field* halus — bukan warna kartun neon yang mencolok.
3. **Physical Living Water:** Air bukan bidang biru statis, melainkan cairan *shallow-water* transparan yang mengikuti kontur parit, mengalir di bawah jembatan kayu, dan memercikkan busa putih tipis saat menabrak batu karang atau tepi istana pasir.
4. **Silent Diegetic Feedback:** Tidak ada banjir teks peringatan/melayang saat bangunan berubah atau runtuh. Seleksi ditunjukkan dengan **outline siluet putih tipis** pada objek dan **ikon alat 3D langsung di atas kursor** (contoh: sekop merah dengan pasir di dalamnya).

---

## 2. Catatan Detail UI / UX (Dari 6 Screenshot)

| Zona Layar | Tampilan di *Sandcastle* | Fungsi & Karakteristik |
| :--- | :--- | :--- |
| **Kiri Atas** | 1 lencana krem membulat kecil (`50 ★`) | Menampilkan bintang/mata uang dengan ikon bintang laut oranye. Sangat kecil, rapi, dan tidak memakan ruang. |
| **Kanan Atas** | 1 tombol persegi gelap kecil (ikon *checklist*) | Membuka daftar tugas/pencapaian santai atau mode/aksi cepat tanpa mengganggu pandangan. |
| **Tengah Atas (Kontekstual)** | Pil krem ramping berisi: `Thumbnail Aset` + `Slider Ukuran` + `Slider Acak/Kepadatan` + `Mode Edit` + tombol `X` | Hanya muncul saat alat/kuas aktif dipakai. Menggantikan bar pengaturan panjang yang memenuhi bagian bawah layar. |
| **Bawah Tengah (Dock Utama)** | 1 bilah krem perkamen (`#FBF6EC`) berisi **9 ikon ilustrasi rapi** | Kategori: (1) Sekop/Medan, (2) Cetakan Dinding, (3) Menara/Kastil, (4) Stempel Blok, (5) Jalan/Jembatan/Tangga, (6) Dekorasi Pantai, (7) Aset Laut/Pelampung, (8) Tanaman/Flora, (9) Mainan/Satwa. |
| **Popover Mengambang** | Kartu krem transparan tipis tepat di atas tombol dock aktif | Grid ringkas 3–5 kolom berisi ikon alat/properti. Di bagian atas kartu muncul **nama & deskripsi singkat 1–2 baris** saat *hover* (contoh: *"Large Shovel — Digs large holes in the sand"*). |
| **Kiri Bawah** | 3 tombol persegi hitam sudut bulat | `Log / Diorama`, `Kamera / Simpan Foto`, `? Bantuan`. |
| **Kanan Bawah** | 3 tombol persegi hitam sudut bulat | `Mata (Sembunyikan UI / Photo View)`, `Undo / Putar`, `Ombak (Kontrol Air/Pasang)`. |
| **Modal Kartu Pos (Postcard)** | Bingkai kertas krem `#FBF6EC` bertepi garis diagonal **merah–putih–biru (airmail postcard)** | Dipakai untuk pemilih bioma tanaman (*Chaparral, Taiga, Desert, Tropical*) dengan tab bergaya prangko bergerigi, pilihan *checkbox*, tombol hitam `CLEAR SELECTION`, dan tombol biru `OK`. |

---

## 3. Catatan Detail Environment & Material (*Mature & Natural*)

1. **Palet Pasir Matte Hangat:**
   - Pasir kering berwarna krem oat hangat (`#DFD3B4` – `#E7DCBE`), bukan kuning terang.
   - Pasir basah menjadi cokelat-abu lembut (`#9D8E75`) sehingga garis pasang surut dan fondasi basah terlihat sangat realistis.
2. **Batu & Kerikil Mikro (*Micro-Dressing*):**
   - Batu karang & tebing berwarna abu-cokelat vulkanik matte (`#584F47`) dengan lekukan tajam natural.
   - Ratusan kerikil kecil gelap tersebar organik tepat di **tepi jalan papan kayu, kaki dinding istana pasir, dan dasar perairan dangkal** — ini membuat skala diorama langsung terasa nyata dan *mature*.
3. **Arsitektur & Jembatan Menyatu:**
   - Dinding & menara pasir memiliki sudut lembut membulat (*beveled organic slump*), celah tangga pahatan pasir langsung menyatu ke tebing.
   - Jalan papan kayu (*boardwalk*) melengkung mengikuti kontur tanah dengan pagar pancang kayu vertikal berjarak rapat.
   - Lentera batu pantai memancarkan cahaya amber hangat lembut di dalam celahnya.
4. **Vegetasi Multi-Bioma Natural:**
   - Semak hijau zaitun/lumut lembut dipadukan dengan rumpun rumput kering kuning-oker (*tussock*), kaktus saguaro, serta aksen bunga liar putih & lavender kecil.
   - Tidak menggunakan hijau neon plastik.
5. **Pencahayaan Lembut:**
   - Cahaya matahari siang sedikit hangat (ivory `#FFF4E0`) dengan kabut horizon krem-biru lembut (`#E4DBCA`) sehingga tidak terasa tajam/keras seperti studio CG.

---

## 4. Catatan Detail Air & Fisika (*Crystal-Clear Shallow Water*)

Ini adalah pembeda visual **terbesar** pada *Sandcastle*:

1. **Transparansi Air Dangkal Sangat Jernih (Creamy-Mint Glass):**
   - Pada kedalaman tipis (`0 – 0.35`), air nyaris bening bernuansa mint pucat (`opacity` rendah `0.08 – 0.30`) sehingga **tekstur pasir, riak dasar laut, kerikil gelap, ikan, dan ban/dekorasi tenggelam terlihat tajam di bawah air**.
2. **Absorpsi Kedalaman Lagoon Teal yang Kuat:**
   - Begitu pemain menggali parit atau kanal dalam (`depth > 0.45`), warna air langsung berubah dramatis menjadi **toska laguna / cyan dalam** (`#2EA3AE` → `#16687A`) seperti terlihat di Screenshot #6.
3. **Busa Tepi Tipis & Bergigi (Ultra-Thin Lacy Froth):**
   - Busa putih tidak berbentuk pita tebal buram, melainkan **garis renda putih tipis, tajam, dan terputus-putus** tepat di pertemuan air–pasir serta saat air membentur batu karang/pilar jembatan.
4. **Interaksi Fisik dengan Medan:**
   - Air mengalir masuk mengisi parit yang digali, melintasi tepat di bawah jembatan papan kayu, dan berputar/berbusa di sekeliling batu penahan ombak.
5. **Alat Sekop Diegetik 3D & Kursor Cincin Putih:**
   - Cincin putih tipis menempel mengikuti kemiringan kontur pasir & permukaan air.
   - Sekop/ember 3D terlihat langsung di atas titik kursor saat menggali/mencetak.

---

## 5. Daftar Implementasi untuk **Benteng Pasir 3D**

### Diterapkan Langsung Sekarang:
- [x] **Dokumentasi Lengkap** analisa 6 screenshot & fitur *Sandcastle* di `/doc/sandcastel.md`.
- [x] **Redesign UI/UX Minimalis ala *Sandcastle* (`src/App.tsx`):**
  - Top-Left: Lencana krem kompak (Judul + status/koin ringkas + toggle Sandbox/Bertahan).
  - Top-Right: Tombol aksi ombak ringkas (`Ombak Uji`, `Ombak Besar`, `Pulihkan`) + ikon menu (`Suasana`, `Simpan`, `Pengaturan`).
  - Top-Center (Kontekstual): Pil krem ramping saat membangun/memahat berisi thumbnail aset aktif, slider ukuran/jarak, slider rotasi/skala, mode `Klik/Seret/Kuas`, dan tombol `X`.
  - Bottom-Left: 3 tombol persegi gelap (`Diorama`, `Foto PNG`, `? Bantuan`).
  - Bottom-Right: 3 tombol persegi gelap (`Sembunyikan UI`, `Undo`, `Ombak & Skenario`).
  - Bottom-Center: 1 bilah ikon krem bersih dengan **popover grid mengambang** tepat di atas kategori aktif (+ tooltip nama & deskripsi di atas kartu).
  - Gaya **Kartu Pos Airmail** (garis tepi diagonal merah–putih–biru) pada panel modal pengaturan/diorama/suasana/simpan/bantuan.
- [x] **Kalibrasi Palet *Mature & Natural* (`src/game/types.ts`):**
  - Pasir default `tropical` menjadi krem oat matte hangat dengan pasir basah cokelat-abu lembut.
  - Cahaya `noon` menjadi siang pantai hangat alami dengan kabut krem-biru lembut.
- [x] **Upgrade Shader Air *Crystal-Clear Lagoon* (`src/game/engine.ts`):**
  - Air dangkal bening krem-mint sehingga dasar pasir & kerikil terlihat jernih, kanal dalam berwarna toska laguna `#2EA3AE → #16687A`, dan busa pantai renda putih tipis tajam.

### Ide Peningkatan Lanjutan (Opsional Berikutnya):
- [ ] Efek *tilt-shift depth-of-field* lembut opsional pada mode Foto/Kamera.
- [ ] *Hover outline* siluet putih tipis pada properti bebas & jalan papan kayu saat diarahkan kursor.
- [ ] Sistem koleksi & tugas santai (*checklist* prangko / bintang laut) opsional di sudut kanan atas.
