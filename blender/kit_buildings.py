"""Nightloom Brooklyn building kit - Park Slope brownstones + DUMBO/Downtown towers (LOD0 + LOD1).

Run:  blender -b --factory-startup --python blender/kit_buildings.py
Out:  public/models/kit.glb  (one root mesh per piece, origin = footprint center at ground, front = -Y in Blender / +Z in three)
      public/models/kit.json (per-piece AABB colliders in three.js coordinates + footprint size)
"""
import bpy, bmesh, math, os, json, random
from mathutils import Vector

random.seed(11)
HERE = os.path.dirname(os.path.abspath(__file__))
OUT_GLB = os.path.join(HERE, '..', 'public', 'models', 'kit.glb')
OUT_JSON = os.path.join(HERE, '..', 'public', 'models', 'kit.json')

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def mk_mat(name, rgb, emit=None, strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1)
    b.inputs['Roughness'].default_value = 0.85
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1)
        b.inputs['Emission Strength'].default_value = strength
    m.diffuse_color = (*rgb, 1)
    return m

MATS = {
    'brick': mk_mat('brick', (0.42, 0.24, 0.17)),
    'stone': mk_mat('stone', (0.50, 0.38, 0.30)),
    'trim': mk_mat('trim', (0.16, 0.13, 0.13)),
    'window': mk_mat('window', (0.05, 0.07, 0.12)),
    'frame': mk_mat('frame', (0.75, 0.70, 0.62)),
    'door': mk_mat('door', (0.20, 0.09, 0.05)),
    'iron': mk_mat('iron', (0.04, 0.04, 0.05)),
    'roof': mk_mat('roof', (0.13, 0.12, 0.13)),
    'glow': mk_mat('glow', (1.0, 0.8, 0.5), (1.0, 0.8, 0.5), 5.0),
    'sign': mk_mat('sign', (1.0, 0.3, 0.5), (1.0, 0.3, 0.5), 6.0),
    'concrete': mk_mat('concrete', (0.45, 0.44, 0.46)),
}

# ───────── helpers ─────────
def obj_from_bm(name, bm, mat):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
    me.materials.append(MATS[mat])
    return o

def apply_mods(o):
    bpy.context.view_layer.objects.active = o
    for m in list(o.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)

def box(mn, mx, mat, bevel=0.0, segs=1, name='box'):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    c = [(mn[i] + mx[i]) / 2 for i in range(3)]
    s = [max(1e-3, mx[i] - mn[i]) for i in range(3)]
    for v in bm.verts:
        v.co = Vector((c[0] + v.co.x * s[0], c[1] + v.co.y * s[1], c[2] + v.co.z * s[2]))
    o = obj_from_bm(name, bm, mat)
    if bevel > 0:
        m = o.modifiers.new('bv', 'BEVEL'); m.width = bevel; m.segments = segs; m.limit_method = 'ANGLE'
        apply_mods(o)
    return o

def prism(poly, y0, y1, mat, bevel=0.0, name='prism', axis='Y'):
    """Extrude a 2D polygon. axis Y: poly in (x,z), extruded y0..y1. axis X: poly in (y,z), extruded x0..x1."""
    bm = bmesh.new()
    vs = []
    for a, b in poly:
        co = Vector((a, y0, b)) if axis == 'Y' else Vector((y0, a, b))
        vs.append(bm.verts.new(co))
    f = bm.faces.new(vs)
    d = Vector((0, y1 - y0, 0)) if axis == 'Y' else Vector((y1 - y0, 0, 0))
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, vec=d, verts=[e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = obj_from_bm(name, bm, mat)
    if bevel > 0:
        m = o.modifiers.new('bv', 'BEVEL'); m.width = bevel; m.segments = 1; m.limit_method = 'ANGLE'
        apply_mods(o)
    return o

def arch_poly(x0, x1, z0, z1, segs=8):
    """Rectangle with a semicircular top, in (x,z)."""
    r = (x1 - x0) / 2; cx = (x0 + x1) / 2; zs = z1 - r
    pts = [(x0, z0), (x1, z0), (x1, zs)]
    for i in range(1, segs):
        a = math.pi * i / segs
        pts.append((cx + r * math.cos(a), zs + r * math.sin(a)))
    pts.append((x0, zs))
    return pts

def cylinder(c, r, h, mat, segs=12, name='cyl'):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=segs, radius1=r, radius2=r, depth=h)
    bmesh.ops.translate(bm, vec=Vector(c) + Vector((0, 0, h / 2)), verts=bm.verts)
    return obj_from_bm(name, bm, mat)

