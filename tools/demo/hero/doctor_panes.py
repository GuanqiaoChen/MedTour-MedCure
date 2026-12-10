# Compose per-pane doctor portraits on one shared studio backdrop tone.
import numpy as np, sys
from PIL import Image, ImageFilter
SRC = 'C:/Users/chen/AppData/Local/Temp/claude/s/961340362077/scratchpad/team/'
OUT = 'C:/Users/chen/AppData/Local/Temp/claude/s/961340362077/scratchpad/team2/'
TARGET = np.array([234, 238, 243], float)  # cool light-gray backdrop

def load_graded(name):
    im = np.asarray(Image.open(SRC + name + '.jpg').convert('RGB')).astype(float)
    h, w, _ = im.shape
    # backdrop sample: top corners
    s = np.concatenate([im[20:h//6, 20:w//8].reshape(-1, 3), im[20:h//6, -w//8:-20].reshape(-1, 3)])
    bg = np.median(s, 0)
    g = TARGET / bg
    out = np.clip(im * g, 0, 255)
    return out

def compose(name, W, H, cx, top, head_frac, crop_top=0.0, crop_h=0.62, out=None):
    """Place portrait so the crop region [crop_top, crop_top+crop_h] of the source height fills
    head_frac*H ... scaled to H, horizontally centred at cx*W; extend backdrop sideways."""
    im = load_graded(name)
    h, w, _ = im.shape
    y0 = int(crop_top * h); y1 = int((crop_top + crop_h) * h)
    sub = im[y0:y1]
    sh = H - int(top * H)
    scale = sh / sub.shape[0]
    sw = int(sub.shape[1] * scale)
    p = np.asarray(Image.fromarray(sub.astype(np.uint8)).resize((sw, sh), Image.LANCZOS)).astype(float)
    canvas = np.zeros((H, W, 3), float)
    # per-row backdrop colour from the portrait's outer columns, extended to full canvas
    edgeL = np.median(p[:, 5:max(6, sw // 14)], 1); edgeR = np.median(p[:, -max(6, sw // 14):-5], 1)
    rowc = (edgeL + edgeR) / 2
    rowc = np.asarray(Image.fromarray(rowc[None].astype(np.uint8)).resize((sh, 1), Image.BILINEAR).filter(ImageFilter.GaussianBlur(8))).astype(float)[0]
    oy = H - sh
    top_col = rowc[0]
    canvas[:] = top_col
    canvas[oy:] = rowc[:, None, :]
    x0 = int(cx * W - sw / 2)
    # feathered horizontal mask
    f = max(20, sw // 8)
    m = np.ones(sw)
    ramp = np.linspace(0, 1, f) ** 1.5
    m[:f] = ramp; m[-f:] = ramp[::-1]
    a0, a1 = max(0, x0), min(W, x0 + sw)
    seg = p[:, a0 - x0:a1 - x0]; mm = m[a0 - x0:a1 - x0][None, :, None]
    canvas[oy:, a0:a1] = seg * mm + canvas[oy:, a0:a1] * (1 - mm)
    if oy > 0:  # blend top seam
        k = min(30, sh // 10)
        r = np.linspace(0, 1, k)[:, None, None]
        canvas[oy:oy + k, a0:a1] = canvas[oy:oy + k, a0:a1] * r + top_col * (1 - r)
    # very light grain so the extended backdrop is not flat
    rng = np.random.default_rng(3)
    canvas += rng.normal(0, 1.2, canvas.shape)
    Image.fromarray(np.clip(canvas, 0, 255).astype(np.uint8)).save(OUT + out, quality=90)
    print(out, W, H)

# p0: wide top band (594x308 at desktop, x2) -- man with glasses on the right
compose('15962798', 1188, 616, cx=0.80, top=0.0, head_frac=0, crop_top=0.02, crop_h=0.52, out='doc-p0.jpg')
# p1: lower-left band (535x238, x2) -- visible area is its left ~42%
compose('27666709', 1070, 476, cx=0.22, top=0.0, head_frac=0, crop_top=0.03, crop_h=0.46, out='doc-p1.jpg')
# p2: lower-right corner (265x253, x2)
compose('15641080', 560, 535, cx=0.55, top=0.0, head_frac=0, crop_top=0.03, crop_h=0.52, out='doc-p2.jpg')
# p3: circle (senior)
compose('38618415', 640, 640, cx=0.5, top=0.0, head_frac=0, crop_top=0.0, crop_h=0.56, out='doc-p3.jpg')
