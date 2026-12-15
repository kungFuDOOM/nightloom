// A development view of the island's collision: every live collider near
// the camera drawn over the scene as a coloured wire box (or cylinder)
// with a faint fill, so what the player can land on, run along and swing
// from can be laid against what is drawn. Loaded only with ?hits=1 in the
// address; without it nothing here is fetched or run.
//
// Colours: buildings blue, facade fittings cyan, street and roof dressing
// yellow, landmarks magenta, parks green, the crossings' decks and cables
// orange, their towers and other harbour solids red, piers brown. Boxes
// that cannot be climbed or swung from are grey.
import * as T from 'three'

export const COLORS = {
  building:0x4f8dff,facade:0x3fe0e0,dress:0xffd23f,landmark:0xff4fd8,park:0x5fdc5f,
  bridge:0xff9a2e,harbour:0xff4a3a,pier:0xb07a4a,ground:0x5fdc5f,other:0xffffff,loose:0x9a9a9a
}
const OWNERS = [null,'building','facade','dress']
// How far round the camera colliders are drawn, and how far it moves
// before they are gathered again.
const RADIUS = 260, STEP = 12

// The kind of a collider for its colour.
export function kindOf(s,owner) {
  if (!s.grip && s.tag !== 'building') return 'loose'
  if (owner) return owner
  if (s.tag === 'pier') return 'pier'
  if (s.tag === 'bridge') return 'bridge'
  return 'harbour'
}

// Wire edges and fill triangles of one prepared collider into the arrays.
export function outline(s,color,lines,lineColors,faces,faceColors) {
  const c = new T.Color(color)
  const put = (list,colors,p) => { list.push(p[0],p[1],p[2]); colors.push(c.r,c.g,c.b) }
  if (s.r) {
    const n = 12, y0 = s.minY, y1 = s.maxY
    const ring = k => [s.x+s.r*Math.cos(2*Math.PI*k/n),s.z+s.r*Math.sin(2*Math.PI*k/n)]
    for (let k = 0; k < n; k++) {
      const [ax,az] = ring(k), [bx,bz] = ring(k+1)
      for (const y of [y0,y1]) { put(lines,lineColors,[ax,y,az]); put(lines,lineColors,[bx,y,bz]) }
      if (k%3 === 0) { put(lines,lineColors,[ax,y0,az]); put(lines,lineColors,[ax,y1,az]) }
      for (const p of [[ax,y0,az],[bx,y0,bz],[bx,y1,bz],[ax,y0,az],[bx,y1,bz],[ax,y1,az],[s.x,y1,s.z],[ax,y1,az],[bx,y1,bz]]) put(faces,faceColors,p)
    }
    return
  }
  // Corners in the movement code's frame: u along (cos, -sin), v along (sin, cos).
  const h = s.h/2, slope = s.slope || 0
  const at = (u,y,v) => [s.x+u*s.cos+v*s.sin,s.y+y*h+slope*v,s.z-u*s.sin+v*s.cos]
  const w = s.w/2, d = s.d/2
  const P = [[-w,-1,-d],[w,-1,-d],[w,-1,d],[-w,-1,d],[-w,1,-d],[w,1,-d],[w,1,d],[-w,1,d]].map(([u,y,v]) => at(u,y,v))
  for (const [a,b] of [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]]) {
    put(lines,lineColors,P[a])
    put(lines,lineColors,P[b])
  }
  for (const [a,b,q,e] of [[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]])
    for (const k of [a,b,q,a,q,e]) put(faces,faceColors,P[k])
}

// tiles: the island's near tiles (with shapes and owners); fixed: the
// always-live grounds' colliders; statics: the stage's solids (the
// crossings and harbour), prepared.
export function overlay(ctx,{tiles,fixed,statics}) {
  const lineMat = new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.9,depthTest:true,fog:false})
  const fillMat = new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide,fog:false})
  const lines = new T.LineSegments(new T.BufferGeometry(),lineMat)
  const fill = new T.Mesh(new T.BufferGeometry(),fillMat)
  for (const m of [lines,fill]) {
    m.name = 'Island collision overlay'
    m.frustumCulled = false
    m.renderOrder = 10
    m.userData.dynamic = false
    ctx.scene.add(m)
  }
  const seen = new T.Vector3(Infinity,0,0)
  let shown = -1
  const count = () => { let n = 0; for (const t of tiles.values()) n += t.shapes.length; return n }
  function gather(p) {
    const L = [], LC = [], F = [], FC = []
    const near = s => Math.max(s.minX-p.x,0,p.x-s.maxX)**2+Math.max(s.minZ-p.z,0,p.z-s.maxZ)**2 < RADIUS*RADIUS
    for (const t of tiles.values()) {
      if (t.state !== 'shown') continue
      const n = t.owners?.length ?? 0
      t.shapes.forEach((s,k) => {
        if (!near(s)) return
        const owner = k < n ? OWNERS[t.owners[k]] ?? 'other' : 'landmark'
        outline(s,COLORS[kindOf(s,owner)],L,LC,F,FC)
      })
    }
    for (const s of fixed) if (near(s)) outline(s,COLORS.park,L,LC,F,FC)
    for (const s of statics) if (near(s)) outline(s,COLORS[kindOf(s,null)],L,LC,F,FC)
    const set = (g,pos,col) => {
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      g.setAttribute('color',new T.Float32BufferAttribute(col,3))
      g.computeBoundingSphere()
    }
    lines.geometry.dispose(); fill.geometry.dispose()
    lines.geometry = new T.BufferGeometry(); fill.geometry = new T.BufferGeometry()
    set(lines.geometry,L,LC)
    set(fill.geometry,F,FC)
  }
  ctx.tick((t,dt,camera,p) => {
    const at = camera?.position ?? p
    if (!at) return
    const n = count()
    if (seen.distanceToSquared(at) < STEP*STEP && n === shown) return
    seen.copy(at)
    shown = n
    gather(at)
  })
  return {lines,fill}
}
