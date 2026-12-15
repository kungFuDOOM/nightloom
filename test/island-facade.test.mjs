import test from 'node:test'
import assert from 'node:assert/strict'
import {encodeTile,decodeTile} from '../src/island/format.js'
import {PREWAR,WALKUP,MODERN,LOFT,SMALL,SETBACK} from '../src/island/classify.js'
import {buildTile} from '../src/island/build.js'
import {heightAt} from '../src/island/scale.js'
import {lot,turned} from '../src/island/facade/lots.js'
import {district} from '../src/island/facade/index.js'
import {blankly} from '../src/island/facade/blank.js'
import {atlas} from '../src/world/uptown/market/atlas.js'

const buffer = bytes => bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
const rect = (x,z,w,d) => [x,z,x+w,z,x+w,z+d,x,z+d]
const tile = () => decodeTile(buffer(encodeTile(0,0,[
  {id:101,bin:1,height:60,floors:16,year:1928,family:PREWAR,cls:'D4',rings:[rect(10,10,40,30)]},
  {id:202,bin:2,height:16,floors:5,year:1905,family:WALKUP,cls:'C5',rings:[rect(100,100,8,25)]},
  {id:303,bin:3,height:120,floors:32,year:1970,family:MODERN,cls:'O4',rings:[rect(150,20,50,40)]},
  {id:404,bin:4,height:20,floors:5,year:1910,family:LOFT,cls:'K1',rings:[[60,150,90,150,90,170,75,185,60,170]]},
  {id:505,bin:5,height:3,floors:1,year:1990,family:SMALL,cls:'Z0',rings:[rect(200,200,5,5)]}])))
const bands = [{name:'all',from:null}]
const triangles = g => g ? g.index.count/3 : 0

test('island buildings are drawn by the city facade generators, in reach-limited layers',() => {
  const plain = buildTile(tile(),bands,{plain:true}), city = buildTile(tile(),bands)
  assert.ok(triangles(city.solid) > 3*triangles(plain.solid),'piers, courses and parapets join the trim')
  const names = city.layers.map(l => l.name)
  assert.ok(names.includes('fine'),'fittings arrive with the player')
  assert.ok(names.includes('market'),'shopfronts on the street faces')
  for (const l of city.layers) {
    assert.ok(l.reach > 0 && l.reach < 1000)
    assert.ok(l.geometry.attributes.position.count > 0)
    const p = l.geometry.attributes.position.array
    for (let i = 0; i < p.length; i++) assert.ok(Number.isFinite(p[i]))
  }
  // Nothing drawn far from the buildings: the frames turn back correctly.
  const p = city.solid.attributes.position.array
  for (let i = 0; i < p.length; i += 3) assert.ok(p[i] > 0 && p[i] < 256 && p[i+2] > 0 && p[i+2] < 256,'inside the tile')
})

test('the same tile builds the same way every time',() => {
  const a = buildTile(tile(),bands), b = buildTile(tile(),bands)
  assert.deepEqual(a.solid.attributes.position.array,b.solid.attributes.position.array)
  assert.deepEqual(a.layers.map(l => l.geometry.index.count),b.layers.map(l => l.geometry.index.count))
})

test('a lot keeps the true outline as its faces, party walls blank',() => {
  const ring = rect(0,0,20,10)
  const f = turned(ring,0)
  const r = lot({ring:f.local(ring),edges:[1,0,0,0],base:-19,top:10,ground:true,type:'home',district:'parade',
    color:[.5,.3,.2],key:7,seed:9,free:true,serial:0})
  assert.equal(r.faces.length,4)
  assert.deepEqual([r.w,r.d],[20,10])
  const party = r.faces.filter(f => f.blank)
  assert.equal(party.length,1)
  assert.equal(party[0].street,false)
  for (const face of r.faces) assert.ok(Math.hypot(face.nx,face.nz) > .99)
})

test('districts follow the part of the island and the building',() => {
  assert.equal(district('glass',MODERN,4,1),'exchange')
  assert.equal(district('mill',LOFT,1,1),'docks')
  assert.ok(['park','parade'].includes(district('home',WALKUP,5,7)))
})

test('the shopfront atlas lays out the same with a blank canvas',() => {
  const a = blankly(() => atlas(false))
  assert.ok(a.glass.length > 20 && a.signs.length > 20)
  assert.ok(a.glass.every(q => q.every(([u,v]) => u >= 0 && u <= 1 && v >= 0 && v <= 1)))
})

