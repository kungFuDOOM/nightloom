import test from 'node:test'
import assert from 'node:assert/strict'
import {pieces} from '../src/island/water/index.js'
import {topAt,lancet,crossing,STREET,WATER} from '../src/island/water/kit.js'
import {strokeGeometry} from '../src/island/water/strokes.js'

const built = pieces()
const byName = Object.fromEntries(built.map(p => [p.name,p]))
const near = (a,b,e=1e-9) => assert.ok(Math.abs(a-b) <= e,`${a} vs ${b}`)
const triangles = batch => batch.geometry().index.count/3
// The highest solid top at a world point, within a band of heights.
const ground = (solids,x,z,below=Infinity) => {
  let best = -Infinity
  for (const s of solids) {
    const y = topAt(s,x,z)
    if (y <= below && y > best) best = y
  }
  return best
}

test('every crossing stays within its drawing budget',() => {
  for (const p of built) {
    assert.ok(triangles(p.near) <= 25000,`${p.name} near ${triangles(p.near)}`)
    assert.ok(triangles(p.far) <= 400,`${p.name} far ${triangles(p.far)}`)
    assert.ok(p.strokes.length <= 4000,`${p.name} strokes ${p.strokes.length}`)
    for (const s of p.solids) for (const k of ['x','y','z','w','h','d','yaw','slope'])
      assert.ok(Number.isFinite(s[k]),`${p.name} solid ${k}`)
  }
})

test('the island builds the three East River crossings the city has no counterpart for',() => {
  for (const name of ['Manhattan Bridge','Williamsburg Bridge','Queensboro Bridge']) assert.ok(byName[name],name)
  assert.ok(!byName['Brooklyn Bridge'],'the Brooklyn Bridge is the city\'s own')
})

test('the city\'s Brooklyn Bridge is set on the island\'s river along its centreline',async () => {
  const {BROOKLYN,brooklynFrame} = await import('../src/island/water/index.js')
  const {placement} = await import('../src/world/bridge/crossing.js')
  const {SHORE} = await import('../src/island/water/shore-data.js')
  const {inside} = await import('../src/island/water/isles.js')
  const {LAND} = await import('../src/island/water/shores-data.js')
  const span = 343*Math.SQRT2, frame = placement(brooklynFrame(span))
  // A point at chainage s on the city's deck: s grows toward Manhattan along -Z.
  const at = s => { const e = frame.elements; return [e[12]-e[8]*s,e[14]-e[10]*s] }
  const [mx,mz] = at(span)
  near(mx,BROOKLYN.manhattanTower[0],1e-6); near(mz,BROOKLYN.manhattanTower[1],1e-6)
  // Both towers stand in the river, the Manhattan landing (the civic steps,
  // s 1010) on the island and the Brooklyn terminal (s -443) on the far shore.
  for (const s of [0,span]) assert.ok(!inside(SHORE,...at(s)) && !LAND.some(r => inside(r,...at(s))),`tower ${s}`)
  assert.ok(inside(SHORE,...at(1010)),'Manhattan landing')
  assert.ok(LAND.some(r => inside(r,...at(-443))),'Brooklyn terminal')
  assert.ok(frame.moved && Number.isFinite(frame.yaw))
})

test('each deck can be walked from the street to the far landing',() => {
  for (const p of built) {
    const f = p.frame
    let last = null
    for (let s = -300; s < 900; s += 5) {
      const [x,,z] = f.world(0,0,s), want = p.y(s)
      const top = ground(p.solids,x,z,want+.5)
      assert.ok(Math.abs(top-want) < .3,`${p.name} deck at s=${s}: ${top} vs ${want}`)
      if (last != null) assert.ok(Math.abs(top-last) < 1.5,`${p.name} step at s=${s}`)
      last = top
    }
  }
})

test('cables and towers give holds high over the river',() => {
  for (const p of built) {
    const high = p.solids.filter(s => s.grip && s.y > 50)
    assert.ok(high.length > 20,`${p.name}: ${high.length} high holds`)
    const cables = p.solids.filter(s => s.grip && s.slope && s.w < 2 && s.y > 20)
    assert.ok(cables.length > 40,`${p.name}: ${cables.length} cable or chord holds`)
  }
})

