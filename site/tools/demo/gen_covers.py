"""Render the placeholder video frames (patient interviews and stories) and the hospital interior images.

Model: Realistic Vision 5.1 noVAE + sd-vae-ft-mse (CreativeML OpenRAIL-M), DPM++ Karras, run on a local GPU.
Every face found by OpenCV's frontal-face detector is redrawn on a 512 px crop with img2img and pasted back
through a feathered oval mask, so small faces in wide frames stay natural.
Frames carry no text: the video player look (title, channel, play button) is drawn in CSS on the site.

Usage (from the site folder):
  python tools/demo/gen_covers.py            render everything missing into .cache/covers/
  python tools/demo/gen_covers.py hosp       only jobs whose name contains "hosp"
  python tools/demo/gen_covers.py --publish  copy the chosen candidates (CHOSEN) to public/demo/
"""
import os, sys, shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CACHE = Path(__file__).resolve().parent / ".cache" / "covers"
CACHE.mkdir(parents=True, exist_ok=True)

COMMON = "RAW photo, natural skin texture, realistic eyes, sharp focus, film grain, 35mm photograph"
PEOPLE_NEG = ("cartoon, illustration, painting, 3d render, anime, deformed, disfigured, asymmetric eyes, cross-eyed, extra fingers, "
              "bad anatomy, plastic skin, blurry face, text, letters, caption, watermark, logo, signature, lowres, jpeg artifacts, nsfw")
ROOM_NEG = ("people, person, cartoon, illustration, painting, 3d render, text, letters, sign, signage, watermark, logo, lowres, blurry, "
            "distorted perspective, cluttered, dirty, dark")

IV = ("documentary interview video still, {who}, sitting in an armchair in a bright modern hospital lounge, talking to an interviewer "
      "just off camera, relaxed friendly expression, medium close-up, head and shoulders, soft window light, shallow depth of field")
ST = "vertical smartphone video still, {who}, {where}, talking to the camera, friendly smile, medium shot, natural indoor light"

# Interviews: one per patient on /testimonials (same picks as the page), landscape frames.
INTERVIEWS = [
    ("iv-r0003", "American man aged 31, short brown hair, light stubble, navy sweater", 301),
    ("iv-r0010", "Russian woman aged 67, short grey hair, warm cardigan, kind face", 302),
    ("iv-r0012", "New Zealand man aged 43, sandy hair, athletic build, grey polo shirt", 303),
    ("iv-r0019", "Korean woman aged 53, short black hair, cream blouse", 304),
    ("iv-r0022", "British woman aged 39, shoulder-length auburn hair, green blouse", 325),
    ("iv-r0025", "Chinese-American woman aged 57, short black hair, thin glasses, light blue shirt", 306),
    ("iv-r0030", "Singaporean Chinese woman aged 48, bob haircut, white blouse", 307),
    ("iv-r0031", "Mongolian woman aged 27, long black hair, burgundy top", 308),
    ("iv-r0038", "Japanese woman aged 59, neat short hair, beige cardigan", 309),
    ("iv-r0043", "Australian woman aged 54, blonde shoulder-length hair, floral blouse", 310),
    ("iv-r0050", "Indonesian man aged 31, short black hair, long-sleeved batik shirt", 353),
    ("iv-r0051", "Canadian woman aged 53, brown hair, red knit sweater", 312),
]
# Stories: one per story on /testimonials/videos, vertical phone frames.
STORIES = [
    ("st-knee-replacement-seattle", "American man aged 60, grey hair, hospital gown", "sitting on the edge of a hospital bed in a bright recovery room", 401),
    ("st-second-opinion-dubai", "Emirati woman aged 45, wearing an elegant beige hijab", "sitting in a modern consultation room", 402),
    ("st-emergency-cardiac-lagos", "Nigerian man aged 55, short hair, hospital gown", "sitting in a chair in a clean hospital ward", 403),
    ("st-dental-restoration-sydney", "Australian woman aged 50, wavy light brown hair, bright smile", "sitting in a modern dental clinic chair", 404),
    ("st-executive-checkup-almaty", "Kazakh man aged 52, short dark hair, polo shirt", "sitting in a calm health checkup center lounge", 405),
    ("st-smile-guilin-madrid", "Spanish woman aged 32, long dark hair, sunglasses on her head, white linen shirt", "sitting on a hotel balcony with green karst mountains behind", 416),
    ("st-spine-surgery-manchester", "British man aged 47, short brown hair, grey t-shirt", "sitting in an armchair in a hospital room", 407),
    ("st-rehabilitation-kuala-lumpur", "Malaysian woman aged 62, wearing a soft blue hijab", "sitting in a wheelchair in a bright rehabilitation gym", 408),
]
HOSP = "architectural interior photography, {what}, spotless, premium, high-end, wide angle, even soft light, no people"
ROOMS = [
    ("hosp-atrium", "grand modern hospital atrium lobby, multi-storey glass roof, white marble floor, warm wood accents, daylight"),
    ("hosp-vip-suite", "premium VIP patient suite in a hospital, floor-to-ceiling window with city skyline, elegant sofa, hospital bed with crisp white linen"),
    ("hosp-reception", "international medical center reception, curved white counter, backlit wall panel, marble floor, white orchids"),
    ("hosp-sports-rehab", "sports medicine rehabilitation gym in a modern hospital, floor-to-ceiling windows, treatment tables and exercise equipment"),
]