test('a tall broad tower wears one of the city high roofs, on its own roof',() => {
  const t = decodeTile(buffer(encodeTile(0,0,[{id:777,bin:9,height:160,floors:40,year:1975,family:MODERN,cls:'O4',rings:[rect(60,60,40,40)]}])))
  const r = buildTile(t,bands)
  const top = -19.2+heightAt(160,60,60)
  let high = -Infinity
  for (const g of [r.solid,...r.layers.map(l => l.geometry)]) {
    const p = g.attributes.position.array
    for (let i = 1; i < p.length; i += 3) high = Math.max(high,p[i])
  }
  assert.ok(high > top+2 && high < top+80,'a crown stands on the roof, not a kilometre up: '+high)
  const s = r.shapes
  for (let k = 0; k < s.length; k += 8) assert.ok(s[k+1] < top+80,'colliders lowered with it')
})

test('prewar blocks step back and every step is a roof inside the one below',async () => {
  const {massing,frame} = await import('../src/island/facade/massing.js')
  const {style} = await import('../src/island/style.js')
  let stepped = 0
  for (let id = 1; id < 400; id++) {
    const b = {id,height:70,family:PREWAR,rings:[rect(0,0,40,30)],edges:[new Uint8Array(4)],floors:20,year:1925,area:1200}
    const t = massing(b,style(b,4))
    if (t.length > 1) stepped++
    for (let k = 1; k < t.length; k++) {
      assert.ok(t[k].height > t[k-1].height)
      const f = frame(t[k].rings[0]), g = frame(t[k-1].rings[0])
      assert.ok(f.u1-f.u0 < g.u1-g.u0+1e-6 && f.v1-f.v0 < g.v1-g.v0+1e-6)
    }
    assert.equal(t.at(-1).height,70)
  }
  assert.ok(stepped > 150 && stepped < 300,'about three in five step back: '+stepped)
})

test('a tile builds in three parts: base, then the mid and the fine layers alone',() => {
  const all = buildTile(tile(),bands)
  const base = buildTile(tile(),bands,{detail:'base'})
  const mid = buildTile(tile(),bands,{detail:'mid'})
  const fine = buildTile(tile(),bands,{detail:'fine'})
  const tris = ls => ls.reduce((n,l) => n+l.geometry.index.count/3,0)
  assert.equal(base.walls.index.count,all.walls.index.count)
  assert.equal(base.solid.index.count,all.solid.index.count)
  for (const part of [mid,fine]) assert.ok(part.layers.length && !part.walls && !part.shapes && !part.shade)
  assert.equal(tris(base.layers)+tris(mid.layers)+tris(fine.layers),tris(all.layers))
  // Of the facades' own tiers the base brings only what is seen from afar.
  assert.ok(base.layers.every(l => l.name !== 'fine' || l.reach >= 480))
  assert.ok(base.shade.index.count > 0)
  assert.ok(buildTile(tile(),bands,{low:true}).layers.every(l => l.reach <= 480))
})

test('the split into base, mid and fine layers is exact for any heights',() => {
  const tris = ls => ls.reduce((n,l) => n+l.geometry.index.count/3,0)
  for (let h = 40; h <= 130; h += 9) {
    const make = () => decodeTile(buffer(encodeTile(0,0,[
      {id:101+h,bin:1,height:h,floors:Math.round(h/3.6),year:1928,family:PREWAR,cls:'D4',rings:[rect(10,10,40,30)]},
      {id:303+h,bin:3,height:h*1.6,floors:Math.round(h/2.4),year:1931,family:PREWAR,cls:'O4',rings:[rect(120,20,60,50)]}])))
    const all = tris(buildTile(make(),bands).layers)
    const parts = ['base','mid','fine'].map(detail => tris(buildTile(make(),bands,{detail}).layers))
    assert.equal(parts[0]+parts[1]+parts[2],all,'height '+h)
  }
})

test('terraces get their furniture on the open roof, inside the lot below',() => {
  // A prewar block that steps back: its lower roof is a terrace.
  let found = 0
  for (let id = 1; id < 60 && !found; id++) {
    const t = decodeTile(buffer(encodeTile(0,0,[{id,bin:9,height:70,floors:20,year:1925,family:PREWAR,cls:'D4',rings:[rect(60,60,40,30)]}])))
    const r = buildTile(t,bands)
    const shapes = r.shapes, roofs = []
    for (let k = 0; k < shapes.length; k += 8) roofs.push(shapes[k+1]+shapes[k+4]/2)
    const tops = new Set(roofs.map(y => Math.round(y)))
    if (tops.size < 3) continue
    found++
    for (let k = 0; k < shapes.length; k += 8) {
      // (The front door's canopy reaches over the pavement.)
      if (shapes[k+1] < -19.2+8) continue
      assert.ok(shapes[k] > 59 && shapes[k] < 101 && shapes[k+2] > 59 && shapes[k+2] < 91,'within the footprint')
    }
  }
  assert.ok(found)
})

