"""
Blender (5.x) headless pipeline: turn the "pagoda & cherry blossom" game scene
into two web-ready assets for the MedTour-MedCure site.

  1. pagoda_web.glb   - the pagoda only, cleaned, small detail parts removed,
                        decimated, centred on the origin, base at y=0, 1 unit = 1/10 of height
  2. pagoda_voxels.bin - a surface voxelisation of the pagoda (grid coords + colour)
                         used by the "shatter into cubes" scroll animation

Run:
  blender -b --factory-startup --python process_pagoda.py -- <in.glb> <out_dir> [voxel_cells_high]
"""
import bpy, bmesh, sys, os, json, struct, math
import numpy as np
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
SRC, OUT = argv[0], argv[1]
CELLS_HIGH = int(argv[2]) if len(argv) > 2 else 110
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)

# ---------------------------------------------------------------- isolate
pag = bpy.data.objects["Pagoda_bake"]
for o in list(bpy.data.objects):
    if o is not pag:
        bpy.data.objects.remove(o, do_unlink=True)
bpy.context.view_layer.objects.active = pag
pag.select_set(True)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

me = pag.data
print("source polys", len(me.polygons), "verts", len(me.vertices))

# ---------------------------------------------------------------- normalise
# centre XY, base on z=0, scale so the height is 10 units
co = np.empty(len(me.vertices) * 3, dtype=np.float64)
me.vertices.foreach_get("co", co)
co = co.reshape(-1, 3)
mn, mx = co.min(0), co.max(0)
height = mx[2] - mn[2]
scale = 10.0 / height
co[:, 0] -= (mn[0] + mx[0]) / 2
co[:, 1] -= (mn[1] + mx[1]) / 2
co[:, 2] -= mn[2]
co *= scale
me.vertices.foreach_set("co", co.ravel())
me.update()
print("normalised height 10, scale", scale)

# ---------------------------------------------------------------- strip tiny loose parts
bm = bmesh.new()
bm.from_mesh(me)
bm.verts.ensure_lookup_table()
seen = set()
islands = []
for v in bm.verts:
    if v.index in seen:
        continue
    stack, isl = [v], []
    seen.add(v.index)
    while stack:
        cur = stack.pop()
        isl.append(cur)
        for e in cur.link_edges:
            o = e.other_vert(cur)
            if o.index not in seen:
                seen.add(o.index)
                stack.append(o)
    islands.append(isl)
removed = 0
for isl in islands:
    pts = np.array([v.co[:] for v in isl])
    diag = np.linalg.norm(pts.max(0) - pts.min(0))
    if diag < 0.09:  # sub-detail bits (nails, tiny ornaments) that read as noise on the web
        bmesh.ops.delete(bm, geom=isl, context="VERTS")
        removed += 1
print("islands", len(islands), "removed tiny", removed)
bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.0005)
bm.to_mesh(me)
bm.free()
me.update()

# keep a full-detail copy for voxel sampling
hi = pag.copy()
hi.data = me.copy()
bpy.context.collection.objects.link(hi)
hi.name = "pagoda_hi"

# ---------------------------------------------------------------- decimate for web
mod = pag.modifiers.new("dec", "DECIMATE")
mod.decimate_type = "COLLAPSE"
mod.ratio = 0.32
mod.use_collapse_triangulate = True
bpy.context.view_layer.objects.active = pag
bpy.ops.object.modifier_apply(modifier=mod.name)
print("web polys", len(pag.data.polygons))

# ---------------------------------------------------------------- texture
tex_img = None
for m in pag.data.materials:
    if m and m.node_tree:
        for n in m.node_tree.nodes:
            if n.type == "TEX_IMAGE" and n.image:
                tex_img = n.image
print("texture", tex_img and tex_img.name, tex_img and tuple(tex_img.size))

# ---------------------------------------------------------------- export web glb
bpy.ops.object.select_all(action="DESELECT")
pag.select_set(True)
bpy.context.view_layer.objects.active = pag
bpy.ops.export_scene.gltf(
    filepath=os.path.join(OUT, "pagoda_raw.glb"),
    export_format="GLB",
    use_selection=True,
    export_apply=True,
    export_normals=True,
    export_texcoords=True,
    export_materials="EXPORT",
    export_image_format="JPEG",
    export_jpeg_quality=88,
    export_yup=True,
)

# ---------------------------------------------------------------- voxelise (from the hi copy)
hm = hi.data
hm.calc_loop_triangles()
nt = len(hm.loop_triangles)
tri_v = np.empty(nt * 3, dtype=np.int64)
hm.loop_triangles.foreach_get("vertices", tri_v)
tri_v = tri_v.reshape(-1, 3)
tri_l = np.empty(nt * 3, dtype=np.int64)
hm.loop_triangles.foreach_get("loops", tri_l)
tri_l = tri_l.reshape(-1, 3)
tri_m = np.empty(nt, dtype=np.int64)
hm.loop_triangles.foreach_get("material_index", tri_m)