test('a far landing stands at street height beyond each crossing',() => {
  for (const p of built) {
    const landing = p.solids.find(s => s.tag === 'pier' && s.w >= 150)
    assert.ok(landing,p.name)
    assert.ok(Math.abs(landing.y+landing.h/2-STREET) < .01)
    assert.ok(landing.y-landing.h/2 < WATER)
  }
})

test('a pointed arch rises to its crown and returns to its springing',() => {
  const a = lancet(10,12,6)
  near(a[0][0],-5); near(a[0][1],0)
  near(a.at(-1)[0],5); near(a.at(-1)[1],0)
  assert.equal(a[6][1],12)
  for (let i = 1; i < 6; i++) assert.ok(a[i][1] > a[i-1][1])
})

test('a crossing frame carries chainage along its axis',() => {
  const f = crossing([100,200],[0,2])
  assert.deepEqual(f.world(0,5,10).map(v => +v.toFixed(6)),[100,5,210])
  // Right of travel toward +z is +x.
  assert.ok(f.world(3,0,0)[0] > 100)
})

test('strokes pack into one indexed geometry, lamps last',() => {
  const g = strokeGeometry([{a:[0,0,0],b:[0,0,0],color:0xffffff,endColor:0xffffff,spec:[1,1,2,0]},
    {a:[0,0,0],b:[1,0,0],color:0x102030,endColor:0x102030,spec:[.1,1,0,0]}])
  assert.equal(g.index.count,12)
  assert.equal(g.attributes.spec.getZ(0),0)
  assert.equal(g.attributes.spec.getZ(4),2)
})

test('the shore field measures the distance to the land',async () => {
  const {shoreField} = await import('../src/island/water/river.js')
  // Land below x = 100.
  const {bytes,cols,rows} = shoreField((x) => x >= 100,[0,0,400,64],16)
  assert.equal(cols,25)
  assert.equal(rows,4)
  assert.equal(bytes[0],0)
  const at = c => bytes[cols+c]*240/255
  assert.ok(Math.abs(at(12)-(12.5*16-88)) < 18,`${at(12)}`)
  assert.equal(bytes[cols+24],255)
})

// A stand-in for the island's landmark api, enough to build without a page.
async function landmarkApi() {
  const T = await import('three')
  const {paint} = await import('../src/island/build.js')
  const u = {time:{value:0},night:{value:0},sun:{value:new T.Vector3()}}
  return {T,ctx:{u},STREET,WATER,heightAt:h => h,materials:{},paint}
}
// Triangles of a geometry facing away from (cx, cz), facing toward it, and degenerate.
async function facing(geometry,cx,cz,above=-Infinity) {
  const {Vector3} = await import('three')
  const pos = geometry.attributes.position, idx = geometry.index.array
  const r = {out:0,in:0,flat:0}
  const a = new Vector3(), b = new Vector3(), c = new Vector3()
  for (let i = 0; i < idx.length; i += 3) {
    a.fromBufferAttribute(pos,idx[i]); b.fromBufferAttribute(pos,idx[i+1]); c.fromBufferAttribute(pos,idx[i+2])
    const n = b.clone().sub(a).cross(c.clone().sub(a))
    if (n.length() < 1e-6) { r.flat++; continue }
    const m = a.clone().add(b).add(c).multiplyScalar(1/3)
    if (m.y < above) continue
    if (n.x*(m.x-cx)+n.z*(m.z-cz) > 0) r.out++
    else r.in++
  }
  return r
}