def jobs():
    for name, who, seed in INTERVIEWS:
        yield dict(name=name, prompt=f"{COMMON}, {IV.format(who=who)}", neg=PEOPLE_NEG, w=768, h=432, seed=seed, face=who)
    for name, who, where, seed in STORIES:
        yield dict(name=name, prompt=f"{COMMON}, {ST.format(who=who, where=where)}", neg=PEOPLE_NEG, w=512, h=768, seed=seed, face=who)
    for name, what in ROOMS:
        for k, seed in (("a", 501), ("b", 502)):
            yield dict(name=f"{name}-{k}", prompt=HOSP.format(what=what), neg=ROOM_NEG, w=768, h=512, seed=seed + len(name), face=None)

# Candidates picked after looking at .cache/covers (name -> published file).
CHOSEN = {
    **{f"iv-r{n}": f"videos/iv-r{n}.jpg" for n in "0003 0010 0012 0019 0022 0025 0030 0031 0038 0043 0050 0051".split()},
    **{n: f"videos/{n}.jpg" for n in ("st-knee-replacement-seattle st-second-opinion-dubai st-emergency-cardiac-lagos st-dental-restoration-sydney st-executive-checkup-almaty st-smile-guilin-madrid "
                                      "st-spine-surgery-manchester st-rehabilitation-kuala-lumpur").split()},
    "hosp-atrium-a": "hospitals/atrium.jpg", "hosp-reception-a": "hospitals/reception.jpg", "hosp-vip-suite-a": "hospitals/vip-suite.jpg",
    "hosp-sports-rehab-a": "hospitals/sports-rehab.jpg", "hosp-atrium-b": "hospitals/atrium-2.jpg", "hosp-reception-b": "hospitals/reception-2.jpg",
    "hosp-vip-suite-b": "hospitals/vip-suite-2.jpg", "hosp-sports-rehab-b": "hospitals/sports-rehab-2.jpg",
}

def publish():
    for src, dst in CHOSEN.items():
        out = ROOT / "public" / "demo" / dst
        out.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(CACHE / f"{src}.jpg", out)
        print("published", dst)

def render(flt):
    import numpy as np, torch, cv2
    from PIL import Image, ImageDraw, ImageFilter
    from diffusers import StableDiffusionPipeline, StableDiffusionImg2ImgPipeline, AutoencoderKL, DPMSolverMultistepScheduler
    todo = [j for j in jobs() if flt in j["name"] and not (CACHE / f"{j['name']}.jpg").exists()]
    print(len(todo), "to render", flush=True)
    if not todo:
        return
    vae = AutoencoderKL.from_pretrained("stabilityai/sd-vae-ft-mse", torch_dtype=torch.float16)
    pipe = StableDiffusionPipeline.from_pretrained("SG161222/Realistic_Vision_V5.1_noVAE", vae=vae, torch_dtype=torch.float16,
                                                   safety_checker=None, requires_safety_checker=False)
    pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config, use_karras_sigmas=True, algorithm_type="dpmsolver++")
    pipe = pipe.to("cuda"); pipe.set_progress_bar_config(disable=True)
    i2i = StableDiffusionImg2ImgPipeline(**pipe.components); i2i.set_progress_bar_config(disable=True)
    det = cv2.CascadeClassifier(os.path.join(cv2.data.haarcascades, "haarcascade_frontalface_default.xml"))
    for j in todo:
        g = torch.Generator("cuda").manual_seed(j["seed"])
        img = pipe(j["prompt"], negative_prompt=j["neg"], num_inference_steps=30, guidance_scale=5.5, width=j["w"], height=j["h"], generator=g).images[0]
        if j["face"]:
            gray = cv2.cvtColor(np.array(img), cv2.COLOR_RGB2GRAY)
            faces = det.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=6, minSize=(36, 36))
            for (x, y, w, h) in sorted(faces, key=lambda f: -f[2] * f[3])[:1]:
                cx, cy, side = x + w / 2, y + h / 2, int(max(w, h) * 1.9)
                box = (int(cx - side / 2), int(cy - side / 2), int(cx + side / 2), int(cy + side / 2))
                crop = img.crop(box).resize((512, 512), Image.LANCZOS)
                fp = f"{COMMON}, close-up portrait of a {j['face']}, natural relaxed expression, detailed eyes"
                fixed = i2i(fp, image=crop, negative_prompt=j["neg"], strength=0.38, num_inference_steps=40, guidance_scale=5.5,
                            generator=torch.Generator("cuda").manual_seed(j["seed"])).images[0].resize((side, side), Image.LANCZOS)
                m = Image.new("L", (side, side), 0)
                ImageDraw.Draw(m).ellipse((side * .2, side * .14, side * .8, side * .9), fill=255)
                img.paste(fixed, box[:2], m.filter(ImageFilter.GaussianBlur(side / 18)))
            print(j["name"], "faces:", len(faces), flush=True)
        img.save(CACHE / f"{j['name']}.jpg", quality=88, optimize=True)
        print("saved", j["name"], flush=True)

if __name__ == "__main__":
    if "--publish" in sys.argv:
        publish()
    else:
        render(sys.argv[1] if len(sys.argv) > 1 else "")
