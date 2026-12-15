import test from 'node:test'
import assert from 'node:assert/strict'
import {collider,distance,Colliders,Drawn,sampleCollider,sampleDrawn,triangle2} from '../tools/island/hits/measure.mjs'
import {prepare} from '../src/game/motion/geometry.js'
import {encodeTile,decodeTile} from '../src/island/format.js'
import {buildTile,STREET} from '../src/island/build.js'
import {PREWAR,SETBACK,MODERN} from '../src/island/classify.js'
import {outline} from '../src/island/debug/hits.js'

const near = (a,b,e,m) => assert.ok(Math.abs(a-b) <= e,`${m}: ${a} vs ${b}`)

test('a collider\'s signed distance follows the movement code\'s frame',() => {
  const raw = {x:10,y:5,z:-4,w:6,h:10,d:2,yaw:.6}
  const s = collider(raw), p = prepare({},{...raw,tag:'building'},0,false)
  for (const k of ['minX','maxX','minY','maxY','minZ','maxZ']) near(s[k],p[k],1e-9,k)
  // A point one metre out along the box's local +u face.
  const [ux,uz] = [Math.cos(.6),-Math.sin(.6)]
  near(distance(s,10+ux*4,5,-4+uz*4),1,1e-9,'outside the u face')
  near(distance(s,10,5,-4),-1,1e-9,'the centre is a half depth inside')
  const round = collider([0,0,0,0,4,0,0,2])
  near(distance(round,3,0,0),1,1e-9,'outside a cylinder')
  near(distance(round,0,3,0),1,1e-9,'above a cylinder')
  // A ramp rising one in two along +z: its top at the far end is half a metre up.
  const ramp = collider({x:0,y:0,z:0,w:2,h:.2,d:2,slope:.5})
  near(distance(ramp,0,.6,1)*Math.sqrt(1.25),0,1e-9,'on the ramp\'s top at its far end')
})

test('collider samples cover every face once',() => {
  const s = collider([0,0,0,4,3,2,.3,0])
  let area = 0
  sampleCollider(s,.25,(x,y,z,nx,ny,nz,a) => {
    area += a
    near(Math.abs(distance(s,x,y,z)),0,1e-9,'on the surface')
  })
  near(area,2*(4*3+4*2+3*2),1e-6,'the box\'s surface area')
})

test('drawn surfaces are found within a reach, cables by their girth',() => {
  const d = new Drawn()
  d.add([0,0,0, 4,0,0, 0,0,4],null,0)
  d.cable([10,0,0],[10,10,0],.3,1)
  d.index()
  assert.ok(d.within(1,.4,1,.5))
  assert.ok(!d.within(1,.6,1,.5))
  assert.ok(d.within(10.7,5,0,.5))
  assert.ok(!d.within(10.9,5,0,.5))
  near(triangle2([5,0,5],[0,0,0],[4,0,0],[0,0,4]),18,1e-9,'beyond the long edge')
  let area = 0
  sampleDrawn(d,.5,(x,y,z,nx,ny,nz,a,k) => { if (k >= 0) area += a })
  near(area,8,1e-9,'triangle area')
})

test('the overlay outlines a box at its true corners',() => {
  const s = prepare({},{x:3,y:2,z:1,w:2,h:4,d:6,yaw:.4,tag:'building'},0,false)
  const lines = [], lc = [], faces = [], fc = []
  outline(s,0xff0000,lines,lc,faces,fc)
  assert.equal(lines.length,12*2*3)
  for (let k = 0; k < lines.length; k += 3) {
    const d = distance(collider(s),lines[k],lines[k+1],lines[k+2])
    near(d,0,1e-9,'corner on the box')
  }
})

// A tile's colliders against its drawing, for buildings stepping back.
function parity(buildings) {
  const t = decodeTile((b => b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))(encodeTile(0,0,buildings)))
  const r = buildTile(t,[{name:'Midtown',from:null}],{plain:false})
  const drawn = new Drawn()
  for (const g of [r.walls,r.decks,r.solid,...r.layers.map(l => l.geometry)]) if (g) drawn.add(g.attributes.position.array,g.index?.array,0)
  drawn.index()
  const list = []
  for (let k = 0; k < r.shapes.length; k += 8) if (r.owners[k/8] === 1) list.push(collider(r.shapes.subarray(k,k+8)))
  const colliders = new Colliders(list)
  let phantom = 0, all = 0
  list.forEach((s,k) => sampleCollider(s,1,(x,y,z,nx,ny,nz,a) => {
    if (y < STREET+.3) return
    if (colliders.sdf(x+nx*.15,y+ny*.15,z+nz*.15,.3,k) < -.05) return
    all += a
    if (!drawn.within(x,y,z,1)) phantom += a
  }))
  return {phantom,all}
}