test('One World Trade Center: glazed faces look outward, holds follow its taper',async () => {
  const {oneWtc,ONE_WTC,sections} = await import('../src/island/landmarks/down-onewtc.js')
  const r = oneWtc.build(await landmarkApi())
  const walls = r.near.find(i => i.material === 'walls').geometry
  const f = await facing(walls,...ONE_WTC.centre)
  assert.equal(f.in,0,JSON.stringify(f))
  assert.ok(walls.index.count/3 < 400)
  const tris = r.near.filter(i => i.geometry).reduce((s,i) => s+i.geometry.index.count/3,0)
  assert.ok(tris <= 25000,`near ${tris}`)
  const farTris = r.far.filter(i => i.geometry && !i.isObject3D).reduce((s,i) => s+i.geometry.index.count/3,0)
  assert.ok(farTris <= 300,`far ${farTris}`)
  // Every box of the taper stays inside the tower's outline at its height.
  const a = ONE_WTC.half
  for (const c of sections(0,0,0,a,a*1.02,0,360)) {
    const [, , , w, , d, yaw] = c
    const corners = [[w/2,d/2],[-w/2,d/2],[w/2,-d/2],[-w/2,-d/2]].map(([x,z]) =>
      [x*Math.cos(yaw)+z*Math.sin(yaw),-x*Math.sin(yaw)+z*Math.cos(yaw)])
    const t = c[1]/360, dist = a*Math.SQRT2*(1-t)+(a*1.02/Math.SQRT2)*t
    for (const [x,z] of corners) {
      assert.ok(Math.abs(x) <= a+1e-6 && Math.abs(z) <= a+1e-6)
      assert.ok(Math.abs(x)+Math.abs(z) <= dist*Math.SQRT2+1e-6)
    }
  }
  assert.ok(r.colliders.length > 40)
  for (const c of r.colliders) assert.equal(c.length,8)
})

test('the Woolworth Building: outward faces, in budget, holds to the spire',async () => {
  const {woolworth,WOOLWORTH} = await import('../src/island/landmarks/down-woolworth.js')
  const r = woolworth.build(await landmarkApi())
  const walls = r.near.find(i => i.material === 'walls').geometry
  // The tower, above the block, stands round its own centre.
  const [cx,cz] = WOOLWORTH.centre, y = WOOLWORTH.yaw
  const f = await facing(walls,cx+Math.sin(y)*17,cz+Math.cos(y)*17,STREET+101)
  assert.ok(f.out >= 24)
  assert.equal(f.in,0,JSON.stringify(f))
  const tris = r.near.filter(i => i.geometry).reduce((s,i) => s+i.geometry.index.count/3,0)
  assert.ok(tris <= 25000,`near ${tris}`)
  const farTris = r.far.reduce((s,i) => s+i.geometry.index.count/3,0)
  assert.ok(farTris <= 300,`far ${farTris}`)
  const top = Math.max(...r.colliders.map(c => c[1]+c[4]/2))
  assert.ok(Math.abs(top-(STREET+241)) < 1,`${top}`)
})

test('the memorial pools sit in the open plaza beside the tower',async () => {
  const {POOLS,ONE_WTC} = await import('../src/island/landmarks/down-onewtc.js')
  for (const [x,z] of POOLS) {
    const [cx,cz] = ONE_WTC.centre
    assert.ok(Math.max(Math.abs(x-cx),Math.abs(z-cz)) > ONE_WTC.half+31)
  }
  assert.ok(Math.hypot(POOLS[0][0]-POOLS[1][0],POOLS[0][1]-POOLS[1][1]) > 120)
})

test('the harbour islands are land to stand on, walled by quays',async () => {
  const {isles,ISLES,inside,strips} = await import('../src/island/water/isles.js')
  const p = isles()
  for (const [name,ring] of Object.entries(ISLES)) {
    let cx = 0, cz = 0
    for (let i = 0; i < ring.length; i += 2) { cx += ring[i]; cz += ring[i+1] }
    cx /= ring.length/2; cz /= ring.length/2
    if (!inside(ring,cx,cz)) continue
    near(ground(p.solids,cx,cz),STREET,1e-6)
    assert.ok(strips(ring).length > 3,name)
  }
  assert.ok(triangles(p.near) < 6000)
})

test('the Statue of Liberty stands on her island, torch 93 m up',async () => {
  const {liberty,STATUE} = await import('../src/island/water/liberty.js')
  const {ISLES,inside} = await import('../src/island/water/isles.js')
  assert.ok(inside(ISLES.liberty,...STATUE.at))
  const p = liberty()
  near(p.top-STREET,92,1.5)
  assert.ok(triangles(p.near) <= 25000 && triangles(p.far) <= 300,`${triangles(p.near)} ${triangles(p.far)}`)
  const high = Math.max(...p.solids.map(s => s.y+s.h/2))
  assert.ok(high-STREET > 85)
})

