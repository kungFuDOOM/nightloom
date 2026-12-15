import {
  Box3, DataTexture, DynamicDrawUsage, FloatType, InstancedBufferAttribute,
  InstancedMesh, RGBAFormat, Vector3
} from 'three'
import { Batch } from '../batch.js'
import { fanUV, sprayUV } from './sprays.js'

// Eight kerbside trees, four spreading forms for open ground, then the
// ginkgo, maple, wind-blown oak and elm for the wider island sidewalks.
const specimens = [
  [258,.28,3.83], [245,.23,4.13], [265,.29,3.72], [267,.27,2.54],
  [238,.32,4.54], [249,.26,3.56], [284,.31,4.29], [276,.24,2.94],
  [132,.34,4.61], [139,.37,3.78], [159,.26,4.67], [176,.34,4.22],
  [290,.218,4.62,'ginkgo'], [227,.35,4.54,'maple'],
  [325,.278,3.23,'oak'], [334,.317,4.45,'elm']
]

export function studies(grow,includeParks,crossing) {
  const list = crossing ? specimens : specimens.slice(0,includeParks?12:8)
  return list.map(([seed,spread,cover,shape],i)=>{
    const bark = new Batch(), leaves = new Batch()
    const profile = [16,spread,cover,0], branches = []
    const {radius,fork,tips} = grow(bark,leaves,seed,0,-1,{profile,branches,park:i>=8 && i<12,shape},crossing)
    const fans = shape==='ginkgo'
    const tip = tips[Math.floor(tips.length*.47)]
    // Two small leaves in a single drifting pair. Preserve the vertex
    // layout across specimens so every one can share the same index list.
    for (let k=0;k<2;k++) {
      const {x,y,z} = tip, span=.1
      leaves.quad([x-span,y,z-span],[x+span,y,z-span],[x+span,y,z+span],[x-span,y,z+span],
        {kind:'leaf',color:0xffffff},fans ? fanUV(2*k) : sprayUV(5,false,(i+2*k)%5))
    }
    const wood = bark.geometry(), crown = leaves.geometry()
    const box = new Box3().setFromBufferAttribute(crown.attributes.position)
    box.min.y = 0
    return {wood,crown,radius,fork,cover,box,branches,size:box.getSize(new Vector3())}
  })
}

// Three lines of vertex data per specimen. Sharing a single topology per
// layer keeps every nearby trunk and every nearby crown in two draws.
function book(models,part) {
  const width = models[0][part].attributes.position.count
  const rows = models.length*3
  const data = new Float32Array(width*rows*4)
  for (const [i,model] of models.entries()) {
    const {position,normal,color,uv} = model[part].attributes
    for (let j=0;j<width;j++) {
      let at = (3*i*width+j)*4
      data[at] = position.getX(j)
      data[at+1] = position.getY(j)
      data[at+2] = position.getZ(j)
      data[at+3] = uv.getX(j)
      at += width*4
      data[at] = normal.getX(j)
      data[at+1] = normal.getY(j)
      data[at+2] = normal.getZ(j)
      data[at+3] = uv.getY(j)
      at += width*4
      data[at] = color.getX(j)
      data[at+1] = color.getY(j)
      data[at+2] = color.getZ(j)
    }
  }
  const map = new DataTexture(data,width,rows,RGBAFormat,FloatType)
  map.name = 'Avenue trees • '+part+' studies'
  map.needsUpdate = true
  return map
}

const select = `
  int row = int(specimen)*3;
  vec4 point = texelFetch(studies,ivec2(gl_VertexID,row),0);
  vec4 axis = texelFetch(studies,ivec2(gl_VertexID,row+1),0);
  world = m*vec4(point.xyz,1.);
  wp = world.xyz;
  vUv = vec2(point.w,axis.w);
  vec3 size2 = vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
  norm = normalize(basis*(axis.xyz/size2));
  pigment = texelFetch(studies,ivec2(gl_VertexID,row+2),0).rgb;
`

