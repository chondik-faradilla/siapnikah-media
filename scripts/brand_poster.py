"""Susun poster feed 1080x1350 dari spesifikasi JSON. Teks digambar skrip, jadi ejaannya persis naskah.

Pakai: python3 scripts/brand_poster.py spec.json hasil.jpg   (butuh Pillow)
{"brand": "3dpotret|markbro", "foto": "latar.png (opsional)",
 "geser": 80 (opsional, px foto diturunkan), "batas": 860 (opsional, px terbawah teks supaya tidak menutup objek foto),
 "judul": ["baris biasa", "*baris warna aksen", "~baris huruf sambung (hanya brand yang punya font skrip)"], "sub": "kalimat pendek",
 "poin": ["...", "x:...", "..."], "chat": [["masuk","teks","19.10"], ["keluar","teks","08.45"]]}
Awalan "x:" = tanda silang. Gagal dengan pesan bila teks tidak muat; pendekkan naskahnya, jangan kecilkan font."""
import json, pathlib, sys
from PIL import Image, ImageDraw, ImageFont

F = pathlib.Path(__file__).resolve().parent.parent / "brand-feed" / "font"
GAYA = {
    "3dpotret": dict(judul="corben-700", uk=74, skrip="pacifico-400", teks="#8E1B4D", aksen="#E0457B", latar="#FDE8EF", kartu="#FFFFFF",
                     ok="#E0457B", kaki="@3dpotret  |  3dpotret.com", kaki_bg="#8E1B4D", kaki_fg="#FFFFFF"),
    "markbro": dict(judul="montserrat-800", uk=76, teks="#0B2A57", aksen="#004AAD", latar="#EAF2FC", kartu="#FFFFFF",
                    ok="#00805F", kaki="MARKBro  |  markbro.com", kaki_bg="#004AAD", kaki_fg="#FFFFFF"),
}
L, KIRI, LEBAR = 1080, 72, 936


def font(n, s):
    return ImageFont.truetype(str(F / f"{n}.ttf"), s)


def bungkus(d, t, f, w):
    out, b = [], ""
    for k in t.split():
        if d.textlength((b + " " + k).strip(), font=f) <= w:
            b = (b + " " + k).strip()
        else:
            out.append(b); b = k
    return out + [b]


def susun(s, keluar, dasar="."):
    g = GAYA[s["brand"]]
    im = Image.new("RGB", (L, 1350), g["latar"])
    if s.get("foto"):
        im = Image.open(pathlib.Path(dasar) / s["foto"]).convert("RGB").resize((L, 1350), Image.LANCZOS)
        if s.get("geser"):  # turunkan foto; bagian atas diisi pita latar paling atas
            g0 = im.crop((0, 0, L, 8)).resize((L, s["geser"])); t = im.copy()
            im.paste(t, (0, s["geser"])); im.paste(g0, (0, 0))
    d = ImageDraw.Draw(im)
    J, S, P, K = font(g["judul"], g["uk"]), font("plus-jakarta-sans-600", 37), font("plus-jakarta-sans-600", 36), font("plus-jakarta-sans-700", 31)
    y = 96
    for b in s["judul"]:
        c = g["aksen"] if b[:1] in "*~" else g["teks"]
        f = font(g["skrip"], round(g["uk"] * 1.12)) if b.startswith("~") and g.get("skrip") else J
        b = b.lstrip("*~")
        if d.textlength(b, font=f) > LEBAR:
            sys.exit(f"Judul terlalu panjang, pecah barisnya: {b}")
        d.text((KIRI, y), b, font=f, fill=c); y += round(g["uk"] * (1.55 if f is not J else 1.22))
    y += 22
    for b in bungkus(d, s["sub"], S, LEBAR) if s.get("sub") else []:
        d.text((KIRI + 3, y), b, font=S, fill=g["teks"]); y += 52
    y += 30
    for arah, t, jam in s.get("chat", []):
        bs = bungkus(d, t, P, 600)
        w = max(max(d.textlength(b, font=P) for b in bs) + 72, 300); h = len(bs) * 50 + 86
        x = KIRI if arah == "masuk" else L - KIRI - w
        d.rounded_rectangle((x, y, x + w, y + h), 30, fill=g["kartu"] if arah == "masuk" else "#CFEFE4")
        for i, b in enumerate(bs):
            d.text((x + 36, y + 24 + i * 50), b, font=P, fill=g["teks"])
        d.text((x + w - 30, y + h - 46), jam, font=font("plus-jakarta-sans-600", 25), fill="#5B6B80", anchor="ra")
        y += h + 24
    for t in s.get("poin", []):
        silang = t.startswith("x:"); t = t[2:] if silang else t
        bs = bungkus(d, t, P, LEBAR - 170); h = len(bs) * 48 + 48
        d.rounded_rectangle((KIRI, y, L - KIRI, y + h), 28, fill=g["kartu"])
        cx, cy = KIRI + 62, y + h / 2
        d.ellipse((cx - 28, cy - 28, cx + 28, cy + 28), fill=g["aksen"] if silang and s["brand"] == "3dpotret" else "#B3372B" if silang else g["ok"])
        if silang:
            d.line((cx - 10, cy - 10, cx + 10, cy + 10), fill="white", width=6); d.line((cx - 10, cy + 10, cx + 10, cy - 10), fill="white", width=6)
        else:
            d.line((cx - 13, cy + 1, cx - 3, cy + 11, cx + 14, cy - 9), fill="white", width=6, joint="curve")
        for i, b in enumerate(bs):
            d.text((KIRI + 120, y + 22 + i * 48), b, font=P, fill=g["teks"])
        y += h + 20
    batas = s.get("batas", 1200)
    if y > batas:
        sys.exit(f"Isi terlalu panjang ({y}px, batas {batas}px): pendekkan naskah")
    w = d.textlength(g["kaki"], font=K)
    d.rounded_rectangle((540 - w / 2 - 34, 1238, 540 + w / 2 + 34, 1302), 32, fill=g["kaki_bg"])
    d.text((540, 1270), g["kaki"], font=K, fill=g["kaki_fg"], anchor="mm")
    im.save(keluar, quality=93)


if __name__ == "__main__":
    p = pathlib.Path(sys.argv[1])
    susun(json.loads(p.read_text(encoding="utf-8")), sys.argv[2], p.parent)
