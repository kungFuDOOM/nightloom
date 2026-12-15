// The props of every near tile, drawn together: one instanced mesh for
// each kind and level of detail, however many tiles are loaded. A tile
// hands over the places of its props when it arrives and takes them back
// when it leaves; as the player moves, each prop is put in the level its
// own distance calls for (the full model close by, lighter ones farther,
// nothing past the kind's reach). So a street of lamps costs one draw, and
// only the lamps near enough to read are drawn in full.
import {DynamicDrawUsage,InstancedBufferAttribute,InstancedMesh} from 'three'

// Metres the player moves before the props are sorted again.
export const STEP = 14

const hold = (level,need) => {
  if (need <= level.cap) return
  let cap = Math.max(64,level.cap)
  while (cap < need) cap *= 2
  const m = new Float32Array(16*cap), c = new Float32Array(3*cap)
  m.set(level.m.subarray(0,16*level.n))
  c.set(level.c.subarray(0,3*level.n))
  level.m = m
  level.c = c
  level.cap = cap
}

// A level of detail's store: the places and tints of the props drawn in it.
export const level = to => ({to,n:0,cap:0,m:new Float32Array(0),c:new Float32Array(0)})

// Sort a kind's props into its levels by their distance from (px,pz).
// levels: nearest first, each {to} the distance it ends at (times scale);
// entries: one a tile, {matrices, colors, n, box:[x0,z0,x1,z1]} (box: the
// bounds of its props). A tile that falls whole inside one level is copied
// at once; only tiles across a boundary are sorted prop by prop. A scale
// below 1 draws the distances in, but none to less than `keep` metres (or
// its own, if nearer): the near ring is never thinned.
export function fill(levels,entries,px,pz,scale = 1,keep = 0) {
  for (const l of levels) l.n = 0
  const count = levels.length
  const ends = levels.map(l => Math.max(l.to*scale,Math.min(l.to,keep)))
  const which = d => {
    for (let k = 0; k < count; k++) if (d < ends[k]) return k
    return count
  }
  for (const e of entries) {
    const [x0,z0,x1,z1] = e.box
    const near = Math.hypot(Math.max(x0-px,0,px-x1),Math.max(z0-pz,0,pz-z1))
    const a = which(near)
    if (a === count) continue
    const b = which(Math.hypot(Math.max(px-x0,x1-px),Math.max(pz-z0,z1-pz)))
    const m = e.matrices, c = e.colors
    if (a === b) {
      const l = levels[a]
      hold(l,l.n+e.n)
      l.m.set(m,16*l.n)
      if (c) l.c.set(c,3*l.n)
      else l.c.fill(1,3*l.n,3*(l.n+e.n))
      l.n += e.n
      continue
    }
    for (let i = 0; i < e.n; i++) {
      const k = which(Math.hypot(m[16*i+12]-px,m[16*i+14]-pz))
      if (k === count) continue
      const l = levels[k]
      if (l.n === l.cap) hold(l,l.n+1)
      const at = 16*l.n, from = 16*i
      for (let j = 0; j < 16; j++) l.m[at+j] = m[from+j]
      if (c) { l.c[3*l.n] = c[3*i]; l.c[3*l.n+1] = c[3*i+1]; l.c[3*l.n+2] = c[3*i+2] }
      else l.c[3*l.n] = l.c[3*l.n+1] = l.c[3*l.n+2] = 1
      l.n++
    }
  }
}

// The bounds of a tile's props of one kind, from their matrices.
export function boundsOf(matrices) {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity
  for (let k = 12; k < matrices.length; k += 16) {
    const x = matrices[k], z = matrices[k+2]
    if (x < x0) x0 = x
    if (x > x1) x1 = x
    if (z < z0) z0 = z
    if (z > z1) z1 = z
  }
  return [x0,z0,x1,z1]
}

// Triangles a kind may draw before its distances are drawn in, when it
// states no budget of its own. Only the distances past `keep` are drawn in.
export const BUDGET = {high:90000,low:36000}

