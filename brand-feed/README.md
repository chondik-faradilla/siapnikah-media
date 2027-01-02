# brand-feed: feed 3DPotret dan MARKBro, 2x sehari

Workflow `brand-feed.yml` jalan 11:23 dan 18:23 WIB. Satu item per brand per run.
Jadwal GitHub sering telat, jadi `wp-cron.yml` menjalankan `scripts/pemicu_cadangan.py` tiap 15 menit dan memicu workflow ini (dan SunnahFit) bila ada item jatuh tempo (31 Des 2026).

## Bukti sebelum lapor (wajib, 31 Des 2026)
Tugas 30 Des malam selesai "berhasil" tanpa mengisi antrean, sehingga 3DPotret kosong pada 31 Des. Karena itu, SEBELUM lapor:
1. `git fetch origin main`, lalu `git ls-tree -r --name-only origin/main brand-feed/<brand>/queue` harus memuat `<besok>-pagi.json` DAN `<besok>-sore.json`, keduanya `"acc": true`, dan semua file di `media` ada di `origin/main`.
2. Push carousel pagi begitu lolos, jangan menunggu carousel sore selesai.
3. Bila belum lengkap, kerjakan lagi. Gambar yang gagal dibuat bukan alasan slot kosong: susun tanpa gambar.
4. Bila tetap tidak bisa, baris PERTAMA laporan harus berbunyi "ANTREAN KOSONG: <brand> <slot>, sebab: ...".

1. Tulis spesifikasi JSON, susun gambar: `python3 scripts/brand_poster.py spec.json brand-feed/<brand>/media/<tgl>-<pagi|sore>-1.jpg`
2. Lihat gambarnya. Teks tidak boleh menutup wajah atau objek utama.
3. Tulis `brand-feed/<brand>/queue/<tgl>-<pagi|sore>.json`: `publish_after` (11:00 atau 18:00 +07:00), `media` (1 gambar, atau 2-10 untuk carousel), `caption`, `acc`, `topik`.
   `"acc": true` hanya setelah diperiksa. Tanpa itu tidak tayang.
4. Hasil dan link pindah ke `posted/`. Cek topik di situ supaya tidak mengulang.

Tahan satu konten: ubah `acc` jadi `false`. Hentikan semua: nonaktifkan workflow "brand feed autopost" di tab Actions.

## Rotasi tema (wajib, 9 Des 2026)
Sebelum memilih topik, jalankan:
`python scripts/tema.py 3dpotret <YYYY-MM-DD>`
`python scripts/tema.py markbro <YYYY-MM-DD>`
Pakai tema sesuai slot sebagai sudut cerita, dan tulis tema di awal `topik`, misalnya `tema 5 dilema: ...`. Aturan isi, cek fakta, dan ACC tetap berlaku. Konten yang sudah di antrean tidak perlu diubah.

## Storytelling (wajib, 23 Des 2026)
Chondik minta strategi konten diubah ke storytelling. Naskah reel dan carousel 3DPotret serta MARKBro mengikuti
`docs/STORYTELLING.md` (5 ketukan: adegan di frame 0 atau slide 1, taruhan, titik balik, perubahan, pelajaran +
ajakan kirim ke orang tertentu), bagian brand masing-masing. Aturan isi, gaya visual, skor hook, dan ACC di bawah tetap berlaku.

