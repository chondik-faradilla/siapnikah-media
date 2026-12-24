# Original city-pop score (numpy synthesis) + foley + voices → out/mix.wav
# usage: $LIB/.venv/bin/python mix.py   (after events.mjs)
import json, os, numpy as np, soundfile as sf
os.chdir(os.path.dirname(os.path.abspath(__file__)))
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
E = json.load(open('events.json')); DUR = E['dur']; EV = E['ev']; N = int(DUR * SR)
rng = np.random.default_rng(3)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def T(d): return np.arange(int(d * SR)) / SR
def norm(x, p=1.0): return x / (np.abs(x).max() + 1e-9) * p
def mf(m): return 440 * 2 ** ((m - 69) / 12)
def add(buf, x, at, g=1.0, pan=0.0):
    s = int(at * SR)
    if s >= len(buf) or s < 0 or len(x) == 0: return
    e = min(len(buf), s + len(x)); l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[s:e, 0] += x[:e - s] * g * l * 1.414; buf[s:e, 1] += x[:e - s] * g * r * 1.414
ev = lambda k: [e for e in EV if e['type'] == k]

BPM = 96; BEAT = 60 / BPM; BAR = BEAT * 4
SIL = ev('silence')[0]; HIT = ev('impact')[0]['t']; TITLE = ev('brass')[0]['t']

# ---------- instruments ----------
def epiano(m, d, v=1.0):   # FM: 1:1 carrier + 14:1 bell transient
    t = T(d); f = mf(m); env = np.exp(-t / 1.1) * np.minimum(1, t / .003); ib = 2.2 * np.exp(-t / .25)
    x = np.sin(2 * np.pi * f * t + ib * np.sin(2 * np.pi * f * t)) * env + .25 * np.sin(2 * np.pi * f * 14 * t) * np.exp(-t / .02)
    return x * v * np.minimum(1, (d - t) / .05)
def bass(m, d, v=1.0, pop=False):
    t = T(d); f = mf(m)
    x = np.tanh(2.2 * (np.sin(2 * np.pi * f * t) + .5 * np.sin(4 * np.pi * f * t) + .25 * np.sin(6 * np.pi * f * t))) * np.exp(-t / (.18 if pop else .35))
    if pop: x += .5 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / .06)
    return x * v * np.minimum(1, t / .002) * np.minimum(1, (d - t) / .02)
def pad(ms, d, v=1.0):
    t = T(d); x = np.zeros(len(t))
    for m in ms:
        for det in (-.005, 0, .005):
            ph = 2 * np.pi * mf(m) * (1 + det) * t; x += 2 * (ph / (2 * np.pi) % 1) - 1
    x = lp(x, 1800); return x * v / (3 * len(ms)) * np.minimum(1, t / .6) * np.minimum(1, (d - t) / .6)
def brass(ms, d, v=1.0):
    t = T(d); x = np.zeros(len(t))
    for m in ms:
        ph = 2 * np.pi * mf(m) * t; x += 2 * (ph / (2 * np.pi) % 1) - 1
    env = np.minimum(1, t / .03) * np.exp(-t / .5); x = lp(x * env, 3200); return x * v / len(ms)
def lead(m, d, v=1.0):
    t = T(d); f = mf(m) * (1 + .006 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / .3))
    ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sin(ph) + .4 * np.sin(2 * ph) + .2 * np.sin(3 * ph)
    return lp(x, 3000) * v * np.minimum(1, t / .04) * np.minimum(1, (d - t) / .08)
def bell(m, v=1.0, d=1.5):
    t = T(d); f = mf(m); return v * np.sin(2 * np.pi * f * t + 1.5 * np.exp(-t / .3) * np.sin(2 * np.pi * f * 3.5 * t)) * np.exp(-t / .6)
