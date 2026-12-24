#!/usr/bin/env python3
"""Rakit reel siapnikah (mulai 11 Des 2026) dari naskah.json. Tata letak: SN_LAYOUT=A (sekarang) | B (B-roll penuh layar, teks besar) | C (teks besar di tengah, tanpa karakter).
Aturan: B-roll kurang dari 2 klip = DITOLAK sebelum ACC (kode keluar 3). Pilih tata letak: python scripts/tata_letak.py pilih <video>.

python3 build.py <key> <out.mp4> [vo.wav]
- Tanpa vo.wav: durasi scene = naskah "dur" (versi darurat, item ditandai perlu_vo).
- Dengan vo.wav: jalankan whisper (align) -> durasi tiap block mengikuti kalimat VO,
  scene grafis di-render ulang via mg.py dengan durasi itu.
Butuh: font npm di siapnikah-kerja/fx, pose di <J>/pose, musik & SFX di MARKBro-Studio/_pustaka (laptop). SN_STARTS = json waktu mulai kalimat dari .srt VO Applio.
"""
import json, subprocess, sys, os, re, difflib
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(os.path.dirname(H)); J = os.environ.get("SN_J") or "C:/Users/MSI/Projects/otomasi-kerja/siapnikah-kerja/" + os.path.basename(H)[6:]; LAYOUT = os.environ.get("SN_LAYOUT", "A")
FONT = "C:/Users/MSI/Projects/otomasi-kerja/siapnikah-kerja/fx/pkg-expo-google-fonts-plus-jakarta-sans-0.4.2/800ExtraBold/PlusJakartaSans_800ExtraBold.ttf"
FONT2 = "C:/Users/MSI/Projects/otomasi-kerja/siapnikah-kerja/fx/pkg-expo-google-fonts-plus-jakarta-sans-0.4.2/700Bold/PlusJakartaSans_700Bold.ttf"
LIB = next(p for p in ("C:/Users/MSI/MARKBro-Studio/_pustaka", "C:/Users/MSI/OneDrive/Documents/MARKBro-Studio/_pustaka") if os.path.isdir(p))
MUS = f"{LIB}/musik/calm-reassuring.mp3"; WH = f"{LIB}/sfx/halus/transition_whoosh.wav"; DING = f"{LIB}/sfx/halus/proper_ding.wav"
def run(c): subprocess.run(c, check=True)

def align(key, blocks, vo):
    if os.environ.get("SN_STARTS"):  # waktu kalimat pasti (VO dirakit per kalimat)
        st = [max(0.0, x - 0.15) if i else 0.0 for i, x in enumerate(json.load(open(os.environ["SN_STARTS"])))]
        dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", vo], capture_output=True, text=True).stdout)
        ends = st[1:] + [dur + 1.6]
        return [e - s for s, e in zip(st, ends)], st
    import numpy as np
    from faster_whisper import WhisperModel
    norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", vo, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True).stdout
    a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    m = WhisperModel("small", device="cpu", compute_type="int8")
    segs, _ = m.transcribe(a, language="id", word_timestamps=True)
    words = [(norm(w.word), w.start, w.end) for s in segs for w in s.words if norm(w.word)]
    sw, owner = [], []
    for i, b in enumerate(blocks):
        for w in b["vo"].split():
            if norm(w): sw.append(norm(w)); owner.append(i)
    sm = difflib.SequenceMatcher(None, sw, [w[0] for w in words], autojunk=False)
    mp = {}
    for blk in sm.get_matching_blocks():
        for k in range(blk.size): mp[blk.a + k] = blk.b + k
    starts = []
    for i in range(len(blocks)):
        idx = [j for j, o in enumerate(owner) if o == i and j in mp]
        starts.append(words[mp[idx[0]]][1] if idx else None)
    dur = len(a) / 16000
    starts[0] = 0.0
    for i in range(1, len(starts)):  # isi yang kosong (block tanpa VO) di tengah
        if starts[i] is None: starts[i] = None
    # block tanpa vo: bagi rata dengan block sebelumnya
    st = list(starts)
    for i in range(len(st)):
        if st[i] is None:
            nxt = next((st[j] for j in range(i + 1, len(st)) if st[j] is not None), dur)
            st[i] = (st[i - 1] + nxt) / 2
    ends = st[1:] + [dur + 1.6]
    return [e - s for s, e in zip(st, ends)], st

