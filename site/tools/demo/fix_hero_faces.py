"""Re-render the four faces of the home hero team photo so they look natural and distinct.

Each face is cropped from .cache/hero/team-4.jpg, enlarged to 512 px, re-rendered with img2img and its own description
(age, face shape, expression), then blended back through a feathered oval. Hair, clothes, pose and background stay as they are.
Model: Realistic Vision 5.1 with the sd-vae-ft-mse VAE (as gen_images.py), on a local GPU.

Usage:
  python tools/demo/fix_hero_faces.py sheet           # candidates per face -> .cache/hero/faces-sheet.jpg
  python tools/demo/fix_hero_faces.py apply S0 S1 S2 S3   # chosen seeds -> .cache/hero/team-4f.jpg
Then: python tools/demo/compose_hero.py 4f
"""
import sys
from pathlib import Path
import torch
from PIL import Image, ImageDraw, ImageFilter
from diffusers import StableDiffusionImg2ImgPipeline, AutoencoderKL, DPMSolverMultistepScheduler

HERE = Path(__file__).resolve().parent
SRC = HERE / ".cache/hero/team-4.jpg"
COMMON = ("RAW photo, close-up portrait, studio lighting, plain grey background, sharp focus, natural skin texture, "
          "realistic eyes with catchlights, symmetrical natural face, 85mm lens")
# (centre x, centre y, face width, face height, strength, description) in source pixels.
FACES = [
    (185, 168, 56, 64, 0.6, "Chinese woman doctor in her mid 40s, slender oval face, high cheekbones, thin arched eyebrows, "
                            "dark hair tied back, composed closed-lip smile, faint smile lines around the eyes"),
    (286, 167, 58, 64, 0.6, "young Chinese woman doctor, 26 years old, round full cheeks, soft features, long dark hair, "
                            "wide cheerful open smile showing upper teeth"),
    (447, 136, 64, 72, 0.68, "Chinese male doctor aged 55, broad square face, deep crow's feet, forehead wrinkles, nasolabial folds, "
                             "short black hair, warm broad smile showing teeth"),
    (576, 148, 62, 74, 0.68, "Chinese man doctor in his early 30s wearing thin metal-rimmed glasses, slim long face, narrow chin, "
                             "short black hair, polite small smile"),
]
NEG = ("deformed, distorted, disfigured, asymmetric eyes, cross-eyed, lazy eye, bad teeth, extra teeth, plastic skin, airbrushed, "
       "doll, waxy, uncanny, cartoon, painting, 3d render, blurry, lowres, jpeg artifacts, watermark, text, caucasian")
RES = 512


def load():
    vae = AutoencoderKL.from_pretrained("stabilityai/sd-vae-ft-mse", torch_dtype=torch.float16)
    pipe = StableDiffusionImg2ImgPipeline.from_pretrained("SG161222/Realistic_Vision_V5.1_noVAE", vae=vae, torch_dtype=torch.float16,
                                                          safety_checker=None, requires_safety_checker=False)
    pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config, use_karras_sigmas=True,
                                                             algorithm_type="dpmsolver++", solver_order=2)
    pipe.set_progress_bar_config(disable=True)
    return pipe.to("cuda")


def box(face):
    cx, cy, w, h = face[:4]
    s = int(max(w, h) * 1.8)
    return (cx - s // 2, cy - s // 2, cx - s // 2 + s, cy - s // 2 + s)


def render(pipe, src, face, seed, strength=None):
    b = box(face)
    crop = src.crop(b).resize((RES, RES), Image.LANCZOS)
    g = torch.Generator("cuda").manual_seed(seed)
    out = pipe(f"{COMMON}, {face[5]}", image=crop, strength=strength or face[4], negative_prompt=NEG, num_inference_steps=40,
               guidance_scale=5.5, generator=g).images[0]
    return out


def oval_mask(face):
    b = box(face)
    s = b[2] - b[0]
    k = RES / s
    cx, cy, w, h = face[:4]
    m = Image.new("L", (RES, RES), 0)
    x, y = (cx - b[0]) * k, (cy - b[1]) * k
    ImageDraw.Draw(m).ellipse((x - w * .55 * k, y - h * .62 * k, x + w * .55 * k, y + h * .62 * k), fill=255)
    return m.filter(ImageFilter.GaussianBlur(RES / 40))


def paste(src, face, img):
    b = box(face)
    s = b[2] - b[0]
    big = src.crop(b).resize((RES, RES), Image.LANCZOS)
    big.paste(img, (0, 0), oval_mask(face))
    src.paste(big.resize((s, s), Image.LANCZOS), b[:2])


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else "sheet"
    src = Image.open(SRC).convert("RGB")
    pipe = load()
    if mode == "sheet":
        combos = [(seed, d) for d in (-0.08, 0, 0.08) for seed in (11, 22)]
        tile = 256
        sheet = Image.new("RGB", (tile * (len(combos) + 1), tile * len(FACES)), "white")
        for r, face in enumerate(FACES):
            sheet.paste(src.crop(box(face)).resize((tile, tile), Image.LANCZOS), (0, r * tile))
            for c, (seed, d) in enumerate(combos, 1):
                big = src.crop(box(face)).resize((RES, RES), Image.LANCZOS)
                big.paste(render(pipe, src, face, seed, face[4] + d), (0, 0), oval_mask(face))
                sheet.paste(big.resize((tile, tile), Image.LANCZOS), (c * tile, r * tile))
            print("face", r, "done", flush=True)
        sheet.save(HERE / ".cache/hero/faces-sheet.jpg", quality=90)
        print("wrote faces-sheet.jpg (columns: original, then seed/strength-offset", combos, ")")
    else:
        seeds = [int(s) for s in sys.argv[2:6]]
        for face, seed in zip(FACES, seeds):
            paste(src, face, render(pipe, src, face, seed))
        src.save(HERE / ".cache/hero/team-4f.jpg", quality=95)
        print("wrote .cache/hero/team-4f.jpg with seeds", seeds)


if __name__ == "__main__":
    main()