def kick(v=1.0): t = T(.4); return v * np.sin(2 * np.pi * (50 + 90 * np.exp(-t / .03)) * t) * np.exp(-t / .16)
def snare(v=1.0):
    t = T(.35); x = bp(rng.standard_normal(len(t)), 1500, 7000) * np.exp(-t / .09) + .5 * np.sin(2 * np.pi * 190 * t) * np.exp(-t / .05)
    gate = (t < .22).astype(float); return v * x * gate
def hat(v=1.0, o=False): t = T(.25 if o else .06); return v * hp(rng.standard_normal(len(t)), 7000) * np.exp(-t / (.08 if o else .015))

# ---------- harmony: D♭ major royal road IVM7–V7–iii7–vi7 (+ semitone lift at the last chorus) ----------
PROG = [[54, 58, 61, 65], [56, 60, 63, 66], [53, 56, 60, 63], [58, 61, 65, 68]]   # G♭M7 A♭7 Fm7 B♭m7
ROOT = [42, 44, 41, 46]
MEL = [77, 75, 73, 72, 73, 75, 77, 80, 78, 77, 75, 73, 75, 73, 70, 72]

mus = np.zeros((N, 2)); drums = np.zeros((N, 2))
LIFT = 70.9
def sec(t):   # 0 intro, 1 rain, 2 groove, 3 recognition, 4 full, 5 chorus, 6 outro
    for i, b in enumerate([11.7, 34.6, 41.5, 54.9, 74.9, 89.4]):
        if t < b: return i
    return 6
nb = int(DUR / BAR) + 1
for b in range(nb):
    t0 = b * BAR; s = sec(t0 + .01); k = b % 4; up = 1 if t0 >= LIFT else 0
    if t0 >= DUR - .5: break
    quiet = SIL['t'] - .02 <= t0 + BAR and t0 < SIL['t'] + SIL['d']
    ch = [m + up for m in PROG[k]]; rt = ROOT[k] + up
    # e-piano comp
    if s in (0,):
        for i, m in enumerate(ch): add(mus, epiano(m, BAR * .95, .16), t0 + i * .06, 1, (i - 1.5) * .2)
    elif s != 6 or t0 < TITLE:
        for hitb in ([0, 1.5, 2.5] if s >= 2 else [0, 2]):
            for i, m in enumerate(ch): add(mus, epiano(m, BEAT * 1.2, .12), t0 + hitb * BEAT + i * .02, 1, (i - 1.5) * .25)
    # pad
    if s >= 0: add(mus, pad(ch, BAR + .6, .14 if s < 4 else .18), t0, 1)
    # bass
    if s in (1, 2, 4, 5):
        pat = [(0, 0, False), (1.5, 12, True), (2, 0, False), (3, 7, False), (3.5, 12, True)] if s >= 2 else [(0, 0, False), (2, 7, False)]
        for bt, iv, pop in pat: add(mus, bass(rt + iv, BEAT * .9, .34, pop), t0 + bt * BEAT, 1)
    # drums
    if s in (1, 2, 4, 5):
        for q in range(4):
            tb = t0 + q * BEAT
            if s == 1:
                if q in (0,): add(drums, kick(.7), tb)
                if q == 2: add(drums, snare(.45), tb, 1, .05)
            else:
                if q in (0, 2): add(drums, kick(.8), tb)
                if q in (1, 3): add(drums, snare(.6), tb, 1, .05)
            for h in range(2): add(drums, hat(.16 if s >= 4 else .1, o=(h == 1 and q == 3)), tb + h * BEAT / 2, 1, .3)
    # lead melody (full + chorus)
    if s in (4, 5):
        for i in range(4):
            m = MEL[(b * 4 + i) % len(MEL)] + up
            add(mus, lead(m, BEAT * .9, .14), t0 + i * BEAT, 1, -.1)
    # recognition: one bell per bar
    if s == 3: add(mus, bell(77 + up, .2, 2.4), t0, 1, .2)
# true silence before the turn
s0, s1 = int(SIL['t'] * SR), int((SIL['t'] + SIL['d']) * SR)
for x in (mus, drums):
    fade = int(.04 * SR); x[s0 - fade:s0] *= np.linspace(1, 0, fade)[:, None]; x[s0:s1] = 0