def join(objs, name):
    objs = [o for o in objs if o]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    o.name = name; o.data.name = name
    return o

def cut(target, cutters):
    c = join(cutters, target.name + '_cut')
    m = target.modifiers.new('bool', 'BOOLEAN')
    m.operation = 'DIFFERENCE'; m.solver = 'EXACT'; m.object = c
    m.material_mode = 'INDEX'
    apply_mods(target)
    bpy.data.objects.remove(c, do_unlink=True)
    return target

def finish(o):
    for p in o.data.polygons:
        p.use_smooth = False
    o.data.update()

PIECES = {}   # name -> {size:[w,h,d], colliders:[[minx,miny,minz,maxx,maxy,maxz],...]} (three coords)

def coll(mn, mx):
    """Blender AABB -> three.js AABB (x, z->y, -y->z)."""
    return [round(mn[0], 3), round(mn[2], 3), round(-mx[1], 3), round(mx[0], 3), round(mx[2], 3), round(-mn[1], 3)]

# ───────── brownstone ─────────
def cornice(w, y0, h, depth=0.55):
    prof = [(0, h - 0.95), (0.08, h - 0.92), (0.08, h - 0.62), (0.2, h - 0.55), (0.32, h - 0.42),
            (depth, h - 0.22), (depth, h - 0.08), (depth + 0.05, h - 0.04), (depth + 0.05, h + 0.12), (0, h + 0.12)]
    # profile in (y_out, z) extruded along x
    poly = [(y0 - a, b) for a, b in prof]
    parts = [prism(poly, -w / 2 - 0.02, w / 2 + 0.02, 'trim', axis='X', name='cornice')]
    # brackets (consoles) under the cornice
    n = max(3, int(w / 1.25))
    for i in range(n + 1):
        x = -w / 2 + 0.15 + (w - 0.3) * i / n
        bp = [(y0, h - 0.9), (y0 - 0.12, h - 0.88), (y0 - 0.16, h - 0.70), (y0 - 0.34, h - 0.45), (y0 - 0.40, h - 0.30), (y0, h - 0.30)]
        parts.append(prism(bp, x - 0.08, x + 0.08, 'trim', axis='X', name='bracket'))
    return parts

