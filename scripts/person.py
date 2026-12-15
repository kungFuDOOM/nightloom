"""Build a person for the game from the MakeHuman base body, on the player's skeleton.

  python3 scripts/person.py MPFB_DATA out/scans/Carla.glb scripts/people/NAME.json out/scans/people/NAME.glb [FACEKIT]

MPFB_DATA is the data directory of MakeHuman's MPFB 2 (src/mpfb/data in its source,
CC0 1.0): the base mesh, the body targets, the game-engine rig and its weights. Only
those data files are read. Needs numpy.

The body is shaped by the person's macro settings (gender, age, muscle, weight, ...) and
any extra targets, then moved bone by bone onto the player's bind pose, so every motion,
cut and stitch made for the player fits. The head is placed and scaled so its eyes sit
where the player's eyes are. Only what the game draws is kept (face, hands, legs): the
jacket covers the rest. The written model has the player's skeleton and no animation.

A person with a "face" entry takes a head and neck from the ICT Face Model instead
(ICT-FaceKit, MIT licence, (c) 2020 USC Institute for Creative Technologies): its
identity and expression shapes, mixed by the weights given, are built from light stage
scans. FACEKIT is the kit's FaceXModel directory; only its OBJ files are read. The eye
openings and the parted lips are closed over for the painted face, the head is placed
like the MakeHuman one, and it takes the skin weights of the MakeHuman head it replaces.
"""
import gzip, json, os, struct, sys, zlib
import numpy as np

DATA = None

def load_obj():
    path = os.path.join(DATA, '3dobjs', 'base.obj')
    V, VT, F, FT, G = [], [], [], [], []
    group = None
    for line in open(path):
        if line.startswith('v '): V.append([float(x) for x in line.split()[1:4]])
        elif line.startswith('vt '): VT.append([float(x) for x in line.split()[1:3]])
        elif line.startswith('g '): group = line.split()[1]
        elif line.startswith('f '):
            idx = [p.split('/') for p in line.split()[1:]]
            F.append([int(p[0])-1 for p in idx]); FT.append([int(p[1])-1 for p in idx]); G.append(group)
    return np.array(V), np.array(VT), F, FT, G

_cache = {}
def target(rel):
    if rel in _cache: return _cache[rel]
    path = os.path.join(DATA, 'targets', rel)
    if not path.endswith('.gz'): path += '.target.gz'
    ids, d = [], []
    with gzip.open(path, 'rt') as f:
        for line in f:
            s = line.split()
            if len(s) == 4 and not line.startswith('#'):
                ids.append(int(s[0])); d.append([float(x) for x in s[1:]])
    _cache[rel] = (np.array(ids, dtype=int), np.array(d).reshape(-1, 3))
    return _cache[rel]

def weights(p):
    g = p['gender']; a = p['age']
    out = {}
    gen = {'female': 1-g, 'male': g}
    if a < .5:
        baby = max(0, 1-a*5.333); young = max(0, (a-.1875)*3.2); child = max(0, min(1, 5.333*a)-young)
        age = {'baby': baby, 'child': child, 'young': young, 'old': 0}
    else:
        old = max(0, a*2-1); age = {'young': 1-old, 'old': old, 'baby': 0, 'child': 0}
    def tri(v, lo, av, hi):
        return {lo: 1-v*2, av: v*2, hi: 0} if v < .5 else {lo: 0, av: 2-v*2, hi: v*2-1}
    mus = tri(p['muscle'], 'minmuscle', 'averagemuscle', 'maxmuscle')
    wei = tri(p['weight'], 'minweight', 'averageweight', 'maxweight')
    h = p.get('height', .5); pr = p.get('proportions', .5)
    hei = {'minheight': max(0, 1-2*h), 'maxheight': max(0, 2*h-1)}
    pro = {'uncommonproportions': max(0, 1-2*pr), 'idealproportions': max(0, 2*pr-1)}
    race = {k: p[k] for k in ('african', 'asian', 'caucasian')}
    s = sum(race.values()); race = {k: v/s for k, v in race.items()}
    for r, rv in race.items():
        for gk, gv in gen.items():
            for ak, av in age.items():
                w = rv*gv*av
                if w > 1e-4: out['macrodetails/%s-%s-%s' % (r, gk, ak)] = w
    for gk, gv in gen.items():
        for ak, av in age.items():
            for mk, mv in mus.items():
                for wk, wv in wei.items():
                    base = gv*av*mv*wv
                    if base < 1e-5: continue
                    out['macrodetails/universal-%s-%s-%s-%s' % (gk, ak, mk, wk)] = base
                    for hk, hv in hei.items():
                        if hv*base > 1e-5: out['macrodetails/height/%s-%s-%s-%s-%s' % (gk, ak, mk, wk, hk)] = hv*base
                    if ak != 'baby':
                        for pk, pv in pro.items():
                            if pv*base > 1e-5: out['macrodetails/proportions/%s-%s-%s-%s-%s' % (gk, ak, mk, wk, pk)] = pv*base
    return out

