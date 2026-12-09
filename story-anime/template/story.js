// "Siap Untuk yang Tepat" v2: clearer story. Timeline on the bar grid (96 BPM, 4/4, bar = 2.5 s)
export const BPM = 96, BEAT = 60 / BPM, BAR = BEAT * 4;
export const bar = n => n * BAR;
export const DUR = 97.0;
export const q12 = t => Math.floor(t * 12 + 1e-6) / 12;
export const q8 = t => Math.floor(t * 8 + 1e-6) / 8;

export const SHOTS = [
  [0, bar(2), 'intro'],
  [bar(2), bar(4), 'clock'],
  [bar(4), bar(6), 'office'],
  [bar(6), bar(8), 'invite'],
  [bar(8), bar(10), 'momcall'],
  [bar(10), bar(12), 'rideRain'],
  [bar(12), bar(14), 'emails'],
  [bar(14), bar(16), 'shopWindow'],
  [bar(16), bar(18), 'taxi'],
  [bar(18), bar(20), 'bridge'],
  [bar(20), bar(23), 'split'],
  [bar(23), bar(26), 'sunset'],
  [bar(26), bar(27) + BEAT * 2, 'call'],
  [bar(27) + BEAT * 2, bar(29), 'impact'],
  [bar(29), bar(31), 'later'],
  [bar(31), bar(33), 'phones'],
  [bar(33), bar(36), 'cafe'],
  [bar(36), DUR, 'endcard'],
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
export const S0 = name => SHOTS.find(s => s[2] === name)[0];

export const T = {
  phoneBuzz: S0('momcall') + .9, flip: S0('momcall') + 2.2,
  silence: S0('sunset') - BEAT, ring: S0('call') + .2,
  hit: S0('impact'), notify: [S0('phones') + 1.4, S0('phones') + 2.4], title: S0('endcard') + .4,
  cardN: [S0('momcall'), S0('momcall') + 4.8], cardR: [S0('rideRain') + .05, S0('rideRain') + 4.98],
};

// on-screen lines: N = Nadia, R = Raka, P = phone voice, C = narrator / caption card
export const LINES = [
  {"t": 0.5, "who": "V", "text": "Dua orang. Dua alasan untuk menunda menikah.", "d": 3.512},
  {"t": 5.3, "who": "V", "text": "Ini Nadia. Jam sebelas malam, dia masih di kantor.", "d": 4.212},
  {"t": 9.71, "who": "N", "text": "Lembur lagi.", "d": 1.001},
  {"t": 10.91, "who": "V", "text": "Kariernya naik terus. Hidupnya, cuma kantor dan rumah.", "d": 4.263},
  {"t": 15.37, "who": "V", "text": "Di mejanya, ada undangan dari Dinda, adik sepupunya.", "d": 4.016},
  {"t": 19.6, "who": "V", "text": "Ibunya menelepon. Pertanyaannya selalu sama.", "d": 3.319},
  {"t": 23.0, "who": "N", "text": "Nanti aja, Ibu.", "d": 1.994},
  {"t": 25.71, "who": "V", "text": "Lalu ada Raka. Kurir paruh waktu.", "d": 2.771},
  {"t": 30.3, "who": "V", "text": "Sudah puluhan lamaran kerja dia kirim. Semuanya ditolak.", "d": 4.106},
  {"t": 35.1, "who": "V", "text": "Dia ingin menikah, tapi merasa belum pantas.", "d": 3.201},
  {"t": 38.5, "who": "R", "text": "Kapan aku bisa melamar?", "d": 1.574},
  {"t": 40.2, "who": "V", "text": "Nadia bertanya: sibuk itu alasan, atau pelarian?", "d": 4.064},
  {"t": 45.4, "who": "V", "text": "Raka pun bertanya. Harus mapan dulu, atau siap dulu?", "d": 4.324},
  {"t": 50.53, "who": "V", "text": "Malam itu, mereka membuka halaman yang sama.", "d": 3.042},
  {"t": 54.4, "who": "V", "text": "Siap, bukan berarti sempurna.", "d": 2.361},
  {"t": 57.9, "who": "V", "text": "Besoknya, Nadia pulang tepat waktu. Untuk pertama kalinya.", "d": 4.638},
  {"t": 62.74, "who": "V", "text": "Dia mulai memberi ruang untuk hidupnya.", "d": 2.334},
  {"t": 65.27, "who": "P", "text": "Mas Raka? Selamat, Anda kami terima.", "d": 3.121},
  {"t": 69.2, "who": "V", "text": "Dan Raka, akhirnya diterima kerja.", "d": 2.624},
  {"t": 72.7, "who": "V", "text": "Tiga minggu kemudian, keduanya mengisi CV taaruf.", "d": 3.7},
  {"t": 77.7, "who": "V", "text": "Lalu, notifikasi itu datang.", "d": 2.506},
  {"t": 80.41, "who": "V", "text": "Mereka saling tertarik.", "d": 1.292},
  {"t": 82.7, "who": "V", "text": "Pertemuan pertama, ditemani ibu Nadia.", "d": 2.995},
  {"t": 85.9, "who": "N", "text": "Assalamualaikum.", "d": 1.238},
  {"t": 87.34, "who": "R", "text": "Waalaikumsalam.", "d": 0.817},
  {"t": 90.2, "who": "V", "text": "siapnikah.id. Bukan cari jodoh. Tapi siap untuk yang tepat.", "d": 5.821, "nosub": true}
];
