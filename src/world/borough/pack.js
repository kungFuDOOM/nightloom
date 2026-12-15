import {Box3,BufferAttribute,BufferGeometry,DataUtils,DynamicDrawUsage,Float16BufferAttribute,Mesh,Sphere} from 'three'
import {bounds} from './sight.js'

// Positions are always world-space floats. Keep millimetre details on
// window grilles even a kilometre from the local origin. Half precision
// is reserved for the ink, emission and texture coordinate channels.
const half=typeof Float16Array==='function'
function channels(count,textured) {
  const attrs={
    position:new BufferAttribute(new Float32Array(count*3),3),
    normal:new BufferAttribute(new Int16Array(count*3),3,true),
    color:new BufferAttribute(new Uint8Array(count*3),3,true),
    surface:new Float16BufferAttribute(count*3,3)
  }
  if (textured) attrs.uv=new Float16BufferAttribute(count*2,2)
  return attrs
}

export function packed(batch,sections,textured) {
  const count=batch._count, attrs=channels(count,textured)
  const pos=attrs.position.array, normal=attrs.normal.array, color=attrs.color.array
  const surface=half?new Float16Array(attrs.surface.array.buffer):attrs.surface.array
  const uv=!textured?null:half?new Float16Array(attrs.uv.array.buffer):attrs.uv.array
  const index=count<=65535?new Uint16Array(batch.indexCount):new Uint32Array(batch.indexCount)
  let vertex=0, at=0
  for (const c of batch._chunks) {
    const n=c.count*3, off=vertex*3
    pos.set(c.pos.subarray(0,n),off)
    normal.set(c.normal.subarray(0,n),off)
    for (let i=0;i<n;i++) color[off+i]=Math.min(255,Math.max(0,c.color[i]*255+.5))
    if (half) {
      surface.set(c.surface.subarray(0,n),off)
      if (uv) uv.set(c.uv.subarray(0,c.count*2),vertex*2)
    } else {
      for (let i=0;i<n;i++) surface[off+i]=DataUtils.toHalfFloat(c.surface[i])
      if (uv) for (let i=0;i<c.count*2;i++) uv[vertex*2+i]=DataUtils.toHalfFloat(c.uv[i])
    }
    index.set(c.index.subarray(0,c.size),at)
    vertex+=c.count
    at+=c.size
  }
  for (const s of sections) s.box=bounds(pos,index,s.start,s.end)
  return {attrs,index,sections,count}
}

function attach(ctx,name,material,attrs,index,shadow,prefix) {
  const geometry=new BufferGeometry()
  for (const key in attrs) geometry.setAttribute(key,attrs[key])
  geometry.setIndex(new BufferAttribute(index,1).setUsage(DynamicDrawUsage))
  const mesh=new Mesh(geometry,material)
  mesh.castShadow=shadow
  mesh.frustumCulled=false
  mesh.name=prefix+' · '+name
  ctx.scene.add(mesh)
  return mesh
}

export function commit(mesh,count,start=0) {
  mesh.visible=count>0
  const g=mesh.geometry
  g.setDrawRange(0,count)
  if (count<=start) return
  if (g.index.updateRanges.length) start=0
  g.index.clearUpdateRanges()
  g.index.addUpdateRange(start,count-start)
  g.index.needsUpdate=true
}

function copy(out,index,begin,end,tail) {
  const n=end-begin, start=tail-n
  if (n>72) out.set(index.subarray(begin,end),start)
  else for (let i=0;i<n;i++) out[start+i]=index[begin+i]
}

// The full city is visible for the one static shadow pass. Revisit draw
// order after travelling half a block to limit window-shader overdraw.
export function freeze(ctx,layer,prefix='Borough') {
  const {b,material,sections,textured,shadow,name,finish}=layer
  const {attrs,index}=packed(b,sections,textured)
  const mesh=attach(ctx,name,material,attrs,index.slice(),shadow,prefix)
  const area=new Box3(), blocks=[]
  let block
  for (const s of sections) {
    area.union(s.box)
    if (s.block!==block?.box) {
      block={box:s.block,sections:[],depth:0,on:false}
      blocks.push(block)
    }
    block.box.union(s.box)
    block.sections.push(s)
  }
  mesh.geometry.boundingBox=area
  mesh.geometry.boundingSphere=area.getBoundingSphere(new Sphere())
  if (finish) finish(mesh)
  const out=mesh.geometry.index.array
  let lastX=Infinity,lastZ=Infinity
  const draw=(p,sight)=>{
    if (!sight.visible(area)) {
      mesh.visible=false
      lastX=Infinity
      return
    }
    let first=-1
    if ((p.x-lastX)**2+(p.z-lastZ)**2>42*42) {
      for (const b of blocks) {
        const {min,max}=b.box
        b.depth=((min.x+max.x)*.5-p.x)**2+((min.z+max.z)*.5-p.z)**2
      }
      blocks.sort((a,b)=>a.depth-b.depth)
      lastX=p.x;lastZ=p.z
      first=0
    }
    // The unchanged prefix is resident on the GPU. From the first
    // change onwards, copy runs of adjacent surfaces in one operation.
    let count=0, begin=-1, end=-1
    for (const b of blocks) {
      const mask=sight.mask(b.box)
      const open=mask>=0
      if (open!==b.on) {
        b.on=open
        if (first<0) first=count
      }
      if (!open) continue
      for (const s of b.sections) {
        const on=sight.visible(s.box,mask)
        if (on!==s.on) {
          s.on=on
          if (first<0) first=count
        }
        if (!on) continue
        if (first>=0) {
          if (s.start!==end) {
            if (begin>=0) copy(out,index,begin,end,count)
            begin=s.start
          }
          end=s.end
        }
        count+=s.end-s.start
      }
    }
    if (begin>=0) copy(out,index,begin,end,count)
    if (first>=0) commit(mesh,count,first)
  }
  draw.mesh=mesh
  return draw
}

export function buffer(ctx,name,material,count,indices,prefix) {
  const attrs=channels(count,name!=='solid')
  for (const key in attrs) attrs[key].setUsage(DynamicDrawUsage)
  const index=count<=65535?new Uint16Array(indices):new Uint32Array(indices)
  const mesh=attach(ctx,'near '+name,material,attrs,index,false,prefix)
  mesh.userData.dynamic=true
  mesh.visible=false
  return mesh
}