test('crownSite tells other roof dressers exactly which towers wear a crown',async () => {
  const {crownSite,drawn} = await import('../src/island/facade/crowns.js')
  const {style} = await import('../src/island/style.js')
  const {heightAt} = await import('../src/island/scale.js')
  let crowned = 0
  for (let id = 1; id < 400; id += 13) {
    const b = {id,bin:9,height:[50,70,110][id%3],floors:20,year:1928,family:[PREWAR,MODERN,PREWAR][id%3],cls:['H1','O4','D4'][id%3],rings:[rect(60,60,26+id%14,24+id%9)]}
    const t = decodeTile(buffer(encodeTile(0,0,[b])))
    const before = drawn.count
    buildTile(t,bands)
    const real = t.height[0]/10, h = heightAt(real)
    const site = crownSite({id,height:h,real,family:b.family,rings:t.rings[0],edges:t.edges[0],area:Math.abs((26+id%14)*(24+id%9)),
      floors:b.floors,year:b.year,cls:b.cls},style({id,height:h,real,floors:b.floors,year:b.year,family:b.family,cls:b.cls,area:1},4))
    if (site) crowned++
    assert.equal(site,drawn.count > before,'building '+id)
  }
  assert.ok(crowned > 3)
})

test('glass towers wear a dozen curtain wall skins, the same near and far',async () => {
  const {style} = await import('../src/island/style.js')
  const seen = new Set(), spandrel = new Set()
  for (let id = 1; id < 4000; id += 7) {
    const st = style({id,height:120,floors:30,year:1990,family:MODERN,cls:'O4',area:900},4)
    if (!st.skin) continue
    seen.add(st.pitch)
    if (st.skin.spandrel != null) spandrel.add(st.skin.spandrel)
    // The far tier draws the same windows as the facades.
    assert.equal(st.xFill,st.skin.xFill)
  }
  assert.ok(seen.size >= 10,'bay widths '+seen.size)
  assert.ok(spandrel.size >= 4)
  // A finned skin draws fins; a plain one draws none.
  const {curtain} = await import('../src/island/facade/curtain.js')
  const {paints} = await import('../src/world/uptown/shells.js')
  const fins = (skin,key = 17) => {
    const r = lot({ring:rect(-20,-20,40,40),base:-19.2,top:80.8,ground:true,type:'glass',district:'exchange',
      color:[.3,.4,.5],key,seed:5,free:true,serial:0})
    r.palette = paints(r)
    r.skin = skin
    for (const f of r.faces) f.grid = {cols:20,rows:25,xFill:.9,yFill:.8,base:-14.25,pitch:2,rise:3.8}
    const ranges = []
    curtain({lots:[r],face:(f,range) => ranges.push(range)},-19.2)
    return ranges.filter(x => x === 218).length
  }
  assert.ok(fins({pitch:1.55,xFill:.86,yFill:.9,fin:[1,.62],metal:{kind:'zinc',color:0xaaa5aa}}) > 0)
  assert.equal(fins({pitch:2.69,xFill:.89,yFill:.74}),0)
  // Two in five plain walls set heavier mullions every few bays.
  assert.ok(fins({pitch:2.69,xFill:.89,yFill:.74},15) > 0)
})

test('front doors stand out by the kind of building, on a face to the street',async () => {
  const {front} = await import('../src/island/facade/entrances.js')
  const kinds = new Set()
  // A street along the building's south side only.
  const streets = [{kind:1,width:14,points:[0,50,256,50]}]
  for (const [family,year,cls,height] of [[PREWAR,1925,'D4',50],[MODERN,1990,'O4',120],[PREWAR,1928,'H2',80]]) {
    for (let id = 1; id < 80; id++) {
      const t = decodeTile(buffer(encodeTile(0,0,[{id,bin:9,height,floors:15,year,family,cls,rings:[rect(60,60,40,30)]}],streets)))
      const r = buildTile(t,bands)
      for (let k = 0; k < r.shapes.length; k += 8) {
        const [x,y,z,w,h,d] = r.shapes.subarray(k,k+6)
        const door = Math.abs(d-3.6) < .01 && Math.abs(w-2.7) < .01 ? 'canopy' : Math.abs(d-2.6) < .01 ? 'slab' : Math.abs(d-3) < .01 && Math.abs(h-.9) < .01 ? 'marquee' : null
        if (!door) continue
        kinds.add(door)
        assert.ok(z < 60 && x > 60 && x < 100,'on the street side')
      }
    }
  }
  assert.ok(kinds.size >= 2,[...kinds].join(' '))
  assert.equal(front({ground:false,faces:[]}),null)
})

