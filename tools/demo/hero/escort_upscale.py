import sys; sys.path.insert(0, r'C:/Users/chen/AppData/Local/Temp/claude/s/961340362077/scratchpad/esc')
from sdtools import *
S = r'C:/Users/chen/AppData/Local/Temp/claude/s/961340362077/scratchpad/esc/'
src = Image.open(r'D:/projects/my_LLC/MedTour-MedCure/Assets/purchased-formal-assets/Guidance Through a Modern Hospital Corridor.png').convert('RGB')
U = ("RAW photo, high-end editorial photography, bright modern hospital corridor with glass and marble, soft natural daylight, "
     "two women talking, sharp focus, fine detail, natural skin texture, realistic hair strands, 50mm lens, subtle film grain")
up = tiled_upscale(src, 1.5, U, strength=0.2, tile=768, overlap=192, seed=5)
up.save(S + 'escort-face-up.png')
print(up.size)
