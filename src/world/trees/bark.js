import { CanvasTexture, Quaternion, RepeatWrapping } from 'three'
import { rng } from '../batch.js'

// A cylindrical wash with ragged islands of shed bark, catching light
// beside darker cuts. Repeat entire strokes through the tile boundary.
export function barkPrint() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 512
  const c = canvas.getContext('2d',{willReadFrequently:true})
  const rand = rng(54527)
  const scale = (lo,hi) => lo+(hi-lo)*rand()
  c.fillStyle = '#cfc1bf'
  c.fillRect(0,0,256,512)
  function mark(x,y,points,color) {
    c.fillStyle = color
    for (const u of [x, x<64?x+256:x-256]) {
      for (const v of [y, y<196?y+512:y-512]) {
        c.beginPath()
        for (const [du,dv] of points) c.lineTo(u+du,v+dv)
        c.fill()
      }
    }
  }
  for (let i=0;i<175;i++) {
    const x=rand()*256, y=rand()*512, w=scale(2,29), h=scale(13,111)
    const tilt = scale(-6,6)
    const color = ['#d69776','#d1a498','#876f84','#8a8499','#f9e4c9','#c0908b'][i%6]
    mark(x,y,[
      [tilt,0],[.2*w,.19*h],[.65*w,.14*h],[w,.33*h],
      [w-tilt,.74*h],[.54*w,.68*h],[.68*w,.85*h],[0,h],
      [-tilt,.48*h],[-.25*w,.42*h]
    ],color)
    if (i%3===0) {
      mark(x,y,[[0,0],[.12*w,.82*h],[0,h],[-tilt,.35*h]],'#60566a')
      mark(x,y,[[.22*w,0],[.36*w,.32*h],[.27*w,h]],'#fffbda')
    }
  }
  for (let i=0;i<800;i++) {
    const x=rand()*256, y=rand()*512
    const length=scale(2,31)
    mark(x,y,[[0,0],[scale(.6,2.2),2],[scale(-3,3),length]],i%2?'#76607d':'#ffebe1')
  }
  const map = new CanvasTexture(canvas)
  map.name = 'Plane trees • shedding bark'
  map.wrapS = map.wrapT = RepeatWrapping
  map.anisotropy = 2
  return map
}

// Find the street-facing facet at chest height. Keep the top rivet
// against the actual taper of the trunk, even on a leaning tree.
function mount(bottom,top) {
  let best = -1, plate
  for (let j=0;j<bottom.length;j++) {
    const k = (j+1)%bottom.length
    const a = bottom[j].clone().lerp(top[j],.44)
    const b = bottom[k].clone().lerp(top[k],.44)
    const right = b.clone().sub(a).normalize()
    const rise = top[j].clone().add(top[k]).sub(bottom[j]).sub(bottom[k])
    const normal = right.clone().cross(rise).normalize()
    if (normal.z<=best) continue
    best = normal.z
    const center = a.lerp(b,.5)
    // On a twisted facet the triangle diagonal can stand a little proud.
    const ridge = bottom[j].clone().lerp(top[k],.44).sub(center).dot(normal)
    center.addScaledVector(normal,.008+Math.max(0,ridge)*1.15)
    const up = normal.clone().cross(right)
    const corner = (u,v)=>center.clone().addScaledVector(right,u).addScaledVector(up,v)
    plate = [corner(-.062,-.066),corner(.062,-.066),corner(.062,.066),corner(-.062,.066)]
  }
  return plate
}

// Follow the curve of the limb, carrying a dark stripe over each joint.
export function branch(bark, points, radii, sides, roll, tone, limbs, flare=false, mark=false) {
  if (limbs) limbs.push({start:bark.indexCount, sides, segments:points.length-1})
  let previous, tangent, ridges, plate, v = roll
  const arm = points[0].clone().set(Math.cos(roll),0,-Math.sin(roll))
  for (let i=0;i<points.length;i++) {
    const a = points[Math.max(0,i-1)], c = points[Math.min(i+1,points.length-1)]
    const dir = c.clone().sub(a).normalize()
    if (i>0 && i<points.length-1) {
      // A short segment can double back after pruning. Bisect the
      // turn if either end would be on the wrong side of the ring.
      const enter = points[i].clone().sub(a), exit = c.clone().sub(points[i])
      if (dir.dot(exit)<0 || dir.dot(enter)<0) dir.copy(enter.normalize()).add(exit.normalize()).normalize()
    }
    // Carry the stripe around a hairpin without flipping the bark.
    if (tangent && tangent.dot(dir)<0) arm.applyQuaternion(new Quaternion().setFromUnitVectors(tangent,dir))
    tangent = dir
    const normal = dir.clone().cross(arm).normalize()
    arm.crossVectors(normal,dir)
    const ring = []
    for (let j=0;j<sides;j++) {
      const phi = j*Math.PI*2/sides
      const r = radii[i]*(1+.066*Math.sin(phi*3+i*2))
      ring.push(points[i].clone().addScaledVector(arm,Math.cos(phi)*r).addScaledVector(normal,Math.sin(phi)*r))
    }
    // The shared avenue specimens can spend a few extra facets where
    // their roots lift the pavement. The ridges taper into the first fork.
    const next = flare && i<=3 ? ring.map((p,j)=>{
      const shoulder = p.clone().lerp(ring[(j+1)%sides],.5)
      const lift = i===0 ? 1.52+.19*Math.sin(roll+j*3) : i===3 ? 1 : 1.36
      return shoulder.sub(points[i]).multiplyScalar(lift).add(points[i])
    }) : null
    if (mark && i===2) {
      plate = next ? mount(previous.flatMap((p,j)=>[p,ridges[j]]),ring.flatMap((p,j)=>[p,next[j]]))
        : mount(previous,ring)
    }
    if (previous) {
      const t = v + a.distanceTo(points[i])/Math.max(1,12.5*radii[i])
      for (let j=0;j<sides;j++) {
        const k = (j+1)%sides, l = j/sides, r = (j+1)/sides
        const light = j===0 ? 1.21 : j===sides-1 ? .74 : .98+.1*Math.sin(j*3+i)
        const style = { kind:'wood', color:[.413*light,.303*light,.365*light], ao:tone }
        if (next) {
          const m = (l+r)*.5
          bark.quad(previous[j],ridges[j],next[j],ring[j],style,[[l,v],[m,v],[m,t],[l,t]])
          bark.quad(ridges[j],previous[k],ring[k],next[j],style,[[m,v],[r,v],[r,t],[m,t]])
        } else bark.quad(previous[j],previous[k],ring[k],ring[j],style,[[l,v],[r,v],[r,t],[l,t]])
      }
      v=t
    }
    previous = ring
    ridges = next
  }
  // The camera can look straight down the end of a shoot in flight.
  for (let j=1;j<sides-1;j++) {
    bark.tri(previous[0],previous[j],previous[j+1],{kind:'wood',color:0x72434b})
  }
  return plate
}
