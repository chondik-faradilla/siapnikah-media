# Original cheerful track (synthesized, no samples): 112 bpm, C major, I-V-vi-IV, e-piano + pluck + bass + drums + claps. 120 s.
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; BPM = 112; BEAT = 60 / BPM; BAR = 4 * BEAT; DUR = 120.0; N = int(DUR * SR)
rng = np.random.default_rng(11)
T = lambda d: np.arange(int(d * SR)) / SR
mf = lambda m: 440 * 2 ** ((m - 69) / 12)
lp = lambda x, f: sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x)
bp = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
hp = lambda x, f: sosfilt(butter(2, f, 'high', fs=SR, output='sos'), x)
def add(buf, x, at, g=1, pan=0):
    s = int(at * SR); e = min(N, s + len(x))
    if s >= N: return
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4); buf[s:e, 0] += x[:e - s] * g * l * 1.41; buf[s:e, 1] += x[:e - s] * g * r * 1.41
def epiano(m, d, v):
    t = T(d); f = mf(m); return v * np.sin(2 * np.pi * f * t + 1.8 * np.exp(-t / .2) * np.sin(2 * np.pi * f * t)) * np.exp(-t / .9) * np.minimum(1, (d - t) / .04)
def pluck(m, v, d=.5):
    t = T(d); f = mf(m); x = sum(np.sin(2 * np.pi * f * k * t) / k ** 1.4 for k in range(1, 6)); return v * x * np.exp(-t / .16) * np.minimum(1, t / .002)
def bass(m, d, v):
    t = T(d); f = mf(m); return v * np.tanh(2 * (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t))) * np.exp(-t / .3) * np.minimum(1, (d - t) / .02)
def pad(ms, d, v):
    t = T(d); x = sum(np.sin(2 * np.pi * mf(m) * (1 + dd) * t) for m in ms for dd in (-.004, .004)); return lp(x, 2000) * v / (2 * len(ms)) * np.minimum(1, t / .5) * np.minimum(1, (d - t) / .5)
kick = lambda v: v * np.sin(2 * np.pi * (50 + 100 * np.exp(-T(.35) / .025)) * T(.35)) * np.exp(-T(.35) / .14)
clap = lambda v: v * sum(np.roll(bp(rng.standard_normal(int(.25 * SR)), 900, 4000) * np.exp(-T(.25) / .05), int(k * .012 * SR)) for k in range(3)) / 2
hat = lambda v: v * hp(rng.standard_normal(int(.05 * SR)), 8000) * np.exp(-T(.05) / .012)
PROG = [([60, 64, 67, 72], 48), ([59, 62, 67, 71], 43), ([57, 60, 64, 69], 45), ([57, 60, 65, 69], 41)]   # C G/B Am F
MEL = [76, 79, 81, 79, 76, 74, 72, 74, 76, 74, 72, 69, 72, 74, 76, 79]
mus = np.zeros((N, 2)); dr = np.zeros((N, 2))
nb = int(DUR / BAR)
for b in range(nb):
    t0 = b * BAR; ch, rt = PROG[b % 4]; sec = 0 if b < 4 else (1 if b < 12 else (2 if b < nb - 4 else 3))
    add(mus, pad(ch, BAR + .5, .12), t0)
    for hb in [0, 1.5, 2, 3.5]: [add(mus, epiano(m, BEAT, .07), t0 + hb * BEAT + i * .015, 1, (i - 1.5) * .3) for i, m in enumerate(ch)]
    if sec >= 1:
        for k, iv in enumerate([0, 0, 7, 12, 0, 7, 10, 12]): add(mus, bass(rt + iv, BEAT * .45, .28), t0 + k * BEAT / 2)
        for q in range(4):
            add(dr, kick(.75), t0 + q * BEAT)
            if q % 2: add(dr, clap(.5), t0 + q * BEAT, 1, .1)
            for h in range(2): add(dr, hat(.12 if h else .07), t0 + q * BEAT + h * BEAT / 2, 1, .35)
    if sec in (1, 2):
        for i in range(8): add(mus, pluck(MEL[(b * 8 + i) % 16] + (12 if sec == 2 and i % 2 else 0), .11), t0 + i * BEAT / 2, 1, -.2)
    if sec == 3: add(mus, pad([72, 76, 79], BAR, .06), t0)
IR = rng.standard_normal((int(1.3 * SR), 2)) * np.exp(-np.arange(int(1.3 * SR)) / SR * 4)[:, None]
rev = lambda x, w: x + w * np.stack([fftconvolve(x[:, c], IR[:, c])[:N] for c in range(2)], 1) / np.sqrt(len(IR)) * .5
out = rev(mus, .3) + rev(dr, .12) * .9
tt = np.arange(N) / SR; out *= (np.clip(tt / 1.0, 0, 1) * np.clip((DUR - tt) / 4, 0, 1))[:, None]
out = out / np.percentile(np.abs(out), 99.99) * .8; sf.write('ceria.wav', np.clip(out, -.98, .98).astype(np.float32), SR, subtype='FLOAT'); print('ok')
