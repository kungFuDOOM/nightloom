import {Box3,BufferAttribute,BufferGeometry,Mesh,MeshBasicMaterial,Vector3} from 'three'
import {Batch} from '../batch.js'
import {emit} from './plan.js'
import {roof} from './shell.js'
import {structures,architecture} from './build.js'
import {freeze} from './pack.js'
import {atlas} from './atlas.js'
import {opposite} from './fronts/opposite.js'

// A district at the edge of the city that is built only when someone comes
// near. The plan, the collision, the street lights and the reflections of
// its roofs are ready at load. Its walls, roofs and major silhouettes are
// cast into the sun's shadow from plain stand-ins at load, then built a
// little each frame as the camera approaches, shown in one frame once
// complete, and released again when the camera has gone far away. While a
// district is not shown, the far city draws its buildings as plain boxes.
const budget=1.6

// The stand-ins: every outer wall and roof, and the silhouettes, as bare
// triangles for the one static shadow pass. Removed after the first frame.
function standIns(ctx,blocks,name) {
  const b=new Batch(), style={}
  for (const p of blocks) {
    b.push(p.x,0,p.z)
    for (const m of p.masses) {
      for (const f of m.faces) {
        if (f.hidden) continue
        const dx=f.nz*f.width*.5, dz=-f.nx*f.width*.5
        b.quad([f.x-dx,f.base,f.z-dz],[f.x+dx,f.base,f.z+dz],[f.x+dx,f.top,f.z+dz],[f.x-dx,f.top,f.z-dz],style)
      }
      roof(b,m)
    }
    for (const item of p.major) emit(b,item)
    b.pop()
  }
  const whole=b.geometry(), geometry=new BufferGeometry()
  geometry.setAttribute('position',whole.getAttribute('position'))
  geometry.setIndex(whole.getIndex())
  const material=new MeshBasicMaterial({visible:false})
  const mesh=new Mesh(geometry,material)
  mesh.name=name+' · shadow stand-ins'
  // Static, so the bake takes it; plain, so nothing repacks it.
  mesh.castShadow=true
  mesh.frustumCulled=false
  ctx.scene.add(mesh)
  return ()=>{
    ctx.scene.remove(mesh)
    geometry.dispose()
    material.dispose()
  }
}

// One empty draw per material, so each shader is linked under the
// loading screen and never on the frame the district appears.
function primers(ctx,materials,name) {
  const meshes=[]
  for (const material of new Set(materials)) {
    const geometry=new BufferGeometry()
    geometry.setAttribute('position',new BufferAttribute(new Float32Array(9),3))
    const mesh=new Mesh(geometry,material)
    mesh.name=name+' · primer'
    mesh.frustumCulled=false
    mesh.userData.dynamic=true
    ctx.scene.add(mesh)
    meshes.push(mesh)
  }
  return ()=>{
    for (const mesh of meshes) {
      ctx.scene.remove(mesh)
      mesh.geometry.dispose()
    }
  }
}

// The district as the far city draws it: a box around each building.
function outline(p) {
  const boxes=[]
  for (const m of p.masses) {
    if (m.faces.every(f=>f.hidden)) continue
    let l=Infinity, r=-Infinity, n=Infinity, f=-Infinity
    for (const [x,z] of m.points) {
      l=Math.min(l,x); r=Math.max(r,x)
      n=Math.min(n,z); f=Math.max(f,z)
    }
    boxes.push([(l+r)*.5,(n+f)*.5,m.base,m.top,r-l,f-n,m.color,m.type==='glass' || m.type==='office'])
  }
  return {x:p.x,z:p.z,boxes}
}

function spread(box,p) {
  const x=Math.max(0,box.min.x-p.x,p.x-box.max.x)
  const z=Math.max(0,box.min.z-p.z,p.z-box.max.z)
  return Math.hypot(x,z)
}