test('brick apartment houses stand on a stone base with the same windows',async () => {
  const {base} = await import('../src/island/facade/base.js')
  const r = lot({ring:rect(-15,-10,30,20),base:-19.2,top:20.8,ground:true,type:'suite',district:'park',
    color:[.5,.3,.25],key:16,seed:5,free:true,serial:0,kind:'brick'})
  r.palette = {}
  for (const f of r.faces) f.grid = {cols:8,rows:10,xFill:.6,yFill:.6,base:-14.25,pitch:f.width/8,rise:3.5}
  const walls = []
  base({lots:[r],wall:w => walls.push(w),face() {}},-19.2)
  assert.ok(walls.length)
  for (const w of walls) {
    const f = r.faces.find(f => Math.abs(f.yaw-w.yaw) < 1e-9)
    assert.equal(w.cols,f.grid.cols)
    assert.equal(w.top-w.base,f.grid.rise*w.rows)
    assert.equal(w.kind,'stone')
  }
})

test('apartment houses carry bay windows whose windows line up with the wall',async () => {
  const {oriels} = await import('../src/island/facade/oriels.js')
  const {paints} = await import('../src/world/uptown/shells.js')
  const r = lot({ring:rect(-15,-10,30,20),base:-19.2,top:20.8,ground:true,type:'suite',district:'park',
    color:[.5,.3,.25],key:13,seed:5,free:true,serial:0,kind:'brick'})
  r.palette = paints(r)
  for (const f of r.faces) f.grid = {cols:Math.round(f.width/3),rows:10,xFill:.6,yFill:.6,base:-14.25,pitch:f.width/Math.round(f.width/3),rise:3.5}
  const walls = [], solids = []
  oriels({lots:[r],wall:w => walls.push(w),face() {},ctx:{solid:(...a) => solids.push(a)}},-19.2)
  const fronts = walls.filter(w => !w.blank)
  assert.ok(fronts.length >= 2 && solids.length === fronts.length)
  for (const w of fronts) {
    const f = r.faces.find(f => f.yaw === w.yaw)
    assert.ok(Math.abs(w.width-2*f.grid.pitch) < 1e-9)
    assert.ok(Math.abs((w.base-f.grid.base)/f.grid.rise%1) < 1e-9,'on a storey line')
  }
})

test('quoins only on the corners of brick-fronted masonry',async () => {
  const {quoins} = await import('../src/island/facade/quoins.js')
  const {paints} = await import('../src/world/uptown/shells.js')
  const make = (type,kind) => {
    const r = lot({ring:rect(-15,-10,30,20),base:-19.2,top:20.8,ground:true,type,district:'park',
      color:[.5,.3,.25],key:13,seed:5,free:true,serial:0,kind})
    r.palette = paints(r)
    for (const f of r.faces) f.grid = {cols:8,rows:10,xFill:.6,yFill:.6,base:-14.25,pitch:f.width/8,rise:3.5}
    const drawn = []
    quoins({lots:[r],face:(f,range) => drawn.push(range)},-19.2)
    return drawn.length
  }
  assert.ok(make('suite','brick') > 0)
  assert.equal(make('suite','stone'),0)
  assert.equal(make('glass','brick'),0)
})

test('each lit shopfront bay is marked at the foot of its wall, facing the street',async () => {
  const {bays} = await import('../src/island/facade/shoplights.js')
  const merged = bays([{x0:3,x1:4,glow:.8,color:0xffffff},{x0:-2,x1:0,glow:.7,color:0xffad68},{x0:.3,x1:2,glow:1,color:0x59edfc}])
  assert.equal(merged.length,2)
  assert.deepEqual([merged[0].x0,merged[0].x1,merged[0].color],[-2,2,0x59edfc])
  // A row of walk-ups with shops on a street (the block engine's street
  // floors face the tile's streets): the marks lie on their street walls.
  const t = decodeTile(buffer(encodeTile(0,0,[
    {id:202,bin:2,height:16,floors:5,year:1905,family:WALKUP,cls:'K5',rings:[rect(100,100,30,25)]},
    {id:207,bin:7,height:18,floors:5,year:1910,family:WALKUP,cls:'K5',rings:[rect(140,100,30,25)]}],
    [{kind:1,width:12,points:[90,94,180,94]}])))
  const r = buildTile(t,bands)
  assert.ok(r.shops instanceof Float32Array && r.shops.length%8 === 0)
  const n = r.shops.length/8
  assert.ok(n >= 2,'marks: '+n)
  for (let k = 0; k < n; k++) {
    const [x,y,z,yaw,w,cr,cg,cb] = r.shops.subarray(8*k,8*k+8)
    assert.ok(Math.abs(y+19.05) < .01)
    assert.ok(w > .5 && w < 31)
    assert.ok([cr,cg,cb].every(v => v >= 0 && v <= 1))
    // On a wall of one of the two lots, facing out of it.
    const lot = x >= 99.9 && x <= 130.1 ? [115,112.5] : [155,112.5]
    const onEdge = Math.min(Math.abs(x-100),Math.abs(x-130),Math.abs(x-140),Math.abs(x-170),Math.abs(z-100),Math.abs(z-125)) < .05
    assert.ok(onEdge,'on a wall '+x+' '+z)
    assert.ok(Math.sin(yaw)*(x-lot[0])+Math.cos(yaw)*(z-lot[1]) > 0,'facing out')
  }
})