test('the island waterfront is the city river walk and quays, laid from the plan',async () => {
  const {readFileSync} = await import('node:fs')
  const {gunzipSync} = await import('node:zlib')
  const {readPlan} = await import('../src/island/plan.js')
  const {waterfront,buildWater} = await import('../src/island/water/walk.js')
  const {decodeTile} = await import('../src/island/format.js')
  const {inside} = await import('../src/island/water/isles.js')
  const {SHORE} = await import('../src/island/water/shore-data.js')
  const dir = new URL('../data/island/',import.meta.url)
  const plan = readPlan(JSON.parse(readFileSync(new URL('plan.json',dir),'utf8')))
  const w = waterfront(plan)
  // Runs all round, the land on their left; piers with the city's works.
  assert.ok(w.runs.length > 300)
  for (const [ax,az,bx,bz] of w.runs.slice(0,200)) {
    const l = Math.hypot(bx-ax,bz-az), mx = (ax+bx)/2-(bz-az)/l*6, mz = (az+bz)/2+(bx-ax)/l*6
    assert.ok(l >= 10)
    assert.ok(inside(SHORE,mx,mz) || !inside(SHORE,(ax+bx)/2+(bz-az)/l*6,(az+bz)/2-(bx-ax)/l*6))
  }
  assert.ok(w.berths.filter(b => b.draw === 'portal').length >= 3)
  // A Hudson tile: paving, railing, fittings and a quay, each one geometry,
  // turned into place on the shore; colliders from what is drawn.
  const index = JSON.parse(readFileSync(new URL('index.json',dir),'utf8'))
  let walked = 0, quays = 0
  for (const e of index.tiles) {
    const near = w.near(e[0],e[1])
    if (!near) continue
    const t = decodeTile(Uint8Array.from(gunzipSync(readFileSync(new URL(e[2],dir)))).buffer)
    const r = buildWater(t,near)
    for (const c of r.colliders) assert.ok(c.every(Number.isFinite) && c[3] > 0 && c[4] > 0 && c[5] > 0)
    if (r.walk) {
      walked++
      const p = r.walk.attributes.position
      for (let i = 0; i < p.count; i += 211) assert.ok(Math.abs(p.getY(i)-STREET) < 6)
    }
    if (r.print) quays++
    if (walked > 12 && quays > 6) break
  }
  assert.ok(walked > 12 && quays > 6,`${walked} ${quays}`)
})

test('the far shores stand across the rivers, cheap, and the bridges land on them',async () => {
  const {shores,rimAt} = await import('../src/island/water/shores.js')
  const {LAND,JERSEY} = await import('../src/island/water/shores-data.js')
  const {SHORE} = await import('../src/island/water/shore-data.js')
  const {inside} = await import('../src/island/water/isles.js')
  const {pieces} = await import('../src/island/water/index.js')
  const p = shores()
  // The buildings, built in a worker, as the far tier draws them.
  const {shoreBlocks} = await import('../src/island/water/shores.js')
  const {buildFarBlocks} = await import('../src/island/farCity.js')
  const list = shoreBlocks(), far = buildFarBlocks(list,{solid:true})
  assert.deepEqual(shoreBlocks().map(b => b.height),list.map(b => b.height),'the same every time')
  assert.ok(far.walls.index.count/3+far.decks.index.count/3 <= 300000,`${far.walls.index.count/3} ${far.decks.index.count/3}`)
  // None on the island itself.
  for (const b of list) assert.ok(!inside(SHORE,b.ring[0],b.ring[1]),`block ${b.id} on the island`)
  assert.ok(triangles(p.near) <= 8000)
  // No far block or far land on the island itself.
  for (let i = 0; i < JERSEY.length; i += 2) assert.ok(!inside(SHORE,JERSEY[i],JERSEY[i+1]))
  // Each crossing's far end reaches land across the river.
  for (const b of pieces()) {
    const f = b.frame, end = b.name === 'Queensboro Bridge' ? 1242 : {Manhattan:970,Williamsburg:970}[b.name.split(' ')[0]]
    const [x,,z] = f.world(0,0,end-30)
    assert.ok(LAND.some(r => inside(r,x,z)),b.name)
  }
  // Ground to stand on at street level; the blocks on it solid, to their roofs.
  const ground = p.solids.filter(s => s.tag === 'pier'), boxes = far.shapes.length/7
  assert.ok(ground.length > 100 && boxes > 4000 && boxes >= list.length)
  for (const s of ground) near(s.y+s.h/2,STREET,1e-6)
  // Every block's top is met by a box's top.
  const tops = new Set()
  for (let k = 0; k < far.shapes.length; k += 7) {
    const [x,y,z,w,h,d] = far.shapes.subarray(k,k+6)
    assert.ok(h > 0 && w > 0 && d > 0 && y-h/2 >= STREET-1 && Number.isFinite(x+z))
    tops.add(Math.round(y+h/2))
  }
  for (const b of list) assert.ok(tops.has(Math.round(STREET+(b.base ?? 0)+b.height)),`block ${b.id}`)
  assert.equal(rimAt(-2600,-3500),0)
  assert.ok(rimAt(9500,-3600) > 80)
})

