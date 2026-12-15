import { Box3, DynamicDrawUsage, Frustum, Matrix4 } from 'three'
import { attachment } from '../attach.js'

// Silhouette, in bins of azimuth and increasing horizontal distance. Each
// cell is a lower bound on the angle up to an opaque roof, so it is safe
// to reject anything that fits wholly beneath it. An inscribed cylinder
// remains solid all the way down through the setbacks below each roof.
const bands=[24,41,66,100,152,228,340,510]
const bins=128, mask=bins-1
// Project on the four edges of a diamond. Along each edge the ratio
// is monotone in azimuth. The two tangent rays bound a whole column.
function angle(x,z) {
  const t=z/(Math.abs(x)+Math.abs(z))
  return (x<0?2-t:t)*(.25*bins)
}
function horizon(sites) {
  const heights = new Float32Array(bands.length*bins)
  const columns = sites.map(({x,z,w,d,top})=>({x,z,r:.48*Math.min(w,d),top:top-.15}))
  function set(p) {
    heights.fill(-Infinity)
    if (p.y < -19.28) return
    for (const q of columns) {
      const x=q.x-p.x, z=q.z-p.z, dist=Math.sqrt(x*x+z*z)
      const near=dist-q.r, far=dist+q.r
      if (near<2 || far>bands.at(-1)) continue
      const tangent=Math.sqrt(near*far)
      const a=angle(x*tangent+z*q.r,z*tangent-x*q.r)
      const b=angle(x*tangent-z*q.r,z*tangent+x*q.r)
      const left=Math.ceil(a),right=Math.floor(b<a?b+bins:b)
      const h=(q.top-p.y)/(q.top>p.y?far:near)
      for(let i=bands.length-1;i>=0 && far<bands[i];i--) {
        for(let j=left;j<right;j++) {
          const k=i*bins+(j&mask)
          if(h>heights[k]) heights[k]=h
        }
      }
    }
  }
  function covered(box,p) {
    if(box.min.y< -19.29) return false
    const x=box.x-p.x,z=box.z-p.z
    const dist=Math.sqrt(x*x+z*z),near=dist-box.r
    if(near<bands[0])return false
    let i=bands.length-1
    while(near<bands[i]) i--
    const top=box.max.y+.3
    const h=(top-p.y)/(top>p.y?near:dist+box.r)
    const offset=i*bins
    if(h>=heights[offset+(Math.floor(angle(x,z))&mask)])return false
    const tangent=Math.sqrt(near*(dist+box.r))
    const a=angle(x*tangent+z*box.r,z*tangent-x*box.r)
    const b=angle(x*tangent-z*box.r,z*tangent+x*box.r)
    const left=Math.floor(a),right=Math.ceil(b<a?b+bins:b)
    for(let j=left;j<right;j++)if(h>=heights[offset+(j&mask)])return false
    return true
  }
  return {set,covered}
}

// A camera behind a wall may still see its mouldings in silhouette.
// Reject a whole relief only when even its outer corners project back
// inside the rectangle of opaque wall. The four margins are measured
// in multiples of the relief's maximum projection.
function backing(f,{min,max}) {
  const across=f.nx?'z':'x',a=f[across]-f.width*.5,b=f[across]+f.width*.5
  const {base,top}=f.r
  const depth=Math.max(
    f.nx*(min.x-f.x)+f.nz*(min.z-f.z),
    f.nx*(max.x-f.x)+f.nz*(max.z-f.z),
    .01)+.004
  const left=min[across]-a,right=b-max[across],low=min.y-base,high=top-max.y
  if(Math.min(left,right,low,high)<0)return null
  return {x:f.x,z:f.z,nx:f.nx,nz:f.nz,a,b,base,top,
    left:left/depth,right:right/depth,low:low/depth,high:high/depth}
}
function hidden(f,p){
  const d=(f.x-p.x)*f.nx+(f.z-p.z)*f.nz
  if(d<=0)return false
  const u=f.nx?p.z:p.x
  return u>f.a-f.left*d && u<f.b+f.right*d &&
    p.y>f.base-f.low*d && p.y<f.top+f.high*d
}

function bounds(section,geometry) {
  const {start,end}=section
  const pos=geometry.attributes.position.array
  const indices=geometry.index.array
  const box=section.box=new Box3()
  const {min,max}=box
  for(let j=start;j<end;j++) {
    const a=indices[j]*3, x=pos[a], y=pos[a+1], z=pos[a+2]
    if(x<min.x)min.x=x
    if(y<min.y)min.y=y
    if(z<min.z)min.z=z
    if(x>max.x)max.x=x
    if(y>max.y)max.y=y
    if(z>max.z)max.z=z
  }
  if(section.front?.r){
    section.backing=backing(section.front,box)
    section.front=null
  }
  measure(box)
  section.range2=section.range*section.range
}

function measure(box){
  const {min,max}=box
  box.x=(min.x+max.x)*.5
  box.y=(min.y+max.y)*.5
  box.z=(min.z+max.z)*.5
  box.dx=(max.x-min.x)*.5
  box.dy=(max.y-min.y)*.5
  box.dz=(max.z-min.z)*.5
  box.r=Math.hypot(box.dx,box.dz)+.1
}

function beyond(b,p,r2){
  const x=Math.max(0,Math.abs(b.x-p.x)-b.dx)
  const y=Math.max(0,Math.abs(b.y-p.y)-b.dy)
  const z=Math.max(0,Math.abs(b.z-p.z)-b.dz)
  return x*x+y*y+z*z>r2
}