export function later(ctx,program,blocks,{shells,materials,wall,finish,view,details}) {
  const {name}=program
  const {wake=650,sleep=820,near=420}=program.later
  const area=new Box3()
  for (const p of blocks) {
    area.expandByPoint(new Vector3(p.x+p.left,-20,p.z+p.near))
    area.expandByPoint(new Vector3(p.x+p.right,p.high,p.z+p.far))
  }
  // The painted reflection of the opposite skyline is uploaded once.
  const skyline=atlas(ctx,opposite)
  for (const p of blocks) for (const m of p.masses) {
    if (m.faces.some(f=>!f.hidden)) skyline.record(p,m)
  }
  let cleanup=[standIns(ctx,blocks,name),primers(ctx,[shells().walls.material,...Object.values(materials)],name)]
  ctx.distant?.(name,blocks.map(outline))
  const show=ctx.shells?.get(name)
  let pages=[], job=null, shown=false, ticks=0

  function* work(eye) {
    const layers=shells()
    const order=blocks.slice().sort((a,b)=>
      (a.x+28-eye.x)**2+(a.z+27-eye.z)**2-(b.x+28-eye.x)**2-(b.z+27-eye.z)**2)
    for (const p of order) {
      p.envelope=new Box3()
      structures(p,layers.walls,layers.decks,wall,program.coarse)
      yield
      p.draws=p.major
      architecture(p,layers,materials,program.coarse)
      p.draws=null
      yield
    }
    const made=[]
    for (const key in layers) {
      const layer=layers[key]
      if (!layer.b.indexCount) continue
      const draw=freeze(ctx,layer,name)
      const {mesh}=draw
      // Keep only what the GPU holds once it has it. The index stays
      // with the page, which rewrites the visible ranges from it.
      for (const key in mesh.geometry.attributes) {
        const a=mesh.geometry.attributes[key]
        if (!Object.hasOwn(a,'onUploadCallback')) a.onUpload(function() {this.array=null})
      }
      // Upload now, drawing nothing: the page is shown when complete.
      mesh.geometry.setDrawRange(0,0)
      made.push(draw)
      yield 'frame'
    }
    pages=made
    for (const {mesh} of pages) mesh.visible=false
  }

  function release() {
    if (job) {
      job.return()
      job=null
      // A half-built set of walls has left its records in the fronts.
      finish({geometry:new BufferGeometry()})
    }
    for (const {mesh} of pages) {
      ctx.scene.remove(mesh)
      mesh.geometry.dispose()
    }
    pages=[]
    if (shown) show?.(true)
    shown=false
  }

  const trace=typeof __CAPTURE__!=='undefined' && __CAPTURE__ ? (globalThis.districts??={})[name]={log:[]} : null
  ctx.tick((time,dt,camera)=>{
    const began=trace ? performance.now() : 0
    // The stand-ins served the shadow bake and the primers the shader
    // warm-up; both are long over a few frames into play.
    if (cleanup && ++ticks>8) {
      for (const done of cleanup) done()
      cleanup=null
    }
    const eye=camera.position
    view.look(camera)
    const distance=spread(area,eye)
    if (distance>sleep) {
      if (job || pages.length) release()
    } else if (!shown && !job && !pages.length && distance<wake) job=work(eye)
    if (job) {
      // Arriving by a cut, a fall or a reset inside the district: finish now.
      const now=distance<near, until=performance.now()+budget
      while (true) {
        const step=job.next()
        if (step.done) {
          job=null
          break
        }
        // Each finished page is uploaded on a frame of its own.
        if (!now && (step.value==='frame' || performance.now()>=until)) break
      }
    }
    if (!shown && !job && pages.length) {
      shown=true
      show?.(false)
    }
    const drawn=trace ? performance.now() : 0
    if (shown) for (const draw of pages) draw(eye,view)
    const detailed=trace ? performance.now() : 0
    details(eye,view)
    if (trace) trace.log.push([Math.round(distance),shown?2:job?1:0,pages.length,+(performance.now()-began).toFixed(2),
      +(detailed-drawn).toFixed(2),+(performance.now()-detailed).toFixed(2)])
  })
}