def brownstone(name, w, d, h, floors, arched=False, bay=False, stoop_side=1, lod=0):
    y0 = -d / 2
    parts = []
    body = box((-w / 2, -d / 2, 0), (w / 2, d / 2, h), 'brick', name=name)
    parlor = 1.8
    floor_h = (h - 0.9 - parlor) / floors
    ncol = 3 if w < 6.8 else 4
    colw = w / ncol
    door_col = 0 if stoop_side < 0 else ncol - 1
    win = []  # (x0,x1,z0,z1)
    for fl in range(floors):
        zb = parlor + fl * floor_h
        tall = 0.68 if fl == 0 else 0.56
        for c in range(ncol):
            if fl == 0 and c == door_col:
                continue
            cx = -w / 2 + colw * (c + 0.5)
            ww = min(1.05, colw * 0.55)
            win.append((cx - ww / 2, cx + ww / 2, zb + floor_h * 0.2, zb + floor_h * (0.2 + tall)))
    dcx = -w / 2 + colw * (door_col + 0.5)
    door = (dcx - 0.62, dcx + 0.62, parlor, parlor + 2.9)
    base_win = [(-w / 2 + colw * (c + 0.5) - 0.45, -w / 2 + colw * (c + 0.5) + 0.45, 0.55, 1.45)
                for c in range(ncol) if c != door_col]

    if lod == 0:
        cutters = []
        for (x0, x1, z0, z1) in win + base_win:
            poly = arch_poly(x0, x1, z0, z1) if arched else [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]
            cutters.append(prism(poly, y0 - 0.2, y0 + 0.26, 'window'))
        cutters.append(prism(arch_poly(*door, segs=10), y0 - 0.2, y0 + 0.45, 'door'))
        cut(body, cutters)
        # glass plane behind the recesses (only visible through them)
        parts.append(box((-w / 2 + 0.05, y0 + 0.235, 0.3), (w / 2 - 0.05, y0 + 0.24, h - 1.0), 'window'))
        # sashes, sills, lintels
        for (x0, x1, z0, z1) in win:
            cx = (x0 + x1) / 2
            parts.append(box((cx - 0.035, y0 + 0.16, z0), (cx + 0.035, y0 + 0.22, z1 - (0.4 if arched else 0)), 'frame'))
            zm = (z0 + z1) / 2 - (0.15 if arched else 0)
            parts.append(box((x0, y0 + 0.16, zm - 0.035), (x1, y0 + 0.22, zm + 0.035), 'frame'))
            parts.append(box((x0 - 0.1, y0 - 0.1, z0 - 0.12), (x1 + 0.1, y0 + 0.02, z0), 'stone', bevel=0.02))
            if not arched:
                lp = [(x0 - 0.16, z1 + 0.02), (x1 + 0.16, z1 + 0.02), (x1 + 0.16, z1 + 0.22), ((x0 + x1) / 2, z1 + 0.34), (x0 - 0.16, z1 + 0.22)]
                parts.append(prism(lp, y0 - 0.1, y0 + 0.02, 'stone', bevel=0.015))
            else:
                # arched hood moulding
                r = (x1 - x0) / 2 + 0.1
                zs = z1 - (x1 - x0) / 2
                pts_o, pts_i = [], []
                for i in range(11):
                    a = math.pi * i / 10
                    pts_o.append(((x0 + x1) / 2 + (r + 0.1) * math.cos(a), zs + (r + 0.1) * math.sin(a)))
                    pts_i.append(((x0 + x1) / 2 + (r - 0.04) * math.cos(a), zs + (r - 0.04) * math.sin(a)))
                parts.append(prism(pts_o + pts_i[::-1], y0 - 0.1, y0 + 0.02, 'stone'))
        # door: panel, arched surround, transom light
        parts.append(prism(arch_poly(door[0] + 0.02, door[1] - 0.02, door[2], door[3] - 0.02, 10), y0 + 0.20, y0 + 0.23, 'door'))
        parts.append(prism(arch_poly(door[0] + 0.15, door[1] - 0.15, door[3] - 0.75, door[3] - 0.15, 8), y0 + 0.185, y0 + 0.2, 'glow'))
        sur_o = arch_poly(door[0] - 0.25, door[1] + 0.25, door[2], door[3] + 0.25, 12)
        parts.append(prism(sur_o, y0 - 0.12, y0 + 0.0, 'stone'))
        cut(parts[-1], [prism(arch_poly(*door, segs=10), y0 - 0.3, y0 + 0.1, 'stone')])
        # rusticated basement band
        for i in range(3):
            z0 = 0.05 + i * 0.58
            parts.append(box((-w / 2, y0 - 0.06, z0), (w / 2, y0 + 0.05, z0 + 0.52), 'stone', bevel=0.04, segs=2))
        cut_b = [prism([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], y0 - 0.3, y0 + 0.3, 'window') for (x0, x1, z0, z1) in base_win]
        base = join(parts[-3:], 'base'); parts = parts[:-3]
        cut(base, cut_b); parts.append(base)
        # string course between parlor and upper floors
        parts.append(prism([(y0, parlor + floor_h - 0.12), (y0 - 0.1, parlor + floor_h - 0.08), (y0 - 0.1, parlor + floor_h + 0.06), (y0, parlor + floor_h + 0.1)],
                           -w / 2, w / 2, 'stone', axis='X'))
        parts += cornice(w, y0, h)
        if bay:
            # three-sided oriel bay over two columns on the upper floors
            bx0, bx1 = -w / 2 + colw * (0 if door_col else ncol - 2) + 0.2, -w / 2 + colw * (2 if door_col else ncol) - 0.2
            zb0, zb1 = parlor + floor_h + 0.15, h - 1.1
            poly = [(bx0, y0), (bx1, y0), (bx1 - 0.5, y0 - 0.6), (bx0 + 0.5, y0 - 0.6)]
            bm = bmesh.new()
            vs = [bm.verts.new((x, y, zb0)) for x, y in poly]
            f = bm.faces.new(vs)
            r = bmesh.ops.extrude_face_region(bm, geom=[f])
            bmesh.ops.translate(bm, vec=Vector((0, 0, zb1 - zb0)), verts=[e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)])
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
            bay_o = obj_from_bm('bay', bm, 'stone')
            m = bay_o.modifiers.new('bv', 'BEVEL'); m.width = 0.04; m.limit_method = 'ANGLE'; apply_mods(bay_o)
            parts.append(bay_o)
            for fl in range(1, floors):
                zb = parlor + fl * floor_h + floor_h * 0.2
                zt = zb + floor_h * 0.56
                for (ax, ay), (bx_, by_) in zip(poly[1:] + poly[:1], poly[2:] + poly[:2]):
                    pass
                # glass on the three outer faces
                faces = [((poly[1]), (poly[2])), ((poly[2]), (poly[3])), ((poly[3]), (poly[0]))]
                for (ax, ay), (bx2, by2) in faces:
                    dx, dy = bx2 - ax, by2 - ay
                    L = math.hypot(dx, dy); nx, ny = dy / L, -dx / L
                    bm = bmesh.new()
                    pa = Vector((ax + dx * 0.15 + nx * 0.02, ay + dy * 0.15 + ny * 0.02, zb))
                    pb = Vector((ax + dx * 0.85 + nx * 0.02, ay + dy * 0.85 + ny * 0.02, zb))
                    vs = [bm.verts.new(pa), bm.verts.new(pb), bm.verts.new(pb + Vector((0, 0, zt - zb))), bm.verts.new(pa + Vector((0, 0, zt - zb)))]
                    bm.faces.new(vs)
                    parts.append(obj_from_bm('bayglass', bm, 'window'))
            parts.append(box((bx0 - 0.1, y0 - 0.72, zb1), (bx1 + 0.1, y0 + 0.0, zb1 + 0.18), 'trim', bevel=0.03))
        # stoop
        sx0, sx1 = door[0] - 0.35, door[1] + 0.35
        nsteps, rise, run = 8, parlor / 8, 0.36
        land_d = 1.0
        for i in range(nsteps):
            ztop = parlor - i * rise
            yy = y0 - land_d - i * run
            parts.append(box((sx0 + 0.18, yy - run - 0.03, max(0, ztop - rise - 0.05)), (sx1 - 0.18, yy if i else y0, ztop), 'stone', bevel=0.025))
        # cheek walls with sloped tops
        ylen = land_d + nsteps * run
        for sx in (sx0, sx1 - 0.2):
            cw = [(y0, 0), (y0 - ylen - 0.25, 0), (y0 - ylen - 0.25, 0.75), (y0 - land_d - 0.2, parlor + 0.35), (y0, parlor + 0.35)]
            parts.append(prism(cw, sx, sx + 0.2, 'stone', axis='X', bevel=0.03))
            # iron railing following the slope
            rail_pts = [(y0, parlor + 1.25), (y0 - land_d - 0.2, parlor + 1.25), (y0 - ylen - 0.05, 1.6), (y0 - ylen - 0.1, 0.75)]
            crv = bpy.data.curves.new('rail', 'CURVE'); crv.dimensions = '3D'
            sp = crv.splines.new('POLY'); sp.points.add(len(rail_pts) - 1)
            for k, (yy, zz) in enumerate(rail_pts):
                sp.points[k].co = (sx + 0.1, yy, zz, 1)
            crv.bevel_depth = 0.03; crv.bevel_resolution = 1
            co = bpy.data.objects.new('rail', crv); scene.collection.objects.link(co)
            bpy.ops.object.select_all(action='DESELECT'); co.select_set(True); bpy.context.view_layer.objects.active = co
            bpy.ops.object.convert(target='MESH')
            co = bpy.context.view_layer.objects.active
            co.data.materials.clear(); co.data.materials.append(MATS['iron'])
            parts.append(co)
            # balusters
            for k in range(7):
                u = k / 6
                yy = y0 - land_d - 0.2 - u * (ylen - land_d - 0.15)
                zt = parlor + 1.25 - u * (parlor + 1.25 - 1.6) if u < 1 else 1.6
                zb = parlor + 0.35 - u * (parlor + 0.35 - 0.75)
                parts.append(box((sx + 0.085, yy - 0.015, zb), (sx + 0.115, yy + 0.015, zt), 'iron'))
            parts.append(cylinder((sx + 0.1, y0 - ylen - 0.1, 0.75), 0.07, 1.0, 'iron', 8))
        # areaway fence along the front (between stoop and the property line)
        fx0, fx1 = (-w / 2, sx0) if door_col else (sx1, w / 2)
        if fx1 - fx0 > 0.6:
            yy = y0 - ylen + 0.2
            parts.append(box((fx0 + 0.05, yy - 0.03, 0.9), (fx1 - 0.05, yy + 0.03, 0.96), 'iron'))
            for k in range(int((fx1 - fx0) / 0.18)):
                x = fx0 + 0.1 + k * 0.18
                parts.append(box((x - 0.012, yy - 0.012, 0), (x + 0.012, yy + 0.012, 1.08), 'iron'))
        # back facade: shallow inset windows
        for fl in range(floors + 1):
            zb = 0.6 + fl * (h - 1.6) / (floors + 1)
            for c in range(ncol):
                cx = -w / 2 + colw * (c + 0.5)
                parts.append(box((cx - 0.45, d / 2 - 0.01, zb + 0.3), (cx + 0.45, d / 2 + 0.02, zb + 2.0), 'window'))
                parts.append(box((cx - 0.55, d / 2 - 0.01, zb + 0.18), (cx + 0.55, d / 2 + 0.1, zb + 0.3), 'stone'))
        # roof: tar membrane, parapet lips, chimney, hatch
        parts.append(box((-w / 2 + 0.15, -d / 2 + 0.15, h - 0.02), (w / 2 - 0.15, d / 2 - 0.15, h + 0.02), 'roof'))
        parts.append(box((-w / 2, d / 2 - 0.25, h), (w / 2, d / 2, h + 0.35), 'stone', bevel=0.03))
        cx = (w / 2 - 0.9) * (-1 if door_col else 1)
        parts.append(box((cx - 0.4, 1.0, h), (cx + 0.4, 1.9, h + 1.5), 'brick', bevel=0.03))
        parts.append(box((cx - 0.5, 0.9, h + 1.5), (cx + 0.5, 2.0, h + 1.65), 'stone', bevel=0.03))
        parts.append(box((-0.5, 2.6, h), (0.5, 3.6, h + 0.45), 'trim', bevel=0.05, segs=2))
    else:
        # LOD1: block, flat windows, simple cornice + stoop wedge
        for (x0, x1, z0, z1) in win + base_win:
            parts.append(box((x0, y0 - 0.02, z0), (x1, y0 + 0.01, z1), 'window'))
        parts.append(box((door[0], y0 - 0.02, door[2]), (door[1], y0 + 0.01, door[3] - 0.5), 'door'))
        parts.append(prism([(y0, h - 0.9), (y0 - 0.5, h - 0.25), (y0 - 0.55, h + 0.12), (y0, h + 0.12)], -w / 2, w / 2, 'trim', axis='X'))
        ylen = 1.0 + 8 * 0.36
        sx0, sx1 = door[0] - 0.35, door[1] + 0.35
        parts.append(prism([(y0, 0), (y0 - ylen, 0), (y0 - ylen, 0.3), (y0 - 1.0, parlor), (y0, parlor)], sx0, sx1, 'stone', axis='X'))
        for c in range(ncol):
            cx = -w / 2 + colw * (c + 0.5)
            for fl in range(floors):
                zb = 1.2 + fl * (h - 1.6) / floors
                parts.append(box((cx - 0.45, d / 2 - 0.01, zb), (cx + 0.45, d / 2 + 0.02, zb + 1.8), 'window'))
    o = join([body] + parts, name)
    finish(o)
    if lod == 0:
        sx0, sx1 = door[0] - 0.35, door[1] + 0.35
        land_d = 1.0; ylen = land_d + 8 * 0.36
        cols = [coll((-w / 2, -d / 2, 0), (w / 2, d / 2, h)),
                coll((sx0, y0 - land_d, 0), (sx1, y0, parlor))]
        # steps grouped in pairs (rise 0.45 each; the controller steps up 0.55)
        for i in range(4):
            ztop = parlor - (2 * i + 1) * (parlor / 8)
            ya = y0 - land_d - (2 * i) * 0.36
            yb = ya - 0.72
            cols.append(coll((sx0, yb, 0), (sx1, ya, ztop)))
        PIECES[name] = {'size': [w, h, d], 'climb': [True] + [False] * 5, 'colliders': cols}
    return o

