"""Nightloom kit props -> public/models/props.glb  (Blender 4.2, headless, deterministic)."""
import bpy, bmesh, math, random, os
from mathutils import Vector, Matrix

random.seed(7)
ROOT = "/workspace/supr/nightloom"
OUT = os.path.join(ROOT, "public/models/props.glb")
V = Vector

# ---------------------------------------------------------------- scene / materials
def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.curves, bpy.data.textures):
        for d in list(coll):
            coll.remove(d)

MAT_DEFS = {
    "metal":    ((0.08, 0.08, 0.08), None),
    "glow":     ((1.0, 0.75, 0.4), (1.0, 0.75, 0.4)),
    "bark":     ((0.12, 0.07, 0.04), None),
    "leaf":     ((0.05, 0.20, 0.06), None),
    "wood":     ((0.30, 0.26, 0.22), None),
    "roof":     ((0.07, 0.07, 0.075), None),
    "concrete": ((0.45, 0.45, 0.45), None),
}
_mats = {}
def get_mat(name):
    if name in _mats:
        return _mats[name]
    col, emit = MAT_DEFS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*col, 1)
    bsdf.inputs["Roughness"].default_value = 0.8
    if emit:
        bsdf.inputs["Emission Color"].default_value = (*emit, 1)
        bsdf.inputs["Emission Strength"].default_value = 3.0
    m.diffuse_color = (*col, 1)
    _mats[name] = m
    return m

# ---------------------------------------------------------------- geometry builders
class Builder:
    def __init__(self, name):
        self.name = name
        self.bm = bmesh.new()
        self.mats = []

    def add(self, piece, matname, mods=None):
        """Merge a piece bmesh into the prop (optionally evaluated through modifiers)."""
        if matname not in self.mats:
            self.mats.append(matname)
        idx = self.mats.index(matname)
        me = bpy.data.meshes.new("_tmp")
        piece.to_mesh(me)
        if mods:
            ob = bpy.data.objects.new("_tmp", me)
            bpy.context.scene.collection.objects.link(ob)
            for kind, props in mods:
                md = ob.modifiers.new(kind, kind)
                for k, v in props.items():
                    setattr(md, k, v)
            dg = bpy.context.evaluated_depsgraph_get()
            me2 = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
            bpy.data.objects.remove(ob)
            bpy.data.meshes.remove(me)
            me = me2
        n0 = len(self.bm.faces)
        self.bm.from_mesh(me)
        self.bm.faces.ensure_lookup_table()
        for f in self.bm.faces[n0:]:
            f.material_index = idx
        bpy.data.meshes.remove(me)
        piece.free()

    def finish(self):
        bm = self.bm
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        me = bpy.data.meshes.new(self.name)
        bm.to_mesh(me)
        bm.free()
        for n in self.mats:
            me.materials.append(get_mat(n))
        ob = bpy.data.objects.new(self.name, me)
        bpy.context.scene.collection.objects.link(ob)
        bpy.ops.object.select_all(action='DESELECT')
        bpy.context.view_layer.objects.active = ob
        ob.select_set(True)
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
        return ob

def lathe(bm, prof, segs, off=(0, 0, 0)):
    """Spin a (radius, z) profile around Z. Profile should start/end on the axis (or be a closed loop)."""
    vs = [bm.verts.new((r, 0, z)) for r, z in prof]
    es = [bm.edges.new((vs[i], vs[i + 1])) for i in range(len(vs) - 1)]
    res = bmesh.ops.spin(bm, geom=vs + es, cent=(0, 0, 0), axis=(0, 0, 1),
                         angle=math.tau, steps=segs, use_merge=False, use_duplicate=False)
    geom = set(res["geom_last"]) | set(vs) | set(es)
    allv = [g for g in bm.verts if True]
    bmesh.ops.remove_doubles(bm, verts=allv, dist=1e-5)
    bmesh.ops.translate(bm, vec=off, verts=bm.verts[:])