// scene: where the meshes go; model(name): the kind as the island reads it,
// {geometry, material, reach, shadow, lods:[{from, geometry}], budget, keep}
// (lods: lighter models and the distance each takes over at, nearest
// first; keep: metres round the player within which the kind, over its
// budget, still draws all it has, each prop in the model its own distance
// calls for), or null for a kind it does not know.
export function pools({scene,model,low = false}) {
  const kinds = new Map(), known = []
  const at = {x:Infinity,z:Infinity}
  let dirty = false, turn = 0
  const triangles = g => (g.index ? g.index.count : g.attributes.position.count)/3
  function kind(name) {
    if (kinds.has(name)) return kinds.get(name)
    const m = model(name)
    let k = null
    if (m) {
      const lods = (m.lods ?? []).filter(l => l.from < m.reach).sort((a,b) => a.from-b.from)
      const models = [m.geometry,...lods.map(l => l.geometry)]
      k = {name,material:m.material,shadow:m.shadow,scale:1,keep:m.keep ?? 0,dirty:false,tiles:new Map(),
        budget:m.budget ?? (low ? BUDGET.low : BUDGET.high),
        levels:models.map((geometry,i) => ({...level(lods[i]?.from ?? m.reach),geometry,triangles:triangles(geometry),mesh:null,size:0}))}
    }
    kinds.set(name,k)
    if (k) known.push(k)
    return k
  }
  // The mesh of a level, made again when its store has grown.
  function dress(k,l,i) {
    if (!l.n) {
      if (l.mesh) l.mesh.visible = false
      return
    }
    make(k,l,i)
    const mesh = l.mesh
    mesh.count = l.n
    mesh.visible = true
    for (const a of [mesh.instanceMatrix,mesh.instanceColor]) {
      a.clearUpdateRanges()
      a.addUpdateRange(0,l.n*a.itemSize)
      a.needsUpdate = true
    }
  }
  function make(k,l,i) {
    if (!l.mesh || l.size !== l.cap) {
      if (l.mesh) { scene.remove(l.mesh); l.mesh.dispose() }
      const mesh = l.mesh = new InstancedMesh(l.geometry,k.material,l.cap)
      mesh.instanceMatrix = new InstancedBufferAttribute(l.m,16).setUsage(DynamicDrawUsage)
      mesh.instanceColor = new InstancedBufferAttribute(l.c,3).setUsage(DynamicDrawUsage)
      mesh.name = 'Island props · '+k.name+(i ? ' · level '+i : '')
      mesh.castShadow = k.shadow
      mesh.frustumCulled = false
      mesh.matrixAutoUpdate = mesh.matrixWorldAutoUpdate = false
      // Standing props: they cast into the baked light like the tiles.
      mesh.userData.dynamic = false
      l.size = l.cap
      scene.add(mesh)
    }
  }
  function sort(k,x,z) {
    const cost = () => k.levels.reduce((n,l) => n+l.n*l.triangles,0)
    fill(k.levels,k.tiles.values(),x,z,k.scale,k.keep)
    let drawn = cost()
    // Over its budget a kind draws its distances in, and lets them out
    // again once there is room.
    if (drawn > k.budget) {
      // Drawn in no further than the near ring, which it keeps whole.
      const least = Math.min(1,Math.max(.25,k.keep/k.levels.at(-1).to))
      k.scale = Math.max(least,k.scale*Math.sqrt(k.budget/drawn)*.97)
      fill(k.levels,k.tiles.values(),x,z,k.scale,k.keep)
      drawn = cost()
    } else if (k.scale < 1 && drawn < .7*k.budget) k.scale = Math.min(1,k.scale*1.08)
    k.drawn = drawn
    k.levels.forEach((l,i) => dress(k,l,i))
    k.dirty = k.due = false
  }
  return {
    // Whether a kind is drawn here (the rest stay with their tiles).
    takes:name => !!kind(name),
    add(key,name,matrices,colors) {
      const k = kind(name)
      if (!k) return false
      k.tiles.set(key,{matrices,colors,n:matrices.length/16,box:boundsOf(matrices)})
      k.dirty = dirty = true
      return true
    },
    remove(key) {
      for (const k of kinds.values()) if (k?.tiles.delete(key)) k.dirty = dirty = true
    },
    // Sort again for a player at (x,z): every kind once they have moved a
    // step, else only the kinds whose tiles changed. Given `ms`, a call
    // sorts kinds only until that long has passed (one at least) and the
    // rest wait their turn in later calls: the kinds whose tiles changed
    // first, then the others in a round, so none is passed over twice.
    update(x,z,ms = Infinity) {
      if (Math.hypot(x-at.x,z-at.z) >= STEP) {
        at.x = x; at.z = z
        for (const k of known) k.due = true
        dirty = true
      }
      if (!dirty) return false
      const until = ms < Infinity ? performance.now()+ms : Infinity
      let sorted = 0, left = 0
      const first = turn
      for (const changed of [true,false]) for (let n = 0; n < known.length; n++) {
        const at0 = changed ? n : (first+n)%known.length, k = known[at0]
        if (changed ? !k.dirty : !k.due) continue
        if (sorted && performance.now() >= until) { left++; continue }
        sort(k,at.x,at.z)
        sorted++
        if (!changed) turn = (at0+1)%known.length
      }
      dirty = left > 0
      return sorted > 0
    },
    // Whether a kind whose tiles changed has yet to be sorted.
    get unsettled() { return known.some(k => k.dirty) },
    // Make every level's mesh of these kinds now, drawing nothing yet: a
    // kind first met in flight then has its program and buffers ready,
    // where compiling them would stall a frame.
    warm(names) {
      for (const name of names) {
        const k = kind(name)
        if (!k) continue
        k.levels.forEach((l,i) => {
          if (l.mesh) return
          hold(l,64)
          make(k,l,i)
          l.mesh.count = 0
          l.mesh.visible = false
        })
      }
    },
    // Which kinds cast into a baked shadow map: all that cast at all, or,
    // for a map whose texels are coarser than `size` metres, only the
    // kinds that large.
    casting(size = 0) {
      for (const k of kinds.values()) if (k) {
        if (k.radius === undefined) {
          const g = k.levels[0].geometry
          if (!g.boundingSphere) g.computeBoundingSphere()
          k.radius = g.boundingSphere.radius
        }
        for (const l of k.levels) if (l.mesh) l.mesh.castShadow = k.shadow && k.radius >= size
      }
    },
    // What is drawn now, a kind: instances by level, triangles, how far its
    // distances are drawn in.
    stats() {
      const out = {}
      for (const k of kinds.values()) if (k) out[k.name] = {levels:k.levels.map(l => l.n),triangles:k.drawn ?? 0,scale:+k.scale.toFixed(2),budget:k.budget}
      return out
    }
  }
}