# ───────── towers ─────────
def deco_tower(name, lod=0):
    W1, H1, W2, H2, W3, H3 = 18.0, 36.0, 13.0, 50.0, 8.0, 55.0
    parts = []
    core1 = box((-W1 / 2, -W1 / 2, 0), (W1 / 2, W1 / 2, H1), 'window', name=name)
    core2 = box((-W2 / 2, -W2 / 2, H1), (W2 / 2, W2 / 2, H2), 'window')
    crown = box((-W3 / 2, -W3 / 2, H2), (W3 / 2, W3 / 2, H3), 'stone', bevel=0.2, segs=2)
    parts += [core2, crown]
    def facade(Wd, z0, z1, piers_n):
        out = []
        for side in range(4):
            for i in range(piers_n + 1):
                t = -Wd / 2 + Wd * i / piers_n
                a, b = (t - 0.35, t + 0.35)
                if side == 0: mn, mx = (a, -Wd / 2 - 0.3, z0), (b, -Wd / 2 + 0.05, z1)
                elif side == 1: mn, mx = (a, Wd / 2 - 0.05, z0), (b, Wd / 2 + 0.3, z1)
                elif side == 2: mn, mx = (-Wd / 2 - 0.3, a, z0), (-Wd / 2 + 0.05, b, z1)
                else: mn, mx = (Wd / 2 - 0.05, a, z0), (Wd / 2 + 0.3, b, z1)
                if lod == 0 or i % 2 == 0:
                    out.append(box(mn, mx, 'stone', bevel=0.06 if lod == 0 else 0))
        if lod == 0:
            z = z0 + 3.0
            while z < z1 - 1.5:
                out.append(box((-Wd / 2 - 0.12, -Wd / 2 - 0.12, z), (Wd / 2 + 0.12, Wd / 2 + 0.12, z + 0.9), 'stone'))
                z += 3.5
        return out
    parts += facade(W1, 0, H1, 6)
    parts += facade(W2, H1, H2, 4)
    # podium base, setback ledges, crown steps, antenna with a beacon
    parts.append(box((-W1 / 2 - 0.4, -W1 / 2 - 0.4, 0), (W1 / 2 + 0.4, W1 / 2 + 0.4, 4.2), 'stone', bevel=0.08))
    parts.append(box((-W1 / 2 - 0.5, -W1 / 2 - 0.5, H1 - 0.2), (W1 / 2 + 0.5, W1 / 2 + 0.5, H1 + 0.5), 'trim', bevel=0.1))
    parts.append(box((-W2 / 2 - 0.4, -W2 / 2 - 0.4, H2 - 0.2), (W2 / 2 + 0.4, W2 / 2 + 0.4, H2 + 0.4), 'trim', bevel=0.1))
    parts.append(box((-W3 / 2 + 1, -W3 / 2 + 1, H3), (W3 / 2 - 1, W3 / 2 - 1, H3 + 1.6), 'stone', bevel=0.15))
    parts.append(cylinder((0, 0, H3 + 1.6), 0.12, 7.0, 'iron', 6))
    parts.append(cylinder((0, 0, H3 + 8.4), 0.3, 0.5, 'sign', 8))
    if lod == 0:
        # lobby: glowing entrance and canopy
        parts.append(box((-3, -W1 / 2 - 0.45, 0.2), (3, -W1 / 2 - 0.41, 3.6), 'glow'))
        parts.append(box((-3.6, -W1 / 2 - 2.2, 3.7), (3.6, -W1 / 2 - 0.4, 4.0), 'trim', bevel=0.05))
        # vertical blade sign
        parts.append(box((W1 / 2 - 2.5, -W1 / 2 - 1.6, 8), (W1 / 2 - 2.1, -W1 / 2 - 0.4, 18), 'sign', bevel=0.05))
    o = join([core1] + parts, name)
    finish(o)
    if lod == 0: PIECES[name] = {'size': [W1, H3, W1], 'climb': [True, True, True], 'colliders': [
        coll((-W1 / 2 - 0.3, -W1 / 2 - 0.3, 0), (W1 / 2 + 0.3, W1 / 2 + 0.3, H1)),
        coll((-W2 / 2 - 0.3, -W2 / 2 - 0.3, H1), (W2 / 2 + 0.3, W2 / 2 + 0.3, H2)),
        coll((-W3 / 2, -W3 / 2, H2), (W3 / 2, W3 / 2, H3))]}
    return o

