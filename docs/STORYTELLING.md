# Panduan storytelling konten medsos (semua brand)

Ditetapkan Chondik 23 Des 2026: "ubah strategi pembuatan kontennya, mungkin ke storytelling lebih bagus."
Dasar: audit views publik 23 Des (12 reel terakhir per akun). Reel yang naik membuka dengan adegan atau gejala
yang langsung dikenali; yang jatuh membuka dengan definisi, nasihat umum, atau nostalgia. Ringkasan dan angka:
Claude Doc "Strategi naikin views dan share semua akun IG".

WAJIB dibaca setiap run yang menulis naskah reel atau carousel untuk siapnikah, SunnahFit, MARKBro, 3DPotret.
Infodokter dan Optimis punya salinan bagian mereka di repo masing-masing.
Panduan ini mengatur CARA BERCERITA. Aturan cek fakta, dalil, etika medis, VO, gaya visual, ACC, dan jadwal
di dokumen brand masing-masing tetap berlaku dan menang kalau bertentangan.

## Struktur cerita 5 ketukan (reel 25-45 detik, film cerita boleh lebih panjang)

| Ketukan | Detik | Isi | Contoh |
|---|---|---|---|
| 1. Adegan | 0-3 | Satu tokoh, satu momen konkret, satu masalah. Teks besar sudah tampil di frame 0. | "Tiga hari sebelum lamaran, Dimas baru tahu soal utang Salsa." |
| 2. Taruhan | 3-10 | Kenapa ini penting buat tokoh. Rasa, bukan data. | "Dimas diam semalaman. Bukan karena jumlahnya, tapi karena disembunyikan." |
| 3. Titik balik | 10-25 | Ilmu masuk sebagai jawaban di dalam cerita: dalil, fakta kesehatan bersumber, kabar baik, fitur produk yang benar. | "Besoknya Salsa cerita semua, ditemani kakaknya." |
| 4. Perubahan | 25-35 | Tokoh mencoba. Hasil kecil yang jujur, tanpa janji. | "Mereka menyusun rencana bayar berdua." |
| 5. Pelajaran + kirim | 35-45 | Satu kalimat pelajaran, lalu ajakan KIRIM ke orang tertentu. | "Kirim ke calon pasanganmu. Sudah pernah ngobrol soal utang?" |

## Aturan hook (ketukan 1)
- Maksimal 10-12 kata, tanpa sapaan, tanpa "Tahukah kamu", tanpa definisi ("X merupakan...").
- Ada nama atau peran tokoh ("Rudi", "ibu baru", "admin klinik") + waktu/tempat + masalah.
- Teks hook sudah terbaca di frame 0, sebelum animasi.
- Tulis 3 pilihan, saring dengan `python3 scripts/ig_hookscore.py hooks.txt`, pakai skor tertinggi (min 60, tanpa dealbreaker).
  Skor hanya menyaring hook buruk; pilih yang paling konkret.

## Aturan CTA (ketukan 5 dan kalimat terakhir caption)
- CTA utama = kirim ke satu orang tertentu: "Kirim ke calon pasanganmu", "Kirim ke teman olahragamu",
  "Kirim ke orang rumah yang sering begini", "Kirim ke ibu baru yang kamu sayang", "Kirim ke tim marketing RS-mu".
- "Tulis di komentar" bukan lagi CTA utama (hasilnya 0 komentar di Des). Boleh sebagai pertanyaan pendek sesudahnya.
- CTA jualan (link, tes, chat WA) sekitar 1 dari 5 konten.

## Kejujuran cerita (wajib)
- Tokoh rekaan = ilustrasi. Jangan dikemas sebagai kisah nyata, klien nyata, atau testimoni.
  Pakai nama umum dan, bila perlu, tulis "ilustrasi" di caption. Kisah nyata hanya dari sumber terbit atau izin tertulis, nama disamarkan.
- Jangan mengarang angka, hasil, dalil, atau fakta produk. Fakta di titik balik wajib punya sumber seperti aturan brand.
- Kesehatan: tanpa janji sembuh, tanpa menakut-nakuti, tutup dengan ajakan periksa bila ada gejala.

## Volume dan variasi
- Utamakan 1 cerita kuat per slot daripada banyak konten seragam. Jangan menayangkan topik atau video yang sama dua kali.
- Selingi bentuk cerita: adegan sehari-hari, kisah sirah/sejarah bersumber, "dulu vs sekarang", dialog dua tokoh.
- Target jumlah posting per hari tidak diubah oleh panduan ini (diatur di rapor dan jadwal masing-masing).

## Pelajaran dari referensi viral (23 Des 2026)
Dibaca dari 10 akun pembanding, sekitar 120 reel (detail dan angka: Claude Doc "Strategi naikin views dan share semua akun IG", bagian Referensi viral).
- Reel yang meledak hampir selalu memperlihatkan orang atau momen NYATA. Suara brand + animasi paling sepi (Halodoc 1 jt followers, median 3,6 rb views).
  Jadi: bila ada wajah/suara/footage nyata yang berizin (VO suara Chondik lewat Applio, klip dokter member, foto/video asli 3DPotret, footage berlisensi), utamakan itu. Kartun 3D jadi selingan, bukan satu-satunya bentuk.
