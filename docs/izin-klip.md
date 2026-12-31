# Daftar izin klip (format Intro + Klip)

Satu baris per sumber. Klip hanya boleh dipakai kalau sumbernya tercatat di sini.

| Brand | Sumber (akun/kanal) | Jenis izin | Bukti izin (tautan/berkas) | Tanggal | Catatan |
|---|---|---|---|---|---|
| siapnikah | Al-Bahjah TV (Buya Yahya), video 2HuOGJeWok4 | CC BY (YouTube) | https://www.youtube.com/watch?v=2HuOGJeWok4 ; berkas dari archive.org/details/paksu-wajib-tahu-tips-menghadapi-istri-yang-cerewet-buya-yahya | 29 Des 2026 | Dipakai 30 dan 31 Des slot a. Lisensi berlaku per video, bukan sekanal. Label CC BY dicek ulang 31 Des 2026. HABIS (sisa utuh hanya 90 detik). |
| siapnikah | Al-Bahjah TV (Buya Yahya), video SiBNqiVaG_M | CC BY (muncul di filter Creative Commons YouTube) | https://www.youtube.com/watch?v=SiBNqiVaG_M ; berkas dari archive.org/details/kiat-menggapai-hidup-indah-di-dalam-rumah-tangga-buya-yahya | 29 Des 2026 | 31 Des, 1 dan 2 Jan slot a. Momen terpakai: 581-719, 709-831, 1263-1378 detik. Dipakai juga SunnahFit 31 Des slot b: 54-166 detik, dan 1 Jan slot b: 2257-2367 detik. Dicek 31 Des 2026: HABIS, sisanya terlalu pendek atau kena daftar hindari (merendahkan, cerai, urusan ranjang). |
| SunnahFit | Al-Bahjah TV (Buya Yahya), video uvuQwCbxoug | CC BY (muncul di filter Creative Commons YouTube) | https://www.youtube.com/watch?v=uvuQwCbxoug ; berkas dari archive.org/details/cara-hidup-agar-bisa-lebih-bahagia-buya-yahya | 29 Des 2026 | 30 dan 31 Des, 1 Jan. Momen terpakai: 62-331, 340-461 detik. HABIS (sisanya penutup kanal). |

Kandidat yang dicek 31 Des 2026 dan BELUM boleh dipakai:
- Al-Bahjah TV tanpa label Creative Commons di halaman videonya: 1Y67LSWVCQg, XWerHh-oMG4, XW_8AQQ3L-c, ajifzOLaGH8.
- Al-Bahjah TV, label belum terbaca: trW2jI0zwTs ("Gak Capek Ya, Saling Membenci Saban Hari?", 12 menit) dan _kTe4GCkUms ("Baru Hijrah? Ingin Belajar Bersihkan Hati?", 11 menit). Berkas ada di archive.org. Cek label di browser dulu.
- Webinar diabetes dr. Andri Budiman SpPD (archive.org/details/webinar-diabetes-melitus-oleh-dr-andri-budiman): pengunggah mempersilakan disebarkan, tetapi pemilik hak dan izin mengedit belum jelas. Perlu izin tertulis.

## Alur klip otomatis, semua brand (Chondik, 29 Des 2026)
Chondik minta Claude mencari, mengunduh, memotong, dan memposting klip sendiri untuk siapnikah, Infodokter, dan Optimis.
1. Cari video yang berlabel "Creative Commons Attribution" di halaman videonya (filter Creative Commons di pencarian YouTube).
   Label berlaku per video. Pilih kanal pemilik asli, bukan akun pengunggah ulang.
2. Unduh dari sumber yang menyediakan unduhan (archive.org, Wikimedia Commons, Pexels, Pixabay). Jangan mengakali blokir atau
   permintaan login YouTube. Unggahan arsip tanpa label lisensi hanya dipakai kalau video aslinya terbukti CC BY.
3. Transkrip, pilih momen utuh MINIMAL 2 menit (Chondik, 29 Des 2026), maks 2 menit 50 detik, jangan mengubah maksud pembicara. Rakit dengan `scripts/klip-ceramah/`.
4. Sumber dan lisensi tampil di video dan caption. Catat di tabel di atas sebelum masuk antrean.
5. Infodokter: klaim kesehatan dicek dulu, tidak menampilkan pasien. Optimis: potongan berita TV biasanya tidak berlisensi bebas;
   pakai yang CC BY atau rilis resmi yang mengizinkan.

## Susunan klip (Chondik, 29 Des 2026; menggantikan pembagian 40% di STORYTELLING.md untuk klip kajian)
1. Bumper 2-3 detik: wajah pembicara digelapkan, judul besar, "bersama [nama]", satu kalimat pengantar.
2. Ceramah UTUH: satu potongan menerus dengan wajah dan suara asli, tanpa narasi kita. Papan nama + sumber + lisensi tampil terus.
   Judul dan gambar gaya brand di bawahnya.
3. CTA 3-4 detik: ajakan kirim + alamat situs.

## Teknis klip 2 menit
- Langkah lengkap: `scripts/klip-ceramah/PANDUAN.md`.
- Isi `durasi` (detik) di item antrean. Facebook menolak Reels lewat API di atas 90 detik, jadi autopost memakai /videos.
- TikTok: tambah item di `klip-tiktok.json` (channel, nama, tanggal, video_url, caption). Mini PC (tiktok-buffer/posting.py) mengambilnya.