def warehouse(name, lod=0):
    W, D, H = 20.0, 16.0, 30.0
    body = box((-W / 2, -D / 2, 0), (W / 2, D / 2, H), 'brick', name=name)
    parts = []
    floors = 6
    fh = (H - 2.5) / floors
    if lod == 0:
        cutters = []
        for fl in range(floors):
            z0 = 1.0 + fl * fh
            for side in range(4):
                Lw = W if side < 2 else D
                n = 6 if side < 2 else 5
                for i in range(n):
                    c = -Lw / 2 + Lw * (i + 0.5) / n
                    poly = arch_poly(c - 0.85, c + 0.85, z0 + 0.6, z0 + fh - 0.5, 8)
                    if side < 2:
                        y = -D / 2 if side == 0 else D / 2
                        cutters.append(prism(poly, y - 0.3, y + 0.3, 'window'))
                    else:
                        x = -W / 2 if side == 2 else W / 2
                        cutters.append(prism(poly, x - 0.3, x + 0.3, 'window', axis='X'))
        cut(body, cutters)
        parts.append(box((-W / 2 + 0.26, -D / 2 + 0.26, 0.5), (W / 2 - 0.26, D / 2 - 0.26, H - 1.5), 'window'))
        for fl in range(1, floors):
            z = 1.0 + fl * fh
            parts.append(box((-W / 2 - 0.08, -D / 2 - 0.08, z - 0.1), (W / 2 + 0.08, D / 2 + 0.08, z + 0.12), 'stone'))
        # heavy corbelled cornice
        prof = [(0, H - 1.4), (0.2, H - 1.2), (0.2, H - 0.9), (0.45, H - 0.7), (0.6, H - 0.3), (0.6, H + 0.25), (0, H + 0.25)]
        for sgn in (-1, 1):
            parts.append(prism([(sgn * (D / 2) + sgn * a, b) for a, b in prof], -W / 2 - 0.6, W / 2 + 0.6, 'trim', axis='X'))
            parts.append(prism([(sgn * (W / 2) + sgn * a, b) for a, b in prof], -D / 2 - 0.6, D / 2 + 0.6, 'trim'))
        # loading dock canopy + glowing shopfront
        parts.append(box((-6, -D / 2 - 0.03, 0.3), (6, -D / 2 + 0.02, 3.4), 'glow'))
        parts.append(box((-7, -D / 2 - 1.8, 3.6), (7, -D / 2, 3.85), 'iron', bevel=0.04))
        # rooftop sign on a steel frame (amber/magenta glow)
        for x in (-6, -2, 2, 6):
            parts.append(box((x - 0.1, 3.9, H), (x + 0.1, 4.1, H + 6), 'iron'))
        parts.append(box((-7.5, 3.8, H + 2), (7.5, 4.0, H + 5.5), 'sign', bevel=0.05))
        parts.append(box((-7.7, 3.7, H + 1.85), (7.7, 4.1, H + 2.05), 'iron'))
        parts.append(box((-7.7, 3.7, H + 5.45), (7.7, 4.1, H + 5.65), 'iron'))
        parts.append(box((-W / 2 + 0.2, -D / 2 + 0.2, H - 0.02), (W / 2 - 0.2, D / 2 - 0.2, H + 0.02), 'roof'))
    else:
        for fl in range(floors):
            z0 = 1.0 + fl * fh
            parts.append(box((-W / 2 - 0.02, -D / 2 - 0.02, z0 + 0.6), (W / 2 + 0.02, D / 2 + 0.02, z0 + fh - 0.6), 'window'))
        parts.append(box((-W / 2 - 0.5, -D / 2 - 0.5, H - 0.8), (W / 2 + 0.5, D / 2 + 0.5, H + 0.25), 'trim'))
        parts.append(box((-7.5, 3.8, H + 2), (7.5, 4.0, H + 5.5), 'sign'))
    o = join([body] + parts, name)
    finish(o)
    if lod == 0:
        PIECES[name] = {'size': [W, H, D], 'climb': [True], 'colliders': [coll((-W / 2, -D / 2, 0), (W / 2, D / 2, H))]}
    return o

