#!/usr/bin/env python3
"""Tata letak video siapnikah mulai 11 Des 2026: A (sekarang), B (B-roll penuh layar + teks besar), C (teks besar di tengah, tanpa karakter).
Aturan: tata letak yang sama tidak boleh dua video berturut-turut; B dan C baru dipakai setelah Chondik menyetujui contohnya
(tata-letak.json -> "disetujui"). Selama hanya A yang disetujui, A terpaksa berulang (ditandai "terpaksa": true di riwayat).
  python scripts/tata_letak.py pilih <video>      # mis. 2026-12-11-a ; mencatat pilihan, cetak A|B|C
  python scripts/tata_letak.py setuju B C         # setelah Chondik menyetujui
"""
import json, os, sys
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), "tata-letak.json")
URUT = "ABC"

def baca():
    try: return json.load(open(P, encoding="utf-8"))
    except FileNotFoundError: return {"disetujui": ["A"], "riwayat": []}

def pilih(video, s=None):
    s = s or baca(); ok = [x for x in URUT if x in s["disetujui"]]
    for r in s["riwayat"]:
        if r["video"] == video: return r["layout"]  # sudah dipilih: tetap
    last = s["riwayat"][-1]["layout"] if s["riwayat"] else None
    putar = [URUT[(URUT.index(last) + k) % 3] for k in range(1, 4)] if last else list(URUT)
    cand = [x for x in putar if x in ok and x != last]
    lay = cand[0] if cand else (last or "A")
    s["riwayat"].append({"video": video, "layout": lay, **({"terpaksa": True} if lay == last else {})})
    return lay

if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["pilih"]:
        s = baca(); l = pilih(a[1], s); json.dump(s, open(P, "w", encoding="utf-8"), indent=1); print(l)
    elif a[:1] == ["setuju"]:
        s = baca(); s["disetujui"] = sorted(set(s["disetujui"]) | set(a[1:])); json.dump(s, open(P, "w", encoding="utf-8"), indent=1); print(s["disetujui"])
    else: sys.exit(__doc__)
