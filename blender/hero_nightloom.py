"""Nightloom hero (Rafi Vasquez) - modeled, rigged and animated headlessly.

Run:  blender -b --factory-startup --python blender/hero_nightloom.py
Out:  public/models/nightloom.glb  (+ preview renders in /tmp/hero_*.png)

Blender space: Z up, the hero faces -Y (exports to glTF/three.js +Z forward), feet at z=0, ~1.8 m tall.
Body parts are lofted from elliptical / superelliptical cross-sections (tapered, muscle-shaped),
then skinned with proximity weights restricted to each part's bone set.
"""
import bpy, bmesh, math, os, sys
from mathutils import Vector, Matrix, Euler, Quaternion

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'models', 'nightloom.glb')
PREVIEW = '--no-preview' not in sys.argv

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 24

# ───────────────────────── materials ─────────────────────────
def mat(name, rgb, emit=None, strength=0.0, rough=0.7):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1)
    b.inputs['Roughness'].default_value = rough
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1)
        b.inputs['Emission Strength'].default_value = strength
    m.diffuse_color = (*(emit or rgb), 1)
    return m

M = {
    'suit':   mat('suit',   (0.055, 0.058, 0.07)),          # charcoal weave
    'indigo': mat('indigo', (0.07, 0.05, 0.24)),           # deep indigo panels
    'thread': mat('thread', (1.0, 0.55, 0.12), (1.0, 0.55, 0.12), 6.0),
    'lens':   mat('lens',   (1.0, 0.62, 0.15), (1.0, 0.62, 0.15), 8.0, 0.2),
    'skin':   mat('skin',   (0.46, 0.28, 0.18)),
    'glove':  mat('glove',  (0.03, 0.03, 0.04)),
    'scarf':  mat('scarf',  (0.12, 0.07, 0.36)),
}
MAT_ORDER = list(M.keys())

# ───────────────────────── skeleton layout ─────────────────────────
def V(x, y, z): return Vector((x, y, z))

ARM_DIR = V(0.72, -0.04, -0.69).normalized()
SHO = V(0.185, 0.0, 1.415)
ELB = SHO + ARM_DIR * 0.29
WRI = ELB + ARM_DIR * 0.26
HND = WRI + ARM_DIR * 0.18
HIP = V(0.10, 0.0, 0.965)
KNE = V(0.10, -0.018, 0.51)
ANK = V(0.10, 0.02, 0.09)
TOE = V(0.10, -0.135, 0.03)

def mirror(v): return V(-v.x, v.y, v.z)

BONES = {  # name: (head, tail, parent)
    'hips':  (V(0, 0.005, 0.94), V(0, 0.005, 1.10), None),
    'spine': (V(0, 0.005, 1.10), V(0, 0.0, 1.26), 'hips'),
    'chest': (V(0, 0.0, 1.26), V(0, 0.0, 1.45), 'spine'),
    'neck':  (V(0, 0.005, 1.45), V(0, 0.0, 1.565), 'chest'),
    'head':  (V(0, 0.0, 1.565), V(0, 0.0, 1.80), 'neck'),
    'scarf1': (V(0, 0.10, 1.46), V(0, 0.14, 1.30), 'chest'),
    'scarf2': (V(0, 0.14, 1.30), V(0, 0.18, 1.12), 'scarf1'),
    'scarf3': (V(0, 0.18, 1.12), V(0, 0.22, 0.92), 'scarf2'),
}
for side, f in (('L', lambda v: v), ('R', mirror)):
    BONES[f'shoulder.{side}'] = (f(V(0.03, 0.0, 1.40)), f(SHO), 'chest')
    BONES[f'upper_arm.{side}'] = (f(SHO), f(ELB), f'shoulder.{side}')
    BONES[f'forearm.{side}'] = (f(ELB), f(WRI), f'upper_arm.{side}')
    BONES[f'hand.{side}'] = (f(WRI), f(HND), f'forearm.{side}')
    BONES[f'thigh.{side}'] = (f(HIP), f(KNE), 'hips')
    BONES[f'shin.{side}'] = (f(KNE), f(ANK), f'thigh.{side}')
    BONES[f'foot.{side}'] = (f(ANK), f(TOE), f'shin.{side}')

# ───────────────────────── lofting ─────────────────────────
class Part:
    def __init__(self, name, bones):
        self.name, self.bones = name, bones
        self.verts, self.faces, self.fmat = [], [], []

    def add_vert(self, p):
        self.verts.append(Vector(p)); return len(self.verts) - 1

    def face(self, idx, m):
        self.faces.append(idx); self.fmat.append(m)


def frame_for(t, ref):
    t = t.normalized()
    f = ref - t * ref.dot(t)
    if f.length < 1e-4:
        f = V(0, 0, 1) - t * t.z
    f.normalize()
    s = f.cross(t).normalized()
    return s, f


def se(c, n):  # superellipse shaping
    return math.copysign(abs(c) ** (2.0 / n), c)