## Gaya visual 3DPotret (13 Des 2026, permintaan Chondik: PERTAHANKAN gaya lama)
Gaya krem + foto realistis (8-13 Des) DIHENTIKAN. Acuan: postingan lama @3dpotret ("6 Bulan Pertama, Cukup ASI?").
- `scripts/brand_poster.py` untuk brand 3dpotret sudah menggambar gaya ini; jangan diganti: latar krem #F7EEE9, logo di tengah atas, judul di tengah dalam balon (bubble), footer 4 kontak (YouTube "cetakan kaki bayi murah", IG 3dpotret, 3dpotret.com, WA 0812-5292-5961).
- Judul 2-3 baris pendek (maks ±16 huruf per baris): baris biasa = awan pink muda teks marun; awalan `*` = pil pink tua teks putih (baris kunci); awalan `~` = pil putih huruf miring (penutup, mis. "Ini Jawabannya!"). Huruf: DM Serif Display.
- FORMAT TETAP (disetujui Chondik 13 Des): slide 1 = logo, judul balon 2 baris, karakter 3D utuh dan besar, footer. Slide isi = judul balon + balon poin. Semua konten 3DPotret memakai format ini.
- Nuansa 3D harus terasa di tiap slide: karakter 3D, hiasan 3D (hati, daun, benda kecil yang sesuai topik seperti kaus kaki atau bingkai) di gambar, dan balon teks timbul. Slide bergambar: judul maksimal 2 baris (skrip menolak lebih).
- Semua tempat teks (balon judul, balon poin, bulatan ikon) digambar TIMBUL 3D: bayangan jatuh lembut, sisi bawah lebih gelap, kilau di atas. Ini permintaan Chondik (13 Des); jangan dibuat datar.
- Poin tampil sebagai balon ungu muda, maksimal 4 poin bila judul 3 baris.
- Gambar: karakter animasi 3D bergaya film keluarga (bentuk membulat, mata besar hangat, pipi merona), karakter orisinal, orang Indonesia, dengan hiasan hati dan daun pink 3D. Bukan foto realistis. Jangan meniru karakter film yang sudah ada.
  Pola prompt: "Stylized 3D animated family-film character illustration, original characters, soft rounded shapes, big warm expressive eyes, rosy cheeks, gentle studio lighting. Subject: [...]. A few soft puffy 3D pink hearts and pink leaf shapes around them. Background: plain flat warm cream exactly #F7EEE9, seamless, no gradient. Composition: characters centered in the lower half, fading softly into the cream at the bottom; keep the top 50% and the bottom 7% as clean empty cream space. Absolutely NO text, NO letters, NO logos, NO watermark."
  Dengan gambar: skrip otomatis mengecilkan dan menaruh karakter UTUH di bawah judul (kepala tidak boleh terpotong atau tertutup balon). Jangan pakai poin di slide bergambar. Saat memeriksa hasil, pastikan kepala dan rambut karakter terlihat penuh.
- Logo: `brand-feed/3dpotret/aset/logo.png` (file asli, latar transparan) dipakai bila ada. Selama belum ada, dipakai `logo-sementara.png` (potongan dari tangkapan layar, kurang tajam).
- Hasil replika tetap wajib foto asli (folder `3dpotret/asli/`), tidak digambar AI.

