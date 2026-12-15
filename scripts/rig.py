"""Build the player's walking GLB from two free FBX archives (see README.md).

The walk cycle of the animated model is retargeted onto the rigged model.
The archives are licensed by their publisher and are not part of this repository.

blender -b -noaudio -t 4 --factory-startup --python-exit-code 1 -P scripts/rig.py -- ZIP_DIR OUTPUT_DIR
Requires Blender 5.2 with the FBX importer and ImageMagick's convert.
"""
from pathlib import Path
import json
import struct
import subprocess
import sys
from tempfile import TemporaryDirectory
from zipfile import ZipFile

import bpy
from mathutils import Matrix, Quaternion
import numpy as np

FRAME_COUNT, FPS, WALK_SPEED = 68, 30, 1.28
# Convert the FBX importer’s Z-up, -Y-forward Blender scene to glTF meters.
Y_UP = Matrix(((1,0,0,0), (0,0,1,0), (0,-1,0,0), (0,0,0,1)))
PREFIX = 'rp_nathan_animated_003_walking_'


class GLB:
    """A single mesh and skin. No FBX helpers, cameras, or duplicate takes."""
    def __init__(self, name):
        self.blob = bytearray()
        self.data = dict(asset={'version':'2.0'}, scene=0, scenes=[{'nodes':[0,1]}],
                         nodes=[dict(name=name, mesh=0, skin=0)], bufferViews=[],
                         accessors=[], images=[], textures=[], materials=[], meshes=[])

    def view(self, data):
        self.blob += bytes(-len(self.blob) % 4)
        views = self.data['bufferViews']
        views.append(dict(buffer=0, byteOffset=len(self.blob), byteLength=len(data)))
        self.blob += data
        return len(views)-1

    def array(self, values, kind, dtype='<f4', bounds=False):
        a = np.asarray(values, dtype=dtype)
        acc = dict(bufferView=self.view(a.tobytes()), type=kind, count=len(a),
                   componentType={'<f4':5126, '<u2':5123}[dtype])
        if bounds:
            acc['min'] = a.reshape(len(a), -1).min(axis=0).tolist()
            acc['max'] = a.reshape(len(a), -1).max(axis=0).tolist()
        self.data['accessors'].append(acc)
        return len(self.data['accessors'])-1

    def material(self, folder):
        for i, (key, size, quality) in enumerate([('dif',4096,92), ('norm',3072,94)]):
            path = next(folder.glob('*_'+key+'.jpg'))
            data = subprocess.check_output(['convert', str(path), '-resize', str(size),
                                            '-strip','-sampling-factor','4:4:4',
                                            '-quality',str(quality),'jpg:-'])
            self.data['images'].append(dict(bufferView=self.view(data), mimeType='image/jpeg'))
            self.data['textures'].append(dict(source=i))
        self.data['materials'].append(dict(
            pbrMetallicRoughness=dict(baseColorTexture={'index':0}, roughnessFactor=.71,
                                      metallicFactor=0), normalTexture={'index':1, 'scale':.8}))

    def write(self, path):
        self.data['buffers'] = [dict(byteLength=len(self.blob))]
        self.blob += bytes(-len(self.blob) % 4)
        text = json.dumps(self.data, separators=(',',':'), allow_nan=False).encode()
        text += b' '*(-len(text)%4)
        with path.open('wb') as stream:
            stream.write(struct.pack('<4sIII4s', b'glTF',2,28+len(text)+len(self.blob),len(text),b'JSON'))
            stream.write(text)
            stream.write(struct.pack('<I4s',len(self.blob),b'BIN\0'))
            stream.write(self.blob)


