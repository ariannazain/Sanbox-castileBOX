# Dokumentasi Lengkap Proyek — **Benteng Pasir 3D**

> Dokumentasi menyeluruh yang mencakup seluruh arsitektur, aset (75 item dalam 6 kategori), efek visual & shader, sistem fisika fluida & pasang surut bulan, matriks dampak lingkungan, dunia hidup (NPC, satwa, kendaraan, siklus hidup), mode penjelajah, audio prosedural Web Audio, tekstur prosedural, pengaturan grafis, penyimpanan lokal, antarmuka pengguna, optimasi performa, dan pengujian unit.

---

## Daftar Isi

1. [Ringkasan Proyek & Spesifikasi Teknis](#1-ringkasan-proyek--spesifikasi-teknis)
2. [Peta Arsitektur & Daftar Lengkap Modul](#2-peta-arsitektur--daftar-lengkap-modul)
3. [Katalog Lengkap Seluruh Aset (75 Aset, 6 Kategori)](#3-katalog-lengkap-seluruh-aset-75-aset-6-kategori)
   - [3.1 Kastil (17 aset)](#31-kastil-17-aset)
   - [3.2 Pesisir (7 aset)](#32-pesisir-7-aset)
   - [3.3 Alam (17 aset)](#33-alam-17-aset)
   - [3.4 Pantai (12 aset)](#34-pantai-12-aset)
   - [3.5 Satwa (13 aset)](#35-satwa-13-aset)
   - [3.6 Mainan (9 aset)](#36-mainan-9-aset)
4. [Aturan Penempatan, Sambungan Otomatis, Apung & Runtuh](#4-aturan-penempatan-sambungan-otomatis-apung--runtuh)
5. [Sistem Material & Matriks Dampak Lingkungan](#5-sistem-material--matriks-dampak-lingkungan)
6. [Alat Interaksi, Sculpting, Brush Mode & Upgrade](#6-alat-interaksi-sculpting-brush-mode--upgrade)
7. [Sistem Diorama, Lanskap, Palet, Waktu, Cuaca & Bencana](#7-sistem-diorama-lanskap-palet-waktu-cuaca--bencana)
8. [Fisika Air, Ombak, Pasang Surut Bulan & Pasir Basah](#8-fisika-air-ombak-pasang-surut-bulan--pasir-basah)
9. [Efek Visual, Shader Kustom & Post-Processing](#9-efek-visual-shader-kustom--post-processing)
10. [Dunia Hidup, Karakter, NPC, Kendaraan, Kepiting & Koleksi](#10-dunia-hidup-karakter-npc-kendaraan-kepiting--koleksi)
11. [Mode Penjelajah (Explorer Mode)](#11-mode-penjelajah-explorer-mode)
12. [Audio Prosedural Web Audio (`CoastalAudio`)](#12-audio-prosedural-web-audio-coastalaudio)
13. [Tekstur Prosedural, Micro-Detail & Thumbnail 3D](#13-tekstur-prosedural-micro-detail--thumbnail-3d)
14. [Penyimpanan Lokal, Undo/Redo, Grafis & Antarmuka UI](#14-penyimpanan-lokal-undoredo-grafis--antarmuka-ui)
15. [Pengujian Unit & Optimasi Performa](#15-pengujian-unit--optimasi-performa)
16. [Deployment GitHub Pages](#16-deployment-github-pages)

---

## 1. Ringkasan Proyek & Spesifikasi Teknis

- **Nama Aplikasi:** Benteng Pasir 3D (`metadata.json`)
- **Deskripsi:** Game sandbox & pertahanan pantai 3D bergaya diorama *cutaway* stylized hangat dengan simulasi fluida dangkal 2D terpadu, pasang surut bulan (M2+S2), 4 musim, siklus 24 jam otomatis, 5 mode cuaca, 6 skenario lingkungan/bencana, 75 aset bangunan/alam/satwa/mainan, dunia hidup dengan 4 NPC berjadwal, Mode Penjelajah (Orbit, Orang Ke-3, Orang Ke-1), serta efek suara pantai ASMR prosedural.
- **Mode Permainan:**
  - `sandbox`: bebas membentuk pasir, membangun, mengatur cuaca/waktu/bencana, mengendarai kendaraan, atau menjelajah tanpa tekanan gelombang.
  - `defense`: mempertahankan kastil utama (*Keep*) dari gelombang ombak & serangan kepiting (`scout`, `claw`, `king`) sambil mengumpulkan koin & meningkatkan alat.
- **Stack Teknologi:**
  - React `19.0.1` + React DOM `19.0.1`
  - TypeScript `7.0.2`
  - Vite `8.3.0` + `@vitejs/plugin-react`
  - Three.js `0.188.0` (`@types/three`)
  - Tailwind CSS `4.3.3` (`@tailwindcss/vite`)
  - `lucide-react` `0.546.0`
  - Express `4.21.2`, `dotenv` `17.2.3`, `tsx` `4.21.0`, `@google/genai` `2.4.0`
- **Penyimpanan:** 100% lokal di browser melalui `localStorage` (tanpa database eksternal/akun login).
- **Kunci `localStorage`:**
  - `benteng_pasir_autosave_v2` (autosave otomatis)
  - `benteng_pasir_slot_v2_*` (slot simpan manual)
  - `benteng_pasir_graphics_v1` (preferensi grafis & tilt-shift)

---

## 2. Peta Arsitektur & Daftar Lengkap Modul

### `src/`
| File | Peran Utama |
|---|---|
| `src/App.tsx` | Entry point UI React, menghubungkan engine 3D (`SandcastleEngine`) ke HUD, panel dock, modal, dan mode penjelajah. |
| `src/ThreeDToChibi.tsx` | Komponen utilitas/fitur konversi visual 3D ke gaya Chibi (`open`, `onClose`). |
| `src/index.css` | Stylesheet global berbasis Tailwind CSS v4. |
| `src/main.tsx` | Bootstrap React root. |

### `src/components/`
| File | Peran Utama |
|---|---|
| `src/components/CoastalHud.tsx` | Antarmuka utama bergaya diorama rapi: dock 6 kategori aset, alat pahat pasir, pengaturan diorama/lanskap/cuaca/waktu/bencana, inspektor objek terpilih, undo/redo, randomizer, simpan/muat, grafis, dan audio. |
| `src/components/EmoteWheel.tsx` | Roda emote/aksi cepat untuk Mode Penjelajah. |
| `src/components/MobileExplorerControls.tsx` | Kontrol sentuh/joystick virtual untuk berjalan, melihat kamera, dan mengendarai kendaraan di perangkat layar sentuh. |

### `src/game/` (19 file)
| File | Peran Utama |
|---|---|
| `src/game/types.ts` | Seluruh tipe TypeScript, `BUILD_CATALOG` (75 aset), `TOOL_UPGRADES`, `DIORAMA_PRESETS`, `LANDSCAPE_PRESETS`, `ENVIRONMENT_RESPONSE_MAP`, `WEATHER_PRESETS`, `SEA_STATE_PRESETS`, `WAVE_POWER_PRESETS`, `SAND_PALETTES`, `SEASON_PALETTES`, `TIME_PALETTES`, `COLLECTIBLE_REWARDS`, fungsi bitmask 8-arah & kalkulasi biaya/HP. |
| `src/game/engine.ts` | Engine inti Three.js (~17.000 baris): scene diorama, shader pasir basah & air fluida, simulasi ombak/cuaca/bencana/gempa/tsunami, sculpting & fondasi pasir otomatis, spawning/animasi seluruh aset & dunia hidup, NPC, kepiting, koleksi, sampah pantai, genangan, undo/redo, randomizer pintar, tangkapan layar, dan post-processing tilt-shift. |
| `src/game/fluidGrid.ts` | Simulator **2D Shallow-Water Virtual-Pipe (`FluidGrid2D`)**: konservasi massa, aliran diagonal turun ke dataran rendah, resapan pasir berpori, bayangan ombak (*wave shadow*), pantulan & difraksi rintangan, pengisian parit otomatis, serta sampling zero-allocation (`sampleInto`, `sampleSurfaceY`). |
| `src/game/coastalPhysics.ts` | Hukum fisika pesisir murni: pasang surut semi-diurnal bulan-matahari (**M2 + S2**, purnama/perbani 14,77 hari), *ambient wave-set envelope*, serta klasifikasi rezim ombak (`constructive`, `transitional`, `destructive`) dengan output zero-allocation (`computeCoastalImpactInto`). |
| `src/game/timeClock.ts` | Konversi jam 24 jam (`0..1`), klasifikasi `morning`/`noon`/`sunset`/`night`, format teks `HH:MM`, dan posisi busur matahari/bulan (`getSunArcPosition`). |
| `src/game/worldLife.ts` | Perhitungan suhu lingkungan (`computeAmbientTempC`), jadwal harian 4 NPC + berteduh saat cuaca buruk (`getNpcScheduleForClock`), identifikasi kendaraan/perahu (`isAutoBoatKind`, `isLandVehicleKind`, `isControllableVehicleKind`), status operasional perahu (`isBoatOperational`), dan skala ideal aset (`IDEAL_ASSET_SCALE`). |
| `src/game/models.ts` | Pembangun mesh 3D stylized untuk seluruh 75 aset, kastil utama (*Keep*), gundukan runtuhan (`createCollapsedMoundMesh`), mercusuar & shader sorot volumetrik (`createVolumetricLighthouseBeamMaterial`), bayangan kontak (`createContactShadowDisc`), kepiting, koin/koleksi, pohon palem, semak, camar, awan, perahu layar, alat sekop/ember, ikan, penyu, kelomang, kupu-kupu/capung, ubur-ubur, pari manta, dan kerang hidup. |
| `src/game/detail.ts` | Geometri *beveled* (box, cylinder, cone) & 12 profil *micro-detail* normal/roughness prosedural (256×256) untuk meningkatkan kedalaman material (`applyDetailToMaterial`, `applyMicroDetail`). |
| `src/game/textures.ts` | Generator 36 tekstur kanvas prosedural (albedo, bump, normal Sobel, roughness, alpha) termasuk riak air isotropik ter-warp domain, retakan Voronoi (`crackMap`), pasir, bata, batu, kayu, tanah, strata diorama, kaustik, busa, awan, matahari, bulan, dan dedaunan. |
| `src/game/naturalCharacter.ts` | Rig karakter manusia proporsional natural (4 preset: `boyA`, `boyB`, `girlA`, `girlB`), kedipan mata otomatis, 6 ekspresi wajah, animasi mood/aksi, dan cleanup memori (`disposeNaturalCharacter`). |
| `src/game/explorer.ts` | Kontroler Mode Penjelajah (`ExplorerController`): kamera Orbit / Orang Ke-3 / Orang Ke-1, 2 gender, 2 outfit, 7 item tangan (beserta pencahayaan senter & lentera di malam hari), 22 aksi/emote, *first-person viewmodel*, berenang/menyelam/berselancar, serta *pickups*. |
| `src/game/audio.ts` | Synthesizer Web Audio prosedural (`CoastalAudio`) untuk ambience deburan ombak dinamis dan efek suara ASMR interaksi pasir, bangunan, air, cuaca, satwa, koin, pertempuran, dan kamera. |
| `src/game/thumbnails.ts` | Generator thumbnail 3D (`AssetThumbnailGenerator`) untuk pratinjau visual setiap aset di dock HUD. |
| `src/game/storage.ts` | Serialisasi, sanitasi validasi ketat, autosave, slot simpan manual, dan penyimpanan pengaturan grafis ke `localStorage`. |
| `src/game/uiTheme.ts` | Tema warna UI adaptif (`COASTAL_THEMES`) yang menyesuaikan waktu hari (`morning`, `noon`, `sunset`, `night`). |
| `src/game/coastalPhysics.test.ts` | Pengujian unit fisika pasang surut bulan, wave-set, rezim ombak, bayangan pemecah ombak, dan zero-allocation buffer (7 test). |
| `src/game/fluidGrid.test.ts` | Pengujian unit simulasi fluida 2D: shadow/runup, momentum ombak, pengisian parit, stabilitas badai/tsunami, resapan pori, aliran diagonal menurun, dan parity `sampleInto` (7 test). |
| `src/game/timeClock.test.ts` | Pengujian unit siklus jam 24 jam, elevasi matahari, dan posisi bulan (5 test). |
| `src/game/worldLife.test.ts` | Pengujian unit suhu, jadwal 4 NPC, operasional perahu, identifikasi kendaraan, dan skala ideal aset (5 test). |

---

## 3. Katalog Lengkap Seluruh Aset (75 Aset, 6 Kategori)

Total **75 aset** terbagi ke dalam 6 kategori:
- **Kastil:** 17 aset
- **Pesisir:** 7 aset
- **Alam:** 17 aset
- **Pantai:** 12 aset
- **Satwa:** 13 aset
- **Mainan:** 9 aset

> **Keterangan Kolom:**
> - **Damping (`waveDamping`):** seberapa kuat aset meredam energi ombak (0,01–0,64).
> - **Bonus:** koin pasif per gelombang (jika ada).
> - **Permukaan:** `Pasir` (di atas pasir), `Hanya Air` (eksklusif laut/air), `Pasir & Air` (fleksibel).
> - **Sifat:** `Tumpuk` (Lv.1–3), `Sambung` (auto-connect 8 arah), `Gambar/Seret` (`drawable`), `Apung` (`buoyant`), `Hidup` (memiliki siklus `Tumbuh → Subur → Layu → Mati`), `Kendali` (bisa dikendarai).

### 3.1 Kastil (17 aset)

| No | `kind` | Nama | Biaya | HP | Damping | Material | Permukaan | Sifat | Efek & Deskripsi |
|---:|---|---|---:|---:|---:|---|---|---|---|
| 1 | `wall` | Dinding Pasir | 20 | 115 | 0,34 | `sand` | Hanya Pasir | Tumpuk, Sambung, Gambar | Menyatu otomatis · seret gambar |
| 2 | `tower` | Menara Pengawas | 42 | 210 | 0,48 | `sand` | Hanya Pasir | Tumpuk, Sambung | Tersambung dinding · Lv.1–3 |
| 3 | `turret` | Menara Kerang | 60 | 125 | 0,24 | `sand` | Hanya Pasir | — | Menembak kepiting otomatis |
| 4 | `castle_gate` | Gerbang Pasir | 36 | 175 | 0,44 | `sand` | Hanya Pasir | Tumpuk, Sambung | Gapura lengkung · cetak ember |
| 5 | `castle_bridge` | Jembatan Pasir | 30 | 148 | 0,36 | `sand` | Hanya Pasir | Sambung, Gambar | Lengkung benteng · seret gambar |
| 6 | `castle_fort` | Kastil Besar | 72 | 310 | 0,56 | `sand` | Hanya Pasir | Sambung | Istana mini 4 menara Eropa |
| 7 | `sand_dome` | Kubah Pasir | 32 | 155 | 0,42 | `sand` | Hanya Pasir | Sambung | Paviliun kubah pasir melengkung |
| 8 | `sand_pyramid` | Piramida Pasir | 38 | 190 | 0,52 | `sand` | Hanya Pasir | — | Monumen pasir berundak klasik |
| 9 | `sand_arch` | Gapura Pasir | 28 | 135 | 0,32 | `sand` | Hanya Pasir | Sambung | Lengkung pasir pantai artistik |
| 10 | `brick_wall` | Tembok Bata | 26 | 165 | 0,46 | `brick` | Pasir | Tumpuk, Sambung, Gambar | Bata terakota · seret gambar |
| 11 | `brick_house` | Rumah Bata | 56 | 245 | 0,52 | `brick` | Pasir | — | Pondok bata beratap genteng |
| 12 | `stone_wall` | Tembok Batu | 30 | 210 | 0,56 | `stone` | Pasir | Tumpuk, Sambung, Gambar | Batu pahat kokoh · seret gambar |
| 13 | `stone_chapel` | Kapel Batu | 68 | 295 | 0,60 | `stone` | Pasir | — | Gereja batu bergaya Eropa kuno |
| 14 | `wood_wall` | Tembok Kayu | 22 | 135 | 0,36 | `wood` | Pasir | Tumpuk, Sambung, Gambar | Palisade kayu · seret gambar |
| 15 | `wood_cabin` | Rumah Kayu | 48 | 185 | 0,40 | `wood` | Pasir | — | Kabin kayu beranda & cerobong |
| 16 | `earth_house` | Rumah Tanah | 44 | 170 | 0,44 | `earth` | Pasir | — | Pondok tanah liat/adobe hangat |
| 17 | `ruin_column` | Reruntuhan Kuno | 34 | 195 | 0,38 | `stone` | Pasir | — | Pilar kuil batu kuno berlumut |

### 3.2 Pesisir (7 aset)

| No | `kind` | Nama | Biaya | HP | Damping | Bonus | Material | Permukaan | Sifat | Efek & Deskripsi |
|---:|---|---|---:|---:|---:|---:|---|---|---|---|
| 1 | `breakwater` | Pemecah Ombak | 28 | 145 | 0,64 | — | `stone` | Pasir & Air | Sambung, Gambar | Tanggul batu · seret gambar; menciptakan *wave shadow* kuat melindungi pasir & bangunan di belakangnya |
| 2 | `pier_deck` | Dermaga Kayu | 22 | 110 | 0,28 | — | `wood` | Pasir & Air | Sambung, Gambar | Papan pancang · seret gambar |
| 3 | `boardwalk` | Jalan Kayu | 16 | 95 | 0,16 | — | `wood` | Pasir | Sambung, Gambar | Jalur papan pantai · seret gambar |
| 4 | `stepping_path` | Jalan Setapak | 12 | 120 | 0,10 | — | `stone` | Pasir | Sambung, Gambar | Batu pijakan · seret gambar |
| 5 | `mini_lighthouse` | Mercusuar Mini | 64 | 260 | 0,54 | +24 | `brick` | Pasir | — | Lampu sorot malam volumetrik (menyapu pasir, air & objek) · +24 koin |
| 6 | `lifeguard_tower` | Menara Penjaga | 46 | 165 | 0,24 | +18 | `wood` | Pasir | — | Pos penjaga pantai bertangga |
| 7 | `dock_bollard` | Tiang Tambat | 14 | 125 | 0,18 | +6 | `wood` | Pasir | — | Bollard tali tambat kapal kayu |

### 3.3 Alam (17 aset)

| No | `kind` | Nama | Biaya | HP | Damping | Bonus | Material | Permukaan | Sifat | Efek & Deskripsi |
|---:|---|---|---:|---:|---:|---:|---|---|---|---|
| 1 | `grass` | Rumput Pantai | 8 | 60 | 0,05 | +4 | `foliage` | Pasir | Hidup (120 dtk) | Bergoyang ditiup angin pantai |
| 2 | `bush` | Semak Pantai | 10 | 72 | 0,10 | +5 | `foliage` | Pasir | Hidup (180 dtk) | Rimbun daun berlapis organik |
| 3 | `tree` | Pohon Pantai | 18 | 115 | 0,18 | +8 | `foliage` | Pasir | Hidup (360 dtk) | Palem atau cemara laut rimbun; menggugurkan daun saat berangin |
| 4 | `coastal_pine` | Cemara Laut | 22 | 130 | 0,22 | +10 | `foliage` | Pasir | Hidup (360 dtk) | Pinus/cemara pesisir bertingkat |
| 5 | `coral` | Terumbu Karang | 15 | 95 | 0,18 | +8 | `coral` | Hanya Air | Hidup (290 dtk) | Cabang karang laut warna-warni |
| 6 | `kelp_cluster` | Rumput Laut | 12 | 68 | 0,08 | +7 | `foliage` | Hanya Air | Hidup (290 dtk) | Helai kelp bergoyang di air |
| 7 | `reef_rock` | Karang Laut | 18 | 145 | 0,28 | +9 | `coral` | Pasir & Air | Sambung | Batu terumbu berlumut & kerang |
| 8 | `rockprop` | Batu Karang | 16 | 130 | 0,22 | +6 | `stone` | Pasir & Air | — | Tumpukan karang halus berlumut |
| 9 | `boulder_cluster` | Gugusan Batu | 24 | 190 | 0,42 | +8 | `stone` | Pasir & Air | — | Batu besar penahan debur ombak |
| 10 | `mossy_arch` | Lengkung Batu | 36 | 215 | 0,40 | +12 | `stone` | Pasir & Air | — | Gapura karang alami berlumut |
| 11 | `driftwood` | Kayu Apung | 14 | 95 | 0,14 | +6 | `wood` | Pasir & Air | Apung | Batang kayu alami berkerang, terbawa arus |
| 12 | `sea_oat` | Gandum Pantai | 8 | 58 | 0,08 | +5 | `foliage` | Pasir | Gambar, Hidup (120 dtk) | Rumput pantai tinggi keemasan melambai |
| 13 | `hibiscus_bush` | Kembang Sepatu | 14 | 76 | 0,12 | +9 | `foliage` | Pasir | Gambar, Hidup (180 dtk) | Semak berbunga tropis cerah tepi pantai |
| 14 | `seagrass_bed` | Padang Lamun | 10 | 62 | 0,08 | +7 | `foliage` | Hanya Air | Gambar, Hidup (290 dtk) | Rumpun lamun laut lebat meliuk ikut arus |
| 15 | `sea_anemone` | Anemon Laut | 16 | 68 | 0,05 | +10 | `coral` | Hanya Air | Gambar, Hidup (290 dtk) | Anemon berombak & menutup saat terkena arus |
| 16 | `fan_coral` | Karang Kipas | 18 | 78 | 0,10 | +12 | `coral` | Hanya Air | Gambar, Hidup (290 dtk) | Karang kipas bercabang anggun di dasar laut |
| 17 | `barnacle_rock` | Batu Teritip | 14 | 120 | 0,24 | +6 | `stone` | Pasir & Air | Gambar | Batu vulkanik gelap berteritip & lumut laut |

### 3.4 Pantai (12 aset)

| No | `kind` | Nama | Biaya | HP | Damping | Bonus | Material | Permukaan | Sifat | Efek & Deskripsi |
|---:|---|---|---:|---:|---:|---:|---|---|---|---|
| 1 | `beach_towel` | Tikar Pantai | 10 | 55 | 0,04 | +6 | `fabric` | Pasir | — | Handuk tenun belang & bantal |
| 2 | `beach_chair` | Kursi Pantai | 14 | 68 | 0,05 | +9 | `fabric` | Pasir | — | Kursi santai kayu kain belang |
| 3 | `umbrella` | Payung Pantai | 16 | 70 | 0,06 | +10 | `fabric` | Pasir | — | Payung belang warna & kursi santai; sangat peka angin |
| 4 | `surfboard` | Papan Selancar | 18 | 74 | 0,04 | +11 | `wood` | Pasir | — | Papan surf warna tropis tertancap |
| 5 | `boat` | Perahu Kayu | 26 | 120 | 0,14 | +14 | `vessel` | Pasir & Air | Apung, Kendali | Mengapung & terbawa arus ombak; berlayar otomatis saat operasional |
| 6 | `fishing_boat` | Kapal Nelayan | 40 | 160 | 0,22 | +18 | `vessel` | Pasir & Air | Apung, Kendali | Kapal kabin layar & jala mengapung |
| 7 | `campfire` | Api Unggun | 20 | 82 | 0,08 | +14 | `light_prop` | Pasir | Padam jika basah | Menyala hangat · otomatis padam saat terkena hujan/ombak |
| 8 | `crates_barrels` | Peti & Tong | 16 | 96 | 0,16 | +9 | `wood` | Pasir | — | Muatan peti kayu & tong dermaga |
| 9 | `lifebuoy` | Pelampung | 14 | 78 | 0,06 | +8 | `light_prop` | Pasir & Air | Apung | Cincin pelampung merah-putih |
| 10 | `flag` | Bendera Pantai | 12 | 75 | 0,05 | +8 | `fabric` | Pasir | — | Berkibar tertiup angin · +8 koin/wave |
| 11 | `lantern` | Lentera Pantai | 30 | 100 | 0,08 | +20 | `light_prop` | Pasir | Padam jika basah* | Menyala saat sore/malam (`lanternGlow`) · +20 koin/wave |
| 12 | `shell` | Susunan Kerang | 18 | 85 | 0,10 | +12 | `light_prop` | Pasir & Air | Apung | Kerang mutiara · +12 koin/wave |

*\*Kelas `light_prop` memiliki `rainExtinguish: true` di `ENVIRONMENT_RESPONSE_MAP`.*

### 3.5 Satwa (13 aset)

| No | `kind` | Nama | Biaya | HP | Damping | Bonus | Material | Permukaan | Sifat | Efek & Deskripsi |
|---:|---|---|---:|---:|---:|---:|---|---|---|---|
| 1 | `bird` | Burung Camar | 14 | 65 | 0,02 | +8 | `fauna` | Pasir & Air | Hidup (210 dtk) | Camar terbang bebas mengepak di langit pantai |
| 2 | `fish_prop` | Ikan Karang | 16 | 70 | 0,03 | +10 | `fauna` | Hanya Air | Hidup (210 dtk) | Berenang bebas di laut · tersapu arus · berbayang |
| 3 | `sea_turtle` | Penyu & Tukik | 22 | 90 | 0,03 | +14 | `fauna` | Pasir & Air | Hidup (260 dtk) | Berenang di air & merangkak di pantai |
| 4 | `hermit_crab` | Kelomang | 14 | 60 | 0,02 | +9 | `fauna` | Pasir & Air | Hidup (180 dtk) | Berjalan di pasir & bersembunyi saat ombak/cuaca buruk |
| 5 | `butterfly` | Kupu & Capung | 12 | 40 | 0,01 | +8 | `fauna` | Pasir & Air | Hidup (120 dtk) | Terbang di sekitar pohon siang hari |
| 6 | `jellyfish` | Ubur-ubur | 18 | 55 | 0,02 | +12 | `fauna` | Hanya Air | Hidup (210 dtk) | Berdenyut lembut · berpendar di malam hari |
| 7 | `manta_ray` | Ikan Pari | 24 | 85 | 0,03 | +15 | `fauna` | Hanya Air | Hidup (260 dtk) | Meluncur anggun di air dalam |
| 8 | `living_clam` | Kerang Hidup | 15 | 75 | 0,04 | +10 | `fauna` | Pasir & Air | Apung, Hidup (180 dtk) | Membuka perlahan · menutup saat terkena ombak |
| 9 | `starfish` | Bintang Laut | 22 | 90 | 0,08 | +16 | `fauna` | Pasir & Air | Hidup (210 dtk) | Aksen pantai · +16 koin/wave |
| 10 | `seahorse` | Kuda Laut | 16 | 60 | 0,02 | +12 | `fauna` | Hanya Air | Hidup (210 dtk) | Bersembunyi & melambai di sela lamun laut |
| 11 | `dolphin` | Lumba-lumba | 34 | 110 | 0,04 | +20 | `fauna` | Hanya Air | Hidup (260 dtk) | Berenang bebas & melompat riang di ombak |
| 12 | `pelican` | Pelikan | 22 | 76 | 0,03 | +14 | `fauna` | Pasir & Air | Hidup (210 dtk) | Burung pesisir paruh besar yang aktif di tepi |
| 13 | `octopus` | Gurita Mini | 24 | 82 | 0,04 | +15 | `fauna` | Hanya Air | Hidup (260 dtk) | Gurita terumbu bertentakel hidup yang reaktif |

### 3.6 Mainan (9 aset)

| No | `kind` | Nama | Biaya | HP | Damping | Bonus | Material | Permukaan | Sifat | Efek & Deskripsi |
|---:|---|---|---:|---:|---:|---:|---|---|---|---|
| 1 | `toy_car` | Mobil Mainan | 16 | 82 | 0,08 | +8 | `light_prop` | Pasir | Kendali | Mobil-mobilan retro pantai yang bisa dikendarai |
| 2 | `motorbike` | Motor Pantai | 18 | 80 | 0,07 | +9 | `light_prop` | Pasir | Kendali | Motor klasik pantai yang bisa dikendarai |
| 3 | `toy_truck` | Truk Pasir | 20 | 94 | 0,10 | +10 | `light_prop` | Pasir | Kendali | Truk jungkit kuning mini bermuatan pasir |
| 4 | `army_soldier` | Green Army | 10 | 68 | 0,06 | +6 | `light_prop` | Pasir | Gambar | Figur tentara plastik hijau klasik · seret gambar barisan |
| 5 | `army_jeep` | Jeep Hijau | 22 | 96 | 0,12 | +10 | `light_prop` | Pasir | Kendali | Jeep mini plastik hijau pasukan pantai |
| 6 | `toy_robot` | Robot Mainan | 18 | 86 | 0,08 | +10 | `light_prop` | Pasir | — | Robot retro mungil dengan antena |
| 7 | `rubber_duck` | Bebek Karet | 12 | 65 | 0,04 | +8 | `light_prop` | Pasir & Air | Apung | Mengapung & terbawa arus ombak bebas |
| 8 | `beach_ball` | Bola Pantai | 10 | 60 | 0,03 | +7 | `light_prop` | Pasir & Air | Apung | Bola pantai belang mengapung ringan; memantul bersuara ASMR |
| 9 | `sand_bucket` | Ember Pasir | 14 | 74 | 0,05 | +8 | `light_prop` | Pasir & Air | Apung | Ember & sekop plastik cetak benteng |

---

## 4. Aturan Penempatan, Sambungan Otomatis, Apung & Runtuh

- **Sambungan Otomatis 8-Arah (`computeGridMasks`):**
  - Bitmask arah: `DIR_N (1)`, `DIR_E (2)`, `DIR_S (4)`, `DIR_W (8)`, `DIR_NE (16)`, `DIR_SE (32)`, `DIR_SW (64)`, `DIR_NW (128)`.
  - Dinding/bangunan kastil, tembok bata, tembok batu, tembok kayu, pemecah ombak, dermaga, jalan kayu, dan jalan setapak otomatis menyatu ke tetangga horizontal, vertikal, **maupun diagonal**.
  - `wall`, `tower`, `castle_gate`, `brick_wall`, `stone_wall`, dan `wood_wall` mendukung **tumpukan vertikal Lv.1–3** (`stackBonus = 1 + (stackLevel - 1) × 0,55` pada HP maksimal).
- **Fondasi Pasir Otomatis:** saat bangunan diletakkan di lereng curam, pasir di bawahnya mengikuti/membentuk alas sehingga bangunan tidak terlihat mengambang.
- **Mode Penempatan:**
  - `grid`: menempel rapi ke petak diorama & mendukung auto-connect bitmask.
  - `free`: penempatan bebas koordinat X/Z, ketinggian manual Y, rotasi yaw/tilt, skala custom (`placeScale`).
- **Gaya Keruntuhan (`CollapseStyle`):** setiap instance mendapat variasi unik saat ditempatkan:
  - `melt` (meleleh menjadi gundukan pasir halus)
  - `topple` (tumbang miring sesuai arah ombak)
  - `slump` (ambles/merosot ke bawah)
  - `shift` (tergeser permanen oleh arus ombak)
  - Gundukan runtuhan memiliki transisi `moundRise` dan meluruh perlahan (`dissolve`) hingga bersih.
- **Status Fisika per Objek (`GridCellState`):** menyimpan `wetness`, `wetHeight`, `waterStain` (garis bekas pasang), `erosion` & `smoothErosion` (retakan progresif halus), `tiltAngle`/`tiltVel` (goyangan pegas teredam), `wavePush`, `permPush`/`permTilt`/`permRotY`, `burial` (terkubur pasir, terkikis bertahap oleh air), `offsetY`/`vy`/`isAirborne`/`suspended` (diangkat ke udara & dijatuhkan), serta `lifeAge`/`lifeDuration`/`lifeStage`.

---

## 5. Sistem Material & Matriks Dampak Lingkungan

Seluruh 75 aset dipetakan ke 11 kelas material (`AssetMaterialClass`) di `ENVIRONMENT_RESPONSE_MAP`. Setiap parameter menentukan seberapa kuat aset bereaksi terhadap angin, hujan, ombak, kelembapan, dan badai:

| Kelas Material | `windDrag` | `rainWetRate` | `rainErosion` | `waveDrag` | `drySpeed` | `bioRainGrowth` | `bioStormStress` | `rainExtinguish` |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| `sand` | 0,04 | 0,62 | **0,022** | 0,14 | 0,036 | 0 | 0 | Tidak |
| `earth` | 0,03 | 0,55 | 0,011 | 0,10 | 0,032 | 0 | 0 | Tidak |
| `wood` | 0,18 | 0,48 | 0,0025 | 0,44 | 0,038 | 0 | 0 | Tidak |
| `brick` | 0,02 | 0,42 | 0,0008 | 0,06 | 0,044 | 0 | 0 | Tidak |
| `foliage` | 0,85 | 0,68 | 0,001 | 0,32 | 0,042 | **0,65** | **0,28** | Tidak |
| `stone` | 0,00 | 0,36 | 0,0003 | 0,04 | 0,052 | 0 | 0 | Tidak |
| `coral` | 0,02 | 0,20 | 0,0005 | 0,12 | 0,026 | 0,12 | 0,18 | Tidak |
| `fabric` | **1,15** | **0,78** | 0,003 | 0,86 | 0,030 | 0 | 0 | Tidak |
| `vessel` | 0,92 | 0,56 | 0,0015 | **1,00** | 0,040 | 0 | 0 | Tidak |
| `light_prop` | 0,42 | 0,54 | 0,002 | 0,68 | 0,048 | 0 | 0 | **Ya** |
| `fauna` | 0,55 | 0,50 | 0,000 | 0,52 | 0,060 | 0,08 | 0,22 | Tidak |

**Dampak nyata di dalam permainan:**
- **Pasir & Tanah** paling cepat terkikis oleh hujan & ombak destruktif.
- **Kain (`fabric`)** paling kuat berkibar/terseret angin & paling cepat basah.
- **Kapal (`vessel`)** paling kuat terdorong arus ombak & angin (`waveDrag: 1,0`).
- **Tumbuhan (`foliage`)** tumbuh lebih subur saat hujan (`bioRainGrowth: 0,65`), namun stres/layu saat badai (`bioStormStress: 0,28`).
- **Api Unggun & Properti Cahaya (`light_prop`)** padam otomatis saat basah hujan/terkena ombak.
- **Batu & Bata** nyaris kebal angin dan erosi hujan, sangat ideal sebagai pelindung pantai.

---

## 6. Alat Interaksi, Sculpting, Brush Mode & Upgrade

### Alat Interaksi (`InteractionTool`)
| Alat | Fungsi |
|---|---|
| `dig` | Menggali pasir (membentuk parit/kanal; air laut akan mengalir mengisi parit secara fisik). |
| `raise` | Menumpuk/meninggikan pasir. |
| `flatten` | Meratakan area pasir. |
| `smooth` | Menghaluskan lereng pasir yang tajam. |
| `repair` | Memperbaiki bangunan rusak/terkikis. |
| `remove` | Menghapus aset/bangunan. |
| `move` | Memindahkan objek yang sudah ditempatkan. |
| `inspect` | Memilih objek untuk melihat/mengubah posisi (X/Y/Z), rotasi/kemiringan, skala, angkat ke udara (*lift*), jatuhkan (*drop*), tegakkan (*upright*), hancurkan, hapus, atau mengendarainya jika kendaraan/perahu. |

### Mode Kuas (`BuildBrushMode`) & Kontrol Alat
- `click` (satu klik), `draw` (seret menggambar dinding/jalan/barisan aset dengan `drawSpacing`), `scatter` (tebar acak).
- Kontrol parameter: `brushRadius`, `brushStrength`, `drawSpacing`, `placeRotation`, `placeScale`.
- **Undo / Redo** penuh (`undo()`, `redo()`).
- **Randomizer Pintar (`autoRandomPlacement`)**: membangun lingkungan utuh secara otomatis dan menyatu (benteng, dekorasi pantai, pepohonan, satwa, batu karang, dll.).
- **Bersihkan Sampah Pantai (`clearBeachTrash`)**, **Perbaiki Semua (`repairAll`)**, **Hapus Semua Bangunan (`clearAllBuilds`)**, **Reset Pulau (`resetIsland`)**, **Reset Terrain (`resetTerrain`)**, **Ambil Tangkapan Layar (`captureScreenshot`)**.

### Upgrade Alat (`TOOL_UPGRADES`, maks. Lv.6)
| Upgrade | Biaya Awal | Kenaikan/Lv | Efek |
|---|---:|---:|---|
| Sekop Pasir (`shovel`) | 45 | +35 | Memperkuat HP seluruh balok baru: `+28% HP` per level |
| Ember Cetakan (`bucket`) | 50 | +40 | Diskon biaya bangun & perbaikan: `-7%` per level (maks. `-35%`) |
| Palu Padat (`mallet`) | 40 | +30 | Kekuatan pukul klik ke kepiting: `22 + (lv-1)×14 dmg` |
| Lonceng Pantai (`bell`) | 55 | +45 | Bonus nilai koin & kemunculan item koleksi: `×(1 + (lv-1)×0,25)` |

---

## 7. Sistem Diorama, Lanskap, Palet, Waktu, Cuaca & Bencana

### Ukuran Diorama (`DIORAMA_PRESETS`)
- `mini`: **6×5** petak (`extraW: 5.2`, `extraFront: 6.4`, `extraBack: 5.4`)
- `medium`: **8×6** petak (`extraW: 6.4`, `extraFront: 7.4`, `extraBack: 6.0`)
- `large`: **10×7** petak (`extraW: 7.4`, `extraFront: 8.2`, `extraBack: 6.6`)
- `custom`: bebas **4–18 kolom × 3–14 baris**
- **`oceanScale`:** dapat diperluas antara **`1.0` – `3.2`** (default **`1.75`**), memperpanjang area lautan depan diorama secara dinamis.
- Ukuran tiap petak: `CELL_SIZE = 1.9`, tinggi muka air dasar `waterLevel = 0.14`, dasar kotak `floorY = -2.85`, resolusi grid erosi `48×48`.

### Preset Lanskap (`LANDSCAPE_PRESETS`)
| ID | Nama | Deskripsi |
|---|---|---|
| `beach` | Pantai | Lereng pantai tropis alami |
| `cape` | Tanjung | Semenanjung menjorok ke laut |
| `bay` | Teluk | Cekungan pantai tenang melengkung dengan tanjung berbatu |
| `pier` | Dermaga | Tebing datar & alur laut dalam untuk kapal |
| `trench` | Palung Laut | Cekungan laut curam & bervolume |
| `blank` | Kanvas Kosong | Pasir datar untuk dibentuk sendiri |

### Palet Pasir (`SAND_PALETTES`)
- `tropical` (Krem Pantai `#dfd3b4`), `coral` (Putih Karang `#f1efe9`), `pebble` (Krem Keabuan `#d8d2c6`), `golden` (Emas Lembut `#e2cea7`), `volcanic` (Vulkanik Hitam `#6c6864`).

### 4 Musim (`SEASON_PALETTES`) & Suhu Dasar
- `spring` (Semi, 22 °C, partikel kelopak merah muda)
- `summer` (Panas, 30 °C, partikel kilau hangat)
- `autumn` (Gugur, 17 °C, partikel daun oranye)
- `winter` (Dingin, 2 °C, salju `snowOpacity: 0.92`, partikel salju putih)
- Mendukung pergantian musim otomatis (`autoSeason`).

### Siklus 24 Jam (`timeClock.ts` & `TIME_PALETTES`)
- `morning` (`05:00–10:30`, default `06:57`, offset `-2 °C`)
- `noon` (`10:30–16:30`, default `12:28`, offset `+3 °C`)
- `sunset` (`16:30–19:30`, default `17:45`, offset `0 °C`)
- `night` (`19:30–05:00`, default `22:04`, offset `-5 °C`, bulan di belakang diorama `-Z`)
- Kontrol kecepatan waktu (`timeSpeed`: `0` jeda, `1` normal, `3` cepat), `autoTimeCycle`, serta posisi matahari manual (`sunAzimuth`, `sunElevation`).

### 5 Mode Cuaca (`WEATHER_PRESETS`) & Pengingat Cuaca
| Cuaca | Angin | Hujan | Kelembapan | Boost Kabut | Boost Ombak | Gelap Langit | Kecepatan Awan | Basah Pasir | Boost Sorot Mercusuar |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `clear` (Cerah) | 0,16 | 0 | 0,42 | 0 | 0 | 0 | 1,0× | 0 | 0 |
| `windy` (Berangin) | 0,72 | 0 | 0,48 | 0,0025 | 0,34 | 0,06 | 2,35× | 0 | 0,06 |
| `fog` (Berkabut) | 0,22 | 0 | 0,88 | 0,022 | 0,04 | 0,14 | 0,62× | 0,008 | 0,45 |
| `rain` (Hujan) | 0,56 | 0,76 | 0,94 | 0,011 | 0,42 | 0,28 | 1,85× | 0,065 | 0,36 |
| `storm` (Badai) | 1,00 | 1,00 | 0,98 | 0,018 | 0,88 | 0,46 | 3,1× | 0,11 | 0,62 |

- Mendukung **`autoWeather`** serta **Pengingat Cuaca Terjadwal (`WeatherReminder`)** (tambah/hapus/edit jam, menit, label, cuaca target per hari).

### Kondisi Laut (`SEA_STATE_PRESETS`)
- `auto` (Otomatis), `calm` (Tenang: offset `-0,14`, chop `0,16`, swash `0,42`), `moderate` (Sedang: offset `+0,06`, chop `0,42`, swash `0,78`), `high` (Pasang: offset `+0,36`, chop `1,05`, swash `1,35`).

### Kekuatan Ombak (`WAVE_POWER_PRESETS`)
| Level | Power | Tinggi | Kecepatan | Energi | Erosi | Damage | Semprotan | Genangan | Audio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `gentle` (Riak) | 0,38 | 0,62× | 0,78× | 0,58× | 0,36× | 0,32× | 0,55× | 0,62× | 0,52× |
| `normal` (Normal) | 0,78 | 0,96× | 0,98× | 0,98× | 0,85× | 0,78× | 0,95× | 0,90× | 0,90× |
| `strong` (Kuat) | 1,24 | 1,34× | 1,16× | 1,42× | 1,42× | 1,38× | 1,42× | 1,24× | 1,25× |
| `storm` (Badai) | 1,78 | 1,72× | 1,34× | 1,92× | 2,05× | 2,10× | 1,95× | 1,56× | 1,60× |

### 6 Skenario Lingkungan & Bencana (`EnvironmentScenario`)
- `normal`: siklus laut & cuaca normal.
- `low_tide`: air surut memperluas daratan pasir.
- `high_tide`: air pasang tinggi merendam tepi pantai.
- `flood`: banjir pasang dengan impuls gelombang *bore*.
- `tsunami`: 3 fase fisik (`drawback` surut ekstrem → `surge` dinding air raksasa → `recede` surut balik) disertai raungan tsunami.
- `earthquake`: guncangan gempa bumi (`quakeActive`) meretakkan & menggoyangkan struktur disertai suara gemuruh gempa.

---

## 8. Fisika Air, Ombak, Pasang Surut Bulan & Pasir Basah

### 8.1 Simulator Fluida Dangkal 2D (`FluidGrid2D`)
- Menggunakan model **Virtual-Pipe Shallow Water** bermassa terkonservasi pada seluruh bidang diorama (air laut, ombak, pasang, pantulan, difraksi, bayangan ombak, dan pengisian parit menyatu dalam satu simulasi).
- **Aliran Gravitasi & Diagonal Alami:**
  - Tekanan pipa `gPipe = (19.5 × cellArea) / avgLen`.
  - Bias fluks diagonal (`diagBoost = dt × gPipe × 0.36`) membuat air yang berada di dataran tinggi mengalir mulus mengikuti alur miring/diagonal menuju dataran lebih rendah.
  - Pelonggaran gesekan lapisan tipis agar aliran saluran sempit tetap meluncur natural.
- **Resapan Pasir Berpori (*Porous Percolation*):**
  - Genangan terisolasi di atas muka air laut meresap ke pasir sesuai tinggi di atas muka air tanah (`elevAboveTable`).
  - Saat air sedang mengalir aktif atau memiliki tetangga lebih rendah, peresapan ditekan (`slopeFactor = 0.12`, `calmFactor = 0.08`) sehingga air memprioritaskan mengalir turun ke parit/laut alih-alih hilang di tempat.
  - Parit yang digali di dekat laut otomatis terisi dan **tetap tergenang** karena terhubung ke muka air tanah.
- **Rintangan & Bayangan Ombak:**
  - `stampSolidCircle` / `stampSolidBox` untuk dinding/batu/pemecah ombak (membentuk `shadow` kering di belakang dan `runup`/busa di depan).
  - `stampPermeableCircle` untuk vegetasi/pagar/dermaga yang memperlambat arus sebagian.

### 8.2 Pasang Surut Bulan & Dampak Pesisir (`coastalPhysics.ts`)
- **Pasang Surut Semi-Diurnal M2 + S2:**
  - Dua puncak pasang per hari (tertinggi saat tengah malam ~00:00 di bawah bulan, puncak sekunder siang ~12:00) dan dua surut (~06:00 & ~18:00).
  - Modulasi **Spring/Neap 14,77 hari** (pasang purnama/baru mencapai ~130%, perbani ~72%).
- **Wave-Set Envelope:** laut tenang pun tetap hidup berkat kelompok gelombang lambat (`setSlow`, `setBeat`).
- **3 Rezim Ombak:**
  - `constructive` (tenang): membasahi pasir lembut, erosi hampir nol.
  - `transitional`: transisi sedang.
  - `destructive` (badai/arus balik kuat): mengikis pasir ke laut, memberi gaya dorong hidrolik & abrasi batuan.

### 8.3 Gradasi Pasir Basah 3 Lapis & Pengeringan Matahari
- Shader pasir pantai (`beach-wet-cloud-v19`) menampilkan **3 tingkat kebasahan optik halus**:
  - `whisperWet` (`smoothstep(0.02, 0.28, wEff)`) — tepi lembap sangat tipis.
  - `midWet` (`smoothstep(0.18, 0.62, wEff)`) — pasir basah sedang.
  - `deepWet` (`smoothstep(0.55, 0.96, wEff)`) — pasir jenuh air yang gelap & berkilau (`roughness` turun mulus dari `0.95 → 0.48 → 0.18`).
- Hanya sel yang benar-benar tergenang air (`depth > 0.004`), menerima `runup`, atau `foam` yang membasahi tekstur kebasahan (mencegah pasir kering ikut gelap).
- **Pengeringan Matahari & Awan:** laju pengeringan meningkat saat elevasi matahari tinggi & langit cerah, dan melambat saat malam, mendung, atau lembap.
- **Kapiler Gaussian 2-cincin:** batas basah di pinggir air menyebar halus tanpa sudut tajam.
- **Genangan Air Dinamis (`puddles`):** muncul saat hujan, laut pasang, atau erosi tinggi; mengering otomatis dipengaruhi kelembapan (`maxAge` ~10–26 detik).

---

## 9. Efek Visual, Shader Kustom & Post-Processing

- **Shader Permukaan Air Terpadu (`water-unified-fluid-v25`):**
  - Pinggiran air menggunakan `smoothstep` C¹ halus tanpa tebing poligon tajam.
  - Riak normal/roughness isotropik *domain-warped* (bebas pola garis diagonal berulang).
  - Kedalaman optik air berwarna dangkal-ke-dalam (turquois → biru laut dalam), busa tumbukan halus saat ombak menyentuh objek/pantai, kaustik dasar laut (`causticsMap`), kilau matahari lembut (`normalScale 0.14`).
- **Sorot Mercusuar Volumetrik (`createVolumetricLighthouseBeamMaterial`):** shader cahaya menyebar lembut (tidak berupa kerucut keras) yang menyoroti pasir, laut, dan benda sekitar — meningkat saat berkabut/hujan/badai/malam (`beamBoost`).
- **Retakan Progresif Realistis (`crackMap`):** tekstur retakan Voronoi yang muncul bertahap mengikuti `smoothErosion` pada bangunan rusak/terdampak gempa.
- **Bayangan Kontak Alami (`createContactShadowDisc`):** tidak menimbulkan efek lingkaran horizontal mengganggu pada objek yang miring.
- **Partikel Lingkungan:** hujan miring (`rainSeeds`), hembusan angin pasir (`windSeeds`), partikel musiman (kelopak semi, kilau panas, daun gugur, salju dingin), percikan ombak & buih tumbukan, kilat/petir saat badai.
- **Efek Kamera Miniatur Tilt-Shift:** post-processing 4-pass blur (`tiltShiftHPass`, `tiltShiftVPass`, `tiltShiftH2Pass`, `tiltShiftV2Pass`) yang menyesuaikan intensitas, lebar band fokus, dan titik fokus Y; tetap ramah performa pada perangkat WebGL lambat.

---

## 10. Dunia Hidup, Karakter, NPC, Kendaraan, Kepiting & Koleksi

### 10.1 4 NPC Berjadwal Harian (`worldLife.ts`)
- Menggunakan rig karakter natural (`boyA`, `boyB`, `girlA`, `girlB`) dengan kedipan mata & 6 ekspresi wajah (`neutral`, `happy`, `excited`, `worried`, `focused`, `relaxed`).
- **Jadwal Otomatis per Jam:**
  - **Pagi (`05:00–09:30`):** Peregangan Pagi, Jalan Pagi, Selancar Pagi, Cari Kerang.
  - **Siang (`09:30–15:30`):** Cari Kerang, Berenang, Selancar, Jelajah Pantai.
  - **Sore (`15:30–19:30`):** Menikmati Senja, Santai Sore, Jalan Sore, Berenang Sore.
  - **Malam (`19:30–05:00`):** Lihat Bintang dekat kastil & mercusuar.
  - **Cuaca Buruk (Hujan/Badai):** seluruh 4 NPC otomatis berlari **Berteduh di Kastil** (`shelter`).

### 10.2 Kendaraan & Perahu Interaktif
- **Perahu otomatis & dapat dikendalikan:** `boat`, `fishing_boat` (berhenti beroperasi bila terdampar, terbalik, melayang di udara, terkubur pasir, atau hancur).
- **Kendaraan darat dapat dikendalikan:** `toy_car`, `motorbike`, `army_jeep`, `toy_truck`.
- Mendukung kontrol kemudi/gas via keyboard maupun tombol sentuh (`setVehicleDriveInput`, `promoteAndDriveVehicle`).

### 10.3 Musuh Kepiting (Mode Defense)
- 3 jenis (`CrabKind`): `scout`, `claw`, `king`. Terdorong & terombang-ambing oleh gelombang ombak, bisa dikalahkan dengan klik (`mallet`) atau ditembak otomatis oleh **Menara Kerang (`turret`)**.

### 10.4 Item Koleksi (`COLLECTIBLE_REWARDS`)
| Jenis | Nama | Hadiah Koin Dasar | Pemulihan HP Keep |
|---|---|---:|---:|
| `coin` | Koin Pasir | 12 | 0 |
| `pearl` | Kerang Mutiara | 28 | 0 |
| `starfish` | Bintang Emas | 45 | 0 |
| `bottle` | Botol Harta | 75 | +18 |

### 10.5 Sampah & Elemen Alam Dinamis
- **Sampah Pantai (`BeachTrashEntity`):** dapat muncul terbawa angin (seperti daun dari pohon) atau puing; bisa dibersihkan sekaligus dengan `clearBeachTrash()`.
- **Siklus Hidup Organisme (`LifeStage`):** semua flora & fauna melalui tahap `Tumbuh → Subur → Layu → Mati` (umur 120–360 detik sesuai jenis).
- **Reaksi Alam Satwa:** burung camar & pelikan terbang bebas, ikan & lumba-lumba berenang bebas terbawa arus, ubur-ubur berpendar malam, kerang hidup menutup saat diterjang ombak, anemon menutup saat terkena arus, kelomang bersembunyi saat cuaca buruk.

---

## 11. Mode Penjelajah (Explorer Mode)

- **Preset Karakter:** 4 preset (`boyA`, `boyB`, `girlA`, `girlB`), pilihan gender (`male`/`female`), dan 2 pilihan outfit (`0` / `1`).
- **3 Mode Kamera:** `orbit` (Orbit bebas), `third` (Orang Ke-3 mengikuti karakter), `first` (Orang Ke-1 lengkap dengan *view model*).
- **7 Item Tangan (`ExplorerItem`):** `none` (Kosong), `flashlight` (Senter — memancarkan sorot cahaya aktif saat gelap!), `lantern` (Lentera — memancarkan cahaya hangat!), `shovel` (Sekop), `shell` (Kerang), `ball` (Bola), `surfboard` (Selancar).
- **22 Aksi & Emote (`ExplorerAction`):**
  `idle` (Diam), `walk` (Jalan), `run` (Lari), `jump` (Lompat), `swim` (Berenang), `dive` (Selam), `surf` (Selancar), `play_ball` (Main Bola), `play_sand` (Main Pasir), `crouch` (Jongkok), `sit` (Duduk), `lie` (Baring), `relax` (Santai), `pickup` (Ambil), `wave` (Sapa), `clap` (Tepuk), `dance` (Joget), `cheer` (Sorak), `stretch` (Regang), `look_around` (Lihat), `salute` (Hormat), `spin` (Putar).
- Mendukung kontrol keyboard, mouse look, roda emote (`EmoteWheel`), dan joystick sentuh (`MobileExplorerControls`).

---

## 12. Audio Prosedural Web Audio (`CoastalAudio`)

Seluruh suara disintesis secara real-time tanpa file MP3 eksternal agar halus, cozy, dan ASMR:

- **Kontrol Umum:** `unlock()`, `setEnabled()`, `isEnabled()`, `setVolume()`, `getVolume()`, `dispose()`.
- **Ambience Dinamis:** `updateSurfLevel()` (suara ombak pantai berkelanjutan mengikuti kondisi laut & kekuatan gelombang).
- **Suara Pasir & Bangunan:** `playPlace()`, `playPropPlace('sand' | 'wood' | 'stone' | 'water')`, `playRemove()`, `playScoop(raise)`, `playSandSmooth()`, `playSandCollapse(heavy)`, `playBucketLift()`, `playUndo(isRedo)`.
- **Suara Air, Cuaca & Bencana:** `playWaveCrash(intensity)`, `playSurfCarve()`, `playThunder(distance)`, `playWeatherChime()`, `playTsunamiRoar()`, `playEarthquake(duration)`.
- **Suara Dunia, Permainan & UI:** `playSeagullCall()`, `playBallBounce(strength)`, `playCoin(pitchShift)`, `playCrabHit(defeated)`, `playTurretShot()`, `playUpgrade()`, `playWaveClear()`, `playGameOver()`, `playShutter()`.

---

## 13. Tekstur Prosedural, Micro-Detail & Thumbnail 3D

### 36 Tekstur Prosedural (`textures.ts`)
- **Pasir & Kastil:** `sandColor`, `sandBump`, `sandNormal`, `sandRoughness`, `castleColor`, `castleBump`, `castleNormal`, `castleRoughness`, `wetRingAlpha`.
- **Geologi & Bangunan:** `strataColor`, `strataNormal`, `woodColor`, `rockColor`, `brickColor`, `brickNormal`, `stoneBlockColor`, `stoneBlockNormal`, `earthColor`, `crackMap` (Voronoi).
- **Air & Cuaca:** `waterNormal` (isotropik *domain-warped*, bump `1.15`, repeat `3.5`), `waterRoughness`, `foamAlpha`, `collarFoamAlpha`, `puddleAlpha`, `causticsMap`, `rippleAlpha`.
- **Vegetasi & Properti:** `palmFrondMap`, `grassTuftMap`, `shrubLeafMap`, `umbrellaStripeMap`, `shadowBlobAlpha`, `softParticleMap`.
- **Langit:** `cloudPuffMap`, `sunCoreMap`, `sunCoronaMap`, `moonMap`.

### 12 Profil Micro-Detail (`detail.ts`)
Normal & roughness map 256×256 tileable untuk: `chitin`, `fabric`, `feather`, `leaf`, `paint`, `metal`, `wood`, `stone`, `skin`, `rope`, `plastic`, `matte`.

### Thumbnail 3D (`thumbnails.ts`)
`AssetThumbnailGenerator` merender pratinjau 3D langsung dari mesh masing-masing aset agar ikon di dock selalu cocok dengan model di dunia.

---

## 14. Penyimpanan Lokal, Undo/Redo, Grafis & Antarmuka UI

- **Penyimpanan (`storage.ts`):**
  - Autosave otomatis & slot simpan manual menyimpan: mode, ukuran diorama & `oceanScale`, palet pasir, lanskap, skenario, cuaca & `autoWeather`, posisi matahari manual, koin, gelombang, HP keep, musim, waktu & `autoTimeCycle`, kondisi laut, kekuatan ombak, level upgrade alat, seluruh `cells` (HP, stack, erosi, miring, geser, kuburan pasir, skala, umur hidup), seluruh `freeProps`, dan `terrainOffset`.
  - Validasi sanitasi ketat terhadap seluruh enum/rentang nilai saat memuat ulang.
- **Pengaturan Grafis (`GraphicsSettings`):**
  - Preset: `high` (Tinggi), `balanced` (Seimbang), `low` (Hemat).
  - Kualitas bayangan: `high` (Tajam), `medium` (Sedang), `off` (Mati).
  - Kepadatan partikel: `high` (Penuh), `medium` (Sedang), `low` (Hemat).
  - `adaptiveFps`: penyesuaian performa otomatis.
  - Tilt-Shift: `tiltShiftEnabled`, `tiltShiftStrength`, `tiltShiftBand`, `tiltShiftFocusY`.
- **Tema UI Adaptif (`uiTheme.ts`):** warna panel dan keterbacaan HUD berubah lembut mengikuti pagi, siang, sore, dan malam.

---

## 15. Pengujian Unit & Optimasi Performa

### 24 Pengujian Unit Otomatis (`node:test`)
1. **`coastalPhysics.test.ts` (7 test):** puncak pasang surut semi-diurnal, rentang *spring* vs *neap*, *wave-set envelope*, rezim *constructive* tanpa erosi, rezim *destructive* badai, perlindungan bayangan pemecah ombak, serta parity `computeCoastalImpactInto`.
2. **`fluidGrid.test.ts` (7 test):** *wave shadow* & run-up di rintangan, momentum ombak kuat vs lembut, pengisian parit otomatis, stabilitas numerik badai/tsunami, parity `sampleInto`/`sampleSurfaceY`, resapan genangan darat vs parit muka air laut, serta aliran air alami menuruni kanal diagonal.
3. **`timeClock.test.ts` (5 test):** round-trip jam ke `TimeOfDay`, format 24 jam, klasifikasi `01:55` sebagai malam, puncak elevasi matahari di siang hari, dan posisi bulan di belakang diorama (`-Z`).
4. **`worldLife.test.ts` (5 test):** respons suhu terhadap musim/waktu/cuaca, jadwal 4 NPC & berteduh saat badai, kondisi operasional perahu, identifikasi kendaraan, dan rentang skala ideal aset.

### Optimasi Performa Utama
- **Zero-Allocation Hot Loops:** `FluidGrid2D.sampleInto`, `FluidGrid2D.sampleSurfaceY`, dan `computeCoastalImpactInto` menggunakan buffer reusable (`_fluidSample`, `_coastalInput`, `_coastalImpact`) untuk menghilangkan tekanan garbage collection setiap frame.
- **Pencarian O(1):** lookup `Map` untuk penghalang & sel grid menggantikan pencarian O(N²) pada loop atmosfer dan pohon palem.
- **Single-Pass Counters:** penghitungan statistik HUD dijalankan dalam satu iterasi tanpa membuat banyak array perantara `.filter()`.
- **Single Source of Truth Pasang Surut:** `this.currentLunarTideOffset` dihitung terpusat dan dipakai ulang di permukaan air dan deteksi tabrakan.

---

## 16. Deployment GitHub Pages

GitHub Pages menerbitkan isi folder `dist/` dari root branch `gh-pages`. Untuk memperbarui situs dari Windows PowerShell:

```powershell
$env:VITE_BASE_PATH = '/Sanbox-castileBOX/'
npm run build
```

Setelah build berhasil, unggah isi `dist/` ke root branch `gh-pages`. Build lokal tanpa `VITE_BASE_PATH` memakai `/`, sehingga `npm run dev` dan preview lokal tetap berfungsi.

URL situs: `https://ariannazain.github.io/Sanbox-castileBOX/`.
