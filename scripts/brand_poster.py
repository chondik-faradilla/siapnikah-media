"""Susun poster feed 1080x1350 dari spesifikasi JSON. Teks digambar skrip, jadi ejaannya persis naskah.

Pakai: python3 scripts/brand_poster.py spec.json hasil.jpg   (butuh Pillow)
{"brand": "3dpotret|markbro", "foto": "latar.png (opsional)",
 "geser": 80 (opsional, px foto diturunkan), "batas": 860 (opsional, px terbawah teks supaya tidak menutup objek foto),
 "judul": ["baris biasa", "*baris warna aksen", "~baris miring"], "sub": "kalimat pendek",
 "poin": ["...", "x:...", "..."], "chat": [["masuk","teks","19.10"], ["keluar","teks","08.45"]]}
Awalan "x:" = tanda silang. Gagal dengan pesan bila teks tidak muat; pendekkan naskahnya, jangan kecilkan font."""
import json, pathlib, sys
from PIL import Image, ImageDraw, ImageFont

F = pathlib.Path(__file__).resolve().parent.parent / "brand-feed" / "font"
GAYA = {
    "3dpotret": dict(judul="dm-serif-400", miring="dm-serif-400i", uk=92, teks="#5A1030", aksen="#D4588C", latar="#F7EEE9",
                     awan="#FBD3E1", kartu="#F6DDF2", ok="#D4588C", kaki_fg="#8B1A4A", wa="0812-5292-5961"),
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
        b = b.lstrip("*~")
        if d.textlength(b, font=J) > LEBAR:
            sys.exit(f"Judul terlalu panjang, pecah barisnya: {b}")
        d.text((KIRI, y), b, font=J, fill=c); y += round(g["uk"] * 1.18)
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


def _ikon(d, x, y, jenis, c):
    """Ikon footer sederhana 34px, digambar sendiri supaya tajam."""
    if jenis == "yt":
        d.rounded_rectangle((x, y + 4, x + 38, y + 30), 8, outline=c, width=3); d.polygon([(x + 15, y + 10), (x + 15, y + 24), (x + 26, y + 17)], fill=c)
    elif jenis == "ig":
        d.rounded_rectangle((x + 2, y, x + 36, y + 34), 10, outline=c, width=3); d.ellipse((x + 11, y + 9, x + 27, y + 25), outline=c, width=3); d.ellipse((x + 26, y + 5, x + 31, y + 10), fill=c)
    elif jenis == "web":
        d.ellipse((x + 2, y, x + 36, y + 34), outline=c, width=3); d.ellipse((x + 11, y, x + 27, y + 34), outline=c, width=2); d.line((x + 2, y + 17, x + 36, y + 17), fill=c, width=2)
    else:  # wa
        d.ellipse((x + 2, y, x + 36, y + 34), outline=c, width=3); d.polygon([(x + 5, y + 36), (x + 8, y + 26), (x + 15, y + 31)], fill=c)
        d.arc((x + 11, y + 8, x + 29, y + 26), 20, 150, fill=c, width=4)


def _rgb(h, k=1.0, putih=0.0):
    c = [int(h[i:i + 2], 16) for i in (1, 3, 5)]
    return tuple(round(min(255, v * k) * (1 - putih) + 255 * putih) for v in c)


def timbul(im, gambar, warna, tebal=12):
    """Balon timbul 3D: bayangan lembut, sisi bawah lebih gelap, badan bergradasi, kilau di atas.
    `gambar(d)` menggambar bentuk balon berwarna putih pada kanvas topeng."""
    from PIL import ImageChops, ImageFilter
    m = Image.new("L", im.size, 0); gambar(ImageDraw.Draw(m))
    geser = lambda t, dy: ImageChops.offset(t, 0, dy)
    bay = geser(m, tebal + 16).filter(ImageFilter.GaussianBlur(18)).point(lambda v: v * 0.42)
    im.paste(_rgb("#5A1030"), (0, 0), bay)                       # bayangan jatuh
    im.paste(_rgb(warna, 0.74), (0, 0), geser(m, tebal))         # sisi bawah (tebal balon)
    x0, y0, x1, y1 = m.getbbox(); t = y1 - y0
    grad = Image.new("RGB", im.size, _rgb(warna))
    gd = ImageDraw.Draw(grad)
    for i in range(t):                                           # atas lebih terang, bawah warna asli
        k = max(0.0, 0.34 * (1 - i / (t * 0.75)))
        gd.line((x0, y0 + i, x1, y0 + i), fill=_rgb(warna, 1, k))
    im.paste(grad, (0, 0), m)
    dalam = m.filter(ImageFilter.MinFilter(21))                  # kilau: bentuk mengecil, hanya bagian atas
    pot = Image.new("L", im.size, 0); ImageDraw.Draw(pot).rectangle((x0, y0, x1, y0 + t * 0.42), fill=255)
    kilau = ImageChops.multiply(dalam, pot).filter(ImageFilter.GaussianBlur(9)).point(lambda v: v * 0.5)
    im.paste((255, 255, 255), (0, 0), kilau)
    tepi = ImageChops.subtract(m, geser(m, -5)).filter(ImageFilter.GaussianBlur(3)).point(lambda v: v * 0.35)
    im.paste(_rgb(warna, 0.8), (0, 0), tepi)                     # bayangan dalam di tepi bawah


def susun_balon(s, keluar, dasar="."):
    """Gaya 3DPotret: latar krem, logo tengah atas, judul di balon pink timbul (3D), footer 4 kontak."""
    g = GAYA["3dpotret"]; A = F.parent / "3dpotret" / "aset"
    foto = Image.open(pathlib.Path(dasar) / s["foto"]).convert("RGB") if s.get("foto") else None
    latar = foto.getpixel((12, 12)) if foto else g["latar"]     # samakan latar dengan latar gambar, supaya tanpa sambungan
    im = Image.new("RGB", (L, 1350), latar)
    d = ImageDraw.Draw(im)
    logo = next((A / n for n in ("logo.png", "logo-sementara.png") if (A / n).is_file()), None)
    y = 44
    if logo:
        lg = Image.open(logo).convert("RGBA"); t = 150 / lg.height
        lg = lg.resize((round(lg.width * t), 150), Image.LANCZOS); im.paste(lg, (540 - lg.width // 2, 30), lg); y = 218
    P, S = font("plus-jakarta-sans-600", 36), font("plus-jakarta-sans-600", 37)
    baris = []
    for b in s["judul"]:
        jenis = b[:1] if b[:1] in "*~" else ""
        b = b.lstrip("*~"); uk = g["uk"] if jenis != "~" else round(g["uk"] * .74)
        f = font(g["miring"] if jenis == "~" else g["judul"], uk)
        w = d.textlength(b, font=f)
        if w > LEBAR - 90:
            sys.exit(f"Judul terlalu panjang, pecah barisnya: {b}")
        h = round(uk * 1.42); baris.append((jenis, b, f, uk, 540 - w / 2 - 54, 540 + w / 2 + 54, y, h)); y += h + 4
    if foto and len(baris) > 2:
        sys.exit("Slide bergambar: judul maksimal 2 baris supaya karakter tetap besar")
    if foto:   # karakter dipaskan UTUH di bawah teks: kepala tidak boleh tertutup balon judul
        from PIL import ImageChops
        beda = ImageChops.difference(foto, Image.new("RGB", foto.size, latar)).convert("L").point(lambda v: 255 if v > 26 else 0)
        kotak = beda.getbbox() or (0, 0) + foto.size
        kotak = (max(0, kotak[0] - 40), max(0, kotak[1] - 40), min(foto.width, kotak[2] + 40), min(foto.height, kotak[3] + 40))
        sub = len(bungkus(d, s["sub"], S, LEBAR - 60)) if s.get("sub") else 0
        atas = y + 6 + (44 + 52 * sub if sub else 0); ruang = 1268 - atas
        obj = foto.crop(kotak); k = min(ruang / obj.height, (L - 40) / obj.width)
        if k * obj.height < 420:
            sys.exit("Ruang untuk karakter terlalu sempit: kurangi baris judul atau sub")
        obj = obj.resize((round(obj.width * k), round(obj.height * k)), Image.LANCZOS)
        from PIL import ImageFilter
        tepi = Image.new("L", obj.size, 0); ImageDraw.Draw(tepi).rectangle((34, 34, obj.width - 34, obj.height - 34), fill=255)
        im.paste(obj, (540 - obj.width // 2, 1268 - obj.height), tepi.filter(ImageFilter.GaussianBlur(16)))   # tepi dilembutkan
    for jenis, b, f, uk, x0, x1, yy, h in baris:                  # balon dulu (atas ke bawah), teks setelahnya
        def bentuk(m, x0=x0, x1=x1, yy=yy, h=h, jenis=jenis):
            m.rounded_rectangle((x0, yy, x1, yy + h), h // 2, fill=255)
            if jenis == "":
                for k in (.2, .5, .8):
                    cx = x0 + (x1 - x0) * k; m.ellipse((cx - 74, yy - 24, cx + 74, yy + 64), fill=255)
        timbul(im, bentuk, {"": g["awan"], "*": g["aksen"], "~": "#FFFFFF"}[jenis], 12 if jenis != "~" else 8)
    for jenis, b, f, uk, x0, x1, yy, h in baris:
        if jenis == "*":
            d.text((540, yy + h / 2 - uk * .06 + 4), b, font=f, fill=_rgb(g["aksen"], 0.66), anchor="mm")  # bayangan huruf
        d.text((540, yy + h / 2 - uk * .06), b, font=f, fill="#FFFFFF" if jenis == "*" else g["teks"], anchor="mm")
    y += 44
    for b in bungkus(d, s["sub"], S, LEBAR - 60) if s.get("sub") else []:
        d.text((540, y), b, font=S, fill=g["teks"], anchor="ma"); y += 52
    y += 26
    for t in s.get("poin", []):
        silang = t.startswith("x:"); t = t[2:] if silang else t
        bs = bungkus(d, t, P, LEBAR - 190); h = len(bs) * 48 + 52
        timbul(im, lambda m, y=y, h=h: m.rounded_rectangle((KIRI, y, L - KIRI, y + h), min(h // 2, 56), fill=255), g["kartu"], 9)
        cx, cy = KIRI + 66, y + h / 2
        timbul(im, lambda m, cx=cx, cy=cy: m.ellipse((cx - 30, cy - 30, cx + 30, cy + 30), fill=255), "#8B1A4A" if silang else g["ok"], 5)
        if silang:
            d.line((cx - 10, cy - 10, cx + 10, cy + 10), fill="white", width=6); d.line((cx - 10, cy + 10, cx + 10, cy - 10), fill="white", width=6)
        else:
            d.line((cx - 13, cy + 1, cx - 3, cy + 11, cx + 14, cy - 9), fill="white", width=6, joint="curve")
        for i, b in enumerate(bs):
            d.text((KIRI + 126, y + 24 + i * 48), b, font=P, fill=g["teks"])
        y += h + 30
    batas = s.get("batas", 1215)
    if y > batas:
        sys.exit(f"Isi terlalu panjang ({y}px, batas {batas}px): pendekkan naskah")
    K = font("plus-jakarta-sans-700", 25)
    isi = [("yt", "cetakan kaki bayi murah"), ("ig", "3dpotret"), ("web", "3dpotret.com"), ("wa", g["wa"])]
    lebar = [46 + d.textlength(t, font=K) for _, t in isi]; sela = (L - 80 - sum(lebar)) / 3; x = 40
    d.rectangle((0, 1262, L, 1350), fill=latar)
    for (j, t), w in zip(isi, lebar):
        _ikon(d, x, 1289, j, g["kaki_fg"]); d.text((x + 48, 1306), t, font=K, fill=g["kaki_fg"], anchor="lm"); x += w + sela
    im.save(keluar, quality=93)

if __name__ == "__main__":
    p = pathlib.Path(sys.argv[1])
    spek = json.loads(p.read_text(encoding="utf-8"))
    (susun_balon if spek["brand"] == "3dpotret" else susun)(spek, sys.argv[2], p.parent)