def import_cast(folder, archive, suffix):
    with ZipFile(archive) as z:
        for member in z.namelist():
            name = member.replace('\\','/').split('/')[-1]
            if name.endswith((suffix, '_dif.jpg', '_norm.jpg')):
                (folder/name).write_bytes(z.read(member))
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=str(next(folder.glob('*.fbx'))),
                             use_image_search=False, use_custom_props=False)
    scene = bpy.context.scene
    arm, = [o for o in scene.objects if o.type == 'ARMATURE']
    mesh, = [o for o in scene.objects if o.type == 'MESH']
    return arm, mesh


def bones(arm):
    # Store all transforms in the same metric frame, eliminating FBX's
    # centimeter conversion parents before mixing the two skeletons.
    world = Y_UP @ arm.matrix_world
    def rigid(m):
        m = world @ m
        return Matrix.LocRotScale(m.translation, m.to_quaternion(), None)
    joints = {b.name.removeprefix(PREFIX): b for b in arm.pose.bones}
    parents = {k: b.parent.name.removeprefix(PREFIX) if b.parent else None
               for k,b in joints.items()}
    rest = {k: rigid(b.bone.matrix_local) for k,b in joints.items()}
    frames = []
    if arm.animation_data:
        scene = bpy.context.scene
        assert scene.render.fps == FPS and tuple(arm.animation_data.action.frame_range) == (1,69)
        # The first FBX sample is a T-pose. Each subsequent frame advances
        # along +Z. Leave the fluctuations in the hips, removing only the
        # mean speed so that the planted sole will stay still at that speed.
        for frame in range(2, FRAME_COUNT+2):
            scene.frame_set(frame)
            frames.append({k: rigid(b.matrix) for k,b in joints.items()})
        distance = frames[-1]['root'].translation.z
        for i, pose in enumerate(frames):
            for m in pose.values():
                m[2][3] -= distance*(i+1)/FRAME_COUNT
            pose['root'] = Matrix.Identity(4)
    return parents, rest, frames


def retarget(parents, rest, source, frames):
    """Transfer joint frames into Carla’s A-pose without copying limb lengths."""
    # Armature axes follow the actual bones. Absolute orientations realign
    # her bent elbows and relaxed hands. Keep her own shoulder slope and
    # facial bind offsets. High heels change both ankle height and toe angle.
    preserve = ('shoulder','eye','jaw','mouth','neck','head','ball','foot')
    relative = {k:rest[p].inverted() @ m for k,m in rest.items() if (p:=parents[k])}
    result = []
    for motion in frames:
        pose = {'root': Matrix.Identity(4)}
        for key, parent in parents.items():
            if key == 'root':
                continue
            matrix = motion[key].copy()
            if key.startswith(preserve):
                matrix = matrix @ source[key].inverted() @ rest[key]
            if key == 'hip':
                delta = motion[key].translation - source[key].translation
                matrix.translation = rest[key].translation + delta*.97
            else:
                matrix.translation = pose[parent] @ relative[key].translation
            if key.startswith(('upperarm','lowerarm','hand','index','middle','ring','pinky','thumb')):
                # Allow her sleeves and wrists to clear the sides of the jacket.
                tilt = Quaternion((0,0,1), .062 if key.endswith('_l') else -.062)
                matrix = Matrix.LocRotScale(matrix.translation, tilt @ matrix.to_quaternion(), None)
            pose[key] = matrix
        result.append(pose)
    return result


