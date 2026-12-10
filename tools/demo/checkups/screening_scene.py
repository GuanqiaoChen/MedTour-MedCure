# Blender scene for the "Health Screening Programs 2027" banner: a clay-style doctor listening to a seated
# international patient, with a floating heart, DNA strand, clipboard and a plant. Renders a transparent PNG.
# Run: blender -b -P screening_scene.py -- <out.png> <width> <height> <samples>
import bpy, bmesh, math, sys
from mathutils import Vector, Matrix, Euler

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else 'scene.png'
RW = int(argv[1]) if len(argv) > 1 else 1600
RH = int(argv[2]) if len(argv) > 2 else 1100
SAMPLES = int(argv[3]) if len(argv) > 3 else 128

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def hexc(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x / 12.92) if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c) + (a,)

MATS = {}
def mat(name, color, rough=0.55, metal=0.0, sss=0.0, coat=0.0, sheen=0.0):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hexc(color)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss
        b.inputs['Subsurface Radius'].default_value = (0.9, 0.45, 0.3)
        b.inputs['Subsurface Scale'].default_value = 0.05
    if coat: b.inputs['Coat Weight'].default_value = coat
    if sheen: b.inputs['Sheen Weight'].default_value = sheen
    MATS[name] = m; return m

SKIN_D = mat('skin_doc', '#d38c62', 0.5, sss=0.2)
SKIN_P = mat('skin_pat', '#eaa985', 0.5, sss=0.2)
COAT = mat('coat', '#fbfaf6', 0.6)
SCRUB = mat('scrub', '#1d3550', 0.6)
HAIR_D = mat('hair_doc', '#2b1d16', 0.45)
HAIR_P = mat('hair_pat', '#7e4f2b', 0.45)
KNIT = mat('knit', '#ead9bb', 0.75, sheen=0.4)
TROUS = mat('trousers', '#7a5636', 0.65)
SHOE = mat('shoe', '#4a3324', 0.5)
GOLD = mat('gold', '#d6a630', 0.28, metal=1.0)
GOLD_SOFT = mat('gold_soft', '#e2b54a', 0.35, metal=0.6, coat=0.6)
TUBE = mat('tube', '#5a3e28', 0.4)
CREAM = mat('cream', '#f4ead2', 0.55)
BROWN = mat('brown', '#8a6a3a', 0.5)
OLIVE = mat('olive', '#7d8a45', 0.5)
OLIVE2 = mat('olive2', '#9aa65c', 0.5)
PAPER = mat('paper', '#ffffff', 0.6)
LINE = mat('line', '#c9b48a', 0.6)
WOOD = mat('wood', '#c49a64', 0.55)

def smooth(o, sub=2):
    for p in o.data.polygons: p.use_smooth = True
    if sub:
        m = o.modifiers.new('sub', 'SUBSURF'); m.levels = sub; m.render_levels = sub
    return o

def link(o, m):
    o.data.materials.clear(); o.data.materials.append(m); return o