- Selain adegan tokoh, frame 0 boleh berupa satu KALIMAT KEBENARAN yang tegas dan bikin penonton merasa tersindir halus
  (contoh pola: "lebih baik terbuka dan akui kesalahan, karena pasanganmu pasti tau" 3,8x median; "Kaya itu bukan soal seberapa keras kamu kerja..." 280x).
- Momen dulu, pelajaran belakangan: tampilkan momen 3-10 detik, baru kata "pelajarannya..." (pola theAsianparent 67-96x median).
- Balik makna momen sehari-hari jadi hikmah yang menenangkan (pola "Jangan hanya melihat hujan dari apa yang membuat kita tidak nyaman", 16x median).
- Teks layar dan caption masing-masing membawa satu hal yang bisa dinikmati (lelucon, haru), supaya orang punya alasan mengirim.
- Klip orang lain hanya dengan izin dan kredit. Anak-anak hanya dengan izin orang tua. Jangan repost.

## Format "Intro + Klip" (Chondik, 24 Des 2026)
Chondik: "kamu sisipkan video di dalamnya... potongan reels atau clipper itu juga bagus. Tapi biar tidak benar-benar
seperti clipper, di depannya kita kasih pengenalan dari kita." Dipakai berselang-seling dengan format cerita 5 ketukan.

| Bagian | Detik | Isi |
|---|---|---|
| 1. Intro dari kita | 0-4 | Teks besar di frame 0 + VO narator brand: satu kalimat kebenaran atau adegan yang membingkai klip ("Ini alasan kenapa jujur soal utang harus sebelum akad."). Logo/nama brand kecil. |
| 2. Transisi masuk | 4-5 | Whoosh + zoom/blur, kartu kecil "Simak: [nama pembicara/sumber]". |
| 3. Potongan klip | 5-35 | Satu momen terkuat, maks 30 detik. Kredit "Sumber: @akun / nama kanal" tampil sepanjang klip. Subtitle per frasa dengan gaya brand. Tanpa watermark platform lain. |
| 4. Transisi keluar | 35-36 | Transisi yang sama, kembali ke grafis brand. |
| 5. Pelajaran dari kita | 36-50 | VO + teks: 1-2 kalimat pelajaran ORISINAL (bukan mengulang klip), lalu ajakan kirim ke orang tertentu. |

Aturan wajib:
- Bagian dari kita (intro + pelajaran) minimal 40% durasi, supaya konten tetap orisinal dan bukan sekadar repost.
- Klip HANYA dari: (a) milik sendiri (tim, dokter member, Chondik); (b) footage berlisensi bebas (Pexels, Pixabay) sesuai lisensinya;
  (c) kreator atau kanal yang sudah memberi izin tertulis; (d) kanal yang menulis jelas di situs atau deskripsinya bahwa kontennya boleh disebarkan ulang dengan kredit.
  Catat setiap izin (sumber, tautan bukti izin, tanggal) di `docs/izin-klip.md`. Tidak ada izin = jangan pakai.
- Jangan memotong kalimat pembicara sampai maknanya berubah. Dalil dan klaim kesehatan di klip tetap dicek seperti aturan brand.
- Anak-anak di klip hanya dengan izin orang tua. Pasien tidak pernah tampil.

Sumber klip per brand:
- siapnikah: potongan kajian atau podcast pernikahan dari kanal yang mengizinkan, footage pasangan/pernikahan berlisensi.
- SunnahFit: potongan kajian dari kanal yang mengizinkan, footage alam dan aktivitas berlisensi.
- Infodokter: klip dokter member (dengan persetujuan dokter), potongan webinar/seminar yang izinnya ada.
- Optimis: video resmi dari sumber berita yang mengizinkan, footage tempat berlisensi.
- 3DPotret: video tim atau pelanggan saat membuka cetakan (dengan izin tertulis).
- MARKBro: klip webinar/podcast MARKBro sendiri, klip seminar klien yang izinnya ada.

## Per brand

### siapnikah
- Tokoh: pasangan atau calon pasangan, keluarga, teman. Konflik nyata sebelum/awal menikah: uang, keluarga besar, ego, komunikasi, kesiapan.
- Ending Islami: taaruf ditemani keluarga, tanpa pacaran atau sentuhan. Fitur siapnikah.id hanya bila benar ada di situs.
- Hook contoh: "Tiga hari sebelum lamaran, Dimas baru tahu soal utang Salsa." / "Ibunya minta tinggal serumah setelah menikah. Nadia belum siap."
- Naskah contoh (ilustrasi, ±35 dtk):
  1. Tiga hari sebelum lamaran, Dimas baru tahu soal utang Salsa.
  2. Bukan dari Salsa. Dari notifikasi tagihan di ponselnya.
  3. Dimas diam semalaman. Bukan karena jumlahnya, tapi karena disembunyikan.
  4. Besoknya Salsa cerita semua, ditemani kakaknya: utang biaya kuliah adiknya.
  5. Mereka menyusun rencana bayar, dan sepakat tidak ada lagi yang ditutupi.
  6. Masalahnya bukan utang. Masalahnya kalau baru ketahuan setelah akad.
  7. Kirim ke calon pasanganmu. Sudah pernah ngobrol soal utang?
