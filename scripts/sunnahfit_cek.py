"""SunnahFit: cek akses token ke Halaman FB SunnahFit dan akun IG yang tertaut.
Menulis IG_USER_ID ke $GITHUB_ENV bila ditemukan. Tidak mencetak token."""
import json, os, sys, urllib.request, urllib.error
G = "https://graph.facebook.com/v21.0"
tok, page = os.environ.get("META_PAGE_TOKEN", "").strip(), os.environ["FB_PAGE_ID"]
if not tok:
    print("META_PAGE_TOKEN kosong"); sys.exit(1)
try:
    with urllib.request.urlopen(f"{G}/{page}?fields=name,instagram_business_account{{id,username}}&access_token={tok}", timeout=60) as r:
        d = json.loads(r.read().decode())
except urllib.error.HTTPError as e:
    print("GAGAL akses halaman:", e.code, e.read().decode()[:400]); sys.exit(1)
print("Halaman:", d.get("name"))
ig = d.get("instagram_business_account")
if not ig:
    print("IG belum tertaut ke halaman ini (atau token tidak punya izin instagram)"); sys.exit(2 if os.environ.get("BUTUH_IG") else 0)
print("IG:", ig.get("username"), ig.get("id"))
if os.environ.get("GITHUB_ENV"):
    open(os.environ["GITHUB_ENV"], "a").write(f"IG_USER_ID={ig['id']}\n")
