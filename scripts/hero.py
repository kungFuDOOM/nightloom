"""Build the player's rig from CC0 parts only: out/scans/Hero.glb.

  python3 scripts/hero.py MPFB_DATA [OUT_DIR]

MPFB_DATA is the data directory of MakeHuman's MPFB 2 (src/mpfb/data in its
source; its assets are CC0 1.0). Only the base mesh, the macro targets, the
vertex groups and the game-engine rig and weights are read. Needs numpy.

Nightloom replaces the original game's scanned character (not redistributable)
with this one. The skeleton is placed from MakeHuman's game-engine rig on a
shaped base body, under the bone names the game's tailoring and movement code
expect (root, hip, spine_01..03, neck, head, shoulder_l, upperarm_l, ...).
Bone axes follow the convention the code assumes: local X along the bone
(towards the parent on the right side), fingers curl about local +Z.
A short procedural "Walk" clip is added. The body itself is then fitted to
the skeleton by scripts/person.py, exactly like the other people.
"""
import json, os, struct, sys
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import person

EYE_HEIGHT = 1.615  # metres: where the painted face expects the eyes
EYE_DEPTH = .088    # eyeball centres forward of the skull's axis

def unit(v): return v/np.linalg.norm(v)

def skeleton(data, spec):
    person.DATA = data
    V, *_ = person.build(spec['macro'], spec.get('targets', {}).items())
    J = person.joints(V)
    eyeL = V[person.members('helper-l-eye')].mean(0); eyeR = V[person.members('helper-r-eye')].mean(0)
    mid = (eyeL+eyeR)/2
    floor = V[person.members('body') if 'body' in person.groups() else slice(None)][:, 1].min()
    k = (EYE_HEIGHT)/(mid[1]-floor)
    off = np.array([-mid[0]*k, -floor*k, EYE_DEPTH-mid[2]*k])
    P = lambda p: p*k+off
    head = {}
    for mh, rb in person.MAP.items():
        head[rb] = P(J[mh][0])
    head['root'] = np.zeros(3)
    head['head_end'] = P(J['head'][1])
    for s in 'lr':
        head[f'foot_end_{s}'] = P(J[f'ball_{s}'][1])
        for f in ('thumb', 'index', 'middle', 'ring', 'pinky'):
            head[f'{f}_end_{s}'] = P(J[f'{f}_03_{s}'][1])
    head['eye_l'] = P(eyeL); head['eye_r'] = P(eyeR)
    # Character's left is +X in glTF (facing +Z). MakeHuman agrees; check.
    assert head['upperarm_l'][0] > 0, 'unexpected handedness'
    return head, k, off

def bones_tree():
    parent = {'root': None, 'hip': 'root', 'spine_01': 'hip', 'spine_02': 'spine_01', 'spine_03': 'spine_02',
              'neck': 'spine_03', 'head': 'neck', 'head_end': 'head', 'eye_l': 'head', 'eye_r': 'head'}
    for s in 'lr':
        parent.update({f'shoulder_{s}': 'spine_03', f'upperarm_{s}': f'shoulder_{s}', f'lowerarm_{s}': f'upperarm_{s}',
                       f'hand_{s}': f'lowerarm_{s}', f'upperleg_{s}': 'hip', f'lowerleg_{s}': f'upperleg_{s}',
                       f'foot_{s}': f'lowerleg_{s}', f'ball_{s}': f'foot_{s}', f'foot_end_{s}': f'ball_{s}'})
        for f in ('thumb', 'index', 'middle', 'ring', 'pinky'):
            parent[f'{f}_01_{s}'] = f'hand_{s}'
            parent[f'{f}_02_{s}'] = f'{f}_01_{s}'
            parent[f'{f}_03_{s}'] = f'{f}_02_{s}'
            parent[f'{f}_end_{s}'] = f'{f}_03_{s}'
    # Depth-first order: every parent before its children.
    order, todo = [], ['root']
    while todo:
        b = todo.pop(0); order.append(b)
        todo = [c for c in parent if parent[c] == b]+todo
    return parent, order

def tail_of(name, head, parent):
    t = person.TAIL.get(name)
    if t and t in head: return head[t]
    if name == 'root': return head['hip']
    if name.startswith('eye'): return head[name]+np.array([0, 0, .02])
    # Leaf: continue the parent's direction.
    p = parent[name]
    return head[name]+unit(head[name]-head[p])*.02