def tube(bm, pts, radii, sides, caps=True):
    """Tapered tube swept along a polyline (parallel-transport frames)."""
    pts = [V(p) for p in pts]
    n = len(pts)
    tans = []
    for i in range(n):
        a = pts[max(i - 1, 0)]; b = pts[min(i + 1, n - 1)]
        tans.append((b - a).normalized())
    up = V((0, 0, 1)) if abs(tans[0].z) < 0.9 else V((1, 0, 0))
    nrm = tans[0].cross(up).normalized()
    rings = []
    for i in range(n):
        t = tans[i]
        nrm = (nrm - t * nrm.dot(t)).normalized()
        b = t.cross(nrm)
        ring = [bm.verts.new(pts[i] + (nrm * math.cos(a) + b * math.sin(a)) * radii[i])
                for a in (math.tau * j / sides for j in range(sides))]
        rings.append(ring)
    for k in range(n - 1):
        for j in range(sides):
            j2 = (j + 1) % sides
            bm.faces.new((rings[k][j], rings[k][j2], rings[k + 1][j2], rings[k + 1][j]))
    if caps:
        bm.faces.new(rings[0][::-1])
        bm.faces.new(rings[-1])

def box(bm, center, size, rot_z=0.0):
    m = Matrix.Translation(center) @ Matrix.Rotation(rot_z, 4, 'Z') @ Matrix.Diagonal(V((*size, 1)))
    bmesh.ops.create_cube(bm, size=1.0, matrix=m)

def blob(bm, center, radii, subdiv):
    m = Matrix.Translation(center) @ Matrix.Diagonal(V((*radii, 1)))
    bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=1.0, matrix=m)

def bez(p0, h0, h1, p1, n):
    out = []
    for i in range(n):
        t = i / (n - 1); u = 1 - t
        out.append(u**3 * V(p0) + 3 * u * u * t * V(h0) + 3 * u * t * t * V(h1) + t**3 * V(p1))
    return out

# ================================================================ 1. LAMP
def build_lamp():
    B = Builder("lamp")
    p = bmesh.new()
    post = [(0, 0), (0.30, 0), (0.30, 0.08), (0.22, 0.22), (0.17, 0.5), (0.17, 0.55),
            (0.145, 0.6), (0.14, 0.9),
            (0.19, 0.95), (0.19, 1.02), (0.13, 1.07),        # ring molding
            (0.115, 1.8), (0.15, 1.85), (0.15, 1.9), (0.10, 1.95),   # second molding
            (0.095, 4.3), (0.13, 4.35), (0.13, 4.45), (0.07, 4.55), (0, 4.6)]
    lathe(p, post, 12)
    B.add(p, "metal")
    # curved arm swept along a bezier, reaching 1.2 m toward -Y
    p = bmesh.new()
    path = bez((0, 0, 4.4), (0, 0, 5.3), (0, -0.5, 5.35), (0, -1.2, 4.95), 11)
    tube(p, path, [0.07 - 0.03 * i / 10 for i in range(11)], 6, caps=False)
    B.add(p, "metal")
    # lantern head
    hy, hz = -1.2, 4.72
    p = bmesh.new()
    head = [(0, 0), (0.22, 0.0), (0.24, 0.05), (0.24, 0.12), (0.17, 0.14),
            (0.27, 0.30), (0.27, 0.34), (0.13, 0.50), (0.04, 0.52), (0.05, 0.58), (0, 0.62)]
    lathe(p, head, 8, (0, hy, hz))
    B.add(p, "metal")
    p = bmesh.new()
    lens = [(0, -0.14), (0.10, -0.12), (0.18, -0.04), (0.20, 0.0), (0, 0.0)]
    lathe(p, lens, 8, (0, hy, hz))
    B.add(p, "glow")
    return B.finish()