def ell(name, loc, scale, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=1, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.scale = scale
    return link(smooth(o, 1), m)

def cyl(name, loc, r1, r2, depth, m, rot=(0, 0, 0), scale=(1, 1, 1), sub=1):
    bpy.ops.mesh.primitive_cone_add(vertices=64, radius1=r1, radius2=r2, depth=depth, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.scale = scale
    bev = o.modifiers.new('bev', 'BEVEL'); bev.width = min(r1, r2, depth) * 0.25 + 0.005; bev.segments = 4
    return link(smooth(o, sub), m)

def box(name, loc, size, m, rot=(0, 0, 0), bevel=0.03):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new('bev', 'BEVEL'); b.width = bevel; b.segments = 6
    for p in o.data.polygons: p.use_smooth = True
    return link(o, m)

def tube(name, pts, r, m, caps=True, res=24):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'
    cu.bevel_depth = r; cu.bevel_resolution = 8; cu.resolution_u = res; cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for bp, p in zip(sp.bezier_points, pts):
        bp.co = p; bp.handle_left_type = bp.handle_right_type = 'AUTO'
    o = bpy.data.objects.new(name, cu); sc.collection.objects.link(o)
    cu.materials.append(m)
    if caps:
        ell(name + '_a', pts[0], (r, r, r), m); ell(name + '_b', pts[-1], (r, r, r), m)
    return o

class Rig:
    """Places a character's parts: local coordinates face -Y (towards the camera), then turn by theta about Z."""
    def __init__(self, root, theta):
        self.root = Vector(root); self.R = Matrix.Rotation(math.radians(theta), 3, 'Z'); self.theta = math.radians(theta)
    def w(self, p): return self.root + self.R @ Vector(p)
    def e(self, name, loc, scale, m, rot=(0, 0, 0)):
        return ell(name, self.w(loc), scale, m, (rot[0], rot[1], rot[2] + self.theta))
    def c(self, name, loc, r1, r2, depth, m, rot=(0, 0, 0), scale=(1, 1, 1)):
        return cyl(name, self.w(loc), r1, r2, depth, m, (rot[0], rot[1], rot[2] + self.theta), scale)
    def t(self, name, pts, r, m, caps=True):
        return tube(name, [self.w(p) for p in pts], r, m, caps)

# ---------------- patient (seated, turned towards the doctor) ----------------
P = Rig((0.58, 0.10, 0), -30)
P.c('stool', (0, 0.05, 0.62), 0.30, 0.30, 0.10, WOOD)
P.c('stool_leg', (0, 0.05, 0.30), 0.05, 0.07, 0.56, WOOD)
for s in (-1, 1):
    P.t(f'thigh{s}', [(s * 0.12, 0.06, 0.80), (s * 0.13, -0.18, 0.81), (s * 0.13, -0.40, 0.80)], 0.105, TROUS)
    P.t(f'shin{s}', [(s * 0.13, -0.42, 0.78), (s * 0.13, -0.45, 0.45), (s * 0.13, -0.44, 0.13)], 0.085, TROUS)
    P.e(f'shoe{s}', (s * 0.13, -0.52, 0.06), (0.085, 0.15, 0.06), SHOE)
P.e('hips', (0, 0.05, 0.86), (0.25, 0.2, 0.14), TROUS)
P.e('torso', (0, 0.04, 1.20), (0.26, 0.19, 0.33), KNIT)
P.e('collar', (0, 0.03, 1.49), (0.11, 0.09, 0.04), KNIT)
P.c('neck', (0, 0.03, 1.56), 0.058, 0.055, 0.14, SKIN_P)
P.e('head', (0, 0.03, 1.740), (0.165, 0.175, 0.2), SKIN_P)
P.e('nose', (0, -0.145, 1.720), (0.026, 0.03, 0.035), SKIN_P)
for s in (-1, 1): P.e(f'ear{s}', (s * 0.163, 0.04, 1.73), (0.03, 0.025, 0.045), SKIN_P)
P.e('hair_top', (0, 0.075, 1.820), (0.178, 0.165, 0.155), HAIR_P)
P.e('hair_back', (0, 0.11, 1.670), (0.18, 0.11, 0.22), HAIR_P)
for s in (-1, 1):
    P.e(f'hair_side{s}', (s * 0.155, 0.07, 1.69), (0.04, 0.08, 0.16), HAIR_P)
    P.e(f'hair_wave{s}', (s * 0.13, 0.09, 1.51), (0.085, 0.08, 0.085), HAIR_P)
P.e('fringe', (0.06, -0.07, 1.900), (0.12, 0.07, 0.05), HAIR_P, rot=(0.55, 0, -0.45))
for s in (-1, 1):
    P.t(f'arm{s}', [(s * 0.25, 0.04, 1.42), (s * 0.31, -0.02, 1.16), (s * 0.24, -0.20, 0.98), (s * 0.10, -0.32, 0.93)], 0.068, KNIT)
    P.e(f'hand{s}', (s * 0.07, -0.35, 0.93), (0.055, 0.07, 0.045), SKIN_P)
chest = P.w((-0.02, -0.17, 1.26))

# ---------------- doctor (standing, turned towards the patient) ----------------
D = Rig((-0.30, 0.02, 0), 44)
for s in (-1, 1):
    D.t(f'leg{s}', [(s * 0.12, 0, 0.95), (s * 0.125, 0, 0.5), (s * 0.13, 0, 0.12)], 0.085, SCRUB)
    D.e(f'dshoe{s}', (s * 0.13, -0.07, 0.06), (0.09, 0.16, 0.06), SHOE)
D.c('coat_low', (0, 0, 1.12), 0.36, 0.29, 0.62, COAT, scale=(1, 0.74, 1))
D.e('dtorso', (0, 0, 1.60), (0.31, 0.215, 0.36), COAT)
D.c('scrub_v', (0, -0.165, 1.74), 0.004, 0.09, 0.26, SCRUB, scale=(1, 0.35, 1))
for s in (-1, 1):
    D.e(f'lapel{s}', (s * 0.11, -0.19, 1.66), (0.07, 0.03, 0.2), COAT, rot=(0, s * 0.35, 0))
D.e('pocket', (0.17, -0.2, 1.32), (0.07, 0.02, 0.06), COAT)
D.c('dneck', (0, 0, 1.95), 0.068, 0.065, 0.12, SKIN_D)
D.e('dhead', (0, 0, 2.155), (0.18, 0.19, 0.22), SKIN_D)
D.e('dnose', (0, -0.175, 2.135), (0.028, 0.034, 0.038), SKIN_D)
for s in (-1, 1): D.e(f'dear{s}', (s * 0.178, 0.01, 2.145), (0.032, 0.026, 0.05), SKIN_D)
D.e('dhair_top', (0, 0.04, 2.235), (0.195, 0.19, 0.18), HAIR_D)
D.e('dhair_back', (0, 0.07, 2.105), (0.18, 0.14, 0.17), HAIR_D)
D.e('dfringe', (-0.04, -0.1, 2.295), (0.17, 0.1, 0.07), HAIR_D, rot=(0.55, 0, 0.3))
D.e('dbun', (0, 0.2, 2.225), (0.095, 0.09, 0.095), HAIR_D)
# left arm (far side) relaxed with a tablet, right arm (near side) reaching to the patient's chest
D.t('darmL', [(0.29, 0.0, 1.84), (0.34, 0.02, 1.52), (0.26, -0.12, 1.32)], 0.075, COAT)
D.e('dhandL', (0.22, -0.17, 1.30), (0.055, 0.06, 0.06), SKIN_D)
sh = D.w((-0.29, 0.0, 1.84))
hand = chest + (sh - chest).normalized() * 0.09
elbow = sh.lerp(hand, 0.45) + Vector((0, -0.08, -0.24))
tube('darmR', [sh, elbow, hand + (sh - hand).normalized() * 0.07], 0.075, COAT)
ell('dhandR', hand + (sh - hand).normalized() * 0.03, (0.06, 0.06, 0.06), SKIN_D)
# stethoscope: around the neck, then from the neck to the chest piece in the doctor's hand
D.t('steth_neck', [(-0.13, -0.12, 1.88), (-0.1, 0.1, 2.0), (0.1, 0.1, 2.0), (0.13, -0.12, 1.88), (0.12, -0.2, 1.7)], 0.016, TUBE, caps=False)
D.e('steth_ear', (0.12, -0.21, 1.68), (0.022, 0.022, 0.022), GOLD)
tube('steth_line', [D.w((-0.13, -0.14, 1.86)), D.w((-0.16, -0.25, 1.55)), (D.w((-0.16, -0.25, 1.55)) + hand) / 2 + Vector((0, -0.05, -0.12)), hand + Vector((0.02, -0.02, -0.03))], 0.016, TUBE, caps=False)
cp = chest + (sh - chest).normalized() * 0.03
bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.05, depth=0.03, location=cp)
o = bpy.context.object; o.name = 'chestpiece'
o.rotation_euler = (sh - chest).to_track_quat('Z', 'Y').to_euler()
smooth(o, 1); link(o, GOLD)

# ---------------- props ----------------
# heart (extruded symbol, puffy)
bpy.ops.object.text_add(location=(0.18, 0.5, 2.66))
h = bpy.context.object; h.name = 'heart'
h.data.body = '\u2665'; h.data.font = bpy.data.fonts.load('C:/Windows/Fonts/seguisym.ttf')
h.data.align_x = 'CENTER'; h.data.align_y = 'CENTER'; h.data.size = 0.85
h.data.extrude = 0.06; h.data.bevel_depth = 0.06; h.data.bevel_resolution = 8
h.rotation_euler = (math.radians(90), math.radians(-12), math.radians(-14))
h.data.materials.append(GOLD_SOFT)
# DNA strand (two helices with rungs)
base = Vector((1.3, 0.35, 1.5)); tilt = Matrix.Rotation(math.radians(-24), 3, 'Y') @ Matrix.Rotation(math.radians(20), 3, 'X')
N = 17; H = 1.25; R = 0.15
for k, m in ((0, BROWN), (math.pi, GOLD_SOFT)):
    pts = [base + tilt @ Vector((R * math.cos(t * 0.55 * math.pi * 2 / 3 + k), R * math.sin(t * 0.55 * math.pi * 2 / 3 + k), t * H / (N - 1))) for t in range(N)]
    tube(f'helix{k:.0f}', pts, 0.032, m, caps=True)
for t in range(1, N - 1):
    a = t * 0.55 * math.pi * 2 / 3
    p1 = base + tilt @ Vector((R * math.cos(a), R * math.sin(a), t * H / (N - 1)))
    p2 = base + tilt @ Vector((R * math.cos(a + math.pi), R * math.sin(a + math.pi), t * H / (N - 1)))
    tube(f'rung{t}', [p1, (p1 + p2) / 2, p2], 0.012, CREAM if t % 2 else OLIVE2, caps=False)
# clipboard floating at the left
cb = box('clip_board', (-1.18, 0.45, 2.25), (0.42, 0.03, 0.56), BROWN, rot=(math.radians(8), math.radians(14), math.radians(22)), bevel=0.03)
rotc = Euler((math.radians(8), math.radians(14), math.radians(22))).to_matrix()
cc = Vector((-1.18, 0.45, 2.25))
box('clip_paper', cc + rotc @ Vector((0, -0.025, -0.03)), (0.34, 0.01, 0.44), PAPER, rot=(math.radians(8), math.radians(14), math.radians(22)), bevel=0.008)
box('clip_clip', cc + rotc @ Vector((0, -0.04, 0.27)), (0.16, 0.03, 0.07), GOLD, rot=(math.radians(8), math.radians(14), math.radians(22)), bevel=0.015)
for i in range(4):
    y = 0.14 - i * 0.1
    box(f'clip_tick{i}', cc + rotc @ Vector((-0.1, -0.035, y)), (0.045, 0.006, 0.045), OLIVE if i < 3 else LINE, rot=(math.radians(8), math.radians(14), math.radians(22)), bevel=0.01)
    box(f'clip_line{i}', cc + rotc @ Vector((0.05, -0.035, y)), (0.19, 0.006, 0.022), LINE, rot=(math.radians(8), math.radians(14), math.radians(22)), bevel=0.008)
# pill capsules
for i, (loc, rot) in enumerate((((1.55, -0.1, 1.25), (0.3, 0.9, 0.5)), ((-0.72, -0.4, 2.7), (0.6, -0.7, 0.2)))):
    rm = Euler(rot).to_matrix(); L = Vector(loc)
    tube(f'pillA{i}', [L + rm @ Vector((0, 0, -0.07)), L], 0.045, GOLD_SOFT, caps=True)
    tube(f'pillB{i}', [L, L + rm @ Vector((0, 0, 0.07))], 0.045, CREAM, caps=True)
# plant behind the doctor
cyl('pot', (-1.12, 0.75, 0.32), 0.22, 0.28, 0.64, CREAM)
for i, (a, z, ln) in enumerate(((-0.5, 0.85, 0.55), (0.25, 0.9, 0.6), (0.9, 0.82, 0.5), (-1.1, 0.78, 0.45), (0.55, 1.05, 0.5), (-0.2, 1.1, 0.48), (1.3, 0.95, 0.4))):
    d = Vector((math.sin(a), 0.2 * math.cos(a), 1.0)).normalized()
    c = Vector((-1.12, 0.75, z)) + d * ln * 0.55
    rot = Vector((0, 0, 1)).rotation_difference(d).to_euler()
    ell(f'leaf{i}', c, (0.11, 0.035, ln * 0.55), OLIVE if i % 2 else OLIVE2, rot=(rot.x, rot.y, rot.z))

# ---------------- floor shadow, lights, camera ----------------
bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, 0))
fl = bpy.context.object; fl.is_shadow_catcher = True
def area(name, loc, target, power, size, color):
    L = bpy.data.lights.new(name, 'AREA'); L.energy = power; L.size = size; L.color = color
    o = bpy.data.objects.new(name, L); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
