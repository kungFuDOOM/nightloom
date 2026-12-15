import {
  Box3, BufferAttribute, BufferGeometry, Color, DoubleSide, Frustum,
  Matrix4, Mesh, Scene, ShaderMaterial, Vector3, WebGLRenderTarget
} from 'three'
import { routes } from './lines.js'

// The reflection needs silhouette and pigment. Take them directly from the
// finished hulls, piers and rigging at build time, leaving off tiny fasteners.
// Signed shorts store XZ to 1/16 m and Y to 1/64 m. Each vertex is ten bytes.
function print(fleet, quays) {
  const xyz = [], ink = []
  const a = new Vector3(), b = new Vector3(), c = new Vector3(), n = new Vector3()
  const sun = new Vector3(.26,.225,-.94).normalize()
  function stamp(mesh, lane, world, minArea) {
    const g = mesh.geometry
    if (!g?.index || mesh.userData.noReflect || (mesh.isInstancedMesh && !lane)) return
    const {position,wash,color=wash,surface} = g.attributes
    if (!position || !color || (!surface && !wash)) return
    const indices = g.index.array
    const route = lane && routes[lane-1]
    const offset = route ? route.spacing : 0
    const repeat = offset>0 && offset<1600 ? 1 : 0
    function place(point,index) {
      point.fromBufferAttribute(position,index)
      if (world) point.applyMatrix4(world)
      if (route) {
        point.multiplyScalar(route.scale)
        if (route.vx<0) {point.x*=-1;point.z*=-1}
        point.y-=22.2
        point.z+=route.z
      }
    }
    function mark(p,x,r,g,b,tag) {
      xyz.push(Math.round((p.x+x)*16),Math.round(p.y*64),Math.round(p.z*16))
      ink.push(r,g,b,tag)
    }
    for (let i=0;i<indices.length;i+=3) {
      const k=indices[i]
      // The near quays share their four-byte palette with the reflection.
      if (wash && Math.abs(position.getX(k))>1350) continue
      place(a,k)
      place(b,indices[i+1])
      place(c,indices[i+2])
      if (Math.max(a.y,b.y,c.y)<-22.2) continue
      n.crossVectors(b.sub(a),c.sub(a))
      const glow = wash ? wash.getW(k)*2.5 : Math.abs(surface.getY(k))
      const threshold=glow>.7 ? .003 : minArea*minArea*4
      if (n.lengthSq()<threshold) continue
      b.add(a)
      c.add(a)
      const value = glow>.7 ? 1 : .62+.38*Math.max(0,n.normalize().dot(sun))
      const channel = v=>Math.min(255,Math.round(255*v*value))
      const red=channel(color.getX(k)), green=channel(color.getY(k)), blue=channel(color.getZ(k))
      const tag = lane*16+Math.min(15,Math.round(glow*7))
      for (let j=-repeat;j<=repeat;j++) {
        mark(a,j*offset,red,green,blue,tag)
        mark(b,j*offset,red,green,blue,tag)
        mark(c,j*offset,red,green,blue,tag)
      }
    }
  }
  for (const object of quays) {
    object.updateMatrixWorld()
    object.traverse(o=>{
      if(!o.isMesh)return
      const tram=o.userData.tram
      if(tram===undefined)stamp(o,0,o.matrixWorld,.32)
      else stamp(o,14+tram,o.matrixWorld,.09)
    })
  }
  fleet.forEach(({mesh},i)=>stamp(mesh,i+1,null,.13))

  // A brush-width strip between each pair of pose markers follows the
  // swimmer's actual limbs. The head and shoulders have their own marks.
  for (let i=0;i<6;i++) {
    for (const [x,y] of [[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]) {
      xyz.push(x,y,0)
      ink.push(46,32,67,(8+i)*16)
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position',new BufferAttribute(new Int16Array(xyz),3))
  g.setAttribute('dye',new BufferAttribute(new Uint8Array(ink),4))
  return g
}

const vertexShader = /*glsl*/`
attribute vec4 dye;
uniform vec4 boats[ROUTES];
uniform vec3 pose[7];
uniform vec3 tram[2];
uniform float night;
varying vec3 shade;
varying float over, presence;
void main(){
  int lane = int(dye.w/16.);
  vec3 p = position/vec3(16.,64.,16.);
  if (lane>=14) {
    p+=tram[lane-14];
  } else if (lane>=8) {
    int i=lane-8;
    vec3 start=pose[i<2?i:i<4?1:2];
    vec3 end=pose[i+1];
    p=mix(start,end,position.y);
    float width=i==0?.16:i==1?.215:i<4?.067:.1;
    p+=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x)*(position.x*width);
  } else if (lane>0) {
    p.x += boats[lane-1].x;
  }
  over=p.y+22.2;
  presence=lane==0 ? 1.-smoothstep(685.,1570.,distance(p,cameraPosition)) : 1.-smoothstep(274.,515.,distance(p,cameraPosition));
  float glow=mod(dye.w,16.)/7.;
  vec3 tint=dye.rgb/255.;
  vec3 ambient=mix(vec3(.76,.68,.91),vec3(.32,.34,.59),night);
  shade = mix(tint*ambient, tint*glow, min(1.,glow));
  p.y -= 2.*over;
  gl_Position = projectionMatrix * viewMatrix * vec4(p,1.);
}
`

const fragmentShader = /*glsl*/`
varying vec3 shade;
varying float over, presence;
void main(){
  if (over<0.) discard;
  gl_FragColor=vec4(.5*shade,1.)*presence;
}
`

export function reflection(ctx,fleet,quays) {
  const renderer = ctx.renderer
  if (!renderer?.setRenderTarget) return null
  const size = ctx.low ? 256 : 448
  const target = new WebGLRenderTarget(size,Math.round(size*9/16))
  target.texture.name = 'Tidal wash'
  const scene = new Scene(), pose=Array.from({length:7},()=>new Vector3())
  const material = new ShaderMaterial({
    side:DoubleSide, vertexShader, fragmentShader,
    defines:{ROUTES:fleet.length},
    uniforms:{boats:{value:fleet.map(r=>r.course)},pose:{value:pose},
      tram:{value:ctx.tramCenters??[new Vector3(),new Vector3()]},night:ctx.u.night}
  })
  const mesh = new Mesh(print(fleet,quays),material)
  mesh.frustumCulled = false
  mesh.name = 'Harbor • ink silhouettes'
  scene.add(mesh)
  if (ctx.camera) renderer.compile?.(scene,ctx.camera)
  const frustum = new Frustum(), matrix = new Matrix4(), background = new Color()
  const strip = new Box3(new Vector3(-2700,-22.25,-665),new Vector3(2700,-22.15,-134))
  ctx.tick((t,dt,camera)=>{
    if (!camera) return
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth)
    if (!frustum.intersectsBox(strip)) return
    const actor=ctx.actor
    if (actor?.root.visible) {
      pose[0].copy(actor.eyes)
      pose[0].y+=.18
      pose[1].copy(actor.eyes)
      pose[1].y-=.18
      pose[2].lerpVectors(actor.feet[0],actor.feet[1],.5).lerp(actor.eyes,.52)
      for(let i=0;i<2;i++) {
        pose[3+i].copy(actor.wrists[i])
        pose[5+i].copy(actor.feet[i])
      }
    } else for (const p of pose) p.set(0,-30,0)
    const active=renderer.getRenderTarget()
    const alpha=renderer.getClearAlpha()
    renderer.getClearColor(background)
    try {
      renderer.setRenderTarget(target)
      renderer.setClearColor(0x000000,0)
      renderer.render(scene,camera)
    } finally {
      renderer.setRenderTarget(active)
      renderer.setClearColor(background,alpha)
    }
  })
  return target.texture
}