def loft(part, rings, seg, matfn, ref=V(0, -1, 0), cap0=True, cap1=True, closed=False, expo=2.0):
    """rings: list of (center, rx, ry[, front_offset]). matfn(ring_i, angle, world_dir) -> material name."""
    n = len(rings)
    idx = []
    frames = []
    for i, r in enumerate(rings):
        c, rx, ry = r[0], r[1], r[2]
        if closed:
            t = rings[(i + 1) % n][0] - rings[i - 1][0]
        else:
            t = rings[min(i + 1, n - 1)][0] - rings[max(i - 1, 0)][0]
        s, f = frame_for(t, ref)
        frames.append((s, f))
        row = []
        for k in range(seg):
            a = 2 * math.pi * k / seg
            ca, sa = se(math.cos(a), expo), se(math.sin(a), expo)
            p = c + s * (ca * rx) + f * (sa * ry)
            row.append(part.add_vert(p))
        idx.append(row)
    last = n if closed else n - 1
    for i in range(last):
        a_, b_ = idx[i], idx[(i + 1) % n]
        for k in range(seg):
            k2 = (k + 1) % seg
            ang = 2 * math.pi * (k + 0.5) / seg
            s, f = frames[i]
            m = matfn(i, ang, s * math.cos(ang) + f * math.sin(ang))
            part.face([a_[k], a_[k2], b_[k2], b_[k]], m)
    if not closed:
        for end, rowi, flip in ((cap0, 0, True), (cap1, n - 1, False)):
            if not end:
                continue
            row = idx[rowi]
            s, f = frames[rowi]
            m = matfn(rowi, 0.0, s)
            ctr = part.add_vert(rings[rowi][0])
            for k in range(seg):
                k2 = (k + 1) % seg
                part.face([ctr, row[k2], row[k]] if flip else [ctr, row[k], row[k2]], m)
    return idx, frames


def ring_point(c, t, ref, rx, ry, d, expo=2.0, push=0.0):
    """Surface point of a ring in world direction d (projected to the ring plane)."""
    s, f = frame_for(t, ref)
    a = math.atan2(d.dot(f), d.dot(s))
    ca, sa = se(math.cos(a), expo), se(math.sin(a), expo)
    p = c + s * (ca * rx) + f * (sa * ry)
    return p + (p - c).normalized() * push


def resample(ctrl, steps):
    """Piecewise-linear path through control rings, smoothstep-interpolated radii."""
    out = []
    for i in range(len(ctrl) - 1):
        a, b = ctrl[i], ctrl[i + 1]
        for j in range(steps):
            u = j / steps
            w = u * u * (3 - 2 * u)
            out.append((a[0].lerp(b[0], u), a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w))
    out.append(ctrl[-1][:3])
    return out


parts = []
CHAIN_ARM = ['shoulder', 'upper_arm', 'forearm', 'hand']

# ── torso ──
torso = Part('torso', ['hips', 'spine', 'chest', 'neck', 'shoulder.L', 'shoulder.R'])
TORSO = [  # z, rx, ry, y offset
    (0.84, 0.10, 0.08, 0.0),
    (0.88, 0.150, 0.105, 0.005),
    (0.95, 0.168, 0.115, 0.012),
    (1.02, 0.165, 0.112, 0.010),
    (1.09, 0.145, 0.100, 0.004),
    (1.16, 0.150, 0.102, 0.0),
    (1.23, 0.168, 0.112, -0.008),
    (1.30, 0.186, 0.122, -0.012),
    (1.36, 0.198, 0.122, -0.008),
    (1.41, 0.190, 0.112, 0.0),
    (1.445, 0.150, 0.098, 0.006),
    (1.47, 0.085, 0.075, 0.008),
]
trings = [(V(0, y, z), rx, ry) for z, rx, ry, y in TORSO]
trings = resample(trings, 2)

def torso_mat(i, a, d):
    z = trings[i][0].z
    if abs(d.x) > 0.80 and z < 1.38:
        return 'indigo'      # side panels
    if d.y < -0.6 and 1.24 < z < 1.40:
        return 'indigo'      # chest plate
    return 'suit'
loft(torso, trings, 24, torso_mat, ref=V(0, -1, 0), expo=2.4)
parts.append(torso)

# ── neck ──
neck = Part('neck', ['chest', 'neck', 'head'])
loft(neck, [(V(0, 0.008, 1.43), 0.056, 0.056), (V(0, 0.006, 1.50), 0.05, 0.052), (V(0, 0.0, 1.60), 0.048, 0.05)],
     12, lambda i, a, d: 'suit')
parts.append(neck)

# ── head (mask + exposed lower face) ──
head = Part('head', ['head', 'neck'])
HC, HR = V(0, -0.006, 1.672), (0.091, 0.106, 0.128)
hrings = []
NH = 14
for i in range(NH + 1):
    th = math.pi * (0.06 + 0.92 * i / NH)  # from bottom to top
    z = HC.z - math.cos(th) * HR[2]
    k = math.sin(th)
    jaw = 0.82 if z < HC.z - 0.03 else 1.0
    hrings.append((V(0, HC.y - (0.012 if z < HC.z - 0.04 else 0), z), max(0.008, HR[0] * k * jaw), max(0.008, HR[1] * k)))

