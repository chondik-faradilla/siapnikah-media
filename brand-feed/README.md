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

## Aturan isi
- 3DPotret: replika TANGAN dan KAKI bayi/anak, bukan wajah. Jangan pernah menyebut bahan cetaknya. Foto AI hanya untuk suasana; hasil replika wajib foto asli. Jangan mengarang testimoni, harga, atau promo. Home service: Surabaya dan Malang. Di luar itu: kit DIY di Tokopedia "3dpotret".
- MARKBro: untuk pemilik dan tim marketing "Rumah Sakit dan Klinik". Jangan menyebut klien, harga, atau angka tanpa sumber. Tanpa janji hasil.
- Caption: kalimat pembuka yang dekat dengan pembaca, isi singkat yang berguna, satu ajakan, maksimal 5 tagar. Jangan mengulang caption lama.
- IG MARKBro otomatis dilewati selama Halaman FB hai.markbro masih tertaut ke @chondik. Jangan ubah pengaman ini.