# brass hits: DITERIMA and the title
for at, g in [(HIT, .5), (TITLE, .55)]:
    add(mus, brass([65, 68, 72, 77], 1.6, g), at, 1); add(drums, kick(1), at); add(drums, snare(.7), at)
# outro: let the last chord ring
mus = hp(mus.T, 35).T

# ---------- foley ----------
fx = np.zeros((N, 2))
def noise(d): return rng.standard_normal(int(d * SR))
for e in EV:
    k, at, d = e['type'], e['t'], e.get('d', .5)
    if k == 'tick': t = T(.03); add(fx, np.sin(2 * np.pi * 3200 * t) * np.exp(-t / .004) * .5, at, 1, -.2)
    elif k == 'aircon': x = lp(noise(d), 300) * .05; add(fx, x * np.minimum(1, np.minimum(T(d), d - T(d)) / .5), at)
    elif k == 'keys':
        for j in range(18): t = T(.04); add(fx, bp(noise(.04), 2000, 6000) * np.exp(-t / .006) * .25, at + j * d / 18 + rng.uniform(0, .05), 1, .2)
    elif k == 'buzz':
        t = T(d); x = np.sin(2 * np.pi * 150 * t) * (np.sin(2 * np.pi * 1.2 * t) > 0) * .25; add(fx, lp(np.sign(x) * np.abs(x), 900), at, 1, -.3)
    elif k == 'thunk': t = T(.3); add(fx, np.sin(2 * np.pi * 120 * t) * np.exp(-t / .05) * .6 + bp(noise(.3), 600, 2500) * np.exp(-t / .02) * .3, at, 1, -.3)
    elif k == 'rain':
        x = bp(noise(d), 800, 9000) * .12; t = T(d); x *= np.minimum(1, np.minimum(t, d - t) / .6); add(fx, x, at)
        for j in range(int(d * 6)): tt = T(.05); add(fx, np.sin(2 * np.pi * rng.uniform(2000, 5000) * tt) * np.exp(-tt / .01) * .06, at + rng.uniform(0, d), 1, rng.uniform(-.7, .7))
    elif k == 'engine':
        t = T(d); f = 38 + 4 * np.sin(2 * np.pi * .4 * t); ph = 2 * np.pi * np.cumsum(f) / SR
        x = (np.sin(ph) + .6 * np.sin(2 * ph) + .3 * np.sin(3 * ph)) * (1 + .3 * rng.standard_normal(len(t)) * .2)
        add(fx, lp(x, 700) * .22 * np.minimum(1, np.minimum(t, d - t) / .4), at, 1, .1)
    elif k == 'ping': t = T(.6); add(fx, (np.sin(2 * np.pi * 1320 * t) + .5 * np.sin(2 * np.pi * 1980 * t)) * np.exp(-t / .15) * .25, at, 1, .2)
    elif k == 'carin': t = T(d); add(fx, lp(noise(d), 250) * .08 * np.minimum(1, np.minimum(t, d - t) / .5), at)
    elif k == 'tap': t = T(.05); add(fx, bp(noise(.05), 1500, 5000) * np.exp(-t / .008) * .4, at)
    elif k == 'whoosh':
        t = T(.6); x = noise(.6); out = np.zeros_like(x)
        for i in range(0, len(x), 480): f = 500 + 3000 * np.sin(np.pi * i / len(x)); out[i:i + 480] = bp(x[max(0, i - 2000):i + 480], f * .7, f * 1.3)[-len(out[i:i + 480]):]
        add(fx, norm(out * np.sin(np.pi * t / .6) ** 2, .35), at)
    elif k == 'wind': t = T(d); add(fx, bp(noise(d), 200, 1200) * .1 * (.6 + .4 * np.sin(2 * np.pi * .3 * t)) * np.minimum(1, np.minimum(t, d - t) / .8), at)
    elif k == 'step': t = T(.12); add(fx, bp(noise(.12), 1500, 6000) * np.exp(-t / .012) * .2 + np.sin(2 * np.pi * 180 * t) * np.exp(-t / .02) * .1, at, 1, -.1)
    elif k == 'ring':
        for j in range(2): t = T(.35); add(fx, (np.sin(2 * np.pi * 880 * t) + np.sin(2 * np.pi * 1100 * t)) * (np.sin(2 * np.pi * 20 * t) > 0) * np.exp(-t / .3) * .15, at + j * .45, 1, -.2)
    elif k == 'impact': t = T(1.2); add(fx, (np.sin(2 * np.pi * (45 + 60 * np.exp(-t / .05)) * t) * np.exp(-t / .3) * .8 + bp(noise(1.2), 300, 4000) * np.exp(-t / .08) * .4), at)
    elif k == 'birds':
        for j in range(int(d * 1.5)):
            tt = T(.25); f = rng.uniform(2800, 4200); add(fx, np.sin(2 * np.pi * (f + 800 * np.sin(2 * np.pi * 14 * tt)) * tt) * np.exp(-tt / .06) * .05, at + rng.uniform(0, d), 1, rng.uniform(-.8, .8))
    elif k == 'notify': t = T(.8); add(fx, (bell(84, .3, .8) + bell(91, .2, .8)), at, 1, -.4 if at == ev('notify')[0]['t'] else .4)
    elif k == 'crowd':
        t = T(d); x = bp(noise(d), 300, 2500) * .07 * (.8 + .2 * np.sin(2 * np.pi * .7 * t)); add(fx, x * np.minimum(1, np.minimum(t, d - t) / .5), at)
        for j in range(int(d * 3)): tt = T(.3); add(fx, bp(noise(.3), 600, 1800) * np.exp(-tt / .08) * .05, at + rng.uniform(0, d), 1, rng.uniform(-.8, .8))
    elif k == 'coin':
        t = T(.5); add(fx, (np.sin(2 * np.pi * 2900 * t) + .7 * np.sin(2 * np.pi * 4350 * t) + .4 * np.sin(2 * np.pi * 6200 * t)) * np.exp(-t / .09) * .18, at, 1, .25)
    elif k == 'crton': t = T(.6); add(fx, np.sin(2 * np.pi * 15600 * t) * .02 * np.exp(-t / .3) + np.sin(2 * np.pi * 60 * t) * np.exp(-t / .08) * .3, at)