- Referensi: satu kalimat kebenaran soal pasangan di atas footage pasangan sinematik atau siluet (bukan kartun) paling sering di atas median di akun pranikah besar. Momen doa atau haru suami istri bisa meledak.
- Tinggal: kalimat motivasi umum ("Sudahkah kamu berterima kasih hari ini?"), pertanyaan retoris tanpa konflik.

### SunnahFit
- Tokoh: orang biasa dengan kebiasaan makan, tidur, gerak, ibadah. Titik balik = sunnah dengan dalil sahih/hasan bernomor (cek sunnah.com).
- Boleh juga kisah sirah yang mengejutkan dan bersumber (contoh yang naik: Rasulullah ﷺ kalah lomba lari dari istrinya, 73 views).
- Nada: senyum kecil atau tersindir halus, bukan menegur. Hindari pembuka nostalgia ("Masih ingat suara ibu dulu?", 0 views).
- Hook contoh: "Perut sudah bilang cukup, tapi tangan Rudi masih ambil lauk lagi." / "Alarm sahur bunyi. Fajar matikan, lalu tidur lagi."
- Naskah contoh (ilustrasi, ±35 dtk):
  1. Perut sudah bilang cukup, tapi tangan Rudi masih ambil lauk lagi.
  2. Habis makan siang, ngantuk berat. Kerjaan sore berantakan.
  3. Suatu hari ia membaca sabda Nabi ﷺ: sepertiga perut untuk makanan, sepertiga minuman, sepertiga udara.
  4. (Sumber di caption: HR. Tirmidzi, cek nomor dan derajat di sunnah.com sebelum dipakai.)
  5. Besoknya ia berhenti di suapan yang terasa pas, bukan sampai sesak.
  6. Siangnya terasa lebih ringan. Ternyata cukup itu nikmat.
  7. Kirim ke teman makan siangmu, biar sama-sama ingat.
- Referensi: balik makna momen sehari-hari (hujan, lelah, macet, susah tidur) jadi hikmah menenangkan dengan footage alam, lalu satu amalan sunnah.
- Tanpa menyebut atau mempromosikan aplikasi SunnahFit sampai rilis.

### MARKBro
- Tokoh: admin, tim marketing, direktur, atau dokter pemilik klinik. Masalah sehari-hari pemasaran RS/klinik.
- Jangan menyebut klien, angka, atau hasil tanpa sumber. Tanpa janji hasil.
- Hook contoh: "Jam 9 pagi, chat WA klinik sudah menumpuk dan belum ada yang membalas." / "Postingan klinik tiap hari, tapi pasien baru tetap sepi."
- Referensi (sampel non-RS, keyakinan rendah): satu kalimat kontrarian tegas di detik pertama dibawakan orang nyata, plus ajakan "tag ke orang yang...".
- Naskah contoh (ilustrasi): adegan admin kewalahan -> calon pasien pindah ke klinik lain -> tim membuat balasan cepat untuk 5 pertanyaan paling sering -> chat terjawab lebih cepat -> "Kirim ke tim marketing RS-mu."

### 3DPotret
- Tokoh: ibu/ayah baru, nenek, keluarga. Momen emosional: begadang, bayi cepat besar, kenangan yang hilang.
- Format reels cerita (tanggal ganjil) mengikuti 5 ketukan; carousel (tanggal genap) memakai ketukan yang sama: slide 1 adegan, slide tengah taruhan dan titik balik, slide akhir pelajaran + kirim.
- Fakta produk hanya yang tertulis di brand-feed/README.md. Hasil replika wajib foto asli.
- Hook contoh: "Kamu bukan ibu yang gagal. Kamu ibu yang kurang tidur." / "Malam itu Rani menemukan kaus kaki bayi yang dulu muat di telapak tangannya."
- CTA: "Kirim ke ibu baru yang kamu sayang." Soft-sell di akhir, tanpa harga atau promo.
- Referensi: momen nyata keluarga + "pelajaran" paling kuat di niche parenting; untuk cetak tangan, momen MEMBUKA cetakan dan reaksi orang tua (video asli dari tim/pelanggan dengan izin) adalah bahan terbaik. Minta tim merekam proses buka cetakan.

### Infodokter
- Lihat `PANDUAN-NASKAH.md` bagian "Storytelling" di repo infodokter-konten.

### Optimis
- Lihat `README.md` bagian "Storytelling" di repo optimis-konten.