// Each child needs tests only against the planes its parent straddles.
function clip(box,planes,mask) {
  let left=mask
  while(left) {
    const i=31-Math.clz32(left),flag=1<<i
    left^=flag
    const plane=planes[i], n=plane.normal
    const reach=box.dx*Math.abs(n.x)+box.dy*Math.abs(n.y)+box.dz*Math.abs(n.z)
    const dist=n.x*box.x+n.y*box.y+n.z*box.z+plane.constant
    if(dist < -reach)return -1
    if(dist >= reach)mask^=flag
  }
  return mask
}

// Keep long-view silhouettes apart from short-range detail. A single
// distance or frustum test can then skip an avenue full of storefronts.
function tree(parts) {
  const box=new Box3()
  let range2=0
  for(const s of parts){
    box.union(s.box)
    range2=Math.max(s.range2,range2)
  }
  measure(box)
  if(parts.length<=9)return {box,range2,parts}
  const axis=box.dx>box.dz?'x':'z'
  const cut=box.dy>box['d'+axis]?'y':axis
  parts.sort((a,b)=>a.box[cut]-b.box[cut])
  const half=parts.length>>1
  return {box,range2,a:tree(parts.slice(0,half)),b:tree(parts.slice(half))}
}

// Leave the complete mesh in place for the static shadow bake. Each
// material then gets one compact draw list, rebuilt only on visibility
// changes. The vertex data stays immutable and can be released on upload.
// Measured where the mesh is built; paged on the stage.
function survey({mesh,sections}) {
  const g=mesh.geometry
  const groups=[[],[],[],[]]
  for(const section of sections) {
    bounds(section,g)
    const r=section.range
    groups[r<=100?0:r<=200?1:r<=410?2:3].push(section)
  }
  const roots=groups.filter(list=>list.length).map(tree)
  const index=g.index, src=index.array.slice()
  index.setUsage(DynamicDrawUsage)
  mesh.frustumCulled=false
  g.computeBoundingSphere()
  for(const s of sections){
    s.saved=s.end-s.start>36?src.subarray(s.start,s.end):null
    s.offset=-1
    s.show=-1
  }
  return {mesh,sections,roots,src}
}

function page({mesh,sections,roots,src},frustum,sky) {
  const g=mesh.geometry, index=g.index
  let frame=0,prior=0,count,changed,reach=1
  const planes=frustum.planes
  function visit(q,p,mask) {
    if(q.range2<Infinity && beyond(q.box,p,q.range2*reach))return
    const keep=mask?clip(q.box,planes,mask):0
    if(keep<0)return
    if(!q.parts){
      visit(q.a,p,keep)
      visit(q.b,p,keep)
      return
    }
    for(const s of q.parts){
      if(s.front && (p.x-s.front.x)*s.front.nx+(p.z-s.front.z)*s.front.nz<0)continue
      if(s.range2<Infinity && beyond(s.box,p,s.range2*reach))continue
      if(keep && clip(s.box,planes,keep)<0)continue
      if((s.backing&&hidden(s.backing,p))||sky.covered(s.box,p))continue
      if(s.show!==frame-1)changed=true
      s.show=frame
      count++
    }
  }
  // detail scales how far away short-range sections are drawn.
  return (p,detail=1)=>{
    reach=detail*detail
    count=0
    changed=false
    frame++
    for(const root of roots)visit(root,p,63)
    if(frame>1&&!changed&&count===prior)return
    prior=count
    const out=index.array
    let end=0,first=Infinity,last=0
    for(const s of sections) {
      if(s.show!==frame){s.offset=-1;continue}
      if(s.offset!==end){
        s.offset=end
        first=Math.min(first,end)
        last=end+s.end-s.start
        if(s.saved)out.set(s.saved,end)
        else for(let j=s.start,k=end;j<s.end;j++)out[k++]=src[j]
      }
      end+=s.end-s.start
    }
    mesh.visible=end>0
    g.setDrawRange(0,end)
    if(last>first) {
      index.clearUpdateRanges()
      index.addUpdateRange(first,last-first)
      index.needsUpdate=true
    }
  }
}

// Collect the elevations of one build, then hook them up on the stage. A
// section keeps only the plain measurements of the front it faces.
const plain=f=>f&&{x:f.x,z:f.z,nx:f.nx,nz:f.nz,width:f.width,r:f.r&&{base:f.r.base,top:f.r.top}}
export function sightlines(ctx,sites) {
  const sheets=[]
  return {
    watch:(mesh,sections)=>{sheets.push({mesh,sections:sections.map(s=>({...s,front:plain(s.front)}))})},
    done:()=>look(ctx,sites.map(({x,z,w,d,top})=>({x,z,w,d,top})),sheets)
  }
}

const look=attachment('uptown sightlines',(ctx,sites,sheets)=>{
  const view=new Matrix4(), last=new Matrix4(), frustum=new Frustum(), sky=horizon(sites)
  const pages=[]
  let detail=1
  ctx.tick((t,dt,camera)=>{
    view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    const k=ctx.quality?.detail??1
    if(last.equals(view)&&k===detail)return
    last.copy(view)
    detail=k
    frustum.setFromProjectionMatrix(view,camera.coordinateSystem,camera.reversedDepth)
    sky.set(camera.position)
    for(const render of pages)render(camera.position,k)
  })
  for(const sheet of sheets)pages.push(page(sheet,frustum,sky))
},(sites,sheets)=>[sites,sheets.map(survey)])
