// "Bukan Sempurna, Tapi Mau Belajar": Hanif (barista, shy about only now learning his deen) & Zahra (designer with a 20-item list for a husband). Shots fitted to the voice; score at 96 BPM.
export const BPM = 96, BEAT = 60 / BPM, BAR = BEAT * 4;
export const bar = n => n * BAR;
export const DUR = 95.9;
export const q12 = t => Math.floor(t * 12 + 1e-6) / 12;
export const q8 = t => Math.floor(t * 8 + 1e-6) / 8;

export const SHOTS = [
  [0, 5.8, 'intro'],
  [5.8, 10.3, 'cafe'],
  [10.3, 15.2, 'masjid'],
  [15.2, 19.4, 'bench'],
  [19.4, 27.9, 'list'],
  [27.9, 33.9, 'zahra'],
  [33.9, 42.4, 'kelas'],
  [42.4, 48.2, 'cermin'],
  [48.2, 55.7, 'coret'],
  [55.7, 60.2, 'total'],
  [60.2, 66.1, 'subuh'],
  [66.1, 73.2, 'ibu'],
  [73.2, 78.1, 'cv'],
  [78.1, 82.5, 'notify'],
  [82.5, 89.1, 'taaruf'],
  [89.1, 95.9, 'endcard'],
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
export const S0 = name => SHOTS.find(s => s[2] === name)[0];

export const T = {
  silence: S0('total') - .42, hit: S0('total'),
  notify: [S0('notify') + .6, S0('notify') + 1.4], title: S0('endcard') + .4,
  cardF: [0.15, S0('cafe') - .1], cardS: [0.4, S0('cafe') - .1],
};

// R = Hanif (man), N = Zahra (woman), I = Zahra's mother, V = narrator
export const LINES = [
 {
  "t": 0.3,
  "who": "V",
  "text": "Hanif dan Zahra. Satu merasa belum pantas, satu mencari yang sempurna.",
  "d": 5.201
 },
 {
  "t": 6.1,
  "who": "V",
  "text": "Hanif, barista. Baru mulai belajar agama.",
  "d": 3.723
 },
 {
  "t": 10.6,
  "who": "V",
  "text": "Di masjid, ia malu. Bacaannya masih terbata-bata.",
  "d": 4.28
 },
 {
  "t": 15.5,
  "who": "R",
  "text": "Siapa yang mau dengan lelaki sepertiku?",
  "d": 2.587
 },
 {
  "t": 19.7,
  "who": "V",
  "text": "Zahra punya daftar. Dua puluh syarat calon suami.",
  "d": 3.706
 },
 {
  "t": 23.81,
  "who": "V",
  "text": "Hafal Quran, tinggi, mapan, punya rumah.",
  "d": 3.752
 },
 {
  "t": 28.2,
  "who": "V",
  "text": "Tiga tahun berlalu. Tak satu pun lolos.",
  "d": 3.129
 },
 {
  "t": 31.73,
  "who": "N",
  "text": "Aku cuma mau yang terbaik.",
  "d": 1.852
 },
 {
  "t": 34.2,
  "who": "V",
  "text": "Malam itu, Hanif ikut Kelas Pranikah di siapnikah.id.",
  "d": 4.522
 },
 {
  "t": 39.12,
  "who": "V",
  "text": "Pesannya: tak perlu sempurna untuk mulai.",
  "d": 2.976
 },
 {
  "t": 42.7,
  "who": "V",
  "text": "Zahra mengisi Cermin Diri Pranikah. Kali ini, tentang dirinya sendiri.",
  "d": 5.245
 },
 {
  "t": 48.5,
  "who": "V",
  "text": "Ia sadar, daftarnya hanya menilai orang lain.",
  "d": 3.192
 },
 {
  "t": 52.09,
  "who": "V",
  "text": "Dua puluh syarat, ia sederhanakan jadi tiga.",
  "d": 3.276
 },
 {
  "t": 56.0,
  "who": "V",
  "text": "Bukan yang sempurna. Tapi yang mau belajar.",
  "d": 3.12
 },
 {
  "t": 60.5,
  "who": "V",
  "text": "Hanif mulai mengaji tiap Subuh.",
  "d": 1.9
 },
 {
  "t": 62.8,
  "who": "R",
  "text": "Pelan-pelan, yang penting istikamah.",
  "d": 3.02
 },
 {
  "t": 66.4,
  "who": "V",
  "text": "Zahra pun bercerita pada ibunya.",
  "d": 2.092
 },
 {
  "t": 68.89,
  "who": "I",
  "text": "Syarat yang bijak, Nak. Bukan yang mustahil.",
  "d": 3.994
 },
 {
  "t": 73.5,
  "who": "V",
  "text": "Di CV taaruf, Hanif jujur: ia baru belajar mengaji.",
  "d": 4.336
 },
 {
  "t": 78.4,
  "who": "V",
  "text": "Zahra membacanya. Lalu, saling tertarik.",
  "d": 3.575
 },
 {
  "t": 82.8,
  "who": "V",
  "text": "Taaruf pertama, ditemani ayah Zahra.",
  "d": 2.913
 },
 {
  "t": 86.11,
  "who": "R",
  "text": "Assalamualaikum.",
  "d": 0.977
 },
 {
  "t": 87.49,
  "who": "N",
  "text": "Waalaikumsalam.",
  "d": 1.292
 },
 {
  "t": 89.4,
  "who": "V",
  "text": "siapnikah.id. Bukan cari jodoh. Tapi siap untuk yang tepat.",
  "d": 5.821,
  "nosub": true
 }
];