## Strategi 3DPotret (13 Des 2026, dari audit 30 reels @3dpotret)
Temuan: konten produk dan orang asli 3-5x median views. Ucapan hari besar dan tips parenting umum paling bawah.
0. STORYTELLING (wajib, 23 Des 2026): carousel dan reels 3DPotret ditulis sebagai cerita 5 ketukan dari `docs/STORYTELLING.md` bagian "3DPotret": slide 1 / frame 0 = adegan tokoh + momen konkret, lalu taruhan, titik balik, perubahan, dan penutup pelajaran + "Kirim ke ibu baru yang kamu sayang". Tokoh rekaan = ilustrasi, bukan pelanggan.
1. Tiap hari minimal 1 dari 2 slot adalah konten PRODUK: apa yang dibuat, untuk siapa (ibu hamil, kado lahiran), cara pesan, home service Surabaya dan Malang. Slot lain boleh cerita/renungan sesuai rotasi tema. Awali `topik` dengan `produk:` atau `cerita:` sebelum tulisan tema.
2. Slot produk berbentuk carousel 3-5 slide: slide 1 hook, slide tengah isi, slide akhir satu ajakan (simpan, kirim ke teman, atau chat WA di bio).
3. WAJIB skor hook: tulis 3 pilihan ke file, jalankan `python3 scripts/ig_hookscore.py hooks.txt` (penilai dari skill markbro-instagram), pakai yang tertinggi. Syarat tayang: skor minimal 60 dan tanpa "dealbreaker"; kalau belum, tulis ulang. Catat skor di `topik` (mis. `hook 87`). Berlaku untuk slot produk dan cerita.
3b. Hook = judul slide 1 dan kalimat pertama caption. Maksimal 12 kata, langsung isi, tanpa sapaan, ada hal konkret. Tulis 3 pilihan dari bentuk berbeda, pakai yang paling konkret: larangan ("Jangan ..."), pertanyaan yang benar-benar sering ditanyakan, "tidak perlu ...", daftar bernomor, pembalik anggapan.
4. Jangan membuat ucapan hari besar untuk feed.
5. Foto asli: kalau ada file di `brand-feed/3dpotret/asli/`, pakai untuk slot produk (lihat README di folder itu). Kalau kosong, slot produk disusun tanpa gambar replika. Jangan menggambar replika dengan AI.
6. Jangan mengarang angka (umur bayi, lama proses, harga, lama pengiriman). Fakta produk yang belum tertulis di README ini tidak boleh ditebak.
7. Jangan mengulang sudut yang sudah ada di posted/ ("kado lahiran selain baju", "nanti saja", "memandangi tangannya").
Rincian audit: dokumen Project Markbro.com `claude/riset-ig/audit-markbro-3dpotret-2026-12.md`.

## Aturan isi
- 3DPotret: replika TANGAN dan KAKI bayi/anak, bukan wajah. Jangan pernah menyebut bahan cetaknya. Foto AI hanya untuk suasana; hasil replika wajib foto asli. Jangan mengarang testimoni, harga, atau promo. Layanan HANYA Surabaya dan Malang (Chondik, 29 Des 2026): sebut dua kota ini di tiap caption dan jangan menawarkan ke luar kota atau menyebut kit DIY.
- MARKBro: untuk pemilik dan tim marketing "Rumah Sakit dan Klinik". Jangan menyebut klien, harga, atau angka tanpa sumber. Tanpa janji hasil.
- Caption: kalimat pembuka yang dekat dengan pembaca, isi singkat yang berguna, satu ajakan (utamakan ajakan kirim ke orang tertentu), maksimal 5 tagar. Jangan mengulang caption lama.
- IG MARKBro (@hai.markbro) tertaut ke Halaman FB "Markbro" (101048364924499), bukan ke Halaman hai.markbro; diatur di IG_PAGE pada scripts/brand_feed.py (30 Des 2026). Pengaman username tetap berlaku: IG dilewati bila yang tertaut bukan hai.markbro. Jangan ubah pengaman ini.

## Reels 3DPotret: edukasi anak (Chondik, 2 Jan 2027)
Mulai naskah reels BARU berikutnya (folder `3dpotret/reels/<NN>-<slug>/`), temanya edukasi anak untuk orang tua: tumbuh kembang, stimulasi dan bermain sesuai umur, tidur, makan, emosi anak, dan momen kecil yang cepat berlalu. Naskah yang sudah ada tidak diubah. Carousel tetap mengikuti "Strategi 3DPotret" di atas.
- Satu reel = satu hal yang bisa langsung dicoba di rumah, dibuka dengan adegan konkret, bukan definisi.
- Fakta wajib dari IDAI, Kemenkes, WHO, UNICEF, atau CDC. Tulis tautannya di CATATAN.md dan nama sumber di caption. Ragu = jangan dipakai.
- Tanpa diagnosis, obat, dosis, atau menakut-nakuti. Bila membahas tanda bahaya, arahkan ke dokter anak.
- Penutup lembut boleh menyambung ke kenangan tangan dan kaki kecilnya, tanpa harga. Aturan fakta produk tetap berlaku (hanya Surabaya dan Malang, bukan wajah, bahan rahasia).
