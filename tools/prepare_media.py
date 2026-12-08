"""Copy / convert the provided assets into site/public.

Images are used exactly as provided (no retouching). Stock comps keep their
original files so they can be swapped for licensed versions with the same name.
"""
import os, shutil, subprocess, sys
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, "Assets")
PUB = os.path.join(ROOT, "site", "public")
FF = sys.argv[1] if len(sys.argv) > 1 else "ffmpeg"

def d(*p):
    path = os.path.join(PUB, *p)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    return path

# ---- photos -------------------------------------------------------------
img_map = {
    "gettyimages-186481323-170667a.jpg": "surgeons.jpg",
    "gettyimages-2171283520-170667a.jpg": "doctors-consult.jpg",
    "gettyimages-1072723454-170667a.jpg": "pharmacy.jpg",
    "gettyimages-1179734536-170667a.jpg": "nurses-station.jpg",
    "gettyimages-1341796438-170667a.jpg": "hospital-lobby.jpg",
    "gettyimages-1442721498-170667a.jpg": "operating-room.jpg",
    "gettyimages-2171747887-170667a.jpg": "mri.jpg",
    "gettyimages-2172749494-170667a.jpg": "radiology-review.jpg",
    "gettyimages-2210047159-170667a.jpg": "nurse-station-2.jpg",
    "gettyimages-2227829054-170667a.jpg": "ward.jpg",
    "gettyimages-487685025-170667a.jpg": "patient-care.jpg",
}
for src, dst in img_map.items():
    shutil.copyfile(os.path.join(A, src), d("media", "img", dst))

scenery = {
    "photo-1599725807919-852b092f3f86.avif": "guilin-pagodas-night",
    "photo-1690420980359-3b5f634eb570.avif": "guilin-pagodas-dusk",
    "photo-1750610133141-c5cd9da6bfc7.avif": "li-river",
}
for src, name in scenery.items():
    im = Image.open(os.path.join(A, src)).convert("RGB")
    shutil.copyfile(os.path.join(A, src), d("media", "img", name + ".avif"))
    im.save(d("media", "img", name + ".jpg"), quality=86)

# city photos (VCG preview comps: swap in the licensed files under the same names)
city = {
    "VCG211556918197.jpg": "beijing-forbidden-city.jpg",
    "VCG211586832487.jpg": "shanghai-skyline-dusk.jpg",
    "VCG211374192447.jpg": "shanghai-lujiazui-fog.jpg",
    "VCG211569303104.jpg": "shanghai-bund-night.jpg",
    "VCG211455306082.jpg": "shenzhen-skyline-dusk.jpg",
}
for src, dst in city.items():
    shutil.copyfile(os.path.join(A, src), d("media", "img", dst))

# polaroid squares (centre-weighted crops)
def square(name, out, focus=(0.5, 0.5), size=320):
    im = Image.open(d("media", "img", name + ".jpg"))
    w, h = im.size
    s = min(w, h)
    cx, cy = int(w * focus[0]), int(h * focus[1])
    left = max(0, min(w - s, cx - s // 2)); top = max(0, min(h - s, cy - s // 2))
    im.crop((left, top, left + s, top + s)).resize((size, size), Image.LANCZOS).save(d("media", "polaroids", out), quality=86)

square("guilin-pagodas-night", "guilin.jpg", (0.5, 0.42))
square("li-river", "li-river.jpg", (0.42, 0.5))
square("guilin-pagodas-dusk", "yangshuo.jpg", (0.5, 0.45))
square("beijing-forbidden-city", "beijing.jpg", (0.66, 0.5))
square("shanghai-skyline-dusk", "shanghai.jpg", (0.5, 0.5))
square("shenzhen-skyline-dusk", "shenzhen.jpg", (0.53, 0.5))

# ---- video ---------------------------------------------------------------
videos = {
    "gettyimages-1398630199-640_adpp.mp4": "hero",
    "4233071025-preview.mp4": "skyline",
    "video_preview_h264.mp4": "city-night",
}
for src, name in videos.items():
    out = d("media", "video", name + ".mp4")
    subprocess.run([FF, "-v", "error", "-y", "-i", os.path.join(A, src), "-c", "copy", "-an", "-movflags", "+faststart", out], check=True)
    subprocess.run([FF, "-v", "error", "-y", "-ss", "1", "-i", out, "-frames:v", "1", "-q:v", "3", d("media", "video", name + "-poster.jpg")], check=True)

# ---- 3D -----------------------------------------------------------------
for f in ("pagoda_chunks.bin",):
    shutil.copyfile(os.path.join(ROOT, "build", "pagoda", f), d("media", "3d", f))

# ---- fonts ---------------------------------------------------------------
gf = os.path.join(ROOT, "site", "node_modules", "geist", "dist", "fonts")
for sub, f in (("geist-sans", "Geist-Variable.woff2"), ("geist-mono", "GeistMono-Variable.woff2"), ("geist-pixel", "GeistPixel-Square.woff2")):
    shutil.copyfile(os.path.join(gf, sub, f), d("fonts", f))

# ---- logo ------------------------------------------------------------------
logo_src = os.path.join(os.path.dirname(ROOT), "Bora", "logo", "logo", "Bora_Closed_03_Final.svg")
svg = open(logo_src, encoding="utf8").read()
svg = svg.replace("<title>Bora Closed 03</title>", "")
open(d("brand", "logo.svg"), "w", encoding="utf8").write(svg)
open(d("brand", "logo-white.svg"), "w", encoding="utf8").write(svg.replace('fill="#000000"', 'fill="#ffffff"'))
# favicon
open(d("favicon.svg"), "w", encoding="utf8").write(svg)
print("media ready")