test('the piers stand on the land and the boats keep to open water',async () => {
  const {PIERS} = await import('../src/island/water/piers-data.js')
  const {LANES,FLEET,pose} = await import('../src/island/water/boats.js')
  const {SHORE} = await import('../src/island/water/shore-data.js')
  const {LAND,JERSEY} = await import('../src/island/water/shores-data.js')
  const {ISLES,inside} = await import('../src/island/water/isles.js')
  const {Batch} = await import('../src/world/batch.js')
  const {ferry,express,tug} = await import('../src/world/river/boats.js')
  assert.ok(PIERS.length > 20)
  for (const [x,z] of PIERS) assert.ok(inside(SHORE,x,z),'pier on the land '+x)
  const jersey = []
  for (let i = 0; i < JERSEY.length; i += 2) jersey.push(JERSEY[i],JERSEY[i+1])
  for (let i = JERSEY.length-2; i >= 0; i -= 2) jersey.push(JERSEY[i],JERSEY[i+1]-2600)
  const rings = [SHORE,...LAND,...Object.values(ISLES),jersey]
  for (const [name,lane] of Object.entries(LANES)) for (let i = 1; i < lane.length; i++) {
    for (let t = 0; t <= 1; t += .05) {
      const x = lane[i-1][0]+(lane[i][0]-lane[i-1][0])*t, z = lane[i-1][1]+(lane[i][1]-lane[i-1][1])*t
      assert.ok(!rings.some(r => inside(r,x,z)),`${name} ${Math.round(x)},${Math.round(z)} on land`)
    }
  }
  for (const [,lane] of FLEET) assert.ok(LANES[lane])
  const {FERRIES} = await import('../src/island/water/boats.js')
  for (const {name,lane} of FERRIES) for (let i = 1; i < lane.length; i++) for (let t = 0; t <= 1; t += .02) {
    const x = lane[i-1][0]+(lane[i][0]-lane[i-1][0])*t, z = lane[i-1][1]+(lane[i][1]-lane[i-1][1])*t
    assert.ok(!rings.some(r => inside(r,x,z)),`${name} ${Math.round(x)},${Math.round(z)} on land`)
  }
  const at = [0,100], q = pose([[0,0],[100,0]],at,10,0,5)
  near(q.x,50,1e-9)
  let total = 0
  for (const draw of [b => ferry(b),b => express(b),b => tug(b,false),b => tug(b,true)]) { const b = new Batch(); draw(b); total += triangles(b) }
  assert.ok(total < 60000,String(total))
})

