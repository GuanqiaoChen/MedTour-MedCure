"""Place an AI-generated team photo on the right of a wide grey canvas for the home hero.

The left part stays plain grey so the search box never covers a face.
Usage: python tools/demo/compose_hero.py [candidate]   (default 4f: team-4 after fix_hero_faces.py)
"""
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
k = sys.argv[1] if len(sys.argv) > 1 else "4f"
team = Image.open(ROOT / f"tools/demo/.cache/hero/team-{k}.jpg").convert("RGB")
team = team.crop((6, 0, team.width, team.height))  # drop the darkest vignette columns
W, H = 1920, 560
team = team.resize((round(team.width * H / team.height), H), Image.LANCZOS)
x0 = W - team.width  # flush right: the photo bleeds off the right edge, so there is only one seam

# Left background: each row takes the median colour of the empty strip left of the people, smoothed vertically.
EMPTY = 100  # px of plain background at the photo's left (scaled)
strip = team.crop((0, 0, EMPTY, H))
rows = [tuple(sorted(px[c] for px in [strip.getpixel((x, y)) for x in range(EMPTY)])[EMPTY // 2] for c in range(3)) for y in range(H)]
col = Image.new("RGB", (1, H))
col.putdata(rows)
col = col.resize((1, H // 8), Image.BOX).resize((1, H), Image.BICUBIC)
canvas = Image.new("RGB", (W, H))
canvas.paste(col.resize((x0 + EMPTY, H)), (0, 0))

# Feather the photo's left edge into the background across the empty strip.
mask = Image.new("L", team.size, 255)
for x in range(EMPTY):
    mask.paste(round(255 * (x / EMPTY) ** 1.5), (x, 0, x + 1, H))
canvas.paste(team, (x0, 0), mask)
out = ROOT / "public/demo/hero/hero.jpg"
canvas.save(out, quality=86, optimize=True, progressive=True)
print("wrote", out.relative_to(ROOT), canvas.size, "team", team.size)