# ================================================================ 2. TREE
def crown_noise_mod():
    tex = bpy.data.textures.get("crown_noise") or bpy.data.textures.new("crown_noise", 'CLOUDS')
    tex.noise_scale = 1.3
    tex.noise_depth = 1
    return ("DISPLACE", dict(texture=tex, texture_coords='GLOBAL', strength=1.3,
                             mid_level=0.5, direction='NORMAL'))

BLOBS = [((0.0, 0.0, 5.5), (1.55, 1.55, 1.5)),
         ((1.3, 0.6, 5.0), (1.3, 1.3, 1.15)),
         ((-1.3, -0.5, 5.1), (1.35, 1.35, 1.2)),
         ((0.4, -1.2, 4.7), (1.15, 1.15, 1.0)),
         ((-0.5, 1.2, 5.3), (1.2, 1.2, 1.05))]

def build_tree():
    B = Builder("tree")
    p = bmesh.new()
    tz = [0, 0.25, 1.0, 2.5, 3.8, 4.8]
    tr = [0.55, 0.40, 0.30, 0.24, 0.18, 0.12]
    sway = [0, 0, 0.05, 0.1, 0.05, 0]
    tube(p, [(sway[i], 0, tz[i]) for i in range(6)], tr, 8)
    B.add(p, "bark")
    p = bmesh.new()
    for tgt, start in (((1.3, 0.6, 4.7), 2.9), ((-1.3, -0.5, 4.8), 3.4), ((0.4, -1.2, 4.4), 3.9)):
        s = V((0.07, 0, start))
        e = V(tgt)
        mid = (s + e) / 2 + V((0, 0, 0.15))
        tube(p, [s, mid, e], [0.13, 0.09, 0.05], 6)
    B.add(p, "bark")
    noise = crown_noise_mod()
    for c, r in BLOBS:
        c = V(c) + V((random.uniform(-.1, .1), random.uniform(-.1, .1), random.uniform(-.1, .1)))
        p = bmesh.new()
        blob(p, c, r, 3)
        B.add(p, "leaf", [noise])
    return B.finish()

def build_tree_lod1():
    B = Builder("tree_lod1")
    p = bmesh.new()
    tube(p, [(0, 0, 0), (0.03, 0, 2.5), (0, 0, 4.8)], [0.5, 0.25, 0.12], 6)
    B.add(p, "bark")
    p = bmesh.new()
    blob(p, (0, 0, 4.9), (2.25, 2.1, 1.5), 2)
    blob(p, (0, 0, 6.0), (1.3, 1.3, 1.0), 2)
    B.add(p, "leaf")
    return B.finish()

