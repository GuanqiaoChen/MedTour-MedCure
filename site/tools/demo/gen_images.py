"""Render the demo images listed in .cache/image_jobs.json with a local Stable Diffusion model.

Model: Realistic Vision 5.1 (CreativeML OpenRAIL-M) with the sd-vae-ft-mse VAE, run on a local GPU.
Existing files are skipped, so the script can be stopped and resumed.
Usage: python tools/demo/gen_images.py [filter-substring]
"""
import json, sys, time
from pathlib import Path
import torch
from diffusers import StableDiffusionPipeline, AutoencoderKL, DPMSolverMultistepScheduler

ROOT = Path(__file__).resolve().parents[2]
jobs = json.loads((Path(__file__).resolve().parent / ".cache" / "image_jobs.json").read_text(encoding="utf-8"))
flt = sys.argv[1] if len(sys.argv) > 1 else ""
todo = [j for j in jobs if flt in j["out"] and not (ROOT / j["out"]).exists()]
print(len(todo), "to render", flush=True)
if not todo:
    sys.exit(0)

vae = AutoencoderKL.from_pretrained("stabilityai/sd-vae-ft-mse", torch_dtype=torch.float16)
pipe = StableDiffusionPipeline.from_pretrained("SG161222/Realistic_Vision_V5.1_noVAE", vae=vae, torch_dtype=torch.float16,
                                               safety_checker=None, requires_safety_checker=False)
pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config, use_karras_sigmas=True, algorithm_type="dpmsolver++", solver_order=2)
pipe = pipe.to("cuda")
pipe.set_progress_bar_config(disable=True)

BASE_NEG = ("cartoon, illustration, painting, 3d render, anime, deformed, disfigured, extra fingers, bad anatomy, blurry, watermark, "
            "text, logo, signature, lowres, jpeg artifacts, cropped head, nsfw")
SIZE = {"/doctors/": 384, "/avatars/": 256}
t0 = time.time()
for n, j in enumerate(todo, 1):
    g = torch.Generator("cuda").manual_seed(j["seed"])
    img = pipe(j["prompt"], negative_prompt=f"{BASE_NEG}, {j.get('neg', '')}", num_inference_steps=28, guidance_scale=5.5,
               width=j["w"], height=j["h"], generator=g).images[0]
    for k, px in SIZE.items():
        if k in j["out"]:
            img = img.resize((px, px), resample=1)
    out = ROOT / j["out"]
    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out, quality=85, optimize=True)
    if n % 10 == 0 or n == len(todo):
        print(f"{n}/{len(todo)} {round(time.time() - t0)}s", flush=True)