def geometry(glb, obj, names):
    mesh = obj.data
    mesh.calc_loop_triangles()
    mesh.calc_tangents()
    world = Y_UP @ obj.matrix_world
    rotate = world.to_3x3().normalized()
    group_ids = [names.index(group.name.removeprefix(PREFIX)) for group in obj.vertex_groups]
    joints, weights, points = [], [], []
    for vertex in mesh.vertices:
        influences = sorted(((g.weight, group_ids[g.group]) for g in vertex.groups),
                            reverse=True)[:4]
        total = sum(w for w,j in influences)
        assert total > 0
        influences += [(0,0)]*(4-len(influences))
        joints.append([j for w,j in influences])
        weights.append([w/total for w,j in influences])
        points.append(tuple(world @ vertex.co))
    # Split the vertices only at UV seams and discontinuities in the shading.
    uv = mesh.uv_layers.active.data
    vertices, triangles = {}, []
    normal, tangent, texcoord, point_id = [], [], [], []
    for triangle in mesh.loop_triangles:
        for i in triangle.loops:
            loop = mesh.loops[i]
            n = rotate @ mesh.corner_normals[i].vector
            t = rotate @ loop.tangent
            u,v = uv[i].uv
            signature = (loop.vertex_index,u,v,loop.bitangent_sign,
                         *(round(x,5) for x in (*n,*t)))
            if signature not in vertices:
                vertices[signature] = len(vertices)
                point_id.append(loop.vertex_index)
                normal.append(tuple(n.normalized()))
                tangent.append((*t.normalized(),-loop.bitangent_sign))
                texcoord.append((u,1-v))
            triangles.append(vertices[signature])
    assert len(vertices) < 65536
    points, joints, weights = map(np.array, (points,joints,weights))
    attributes = dict(POSITION=glb.array(points[point_id], 'VEC3', bounds=True),
                      NORMAL=glb.array(normal,'VEC3'), TANGENT=glb.array(tangent,'VEC4'),
                      TEXCOORD_0=glb.array(texcoord,'VEC2'),
                      JOINTS_0=glb.array(joints[point_id],'VEC4','<u2'),
                      WEIGHTS_0=glb.array(weights[point_id],'VEC4'))
    primitive = dict(attributes=attributes, indices=glb.array(triangles,'SCALAR','<u2'), material=0)
    glb.data['meshes'].append(dict(primitives=[primitive]))
    return points,joints,weights


def sole_path(frames, inverse, points, joints, weights):
    # Measure actual deformed sole vertices. This also accounts for the
    # different shoe shapes and the four-weight limit of the target skin.
    mask = points[:,1] < .205
    soles = np.column_stack([points[mask],np.ones(mask.sum())])
    trajectory = []
    for pose in frames:
        skin = np.array([pose[k] @ m for k,m in inverse.items()])
        combined = np.einsum('ij,ijkl->ikl',weights[mask],skin[joints[mask]])
        trajectory.append(np.einsum('ijk,ik->ij',combined,soles)[:,:3])
    return np.array(trajectory), soles[:,0]


def ground(frames, inverse, *data):
    xyz, lateral = sole_path(frames,inverse,*data)
    # Smooth out heel strikes at the pelvis. Apply the remaining millimeters
    # to each ankle separately, allowing double support between steps.
    floor = xyz[:,:,1].min(axis=1)
    smooth = floor
    for _ in range(6):
        smooth = (.25*np.roll(smooth,1) + .5*smooth + .25*np.roll(smooth,-1))
    for pose, height in zip(frames,smooth):
        for k, m in pose.items():
            if k != 'root':
                m[1][3] -= float(height)

    eye = np.eye(len(frames))
    velocity = np.roll(eye,-1,axis=0) - eye
    acceleration = velocity.T @ velocity
    for side, select in [('l',lateral>0), ('r',lateral<0)]:
        foot = xyz[:,select]
        sole = foot[:,:,1].min(axis=1)
        support = foot[:,:,1] < sole[:,None]+.006
        delta = np.roll(foot,-1,axis=0) - foot
        slide = np.array([np.median(d[s],axis=0) for d,s in zip(delta,support)])
        slide[:,2] += WALK_SPEED/FPS
        planted = (np.linalg.norm(slide[:,[0,2]],axis=1) < .011) & (sole < floor+.021)
        # Fit a small cyclic ankle adjustment. Minimize planted-foot drift
        # while penalizing departures from the captured motion and jerks.
        contact = velocity[planted]
        lhs = contact.T @ contact + .45*(acceleration @ acceleration) + .02*eye
        shift = np.linalg.solve(lhs,-contact.T @ slide[planted])
        shift = np.clip(shift,-.012,.012)
        press = planted | (sole <= floor+.0001)
        blend = press.astype(float)
        for d, strength in enumerate([.85,.5,.15],1):
            blend = np.maximum(blend,strength*(np.roll(press,d) | np.roll(press,-d)))
        # A lifting heel can still match the belt speed momentarily.
        # Limit the reach correction before letting the ankle roll off.
        shift[:,1] = np.maximum(smooth-sole,blend*np.maximum(smooth-sole,-.014))
        for pose, offset in zip(frames,shift):
            for prefix in ('foot_', 'ball_', 'foot_end_', 'lowerleg_twist_'):
                m = pose[prefix+side]
                m.translation = tuple(np.array(m.translation) + offset*(.5 if 'twist' in prefix else 1))
    result, _ = sole_path(frames,inverse,*data)
    contacts = result[:,:,1].min(axis=1)
    print('Largest floor error in mm:',float(abs(contacts).max()*1000))
    assert abs(contacts).max() < .002


