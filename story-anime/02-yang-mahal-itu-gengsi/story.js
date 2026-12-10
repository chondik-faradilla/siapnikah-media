// "Yang Mahal Itu Gengsi": Fajri & Salma, wedding-cost fear. Shots fitted to the voice (±5 s each); score at 96 BPM.
export const BPM = 96, BEAT = 60 / BPM, BAR = BEAT * 4;
export const bar = n => n * BAR;
export const DUR = 91.9;
export const q12 = t => Math.floor(t * 12 + 1e-6) / 12;
export const q8 = t => Math.floor(t * 8 + 1e-6) / 8;

export const SHOTS = [
  [0, 5.26, 'intro'],
  [5.26, 9.7, 'reception'],
  [9.7, 15.46, 'chat'],
  [15.46, 19.86, 'savings'],
  [19.86, 24.57, 'salmaHome'],
  [24.57, 30.77, 'bus'],
  [30.77, 36.67, 'rooftop'],
  [36.67, 42.27, 'split'],
  [42.27, 51.21, 'calc'],
  [51.21, 56.93, 'total'],
  [56.93, 62.14, 'jar'],
  [62.14, 68.19, 'family'],
  [68.19, 72.87, 'cv'],
  [72.87, 77.6, 'notify'],
  [77.6, 84.03, 'taaruf'],
  [84.03, 91.9, 'endcard'],
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
export const S0 = name => SHOTS.find(s => s[2] === name)[0];

export const T = {
  silence: S0('total') - .55, hit: S0('total'),
  notify: [S0('notify') + .6, S0('notify') + 1.4], title: S0('endcard') + .4,
  cardF: [0.25, S0('reception') - .1], cardS: [0.55, S0('reception') - .1],
};

// N = Salma (woman), R = Fajri (man), V = narrator
export const LINES = [
  {"t": 0.4, "who": "V", "text": "Fajri dan Salma. Ingin menikah, tapi takut biayanya.", "d": 4.414},
  {"t": 5.56, "who": "V", "text": "Fajri datang ke resepsi sepupunya. Megah sekali.", "d": 3.687},
  {"t": 10.0, "who": "V", "text": "Katanya, habis seratus lima puluh juta.", "d": 2.852},
  {"t": 13.1, "who": "R", "text": "Seratus lima puluh juta?", "d": 1.909},
  {"t": 15.76, "who": "V", "text": "Tabungannya baru sembilan juta.", "d": 1.929},
  {"t": 20.16, "who": "V", "text": "Salma juga gelisah. Keluarga ingin resepsi di gedung.", "d": 3.955},
  {"t": 24.87, "who": "V", "text": "Padahal, dia ingin yang sederhana.", "d": 2.523},
  {"t": 27.64, "who": "N", "text": "Kalau sederhana, apa kata orang?", "d": 2.684},
  {"t": 31.07, "who": "V", "text": "Malam itu, Fajri hampir menyerah.", "d": 2.591},
  {"t": 33.92, "who": "R", "text": "Nikahnya nanti saja, deh.", "d": 2.302},
  {"t": 36.97, "who": "V", "text": "Lalu keduanya membuka Kalkulator Biaya Nikah di siapnikah.id.", "d": 4.854},
  {"t": 42.57, "who": "V", "text": "Akad di KUA, jam kerja: nol rupiah.", "d": 3.475},
  {"t": 46.3, "who": "V", "text": "Seratus tamu, mahar, seserahan, semua dihitung.", "d": 4.468},
  {"t": 51.51, "who": "V", "text": "Totalnya, dua puluh delapan setengah juta.", "d": 2.972},
  {"t": 54.74, "who": "V", "text": "Yang mahal ternyata gengsinya.", "d": 1.747},
  {"t": 57.23, "who": "V", "text": "Fajri mulai menabung. Satu koma enam juta, tiap bulan.", "d": 4.46},
  {"t": 62.44, "who": "V", "text": "Salma bicara jujur pada orang tuanya.", "d": 2.37},
  {"t": 65.06, "who": "N", "text": "Walimah sederhana saja ya, Yah.", "d": 2.68},
  {"t": 68.49, "who": "V", "text": "Ayahnya setuju. Keduanya lalu membuat CV taaruf.", "d": 3.926},
  {"t": 73.17, "who": "V", "text": "Sampai notifikasi itu datang. Saling tertarik.", "d": 3.533},
  {"t": 77.9, "who": "V", "text": "Taaruf pertama, ditemani ayah Salma.", "d": 2.899},
  {"t": 81.05, "who": "R", "text": "Assalamualaikum.", "d": 0.99},
  {"t": 82.29, "who": "N", "text": "Waalaikumsalam.", "d": 1.292},
  {"t": 84.33, "who": "V", "text": "siapnikah.id. Bukan cari jodoh. Tapi siap untuk yang tepat.", "d": 5.821, "nosub": true}
];