# ---------- mix ----------
IRn = int(1.6 * SR); IR = rng.standard_normal((IRn, 2)) * np.exp(-np.arange(IRn) / SR * 3.5)[:, None]
def rev(x, w): return x + w * np.stack([fftconvolve(x[:, c], IR[:, c])[:len(x)] for c in range(2)], 1) / np.sqrt(IRn) * .5
mus = rev(mus, .35); drums = rev(drums, .2); fx = rev(fx, .15)
# the user's own background music replaces the synthesized score when music/bg.wav exists
MUSIC = os.environ.get('MUSIC_DIR', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'music'))
def _load(f):
    x, r = sf.read(f, always_2d=True); x = x[:, :2] if x.shape[1] >= 2 else np.repeat(x, 2, 1)
    if r != SR:
        from scipy.signal import resample_poly; x = resample_poly(x, SR, r, axis=0)
    return x[:N] if len(x) >= N else np.pad(x, ((0, N - len(x)), (0, 0)))
_teg = next((f for f in ['music/a.mp3', 'music/a.wav', 'music/tegang.wav'] if os.path.exists(f)), None)
_cer = next((f for f in ['music/b.mp3', 'music/b.wav', 'music/ceria.wav'] if os.path.exists(f)), None)
if _teg and _cer and not os.path.exists('music/bg.wav'):
    # music/a = problem half, music/b = from the turn (after the one-beat silence) to the end; one track only → music/bg.wav
    tt1 = np.arange(N) / SR; turn = SIL['t'] + SIL['d']
    A, Bm = _load(_teg), _load(_cer); Bm = np.roll(Bm, int(turn * SR), 0); Bm[:int(turn * SR)] = 0
    wa = np.clip((turn - tt1) / .15, 0, 1) * np.clip(tt1 / .6, 0, 1); wb = np.clip((tt1 - turn) / 1.2, 0, 1) * np.clip((DUR - tt1) / 3.0, 0, 1)
    dip = 1 - .9 * np.clip(np.minimum((tt1 - SIL['t']) / .05, (turn - tt1) / .05), 0, 1)
    mus = A * (wa * dip)[:, None] + Bm * wb[:, None] * 1.0; drums = np.zeros_like(mus)