def frames(head, parent, order):
    W = {}
    for s, sign in (('l', 1), ('r', -1)):
        a = head[f'middle_01_{s}']-head[f'hand_{s}']
        b = head[f'index_01_{s}']-head[f'pinky_01_{s}']
        W['palm_'+s] = sign*unit(np.cross(a, b))
    out = {}
    for name in order:
        h = head[name]
        if name == 'root':
            out[name] = np.eye(4); continue
        along = unit(tail_of(name, head, parent)-h)
        side = name[-1] if name[-2] == '_' else ''
        X = -along if side == 'r' else along
        if any(name.startswith(f) for f in ('thumb', 'index', 'middle', 'ring', 'pinky', 'hand')):
            Z = unit(np.cross(along, W['palm_'+side]))
        else:
            ref = np.array([0, 0, 1.]) if abs(along[2]) < .9 else np.array([0, 1., 0])
            Z = unit(np.cross(along, ref))
            if side == 'r': Z = -Z
        Y = np.cross(Z, X)
        M = np.eye(4); M[:3, 0], M[:3, 1], M[:3, 2], M[:3, 3] = X, Y, Z, h
        out[name] = M
    return out

def quat(R):
    m = R; t = np.trace(m)
    if t > 0:
        s = np.sqrt(t+1)*2; return np.array([(m[2,1]-m[1,2])/s, (m[0,2]-m[2,0])/s, (m[1,0]-m[0,1])/s, .25*s])
    i = int(np.argmax([m[0,0], m[1,1], m[2,2]]))
    if i == 0:
        s = np.sqrt(1+m[0,0]-m[1,1]-m[2,2])*2; return np.array([.25*s, (m[0,1]+m[1,0])/s, (m[0,2]+m[2,0])/s, (m[2,1]-m[1,2])/s])
    if i == 1:
        s = np.sqrt(1+m[1,1]-m[0,0]-m[2,2])*2; return np.array([(m[0,1]+m[1,0])/s, .25*s, (m[1,2]+m[2,1])/s, (m[0,2]-m[2,0])/s])
    s = np.sqrt(1+m[2,2]-m[0,0]-m[1,1])*2; return np.array([(m[0,2]+m[2,0])/s, (m[1,2]+m[2,1])/s, .25*s, (m[1,0]-m[0,1])/s])

def qmul(a, b):
    x1, y1, z1, w1 = a; x2, y2, z2, w2 = b
    return np.array([w1*x2+x1*w2+y1*z2-z1*y2, w1*y2-x1*z2+y1*w2+z1*x2, w1*z2+x1*y2-y1*x2+z1*w2, w1*w2-x1*x2-y1*y2-z1*z2])

def axis_angle(axis, a):
    axis = unit(np.asarray(axis, float)); return np.r_[axis*np.sin(a/2), np.cos(a/2)]

def write_rig(path, order, parent, world, walk):
    blob = bytearray(); views, accs = [], []
    def add(arr, kind):
        nonlocal blob
        arr = np.ascontiguousarray(arr, np.float32)
        blob += bytes(-len(blob) % 4)
        views.append(dict(buffer=0, byteOffset=len(blob), byteLength=arr.nbytes)); blob += arr.tobytes()
        a = dict(bufferView=len(views)-1, componentType=5126, count=len(arr), type=kind)
        if kind == 'SCALAR': a['min'] = [float(arr.min())]; a['max'] = [float(arr.max())]
        accs.append(a); return len(accs)-1
    nodes = [dict(name='Hero', mesh=0, skin=0)]
    first = 1
    idx = {b: first+i for i, b in enumerate(order)}
    local = {}
    for b in order:
        L = world[b] if parent[b] is None else np.linalg.inv(world[parent[b]])@world[b]
        local[b] = L
        n = dict(name=b, translation=L[:3, 3].tolist(), rotation=quat(L[:3, :3]).tolist())
        kids = [idx[c] for c in order if parent[c] == b]
        if kids: n['children'] = kids
        nodes.append(n)
    ibm = np.array([np.linalg.inv(world[b]).T.reshape(-1) for b in order])
    skin = dict(joints=[idx[b] for b in order], skeleton=idx['root'], inverseBindMatrices=add(ibm, 'MAT4'))
    # Walk: hinge swings about each bone's local Z, one stride per second.
    fps, n = 30, 31
    t = np.arange(n)/fps
    samplers, channels = [], []
    tin = add(t, 'SCALAR')
    for b, amp, phase, bias in walk:
        q0 = quat(local[b][:3, :3])
        keys = [qmul(q0, axis_angle([0, 0, 1], bias+amp*np.sin(2*np.pi*ti+phase))) for ti in t]
        samplers.append(dict(input=tin, output=add(np.array(keys), 'VEC4'), interpolation='LINEAR'))
        channels.append(dict(sampler=len(samplers)-1, target=dict(node=idx[b], path='rotation')))
    j = dict(asset=dict(version='2.0', generator='nightloom hero.py (MakeHuman MPFB2 CC0)'), scene=0,
             scenes=[dict(nodes=[0, idx['root']])], nodes=nodes, skins=[skin],
             animations=[dict(name='Walk', samplers=samplers, channels=channels)],
             accessors=accs, bufferViews=views, buffers=[dict(byteLength=len(blob))])
    js = json.dumps(j, separators=(',', ':')).encode(); js += b' '*(-len(js) % 4)
    blob += bytes(-len(blob) % 4)
    out = struct.pack('<III', 0x46546C67, 2, 12+8+len(js)+8+len(blob))
    out += struct.pack('<II', len(js), 0x4E4F534A)+js+struct.pack('<II', len(blob), 0x004E4942)+bytes(blob)
    open(path, 'wb').write(out)