def shop_sign(name):
    parts = [box((-0.04, -0.05, -0.05), (0.04, 1.15, 0.05), 'iron', name=name)]
    parts.append(box((-0.07, 0.2, -1.0), (0.07, 1.1, -0.1), 'sign', bevel=0.03))
    parts.append(box((-0.09, 0.15, -1.05), (0.09, 1.15, -0.95), 'iron'))
    o = join(parts, name)
    finish(o)
    return o

# ───────── build all ─────────
VARIANTS = [
    ('brownstone_a', 6.0, 14.0, 12.4, 3, False, False, 1),
    ('brownstone_b', 7.2, 14.0, 13.6, 3, False, True, -1),
    ('brownstone_c', 6.6, 14.0, 15.8, 4, True, False, 1),
]
for nm, w, d, h, fl, ar, bay, ss in VARIANTS:
    brownstone(nm, w, d, h, fl, ar, bay, ss, 0)
    brownstone(nm + '_lod1', w, d, h, fl, ar, bay, ss, 1)
deco_tower('tower_deco'); deco_tower('tower_deco_lod1', 1)
warehouse('tower_brick'); warehouse('tower_brick_lod1', 1)
shop_sign('shop_sign')

# report + export
total = {}
for o in scene.objects:
    if o.type == 'MESH':
        o.data.calc_loop_triangles()
        total[o.name] = len(o.data.loop_triangles)