// Both loose leaves follow the same gust. Time and the world position of
// the tree set their phase independently of when the camera saw them.
function falling(first) {
  return `
  if (m[3].z < -690. && point.y < .12) {
    // Each windrow settles differently along the raised iron grates.
    float slip = fract(dot(m[3].xz,vec2(.794,.161))+float(gl_VertexID/4)*.312)-.5;
    wp += basis[0]*slip;
    vec2 offset = abs(point.xz+vec2(slip,0.))*sqrt(size2.xz);
    wp.y += .024*(1.-smoothstep(.78,.98,max(offset.x,offset.y+.1)));
  }
  if (surface.x==4.) {
    // Only an occasional tree carries an inventory tag.
    pigment = vec3(1.);
    if (fract(dot(m[3].xz,vec2(.347,.197))+.77)>.14) wp = m[3].xyz;
  }
  if (gl_VertexID>=${first}) {
    int k = (gl_VertexID-${first})%4;
    vec2 local = vec2(k==0||k==3 ? -1. : 1., k<2 ? -1. : 1.);
    wp -= basis*vec3(local.x*.1,0.,local.y*.1);
    float pair = gl_VertexID>=${first+4} ? 1. : 0.;
    float seed = dot(m[3].xz,vec2(.114,.083));
    float t = mod(time + seed - pair*.84, 43.);
    float life = (wp.y-m[3].y)*.47;
    float size = .12*clamp(min(life-t,t*4.),0.,1.);
    float angle = seed+t*1.9;
    float tilt = sin(angle*1.7+pair);
    vec3 along = vec3(cos(angle),0.,sin(angle));
    vec3 across = vec3(-along.z*cos(tilt),sin(tilt),along.x*cos(tilt));
    norm = cross(across,along);
    wp += (along*local.x*.77+across*local.y)*size;
    wp += vec3(.34*t+.45*sin(angle),-2.12*min(t,life),.17*t+.57*sin(angle*1.54));
    vec3 outwards = normalize(basis[2]);
    if (m[3].z > -135. || specimen < 8. || specimen >= 12.)
      wp += outwards*max(0.,-1.3-dot(outwards,wp-m[3].xyz));
  }
  `
}

export function nearby(ctx,models,palette,capacity,finish) {
  const form = new InstancedBufferAttribute(new Float32Array(capacity),1).setUsage(DynamicDrawUsage)
  function layer(part) {
    const crown = part==='crown'
    const g = models[0][part]
    g.setAttribute('specimen',form)
    const name = 'Avenue trees • '+part
    const bend = select + (crown ?
      'pigment *= instanceColor;'+falling(g.attributes.position.count-8)+palette.flutter :
      palette.bend)
    const mesh = new InstancedMesh(g,ctx.material({
      name, bend, finish, map:crown ? palette.map : palette.grain, alphaTest:crown ? .29 : 0,
      bendDecl:'uniform highp sampler2D studies; attribute float specimen;',
      uniforms:{studies:{value:book(models,part)}}
    }),capacity)
    mesh.frustumCulled = false
    mesh.name = name
    mesh.count = 0
    ctx.scene.add(mesh)
    return mesh
  }
  const wood = layer('wood'), crown = layer('crown')
  palette.partCanopy(wood,crown)
  crown.instanceMatrix = wood.instanceMatrix.setUsage(DynamicDrawUsage)
  crown.instanceColor = new InstancedBufferAttribute(new Float32Array(3*capacity),3).setUsage(DynamicDrawUsage)
  return trees=>{
    const n = wood.count = crown.count = trees.length
    for (let i=0;i<n;i++) {
      const {model,matrix,color} = trees[i]
      wood.setMatrixAt(i,matrix)
      form.setX(i,model)
      crown.setColorAt(i,color)
    }
    for (const attribute of [form,wood.instanceMatrix,crown.instanceColor]) {
      attribute.clearUpdateRanges()
      if (n) {
        attribute.addUpdateRange(0,n*attribute.itemSize)
        attribute.needsUpdate = true
      }
    }
  }
}
