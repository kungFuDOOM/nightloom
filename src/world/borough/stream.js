import {Box3,Sphere,Vector3} from 'three'
import {Batch} from '../batch.js'
import {emit} from './plan.js'
import {packed,buffer,commit} from './pack.js'
import {inRange} from './sight.js'

// A large block can take several frames to prepare. Pause after the next
// complete drawing command, then pack each material once at the end.
function prepare(group,until) {
  const draft=group.draft??={layers:new Map(),next:0}
  const {layers}=draft
  let drawn=0
  while (draft.next<group.items.length) {
    const item=group.items[draft.next++]
    let layer=layers.get(item.layer)
    if (!layer) {
      const b=new Batch()
      b.push(group.x,0,group.z)
      layers.set(item.layer,layer={b,sections:[]})
    }
    const {b,sections}=layer, start=b.indexCount, v=b._count
    emit(b,item)
    if (b.indexCount>start) sections.push({start,end:b.indexCount,from:v,to:b._count,range:item.range,on:false})
    drawn+=b.indexCount-start
    if (drawn>=300 && until!==Infinity) {
      if (performance.now()>=until) return
      drawn=0
    }
  }
  const result=[]
  for (const [name,{b,sections}] of layers) {
    if (!sections.length) continue
    b.pop()
    const {attrs,index}=packed(b,sections,name!=='solid')
    // Keep the block in one CPU array per material. Upload each drawing
    // independently as that part of the street comes into view.
    for (const s of sections) {
      s.name=name
      s.attrs=attrs
      s.index=index
      s.count=s.to-s.from
      s.place=-1
      result.push(s)
    }
  }
  group.parts=result
  group.draft=null
}

function upload(mesh,part,place) {
  const target=mesh.geometry.attributes
  for (const name in part.attrs) {
    const dst=target[name], at=place*dst.itemSize
    const src=part.attrs[name].array
    const from=part.from*dst.itemSize, size=part.count*dst.itemSize
    dst.array.set(size===src.length?src:src.subarray(from,from+size),at)
    dst.addUpdateRange(at,size)
    dst.needsUpdate=true
  }
  part.place=place
}

function grow(current,needed,quantum) {
  return current>=needed?current:Math.ceil(Math.max(needed,current*1.4)/quantum)*quantum
}

// One mutable vertex arena per material. Keep the last few frames resident
// when there is room, so a sway of the camera at the edge of a window or
// a fire escape only changes the triangle list.
function pool(ctx,name,material,prefix,bounds) {
  // Register the material at load time, even for a store window or a
  // chain-link fence that first appears several streets into the journey.
  let mesh=buffer(ctx,name,material,0,0,prefix), capacity=0, elements=0
  const active=[],incoming=[]
  const size=name==='solid'?16384:2048
  let vertices=0, indices=0, dirty=false, frame=0
  function add(part) {
    part.frame=frame
    if (part.place<0) incoming.push(part)
    vertices+=part.count
    indices+=part.end-part.start
  }
  function flush(retire=false) {
    let count=0
    for (const part of active) {
      const on=part.frame===frame
      if (part.on!==on) dirty=true
      part.on=on
      if (!retire && frame-part.frame<18) active[count++]=part
      else part.place=-1
    }
    active.length=count
    frame++
    if (!dirty && !incoming.length) {
      vertices=indices=0
      return
    }
    if (!indices) {
      mesh.visible=false
      dirty=false
      return
    }
    for (const part of incoming) part.on=true
    let repack=vertices>capacity || indices>elements
    if (repack) {
      ctx.scene.remove(mesh)
      mesh.geometry.dispose()
      capacity=grow(capacity,vertices*1.21,size)
      elements=grow(elements,Math.max(indices,capacity*2),size*2)
      mesh=buffer(ctx,name,material,capacity,elements,prefix)
      mesh.geometry.boundingSphere=bounds
    }
    if (!repack) for (const part of incoming) {
      let at=0, i=0
      while (i<active.length && at+part.count>active[i].place) {
        at=active[i].place+active[i].count
        i++
      }
      if (at+part.count>capacity) {repack=true;break}
      active.splice(i,0,part)
      upload(mesh,part,at)
    }
    if (repack) {
      let start=0, n=0
      for (const part of active) {
        if (part.on) active[n++]=part
        else part.place=-1
      }
      active.length=n
      for (const part of incoming) if (part.place<0) active.push(part)
      for (const part of active) {
        upload(mesh,part,start)
        start+=part.count
      }
    }
    const out=mesh.geometry.index.array
    let end=0
    for (const part of active) if (part.on) {
      const {index}=part, place=part.place-part.from
      for (let i=part.start;i<part.end;i++) out[end++]=index[i]+place
    }
    commit(mesh,end)
    incoming.length=0
    dirty=false
    vertices=indices=0
  }
  return {add,flush}
}

