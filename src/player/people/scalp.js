// Tools for cutting a person's hair to their own head. The head is read
// from the model as seen from a point inside it: the farthest skin in each
// direction. Locks are combed over that surface along a flow, then fall.
// Millimetres in bind space, like the rest of the tailoring.
import {V, TAU, PI, max, min} from '../atelier.js'

// `centre` sits inside the skull, near the height of the eyes.
export function skull(table, centre, {across = 72, up = 36} = {}) {
  const {source, vertex, index} = table
  const {skinIndex, skinWeight} = source.geometry.attributes
  const far = new Float32Array(across*up)
  const at = (a,e) => min(up-1,max(0,e))*across+((a%across)+across)%across
  const d = V()
  for (let i = 0; i < skinIndex.count; i++) {
    let w = 0
    for (let k = 0; k < 4; k++) if (skinIndex.getComponent(i,k) === index.head) w += skinWeight.getComponent(i,k)
    if (w < .5) continue
    d.copy(vertex(i)).sub(centre)
    const r = d.length()
    d.divideScalar(r)
    const a = Math.floor((Math.atan2(d.x,d.z)/TAU+.5)*across)
    const e = Math.floor((Math.asin(max(-1,min(1,d.y)))/PI+.5)*up)
    far[at(a,e)] = max(far[at(a,e)],r)
  }
  // Directions with no skin of the head (under the jaw) take their neighbours'.
  for (let pass = 0; pass < up && far.includes(0); pass++) {
    const last = far.slice()
    for (let e = 0; e < up; e++) for (let a = 0; a < across; a++) {
      if (last[at(a,e)]) continue
      let sum = 0, n = 0
      for (const [da,de] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        if (e+de < 0 || e+de >= up) continue
        const r = last[at(a+da,e+de)]
        if (r) { sum += r; n++ }
      }
      if (n) far[at(a,e)] = sum/n
    }
  }
  // Clear every bump (an ear, the brow), then round the result.
  const ring = [-1,0,1].flatMap(de=>[-1,0,1].map(da=>[da,de]))
  const wide = far.map((_,k) => max(...ring.map(([da,de])=>far[at(k%across+da,Math.floor(k/across)+de)])))
  const shell = wide.map((_,k) => ring.reduce((s,[da,de])=>s+wide[at(k%across+da,Math.floor(k/across)+de)],0)/9)

  function radius(dir) {
    const a = (Math.atan2(dir.x,dir.z)/TAU+.5)*across-.5
    const e = min(up-1,max(0,(Math.asin(max(-1,min(1,dir.y/dir.length())))/PI+.5)*up-.5))
    const a0 = Math.floor(a), e0 = min(up-2,Math.floor(e)), s = a-a0, t = e-e0
    return (shell[at(a0,e0)]*(1-s)+shell[at(a0+1,e0)]*s)*(1-t)+
      (shell[at(a0,e0+1)]*(1-s)+shell[at(a0+1,e0+1)]*s)*t
  }
  const surface = (dir, lift = 0) => centre.clone().addScaledVector(dir,radius(dir)+lift)
  // Push a point out of the head to at least `gap` over its surface.
  function clear(p, gap) {
    const d = p.clone().sub(centre)
    const r = d.length(), need = radius(d)+gap
    return r < need ? centre.clone().addScaledVector(d,need/r) : p
  }
  return {centre, radius, surface, clear}
}

// A lock combed from the direction `root` along `flow(dir)` over the head,
// `lift(dir)` above the skin, until it passes below `release`; then it falls,
// flaring out by `flare`, to the height `end`, clear of the face by `gap`.
export function comb(head, root, flow, {lift = () => 6, step = 3, release = 0, end, flare = .1, gap = 5}) {
  const dir = root.clone().normalize(), points = []
  for (let i = 0; i < 400; i++) {
    points.push(head.surface(dir,lift(dir)))
    if (dir.y < release) break
    const f = flow(dir)
    f.addScaledVector(dir,-f.dot(dir))
    if (f.lengthSq() < 1e-10) break
    dir.addScaledVector(f.normalize(),step/head.radius(dir)).normalize()
  }
  const landed = points.length
  let p = points.at(-1)
  const out = V(p.x-head.centre.x,0,p.z-head.centre.z).normalize()
  while (p.y > end) {
    p = head.clear(p.clone().add(V(0,-step,0)).addScaledVector(out,step*flare),gap)
    points.push(p)
  }
  return {points, landed}
}

// `n+1` points spaced evenly along a path, with each one's place on the
// original path (0 at the root, 1 at the end).
export function even(points, n) {
  const lengths = [0]
  for (let i = 1; i < points.length; i++) lengths.push(lengths[i-1]+points[i].distanceTo(points[i-1]))
  const total = lengths.at(-1) || 1
  let k = 0
  return Array.from({length:n+1},(_,i) => {
    const s = total*i/n
    while (k < points.length-2 && lengths[k+1] < s) k++
    const t = min(1,max(0,(s-lengths[k])/((lengths[k+1]-lengths[k]) || 1)))
    return {p:points[k].clone().lerp(points[k+1] ?? points[k],t), at:(k+t)/max(1,points.length-1)}
  })
}

// The skin of the drawn head read finely in each direction from `centre`
// (the skull is rounded and lies off it by a millimetre or two).
export function skinOf(table, centre, across = 120) {
  const {source, vertex, index} = table
  const {skinIndex, skinWeight} = source.geometry.attributes
  const up = across/2, far = new Float32Array(across*up), seen = new Uint8Array(skinIndex.count)
  const at = (a,e) => min(up-1,max(0,e))*across+((a%across)+across)%across
  for (const i of source.geometry.index.array) {
    if (seen[i]) continue
    seen[i] = 1
    let w = 0
    for (let k = 0; k < 4; k++) if (skinIndex.getComponent(i,k) === index.head) w += skinWeight.getComponent(i,k)
    if (w < .5) continue
    const d = vertex(i).sub(centre), r = d.length()
    const a = Math.floor((Math.atan2(d.x,d.z)/TAU+.5)*across), e = Math.floor((Math.asin(d.y/r)/PI+.5)*up)
    far[at(a,e)] = max(far[at(a,e)],r)
  }
  for (let pass = 0; pass < 8 && far.includes(0); pass++) {
    const last = far.slice()
    for (let k = 0; k < far.length; k++) if (!last[k]) {
      const a = k%across, e = Math.floor(k/across)
      const near = [[1,0],[-1,0],[0,1],[0,-1]].map(([da,de]) => last[at(a+da,e+de)]).filter(r => r)
      if (near.length) far[k] = near.reduce((s,r) => s+r,0)/near.length
    }
  }
  return (dir, lift = 0) => {
    const a = (Math.atan2(dir.x,dir.z)/TAU+.5)*across-.5, e = min(up-1.001,max(0,(Math.asin(dir.y)/PI+.5)*up-.5))
    const a0 = Math.floor(a), e0 = Math.floor(e), s = a-a0, t = e-e0
    const r = (far[at(a0,e0)]*(1-s)+far[at(a0+1,e0)]*s)*(1-t)+(far[at(a0,e0+1)]*(1-s)+far[at(a0+1,e0+1)]*s)*t
    return centre.clone().addScaledVector(dir,r+lift)
  }
}