test('what a building is comes from its real height, however tall it is built',async () => {
  const {style} = await import('../src/island/style.js')
  const {crowned} = await import('../src/island/facade/crowns.js')
  for (let id = 1; id < 3000; id += 7) {
    const family = [PREWAR,MODERN,SETBACK][id%3], real = 20+id%170
    const b = {id,real,floors:0,year:1925,family,cls:['H1','O4','D4','R4'][id%4],area:900}
    const plain = style({...b,height:real}), tall = style({...b,height:real*1.9})
    for (const k of ['type','setback','spire']) assert.equal(tall[k],plain[k],`${k} of ${id}`)
    const top = {free:true,low:false,w:20,d:20,type:plain.type,key:id}
    assert.equal(crowned({...top,top:real*1.9,lift:tall.lift},0),crowned({...top,top:real,lift:plain.lift},0),'crown of '+id)
  }
})

test('downtown, a trading tower has shops along its streets and a lobby at its door',async () => {
  const {storefront} = await import('../src/island/facade/shoplights.js')
  const r = {type:'office',trade:true,downtown:true,district:'opera'}
  assert.equal(storefront({r,gap:4,seed:7,lobby:true}),'lobby')
  assert.equal(storefront({r,gap:4,seed:7}),'shop')
  // Uptown the tower keeps the market's own choice.
  for (let seed = 1; seed < 40; seed++) {
    const f = {r:{...r,downtown:false},gap:4,seed}
    assert.equal(storefront(f),(await import('../src/world/uptown/market/merchants.js')).frontageStyle(f))
  }
})

test('a raised avenue corner is an elevator house: whole walk-up walls, often a top storey set back',async () => {
  const {IDS} = await import('../src/island/corners-data.js')
  const {cornerLift} = await import('../src/island/scale.js')
  const {massing} = await import('../src/island/facade/massing.js')
  const {style} = await import('../src/island/style.js')
  let stepped = 0, n = 0
  for (const id of IDS.slice(0,200)) {
    const real = 18, height = heightAt(real,6600,-200,id)
    assert.ok(height > heightAt(real,6600,-200)+10,'raised')
    const b = {id,height,real,floors:5,year:1910,family:WALKUP,cls:'C4',area:400,rings:[rect(0,0,20,20)],edges:[null]}
    const st = style(b,6)
    assert.ok(st.floor > 2.6 && st.floor < 4.6,'a walk-up storey')
    assert.ok(cornerLift(id) > 0)
    const tiers = massing(b,st)
    n++
    if (tiers.length > 1) {
      stepped++
      assert.ok(tiers[0].height > height*.6 && tiers.at(-1).height === height)
    }
  }
  assert.ok(stepped > n*.3 && stepped < n*.9,`${stepped} of ${n} step back`)
})

test('a kiosk stays a kiosk, and one built up to the walk-ups\' height is drawn as one, never a blank block',async () => {
  const {style} = await import('../src/island/style.js')
  for (let id = 1; id < 200; id += 3) {
    // The lift grows in from 4 m real: a kiosk is drawn about its own size.
    for (const real of [4,4.3]) {
      const low = style({id,height:heightAt(real),real,floors:0,year:0,family:SMALL,cls:'',area:40})
      assert.equal(low.windows,false)
      assert.equal(low.kind,'paint')
    }
    const grown = style({id,height:heightAt(9),real:9,floors:0,year:0,family:SMALL,cls:'',area:40})
    assert.ok(grown.windows && grown.kind === 'brick' && grown.party && grown.parapet)
  }
})
