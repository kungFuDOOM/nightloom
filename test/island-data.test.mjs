import test from 'node:test'
import assert from 'node:assert/strict'
import {encodeTile,decodeTile,encodeFar,decodeFar,encodeBase,decodeBase,TILE,STEP,PARTY} from '../src/island/format.js'
import {classify,families,hash,WALKUP,PREWAR,SETBACK,MODERN,SUPERTALL,LOFT,CIVIC,HOUSING,SMALL} from '../src/island/classify.js'
import {area,centroid,simplify,clean,offset,rectangles,inside,grain} from '../src/island/polygon.js'
import {frame,tangent,gridBearing} from '../tools/island/project.mjs'

const buffer = bytes => bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
const near = (a,b,e,message) => assert.ok(Math.abs(a-b) <= e,`${message}: ${a} vs ${b}`)
test('a tile keeps its buildings, rings, edge flags and streets to the quantisation step',() => {
  const square = [10,10,30,10,30,40,10,40]
  const court = [15,15,15,20,20,20,20,15]
  const buildings = [
    {id:0xdeadbeef,bin:1015862,height:123.45,ground:12.3,floors:30,year:1931,family:SETBACK,landuse:5,cls:'O4',flags:1,
      rings:[square,court],edges:[[PARTY,0,0,PARTY],[0,0,0,0]]},
    {id:7,height:9,ground:-1.5,floors:0,year:0,family:WALKUP,cls:'',rings:[[300.03,-20.01,310,-20,305,-11]]}
  ]
  const streets = [{kind:1,width:18.3,points:[0,128,256,128]}]
  const t = decodeTile(buffer(encodeTile(2,-3,buildings.map(b => ({...b,rings:b.rings.map(r => r.map((v,k) => v+(k%2 ? -3*TILE : 2*TILE)))})),
    streets.map(s => ({...s,points:s.points.map((v,k) => v+(k%2 ? -3*TILE : 2*TILE))})))))
  assert.equal(t.i,2)
  assert.equal(t.j,-3)
  assert.equal(t.count,2)
  assert.equal(t.id[0],0xdeadbeef)
  assert.equal(t.bin[0],1015862)
  assert.equal(t.bin[1],0)
  near(t.height[0]/10,123.45,.05,'height')
  near(t.ground[1]/10,-1.5,.05,'ground')
  assert.deepEqual([t.floors[0],t.year[0],t.family[0],t.landuse[0],t.cls[0],t.flags[0]],[30,1931,SETBACK,5,'O4',1])
  assert.equal(t.cls[1],'')
  assert.equal(t.rings[0].length,2)
  assert.deepEqual([...t.edges[0][0]],[PARTY,0,0,PARTY])
  for (const [b,k] of [[0,0],[0,1],[1,0]]) {
    const want = buildings[b].rings[k]
    want.forEach((v,n) => near(t.rings[b][k][n]-(n%2 ? -3*TILE : 2*TILE),v,STEP/2+1e-6,'point'))
  }
  assert.equal(t.streets[0].kind,1)
  assert.equal(t.streets[0].width,18)
})

test('far outlines and the base come back as written',() => {
  const ring = [-5000.2,100.4,-4990,100,-4990,120.7]
  const far = decodeFar(buffer(encodeFar([4000,0],[{id:99,bin:1001234,height:301.2,family:SUPERTALL,floors:80,ring,tile:1234}])))
  assert.equal(far.count,1)
  assert.equal(far.tile[0],1234)
  assert.equal(far.bin[0],1001234)
  near(far.height[0]/10,301.2,.05,'height')
  ring.forEach((v,k) => near(far.rings[0][k],v,.25+1e-6,'far point'))
  const base = decodeBase(buffer(encodeBase([4000,0],[{kind:0,rings:[ring,ring]},{kind:1,rings:[ring]}])))
  assert.deepEqual(base.map(s => [s.kind,s.rings.length]),[[0,2],[1,1]])
})

