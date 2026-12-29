"""Posting feed (1 gambar) / carousel (2-10 gambar) ke IG + Halaman FB brand milik sendiri.

Pakai: python3 scripts/brand_feed.py <brand> <cek|post|edit>
Antrean: brand-feed/<brand>/queue/<YYYY-MM-DD>-<pagi|sore>.json
{"publish_after": "2026-12-09T11:00:00+07:00", "media": ["brand-feed/<brand>/media/a.jpg"],
 "caption": "...", "acc": true}
Satu item per run. Tanpa "acc": true item tidak diposting. Token tidak pernah dicetak.
Pengaman: IG hanya dipakai bila username yang tertaut ke Halaman = username di BRAND."""
import datetime, json, os, pathlib, sys, time, urllib.error, urllib.parse, urllib.request

G = "https://graph.facebook.com/v21.0"
BRAND = {"3dpotret": ("1736155766641671", "3dpotret"), "markbro": ("107991544219886", "hai.markbro")}
# Halaman pemilik tautan IG bila berbeda dari Halaman tempat posting FB (@hai.markbro tertaut ke Halaman "Markbro").
IG_PAGE = {"markbro": "101048364924499"}
ROOT = pathlib.Path(__file__).resolve().parent.parent
REPO = "chondik-faradilla/siapnikah-media"
MAKS = 3       # percobaan sebelum item diarsipkan sebagai gagal
BASI_HARI = 3  # item yang lewat lebih lama dari ini tidak diposting


def call(path, post=None, **q):
    data = urllib.parse.urlencode(post).encode() if post is not None else None
    url = f"{G}/{path}" + ("?" + urllib.parse.urlencode(q) if q else "")
    try:
        with urllib.request.urlopen(urllib.request.Request(url, data=data), timeout=120) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        try:
            pesan = json.load(e)["error"]["message"]
        except Exception:
            pesan = "respons tidak terbaca"
        raise RuntimeError(f"{e.code} {pesan}") from None


def akses(brand, tok):
    page, harap = BRAND[brand]
    d = call(page, fields="name,access_token,instagram_business_account{id,username}", access_token=tok)
    ig = d.get("instagram_business_account") or {}
    print("Halaman FB:", d.get("name"), "| token halaman:", "ada" if d.get("access_token") else "TIDAK ADA")
    if brand in IG_PAGE:
        try:
            ig = call(IG_PAGE[brand], fields="instagram_business_account{id,username}",
                      access_token=tok).get("instagram_business_account") or {}
        except RuntimeError as e:
            ig = {}; print("Halaman IG tidak terbaca:", e)
    cocok = ig.get("username") == harap
    print(f"IG tertaut: {ig.get('username')} | seharusnya: {harap} |", "COCOK" if cocok else "TIDAK COCOK, IG dilewati")
    return page, d.get("access_token"), (ig["id"] if cocok else None)


def tunggu(cid, tok):
    for _ in range(40):
        s = call(cid, fields="status_code", access_token=tok).get("status_code")
        if s == "FINISHED":
            return
        if s in ("ERROR", "EXPIRED"):
            raise RuntimeError(f"IG container {s}")
        time.sleep(5)
    raise RuntimeError("IG terlalu lama memproses")


def ke_ig(ig, tok, urls, caption):
    if len(urls) == 1:
        cid = call(f"{ig}/media", {"image_url": urls[0], "caption": caption, "access_token": tok})["id"]
    else:
        anak = [call(f"{ig}/media", {"image_url": u, "is_carousel_item": "true", "access_token": tok})["id"] for u in urls]
        for a in anak:
            tunggu(a, tok)
        cid = call(f"{ig}/media", {"media_type": "CAROUSEL", "children": ",".join(anak), "caption": caption,
                                   "access_token": tok})["id"]
    tunggu(cid, tok)
    mid = call(f"{ig}/media_publish", {"creation_id": cid, "access_token": tok})["id"]
    try:
        link = call(mid, fields="permalink", access_token=tok).get("permalink")
    except RuntimeError:
        link = None
    return {"id": mid, "link": link}


