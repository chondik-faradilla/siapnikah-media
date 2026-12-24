// "Satu Amanah": Yusuf (warung owner, widower with a 6-year-old) & Fitri (home baker, afraid she can't be a mother). Shots fitted to the voice; score at 96 BPM.
export const BPM = 96, BEAT = 60 / BPM, BAR = BEAT * 4;
export const bar = n => n * BAR;
export const DUR = 96.2;
export const q12 = t => Math.floor(t * 12 + 1e-6) / 12;
export const q8 = t => Math.floor(t * 8 + 1e-6) / 8;

export const SHOTS = [
  [0, 6.2, 'intro'],
  [6.2, 11.7, 'warung'],
  [11.7, 15.9, 'kamar'],
  [15.9, 19.4, 'bench'],
  [19.4, 27.7, 'dapur'],
  [27.7, 34.6, 'fitri'],
  [34.6, 41.5, 'gambar'],
  [41.5, 47.1, 'cvy'],
  [47.1, 54.9, 'kelas'],
  [54.9, 59.3, 'total'],
  [59.3, 66.7, 'ibu'],
  [66.7, 70.9, 'cv'],
  [70.9, 74.9, 'notify'],
  [74.9, 85.0, 'taaruf'],
  [85.0, 89.4, 'harapan'],
  [89.4, 96.2, 'endcard'],
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
export const S0 = name => SHOTS.find(s => s[2] === name)[0];

export const T = {
  silence: S0('total') - .42, hit: S0('total'),
  notify: [S0('notify') + .4, S0('notify') + 1.2], title: S0('endcard') + .4,
  cardF: [0.15, S0('warung') - .1], cardS: [0.4, S0('warung') - .1],
};

// R = Yusuf (man), N = Fitri (woman), A = Aira (child), I = Fitri's mother, V = narrator
export const LINES = [
 {
  "t": 0.3,
  "who": "V",
  "text": "Yusuf dan Fitri. Satu ayah yang sendirian, satu takut menjadi ibu.",
  "d": 5.469
 },
 {
  "t": 6.5,
  "who": "V",
  "text": "Yusuf, pemilik warung. Tiga tahun lalu, istrinya wafat.",
  "d": 4.843
 },
 {
  "t": 12.0,
  "who": "V",
  "text": "Sejak itu, ia membesarkan Aira seorang diri.",
  "d": 3.46
 },
 {
  "t": 16.2,
  "who": "R",
  "text": "Siapa yang mau menerima duda dengan anak?",
  "d": 2.775
 },
 {
  "t": 19.7,
  "who": "V",
  "text": "Fitri, pembuat kue. Pernah dikenalkan pada seorang duda.",
  "d": 4.538
 },
 {
  "t": 24.68,
  "who": "V",
  "text": "Ia menolak, bahkan sebelum bertemu.",
  "d": 2.637
 },
 {
  "t": 28.0,
  "who": "V",
  "text": "Bukan karena statusnya. Ia takut tak sanggup.",
  "d": 3.339
 },
 {
  "t": 31.74,
  "who": "N",
  "text": "Aku bahkan belum pernah jadi ibu.",
  "d": 2.455
 },
 {
  "t": 34.9,
  "who": "V",
  "text": "Suatu malam, Aira menunjukkan gambarnya.",
  "d": 3.079
 },
 {
  "t": 38.38,
  "who": "A",
  "text": "Ayah, Aira boleh punya Bunda?",
  "d": 2.412
 },
 {
  "t": 41.8,
  "who": "V",
  "text": "Yusuf mengisi CV taaruf di siapnikah.id. Jujur, apa adanya.",
  "d": 4.854
 },
 {
  "t": 47.4,
  "who": "V",
  "text": "Fitri ikut Kelas Pranikah. Ada materi parenting.",
  "d": 3.658
 },
 {
  "t": 51.46,
  "who": "V",
  "text": "Ia belajar: menjadi ibu bisa dipelajari.",
  "d": 3.056
 },
 {
  "t": 55.2,
  "who": "V",
  "text": "Anak itu bukan beban. Tapi amanah.",
  "d": 2.885
 },
 {
  "t": 59.6,
  "who": "V",
  "text": "Fitri bercerita pada ibunya.",
  "d": 1.857
 },
 {
  "t": 61.86,
  "who": "I",
  "text": "Ibu juga belajar jadi ibu, Nak. Setiap hari.",
  "d": 4.399
 },
 {
  "t": 67.0,
  "who": "V",
  "text": "Fitri membaca CV Yusuf, juga tentang Aira.",
  "d": 3.467
 },
 {
  "t": 71.2,
  "who": "V",
  "text": "Lalu, saling tertarik.",
  "d": 1.783
 },
 {
  "t": 75.2,
  "who": "V",
  "text": "Taaruf pertama, ditemani ayah Fitri.",
  "d": 2.895
 },
 {
  "t": 78.5,
  "who": "R",
  "text": "Saya datang bersama cerita tentang Aira.",
  "d": 3.215
 },
 {
  "t": 82.11,
  "who": "N",
  "text": "Saya ingin mengenal Aira juga.",
  "d": 2.44
 },
 {
  "t": 85.3,
  "who": "V",
  "text": "Kini, tempat kosong di gambar Aira berisi harapan.",
  "d": 3.654
 },
 {
  "t": 89.7,
  "who": "V",
  "text": "siapnikah.id. Bukan cari jodoh. Tapi siap untuk yang tepat.",
  "d": 5.821,
  "nosub": true
 }
];