def head_mat(i, a, d):
    z = hrings[i][0].z
    return 'skin' if (z < HC.z - 0.034 and d.y < -0.25) else 'suit'
loft(head, hrings, 20, head_mat, ref=V(0, -1, 0), expo=2.0)
parts.append(head)

# hood shell: open at the face, with a soft point at the back
hood = Part('hood', ['head', 'neck'])
hrings2 = []
for i in range(NH + 1):
    th = math.pi * (0.12 + 0.86 * i / NH)
    z = HC.z + 0.008 - math.cos(th) * HR[2] * 1.12
    k = math.sin(th)
    back = 0.03 * max(0.0, math.sin(th * 1.25))
    hrings2.append((V(0, HC.y + 0.016 + back, z), HR[0] * 1.17 * k + 0.006, HR[1] * 1.16 * k + 0.008))
hood_idx, _ = loft(hood, hrings2, 20, lambda i, a, d: 'suit', cap0=False, ref=V(0, -1, 0))
# cut the face opening (front faces below the brow)
keep_f, keep_m = [], []
for fidx, m in zip(hood.faces, hood.fmat):
    ctr = sum((hood.verts[v] for v in fidx), Vector()) / len(fidx)
    dvec = (ctr - V(0, HC.y, HC.z)).normalized()
    if dvec.y < -0.30 and ctr.z < HC.z + 0.045 and ctr.z > HC.z - 0.17:
        continue
    keep_f.append(fidx); keep_m.append(m)
hood.faces, hood.fmat = keep_f, keep_m
parts.append(hood)

# eye lenses (amber, angled outward for a focused look)
for side in (1, -1):
    lens = Part(f'lens{side}', ['head'])
    c = V(0.039 * side, HC.y - 0.092, HC.z + 0.016)
    rings = []
    for i in range(7):
        u = i / 6
        th = math.pi * u
        rings.append((c + V(0, -0.010 * math.sin(th) - 0.002, 0) + V(math.cos(th) * 0.0, 0, 0), 0.0001, 0.0001))
    # build as a flattened ellipsoid directly
    bm_pts = []
    NU, NV = 10, 6
    rot = Matrix.Rotation(math.radians(24 * side), 3, 'Z') @ Matrix.Rotation(math.radians(-12 * side), 3, 'Y')
    for j in range(NV + 1):
        ph = math.pi * j / NV
        row = []
        for k in range(NU):
            a = 2 * math.pi * k / NU
            p = Vector((math.sin(ph) * math.cos(a) * 0.036, -math.cos(ph) * 0.006, math.sin(ph) * math.sin(a) * 0.019))
            p = rot @ p + c
            row.append(lens.add_vert(p))
        bm_pts.append(row)
    for j in range(NV):
        for k in range(NU):
            k2 = (k + 1) % NU
            lens.face([bm_pts[j][k], bm_pts[j][k2], bm_pts[j + 1][k2], bm_pts[j + 1][k]], 'lens')
    parts.append(lens)