elif os.path.exists('music/bg.wav'):
    bgm, bsr = sf.read('music/bg.wav', always_2d=True)
    bgm = bgm[:N] if len(bgm) >= N else np.pad(bgm, ((0, N - len(bgm)), (0, 0)))
    tt1 = np.arange(N) / SR; env = np.clip(tt1 / .6, 0, 1) * np.clip((DUR - tt1) / 3.0, 0, 1)
    dip = 1 - .9 * np.clip(np.minimum((tt1 - SIL['t']) / .05, (SIL['t'] + SIL['d'] - tt1) / .2), 0, 1)   # the one-beat silence before the turn
    mus = bgm * (env * dip)[:, None]; drums = np.zeros_like(mus)
# ---------- voices (voice/lNN.wav, timed by lines_vo.json) ----------
vo = np.zeros((N, 2))
if os.path.exists('lines_vo.json'):
    for i, v in enumerate(json.load(open('lines_vo.json'))):
        f = f'voice/l{i:02d}.wav'
        if not os.path.exists(f): continue
        x, sr = sf.read(f); x = x if x.ndim == 1 else x.mean(1)
        x = hp(x, 80)
        if v['who'] == 'P': x = np.tanh(bp(x, 380, 2800) * 2.5) * .6          # phone line
        env = np.sqrt(sosfilt(butter(1, 10, 'low', fs=SR, output='sos'), x ** 2) + 1e-9); x = x * np.minimum(1, (env / .15) ** (-(1 - 1 / 2)))   # gentle 2:1 compression
        x = x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * .12
        add(vo, x, v['t'], 1, {'N': -.05, 'R': .05, 'I': -.08, 'T': .1, 'A': -.1}.get(v['who'], 0))
    vo = rev(vo, .08)
act = sosfilt(butter(1, 4, 'low', fs=SR, output='sos'), (np.abs(vo).mean(1) > 1e-3).astype(float))
duck = 10 ** (-9 / 20 * np.clip(act * 1.5, 0, 1))
mus *= duck[:, None]; drums *= (10 ** (-4 / 20 * np.clip(act * 1.5, 0, 1)))[:, None]; fx *= (10 ** (-3 / 20 * np.clip(act * 1.5, 0, 1)))[:, None]
def rms(x): return np.sqrt(np.mean(x[np.abs(x).mean(1) > 1e-4] ** 2)) + 1e-9
if vo.any(): g = rms(vo) / rms(mus + drums) / 10 ** (10 / 20); mus *= g; drums *= g; fx *= g   # voice ~10 dB over the band
out = mus * 1.0 + drums * .8 + fx * .9
tt0 = np.arange(N) / SR; gain0 = np.ones(N) if (os.path.exists('music/bg.wav') or (_teg and _cer)) else np.interp(tt0, [0, 11.7, 34.6, 54.9, 74.9, 89.4, DUR], [.7, .75, .85, .8, 1.0, 1.05, 1.0]); out *= gain0[:, None]
out = out + vo
out =out / (np.percentile(np.abs(out), 99.99) + 1e-9) * .85; out = np.clip(out, -.98, .98)
os.makedirs('out', exist_ok=True); sf.write('out/mix.wav', out.astype(np.float32), SR, subtype='FLOAT'); print('mix', round(DUR, 2), 's')
