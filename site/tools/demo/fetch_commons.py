"""Download freely licensed city and attraction photos from Wikimedia Commons and record their credits.

Only files under CC BY, CC BY-SA, CC0 or public domain are used. Credits go to src/data/cn/generated/credits.json
and are shown on the site's image credits page.
Usage: python tools/demo/fetch_commons.py
"""
import json, re, time, urllib.error, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
UA = "MedTourDemoSiteBuilder/0.1 (static site image credits)"
CITIES = json.loads((ROOT / "src/data/cn/cities.json").read_text(encoding="utf-8"))
OUT = ROOT / "public/demo/places"
OUT.mkdir(parents=True, exist_ok=True)
CRED_FILE = ROOT / "src/data/cn/generated/credits.json"
credits = json.loads(CRED_FILE.read_text(encoding="utf-8")) if CRED_FILE.exists() else {}
MAIN = {"guangzhou": "Guangzhou skyline Zhujiang New Town", "hangzhou": "Hangzhou skyline", "suzhou": "Jinji Lake Suzhou skyline",
        "xian": "Xi'an Bell Tower", "boao": "Boao Hainan", "sanya": "Sanya Bay", "harbin": "Harbin skyline"}

# Better queries for keys whose first match was off-topic (a ticket, a sign, a metro platform).
QUERY = {"boao-3": "Boao Hainan beach", "shenzhen-3": "Dameisha beach", "shenzhen-1": "Shenzhen Bay Park", "nanning-2": "Nanning park lake",
         "nanjing-1": "Sun Yat-sen Mausoleum", "kunming-main": "intitle:Kunming skyline", "beijing-3": "Temple of Heaven Hall of Prayer",
         "fuzhou-3": "Fuzhou West Lake", "urumqi-3": "Heavenly Lake Tianshan", "boao-2": "Wanquan River Qionghai",
         "shenyang-1": "Shenyang Imperial Palace", "xiamen-3": "Xiamen University", "sanya-main": "Sanya", "nanning-main": "intitle:Nanning skyline", "haikou-main": "intitle:Haikou skyline",
         "changsha-main": "intitle:Changsha Xiang River", "wuhan-main": "Wuhan Yangtze skyline"}
SKIP = {"File:HN QH Boao Jade Belt beach.jpg", "File:Nanning-location-MAP-in-Guangxi-Region-China.jpg", "File:20240729 Sign of Badaguan Modern Architectures.jpg"}

def get(url, tries=5):
    # Back off on HTTP 429, honoring Retry-After, so the script stays within Wikimedia's rate limits.
    for n in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code != 429 or n == tries - 1:
                raise
            wait = int(e.headers.get("Retry-After") or 0) or 30 * (n + 1)
            print("  429, waiting", wait, "s", flush=True)
            time.sleep(wait)

def clean(html):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", html or "")).strip()

def search(q):
    params = {"action": "query", "format": "json", "generator": "search", "gsrsearch": f"{q} filetype:bitmap", "gsrnamespace": 6, "gsrlimit": 12,
              "prop": "imageinfo", "iiprop": "url|extmetadata|size", "iiurlwidth": 960}
    data = json.loads(get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)))
    pages = sorted(data.get("query", {}).get("pages", {}).values(), key=lambda p: p.get("index", 99))
    for p in pages:
        ii = (p.get("imageinfo") or [{}])[0]
        meta = ii.get("extmetadata", {})
        lic = meta.get("LicenseShortName", {}).get("value", "")
        if not re.search(r"CC BY|CC-BY|CC0|Public domain", lic, re.I):
            continue
        ratio = ii.get("width", 0) / max(ii.get("height", 1), 1)
        if ii.get("width", 0) < 1000 or not 1.25 <= ratio <= 1.95:
            continue
        if p["title"] in SKIP:
            continue
        return {"title": p["title"], "thumb": ii["thumburl"], "page": ii["descriptionurl"], "license": lic,
                "artist": clean(meta.get("Artist", {}).get("value", "")) or "Unknown", "licenseUrl": meta.get("LicenseUrl", {}).get("value", "")}
    return None

jobs = []
for c in CITIES:
    if not c.get("photo"):
        jobs.append((f"{c['slug']}-main", MAIN.get(c["slug"], f"{c['name']} skyline")))
    for k, a in enumerate(c["attractions"][:3], 1):
        jobs.append((f"{c['slug']}-{k}", a[2] if len(a) > 2 else a[0]))
import sys
REDO = set(sys.argv[1:])
for key, q in jobs:
    out = OUT / f"{key}.jpg"
    q = QUERY.get(key, q)
    if out.exists() and key in credits and key not in REDO:
        continue
    try:
        hit = search(q)
        if not hit:
            print("no result", key, q, flush=True); continue
        out.write_bytes(get(hit["thumb"]))
        credits[key] = {**hit, "query": q, "file": f"/demo/places/{key}.jpg"}
        CRED_FILE.write_text(json.dumps(credits, ensure_ascii=False, indent=1), encoding="utf-8")
        print("ok", key, hit["title"], hit["license"], flush=True)
    except Exception as e:
        print("error", key, e, flush=True)
    time.sleep(4)
CRED_FILE.write_text(json.dumps(credits, ensure_ascii=False, indent=1), encoding="utf-8")
print(len(credits), "credits")
