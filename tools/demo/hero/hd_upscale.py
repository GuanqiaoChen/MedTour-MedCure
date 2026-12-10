import sys, glob, os; sys.path.insert(0, r'C:/Users/chen/AppData/Local/Temp/claude/s/961340362077/scratchpad/esc')
from sdtools import *
OUT = r'C:/Users/chen/AppData/Local/Temp/claude/s/961340362077/scratchpad/hd2/'
SITE = r'd:/projects/my_LLC/MedTour-MedCure/site/public/'
P = {
 'doctors-consult': 'Chinese doctors discussing at a desk in a bright clinic',
 'hospital-lobby': 'modern hospital lobby, polished marble floor, reception desk, warm wood panels',
 'mri': 'modern MRI scanner room, radiographer in blue scrubs, bright clean room',
 'nurse-station-2': 'modern hospital nurse station, clean bright corridor',
 'nurses-station': 'nurses working at a modern hospital station',
 'operating-room': 'modern operating room, surgical table, ceiling lights, monitors, white walls',
 'patient-care': 'doctor and nurse caring for an elderly patient in a bright hospital room',
 'pharmacy': 'pharmacists in white coats in a modern hospital pharmacy',
 'radiology-review': 'Chinese doctors reviewing a brain scan on a monitor',
 'surgeons': 'surgeons in an operating room under surgical lights',
 'ward': 'modern private hospital room with an adjustable bed',
 'atrium': 'bright modern hospital atrium with glass roof', 'atrium-2': 'bright modern hospital atrium with glass roof',
 'reception': 'elegant hospital reception desk, marble and wood', 'reception-2': 'elegant hospital reception desk, marble and wood',
 'vip-suite': 'luxury private hospital suite, hotel-like interior', 'vip-suite-2': 'luxury private hospital suite, hotel-like interior',
 'sports-rehab': 'modern sports rehabilitation gym in a hospital', 'sports-rehab-2': 'modern sports rehabilitation gym in a hospital',
}
files = [f for f in glob.glob(SITE + 'media/img/*.jpg') + glob.glob(SITE + 'demo/hospitals/*.jpg')]
for f in files:
    name = os.path.basename(f)[:-4]
    if name not in P or os.path.exists(OUT + name + '.png'): continue
    img = Image.open(f).convert('RGB')
    up = tiled_upscale(img, 2.0, f"RAW photo, high-end editorial photography, {P[name]}, sharp focus, fine detail, clean natural light", strength=0.26, tile=768, overlap=192, seed=3)
    up.save(OUT + name + '.png'); print(name, img.size, '->', up.size, flush=True)