def build(p, extra=()):
    V, VT, F, FT, G = load_obj()
    V = V.copy()
    for rel, w in list(weights(p).items()) + list(extra):
        try: ids, d = target(rel)
        except FileNotFoundError: sys.exit('Missing target '+rel)
        V[ids] += w*d
    return V*.1, VT, F, FT, G   # decimetres to metres

def groups():
    return json.load(open(os.path.join(DATA, 'mesh_metadata', 'basemesh_vertex_groups.json')))

def members(name, g=None):
    g = g or groups()
    return np.concatenate([np.arange(a, b+1) for a, b in g[name]])

def joints(V, rig='game_engine'):
    r = json.load(open(os.path.join(DATA, 'rigs', 'standard', 'rig.%s.json' % rig)))
    g = groups()
    def where(spec):
        s = spec['strategy']
        if s == 'CUBE': return V[members(spec['cube_name'], g)].mean(0)
        if s == 'MEAN': return V[spec['vertex_indices']].mean(0)
        if s == 'VERTEX': return V[spec['vertex_index']]
        raise ValueError(s)
    return {b: (where(d['head']), where(d['tail']), d['parent']) for b, d in r.items()}

def skin(rig='game_engine'):
    return json.load(open(os.path.join(DATA, 'rigs', 'standard', 'weights.%s.json' % rig)))['weights']

def read_glb(path):
    f = open(path, 'rb').read()
    n = struct.unpack('<I', f[12:16])[0]
    j = json.loads(f[20:20+n]); b0 = 20+n
    m = struct.unpack('<I', f[b0:b0+4])[0]
    return j, f[b0+8:b0+8+m]

def accessor(j, bin_, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]
    dt = {5126: np.float32, 5123: np.uint16, 5125: np.uint32}[a['componentType']]
    k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
    off = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    return np.frombuffer(bin_, dt, a['count']*k, off).reshape(a['count'], k)