# ================================================================ 4. AC UNIT
def build_ac():
    B = Builder("ac_unit")
    W, D, H0, H1 = 1.6, 1.1, 0.14, 1.0
    p = bmesh.new()
    box(p, (0, 0, (H0 + H1) / 2), (W, D, H1 - H0))
    bmesh.ops.bevel(p, geom=p.edges[:], offset=0.05, segments=2, affect='EDGES')
    # top face: recessed fan well (inset + extrude down)
    p.faces.ensure_lookup_table()
    top = max(p.faces, key=lambda f: f.normal.z * 10 + f.calc_center_median().z)
    r = bmesh.ops.inset_region(p, faces=[top], thickness=0.12, depth=0.0)
    inner = [f for f in p.faces if f.normal.z > 0.9 and abs(f.calc_center_median().z - H1) < 1e-4
             and abs(f.calc_center_median().x) < 0.05][0]
    r = bmesh.ops.inset_region(p, faces=[inner], thickness=0.05, depth=-0.09)
    B.add(p, "concrete")
    # fan disc + hub + grille ring in the well
    zf = H1 - 0.06
    p = bmesh.new()
    lathe(p, [(0, zf), (0.40, zf), (0.40, zf + 0.025), (0.08, zf + 0.04), (0, zf + 0.05)], 16)
    B.add(p, "metal")
    p = bmesh.new()
    for k in range(4):   # grille bars across the well
        a = k * math.pi / 4
        box(p, (0, 0, H1 - 0.02), (0.82, 0.02, 0.025), a)
    B.add(p, "metal")
    # side louver ridges (triangular prisms) on both long sides (+/-Y) and the +X end
    p = bmesh.new()
    def ridge(axis_len, pos, normal_dir, z, along_x):
        h, d = 0.025, 0.045
        a = [V((-axis_len / 2, 0, z - h)), V((-axis_len / 2, d, z)), V((-axis_len / 2, 0, z + h))]
        b = [v + V((axis_len, 0, 0)) for v in a]
        # build in local frame (x along ridge, y outward)
        def tr(v):
            if along_x:
                return V((pos[0] + v.x, pos[1] + normal_dir * v.y, v.z))
            return V((pos[0] + normal_dir * v.y, pos[1] + v.x, v.z))
        va = [p.verts.new(tr(v)) for v in a]
        vb = [p.verts.new(tr(v)) for v in b]
        p.faces.new(va[::-1]); p.faces.new(vb)
        for i in range(3):
            j = (i + 1) % 3
            p.faces.new((va[i], va[j], vb[j], vb[i]))
    for i in range(7):
        z = 0.30 + i * 0.09
        for s in (1, -1):
            ridge(1.2, (0, s * D / 2), s, z, True)
        ridge(0.7, (W / 2, 0), 1, z, False)
    B.add(p, "metal")
    # base rails
    p = bmesh.new()
    for y in (-0.38, 0.38):
        box(p, (0, y, H0 / 2), (W - 0.1, 0.1, H0))
    for x in (-0.65, 0.65):
        box(p, (x, 0, H0 / 2), (0.1, D - 0.2, H0 * 0.9))
    B.add(p, "metal", [("BEVEL", dict(width=0.012, segments=1, limit_method='ANGLE'))])
    return B.finish()

# ================================================================ 5/6. WATER TOWER
def tank_r(z, r0=1.8, r1=1.65, z0=2.6, z1=6.4):
    return r0 + (r1 - r0) * (z - z0) / (z1 - z0)

def build_water_tower(lod):
    sides = 8 if lod else 16
    B = Builder("water_tower_lod1" if lod else "water_tower")
    Z0, Z1 = 2.6, 6.4
    # wooden tank
    p = bmesh.new()
    lathe(p, [(0, Z0), (tank_r(Z0), Z0), (tank_r(Z1), Z1), (0, Z1)], sides)
    B.add(p, "wood")
    # hoops
    if not lod:
        p = bmesh.new()
        for zh in (3.2, 4.5, 5.8):
            r = tank_r(zh)
            lathe(p, [(r - 0.01, zh - 0.07), (r + 0.045, zh - 0.07), (r + 0.045, zh + 0.07),
                      (r - 0.01, zh + 0.07), (r - 0.01, zh - 0.07)], sides)
        B.add(p, "metal")
    # roof
    p = bmesh.new()
    lathe(p, [(0, Z1), (tank_r(Z1) + 0.12, Z1), (0.07, 7.3), (0, 7.3)], sides)
    B.add(p, "roof")
    p = bmesh.new()
    lathe(p, [(0, 7.28), (0.07, 7.3), (0.10, 7.38), (0.05, 7.45), (0, 7.5)], 6 if lod else 8)
    B.add(p, "metal")
    # platform ring under the tank
    p = bmesh.new()
    lathe(p, [(1.2, Z0 - 0.15), (1.95, Z0 - 0.15), (1.95, Z0), (1.2, Z0), (1.2, Z0 - 0.15)], sides)
    B.add(p, "metal")
    # four tapered, splayed legs (+ braces on hi-res)
    def leg_pt(sx, sy, z):
        k = 1.5 - 0.4 * (z / Z0)          # splay: 1.5 at ground -> 1.1 at platform
        return V((sx * k, sy * k, z))
    p = bmesh.new()
    corners = [(1, 1), (-1, 1), (-1, -1), (1, -1)]
    for sx, sy in corners:
        tube(p, [leg_pt(sx, sy, 0), leg_pt(sx, sy, Z0 - 0.15)], [0.09, 0.06], 4 if lod else 6)
    if not lod:
        for i in range(4):
            a, b = corners[i], corners[(i + 1) % 4]
            for za, zb in ((0.4, 1.7), (1.7, 0.4)):
                tube(p, [leg_pt(*a, za), leg_pt(*b, zb)], [0.025, 0.025], 4, caps=False)
            for zh in (0.4, 1.7):
                tube(p, [leg_pt(*a, zh), leg_pt(*b, zh)], [0.03, 0.03], 4, caps=False)
        # ladder up the +X side
        lx = 2.15
        for y in (-0.22, 0.22):
            tube(p, [(lx, y, 0.0), (lx, y, 6.5)], [0.03, 0.03], 4)
        z = 0.3
        while z < 6.4:
            tube(p, [(lx, -0.22, z), (lx, 0.22, z)], [0.02, 0.02], 4, caps=False)
            z += 0.35
        for zb in (2.5, 4.5, 6.2):   # standoffs to the tank hoop / platform
            r = tank_r(zb)
            for y in (-0.22, 0.22):
                tube(p, [(r + 0.02 if zb > 2.7 else 1.9, y, zb), (lx, y, zb)], [0.02, 0.02], 4, caps=False)
    B.add(p, "metal")
    return B.finish()

