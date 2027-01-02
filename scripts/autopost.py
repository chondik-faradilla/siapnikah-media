"""siapnikah autopost: publish the next due item in queue/ to IG Reels, FB Reels and Threads.

Secrets (GitHub repo settings): META_PAGE_TOKEN, THREADS_TOKEN
Variables: IG_USER_ID, FB_PAGE_ID, THREADS_USER_ID
Queue item (queue/<YYYY-MM-DD>-<slot>.json):
{"publish_after": "2026-11-24T11:30:00+07:00", "video_url": "...mp4", "cover_url": "...jpg",
 "caption": "...", "threads": ["text 1", "text 2"], "durasi": 120}
"durasi" (detik) wajib diisi untuk video > 90 detik.
"""
import json, os, sys, time, glob, datetime, urllib.request, urllib.parse

G = "https://graph.facebook.com/v21.0"
T = "https://graph.threads.net/v1.0"
ENV = os.environ
# Spasi/baris baru di ujung secret membuat Meta menolak token ("Malformed access token").
for _k in ("META_PAGE_TOKEN", "THREADS_TOKEN"):
    if _k in ENV:
        ENV[_k] = ENV[_k].strip()
MAKS_PERCOBAAN = 3  # item yang gagal di semua kanal dicoba lagi sampai 3 run sebelum diarsipkan


def call(url, data=None, method=None):
    body = urllib.parse.urlencode(data).encode() if data is not None else None
    req = urllib.request.Request(url, data=body, method=method or ("POST" if body else "GET"))
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"{e.code} {e.read().decode()[:500]}")


def ig_reel(item):
    tok, ig = ENV["META_PAGE_TOKEN"], ENV["IG_USER_ID"]
    d = {"media_type": "REELS", "video_url": item["video_url"], "caption": item["caption"],
         "share_to_feed": "true", "access_token": tok}
    if item.get("cover_url"):
        d["cover_url"] = item["cover_url"]
    cid = call(f"{G}/{ig}/media", d)["id"]
    for _ in range(60):
        info = call(f"{G}/{cid}?fields=status_code,status&access_token={tok}")
        st = info["status_code"]
        if st == "FINISHED":
            break
        if st == "ERROR":
            raise RuntimeError(f"IG container ERROR: {info.get('status', 'tanpa alasan')}")
        time.sleep(10)
    return call(f"{G}/{ig}/media_publish", {"creation_id": cid, "access_token": tok})["id"]


def page_token():
    """System-user token -> Page access token (needed for Page publishing)."""
    page = ENV["FB_PAGE_ID"]
    r = call(f"{G}/{page}?fields=access_token&access_token={ENV['META_PAGE_TOKEN']}")
    return r.get("access_token") or ENV["META_PAGE_TOKEN"]


def fb_video(item):
    """Video > 90 detik: /video_reels hanya menerima 3-90 detik (error 1363128), jadi lewat /videos."""
    return call(f"{G}/{ENV['FB_PAGE_ID']}/videos", {"file_url": item["video_url"], "description": item["caption"],
                                                    "access_token": page_token()})["id"]


def fb_reel(item):
    if item.get("durasi", 0) > 90:
        return fb_video(item)
    tok, page = page_token(), ENV["FB_PAGE_ID"]
    vid = call(f"{G}/{page}/video_reels", {"upload_phase": "start", "access_token": tok})["video_id"]
    req = urllib.request.Request(f"https://rupload.facebook.com/video-upload/v21.0/{vid}", method="POST",
                                 headers={"Authorization": f"OAuth {tok}", "file_url": item["video_url"]})
    with urllib.request.urlopen(req, timeout=300) as r:
        r.read()
    call(f"{G}/{page}/video_reels", {"upload_phase": "finish", "video_id": vid, "video_state": "PUBLISHED",
                                     "description": item["caption"], "access_token": tok})
    return vid


