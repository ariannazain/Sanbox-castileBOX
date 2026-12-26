/**
 * 16 original short Indonesian bottle notes unlocked as players collect sealed bottles along the shore.
 */

export interface BottleNote {
  id: number;
  title: string;
  body: string;
}

export const BOTTLE_NOTES: ReadonlyArray<BottleNote> = [
  { id: 1, title: 'Sinyal dari Teluk Tenang', body: 'Jika membaca ini, bangunlah menara menghadap angin sore — ombak selalu lebih ramah saat senja.' },
  { id: 2, title: 'Pelajaran Kepiting Kecil', body: 'Kepiting tak pernah membangun terlalu dekat ke garis buih. Ikuti jejak kaki mereka untuk titik kering terbaik.' },
  { id: 3, title: 'Rahasia Pasir Basah', body: 'Semprotkan sedikit air pada pasir kering sebelum mencetak menara agar dinding benteng saling mengunci.' },
  { id: 4, title: 'Parit Pengalih Ombak', body: 'Gali parit dangkal sejajar bibir pantai; ombak besar akan kelelahan sebelum menyentuh gerbang utama.' },
  { id: 5, title: 'Cahaya Biru Tengah Malam', body: 'Saat langit gelap dan laut bergerak pelan, plankton biru menyala di sepanjang garis buih.' },
  { id: 6, title: 'Pecahan Kaca Laut', body: 'Setiap pecahan kaca hijau yang buram pernah tajam sebelum puluhan musim ombak menghaluskannya.' },
  { id: 7, title: 'Pesan Pelaut Lama', body: 'Pemecah gelombang dari batu karang tak takut hujan maupun angin; tempatkan di sisi selatan teluk.' },
  { id: 8, title: 'Catatan dari Puncak Bukit', body: 'Anak-anak selalu menari di sekitar halaman istana sebelum matahari terbenam — jangan lupa sisakan ruang bermain.' },
  { id: 9, title: 'Pola Garu Halaman', body: 'Garis paralel sejajar pantai tampak lebih dalam dibanding garis mengarah ke laut.' },
  { id: 10, title: 'Peta Harta yang Hilang', body: 'Di bawah pasir yang baru tergerus ombak kadang tersembunyi koin, mutiara, atau karang cantik.' },
  { id: 11, title: 'Surat untuk Musim Hujan', body: 'Hujan pertama membuat benteng pasir tampak kokoh sesaat, lalu perlahan membulatkan sudut tajamnya.' },
  { id: 12, title: 'Lentera Mercusuar', body: 'Putaran cahaya kuning di tepi tebing menuntun perahu kecil pulang saat badai turun.' },
  { id: 13, title: 'Gerbang Lengkung', body: 'Buat terowongan yang cukup tebal di bagian atap supaya lengkungan tetap kokoh menahan beban pasir.' },
  { id: 14, title: 'Rasa Lapar di Pulau', body: 'Hari keempat membangun benteng raksasa: aku mulai membayangkan bakso hangat dan es kelapa muda.' },
  { id: 15, title: 'Jejak Pasang Purnama', body: 'Bulan purnama menarik air laut lebih tinggi dari biasanya. Awasi bentengmu saat malam terang.' },
  { id: 16, title: 'Hadiah Kesabaran', body: 'Laut memang selalu punya kata akhir, namun esok pagi pasir bersih kembali menunggumu membangun lagi.' },
];

/** Retrieve the bottle note for a 0-based discovery index (wraps cleanly after 16). */
export function getBottleNoteByIndex(index: number): BottleNote {
  const n = BOTTLE_NOTES.length;
  const safeIdx = ((Math.floor(index) % n) + n) % n;
  return BOTTLE_NOTES[safeIdx];
}