export function stream(ctx,blocks,materials,prefix='Borough') {
  const lots=[], layers=new Map()
  const bounds=new Sphere(), area=new Box3()
  let limit=0, asleep=true
  for (const p of blocks) {
    const bands=[]
    for (const item of p.draws) {
      const {layer,range}=item
      if (range===Infinity) continue
      if (!layers.has(layer)) layers.set(layer,pool(ctx,layer,materials[layer],prefix,bounds))
      const index=range>310?0:range>150?1:range>75?2:range>42?3:4
      const band=bands[index]??={x:p.x,z:p.z,items:[],range:0}
      band.items.push(item)
      band.range=Math.max(range,band.range)
    }
    // Include the two ends of over-street passages. The expensive per-item
    // bounds test is done only when this coarse envelope reaches the camera.
    const box=new Box3(new Vector3(p.x+p.left-5,-20,p.z+p.near-5),
      new Vector3(p.x+p.right+5,p.high+25,p.z+p.far+5))
    const groups=bands.filter(Boolean)
    if (groups.length) {
      area.union(box)
      const range=groups[0].range
      limit=Math.max(limit,range+84)
      lots.push({groups,box,range,awake:false})
    }
    p.draws=null
  }

  area.getBoundingSphere(bounds)
  const queue=[], nearby=[], last=new Vector3(0,-500,0)
  function sleep(lot) {
    if (!lot.awake) return
    lot.awake=false
    for (const group of lot.groups) group.parts=group.draft=null
  }
  return (eye,sight)=>{
    // The quality setting shortens how far away detail is drawn.
    const k=ctx.quality?.detail??1
    // On the opposite bank keep the silhouette but retire the entire
    // set of local ornaments until a camera approaches the waterfront.
    if (!inRange(area,eye,(limit-84)*k+84)) {
      if (asleep) return
      for (const lot of lots) sleep(lot)
      for (const layer of layers.values()) layer.flush(true)
      last.copy(eye)
      asleep=true
      return
    }
    asleep=false
    // Teleporting or snapping to face the opposite way leaves no time to
    // warm newly visible lots. Resolve those lots before drawing the shot.
    const cut=eye.distanceToSquared(last)>10*10 || sight.turned
    last.copy(eye)
    for (const lot of lots) {
      const distance=lot.box.distanceToPoint(eye)
      if (distance>lot.range*k+84) {
        sleep(lot)
        continue
      }
      lot.awake=true
      const mask=distance<=lot.range*k+24?sight.mask(lot.box):-1
      for (const group of lot.groups) {
        const d=distance-group.range*k
        if (d>84) {
          group.parts=group.draft=null
          continue
        }
        group.margin=d
        group.mask=mask
        group.visible=d<=24 && mask>=0
        if (!group.parts && d<62) queue.push(group)
        if (group.visible) nearby.push(group)
      }
    }
    if (queue.length) {
      if (cut) queue.sort((a,b)=>b.visible-a.visible || a.margin-b.margin)
      else queue.sort((a,b)=>a.margin-b.margin)
      const until=performance.now()+(queue[0].margin<17?1.1:.52)
      for (const group of queue) {
        // Only a group already in range shows parts in this shot.
        if (cut && group.visible && group.margin<=0) prepare(group,Infinity)
        else {
          if (performance.now()>=until) break
          prepare(group,until)
        }
      }
      queue.length=0
    }
    for (const group of nearby) {
      if (!group.parts) continue
      for (const part of group.parts) {
        if (inRange(part.box,eye,part.range*k) && sight.visible(part.box,group.mask))
          layers.get(part.name).add(part)
      }
    }
    nearby.length=0
    for (const layer of layers.values()) layer.flush()
  }
}