vco = np.empty(len(hm.vertices) * 3)
hm.vertices.foreach_get("co", vco)
vco = vco.reshape(-1, 3)
uv_layer = hm.uv_layers.active.data
luv = np.empty(len(uv_layer) * 2)
uv_layer.foreach_get("uv", luv)
luv = luv.reshape(-1, 2)

A, B, C = vco[tri_v[:, 0]], vco[tri_v[:, 1]], vco[tri_v[:, 2]]
area = 0.5 * np.linalg.norm(np.cross(B - A, C - A), axis=1)
total_area = area.sum()

cell = 10.0 / CELLS_HIGH
n_samples = int(min(4_000_000, total_area / (cell * cell) * 14))
rng = np.random.default_rng(7)
pick = rng.choice(nt, size=n_samples, p=area / total_area)
r1 = np.sqrt(rng.random(n_samples))
r2 = rng.random(n_samples)
w0, w1, w2 = 1 - r1, r1 * (1 - r2), r1 * r2
P = A[pick] * w0[:, None] + B[pick] * w1[:, None] + C[pick] * w2[:, None]
UV = (luv[tri_l[pick, 0]] * w0[:, None] + luv[tri_l[pick, 1]] * w1[:, None] + luv[tri_l[pick, 2]] * w2[:, None])

# sample the texture (downscaled copy, linear -> stored as sRGB bytes)
mat_names = [m.name if m else "" for m in hm.materials]
img = tex_img.copy()
img.scale(1024, 1024)
px = np.empty(1024 * 1024 * 4, dtype=np.float32)
img.pixels.foreach_get(px)
px = px.reshape(1024, 1024, 4)
u = np.mod(UV[:, 0], 1.0)
v = np.mod(UV[:, 1], 1.0)
ix = np.clip((u * 1023).astype(int), 0, 1023)
iy = np.clip((v * 1023).astype(int), 0, 1023)
col = px[iy, ix, :3].astype(np.float64)
gold_idx = [i for i, n in enumerate(mat_names) if "gold" in n.lower()]
is_gold = np.isin(tri_m[pick], gold_idx)
col[is_gold] = (0.83, 0.62, 0.28)

# blender image pixels for 8-bit images are already sRGB-encoded floats
grid = np.floor(P / cell).astype(np.int64)
gmin = grid.min(0)
grid -= gmin
dims = grid.max(0) + 1
key = (grid[:, 0] * dims[1] + grid[:, 1]) * dims[2] + grid[:, 2]
uniq, inv, counts = np.unique(key, return_inverse=True, return_counts=True)
csum = np.zeros((len(uniq), 3))
np.add.at(csum, inv, col)
gsum = np.zeros(len(uniq))
np.add.at(gsum, inv, is_gold.astype(float))
cavg = csum / counts[:, None]
gfrac = gsum / counts
# drop cells hit by only one or two samples (grazing hits -> ragged surface)
keep = counts >= 3
uniq, cavg, gfrac = uniq[keep], cavg[keep], gfrac[keep]
gz = uniq % dims[2]
gy = (uniq // dims[2]) % dims[1]
gx = uniq // (dims[1] * dims[2])
print("voxels", len(uniq), "dims", dims.tolist(), "cell", cell, "samples", n_samples)

# Blender Z-up -> web Y-up : (x, y, z) -> (x, z, -y)
wx = gx + gmin[0]
wy = gz + gmin[2]
wz = -(gy + gmin[1]) - 1
order = np.lexsort((wz, wx, wy))  # bottom to top
rgb = np.clip(np.round(cavg * 255), 0, 255).astype(np.uint8)
flag = (gfrac > 0.5).astype(np.uint8)

with open(os.path.join(OUT, "pagoda_voxels.bin"), "wb") as f:
    header = json.dumps({"count": int(len(uniq)), "cell": cell, "stride": 10,
                         "layout": "int16 x,y,z | uint8 r,g,b,flag"}).encode()
    header += b" " * ((4 - (len(header) + 4) % 4) % 4)
    f.write(struct.pack("<I", len(header)))
    f.write(header)
    for i in order:
        f.write(struct.pack("<hhhBBBB", int(wx[i]), int(wy[i]), int(wz[i]), *[int(c) for c in rgb[i]], int(flag[i])))

json.dump({"voxels": int(len(uniq)), "cell": cell, "web_polys": len(pag.data.polygons),
           "dims": dims.tolist()}, open(os.path.join(OUT, "pagoda_meta.json"), "w"), indent=1)
print("DONE")