def overlay_png(text, path):
    im = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0))
    g = Image.new("L", (1, 1920))
    for y in range(1920): g.putpixel((0, y), int(max(0, (y - 900) / 1020) ** 1.3 * 215))
    grad = Image.merge("RGBA", [Image.new("L", (1080, 1920), 16)] * 3 + [g.resize((1080, 1920))])
    im = Image.alpha_composite(im, grad); d = ImageDraw.Draw(im)
    lines = text.split("\n"); fs = 78
    while fs > 50 and max(d.textlength(l, font=ImageFont.truetype(FONT, fs)) for l in lines) > 960: fs -= 2
    f = ImageFont.truetype(FONT, fs); fb = ImageFont.truetype(FONT2, 36); y = 1420 - len(lines) * 48
    for ln in lines:
        w = d.textlength(ln, font=f); d.text(((1080 - w) / 2, y), ln, font=f, fill=(255, 255, 255, 255)); y += 98
    d.rounded_rectangle((490, y + 18, 590, y + 28), radius=5, fill=(231, 111, 81, 255))
    d.rounded_rectangle((60, 120, 330, 180), radius=30, fill=(248, 244, 227, 230))
    d.text((88, 128), "siapnikah.id", font=fb, fill=(16, 92, 67, 255))
    im.save(path)

def overlay_big(b, path):
    """Tata letak B: teks besar di atas B-roll penuh layar. *kata* = kata beraksen."""
    im = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0)); g = Image.new("L", (1, 1920))
    for y in range(1920): g.putpixel((0, y), int(max(0, (y - 500) / 1420) ** 1.2 * 225))
    im = Image.alpha_composite(im, Image.merge("RGBA", [Image.new("L", (1080, 1920), 16)] * 3 + [g.resize((1080, 1920))])); d = ImageDraw.Draw(im)
    words = []; ital = False
    for part in re.split(r"(\*)", b["head"]):
        if part == "*": ital = not ital; continue
        words += [(w, ital) for w in part.split()]
    for fs in range(124, 66, -4):
        f = ImageFont.truetype(FONT, fs); lines, cur = [], []
        for w, it in words:
            if cur and d.textlength(" ".join(x for x, _ in cur + [(w, it)]), font=f) > 940: lines.append(cur); cur = []
            cur.append((w, it))
        lines.append(cur)
        if len(lines) <= 4: break
    lh = int(fs * 1.12); y = 1480 - len(lines) * lh
    for ln in lines:
        txt = " ".join(x for x, _ in ln); x = (1080 - d.textlength(txt, font=f)) / 2
        for w, it in ln:
            d.text((x, y), w, font=f, fill=(255, 176, 146, 255) if it else (255, 255, 255, 255)); x += d.textlength(w + " ", font=f)
        y += lh
    d.rounded_rectangle((490, y + 14, 590, y + 24), radius=5, fill=(231, 111, 81, 255))
    if b["t"] == "c":
        fb = ImageFont.truetype(FONT, 44); d.rounded_rectangle((300, y + 70, 780, y + 160), radius=45, fill=(231, 111, 81, 255))
        t = "Cek kesiapanmu"; d.text(((1080 - d.textlength(t, font=fb)) / 2, y + 90), t, font=fb, fill=(255, 255, 255, 255))
        fu = ImageFont.truetype(FONT, 58); d.text(((1080 - d.textlength("siapnikah.id", font=fu)) / 2, y + 190), "siapnikah.id", font=fu, fill=(255, 255, 255, 255))
    d.rounded_rectangle((60, 120, 330, 180), radius=30, fill=(248, 244, 227, 230)); d.text((88, 128), "siapnikah.id", font=ImageFont.truetype(FONT2, 36), fill=(16, 92, 67, 255))
    im.save(path)

def klip_broll(blocks, nas):
    """Id klip B-roll yang dipakai: blok t=b, plus kolam 'pool' bila tata letak B."""
    ids = [b["id"] for b in blocks if b["t"] == "b"]
    if LAYOUT == "B": ids += nas.get("pool", [])
    return sorted(set(ids))

