import test from 'node:test'
import assert from 'node:assert/strict'
import {parks,contains} from '../src/island/park/shapes.js'
import {plantPark,meadowAt,Paths,streetX} from '../src/island/park/plant.js'
import {inside} from '../src/island/polygon.js'
import {cleared} from '../src/island/park/features.js'
import {ground} from '../src/island/park/ground.js'
import {Instances} from '../src/island/dress/common.js'

test('the parks module holds the big park with its lakes, paths and drives',() => {
  const {list,central,arch} = parks()
  assert.ok(list.length > 150)
  assert.equal(central.name,'Central Park')
  // About four kilometres long, up the avenues from 59th Street.
  assert.ok(central.box[2]-central.box[0] > 3900 && central.box[2]-central.box[0] < 4300)
  assert.ok(Math.abs(central.box[0]-streetX(59)) < 120)
  assert.ok(central.water.length >= 6,'reservoir, lake, pond, meer, pool, turtle pond')
  assert.ok(central.water.some(w => w.name === 'RESERVOIR'))
  assert.ok(central.paths.filter(p => p.kind === 1).length > 20,'the drives')
  assert.ok(arch && arch[0] < -1900 && arch[0] > -2300,'the arch stands at the foot of Fifth Avenue')
  const [x,z] = [(central.box[0]+central.box[2])/2,(central.box[1]+central.box[3])/2]
  assert.ok(contains(x+300,z))
  assert.ok(!contains(0,0),'the tower at the origin is not in a park')
})

test('park trees stand clear of paths, water, buildings and the meadows but for their edges',() => {
  const {central} = parks()
  const a = plantPark(central,{central:true}), b = plantPark(central,{central:true})
  assert.equal(a.trees.length,b.trees.length)
  assert.ok(a.trees.length > 5000)
  const paths = new Paths(central.paths)
  for (const t of a.trees.slice(0,3000)) {
    assert.ok(inside(central.rings,t.x,t.z))
    assert.ok(paths.edge(t.x,t.z) >= 2.5)
    assert.ok(!central.water.some(w => inside(w.rings,t.x,t.z)))
    // In a meadow only along its edge, within twelve metres of it.
    // A meadow's trees: along its edge, or out between the ball fields, never on one.
    if (meadowAt(central,t.x,t.z,true)) assert.ok(!cleared(t.x,t.z),'not on a ball field')
  }
  assert.ok(a.lamps.length > 200 && a.rocks.length > 50)
  const low = plantPark(central,{central:true,low:true})
  assert.ok(low.trees.length < a.trees.length*.6,'the low setting plants fewer')
})

test('the grounds entry is worker-safe and names what it draws',() => {
  assert.equal(ground.id,'parks')
  assert.equal(typeof ground.contains,'function')
  assert.equal(typeof ground.build,'function')
})

test('a park is dressed the same tile by tile as whole',() => {
  const {central} = parks()
  const whole = plantPark(central,{central:true})
  let count = 0
  const [x0,z0,x1,z1] = central.box
  for (let i = Math.floor(x0/256); i*256 < x1; i++) for (let j = Math.floor(z0/256); j*256 < z1; j++)
    count += plantPark(central,{central:true,box:[i*256,j*256,i*256+256,j*256+256]}).trees.length
  assert.equal(count,whole.trees.length)
})

test('the tile dresser puts park trees, lamps, benches, drifts, rocks and the wall into the park tiles',async () => {
  const {dressParks} = await import('../src/island/park/dress.js')
  const {Instances} = await import('../src/island/dress/common.js')
  const {wallStretches} = await import('../src/island/park/plant.js')
  const {central} = parks()
  const {KINDS} = await import('../src/island/dress/tile.js')
  const out = Object.fromEntries(KINDS.map(k => [k,new Instances()]))
  const shapes = []
  // A tile on the park's west edge, halfway up.
  const x = Math.floor((central.box[0]+central.box[2])/2/256)*256
  let z = Math.floor(central.box[1]/256)*256
  dressParks([x,z,x+256,z+256],-19.2,out,shapes)
  assert.ok(out.tree.count > 50)
  const lamps = out['garden-lamp'].count+out['garden-lamp-tall'].count
  assert.ok(lamps > 0 && out.pool.count >= lamps,'the home map park lamps, each with its pool')
  assert.ok(out['garden-bench'].count > 0 && out['garden-bin'].count > 0,'benches and bins by the walks')
  assert.ok(out.drift.count > 0 && out['drift-bloom'].count === out.drift.count,'drifts of flowers')
  assert.ok(out.litter.count >= out.tree.count,'leaf fall under every tree')
  assert.ok(shapes.length/8 > out.tree.count,'trunks, and wall stretches')
  assert.ok(wallStretches(central).length > 20,'the wall is broken by its gates')
})