test('the projection keeps distances and turns the grid onto the axes',() => {
  // A kilometre east and north of a point in the city, on the tangent plane.
  const plane = tangent(-73.9857,40.7484)
  const [e,n] = plane(-73.9857+1000/(111320*Math.cos(40.7484*Math.PI/180)),40.7484)
  near(e,1000,3,'east')
  near(n,0,1,'north')
  // Turned by 29 degrees, a point up that bearing lies on +x.
  const b = 29*Math.PI/180, f = frame(-73.9857,40.7484,b)
  const step = 2000, dlat = step*Math.cos(b)/111000, dlon = step*Math.sin(b)/(111320*Math.cos(40.7484*Math.PI/180))
  const [x,z] = f(-73.9857+dlon,40.7484+dlat)
  near(z,0,15,'across the grid')
  near(x,step,15,'along the grid')
  // The measured bearing of a grid of edges at 29 degrees.
  const rings = []
  for (let k = 0; k < 40; k++) {
    const ox = k*50, s = Math.sin(b), c = Math.cos(b)
    const corner = (u,v) => [ox+u*c+v*s,u*-s+v*c]
    rings.push([...corner(0,0),...corner(20,0),...corner(20,60),...corner(0,60)])
  }
  near(gridBearing(rings)*180/Math.PI,29,.2,'the bearing of the long edges')
})

test('buildings fall into families by height, age and use',() => {
  assert.equal(classify({height:15,floors:4,year:1899,area:120,cls:'C4'}),WALKUP)
  assert.equal(classify({height:45,floors:12,year:1925,area:900,cls:'D6'}),PREWAR)
  assert.equal(classify({height:180,floors:50,year:1930,area:2500,cls:'O4'}),SETBACK)
  assert.equal(classify({height:150,floors:40,year:1970,area:2500,cls:'O4'}),MODERN)
  assert.equal(classify({height:400,floors:90,year:2015,area:1500,cls:'R4'}),SUPERTALL)
  assert.equal(classify({height:20,floors:5,year:1890,area:500,cls:'L1'}),LOFT)
  assert.equal(classify({height:30,floors:0,year:1880,area:800,cls:'M1'}),CIVIC)
  assert.equal(classify({height:45,floors:14,year:1958,area:1200,cls:'D3'}),HOUSING)
  assert.equal(classify({height:3,floors:1,year:1990,area:20,cls:'Z0'}),SMALL)
  assert.equal(families.length,9)
  assert.equal(hash('1015862:x'),hash('1015862:x'))
  assert.notEqual(hash('a'),hash('b'))
})

test('footprints simplify, offset and split into boxes',() => {
  const ell = [0,0,20,0,20,10,10,10,10,30,0,30]
  assert.equal(area(ell),400)
  near(centroid([0,0,2,0,2,2,0,2])[0],1,1e-9,'centroid')
  // A wobbly edge loses its points under the tolerance.
  const wobble = [0,0,5,.1,10,-.1,15,.05,20,0,20,10,0,10]
  assert.equal(clean(simplify(wobble,.5)).length,8)
  const grown = offset([0,0,10,0,10,10,0,10],1)
  near(area(grown),144,1e-6,'offset square')
  // The L is two exact boxes; together they cover its area.
  const boxes = rectangles([ell],0)
  let covered = 0
  for (let k = 0; k < boxes.length; k += 4) covered += (boxes[k+2]-boxes[k])*(boxes[k+3]-boxes[k+1])
  assert.equal(boxes.length/4,2)
  near(covered,400,1e-6,'covered')
  // Turned 30 degrees, the frame from its grain still gives two boxes.
  const t = 30*Math.PI/180, turned = []
  for (let k = 0; k < ell.length; k += 2) turned.push(ell[k]*Math.cos(t)-ell[k+1]*Math.sin(t),ell[k]*Math.sin(t)+ell[k+1]*Math.cos(t))
  assert.equal(rectangles([turned],-grain(turned)).length/4,2)
  assert.ok(inside([ell],5,25) && !inside([ell],15,25))
})
