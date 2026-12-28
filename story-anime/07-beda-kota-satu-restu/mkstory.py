import json
Lo=json.load(open('layout.json'))
sh=',\n'.join(f"  [{a}, {b}, '{n}']" for a,b,n in Lo['shots'])
js=f"""// "Beda Kota, Satu Restu": Rizal (SMK teacher, Padang, Minang) & Dewi (seamstress, Solo, Javanese). Shots fitted to the voice; score at 96 BPM.
export const BPM = 96, BEAT = 60 / BPM, BAR = BEAT * 4;
export const bar = n => n * BAR;
export const DUR = {Lo['dur']};
export const q12 = t => Math.floor(t * 12 + 1e-6) / 12;
export const q8 = t => Math.floor(t * 8 + 1e-6) / 8;

export const SHOTS = [
{sh},
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
export const S0 = name => SHOTS.find(s => s[2] === name)[0];

export const T = {{
  silence: S0('total') - .42, hit: S0('total'),
  notify: [S0('notify') + .4, S0('notify') + 1.2], title: S0('endcard') + .4,
  cardF: [0.15, S0('padang') - .1], cardS: [0.4, S0('padang') - .1],
}};

// R = Rizal (man), N = Dewi (woman), I = Amak (Rizal's mother), V = narrator
export const LINES = {json.dumps(Lo['lines'], indent=1, ensure_ascii=False)};
"""
open('story.js','w').write(js)
