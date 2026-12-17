// "Luka Itu Bukan Takdirmu": Arya (child of divorce, afraid to repeat it) & Laras (always asked "kapan nikah?", refuses to rush). Shots fitted to the voice; score at 96 BPM.
export const BPM = 96, BEAT = 60 / BPM, BAR = BEAT * 4;
export const bar = n => n * BAR;
export const DUR = 100.8;
export const q12 = t => Math.floor(t * 12 + 1e-6) / 12;
export const q8 = t => Math.floor(t * 8 + 1e-6) / 8;

export const SHOTS = [
  [0, 5.4, 'intro'],
  [5.4, 10.1, 'memory'],
  [10.1, 15.8, 'garage'],
  [15.8, 20.2, 'bench'],
  [20.2, 27.5, 'family'],
  [27.5, 35.2, 'laras'],
  [35.2, 44.8, 'chat'],
  [44.8, 50.9, 'split'],
  [50.9, 59.9, 'result'],
  [59.9, 64.4, 'total'],
  [64.4, 71.2, 'ibu'],
  [71.2, 77.7, 'tante'],
  [77.7, 82.4, 'cv'],
  [82.4, 86.8, 'notify'],
  [86.8, 93.3, 'taaruf'],
  [93.3, 100.8, 'endcard'],
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
export const S0 = name => SHOTS.find(s => s[2] === name)[0];

export const T = {
  silence: S0('total') - .42, hit: S0('total'),
  notify: [S0('notify') + .6, S0('notify') + 1.4], title: S0('endcard') + .4,
  cardF: [0.15, S0('memory') - .1], cardS: [0.4, S0('memory') - .1],
};

// R = Arya (man), N = Laras (woman), I = Arya's mother, T = Laras's aunt, V = narrator
export const LINES = [
  {"t": 0.4, "who": "V", "text": "Arya dan Laras. Dua orang yang takut salah melangkah ke pernikahan.", "d": 4.575},
  {"t": 5.7, "who": "V", "text": "Arya berusia dua belas tahun, saat orang tuanya berpisah.", "d": 3.975},
  {"t": 10.4, "who": "V", "text": "Kini ia tiga puluh. Setiap ditanya soal menikah, ia mundur.", "d": 4.9},
  {"t": 16.1, "who": "R", "text": "Aku takut jadi seperti ayahku.", "d": 2.618},
  {"t": 20.5, "who": "V", "text": "Laras, di setiap acara keluarga, selalu ditanya hal yang sama.", "d": 4.645},
  {"t": 25.49, "who": "T", "text": "Laras, kapan menikah?", "d": 1.351},
  {"t": 27.8, "who": "V", "text": "Ia lelah. Tapi tak mau asal memilih.", "d": 2.813},
  {"t": 30.96, "who": "N", "text": "Aku mau menikah karena siap, bukan karena didesak.", "d": 3.799},
  {"t": 35.5, "who": "V", "text": "Malam itu, Arya membuka Ruang Bicara di siapnikah.id.", "d": 4.611},
  {"t": 40.46, "who": "V", "text": "Jawabannya sederhana: luka orang tuamu bukan takdirmu.", "d": 3.929},
  {"t": 45.1, "who": "V", "text": "Lalu Arya dan Laras mengisi Cermin Diri Pranikah. Delapan pilar kesiapan.", "d": 5.343},
  {"t": 51.2, "who": "V", "text": "Hasilnya jujur. Ada kekuatan, ada yang perlu dilatih.", "d": 4.04},
  {"t": 55.74, "who": "V", "text": "Arya belajar bicara saat marah, bukan diam lalu pergi.", "d": 3.693},
  {"t": 60.25, "who": "V", "text": "Luka lama bukan takdir. Kesiapan bisa dibangun.", "d": 3.715},
  {"t": 64.7, "who": "V", "text": "Untuk pertama kalinya, Arya bercerita pada ibunya.", "d": 3.51},
  {"t": 68.56, "who": "I", "text": "Kamu bukan ayahmu, Nak.", "d": 2.172},
  {"t": 71.5, "who": "V", "text": "Laras pun menjawab dengan tenang.", "d": 1.924},
  {"t": 73.77, "who": "N", "text": "Insyaallah, saat sudah siap, Tante.", "d": 3.449},
  {"t": 78.0, "who": "V", "text": "Di CV taaruf, Arya menulis jujur tentang keluarganya.", "d": 3.973},
  {"t": 82.7, "who": "V", "text": "Laras membacanya. Lalu, saling tertarik.", "d": 3.643},
  {"t": 87.1, "who": "V", "text": "Taaruf pertama, ditemani ayah Laras.", "d": 2.934},
  {"t": 90.33, "who": "R", "text": "Assalamualaikum.", "d": 0.977},
  {"t": 91.61, "who": "N", "text": "Waalaikumsalam.", "d": 1.292},
  {"t": 93.6, "who": "V", "text": "siapnikah.id. Bukan cari jodoh. Tapi siap untuk yang tepat.", "d": 5.821, "nosub": true}
];