def threads_post(text):
    tok, uid = ENV["THREADS_TOKEN"], ENV["THREADS_USER_ID"]
    cid = call(f"{T}/{uid}/threads", {"media_type": "TEXT", "text": text[:500], "access_token": tok})["id"]
    time.sleep(5)
    return call(f"{T}/{uid}/threads_publish", {"creation_id": cid, "access_token": tok})["id"]


QUEUE = ENV.get("QUEUE_DIR", "queue")
POSTED = ENV.get("POSTED_DIR", "posted")


def main():
    now = datetime.datetime.now(datetime.timezone.utc)
    due = []
    for f in sorted(glob.glob(os.path.join(QUEUE, "*.json"))):
        item = json.load(open(f))
        if datetime.datetime.fromisoformat(item["publish_after"]) <= now:
            due.append((f, item))
    if not due:
        print("nothing due"); return 0
    def plan(item):
        steps = []
        if ENV.get("META_PAGE_TOKEN") and item.get("video_url"):
            # "kanal" (opsional) membatasi tujuan, mis. ["facebook"] untuk video landscape utuh
            kanal = item.get("kanal") or ["instagram", "facebook"]
            if ENV.get("IG_USER_ID") and "instagram" in kanal: steps.append(("instagram", lambda: ig_reel(item)))
            if ENV.get("FB_PAGE_ID") and "facebook" in kanal: steps.append(("facebook", lambda: fb_reel(item)))
        if ENV.get("THREADS_TOKEN") and ENV.get("THREADS_USER_ID"):
            for i, t in enumerate(item.get("threads", [])):
                steps.append((f"threads_{i}", lambda t=t: threads_post(t)))
        # kanal yang sudah tayang di run sebelumnya tidak diposting ulang
        sudah = item.get("sudah", {})
        return [s for s in steps if s[0] not in sudah]

    def archive(f, item, result):
        item["result"] = result
        item["posted_at"] = now.isoformat()
        os.makedirs(POSTED, exist_ok=True)
        json.dump(item, open(os.path.join(POSTED, os.path.basename(f)), "w"), ensure_ascii=False, indent=1)
        os.remove(f)

    # Item yang tidak bisa diposting dengan kredensial yang ada (mis. hanya teks
    # Threads padahal Threads belum terhubung) dilewati & diarsipkan supaya tidak
    # menahan antrean. Satu item yang benar-benar diposting per run.
    if not ENV.get("META_PAGE_TOKEN") and not ENV.get("THREADS_TOKEN"):
        print("no credentials configured yet; leaving queue untouched"); return 0
    f = item = None
    for cf, citem in due:
        if plan(citem):
            f, item = cf, citem
            break
        archive(cf, citem, {"skipped": "tidak ada kanal yang bisa memposting item ini (video_url kosong / kredensial belum diisi)"})
        print("skipped", cf)
    if f is None:
        print("nothing postable"); return 0
    result, failed = dict(item.get("sudah", {})), False
    steps = plan(item)
    for name, fn in steps:
        try:
            result[name] = fn(); print(name, "OK", result[name])
        except Exception as e:
            result[name] = f"ERROR: {e}"; failed = True; print(name, "FAILED", e)
    # Ada kanal yang gagal (mis. IG container ERROR sesaat, atau token bermasalah):
    # jangan diarsipkan dulu. Kanal yang sudah tayang dicatat di "sudah" dan tidak
    # diulang; kanal yang gagal dicoba lagi di run berikutnya, maksimal MAKS_PERCOBAAN kali.
    if failed:
        item["sudah"] = {k: v for k, v in result.items() if not str(v).startswith("ERROR")}
        item["percobaan_gagal"] = item.get("percobaan_gagal", 0) + 1
        item["error_terakhir"] = {k: v for k, v in result.items() if str(v).startswith("ERROR")}
        if item["percobaan_gagal"] < MAKS_PERCOBAAN:
            json.dump(item, open(f, "w"), ensure_ascii=False, indent=1)
            print(f"ada kanal gagal; item tetap di antrean (percobaan {item['percobaan_gagal']}/{MAKS_PERCOBAAN})")
            return 1
    archive(f, item, result)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
