import {Box3,Frustum,Matrix4} from 'three'

// From an inscribed circle on the roof of a building, descend through
// the setbacks until we have a cylinder guaranteed solid to street level.
// A skybridge or cantilever does not close the view under its floor.
function skyline(blocks) {
  const columns=[]
  for (const p of blocks) for (const m of p.masses) {
    let y=m.top-.08, r=Infinity
    while (y> -19.04) {
      let support, radius=0
      for (const below of p.masses) {
        if (below.base>=y || below.top<y-.002) continue
        let width=Infinity
        for (const f of below.faces)
          width=Math.min(width,(f.x-m.x)*f.nx+(f.z-m.z)*f.nz)
        if (width>radius) {radius=width;support=below}
      }
      r=Math.min(r,radius-.08)
      if (!support || r<3.2) break
      y=support.base
    }
    if (r>=3.2 && isFinite(r)) columns.push({x:p.x+m.x,z:p.z+m.z,r,y:m.top-.09})
  }
  return columns
}

const bins=512, step=bins/(2*Math.PI), bands=[18,30,48,74,110,165,245,370,550,820,1220]
const clip=new Matrix4(), halfBin=Math.sin(Math.PI/bins)

export function sight(blocks) {
  const columns=skyline(blocks)
  const heights=new Float32Array(bands.length*bins), frustum=new Frustum()
  const peak=new Float32Array(bands.length)
  let ex=Infinity, ey=Infinity, ez=Infinity
  const planes=new Float64Array(42)
  let stale=true
  let eye, frame=0, turned=false, vx=0,vy=0,vz=0
  function look(camera) {
    frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const m=camera.matrixWorldInverse.elements
    turned=vx*m[2]+vy*m[6]+vz*m[10]<.71
    vx=m[2];vy=m[6];vz=m[10]
    frame++
    let at=0
    for (const plane of frustum.planes) {
      const {x,y,z}=plane.normal
      planes[at++]=x
      planes[at++]=y
      planes[at++]=z
      planes[at++]=plane.constant
      planes[at++]=Math.abs(x)
      planes[at++]=Math.abs(y)
      planes[at++]=Math.abs(z)
    }
    eye=camera.position
    // Turning the camera alone leaves the skyline unchanged.
    if (eye.x===ex && eye.y===ey && eye.z===ez) return
    ex=eye.x;ey=eye.y;ez=eye.z
    stale=true
  }

  // Each bank builds its own skyline. Wait until a box on that bank
  // survives the frustum and distance tests before projecting the roofs.
  function project() {
    stale=false
    heights.fill(-Infinity)
    peak.fill(-Infinity)
    if (eye.y< -19.04) return
    for (const q of columns) {
      const x=q.x-eye.x, z=q.z-eye.z, dist=Math.sqrt(x*x+z*z)
      const front=dist-q.r, back=dist+q.r
      // A column must cover at least one complete angular bin.
      if (front<.1 || back>=bands[bands.length-1] || q.r<halfBin*dist) continue
      const center=Math.atan2(z,x)*step, half=Math.asin(q.r/dist)*step
      const a=Math.ceil(center-half), b=Math.floor(center+half)
      if (a>=b) continue
      const height=(q.y-eye.y)/(q.y>eye.y?back:front)
      let row=0
      while (back>=bands[row]) row++
      if (peak[row]<height) peak[row]=height
      for (let j=a;j<b;j++) {
        const at=row*bins+(j&(bins-1))
        if (height>heights[at]) heights[at]=height
      }
    }
    for (let i=1;i<peak.length;i++) peak[i]=Math.max(peak[i],peak[i-1])
    for (let i=bins;i<heights.length;i++)
      if (heights[i]<heights[i-bins]) heights[i]=heights[i-bins]
  }

  function above(box) {
    if (box.min.y< -19.29) return true
    const x=box.dx-eye.x,z=box.dz-eye.z
    const dist=Math.sqrt(x*x+z*z), near=dist-box.radius
    if (near<bands[0]) return true
    if (stale) project()
    let row=bands.length-1
    while (near<bands[row]) row--
    const dy=box.max.y+.22-eye.y
    const slope=dy/(dy>0?near:dist+box.radius)
    if (slope>=peak[row]) return true
    const center=Math.atan2(z,x)*step, half=Math.asin(box.radius/dist)*step
    const a=Math.floor(center-half),b=Math.ceil(center+half)
    for (let j=a;j<b;j++) if (slope>=heights[row*bins+(j&(bins-1))]) return true
    return false
  }

  // A block shares its six clipping decisions across every material.
  // A child section needs only the planes that cross the block.
  function clipMask(box,bits) {
    let crossing=0
    for (let i=0;bits>0;i+=7,bits>>=1) {
      if (!(bits&1)) continue
      const d=box.dx*planes[i]+box.dy*planes[i+1]+box.dz*planes[i+2]+planes[i+3]
      const r=box.rx*planes[i+4]+box.ry*planes[i+5]+box.rz*planes[i+6]
      if (d< -r) return -1
      if (d<r) crossing|=1<<(i/7)
    }
    return crossing
  }
  function mask(box) {
    if (box.frame!==frame) {
      if (box.dx===undefined) extent(box)
      const bits=clipMask(box,63)
      box.mask=bits<0 || !above(box)?-1:bits
      box.frame=frame
    }
    return box.mask
  }
  function visible(box,bits=63) {
    if (box.dx===undefined) return frustum.intersectsBox(box)
    return (!bits || clipMask(box,bits)>=0) && above(box)
  }
  return {look,visible,mask,get turned(){return turned}}
}

export function extent(box) {
  box.dx=(box.min.x+box.max.x)*.5
  box.dy=(box.min.y+box.max.y)*.5
  box.dz=(box.min.z+box.max.z)*.5
  box.rx=box.max.x-box.dx
  box.ry=box.max.y-box.dy
  box.rz=box.max.z-box.dz
  box.radius=Math.sqrt(box.rx*box.rx+box.rz*box.rz)+.05
  return box
}

export function bounds(pos,index,from,to) {
  const box=new Box3(), {min,max}=box
  for (let i=from;i<to;i++) {
    const j=index[i]*3
    const x=pos[j], y=pos[j+1], z=pos[j+2]
    if (x<min.x) min.x=x
    if (x>max.x) max.x=x
    if (y<min.y) min.y=y
    if (y>max.y) max.y=y
    if (z<min.z) min.z=z
    if (z>max.z) max.z=z
  }
  return extent(box)
}

export function inRange(box,p,range) {
  if (range===Infinity) return true
  const x=Math.max(0,box.min.x-p.x,p.x-box.max.x)
  const y=Math.max(0,box.min.y-p.y,p.y-box.max.y)
  const z=Math.max(0,box.min.z-p.z,p.z-box.max.z)
  return x*x+y*y+z*z<range*range
}