def rig_joints(j, bin_):
    names = [j['nodes'][i]['name'] for i in j['skins'][0]['joints']]
    ibm = accessor(j, bin_, j['skins'][0]['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1)
    world = np.linalg.inv(ibm)
    return names, world, {n: world[i][:3, 3] for i, n in enumerate(names)}

# MakeHuman game-engine bones -> the rig's bones, and each rig bone's tail joint.
MAP = {'Root': 'root', 'pelvis': 'hip', 'spine_01': 'spine_01', 'spine_02': 'spine_02', 'spine_03': 'spine_03',
       'neck_01': 'neck', 'head': 'head'}
for s in 'lr':
    MAP.update({f'clavicle_{s}': f'shoulder_{s}', f'upperarm_{s}': f'upperarm_{s}', f'lowerarm_{s}': f'lowerarm_{s}',
                f'hand_{s}': f'hand_{s}', f'thigh_{s}': f'upperleg_{s}', f'calf_{s}': f'lowerleg_{s}',
                f'foot_{s}': f'foot_{s}', f'ball_{s}': f'ball_{s}'})
    for f in ('thumb', 'index', 'middle', 'ring', 'pinky'):
        for k in '123': MAP[f'{f}_0{k}_{s}'] = f'{f}_0{k}_{s}'
TAIL = {'hip': 'spine_01', 'spine_01': 'spine_02', 'spine_02': 'spine_03', 'spine_03': 'neck', 'neck': 'head', 'head': 'head_end'}
for s in 'lr':
    TAIL.update({f'shoulder_{s}': f'upperarm_{s}', f'upperarm_{s}': f'lowerarm_{s}', f'lowerarm_{s}': f'hand_{s}',
                 f'hand_{s}': f'middle_01_{s}', f'upperleg_{s}': f'lowerleg_{s}', f'lowerleg_{s}': f'foot_{s}',
                 f'foot_{s}': f'ball_{s}', f'ball_{s}': f'foot_end_{s}'})
    for f in ('thumb', 'index', 'middle', 'ring', 'pinky'):
        TAIL.update({f'{f}_01_{s}': f'{f}_02_{s}', f'{f}_02_{s}': f'{f}_03_{s}', f'{f}_03_{s}': f'{f}_end_{s}'})
MH_TAIL = {}  # MakeHuman bone tails to use instead of the rig file's (short end bones)
for s in 'lr':
    MH_TAIL[f'hand_{s}'] = f'middle_01_{s}'

def unit(v): return v/np.linalg.norm(v)

def frame(primary, secondary):
    x = unit(primary); z = unit(np.cross(x, secondary)); y = np.cross(z, x)
    return np.stack([x, y, z], 1)

def bone_matrix(H, T, h, t, sec_src=None, sec_dst=None, girth=1.0):
    a, b = T-H, t-h
    if sec_src is None:
        # Minimal rotation from a to b.
        u, w = unit(a), unit(b); c = np.cross(u, w); d = np.dot(u, w)
        if np.linalg.norm(c) < 1e-8: R = np.eye(3)
        else:
            K = np.array([[0, -c[2], c[1]], [c[2], 0, -c[0]], [-c[1], c[0], 0]])
            R = np.eye(3)+K+K@K*(1/(1+d))
        Fs = frame(a, np.cross(a, [0.123, 0.456, 0.789]))  # any frame around a
    else:
        Fs, Fd = frame(a, sec_src), frame(b, sec_dst)
        R = Fd@Fs.T
    s = np.linalg.norm(b)/np.linalg.norm(a)
    # Scale along the bone, keep (or set) girth across it, in the source frame.
    Fa = frame(a, sec_src if sec_src is not None else np.cross(a, [0.123, 0.456, 0.789]))
    S = Fa@np.diag([s, girth, girth])@Fa.T
    M = np.eye(4); M[:3, :3] = R@S; M[:3, 3] = h-(R@S)@H
    return M

def similarity(src_pts, dst_pts, src_axes, dst_axes, scale):
    R = frame(*dst_axes)@frame(*src_axes).T
    M = np.eye(4); M[:3, :3] = R*scale; M[:3, 3] = dst_pts-(R*scale)@src_pts
    return M

def obj_points(path):
    return np.array([l.split()[1:4] for l in open(path) if l.startswith('v ')], float)

def fill(loop, P):
    """Close a boundary loop with rings shrinking to its centre: new points, triangles."""
    c = P[loop].mean(0); new, tris = [], []
    rings = [list(loop)]
    base = len(P)
    for t in (.62, .3):
        ring = []
        for v in loop:
            new.append(c+(P[v]-c)*t); ring.append(base+len(new)-1)
        rings.append(ring)
    new.append(c); centre = base+len(new)-1
    n = len(loop)
    for a, b in zip(rings, rings[1:]):
        for k in range(n):
            k2 = (k+1) % n
            tris += [[a[k], a[k2], b[k2]], [a[k], b[k2], b[k]]]
    last = rings[-1]
    tris += [[last[k], last[(k+1) % n], centre] for k in range(n)]
    return np.array(new), tris

def ict_head(kit, face):
    """The ICT face and head-and-neck (cm, +Y up, +Z forward) with eyes and lips closed."""
    P = obj_points(os.path.join(kit, 'generic_neutral_mesh.obj'))
    N0 = P.copy()
    ident = face.get('identity', {})
    if isinstance(ident, list): ident = dict(enumerate(ident))
    for k, w in ident.items():
        if w: P += w*(obj_points(os.path.join(kit, 'identity%03d.obj' % int(k)))-N0)
    for name, w in face.get('expression', {}).items():
        if w: P += w*(obj_points(os.path.join(kit, name+'.obj'))-N0)
    eyes = P[21451:23021].mean(0), P[23021:24591].mean(0)
    polys = []
    for l in open(os.path.join(kit, 'generic_neutral_mesh.obj')):
        if l.startswith('f '): polys.append([int(q.split('/')[0])-1 for q in l.split()[1:]])
    polys = polys[:11144]  # the face, then the head and neck
    tris = []
    for f in polys: tris += [f[:3]] if len(f) == 3 else [[f[0], f[1], f[2]], [f[0], f[2], f[3]]]
    # Boundary loops: two eyes, the lips, and the base of the neck (left open).
    from collections import Counter, defaultdict
    edges = Counter()
    for f in polys:
        for a, b in zip(f, f[1:]+f[:1]): edges[(a, b)] += 1
    nxt = {a: b for (a, b) in edges if (b, a) not in edges}
    loops, seen = [], set()
    for v in nxt:
        if v in seen: continue
        loop = [v]; seen.add(v)
        while nxt[loop[-1]] not in seen: loop.append(nxt[loop[-1]]); seen.add(loop[-1])
        loops.append(loop)
    P = P[:11248]
    for loop in loops:
        if P[loop][:, 1].min() < -12: continue   # the neck stays open under the collar
        new, t = fill(loop[::-1], P)
        P = np.r_[P, new]; tris += t
    return P, np.array(tris), eyes

def main(rig_path, person_path, out_path, kit=None):
    person = json.load(open(person_path))
    j, bin_ = read_glb(rig_path)
    names, world, rig = rig_joints(j, bin_)
    V, VT, F, FT, G = build(person['macro'], person.get('targets', {}).items())
    J = joints(V)
    Fb = [f for f, g in zip(F, G) if g == 'body']
    # Triangulate quads.
    tris = []
    for f in Fb:
        tris += [[f[0], f[1], f[2]]] if len(f) == 3 else [[f[0], f[1], f[2]], [f[0], f[2], f[3]]]
    W = skin()
    nb = len(V)
    bones = list(MAP)
    Wm = np.zeros((nb, len(bones)))
    for k, bname in enumerate(bones):
        for vi, w in W.get(bname, []): Wm[vi, k] += w
    # Per-bone transforms onto the rig's bind pose.
    Ms = []
    girth = person.get('girth', {})
    eyeL = V[members('helper-l-eye')].mean(0); eyeR = V[members('helper-r-eye')].mean(0)
    for bname in bones:
        rb = MAP[bname]
        H, T = J[bname][0], J[MH_TAIL[bname]][0] if bname in MH_TAIL else J[bname][1]
        h = rig[rb]; t = rig[TAIL[rb]] if rb in TAIL else h+(T-H)
        if bname == 'Root':
            M = np.eye(4); M[:3, 3] = h-H; Ms.append(M); continue
        if bname == 'head':
            # Eyes onto the rig's eyes, scaled by the eye spacing (times an optional head scale).
            src_mid, dst_mid = (eyeL+eyeR)/2, (rig['eye_l']+rig['eye_r'])/2
            k = np.linalg.norm(rig['eye_l']-rig['eye_r'])/np.linalg.norm(eyeL-eyeR)*person.get('head_scale', 1)
            M = similarity(src_mid, dst_mid, (eyeL-eyeR, T-H), (rig['eye_l']-rig['eye_r'], t-h), k)
            Ms.append(M); continue
        sec = None
        if bname.startswith(('hand', 'thumb', 'index', 'middle', 'ring', 'pinky')):
            s = bname[-1]
            sec = (J[f'index_01_{s}'][0]-J[f'pinky_01_{s}'][0], rig[f'index_01_{s}']-rig[f'pinky_01_{s}'])
        elif bname in ('pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01'):
            sec = (J['thigh_l'][0]-J['thigh_r'][0], rig['upperleg_l']-rig['upperleg_r'])
        g = girth.get(bname, girth.get(bname.rsplit('_', 1)[0] if bname[-2] == '_' else bname, 1.0))
        Ms.append(bone_matrix(H, T, h, t, *(sec or (None, None)), girth=g))
    Ms = np.array(Ms)
    tot = Wm.sum(1, keepdims=True); tot[tot == 0] = 1; Wn = Wm/tot
    Vh = np.c_[V, np.ones(nb)]
    out = np.einsum('vb,bij,vj->vi', Wn, Ms, Vh)[:, :3]
    # Every vertex takes its mapped bones' weights; the head's own helpers are not drawn.
    Wn2 = Wn
    # The jacket covers the chest, shoulders and upper arms: the game never
    # draws them, so leave out every triangle that moves with them.
    dominant = np.array([MAP[bones[k]] for k in np.argmax(Wn2, 1)])
    hidden = np.isin(dominant, ['spine_02', 'spine_03', 'shoulder_l', 'shoulder_r', 'upperarm_l', 'upperarm_r'])
    if 'face' in person:
        # The scanned head and neck replace MakeHuman's.
        if not kit: sys.exit('This person needs the FaceKit directory (FACEKIT)')
        face = person['face']
        hidden |= np.isin(dominant, ['head', 'neck'])
        Q, T, (eL, eR) = ict_head(kit, face)
        el, er = rig['eye_l'], rig['eye_r']
        dst_mid = (el+er)/2; dst_mid[1] += face.get('raise', 0)/1000
        k = np.linalg.norm(el-er)/np.linalg.norm(eL-eR)*person.get('head_scale', 1)
        a = np.radians(face.get('pitch', 0))
        up = np.array([0, np.cos(a), np.sin(a)])
        M = similarity((eL+eR)/2, dst_mid, (np.array([1., 0, 0]), np.array([0, 1., 0])),
                       (np.array([1., 0, 0]), up), k)
        Q = (np.c_[Q, np.ones(len(Q))]@M.T)[:, :3]
        # Each new point takes the weights of the nearest MakeHuman head and neck points.
        near = np.where(np.isin(dominant, ['head', 'neck', 'spine_03']))[0]
        Wq = np.zeros((len(Q), Wn2.shape[1]))
        for i in range(0, len(Q), 1000):
            d = np.linalg.norm(Q[i:i+1000, None, :]-out[None, near, :], axis=2)
            nn = np.argsort(d, 1)[:, :6]
            w = 1/(np.take_along_axis(d, nn, 1)+1e-3)
            Wq[i:i+1000] = np.einsum('qk,qkb->qb', w/w.sum(1, keepdims=True), Wn2[near[nn]])
        base = len(out)
        out = np.r_[out, Q]; Wn2 = np.r_[Wn2, Wq]
        hidden = np.r_[hidden, np.zeros(len(Q), bool)]
        tris = [t for t in tris if not hidden[list(t)].any()] + (T+base).tolist()
    tris = [t for t in tris if not hidden[list(t)].any()]
    used = sorted({i for t in tris for i in t})
    remap = -np.ones(len(out), int); remap[used] = np.arange(len(used))
    P = out[used].astype(np.float32); I = remap[np.array(tris)].astype(np.uint32)
    # Four strongest influences, in the rig's joint order.
    rig_index = {n: i for i, n in enumerate(names)}
    Wu = Wn2[used]
    order = np.argsort(-Wu, 1)[:, :4]
    JW = np.take_along_axis(Wu, order, 1); JW /= JW.sum(1, keepdims=True)
    JI = np.vectorize(lambda k: rig_index[MAP[bones[k]]])(order).astype(np.uint16)
    JI[JW == 0] = 0
    # Normals.
    N = np.zeros_like(P); a, b, c = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]
    fn = np.cross(b-a, c-a)
    for k in range(3): np.add.at(N, I[:, k], fn)
    N /= np.linalg.norm(N, axis=1, keepdims=True)+1e-12
    write(j, bin_, out_path, P, N.astype(np.float32), JI, JW.astype(np.float32), I, person.get('grey', 150))
    print(out_path, len(P), 'vertices', len(I), 'triangles')

def write(j, bin_, out_path, P, N, JI, JW, I, grey):
    import copy
    j = copy.deepcopy(j)
    blob = bytearray()
    views, accs = [], []
    def add(arr, kind, ctype, bounds=False):
        nonlocal blob
        blob += bytes(-len(blob) % 4)
        views.append(dict(buffer=0, byteOffset=len(blob), byteLength=arr.nbytes)); blob += arr.tobytes()
        a = dict(bufferView=len(views)-1, type=kind, count=len(arr), componentType=ctype)
        if bounds: a['min'] = arr.min(0).tolist(); a['max'] = arr.max(0).tolist()
        accs.append(a); return len(accs)-1
    UV = np.full((len(P), 2), .5, np.float32)
    mesh = dict(POSITION=add(P, 'VEC3', 5126, True), NORMAL=add(N, 'VEC3', 5126), TEXCOORD_0=add(UV, 'VEC2', 5126),
                JOINTS_0=add(JI, 'VEC4', 5123), WEIGHTS_0=add(JW, 'VEC4', 5126))
    ind = add(I.reshape(-1).astype(np.uint32), 'SCALAR', 5125)
    # Keep the rig's skin and walk: copy their accessors.
    old_acc, old_views = j['accessors'], j['bufferViews']
    def copy_acc(i):
        a = dict(old_acc[i]); v = old_views[a['bufferView']]
        data = bin_[v.get('byteOffset', 0):v.get('byteOffset', 0)+v['byteLength']]
        nonlocal blob
        blob += bytes(-len(blob) % 4)
        views.append(dict(buffer=0, byteOffset=len(blob), byteLength=len(data))); blob += data
        a['bufferView'] = len(views)-1; accs.append(a); return len(accs)-1
    j['skins'][0]['inverseBindMatrices'] = copy_acc(j['skins'][0]['inverseBindMatrices'])
    j.pop('animations', None)
    # A grey colour map: the game samples it only to shade the hands and legs.
    # Not solid: a solid map would be folded into a factor when packed.
    noise = np.random.default_rng(7).normal(0, 6, (16, 16))
    image = png(np.clip(grey+noise, 0, 255).astype(np.uint8))
    blob += bytes(-len(blob) % 4)
    views.append(dict(buffer=0, byteOffset=len(blob), byteLength=len(image))); blob += image
    j['images'] = [dict(bufferView=len(views)-1, mimeType='image/png')]
    j['textures'] = [dict(source=0)]
    j['materials'] = [dict(pbrMetallicRoughness=dict(baseColorTexture=dict(index=0), roughnessFactor=.71, metallicFactor=0))]
    j['meshes'] = [dict(primitives=[dict(attributes=mesh, indices=ind, material=0)])]
    j['accessors'], j['bufferViews'] = accs, views
    blob += bytes(-len(blob) % 4)
    j['buffers'] = [dict(byteLength=len(blob))]
    js = json.dumps(j, separators=(',', ':')).encode(); js += b' '*(-len(js) % 4)
    out = struct.pack('<III', 0x46546C67, 2, 12+8+len(js)+8+len(blob))
    out += struct.pack('<II', len(js), 0x4E4F534A)+js+struct.pack('<II', len(blob), 0x004E4942)+bytes(blob)
    open(out_path, 'wb').write(out)

def png(grey):
    """An 8-bit RGB PNG of a 2D grey array."""
    rows = b''.join(b'\0'+bytes(np.repeat(r, 3)) for r in grey)
    chunk = lambda kind, data: struct.pack('>I', len(data))+kind+data+struct.pack('>I', zlib.crc32(kind+data))
    h, w = grey.shape
    return b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0))+\
        chunk(b'IDAT', zlib.compress(rows, 9))+chunk(b'IEND', b'')

if __name__ == '__main__':
    if len(sys.argv) not in (5, 6): sys.exit(__doc__)
    DATA = sys.argv[1]
    main(*sys.argv[2:])