def keep_walk(rig_path, body_path):
    """person.py drops animations: copy the rig's Walk back into the body."""
    rj, rbin = person.read_glb(rig_path); bj, bbin = person.read_glb(body_path)
    blob = bytearray(bbin)
    remap = {}
    def copy(i):
        if i in remap: return remap[i]
        a = dict(rj['accessors'][i]); v = rj['bufferViews'][a['bufferView']]
        data = rbin[v.get('byteOffset', 0):v.get('byteOffset', 0)+v['byteLength']]
        blob.extend(bytes(-len(blob) % 4))
        bj['bufferViews'].append(dict(buffer=0, byteOffset=len(blob), byteLength=len(data))); blob.extend(data)
        a['bufferView'] = len(bj['bufferViews'])-1; bj['accessors'].append(a)
        remap[i] = len(bj['accessors'])-1; return remap[i]
    anim = rj['animations'][0]
    bj['animations'] = [dict(name='Walk', channels=anim['channels'],
                             samplers=[dict(s, input=copy(s['input']), output=copy(s['output'])) for s in anim['samplers']])]
    blob.extend(bytes(-len(blob) % 4))
    bj['buffers'] = [dict(byteLength=len(blob))]
    js = json.dumps(bj, separators=(',', ':')).encode(); js += b' '*(-len(js) % 4)
    out = struct.pack('<III', 0x46546C67, 2, 12+8+len(js)+8+len(blob))
    out += struct.pack('<II', len(js), 0x4E4F534A)+js+struct.pack('<II', len(blob), 0x004E4942)+bytes(blob)
    open(body_path, 'wb').write(out)

def main(data, out_dir='out/scans'):
    here = os.path.dirname(os.path.abspath(__file__))
    spec_path = os.path.join(here, 'people', 'hero.json')
    spec = json.load(open(spec_path))
    head, k, off = skeleton(data, spec)
    parent, order = bones_tree()
    world = frames(head, parent, order)
    walk = []
    for s, ph in (('l', 0), ('r', np.pi)):
        walk += [(f'upperleg_{s}', .45, ph, 0), (f'lowerleg_{s}', .35, ph+1.2, .35),
                 (f'upperarm_{s}', .3, ph+np.pi, 0), (f'lowerarm_{s}', .12, ph+np.pi, .2)]
    os.makedirs(out_dir, exist_ok=True)
    rig = os.path.join(out_dir, 'Hero.rig.glb')
    write_rig(rig, order, parent, world, walk)
    body = os.path.join(out_dir, 'Hero.glb')
    person.DATA = data
    person.main(rig, spec_path, body)
    keep_walk(rig, body)
    print('eyes', np.round(head['eye_l']*1000), 'hip', np.round(head['hip']*1000), 'neck', np.round(head['neck']*1000),
          'scale', round(k, 3))

if __name__ == '__main__':
    if len(sys.argv) not in (2, 3): sys.exit(__doc__)
    main(*sys.argv[1:])
