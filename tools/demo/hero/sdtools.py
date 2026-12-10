import torch, numpy as np
from PIL import Image, ImageFilter, ImageDraw
from diffusers import StableDiffusionImg2ImgPipeline, AutoencoderKL, DPMSolverMultistepScheduler
NEG = ("deformed, distorted, disfigured, extra fingers, bad hands, plastic skin, airbrushed, doll, waxy, cartoon, painting, 3d render, "
       "blurry, lowres, jpeg artifacts, watermark, text, logo, oversharpened, noise")
_pipe = None
def pipe():
    global _pipe
    if _pipe is None:
        vae = AutoencoderKL.from_pretrained("stabilityai/sd-vae-ft-mse", torch_dtype=torch.float16)
        p = StableDiffusionImg2ImgPipeline.from_pretrained("SG161222/Realistic_Vision_V5.1_noVAE", vae=vae, torch_dtype=torch.float16,
                                                          safety_checker=None, requires_safety_checker=False)
        p.scheduler = DPMSolverMultistepScheduler.from_config(p.scheduler.config, use_karras_sigmas=True, algorithm_type="dpmsolver++", solver_order=2)
        p.set_progress_bar_config(disable=True); p.vae.enable_tiling()
        _pipe = p.to("cuda")
    return _pipe
def i2i(img, prompt, strength, seed=1, steps=36, cfg=5.0, neg=NEG):
    g = torch.Generator("cuda").manual_seed(seed)
    return pipe()(prompt, image=img, strength=strength, negative_prompt=neg, num_inference_steps=steps, guidance_scale=cfg, generator=g).images[0]
def tiled_upscale(img, scale, prompt, strength=0.28, tile=768, overlap=160, seed=7, steps=30, cfg=4.5):
    """Lanczos-enlarge, then re-render overlapping tiles at low strength and feather them together."""
    W, H = int(img.width * scale) // 8 * 8, int(img.height * scale) // 8 * 8
    big = img.resize((W, H), Image.LANCZOS)
    tile = min(tile, W // 8 * 8, H // 8 * 8); overlap = min(overlap, tile // 3)
    acc = np.zeros((H, W, 3), np.float64); wsum = np.zeros((H, W, 1), np.float64)
    step = tile - overlap
    xs = list(range(0, max(1, W - tile) + 1, step)); ys = list(range(0, max(1, H - tile) + 1, step))
    if xs[-1] + tile < W: xs.append(W - tile)
    if ys[-1] + tile < H: ys.append(H - tile)
    ramp = np.minimum(np.arange(tile) + 1, overlap) / overlap
    ramp = np.minimum(ramp, ramp[::-1])
    wt = np.outer(ramp, ramp)[..., None]
    for y in ys:
        for x in xs:
            t = big.crop((x, y, x + tile, y + tile))
            r = i2i(t, prompt, strength, seed=seed, steps=steps, cfg=cfg)
            acc[y:y + tile, x:x + tile] += np.asarray(r, np.float64) * wt; wsum[y:y + tile, x:x + tile] += wt
    return Image.fromarray(np.clip(acc / np.maximum(wsum, 1e-6), 0, 255).astype(np.uint8))
def paste_feather(base, patch, box, mask):
    """mask: L image the size of box, white = take patch."""
    b = base.copy(); region = b.crop(box)
    b.paste(Image.composite(patch.resize(region.size, Image.LANCZOS), region, mask), box[:2]); return b
