# Musik tetap film cerita siapnikah.id

- `music_tegang.mp3`: lagu tegang dari Chondik (177 detik). Dipakai untuk paruh masalah (awal sampai titik balik).
- `music_ceria.mp3`: lagu ceria original, disintesis dengan `make_ceria.py` (112 BPM, C mayor, 120 detik, tanpa sampel). Dipakai dari titik balik sampai akhir.

Cara pakai: salin kedua file ke `<folder film>/music/` (atau set `MUSIC_DIR` ke folder ini). `mix.py` otomatis memakai lagu tegang sampai akhir jeda hening satu ketukan (event `silence`), lalu menyambung ke lagu ceria dan fade out 3 detik di akhir. Musik turun ±10 dB di bawah suara saat ada narasi/dialog. Kalau ada `music/bg.wav`, file itu yang dipakai satu lagu penuh.
