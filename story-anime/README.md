# Film cerita siapnikah.id (gaya 80s Cel Anime)

Film pendek 9:16 (±90 detik) bergaya anime 80-an, dibuat seluruhnya dengan kode: narasi pendongeng dari awal sampai akhir, diselingi suara tokoh, musik latar, cover, dan CTA siapnikah.id. Jadwal produksi: 2 film per minggu (Senin dan Kamis).

- `template/`: mesin dan kerangka siap pakai (Canvas 2D + WebGL CRT, karakter head80, mixer, cover, TTS).
- `contoh-01-sibuk-atau-belum-siap/`: film pertama (Nadia wanita karier & Raka pencari kerja). `story.js`, `scenes.js`, `narr.json` adalah contoh lengkap yang disetujui.
- `LOG.md`: daftar film yang sudah dibuat (judul, tokoh, masalah, tanggal). Wajib dibaca supaya cerita tidak berulang, dan wajib diisi setelah film jadi.

Gaya, mesin dasar dan alat render berasal dari Lemo-Opuscar "80s Cel Anime" (github.com/lemomo-ai/lemo-opuscar, kode MIT, dokumen CC BY-NC 4.0; film untuk klien/brand sendiri diizinkan). Font: Barlow Semi Condensed, Kanit, Dela Gothic One (SIL OFL).

## Alur produksi (untuk sesi otomatis)

1. Jalankan skill `lemo-opuscar` (setup.sh, lalu `setup.sh deps` dan `setup.sh deps voice`). Library ada di `~/lemo-opuscar` (`$LIB`). Baca `$LIB/styles/cel-anime-80s/STYLE.md` dan `$LIB/DIRECTOR.md`.
2. ffmpeg sistem 6.x terlalu tua untuk `mux.sh`: `pip install --break-system-packages --target /opt/ff imageio-ffmpeg`, salin binernya ke `/opt/ffbin/ffmpeg`, dan taruh `/opt/ffbin` di depan PATH (sudah di `build.sh`).
3. Salin `template/` ke folder kerja baru, misalnya `~/film-<tanggal>-<slug>/`. Ganti `LIB=` di `build.sh` bila perlu.
4. Tulis `TREATMENT.md` dulu (lihat contoh), lalu `story.js` (SHOTS, T, LINES) dan `scenes.js` (satu fungsi per shot). Pakai ulang fungsi dari contoh: `nameCard`, `intro` (split dua tokoh), `split` (dua HP membuka siapnikah.id), `phones` (notifikasi saling tertarik), `cafe` (taaruf ditemani keluarga), `endcard`.
5. Tulis `narr.json` (narasi + dialog), jalankan `python3 tts_edge.py`, perbaiki baris yang `!! OVERLAP` atau melewati batas shot, lalu salin waktu dan durasi ke `LINES` di `story.js`.
6. Cek gambar: `node $LIB/core/render/still.mjs <folder> <detik...> --size 1080x1920` lalu `sheet.py`. Lihat dengan mata: wajah, teks, subtitle tidak bertabrakan.
7. `readcheck.mjs <folder> --size 1080x1920 --step 0.25`: tidak boleh ada BAD.
8. Musik latar WAJIB dari perpustakaan musik privat Chondik: `add_repo` chondik-faradilla/markbro-musik, clone, baca `README.md` dan `katalog.json` di sana, lalu pilih. Dua lagu: salin lagu bagian masalah ke `<folder film>/music/a.mp3` (biasanya `musik/tegang/`) dan lagu dari titik balik ke `music/b.mp3` (misalnya `musik/tenang/` atau `musik/edukasi/`); `mix.py` menyambungnya otomatis setelah event `silence`. Satu lagu saja: konversi ke `music/bg.wav` (48 kHz stereo). JANGAN menyalin file musik ke repo ini (publik). Sebutkan lagu yang dipakai di laporan.
9. `sh build.sh` (render ±15 menit + mastering ±8 menit di 2 CPU). Jalankan dengan batas waktu panjang (≥ 45 menit), jangan 10 menit.
10. Cover: render still bersih `still.mjs <folder> <detik> --q nosub=1`, lalu `python cover.py <still.jpg> 0 "BARIS 1|BARIS 2" cover.jpg`.
11. Cek akhir: tidak ada frame hitam selain 0,25 detik pertama (CRT menyala), loudness ±-14 LUFS, transkrip faster-whisper (language='id') cocok dengan naskah.

## Aturan cerita (dari revisi Chondik, Des 2026)

- Penonton harus langsung paham: kenalkan tiap tokoh dengan kartu nama (NAMA, umur · pekerjaan · masalahnya) dan narator yang membuka premis.
- Narasi penuh dari awal sampai akhir (gaya pendongeng), diselingi dialog tokoh di momen penting. Jangan ada bagian panjang tanpa suara.
- Kalau dua tokoh dipotong bergantian, beri penanda jelas (layar dibagi berlabel nama).
- Momen siapnikah.id harus terlihat jelas: layar HP dengan fitur yang benar (Cermin Diri Pranikah, CV taaruf, foto tersembunyi sampai sama-sama tertarik, tes kecocokan, checklist KUA, kalkulator biaya nikah, perencana anggaran).
- Ending harus tuntas dan menyebut nama: misalnya notifikasi "Raka tertarik dengan CV taarufmu", lalu pertemuan taaruf ditemani keluarga. Ditutup kartu siapnikah.id + tagline "Bukan cari jodoh. Tapi siap untuk yang tepat." + CTA.
- Nilai Islami dan sopan: tidak ada pacaran, sentuhan, atau berduaan; taaruf selalu ditemani keluarga/wali.
- Ritme tenang: adegan ±5 detik, tidak ada potongan terlalu cepat.

## Suara

- Narator: en-US-BrianMultilingualNeural (rate +0%, pitch -2Hz). Tokoh wanita: id-ID-GadisNeural. Tokoh pria: en-US-AndrewMultilingualNeural. Suara telepon/tokoh lain: en-US-EmmaMultilingualNeural. JANGAN pakai id-ID-Ardi.
- Generate satu per satu (paralel kena rate limit). Kata yang salah ucap dieja ulang di kolom `say` (contoh: "ni-kah"), subtitle tetap teks asli.
