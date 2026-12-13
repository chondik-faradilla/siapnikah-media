# brand-feed: feed 3DPotret dan MARKBro, 2x sehari

Workflow `brand-feed.yml` jalan 11:23 dan 18:23 WIB. Satu item per brand per run.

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

## Gaya visual 3DPotret (13 Des 2026, permintaan Chondik)
Gaya krem + foto realistis (8-13 Des) DIHENTIKAN karena tidak sesuai brand. Kembali ke gaya 3DPotret lama:
- Warna pink sesuai web: latar pink pastel, judul marun, aksen pink tua. Sudah diatur di `scripts/brand_poster.py`; jangan diganti.
- Judul: baris biasa huruf tebal (Corben), baris kunci huruf sambung dengan awalan `~` (Pacifico). Satu baris `~` per poster sudah cukup.
- Gambar: karakter animasi 3D bergaya film keluarga (bentuk membulat, mata besar hangat), karakter orisinal, orang Indonesia, latar pink pastel polos (#FDE8EF) yang menyatu dengan poster. Bukan foto realistis. Jangan meniru karakter film yang sudah ada.
  Pola prompt: "Stylized 3D animated family-film character illustration, original characters, soft rounded shapes, big warm expressive eyes, gentle studio lighting. Subject: [...]. Background: plain soft pastel pink (#FDE8EF), seamless. Composition: characters in the lower 50%, keep the top 48% as clean empty plain pink space for text. Absolutely NO text, NO letters, NO logos, NO watermark."
- Tata letak mengikuti gaya Pinterest: lapang, satu pesan per slide, teks sedikit.
- Hasil replika tetap wajib foto asli (folder `3dpotret/asli/`), tidak digambar AI.

## Strategi 3DPotret (13 Des 2026, dari audit 30 reels @3dpotret)
Temuan: konten produk dan orang asli 3-5x median views. Ucapan hari besar dan tips parenting umum paling bawah.
1. Tiap hari minimal 1 dari 2 slot adalah konten PRODUK: apa yang dibuat, untuk siapa (ibu hamil, kado lahiran), cara pesan, home service Surabaya dan Malang, kit DIY. Slot lain boleh cerita/renungan sesuai rotasi tema. Awali `topik` dengan `produk:` atau `cerita:` sebelum tulisan tema.
2. Slot produk berbentuk carousel 3-5 slide: slide 1 hook, slide tengah isi, slide akhir satu ajakan (simpan, kirim ke teman, atau chat WA di bio).
3. Hook = judul slide 1 dan kalimat pertama caption. Maksimal 12 kata, langsung isi, tanpa sapaan, ada hal konkret. Tulis 3 pilihan dari bentuk berbeda, pakai yang paling konkret: larangan ("Jangan ..."), pertanyaan yang benar-benar sering ditanyakan, "tidak perlu ...", daftar bernomor, pembalik anggapan.
4. Jangan membuat ucapan hari besar untuk feed.
5. Foto asli: kalau ada file di `brand-feed/3dpotret/asli/`, pakai untuk slot produk (lihat README di folder itu). Kalau kosong, slot produk disusun tanpa gambar replika. Jangan menggambar replika dengan AI.
6. Jangan mengarang angka (umur bayi, lama proses, harga, lama pengiriman). Fakta produk yang belum tertulis di README ini tidak boleh ditebak.
7. Jangan mengulang sudut yang sudah ada di posted/ ("kado lahiran selain baju", "nanti saja", "memandangi tangannya").
Rincian audit: dokumen Project Markbro.com `claude/riset-ig/audit-markbro-3dpotret-2026-12.md`.

## Aturan isi
- 3DPotret: replika TANGAN dan KAKI bayi/anak, bukan wajah. Jangan pernah menyebut bahan cetaknya. Foto AI hanya untuk suasana; hasil replika wajib foto asli. Jangan mengarang testimoni, harga, atau promo. Home service: Surabaya dan Malang. Di luar itu: kit DIY di Tokopedia "3dpotret".
- MARKBro: untuk pemilik dan tim marketing "Rumah Sakit dan Klinik". Jangan menyebut klien, harga, atau angka tanpa sumber. Tanpa janji hasil.
- Caption: kalimat pembuka yang dekat dengan pembaca, isi singkat yang berguna, satu ajakan, maksimal 5 tagar. Jangan mengulang caption lama.
- IG MARKBro otomatis dilewati selama Halaman FB hai.markbro masih tertaut ke @chondik. Jangan ubah pengaman ini.