test('a building\'s colliders stand only where its tiers are drawn',() => {
  const rect = (x,z,w,d) => [new Float32Array([x,z,x+w,z,x+w,z+d,x,z+d])]
  // An L-shaped lot: the setback rectangle comes from the lot's bounding
  // box and can reach out over the notch.
  const ell = [new Float32Array([20,20,80,20,80,62,62,62,62,80,20,80])]
  const list = []
  for (const [k,family,height] of [[0,SETBACK,180],[1,PREWAR,70],[2,MODERN,120],[3,SETBACK,240]])
    list.push({id:1000+k*7919,bin:k,height,floors:Math.round(height/3.5),year:1930,family,cls:'O4',rings:k ? rect(20+k*100,120,60,60) : ell})
  const {phantom,all} = parity(list)
  assert.ok(all > 10000,'colliders sampled')
  assert.ok(phantom < 100,`collider surface with nothing drawn within a metre: ${phantom.toFixed(0)} of ${all.toFixed(0)} m²`)
})

test('footprint boxes stay inside the footprint and reach every wall',async () => {
  const {cover} = await import('../src/island/cover.js')
  const {inside,grain} = await import('../src/island/polygon.js')
  const shapes = [
    [0,0,40,0,40,30,0,30],                          // a plain block
    [0,0,60,0,60,8,30,22,0,22],                     // a diagonal front
    [0,0,100,13,96,40,-4,27],                       // turned a little off its grain
    [0,0,50,0,50,50,30,50,30,20,0,20],              // an L
    [0,0,30,0,15,26],                               // a sharp triangle
    [0,0,80,0,80,3,0,10],                           // a thin wedge
    // chamfered corners along a straight wall (a real tower's lot)
    [21,-61,48,-61,48,-3,45,-3,45,0,10,0,10,-5,4,-5,0,-9,0,-31,4,-34,21,-34]
  ]
  for (const ring of shapes) {
    const rings = [new Float32Array(ring)]
    const yaw = -grain(rings[0]), boxes = cover(rings,yaw)
    const box = b => collider({x:b.x,y:0,z:b.z,w:b.w,h:2,d:b.d,yaw:b.yaw})
    const list = boxes.map(box), set = new Colliders(list)
    // No box corner past a wall by more than a hand.
    for (const s of list) for (const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
      const x = s.x+u*s.w/2*s.cos+v*s.d/2*s.sin, z = s.z-u*s.w/2*s.sin+v*s.d/2*s.cos
      const n = ring.length/2
      let edge = Infinity
      for (let k = 0; k < n; k++) {
        const ax = ring[2*k], az = ring[2*k+1], bx = ring[2*((k+1)%n)], bz = ring[2*((k+1)%n)+1]
        const L = (bx-ax)**2+(bz-az)**2, t = Math.max(0,Math.min(1,((x-ax)*(bx-ax)+(z-az)*(bz-az))/L))
        edge = Math.min(edge,Math.hypot(x-ax-t*(bx-ax),z-az-t*(bz-az)))
      }
      assert.ok(inside(rings,x,z) || edge < .16,`corner outside ${ring}: ${x.toFixed(2)},${z.toFixed(2)} (${edge.toFixed(2)} m out)`)
    }
    // Every wall has a box face within a quarter metre, past the sharp tips.
    const n = ring.length/2
    for (let k = 0; k < n; k++) {
      const ax = ring[2*k], az = ring[2*k+1], bx = ring[2*((k+1)%n)], bz = ring[2*((k+1)%n)+1]
      const len = Math.hypot(bx-ax,bz-az)
      for (let t = 2; t < len-2; t += 1) {
        const x = ax+(bx-ax)*t/len, z = az+(bz-az)*t/len
        assert.ok(set.sdf(x,0,z,1) < .25,`wall ${k} of ${ring} at ${t} m has no box`)
      }
    }
  }
})

test('a face shut inside a drawn shell is enclosed, one under an open shell is not',() => {
  // A 10 m box drawn as its six faces, and one drawn without its floor.
  const shell = (x0,floor) => {
    const q = [], v = (x,y,z) => q.push(x0+x,y,z)
    const quad = (a,b,c,d) => { v(...a); v(...b); v(...c); v(...a); v(...c); v(...d) }
    const P = (i,j,k) => [i*10,j*10,k*10]
    quad(P(0,0,0),P(0,1,0),P(0,1,1),P(0,0,1)); quad(P(1,0,0),P(1,0,1),P(1,1,1),P(1,1,0))
    if (floor) quad(P(0,0,0),P(0,0,1),P(1,0,1),P(1,0,0))
    quad(P(0,1,0),P(1,1,0),P(1,1,1),P(0,1,1))
    quad(P(0,0,0),P(1,0,0),P(1,1,0),P(0,1,0)); quad(P(0,0,1),P(0,1,1),P(1,1,1),P(1,0,1))
    return new Float32Array(q)
  }
  // Boxes in x (0..10) and y (0..10), z 0..10; the second open at y = 0.
  const d = new Drawn()
  d.add(shell(0,true),null,0)
  d.index()
  assert.ok(d.enclosed(5,5,5))
  assert.ok(!d.enclosed(15,5,5))
  const open = new Drawn()
  open.add(shell(0,false).map((v,k) => k%3 === 1 ? v+5 : v),null,0)
  open.index()
  // A shell with no floor standing on y 5: under it, beside its edge, the
  // ray up crosses only its roof, but the side rays see out.
  assert.ok(!open.enclosed(5,2,5))
  assert.ok(!open.enclosed(-2,8,5))
})
