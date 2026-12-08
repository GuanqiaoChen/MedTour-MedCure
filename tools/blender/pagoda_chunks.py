"""
Blender (5.x) headless: cut the pagoda from the "pagoda & cherry blossom" scene into
20 irregular cuboid pieces for the scroll animation on the home page.

The full-detail mesh is kept (no decimation - collapsing this triangle soup is what
produced spikes before). The tower is partitioned with a randomised k-d split into
20 axis-aligned cells of similar visual size; every cell is cut out with clean planar
bisects, so the pieces fit together seamlessly and each one is a real part of the tower.
The mesh is open (a soup of outward-facing surfaces), so the cut faces are not filled
with geometry: the web shader paints back faces in a flat "section" colour, which makes
every cut read as solid.

The baked texture is a noisy lightmap, so it is not used. Faces get a material class
from the geometry instead: on the body, faces standing proud of their wall (columns,
frames, brackets, railings) vs recessed panels; the roof material and the spire.

Output (in <out_dir>):
  pagoda_chunks.bin  header JSON + int16 positions, int8 normal+kind, uint16 indices

Run:
  blender -b --factory-startup --python pagoda_chunks.py -- <scene.glb> <out_dir> [pieces] [seed]
"""
import bpy, bmesh, sys, os, json, struct, random
import numpy as np
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
SRC, OUT = argv[0], argv[1]
PIECES = int(argv[2]) if len(argv) > 2 else 20
SEED = int(argv[3]) if len(argv) > 3 else 11
os.makedirs(OUT, exist_ok=True)
rng = random.Random(SEED)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
pag = bpy.data.objects["Pagoda_bake"]
for o in list(bpy.data.objects):
    if o is not pag:
        bpy.data.objects.remove(o, do_unlink=True)
bpy.context.view_layer.objects.active = pag
pag.select_set(True)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
me = pag.data

# ------------------------------------------------------------------ normalise
co = np.empty(len(me.vertices) * 3)
me.vertices.foreach_get("co", co)
co = co.reshape(-1, 3)
mn, mx = co.min(0), co.max(0)
scale = 10.0 / (mx[2] - mn[2])
co[:, 0] -= (mn[0] + mx[0]) / 2
co[:, 1] -= (mn[1] + mx[1]) / 2
co[:, 2] -= mn[2]
co *= scale
me.vertices.foreach_set("co", co.ravel())
me.update()

bm = bmesh.new()
bm.from_mesh(me)
bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.0004)
bmesh.ops.dissolve_degenerate(bm, edges=bm.edges[:], dist=1e-5)

# ------------------------------------------------------------------ face kinds
# 0 body frame (columns, beams, brackets, railings)  1 roof material (tiles, rafters,
# fascia - split by normal in the shader)  2 spire / finial  3 body panel (recessed wall)
gold = [i for i, m in enumerate(me.materials) if m and "gold" in m.name.lower()]
top_roof = 8.25
bm.faces.ensure_lookup_table()
cent = np.array([f.calc_center_median()[:] for f in bm.faces])
nrm = np.array([f.normal[:] for f in bm.faces])
area = np.array([f.calc_area() for f in bm.faces])
is_gold = np.array([f.material_index in gold for f in bm.faces])
kind = np.zeros(len(bm.faces), dtype=np.int64)
kind[is_gold] = 1
spire = (cent[:, 2] > top_roof) & (np.abs(cent[:, 0]) < 0.5) & (np.abs(cent[:, 1]) < 0.5)
kind[spire & is_gold] = 2
kind[(~is_gold) & (cent[:, 2] > top_roof + 0.15)] = 2
# recess test on vertical body faces: compare each face's offset along its normal with
# the outermost faces of the same wall (same facing, similar height)
body = (~is_gold) & (kind == 0)
vert = np.abs(nrm[:, 2]) < 0.35
ax = np.where(np.abs(nrm[:, 0]) >= np.abs(nrm[:, 1]), 0, 1)
sg = np.where(nrm[np.arange(len(nrm)), ax] >= 0, 1, -1)
d = cent[np.arange(len(cent)), ax] * sg
zb = np.floor(cent[:, 2] / 0.2).astype(int)
cand = body & vert & (d > 0.3)
outer = {}
for a in (0, 1):
    for s_ in (-1, 1):
        sel = cand & (ax == a) & (sg == s_)
        for z in np.unique(zb[sel]):
            w = sel & (np.abs(zb - z) <= 1)
            outer[(a, s_, z)] = np.percentile(d[w], 88)
panel = np.zeros(len(kind), dtype=bool)
for i in np.nonzero(cand)[0]:
    o = outer.get((ax[i], sg[i], zb[i]))
    if o is not None and d[i] < o - 0.035:
        panel[i] = True
kind[panel] = 3
for f, k in zip(bm.faces, kind):
    f.material_index = int(k)
print("faces", len(bm.faces), "area", area.sum(), "kinds", np.bincount(kind).tolist())

# ------------------------------------------------------------------ k-d partition
root_lo = cent.min(0) - 0.05
root_hi = cent.max(0) + 0.05
cells = [(root_lo.copy(), root_hi.copy())]