print('[kit] tris:', json.dumps(total))
os.makedirs(os.path.dirname(OUT_GLB), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=os.path.abspath(OUT_GLB), export_format='GLB', export_apply=True,
                          export_yup=True, export_image_format='NONE')
json.dump({'pieces': PIECES, 'tris': total}, open(OUT_JSON, 'w'), indent=1)
print('[kit] exported', os.path.getsize(OUT_GLB))

# preview
scene.render.engine = 'BLENDER_WORKBENCH'
scene.display.shading.light = 'STUDIO'; scene.display.shading.color_type = 'MATERIAL'
scene.render.resolution_x, scene.render.resolution_y = 1400, 700
xs = 0
for o in scene.objects:
    if o.type == 'MESH' and not o.name.endswith('_lod1'):
        o.location.x = xs; xs += (o.dimensions.x + 4)
    elif o.type == 'MESH':
        o.hide_render = True
cd = bpy.data.cameras.new('c'); cd.type = 'ORTHO'; cd.ortho_scale = xs + 4
cam = bpy.data.objects.new('c', cd); scene.collection.objects.link(cam); scene.camera = cam
cam.location = (xs / 2 - 4, -120, 40); cam.rotation_euler = (math.radians(80), 0, math.radians(-8))
scene.render.filepath = '/tmp/kit_preview.png'
bpy.ops.render.render(write_still=True)