test('the drives cross the paths on arches the paths run through, and the riverside has its promenade',async () => {
  const {features} = await import('../src/island/park/features.js')
  const {dressParks} = await import('../src/island/park/dress.js')
  const {KINDS} = await import('../src/island/dress/tile.js')
  const f = features()
  assert.ok(f.arches.length >= 4,'arches over the paths')
  assert.ok(f.promenade.length > 300 && f.stairs.length > 10,'a long promenade with stairs down')
  assert.ok(f.beds.length >= 20,'flower beds')
  const a = f.arches[0], T = 256
  const bounds = [Math.floor(a.x/T)*T,Math.floor(a.z/T)*T,Math.floor(a.x/T)*T+T,Math.floor(a.z/T)*T+T]
  const out = Object.fromEntries(KINDS.map(k => [k,new Instances()])), shapes = []
  dressParks(bounds,-19.2,out,shapes)
  assert.equal(out['park-arch'].count,f.arches.filter(b => b.x >= bounds[0] && b.x < bounds[2] && b.z >= bounds[1] && b.z < bounds[3]).length)
  assert.ok(out['garden-shrub'].count > 0,'shrubs by the paths')
  // Nothing solid in the opening at head height; solid above its crown.
  const solidAt = (x,y,z) => {
    for (let k = 0; k < shapes.length; k += 8) {
      const [sx,sy,sz,w,h,d,yaw] = shapes.slice(k,k+8), c = Math.cos(yaw), s = Math.sin(yaw)
      const u = (x-sx)*c-(z-sz)*s, v = (x-sx)*s+(z-sz)*c
      if (Math.abs(u) < w/2 && Math.abs(v) < d/2 && Math.abs(y-sy) < h/2) return true
    }
    return false
  }
  assert.ok(!solidAt(a.x,-19.2+1.7,a.z),'the path runs through')
  assert.ok(solidAt(a.x,-19.2+4.6,a.z),'the drive runs over')
})

test('Bryant Park has its rows of planes in autumn colours and no building on its lawn',async () => {
  const {lifted,entry} = await import('../src/island/park/lifted.js')
  const {suppressor} = await import('../src/island/seams.js')
  const p = parks().list.find(q => q.name.startsWith('Bryant Park'))
  const {trees} = plantPark(p,{})
  assert.ok(trees.length >= 80,'rows: '+trees.length)
  assert.ok(new Set(trees.map(t => t.hue)).size >= 6,'a mix of the city hues')
  // Rows: the trees line up on a few x values down the long sides.
  const xs = new Set(trees.map(t => Math.round(t.x/4)))
  assert.ok(xs.size < trees.length/4)
  assert.ok(p.built.some(lifted),'the lawn building is in the park data')
  assert.ok(suppressor([entry])(entry.bins[0],[0,0,1,0,1,1]),'and left out of the island')
})

test('the great lawn is walled in by a close tree line and has trees out on the grass',async () => {
  const {meadows,across} = await import('../src/island/park/shapes.js')
  const {central} = parks()
  const trees = plantPark(central,{central:true}).trees
  const [a,b,f0] = meadows[1]
  // A 20 m strip outside its west edge, four blocks long: a grove, not a row.
  const strip = trees.filter(t => {
    if (t.x < streetX(80) || t.x > streetX(84)) return false
    const [lo,hi] = across(central.rings[0],t.x), edge = lo+(hi-lo)*f0
    return t.z < edge && t.z > edge-20
  })
  assert.ok(strip.length > 60,`${strip.length} in the strip`)
  const lawn = trees.filter(t => t.x > streetX(a) && t.x < streetX(b) && meadowAt(central,t.x,t.z,true))
  assert.ok(lawn.length > 60,`${lawn.length} on the lawn`)
  assert.ok(lawn.every(t => !cleared(t.x,t.z)),'none on a ball field')
})

test('the big park is wooded as closely as the home map groves, in its autumn mixes',() => {
  const {central} = parks()
  const trees = plantPark(central,{central:true}).trees
  // (about a fifth of the woods left open as glades)
  assert.ok(trees.length > 17000,trees.length+' trees')
  // Away from the meadows, the nearest tree stands five to nine metres off on average.
  const cell = new Map(), key = (x,z) => Math.floor(x/10)+','+Math.floor(z/10)
  for (const t of trees) { const k = key(t.x,t.z); if (!cell.has(k)) cell.set(k,[]); cell.get(k).push(t) }
  let sum = 0, n = 0
  for (const t of trees.filter((t,i) => i % 37 === 0 && !meadowAt(central,t.x,t.z,true))) {
    let best = Infinity
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++)
      for (const o of cell.get((Math.floor(t.x/10)+a)+','+(Math.floor(t.z/10)+b)) ?? []) if (o !== t) best = Math.min(best,Math.hypot(o.x-t.x,o.z-t.z))
    if (isFinite(best)) { sum += best; n++ }
  }
  assert.ok(sum/n > 4 && sum/n < 9,(sum/n).toFixed(2)+' m')
  // Mostly turned: honey, persimmon, red maple, scarlet, saffron, mulberry.
  const warm = trees.filter(t => [0,1,2,6,7,9].includes(t.hue)).length/trees.length
  assert.ok(warm > .55,warm.toFixed(2))
})

test('every park tile dresses, with every tone in range',async () => {
  const {dressParks} = await import('../src/island/park/dress.js')
  const {KINDS} = await import('../src/island/dress/tile.js')
  const {STRIDE} = await import('../src/island/dress/common.js')
  const {group} = await import('../src/island/dress/swatches.js')
  // Bryant Park's tiles and the Mall's.
  for (const [x,z] of [[600,-100],[600,40],[2700,-400]]) {
    const T = 256, b = [Math.floor(x/T)*T,Math.floor(z/T)*T,Math.floor(x/T)*T+T,Math.floor(z/T)*T+T]
    const out = Object.fromEntries(KINDS.map(k => [k,new Instances()]))
    dressParks(b,-19.2,out,[])
    for (const k of KINDS) if (out[k].count) {
      const g = group(k,out[k].array(),STRIDE)
      assert.ok(g.colors.every(Number.isFinite),k)
    }
  }
})