def members(lo, hi):
    return np.all((cent >= lo) & (cent < hi), axis=1)


def score(lo, hi):
    m = members(lo, hi)
    if m.sum() == 0:
        return 0, None
    pts = cent[m]
    ext = pts.max(0) - pts.min(0) + 0.05
    vol = float(np.prod(ext))
    return (area[m].sum() ** 0.35) * (vol ** 0.65), (pts.min(0), pts.max(0))


while len(cells) < PIECES:
    scored = [(score(lo, hi), i) for i, (lo, hi) in enumerate(cells)]
    (best, tight), idx = max(scored, key=lambda s: s[0][0])
    lo, hi = cells.pop(idx)
    tlo, thi = tight
    ext = thi - tlo
    order = np.argsort(-ext)
    axis = int(order[0])
    # irregular: sometimes cut along the second-longest axis when it is close
    if ext[order[1]] > ext[order[0]] * 0.62 and rng.random() < 0.45:
        axis = int(order[1])
    for _ in range(12):
        f = 0.5 + rng.uniform(-0.2, 0.2)
        cut = tlo[axis] + ext[axis] * f
        a_hi = hi.copy(); a_hi[axis] = cut
        b_lo = lo.copy(); b_lo[axis] = cut
        if members(lo, a_hi).sum() > 30 and members(b_lo, hi).sum() > 30:
            break
    cells.append((lo, a_hi))
    cells.append((b_lo, hi))

print("cells", len(cells))

# ------------------------------------------------------------------ cut each cell
def to_web(v):  # Blender Z-up -> web Y-up
    return (v[0], v[2], -v[1])


chunks = []
for ci, (lo, hi) in enumerate(cells):
    b = bm.copy()
    for axis in range(3):
        for side, val in ((-1, lo[axis]), (1, hi[axis])):
            if (side < 0 and val <= root_lo[axis] + 1e-6) or (side > 0 and val >= root_hi[axis] - 1e-6):
                continue  # outer boundary of the tower: nothing to cut
            no = Vector((0, 0, 0)); no[axis] = side
            pco = Vector((0, 0, 0)); pco[axis] = val
            geom = b.verts[:] + b.edges[:] + b.faces[:]
            bmesh.ops.bisect_plane(b, geom=geom, dist=1e-6, plane_co=pco, plane_no=no, clear_outer=True)
    b.faces.ensure_lookup_table()
    if not b.faces:
        b.free()
        continue
    vmap = {}
    pos, nrm, idx = [], [], []
    for f in b.faces:
        if f.calc_area() < 1e-9:
            continue
        n = to_web(f.normal)
        kind = f.material_index
        loops = f.loops[:]
        ids = []
        for l in loops:
            p = to_web(l.vert.co)
            key = (round(p[0], 4), round(p[1], 4), round(p[2], 4), round(n[0], 2), round(n[1], 2), round(n[2], 2), kind)
            k = vmap.get(key)
            if k is None:
                k = len(pos)
                vmap[key] = k
                pos.append(p); nrm.append((n[0], n[1], n[2], kind))
            ids.append(k)
        for t in range(1, len(ids) - 1):  # fan (bisected faces are convex)
            idx += [ids[0], ids[t], ids[t + 1]]
    b.free()
    P = np.array(pos)
    plo, phi = P.min(0), P.max(0)
    pivot = (plo + phi) / 2
    chunks.append({"pivot": pivot.tolist(), "size": (phi - plo).tolist(), "pos": P - pivot,
                   "nrm": np.array(nrm), "idx": np.array(idx, dtype=np.uint32)})
    print("chunk %2d  verts %5d  tris %5d  size %s" % (ci, len(pos), len(idx) // 3, np.round(phi - plo, 2).tolist()))

# ------------------------------------------------------------------ write
QS = 32767 / 6.0  # positions relative to pivot, |v| < 6 units
blocks, meta = [], []
for c in chunks:
    assert len(c["pos"]) < 65535
    assert np.abs(c["pos"]).max() < 6.0
    meta.append({"pivot": [round(x, 5) for x in c["pivot"]], "size": [round(x, 4) for x in c["size"]],
                 "v": int(len(c["pos"])), "i": int(len(c["idx"]))})
header = json.dumps({"chunks": meta, "posScale": 1 / QS, "height": 10.0}).encode()
header += b" " * ((4 - (len(header) + 4) % 4) % 4)


def pad4(b):
    return b + b"\0" * ((4 - len(b) % 4) % 4)


body = b""
for c in chunks:
    body += pad4(np.round(c["pos"] * QS).astype("<i2").tobytes())
for c in chunks:
    n = c["nrm"]
    q = np.empty((len(n), 4), dtype="<i1")
    q[:, :3] = np.clip(np.round(n[:, :3] * 127), -127, 127)
    q[:, 3] = n[:, 3]
    body += q.tobytes()
for c in chunks:
    body += pad4(c["idx"].astype("<u2").tobytes())
with open(os.path.join(OUT, "pagoda_chunks.bin"), "wb") as f:
    f.write(struct.pack("<I", len(header)))
    f.write(header)
    f.write(body)
print("bin bytes", 4 + len(header) + len(body))

print("DONE")