# ================================================================ run
def build_all():
    clear_scene()
    objs = [build_lamp(), build_tree(), build_tree_lod1(), build_ac(),
            build_water_tower(False), build_water_tower(True)]
    return objs

def export():
    bpy.ops.object.select_all(action='DESELECT')
    for o in bpy.data.objects:
        o.select_set(True)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_apply=True,
                              export_cameras=False, export_lights=False, export_yup=True,
                              export_image_format='NONE', export_materials='EXPORT',
                              use_selection=True)

def verify_and_preview():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=OUT)
    print("GLB size:", os.path.getsize(OUT), "bytes")
    xs = {"lamp": -14, "tree": -8, "tree_lod1": -3, "ac_unit": 1.5, "water_tower": 7, "water_tower_lod1": 13}
    for o in sorted(bpy.data.objects, key=lambda o: o.name):
        if o.type != 'MESH':
            continue
        me = o.data
        me.calc_loop_triangles()
        d = o.dimensions
        print("OBJ %-18s tris=%4d dims(m)=(%.2f, %.2f, %.2f) mats=%s" % (
            o.name, len(me.loop_triangles), d.x, d.y, d.z, [s.material.name for s in o.material_slots]))
        for s in o.material_slots:
            b = s.material.node_tree.nodes.get("Principled BSDF")
            if b:
                s.material.diffuse_color = b.inputs["Base Color"].default_value
        key = o.name.split(".")[0]
        base = o
        while base.parent: base = base.parent
        if key in xs:
            base.location.x = xs[key]
    # imported empties/parents: shift any parent root whose child is a prop
    sc = bpy.context.scene
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    sc.collection.objects.link(cam)
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = 36
    cam.location = (0, -40, 3.6); cam.rotation_euler = (math.radians(90), 0, 0)
    sc.camera = cam
    sc.render.engine = 'BLENDER_WORKBENCH'
    sc.display.shading.color_type = 'MATERIAL'
    sc.display.shading.light = 'STUDIO'
    sc.render.resolution_x, sc.render.resolution_y = 1800, 600
    sc.render.filepath = "/tmp/props_preview.png"
    sc.world = bpy.data.worlds.new("w"); sc.world.color = (0.55, 0.6, 0.7)
    try:
        bpy.ops.render.render(write_still=True)
        print("preview written /tmp/props_preview.png")
    except Exception as e:
        print("preview skipped:", e)

if __name__ == "__main__":
    build_all()
    export()
    verify_and_preview()
