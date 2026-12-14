// "Sulung Juga Boleh Menikah": Dimas & Nayla, eldest children carrying their families. Shots fitted to the voice; score at 96 BPM.
export const BPM = 96, BEAT = 60 / BPM, BAR = BEAT * 4;
export const bar = n => n * BAR;
export const DUR = 96.0;
export const q12 = t => Math.floor(t * 12 + 1e-6) / 12;
export const q8 = t => Math.floor(t * 8 + 1e-6) / 8;

export const SHOTS = [
  [0, 5.4, 'intro'],
  [5.4, 10.7, 'warehouse'],
  [10.7, 17.0, 'chat'],
  [17.0, 21.2, 'salary'],
  [21.2, 27.3, 'naylaHome'],
  [27.3, 32.6, 'bus'],
  [32.6, 38.6, 'rooftop'],
  [38.6, 44.5, 'split'],
  [44.5, 54.1, 'calc'],
  [54.1, 60.9, 'total'],
  [60.9, 67.5, 'ibu'],
  [67.5, 73.2, 'family'],
  [73.2, 77.5, 'cv'],
  [77.5, 81.7, 'notify'],
  [81.7, 88.4, 'taaruf'],
  [88.4, 96.0, 'endcard'],
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
export const S0 = name => SHOTS.find(s => s[2] === name)[0];

export const T = {
  silence: S0('total') - .55, hit: S0('total'),
  notify: [S0('notify') + .6, S0('notify') + 1.4], title: S0('endcard') + .4,
  cardF: [0.15, S0('warehouse') - .1], cardS: [0.4, S0('warehouse') - .1],
};

// N = Nayla (woman), R = Dimas (man), I = Dimas's mother, V = narrator
export const LINES = [
  {"t": 0.4, "who": "V", "text": "Dimas dan Nayla. Anak sulung, yang merasa belum boleh menikah.", "d": 4.659},
  {"t": 5.7, "who": "V", "text": "Dimas tulang punggung keluarga. Gajinya untuk kuliah adik-adiknya.", "d": 4.618},
  {"t": 11.0, "who": "V", "text": "Suatu malam, ibunya bertanya.", "d": 2.312},
  {"t": 13.6, "who": "R", "text": "Nanti, Bu. Adik-adik dulu.", "d": 3.089},
  {"t": 17.3, "who": "V", "text": "Baginya, menikah sekarang terasa egois.", "d": 2.975},
  {"t": 21.5, "who": "V", "text": "Nayla juga anak sulung. Sejak ayahnya pensiun, dia ikut menanggung rumah.", "d": 5.489},
  {"t": 27.6, "who": "V", "text": "Dia takut jadi beban.", "d": 1.473},
  {"t": 29.4, "who": "N", "text": "Siapa yang mau menerima keluargaku juga?", "d": 2.722},
  {"t": 32.9, "who": "V", "text": "Malam itu, Dimas hampir menyerah.", "d": 2.459},
  {"t": 35.65, "who": "R", "text": "Mungkin aku memang belum boleh menikah.", "d": 2.598},
  {"t": 38.9, "who": "V", "text": "Lalu keduanya membuka Kalkulator Anggaran Rumah Tangga di siapnikah.id.", "d": 5.221},
  {"t": 44.8, "who": "V", "text": "Ada baris khusus: bantuan untuk orang tua.", "d": 3.206},
  {"t": 48.3, "who": "V", "text": "Sedekah, dapur, sewa rumah, tabungan. Semua dihitung.", "d": 5.48},
  {"t": 54.4, "who": "V", "text": "Hasilnya, masih ada sisa.", "d": 2.088},
  {"t": 56.8, "who": "V", "text": "Berbakti dan menikah, ternyata bisa berjalan bersama.", "d": 3.675},
  {"t": 61.2, "who": "V", "text": "Dimas menunjukkan rencananya pada ibu.", "d": 2.519},
  {"t": 64.0, "who": "I", "text": "Menikahlah, Nak. Ibu ridha.", "d": 3.122},
  {"t": 67.8, "who": "V", "text": "Nayla pun bicara jujur pada ayahnya.", "d": 2.31},
  {"t": 70.4, "who": "N", "text": "Aku tetap bantu Ayah, ya.", "d": 2.44},
  {"t": 73.5, "who": "V", "text": "Keduanya membuat CV taaruf, dengan niat yang sama.", "d": 3.559},
  {"t": 77.8, "who": "V", "text": "Sampai notifikasi itu datang. Saling tertarik.", "d": 3.533},
  {"t": 82.0, "who": "V", "text": "Taaruf pertama, ditemani ayah Nayla.", "d": 2.838},
  {"t": 85.2, "who": "R", "text": "Assalamualaikum.", "d": 0.977},
  {"t": 86.5, "who": "N", "text": "Waalaikumsalam.", "d": 1.292},
  {"t": 88.7, "who": "V", "text": "siapnikah.id. Bukan cari jodoh. Tapi siap untuk yang tepat.", "d": 5.821, "nosub": true}
];
