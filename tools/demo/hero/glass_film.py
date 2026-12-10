"""Hero montage: hard cuts, gentle push-in per shot, one shared grade, 1600x900 H.264."""
import cv2, numpy as np, subprocess, sys, os
FF = r'C:/Users/chen/AppData/Local/Programs/Python/Python311/Lib/site-packages/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v9.0.2.exe'
C = r'C:/Users/chen/AppData/Local/Temp/claude/s/961340362077/scratchpad/pex/clips/'
A = r'd:/projects/my_LLC/MedTour-MedCure/Assets/purchased-formal-assets/'
W, H, FPS = 1600, 900, 25
# file, start s, output duration s, speed (source s per output s), zoom from, zoom to, focus x, focus y
SHOTS = [
    (C + 'city-night-41165816.mp4', 2.0, 2.0, 1.0, 1.00, 1.07, .5, .5),
    (C + 'doctor-4489256.mp4',      4.2, 1.7, 1.0, 1.06, 1.00, .62, .42),
    (C + 'greatwall-30897424.mp4',  6.0, 2.0, 0.5, 1.00, 1.06, .5, .5),
    (C + 'surgery-33481534.mp4',    2.0, 1.7, 1.0, 1.00, 1.06, .5, .45),
    (C + 'liriver-38368520.mp4',    2.0, 1.8, 1.0, 1.06, 1.00, .5, .5),
    (C + 'hallway-8381612.mp4',     8.0, 1.7, 1.0, 1.00, 1.06, .62, .4),
    (C + 'waiting-39885508.mp4',    9.0, 1.8, 1.0, 1.00, 1.05, .5, .45),
    (C + 'forbidden-34811286.mp4',  1.5, 1.6, 0.5, 1.05, 1.00, .5, .45),
    (C + 'or-35150986.mp4',         0.5, 1.5, 1.0, 1.00, 1.06, .5, .4),
    (C + 'doctors-4121352.mp4',     0.6, 1.6, 1.0, 1.05, 1.00, .5, .4),
    (A + 'video_preview_h264.mp4',  2.0, 1.4, 1.0, 1.00, 1.05, .5, .5),
    (C + 'bund-33009782.mp4',       4.0, 1.8, 1.0, 1.05, 1.00, .5, .5),
]
# shared grade: gentle S-curve, a touch of warmth in highlights, slight saturation lift
x = np.arange(256) / 255.0
curve = np.clip(x + 0.06 * np.sin(2 * np.pi * (x - 0.5)) * -1 * -1 * (x * (1 - x)) * 4, 0, 1)
LUT_L = (np.clip(0.5 + (x - 0.5) * 1.06 + 0.035 * np.sin(np.pi * (x - .5) * 2) * 0, 0, 1) * 255).astype(np.uint8)
def grade(f):
    f = cv2.LUT(f, np.dstack([LUT_L] * 3))
    hsv = cv2.cvtColor(f, cv2.COLOR_BGR2HSV).astype(np.float32)
    hsv[..., 1] = np.clip(hsv[..., 1] * 1.06, 0, 255)
    f = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR).astype(np.float32)
    lum = f.mean(axis=2, keepdims=True) / 255.0
    f += (lum ** 2) * np.array([-4, 0, 6], np.float32)   # BGR: warm highlights
    f += ((1 - lum) ** 2) * np.array([4, 1, -2], np.float32)  # cool shadows
    return np.clip(f, 0, 255).astype(np.uint8)
def frame_at(cap, fps, t, state):
    want = int(round(t * fps))
    while state['idx'] < want:
        ok, fr = cap.read()
        if not ok: break
        state['idx'] += 1; state['fr'] = fr
    return state['fr']
def place(fr, z, fx, fy):
    h, w = fr.shape[:2]
    s = max(W / w, H / h) * z
    cx, cy = w * fx, h * fy
    tx = W / 2 - s * cx; ty = H / 2 - s * cy
    tx = min(0, max(W - s * w, tx)); ty = min(0, max(H - s * h, ty))
    M = np.float32([[s, 0, tx], [0, s, ty]])
    return cv2.warpAffine(fr, M, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT)
def ease(u): return u * u * (3 - 2 * u)
out = sys.argv[1]
p = subprocess.Popen([FF, '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                      '-c:v', 'libx264', '-preset', 'slow', '-crf', sys.argv[2] if len(sys.argv) > 2 else '24', '-pix_fmt', 'yuv420p',
                      '-movflags', '+faststart', '-an', out], stdin=subprocess.PIPE)
total = 0
for f, st, dur, sp, z0, z1, fx, fy in SHOTS:
    cap = cv2.VideoCapture(f); fps = cap.get(cv2.CAP_PROP_FPS)
    cap.set(cv2.CAP_PROP_POS_FRAMES, int(st * fps)); state = {'idx': int(st * fps) - 1, 'fr': None}
    n = int(round(dur * FPS))
    for k in range(n):
        fr = frame_at(cap, fps, st + k / FPS * sp, state)
        u = ease(k / max(1, n - 1)); z = z0 + (z1 - z0) * u
        p.stdin.write(grade(place(fr, z, fx, fy)).tobytes()); total += 1
    cap.release()
p.stdin.close(); p.wait()
print('frames', total, 'seconds', total / FPS, 'bytes', os.path.getsize(out))