def ke_fb(page, ptok, urls, caption):
    if len(urls) == 1:
        r = call(f"{page}/photos", {"url": urls[0], "caption": caption, "access_token": ptok})
        pid = r.get("post_id") or r["id"]
    else:
        foto = [call(f"{page}/photos", {"url": u, "published": "false", "access_token": ptok})["id"] for u in urls]
        isi = {"message": caption, "access_token": ptok}
        isi.update({f"attached_media[{i}]": json.dumps({"media_fbid": f}) for i, f in enumerate(foto)})
        pid = call(f"{page}/feed", isi)["id"]
    return {"id": pid, "link": f"https://www.facebook.com/{pid}"}


def edit_fb(posted, ptok):
    """Kirim ulang caption item posted/ bertanda "edit": true ke Facebook. Caption IG tidak bisa diubah lewat API."""
    kode = 0
    for f in sorted(posted.glob("*.json")):
        item = json.loads(f.read_text(encoding="utf-8"))
        if not item.get("edit"):
            continue
        fid = item["hasil"]["facebook"]["id"]
        try:
            call(fid, {"message": item["caption"], "access_token": ptok})
            isi = call(fid, fields="message", access_token=ptok).get("message", "")
            if isi.strip() != item["caption"].strip():
                raise RuntimeError("caption di Facebook belum sama")
            item.pop("edit"); f.write_text(json.dumps(item, ensure_ascii=False, indent=1), encoding="utf-8")
            print("facebook EDIT OK", f.name)
        except Exception as e:
            kode = 1; print("facebook EDIT GAGAL", f.name, e)
    return kode


def pilih(q, now):
    for f in sorted(q.glob("*.json")):
        item = json.loads(f.read_text(encoding="utf-8"))
        t = datetime.datetime.fromisoformat(item["publish_after"])
        if item.get("acc") is True and now - datetime.timedelta(days=BASI_HARI) <= t <= now:
            return f, item
    return None, None


def main():
    brand, mode = sys.argv[1], sys.argv[2]
    tok = os.environ.get("META_PAGE_TOKEN", "").strip()
    if not tok:
        print("META_PAGE_TOKEN kosong"); return 1
    page, ptok, ig = akses(brand, tok)
    if mode not in ("post", "edit"):
        return 0
    if not ptok:
        print("Tidak ada akses posting ke Halaman ini"); return 1
    dasar = ROOT / "brand-feed" / brand
    if mode == "edit":
        return edit_fb(dasar / "posted", ptok)
    now = datetime.datetime.now(datetime.timezone.utc)
    f, item = pilih(dasar / "queue", now)
    if not f:
        print("::warning::Tidak ada konten jatuh tempo yang sudah ACC"); return 0
    for m in item["media"]:
        if not (ROOT / m).is_file():
            print("Media tidak ada:", m); return 1
    sha = os.environ["GITHUB_SHA"]
    urls = [f"https://raw.githubusercontent.com/{REPO}/{sha}/{urllib.parse.quote(m)}" for m in item["media"]]
    hasil, gagal = item.setdefault("hasil", {}), {}
    tugas = [("facebook", lambda: ke_fb(page, ptok, urls, item["caption"]))]
    if ig:
        tugas.insert(0, ("instagram", lambda: ke_ig(ig, tok, urls, item["caption"])))
    for nama, fn in tugas:
        if nama in hasil:
            continue
        try:
            hasil[nama] = fn(); print(nama, "OK", hasil[nama]["link"])
        except Exception as e:
            gagal[nama] = str(e); print(nama, "GAGAL", e)
    item["gagal"] = gagal
    item["percobaan"] = item.get("percobaan", 0) + 1
    teks = json.dumps(item, ensure_ascii=False, indent=1)
    if gagal and item["percobaan"] < MAKS:
        f.write_text(teks, encoding="utf-8")
    else:
        item["posted_at"] = now.isoformat()
        (dasar / "posted" / f.name).write_text(json.dumps(item, ensure_ascii=False, indent=1), encoding="utf-8")
        f.unlink()
    return 1 if gagal else 0


if __name__ == "__main__":
    sys.exit(main())
