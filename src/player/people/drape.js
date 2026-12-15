// Long hair laid over the figure: the back of everything already cut (the
// jacket, its folded hood and collar, the neck), read as a height map, so
// a lock can fall over it rather than through it. Millimetres, bind space.
import {V, max, min, smooth, mix} from '../atelier.js'

export function backOf(table, {step = 10, low = 1100, high = 1600, wide = 260} = {}) {
  const cols = Math.round(2*wide/step)+1, rows = Math.round((high-low)/step)+1
  const z = new Float32Array(cols*rows).fill(Infinity)
  for (const p of table.cut()) {
    if (p.y < low || p.y > high || Math.abs(p.x) > wide) continue
    const i = Math.round((p.x+wide)/step), j = Math.round((p.y-low)/step)
    z[j*cols+i] = min(z[j*cols+i],p.z)
  }
  // Widen each hollow's rim, so a lock passing between two samples clears both.
  const grown = z.map((_,k) => {
    const i = k%cols, j = Math.floor(k/cols)
    let m = Infinity
    for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
      const a = i+di, b = j+dj
      if (a >= 0 && a < cols && b >= 0 && b < rows) m = min(m,z[b*cols+a])
    }
    return m
  })
  const at = (x, y) => {
    const fi = max(0,min(cols-1.001,(x+wide)/step)), fj = max(0,min(rows-1.001,(y-low)/step))
    const i = Math.floor(fi), j = Math.floor(fj), s = fi-i, t = fj-j
    const v = (a,b) => { const q = grown[b*cols+a]; return q === Infinity ? 0 : q }
    return (v(i,j)*(1-s)+v(i+1,j)*s)*(1-t)+(v(i,j+1)*(1-s)+v(i+1,j+1)*s)*t
  }
  // Push a point back to `gap` behind whatever is there.
  const clear = (p, gap) => {
    const z = at(p.x,p.y)-gap
    return p.z > z ? V(p.x,p.y,z) : p
  }
  return {at, clear}
}

// Skin weights for a lock by height: the head at the top, then the neck,
// then the upper back that carries the hood.
export const hang = p => {
  const y = p.y
  if (y > 1545) return 'head'
  if (y > 1490) { const t = smooth(1545,1490,y); return ['head',1-t,'neck',t] }
  if (y > 1420) { const t = smooth(1490,1420,y); return ['neck',1-t,'spine_03',t] }
  return 'spine_03'
}
