// "Beda Kota, Satu Restu": Rizal (SMK teacher, Padang, Minang) & Dewi (seamstress, Solo, Javanese). Shots fitted to the voice; score at 96 BPM.
export const BPM = 96, BEAT = 60 / BPM, BAR = BEAT * 4;
export const bar = n => n * BAR;
export const DUR = 96.9;
export const q12 = t => Math.floor(t * 12 + 1e-6) / 12;
export const q8 = t => Math.floor(t * 8 + 1e-6) / 8;

export const SHOTS = [
  [0, 6.6, 'intro'],
  [6.6, 13.3, 'padang'],
  [13.3, 18.7, 'rizal'],
  [18.7, 25.0, 'solo'],
  [25.0, 29.4, 'dewi'],
  [29.4, 37.1, 'cvmeet'],
  [37.1, 45.2, 'pendamping'],
  [45.2, 50.2, 'tanda'],
  [50.2, 55.2, 'total'],
  [55.2, 63.0, 'amak'],
  [63.0, 67.0, 'ibud'],
  [67.0, 71.0, 'notify'],
  [71.0, 77.3, 'taaruf'],
  [77.3, 85.3, 'dialog'],
  [85.3, 90.1, 'peta'],
  [90.1, 96.9, 'endcard'],
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
export const S0 = name => SHOTS.find(s => s[2] === name)[0];

export const T = {
  silence: S0('total') - .42, hit: S0('total'),
  notify: [S0('notify') + .4, S0('notify') + 1.2], title: S0('endcard') + .4,
  cardF: [0.15, S0('padang') - .1], cardS: [0.4, S0('padang') - .1],
};

// R = Rizal (man), N = Dewi (woman), I = Amak (Rizal's mother), V = narrator
export const LINES = [
 {
  "t": 0.3,
  "who": "V",
  "text": "Rizal dan Dewi. Beda kota, beda suku, sama-sama takut soal restu.",
  "d": 5.811
 },
 {
  "t": 6.9,
  "who": "V",
  "text": "Rizal, guru SMK di Padang.",
  "d": 2.579
 },
 {
  "t": 9.88,
  "who": "V",
  "text": "Keluarganya berharap menantu dari kampung sendiri.",
  "d": 2.967
 },
 {
  "t": 13.6,
  "who": "R",
  "text": "Kalau calonku bukan orang Minang, Amak setuju tidak, ya?",
  "d": 4.608
 },
 {
  "t": 19.0,
  "who": "V",
  "text": "Dewi, penjahit di Solo. Anak bungsu, tinggal berdua dengan ibunya.",
  "d": 5.572
 },
 {
  "t": 25.3,
  "who": "N",
  "text": "Kalau aku pergi jauh, siapa yang menemani Ibu?",
  "d": 3.441
 },
 {
  "t": 29.7,
  "who": "V",
  "text": "Di siapnikah.id, mereka saling membaca CV taaruf.",
  "d": 4.13
 },
 {
  "t": 34.23,
  "who": "V",
  "text": "Mereka cocok, tapi kotanya jauh.",
  "d": 2.421
 },
 {
  "t": 37.4,
  "who": "V",
  "text": "Keduanya bertanya pada Pendamping Pranikah.",
  "d": 2.675
 },
 {
  "t": 40.48,
  "who": "V",
  "text": "Pesannya: libatkan keluarga sejak awal, dengan jujur.",
  "d": 4.26
 },
 {
  "t": 45.5,
  "who": "V",
  "text": "Rizal menuntaskan belajarnya, dan mendapat Tanda Siap Menikah.",
  "d": 4.173
 },
 {
  "t": 50.5,
  "who": "V",
  "text": "Beda suku bukan halangan. Yang utama, satu iman.",
  "d": 4.296
 },
 {
  "t": 55.5,
  "who": "V",
  "text": "Rizal bercerita pada Amak.",
  "d": 1.69
 },
 {
  "t": 57.59,
  "who": "I",
  "text": "Amak cari agama dan akhlaknya, Nak. Bukan kampungnya.",
  "d": 4.911
 },
 {
  "t": 63.3,
  "who": "V",
  "text": "Di Solo, ibu Dewi pun merestui.",
  "d": 2.563
 },
 {
  "t": 67.3,
  "who": "V",
  "text": "Lalu, saling tertarik.",
  "d": 1.783
 },
 {
  "t": 71.3,
  "who": "V",
  "text": "Taaruf pertama di Solo. Rizal datang bersama Amak, ditemani ayah Dewi.",
  "d": 5.581
 },
 {
  "t": 77.6,
  "who": "R",
  "text": "Saya datang dari Padang, membawa niat baik.",
  "d": 3.253
 },
 {
  "t": 81.25,
  "who": "N",
  "text": "Jauh itu bukan alasan, kalau niatnya sama.",
  "d": 3.561
 },
 {
  "t": 85.6,
  "who": "V",
  "text": "Dua kota, dua adat. Satu niat yang sama.",
  "d": 3.776
 },
 {
  "t": 90.4,
  "who": "V",
  "text": "siapnikah.id. Bukan cari jodoh. Tapi siap untuk yang tepat.",
  "d": 5.821,
  "nosub": true
 }
];