# ── arms, hands, legs, feet, threads (per side) ──
for side, f in (('L', lambda v: v), ('R', mirror)):
    sx = 1 if side == 'L' else -1
    adir = f(ARM_DIR)
    S, E, W, Hn = f(SHO), f(ELB), f(WRI), f(HND)
    arm = Part(f'arm.{side}', [f'shoulder.{side}', f'upper_arm.{side}', f'forearm.{side}', 'chest'])
    actrl = [
        (S - adir * 0.05 + V(0, 0, 0.01), 0.060, 0.064),
        (S + adir * 0.05, 0.070, 0.070),
        (S + adir * 0.15, 0.058, 0.055),
        (E - adir * 0.04, 0.045, 0.046),
        (E, 0.043, 0.044),
        (E + adir * 0.06, 0.050, 0.047),
        (E + adir * 0.16, 0.042, 0.040),
        (W - adir * 0.01, 0.034, 0.031),
    ]
    arings = resample(actrl, 2)

    def arm_mat(i, a, d, sx=sx, arings=arings):
        if (arings[i][0] - S).length > 0.47:
            return 'glove'
        return 'indigo' if d.x * sx < -0.55 else 'suit'   # inner arm indigo
    loft(arm, arings, 14, arm_mat)
    parts.append(arm)

    hand = Part(f'hand.{side}', [f'forearm.{side}', f'hand.{side}'])
    hctrl = [
        (W - adir * 0.02, 0.038, 0.036),
        (W + adir * 0.03, 0.026, 0.040),
        (W + adir * 0.08, 0.022, 0.046),
        (W + adir * 0.13, 0.019, 0.042),
        (W + adir * 0.17, 0.014, 0.032),
        (W + adir * 0.185, 0.006, 0.012),
    ]
    loft(hand, resample(hctrl, 1), 10, lambda i, a, d: 'glove')
    # thumb
    tb = W + adir * 0.035 + V(0, -0.03, 0)
    tdir = (adir + V(0, -0.9, 0)).normalized()
    loft(hand, [(tb, 0.014, 0.014), (tb + tdir * 0.04, 0.013, 0.012), (tb + tdir * 0.075, 0.006, 0.006)],
         8, lambda i, a, d: 'glove')
    parts.append(hand)

    leg = Part(f'leg.{side}', ['hips', f'thigh.{side}', f'shin.{side}', f'foot.{side}'])
    H_, K_, A_ = f(HIP), f(KNE), f(ANK)
    lctrl = [
        (H_ + V(-0.005 * sx, 0.005, 0.05), 0.090, 0.100),
        (H_.lerp(K_, 0.12), 0.094, 0.100),
        (H_.lerp(K_, 0.45), 0.082, 0.086),
        (H_.lerp(K_, 0.82), 0.063, 0.066),
        (K_, 0.056, 0.060),
        (K_.lerp(A_, 0.22) + V(0, 0.010, 0), 0.060, 0.068),
        (K_.lerp(A_, 0.55), 0.050, 0.053),
        (K_.lerp(A_, 0.80), 0.047, 0.048),   # boot cuff
        (A_, 0.043, 0.045),
    ]
    lrings = resample(lctrl, 2)

    def leg_mat(i, a, d, sx=sx, lrings=lrings):
        z = lrings[i][0].z
        if z < 0.2:
            return 'glove'
        return 'indigo' if d.x * sx > 0.6 else 'suit'
    loft(leg, lrings, 14, leg_mat)
    parts.append(leg)

    foot = Part(f'foot.{side}', [f'shin.{side}', f'foot.{side}'])
    fx = A_.x
    fctrl = [  # y, half width, half height, zc
        (0.070, 0.030, 0.030, 0.065), (0.050, 0.043, 0.052, 0.065), (0.010, 0.046, 0.062, 0.068),
        (-0.050, 0.050, 0.048, 0.052), (-0.110, 0.048, 0.036, 0.040), (-0.150, 0.038, 0.027, 0.033),
        (-0.172, 0.018, 0.013, 0.028),
    ]
    frings = [(V(fx, y, zc), hw, hh) for y, hw, hh, zc in fctrl]
    loft(foot, frings, 12, lambda i, a, d: 'glove', ref=V(0, 0, 1), expo=2.6)
    parts.append(foot)

    # glowing amber threads: down the outer arm, along the outer thigh
    th = Part(f'thread_arm.{side}', arm.bones + [f'hand.{side}'])
    pts = []
    for i, r in enumerate(arings[1:-1]):
        t = arings[min(i + 2, len(arings) - 1)][0] - arings[i][0]
        pts.append(ring_point(r[0], t, V(0, -1, 0), r[1], r[2], V(0.55 * sx, -0.25, 0.8).normalized(), push=0.004))
    pts.append(pts[-1] + adir * 0.03)
    loft(th, [(p, 0.0075, 0.0075) for p in pts], 5, lambda i, a, d: 'thread')
    parts.append(th)

    th2 = Part(f'thread_leg.{side}', leg.bones)
    pts = []
    for i, r in enumerate(lrings[1:9]):
        t = lrings[i + 2][0] - lrings[i][0]
        pts.append(ring_point(r[0], t, V(0, -1, 0), r[1], r[2], V(sx, 0.1, 0).normalized(), push=0.004))
    loft(th2, [(p, 0.007, 0.007) for p in pts], 5, lambda i, a, d: 'thread')
    parts.append(th2)

    # shoulder-to-spine chevron thread over the trapezius
    th3 = Part(f'thread_back.{side}', ['chest', f'shoulder.{side}'])
    a0 = V(0, 0.125, 1.33)
    a1 = V(0.10 * sx, 0.115, 1.41)
    a2 = f(SHO) + V(0, 0.03, 0.055)
    loft(th3, resample([(a0, 0.007, 0.007), (a1, 0.007, 0.007), (a2, 0.007, 0.007)], 3), 5, lambda i, a, d: 'thread')
    parts.append(th3)

# spine thread
sp = Part('thread_spine', ['hips', 'spine', 'chest', 'neck'])
pts = []
for i, r in enumerate(trings[2:-2]):
    t = trings[i + 3][0] - trings[i + 1][0]
    pts.append(ring_point(r[0], t, V(0, -1, 0), r[1], r[2], V(0, 1, 0), expo=2.4, push=0.004))
loft(sp, [(p, 0.009, 0.009) for p in pts], 5, lambda i, a, d: 'thread')
parts.append(sp)

# ── scarf: neck wrap + trailing strip ──
collar = Part('collar', ['neck', 'chest'])
cr = []
for k in range(16):
    a = 2 * math.pi * k / 16
    cr.append((V(math.cos(a) * 0.072, 0.006 + math.sin(a) * 0.074, 1.465 - 0.012 * math.sin(a)), 0.026, 0.022))