test('more harbour craft, wakes and the park piers across the river', async () => {
  const {Batch} = await import('../src/world/batch.js')
  const {draws,FLEET,WAKES} = await import('../src/island/water/boats.js')
  const {parkPiers,PARK_PIERS} = await import('../src/island/water/parks.js')
  const {topAt} = await import('../src/island/water/kit.js')
  const kinds = new Set(FLEET.map(f => f[0]))
  for (const k of ['sloop','barge','party']) assert.ok(kinds.has(k),k)
  for (const k of kinds) { const b = new Batch(); draws[k](b); assert.ok(triangles(b) > 50 && triangles(b) < 4000,k) }
  assert.ok(FLEET.length <= WAKES*2)
  // Every barge follows a tug on its lane.
  for (const [k,lane,,phase,,tow] of FLEET) if (k === 'barge') {
    assert.ok(tow > 40)
    assert.ok(FLEET.some(([t,l,,p]) => t === 'tug' && l === lane && p === phase))
  }
  const p = parkPiers()
  assert.ok(triangles(p.near) <= 20000)
  // Land on each deck's middle at the street's height; the shed frame's
  // ridge stands above the courts.
  for (const [sx,sz,tx,tz] of PARK_PIERS) near(Math.max(...p.solids.filter(s => s.h > 3).map(s => topAt(s,(sx+tx)/2,(sz+tz)/2))),-19.2+.06,.5)
  assert.ok(p.solids.some(s => s.tag === 'pier' && s.y > -19.2+10))
})

test('the rivers mirror the waterfront, the far shores and the bridges in one small draw', async () => {
  const {silhouettes} = await import('../src/island/water/mirror.js')
  const {MIRROR} = await import('../src/island/water/mirror-data.js')
  assert.ok(MIRROR.length/6 > 1000)
  const g = silhouettes()
  assert.ok(g.attributes.position.count/3 <= 70000)
  // Every wall stands on the water line or above, to be flipped about it.
  const p = g.attributes.position
  for (let i = 0; i < p.count; i += 97) assert.ok(p.getY(i) >= -22.2-1e-3)
})

test('the city\'s ferries run the island\'s lanes and lie at the slips', async () => {
  const {FERRIES} = await import('../src/island/water/boats.js')
  const {lanes} = await import('../src/world/river/lines.js')
  const lines = lanes(FERRIES)
  const out = lines.sailings(0)
  assert.equal(out.length,FERRIES.reduce((n,f) => n+f.count,0))
  let docked = 0
  for (let t = 0; t < 1200; t += 7) for (const ship of lines.sailings(t,out)) {
    const {lane,speed} = FERRIES[ship.index]
    assert.ok(Number.isFinite(ship.x+ship.z+ship.yaw+ship.vx+ship.vz))
    assert.ok(Math.hypot(ship.vx,ship.vz) < speed*1.02)
    // On her lane.
    let best = Infinity
    for (let i = 1; i < lane.length; i++) {
      const [ax,az] = lane[i-1], dx = lane[i][0]-ax, dz = lane[i][1]-az
      const f = Math.max(0,Math.min(1,((ship.x-ax)*dx+(ship.z-az)*dz)/(dx*dx+dz*dz)))
      best = Math.min(best,Math.hypot(ship.x-ax-dx*f,ship.z-az-dz*f))
    }
    assert.ok(best < 1e-6,`${ship.index} ${best} ${t}`)
    if (Math.hypot(ship.x-lane[0][0],ship.z-lane[0][1]) < 1) docked++
  }
  assert.ok(docked > 10)
})

test('the aerial tram takes a route, the city\'s by default', async () => {
  const {line,city,start,length,towers} = await import('../src/world/tram/route.js')
  const {motion,progress} = await import('../src/world/tram/cars.js')
  const {ROOSEVELT} = await import('../src/island/water/index.js')
  const {SHORE} = await import('../src/island/water/shore-data.js')
  const {ISLES,inside} = await import('../src/island/water/isles.js')
  assert.deepEqual(start,city.start)
  near(line().length,length,0)
  assert.deepEqual(line().towers,towers)
  for (const t of [0,40,99]) near(motion().progress(t),progress(t),0)
  const r = line(ROOSEVELT)
  // From Manhattan to Roosevelt Island, a pylon on each shore.
  assert.ok(inside(SHORE,r.start[0],r.start[2]))
  assert.ok(inside(ISLES.roosevelt,r.end[0],r.end[2]))
  const [a,b] = r.towers.map(({s}) => r.world(0,0,s))
  assert.ok(inside(SHORE,a[0],a[2]) && inside(ISLES.roosevelt,b[0],b[2]))
  // The cars clear the water by more than the city's.
  const m = motion(r)
  for (let t = 0; t < 300; t += 3) for (const i of [0,1]) assert.ok(m.car(m.progress(t),i).y > -10)
})
