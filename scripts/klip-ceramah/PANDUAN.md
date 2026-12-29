# Klip kajian 2 menit, langkah harian (siapnikah + SunnahFit)
Format disetujui Chondik 29 Des 2026: bumper -> ceramah UTUH (wajah + suara asli, minimal 2 menit, hitam putih boleh) -> CTA.
Baca juga `docs/izin-klip.md` (izin, susunan) dan `docs/STANDAR-PRODUKSI.md` (slot, larangan kata).

1. Siapkan: salin `scripts/klip-ceramah` ke folder kerja di luar repo. `pip install edge-tts faster-whisper opencv-python-headless scipy certifi playwright`.
   Butuh ffmpeg dan Chromium Playwright. Jalankan skrip `cc/*.py` dari `cc/`, skrip `klip2m/*.py` dari `klip2m/`.
2. Unduh sumber ke `cc/` (berkas .mp4 dari tautan archive.org di `docs/izin-klip.md`: paksu = 2HuOGJeWok4, kiat = SiBNqiVaG_M, bahagia = uvuQwCbxoug).
3. Pilih SATU potongan menerus 112-160 detik yang utuh maknanya dan belum terpakai (lihat kolom Catatan di izin-klip.md dan `C` di cfg3.py).
   Transkrip kasar: `cc/kiat.txt`, `cc/bahagia.txt` ([detik] teks). Awal dan akhir harus di jeda kalimat.
   Hindari: fatwa hukum yang diperdebatkan (talak, poligami, dsb.), menyebut nama orang, konflik mazhab, kalimat yang merendahkan salah satu pihak.
4. `tm.py`: isi `S` hanya dengan klip baru, jalankan (model medium), hasil `t_<kunci>.json`. Baca hasilnya, dengarkan makna, lalu tulis koreksi teks di `t` cfg3.
   Koreksi hanya memperbaiki salah dengar, tidak mengubah ucapan. Bagian yang tidak yakin: `None` (tanpa subtitle).
5. Tambah entri `C['<kunci>']` di cfg3.py mengikuti contoh (SN = siapnikah, SF = SunnahFit). `face` = detik sumber saat wajah jelas.
   `python3 face.py <kunci>`, lalu pratinjau `python3 klip3.py <kunci> 1 8 45 75 108 -2` dan LIHAT `<kunci>_s.jpg`. Kalau sudah benar, `python3 klip3.py <kunci>`.
6. Cek hasil: durasi >= 120 detik, lihat bingkai tiap 10 detik, loudness -17 s.d. -14 LUFS, berkas < 25 MB.
7. Media: siapnikah `reels/<tanggal>-a.mp4|jpg`; SunnahFit `sunnahfit/media/<tanggal>-a.mp4|jpg`. Push, ambil hash commit, pakai di URL jsDelivr.
8. Antrean: `queue/<tanggal>-a.json` (11:30) dan `sunnahfit/queue/<tanggal>-a.json` (06:30), tiru contoh yang ada, WAJIB isi `durasi`.
   Tambah juga item yang sama di `klip-tiktok.json` (channel `siapnikahindo` / `sunnahfit_id`). Jangan menimpa slot yang sudah ada.
9. Catat sumber dan momen terpakai di `docs/izin-klip.md`, simpan cfg3.py terbaru ke repo, push.

## Mencari sumber baru
Urutan minat Chondik: Buya Yahya, dr. Aisah Dahlan, Adi Hidayat, Khalid Basalamah, podcast pernikahan. SunnahFit: dokter atau penceramah yang bicara kesehatan.
Hanya kanal pemilik asli dengan label Creative Commons, atau izin tertulis dari pemilik. Pengunggah ulang tidak punya hak memberi lisensi.
Unduh hanya dari tempat yang menyediakan unduhan. Kalau stok sah habis, jangan mengisi dengan yang tidak berizin: laporkan.
Klaim kesehatan dicek ke sumber tepercaya. SunnahFit: jangan menyebut aplikasi SunnahFit sebelum rilis.