area('key', (-3.5, -5, 6), (0, 0, 1.6), 1150, 4, (1.0, 0.94, 0.86))
area('fill', (5, -4, 2.5), (0, 0, 1.4), 380, 6, (0.92, 0.95, 1.0))
area('rim', (1.5, 5, 5), (0, 0, 1.8), 800, 3, (1.0, 0.92, 0.8))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = hexc('#fbf3e2'); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.4

cam = bpy.data.cameras.new('cam'); cam.lens = 104
co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
co.location = (0.12, -10.5, 2.5)
co.rotation_euler = (Vector((0.12, 0, 1.93)) - co.location).to_track_quat('-Z', 'Y').to_euler()

sc.render.engine = 'CYCLES'
try:
    pr = bpy.context.preferences.addons['cycles'].preferences
    for t in ('OPTIX', 'CUDA'):
        try:
            pr.compute_device_type = t; pr.get_devices()
            if any(d.type == t for d in pr.devices):
                for d in pr.devices: d.use = (d.type == t)
                sc.cycles.device = 'GPU'; break
        except Exception: pass
except Exception: pass
sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
sc.render.film_transparent = True
sc.render.resolution_x = RW; sc.render.resolution_y = RH; sc.render.resolution_percentage = 100
sc.view_settings.view_transform = 'AgX'; sc.view_settings.exposure = -0.2
try: sc.view_settings.look = 'AgX - Medium High Contrast'
except Exception: pass
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print('RENDERED', OUT, sc.cycles.device)