loft(collar, cr, 8, lambda i, a, d: 'scarf', ref=V(0, 0, 1), closed=True)
parts.append(collar)

scarf = Part('scarf', ['chest', 'scarf1', 'scarf2', 'scarf3'])
sctrl = [
    (V(0, 0.085, 1.47), 0.095, 0.012), (V(0, 0.125, 1.36), 0.092, 0.010), (V(0.004, 0.15, 1.24), 0.086, 0.009),
    (V(0.008, 0.175, 1.12), 0.078, 0.008), (V(0.006, 0.20, 1.01), 0.068, 0.008), (V(0.0, 0.222, 0.92), 0.05, 0.007),
    (V(-0.004, 0.235, 0.86), 0.02, 0.005),
]
loft(scarf, resample(sctrl, 2), 8, lambda i, a, d: 'scarf', ref=V(0, 1, 0))
parts.append(scarf)

# ───────────────────────── armature ─────────────────────────
arm_data = bpy.data.armatures.new('NightloomRig')
rig = bpy.data.objects.new('NightloomRig', arm_data)
scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='EDIT')
eb = {}
for name, (h, t, p) in BONES.items():
    b = arm_data.edit_bones.new(name)
    b.head, b.tail = h, t
    b.roll = 0.0
    eb[name] = b
for name, (h, t, p) in BONES.items():
    if p:
        eb[name].parent = eb[p]
        eb[name].use_connect = (eb[p].tail - h).length < 1e-4 and name not in ('scarf1',)
bpy.ops.object.mode_set(mode='OBJECT')

SEGS = {n: (h, t) for n, (h, t, p) in BONES.items()}

def seg_dist(p, a, b):
    ab = b - a
    u = max(0.0, min(1.0, (p - a).dot(ab) / ab.length_squared))
    return (p - (a + ab * u)).length

# ───────────────────────── build mesh + weights ─────────────────────────
mesh = bpy.data.meshes.new('Nightloom')
obj = bpy.data.objects.new('Nightloom', mesh)
scene.collection.objects.link(obj)
for name in MAT_ORDER:
    mesh.materials.append(M[name])
bm = bmesh.new()
deform = bm.verts.layers.deform.verify()
group_index = {}
for name in BONES:
    group_index[name] = len(obj.vertex_groups)
    obj.vertex_groups.new(name=name)

for part in parts:
    bvs = []
    for p in part.verts:
        v = bm.verts.new(p)
        ws = []
        for bn in part.bones:
            a, b = SEGS[bn]
            d = seg_dist(p, a, b)
            ws.append((1.0 / (d + 0.012) ** 4, bn))
        ws.sort(reverse=True)
        ws = ws[:3]
        tot = sum(w for w, _ in ws)
        for w, bn in ws:
            if w / tot > 0.02:
                v[deform][group_index[bn]] = w / tot
        bvs.append(v)
    for fidx, m in zip(part.faces, part.fmat):
        try:
            fc = bm.faces.new([bvs[i] for i in fidx])
            fc.material_index = MAT_ORDER.index(m)
            fc.smooth = True
        except ValueError:
            pass
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
bm.to_mesh(mesh)
bm.free()
mesh.update()

obj.parent = rig
mod = obj.modifiers.new('Armature', 'ARMATURE')
mod.object = rig

tris = sum(len(p.vertices) - 2 for p in mesh.polygons)
print(f'[hero] verts={len(mesh.vertices)} tris={tris} bones={len(BONES)}')

# ───────────────────────── animation ─────────────────────────
pb = rig.pose.bones
for b in pb:
    b.rotation_mode = 'QUATERNION'
REST = {b.name: b.bone.matrix_local.to_3x3() for b in pb}


def q_world(rx, ry, rz):
    return Euler((math.radians(rx), math.radians(ry), math.radians(rz)), 'XYZ').to_quaternion()


def mirror_pose(p):
    out = {}
    for k, v in p.items():
        if k == 'loc':
            out[k] = (-v[0], v[1], v[2]); continue
        nk = k[:-2] + ('.R' if k.endswith('.L') else '.L') if k.endswith(('.L', '.R')) else k
        out[nk] = (v[0], -v[1], -v[2])
    return out


def sym(p):
    """Expand '.S' (symmetric) keys into .L and mirrored .R."""
    out = {}
    for k, v in p.items():
        if k.endswith('.S'):
            out[k[:-2] + '.L'] = v
            out[k[:-2] + '.R'] = (v[0], -v[1], -v[2])
        else:
            out[k] = v
    return out


def apply_pose(pose, frame):
    for b in pb:
        r = pose.get(b.name, (0, 0, 0))
        R = REST[b.name]
        qw = q_world(*r).to_matrix()
        local = (R.inverted() @ qw @ R).to_quaternion()
        b.rotation_quaternion = local
        b.keyframe_insert('rotation_quaternion', frame=frame)
        if b.name == 'hips':
            loc = Vector(pose.get('loc', (0, 0, 0)))
            b.location = R.inverted() @ loc
            b.keyframe_insert('location', frame=frame)


ACTIONS = []