def main():
    key, out = sys.argv[1], sys.argv[2]; vo = sys.argv[3] if len(sys.argv) > 3 else None
    nas = json.load(open(f"{H}/naskah.json", encoding="utf-8"))[key]; blocks = nas["blocks"]
    ids = klip_broll(blocks, nas); pool = ids
    os.makedirs(J, exist_ok=True)
    json.dump({"layout": LAYOUT, "klip": len(ids), "ids": ids}, open(f"{J}/{key}_broll.json", "w"))
    if len(ids) < 2: sys.exit(f"DITOLAK sebelum ACC: B-roll {len(ids)} klip (minimal 2). Tambah blok t=b atau 'pool' di naskah.json")
    if LAYOUT not in "ABC" or len(LAYOUT) != 1: sys.exit(f"tata letak tidak dikenal: {LAYOUT}")
    if vo:
        Ts, starts = align(key, blocks, vo)
        ov = {str(i): T for i, T in enumerate(Ts) if blocks[i]["t"] in "sc"}
        json.dump(ov, open(f"{J}/{key}_dur.json", "w"))
        if LAYOUT != "B": run([sys.executable, f"{H}/mg.py", key, f"{J}/{key}_dur.json"])
    else:
        Ts = [b["dur"] for b in blocks]
    parts, cuts, t = [], [], 0.0
    for i, (b, T) in enumerate(zip(blocks, Ts)):
        p = f"{J}/{key}_s{i}.mp4"
        if b["t"] == "b" or (LAYOUT == "B" and b["t"] in "sc"):
            bid = b["id"] if b["t"] == "b" else pool[i % len(pool)]
            d = f"{J}/br_{key}{i}_{bid}"  # folder per klip: ganti klip tidak memakai file lama
            run([sys.executable, f"{R}/scripts/broll.py", "--id", str(bid), "--detik", f"{T:.3f}", "--out", d, "--seed", str(7 + i), "--geser", str(b.get("x", 0.5))])
            src = [f for f in os.listdir(d) if f.endswith(".mp4")][0]
            png = f"{J}/ov_{key}{i}.png"; (overlay_png(b["txt"], png) if b["t"] == "b" else overlay_big(b, png))
            p = f"{J}/{key}_b{i}.mp4"
            fc = (f"[0:v]scale=1080:1920,zoompan=z='min(zoom+0.0006,1.08)':d=1:s=1080x1920:fps=30[v];"
                  f"[1:v]format=rgba,fade=t=in:st=0.15:d=0.35:alpha=1[o];[v][o]overlay=0:0,trim=duration={T:.3f},format=yuv420p")
            run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", f"{d}/{src}", "-loop", "1", "-t", f"{T:.3f}", "-i", png,
                 "-filter_complex", fc, "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", p])
            cuts += [t, t + T]
        parts.append(p); t += T
    total = t
    with open(f"{J}/{key}_list.txt", "w") as f:
        for p in parts: f.write(f"file '{p}'\n")
    run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{J}/{key}_list.txt", "-c", "copy", f"{J}/{key}_video.mp4"])
    cta_start = sum(Ts[:-1])
    inputs = ["-stream_loop", "-1", "-i", MUS]; mix = []
    musvol = 0.16 if vo else 0.42
    fl = [f"[0:a]aresample=48000,volume={musvol},afade=t=in:d=1,afade=t=out:st={total-2.2:.2f}:d=2.2[mu]"]; mix.append("[mu]")
    n = 1
    if vo:
        inputs += ["-i", vo]
        fl.append(f"[{n}:a]aresample=48000,pan=stereo|c0=c0|c1=c0,apad[vo]"); mix.insert(0, "[vo]"); n += 1
    for k, ct in enumerate(sorted(set(round(c, 3) for c in cuts))):
        inputs += ["-i", WH]; dly = max(0, int((ct - 0.35) * 1000))
        fl.append(f"[{n}:a]aresample=48000,volume=0.35,adelay={dly}|{dly}[w{k}]"); mix.append(f"[w{k}]"); n += 1
    inputs += ["-i", DING]; dly = int((cta_start + 0.1) * 1000)
    fl.append(f"[{n}:a]aresample=48000,volume=0.25,adelay={dly}|{dly}[dg]"); mix.append("[dg]")
    fl.append("".join(mix) + f"amix=inputs={len(mix)}:normalize=0:duration=first,atrim=duration={total:.3f},loudnorm=I=-15:TP=-1.5:LRA=11[aout]")
    run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", *inputs, "-filter_complex", ";".join(fl), "-map", "[aout]", "-c:a", "aac", "-b:a", "160k", f"{J}/{key}_audio.m4a"])
    run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", f"{J}/{key}_video.mp4", "-i", f"{J}/{key}_audio.m4a", "-map", "0:v", "-map", "1:a",
         "-c:v", "libx264", "-preset", "medium", "-crf", "23", "-maxrate", "4M", "-bufsize", "8M", "-vf", "scale=out_range=tv,format=yuv420p", "-color_range", "tv", "-c:a", "copy", "-movflags", "+faststart", "-shortest", out])
    print(key, "durasi", round(total, 1), "MB", round(os.path.getsize(out) / 1e6, 1), "cuts", [round(c, 1) for c in cuts])

if __name__ == "__main__":
    main()