def animate(glb, parents, frames, inverse):
    names = list(parents)
    glb.data['skins'] = [dict(skeleton=1, joints=list(range(1,len(names)+1)),
                              inverseBindMatrices=glb.array([m.transposed() for m in inverse.values()],'MAT4'))]
    time = glb.array(np.arange(FRAME_COUNT+1)/FPS, 'SCALAR', bounds=True)
    channels, samplers = [], []
    for i, (key, parent) in enumerate(parents.items(), 1):
        node = dict(name=key)
        children = [j+1 for j,p in enumerate(parents.values()) if p == key]
        if children:
            node['children'] = children
        local = [f[parent].inverted() @ f[key] if parent else f[key] for f in frames]
        q = np.array([tuple(m.to_quaternion()) for m in local])[:,[1,2,3,0]]
        for j in range(1,len(q)):
            if np.dot(q[j-1],q[j]) < 0:
                q[j] *= -1
        for path, samples, kind in [('rotation',q,'VEC4'),
                                    ('translation',np.array([tuple(m.translation) for m in local]),'VEC3')]:
            node[path] = samples[0].tolist()
            if np.max(np.abs(samples - samples[0])) < 1e-5:
                continue
            track = glb.array(np.concatenate([samples,samples[:1]]), kind)
            channels.append(dict(sampler=len(samplers), target=dict(node=i,path=path)))
            samplers.append(dict(input=time, output=track, interpolation='LINEAR'))
        glb.data['nodes'].append(node)
    glb.data['animations'] = [dict(name='Walk', channels=channels, samplers=samplers,
                                   extras={'metersPerSecond':WALK_SPEED})]


def main(source, output, solo=False):
    output.mkdir(exist_ok=True,parents=True)
    for name, archive, suffix in [('Nathan','rp_nathan_animated_003_walking_FBX.zip','walking.fbx'),
                                  ('Carla','rp_carla_rigged_001_FBX.zip','zup_a.fbx')]:
        if solo and name != 'Nathan':
            continue
        with TemporaryDirectory(dir=output) as temp:
            folder = Path(temp)
            arm, mesh = import_cast(folder,source/archive,suffix)
            parents, rest, frames = bones(arm)
            if name == 'Nathan':
                bind = rest
                motion = [{k:m.copy() for k,m in frame.items()} for frame in frames]
            else:
                frames = retarget(parents,rest,bind,motion)
            glb = GLB(name)
            inverse = {k:m.inverted() for k,m in rest.items()}
            data = geometry(glb,mesh,list(rest))
            ground(frames,inverse,*data)
            animate(glb,parents,frames,inverse)
            glb.material(folder)
            glb.write(output/(name+'.glb'))
            print(name, len(glb.blob), flush=True)


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--')+1:]
    main(Path(args[0]).resolve(), Path(args[1]).resolve(), solo='--solo' in args[2:])