def make_action(name, keys, loop=True):
    act = bpy.data.actions.new(name)
    act.use_fake_user = True
    rig.animation_data_create()
    rig.animation_data.action = act
    last = keys[-1][0]
    for fr, pose in keys:
        apply_pose(pose, fr)
    for fc in act.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = 'BEZIER'
    ACTIONS.append((act, last))
    return act

# base relaxed arms (rest is an A-pose at ~45 degrees)
REL = {'upper_arm.S': (-4, 32, 0), 'forearm.S': (-14, 0, 0)}

idle0 = sym({**REL, 'spine': (3, 0, 0), 'chest': (-3, 0, 0), 'head': (-2, 0, 0), 'thigh.S': (0, -4, 0),
             'foot.S': (0, 0, -6), 'scarf1': (8, 0, 4), 'scarf2': (6, 0, 0), 'scarf3': (4, 0, 0)})
idle1 = sym({'upper_arm.S': (-2, 30, 0), 'forearm.S': (-17, 0, 0), 'spine': (2, 0, 0), 'chest': (-5, 0, 0),
             'head': (-3, 0, 2), 'thigh.S': (0, -4, 0), 'foot.S': (0, 0, -6), 'loc': (0, 0, 0.006),
             'scarf1': (10, 0, -5), 'scarf2': (9, 0, 3), 'scarf3': (6, 0, 4)})
make_action('idle', [(0, idle0), (24, idle1), (48, idle0)])

run0 = sym({'spine': (12, 0, 0), 'chest': (4, 0, 0), 'head': (-12, 0, 0), 'hips': (0, 0, 8), 'loc': (0, 0, -0.03),
            'scarf1': (40, 0, 0), 'scarf2': (20, 0, 0), 'scarf3': (15, 0, 0)})
run0.update({'thigh.L': (-42, 0, 0), 'shin.L': (18, 0, 0), 'foot.L': (-12, 0, 0),
             'thigh.R': (28, 0, 0), 'shin.R': (62, 0, 0), 'foot.R': (20, 0, 0),
             'upper_arm.L': (42, 30, 0), 'forearm.L': (-55, 0, 0),
             'upper_arm.R': (-48, -28, 0), 'forearm.R': (-85, 0, 0), 'chest': (4, 0, -10)})
run1 = sym({'spine': (12, 0, 0), 'head': (-12, 0, 0), 'loc': (0, 0, 0.045),
            'scarf1': (48, 0, 0), 'scarf2': (28, 0, 0), 'scarf3': (22, 0, 0)})
run1.update({'thigh.L': (-8, 0, 0), 'shin.L': (25, 0, 0), 'foot.L': (0, 0, 0),
             'thigh.R': (-20, 0, 0), 'shin.R': (105, 0, 0), 'foot.R': (25, 0, 0),
             'upper_arm.L': (5, 32, 0), 'forearm.L': (-60, 0, 0),
             'upper_arm.R': (-8, -32, 0), 'forearm.R': (-70, 0, 0), 'chest': (4, 0, 0)})
make_action('run', [(0, run0), (4, run1), (8, mirror_pose(run0)), (12, mirror_pose(run1)), (16, run0)])

# wall-run: same cycle, stronger lean and pumping arms
def lean(p, extra):
    q = dict(p)
    for k, v in extra.items():
        a = q.get(k, (0, 0, 0))
        q[k] = (a[0] + v[0], a[1] + v[1], a[2] + v[2])
    return q
wr = {'spine': (8, 0, 0), 'chest': (4, 0, 0), 'upper_arm.L': (0, -10, 0), 'upper_arm.R': (0, 10, 0)}
make_action('wallrun', [(0, lean(run0, wr)), (4, lean(run1, wr)), (8, lean(mirror_pose(run0), wr)),
                        (12, lean(mirror_pose(run1), wr)), (16, lean(run0, wr))])

jump0 = sym({'thigh.S': (-35, -3, 0), 'shin.S': (60, 0, 0), 'foot.S': (-25, 0, 0), 'spine': (18, 0, 0),
             'upper_arm.S': (45, 20, 0), 'forearm.S': (-20, 0, 0), 'loc': (0, 0, -0.18), 'head': (-10, 0, 0)})
jump1 = sym({'spine': (-4, 0, 0), 'head': (-6, 0, 0), 'scarf1': (-20, 0, 0)})
jump1.update({'thigh.L': (-60, 0, 0), 'shin.L': (80, 0, 0), 'thigh.R': (8, 0, 0), 'shin.R': (25, 0, 0),
              'foot.L': (20, 0, 0), 'foot.R': (30, 0, 0),
              'upper_arm.L': (30, 10, 0), 'forearm.L': (-30, 0, 0), 'upper_arm.R': (-75, 10, 0), 'forearm.R': (-30, 0, 0)})
jump2 = sym({'thigh.S': (-55, -6, 0), 'shin.S': (95, 0, 0), 'foot.S': (25, 0, 0), 'spine': (10, 0, 0),
             'upper_arm.S': (-15, -25, 0), 'forearm.S': (-40, 0, 0), 'scarf1': (-35, 0, 0), 'scarf2': (-20, 0, 0)})
