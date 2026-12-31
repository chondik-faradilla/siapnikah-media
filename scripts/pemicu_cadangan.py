"""Pemicu cadangan untuk brand-feed.yml (3DPotret, MARKBro) dan sunnahfit-autopost.yml.

Dipanggil tiap 15 menit oleh wp-cron.yml karena jadwal GitHub sering telat berjam-jam.
Hanya memicu bila ada item jatuh tempo, tidak ada run yang masih jalan/antre, dan run
terakhir tidak gagal dalam JEDA_GAGAL jam terakhir (supaya 3 percobaan tidak habis sekaligus).
Pakai: python3 scripts/pemicu_cadangan.py [--uji]   (--uji = hanya menampilkan)"""
import datetime, glob, json, os, subprocess, sys

REPO = os.environ.get("REPO", "chondik-faradilla/siapnikah-media")
JEDA_GAGAL = 2   # jam
BASI_HARI = 3    # sama dengan scripts/brand_feed.py
UTC = datetime.timezone.utc
ALUR = [
    ("brand-feed.yml", ["brand-feed/3dpotret/queue", "brand-feed/markbro/queue"], True,
     ["-f", "inputs[mode]=post", "-f", "inputs[brand]=semua"]),
    ("sunnahfit-autopost.yml", ["sunnahfit/queue"], False, ["-f", "inputs[mode]=post"]),
]


def waktu(s):
    return datetime.datetime.fromisoformat(s.replace("Z", "+00:00"))


def jatuh_tempo(folder, wajib_acc, now):
    n = 0
    for d in folder:
        for f in glob.glob(os.path.join(d, "*.json")):
            with open(f, encoding="utf-8") as h:
                item = json.load(h)
            t = waktu(item["publish_after"])
            if t > now:
                continue
            if wajib_acc and (item.get("acc") is not True or t < now - datetime.timedelta(days=BASI_HARI)):
                continue
            n += 1
    return n


def boleh(runs, now):
    if any(r["status"] != "completed" for r in runs):
        return False
    if runs and runs[0]["conclusion"] == "failure":
        return now - waktu(runs[0]["updated_at"]) >= datetime.timedelta(hours=JEDA_GAGAL)
    return True


def gh(*a):
    return subprocess.run(["gh", "api", *a], check=True, capture_output=True, text=True).stdout


def main():
    now, uji = datetime.datetime.now(UTC), "--uji" in sys.argv
    for alur, folder, acc, isi in ALUR:
        try:
            n = jatuh_tempo(folder, acc, now)
            if not n:
                continue
            dasar = f"repos/{REPO}/actions/workflows/{alur}"
            if not boleh(json.loads(gh(f"{dasar}/runs?per_page=5"))["workflow_runs"], now):
                print(f"{alur}: {n} jatuh tempo, menunggu run lain / jeda gagal"); continue
            if not uji:
                gh("-X", "POST", f"{dasar}/dispatches", "-f", "ref=main", *isi)
            print(f"{now:%FT%TZ} {alur} {'AKAN dipicu' if uji else 'dipicu'} ({n} item jatuh tempo)")
        except Exception as e:  # satu alur rusak tidak boleh mematikan penjaga posting
            print(f"{alur}: pemicu cadangan gagal: {e}")


if __name__ == "__main__":
    main()
