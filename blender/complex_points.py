# The opening's "building of light" (app/three/ComplexModel.tsx): points strewn over the complex model, so the
# page can draw the building in light before the model itself has been downloaded.
#   /Applications/Blender.app/Contents/MacOS/Blender -b -P blender/complex_points.py
# reads public/models/complex.glb and writes public/models/complex-points.bin:
#   4 x float32  min x, min y, min z, step   (a coordinate is min + value * step, in the model's metres, y up)
#   N x 3 x uint16  the points, shuffled, so any leading part of the file is an even thinning of the whole
# Points lie along the hard edges of the architecture (what a drawing would show) and, thinner, across its faces.
# People, shrubs, trees, cars and the playground pieces are left out: they would be clutter at this scale.
import bpy, bmesh, math, os, random, struct, sys
from mathutils import Vector

random.seed(7)
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "models")
SKIP = ("RG_Person", "RG_Shrub", "Cars", "RG_SpringRiders", "RG_ClimbingBridge", "RG_Fitness", "RG_Planting", "RG_LampsBenches", "D Landscape")
EDGE_PER_M, FACE_PER_M2, MAX = 0.75, 0.16, 60000

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, "complex.glb"))
pts = []
for ob in bpy.context.scene.objects:
    if ob.type != "MESH" or ob.name.startswith(SKIP) or (ob.parent and ob.parent.name.startswith(SKIP)): continue
    if ob.find_armature(): continue
    bm = bmesh.new(); bm.from_mesh(ob.data); bm.transform(ob.matrix_world)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.002)   # so neighbouring faces share their edges
    bm.normal_update()
    for e in bm.edges:
        hard = len(e.link_faces) != 2 or e.link_faces[0].normal.angle(e.link_faces[1].normal, 0) > math.radians(35)
        if not hard: continue
        a, b = e.verts[0].co, e.verts[1].co
        n = (b - a).length * EDGE_PER_M
        for _ in range(int(n) + (random.random() < n % 1)): pts.append(a.lerp(b, random.random()))
    for f in bm.faces:
        n = f.calc_area() * FACE_PER_M2
        vs = [v.co for v in f.verts]
        for _ in range(int(n) + (random.random() < n % 1)):
            i = random.randrange(1, len(vs) - 1); u, v = random.random(), random.random()
            if u + v > 1: u, v = 1 - u, 1 - v
            pts.append(vs[0] + (vs[i] - vs[0]) * u + (vs[i + 1] - vs[0]) * v)
    bm.free()

random.shuffle(pts)
pts = pts[:MAX]
# Blender is z up; the model file (and the page) is y up: (x, y, z) -> (x, z, -y)
pts = [Vector((p.x, p.z, -p.y)) for p in pts]
lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
step = max(hi - lo) / 65535
out = os.path.join(ROOT, "complex-points.bin")
with open(out, "wb") as f:
    f.write(struct.pack("<4f", lo.x, lo.y, lo.z, step))
    for p in pts: f.write(struct.pack("<3H", *(min(65535, round((p[i] - lo[i]) / step)) for i in range(3))))
print("wrote", out, len(pts), "points", os.path.getsize(out) // 1024, "KB", "bounds", [round(x, 1) for x in lo], [round(x, 1) for x in hi])