make_action('jump', [(0, jump0), (5, jump1), (12, jump2)], loop=False)

fall0 = sym({'thigh.S': (-20, -6, 0), 'shin.S': (40, 0, 0), 'foot.S': (20, 0, 0), 'spine': (-6, 0, 0),
             'upper_arm.S': (-25, -45, 0), 'forearm.S': (-35, 0, 0), 'scarf1': (-60, 0, 0), 'scarf2': (-30, 0, 0),
             'scarf3': (-20, 0, 0), 'head': (8, 0, 0)})
fall0.update({'thigh.L': (-40, -6, 0), 'shin.L': (70, 0, 0)})
fall1 = dict(fall0)
fall1.update(sym({'upper_arm.S': (-35, -55, 0), 'scarf1': (-70, 0, 8), 'scarf2': (-40, 0, -8)}))
fall1.update({'thigh.R': (-35, 6, 0), 'shin.R': (75, 0, 0), 'thigh.L': (-15, -6, 0), 'shin.L': (35, 0, 0)})
make_action('fall', [(0, fall0), (12, fall1), (24, fall0)])

# swing: right hand up on the silk, left arm out for balance, legs pump
sw0 = sym({'spine': (-6, 0, 0), 'chest': (-4, 0, 4), 'head': (-4, 0, -6), 'scarf1': (55, 0, 0), 'scarf2': (30, 0, 0),
           'scarf3': (20, 0, 0)})
sw0.update({'upper_arm.R': (-12, 128, 0), 'forearm.R': (-6, 0, 0), 'hand.R': (0, 0, 0),
            'upper_arm.L': (-25, -35, 0), 'forearm.L': (-45, 0, 0),
            'thigh.L': (-40, 0, 0), 'shin.L': (55, 0, 0), 'foot.L': (15, 0, 0),
            'thigh.R': (-12, 0, 0), 'shin.R': (35, 0, 0), 'foot.R': (20, 0, 0)})
sw1 = dict(sw0)
sw1.update({'thigh.L': (-18, 0, 0), 'shin.L': (75, 0, 0), 'thigh.R': (-32, 0, 0), 'shin.R': (30, 0, 0),
            'upper_arm.L': (-10, -45, 0), 'forearm.L': (-35, 0, 0), 'spine': (4, 0, 0),
            'scarf1': (65, 0, 6), 'scarf2': (40, 0, -6)})
make_action('swing', [(0, sw0), (12, sw1), (24, sw0)])

# climb: facing the wall, alternating reach
cl0 = sym({'spine': (8, 0, 0), 'head': (-25, 0, 0), 'scarf1': (25, 0, 0)})
cl0.update({'upper_arm.L': (-150, 0, 0), 'forearm.L': (-30, 0, 0), 'upper_arm.R': (-80, 5, 0), 'forearm.R': (-75, 0, 0),
            'thigh.L': (-25, -8, 0), 'shin.L': (45, 0, 0), 'thigh.R': (-70, 8, 0), 'shin.R': (100, 0, 0),
            'foot.L': (-20, 0, 0), 'foot.R': (-25, 0, 0)})
make_action('climb', [(0, cl0), (12, mirror_pose(cl0)), (24, cl0)])

gl0 = sym({'upper_arm.S': (-12, -48, 0), 'forearm.S': (-6, 0, 0), 'hand.S': (0, 0, 0), 'spine': (-10, 0, 0),
           'chest': (-6, 0, 0), 'head': (-45, 0, 0), 'thigh.S': (8, -5, 0), 'shin.S': (18, 0, 0), 'foot.S': (35, 0, 0),
           'scarf1': (90, 0, 0), 'scarf2': (10, 0, 0), 'scarf3': (6, 0, 0)})
gl1 = dict(gl0)
gl1.update(sym({'upper_arm.S': (-8, -42, 0), 'scarf1': (95, 0, 6), 'scarf2': (14, 0, -8), 'scarf3': (10, 0, 8),
                'thigh.S': (12, -5, 0)}))
make_action('glide', [(0, gl0), (12, gl1), (24, gl0)])

dv0 = sym({'upper_arm.S': (48, 36, 0), 'forearm.S': (-4, 0, 0), 'spine': (-6, 0, 0), 'head': (-55, 0, 0),
           'thigh.S': (6, 3, 0), 'shin.S': (8, 0, 0), 'foot.S': (45, 0, 0),
           'scarf1': (120, 0, 0), 'scarf2': (10, 0, 0), 'scarf3': (5, 0, 0)})
dv1 = dict(dv0)
dv1.update(sym({'scarf1': (118, 0, 8), 'scarf2': (14, 0, -10), 'scarf3': (10, 0, 10), 'upper_arm.S': (52, 34, 0)}))
make_action('dive', [(0, dv0), (6, dv1), (12, dv0)])

