// "Belum Lunas, Belum Terlambat": Bayu (admin clerk in debt) & Rani (librarian, 35). Shots fitted to the voice; score at 96 BPM.
export const BPM = 96, BEAT = 60 / BPM, BAR = BEAT * 4;
export const bar = n => n * BAR;
export const DUR = 97.8;
export const q12 = t => Math.floor(t * 12 + 1e-6) / 12;
export const q8 = t => Math.floor(t * 8 + 1e-6) / 8;

export const SHOTS = [
  [0, 6.5, 'intro'],
  [6.5, 12.1, 'tagihan'],
  [12.1, 16.8, 'bayu'],
  [16.8, 21.4, 'perpus'],
  [21.4, 27.3, 'rani'],
  [27.3, 34.0, 'anggaran'],
  [34.0, 39.3, 'rencana'],
  [39.3, 46.0, 'cermin'],
  [46.0, 51.8, 'total'],
  [51.8, 60.3, 'cvjujur'],
  [60.3, 68.5, 'ibur'],
  [68.5, 72.5, 'notify'],
  [72.5, 77.5, 'taaruf'],
  [77.5, 85.6, 'dialog'],
  [85.6, 91.0, 'lunas'],
  [91.0, 97.8, 'endcard'],
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
export const S0 = name => SHOTS.find(s => s[2] === name)[0];

export const T = {
  silence: S0('total') - .42, hit: S0('total'),
  notify: [S0('notify') + .4, S0('notify') + 1.2], title: S0('endcard') + .4,
  cardF: [0.15, S0('tagihan') - .1], cardS: [0.4, S0('tagihan') - .1],
};

// R = Bayu (man), N = Rani (woman), I = Ibu Rani, V = narrator
export const LINES = [
 {
  "t": 0.3,
  "who": "V",
  "text": "Bayu malu karena utang. Rani merasa sudah terlambat.",
  "d": 3.766
 },
 {
  "t": 6.8,
  "who": "V",
  "text": "Bayu, staf admin ekspedisi. Gajinya habis untuk cicilan.",
  "d": 4.845
 },
 {
  "t": 12.4,
  "who": "R",
  "text": "Siapa yang mau menikah dengan orang yang masih berutang?",
  "d": 3.549
 },
 {
  "t": 17.1,
  "who": "V",
  "text": "Rani, pustakawan, tiga puluh lima tahun.",
  "d": 3.383
 },
 {
  "t": 21.7,
  "who": "N",
  "text": "Usiaku sudah tiga puluh lima. Apa aku sudah terlambat?",
  "d": 5.169
 },
 {
  "t": 27.6,
  "who": "V",
  "text": "Di siapnikah.id, Bayu menghitung anggarannya. Cicilannya hampir separuh gaji.",
  "d": 5.996
 },
 {
  "t": 34.3,
  "who": "V",
  "text": "Ia berhenti berutang, dan mulai melunasinya, bulan demi bulan.",
  "d": 4.501
 },
 {
  "t": 39.6,
  "who": "V",
  "text": "Rani mengisi Cermin Diri Pranikah. Yang ditanya bukan umurnya, tapi kesiapannya.",
  "d": 5.973
 },
 {
  "t": 46.3,
  "who": "V",
  "text": "Menikah bukan soal usia atau saldo. Tapi soal jujur, dan siap.",
  "d": 5.029
 },
 {
  "t": 52.1,
  "who": "V",
  "text": "Bayu menulis CV taaruf dengan jujur, termasuk cicilannya.",
  "d": 4.268
 },
 {
  "t": 56.77,
  "who": "V",
  "text": "Rani membacanya, dan justru merasa tenang.",
  "d": 3.047
 },
 {
  "t": 60.6,
  "who": "V",
  "text": "Rani bercerita pada ibunya.",
  "d": 1.846
 },
 {
  "t": 62.85,
  "who": "I",
  "text": "Lelaki yang jujur sejak awal, itu tanda ia bertanggung jawab, Nak.",
  "d": 5.158
 },
 {
  "t": 68.8,
  "who": "V",
  "text": "Lalu, saling tertarik.",
  "d": 1.783
 },
 {
  "t": 72.8,
  "who": "V",
  "text": "Taaruf pertama di rumah Rani, ditemani ayah dan ibunya.",
  "d": 3.882
 },
 {
  "t": 77.8,
  "who": "R",
  "text": "Saya belum kaya. Tapi saya tidak akan menyembunyikan apa pun.",
  "d": 4.456
 },
 {
  "t": 82.66,
  "who": "N",
  "text": "Kejujuran itu yang membuat saya yakin.",
  "d": 2.525
 },
 {
  "t": 85.9,
  "who": "V",
  "text": "Bulan demi bulan, cicilan Bayu lunas. Tak ada kata terlambat.",
  "d": 4.696
 },
 {
  "t": 91.3,
  "who": "V",
  "text": "siapnikah.id. Bukan cari jodoh. Tapi siap untuk yang tepat.",
  "d": 5.821,
  "nosub": true
 }
];