zp0 = sym({'spine': (14, 0, 0), 'head': (-18, 0, 0), 'scarf1': (75, 0, 0), 'scarf2': (25, 0, 0), 'scarf3': (15, 0, 0)})
zp0.update({'upper_arm.R': (-145, 30, 0), 'forearm.R': (-10, 0, 0),
            'upper_arm.L': (40, 25, 0), 'forearm.L': (-30, 0, 0),
            'thigh.L': (-70, -5, 0), 'shin.L': (105, 0, 0), 'thigh.R': (-35, 5, 0), 'shin.R': (85, 0, 0),
            'foot.L': (25, 0, 0), 'foot.R': (25, 0, 0)})
zp1 = dict(zp0)
zp1.update({'scarf1': (80, 0, 8), 'scarf2': (30, 0, -8), 'thigh.L': (-62, -5, 0), 'thigh.R': (-42, 5, 0)})
make_action('zip', [(0, zp0), (6, zp1), (12, zp0)])

ld0 = sym({'loc': (0, 0, -0.34), 'thigh.S': (-80, -10, 0), 'shin.S': (125, 0, 0), 'foot.S': (-45, 0, 0),
           'spine': (32, 0, 0), 'chest': (8, 0, 0), 'head': (-30, 0, 0),
           'upper_arm.S': (-20, -30, 0), 'forearm.S': (-20, 0, 0), 'scarf1': (-30, 0, 0), 'scarf2': (-15, 0, 0)})
ld0.update({'upper_arm.L': (-35, 25, 0), 'forearm.L': (-10, 0, 0)})
ld1 = sym({'loc': (0, 0, -0.26), 'thigh.S': (-62, -8, 0), 'shin.S': (100, 0, 0), 'foot.S': (-38, 0, 0),
           'spine': (26, 0, 0), 'head': (-24, 0, 0), 'upper_arm.S': (-8, 0, 0), 'forearm.S': (-20, 0, 0),
           'scarf1': (20, 0, 0)})
make_action('land', [(0, ld0), (4, ld1), (14, idle0)], loop=False)

# push every action into its own NLA track so the exporter keeps them all
rig.animation_data.action = None
for act, last in ACTIONS:
    tr = rig.animation_data.nla_tracks.new()
    tr.name = act.name
    st = tr.strips.new(act.name, 0, act)
    tr.mute = True
print('[hero] actions:', [a.name for a, _ in ACTIONS])

# ───────────────────────── export ─────────────────────────
os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.object.select_all(action='DESELECT')
rig.select_set(True); obj.select_set(True)
bpy.ops.export_scene.gltf(
    filepath=os.path.abspath(OUT), export_format='GLB', use_selection=True,
    export_skins=True, export_animations=True, export_animation_mode='ACTIONS',
    export_force_sampling=True, export_frame_step=1, export_def_bones=False,
    export_apply=False, export_yup=True, export_materials='EXPORT', export_image_format='NONE',
)
print('[hero] exported', os.path.abspath(OUT), os.path.getsize(OUT))

# ───────────────────────── preview renders ─────────────────────────
if PREVIEW:
    scene.render.engine = 'BLENDER_WORKBENCH'
    scene.display.shading.light = 'STUDIO'
    scene.display.shading.color_type = 'MATERIAL'
    scene.render.resolution_x, scene.render.resolution_y = 420, 560
    world = bpy.data.worlds.new('w'); scene.world = world
    cam_d = bpy.data.cameras.new('cam'); cam_d.type = 'ORTHO'; cam_d.ortho_scale = 2.3
    cam = bpy.data.objects.new('cam', cam_d); scene.collection.objects.link(cam); scene.camera = cam
    # emissive colors read as flat in workbench; fine for a shape check
    shots = [('face', None, 0, 25), ('rest', None, 0, 0), ('idle', 'idle', 0, 30), ('run', 'run', 0, 30), ('swing', 'swing', 0, 30),
             ('glide', 'glide', 0, 70), ('climb', 'climb', 0, 30), ('land', 'land', 0, 30), ('zip', 'zip', 0, 30),
             ('dive', 'dive', 0, 70), ('back', 'idle', 0, 180)]
    acts = {a.name: a for a, _ in ACTIONS}
    for tr in rig.animation_data.nla_tracks:
        tr.mute = True
    for label, an, fr, yaw in shots:
        rig.animation_data.action = acts[an] if an else None
        if not an:
            for b in pb:
                b.rotation_quaternion = Quaternion(); b.location = Vector()
        scene.frame_set(fr)
        cam_d.ortho_scale = 0.6 if label == 'face' else 2.3
        a = math.radians(yaw)
        cam.location = Vector((math.sin(a) * -4 * -1, -math.cos(a) * 4, 1.0))
        cam.location = Vector((4 * math.sin(a), -4 * math.cos(a), 1.6 if label == 'face' else 0.95))
        cam.rotation_euler = Euler((math.radians(90), 0, a), 'XYZ')
        scene.render.filepath = f'/tmp/hero_{label}.png'
        bpy.ops.render.render(write_still=True)
    print('[hero] previews written')
