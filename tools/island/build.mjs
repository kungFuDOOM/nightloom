// Turn the downloaded city data into the island's tiles.
//
//   ISLAND_DATA=/path/to/raw node tools/island/build.mjs [--out data/island]
//
// Reads what fetch.mjs saved under $ISLAND_DATA/raw, projects it to the
// game's frame (the Empire State Building at the origin, the avenues along
// +x), cleans and simplifies the footprints, joins the tax lot data, sorts
// every building into a family, and writes gzipped binary tiles, the far
// outlines, the land and parks, and index.json. Prints a summary.
import {readFileSync,writeFileSync,mkdirSync,rmSync,existsSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {gzipSync,constants} from 'node:zlib'
import {createHash} from 'node:crypto'
import {frame,tangent,gridBearing} from './project.mjs'
import {sources,terms} from './sources.mjs'
import {area,perimeter,centroid,reverse,simplify,clean,inside} from '../../src/island/polygon.js'
import {encodeTile,encodeFar,encodeBase,TILE,PARTY,VERSION,FACES} from '../../src/island/format.js'
import {classify,families,hash,SMALL} from '../../src/island/classify.js'

const root = process.env.ISLAND_DATA
if (!root || process.argv.includes('--help')) {
  console.log('Usage: ISLAND_DATA=<folder> node tools/island/build.mjs [--out data/island]\n'+
    'Builds the island tiles from the data fetch.mjs downloaded into <folder>/raw.')
  process.exit(root ? 0 : 1)
}
const outArg = process.argv.indexOf('--out')
const out = resolve(outArg > 0 ? process.argv[outArg+1] : 'data/island')
const raw = join(root,'raw')
const read = name => JSON.parse(readFileSync(join(raw,name+'.geojson'),'utf8')).features
const FT = .3048
// The landmark at the origin, by its building identification number.
const ORIGIN_BIN = '1015862'
const stats = {dropped:{},kept:0}
const drop = reason => { stats.dropped[reason] = (stats.dropped[reason] || 0)+1 }

console.time('read')
const buildingFeatures = read('buildings'), lotFeatures = read('lots'), shore = read('shore')
const parkFeatures = read('parks'), streetFeatures = read('streets')
const log = JSON.parse(readFileSync(join(raw,'sources.json'),'utf8'))
console.timeEnd('read')

// 1. The frame. Measure the grid on the plane at the landmark, then turn.
const anchor = buildingFeatures.find(f => f.properties.bin === ORIGIN_BIN)
if (!anchor) throw new Error('The origin building is missing from the footprints')
const [lon0,lat0] = anchor.geometry.coordinates[0][0][0]
const plane = tangent(lon0,lat0)
const flat = ring => ring.flatMap(([lon,lat]) => plane(lon,lat))
let bearing = gridBearing(buildingFeatures.flatMap(f => f.geometry.coordinates.map(p => flat(p[0]))))
if (bearing > Math.PI/4) bearing -= Math.PI/2
const turned = frame(lon0,lat0,bearing)
const [cx,cz] = centroid(anchor.geometry.coordinates[0][0].flatMap(([lon,lat]) => turned(lon,lat)))
const project = frame(lon0,lat0,bearing,[cx,cz])
const ring = coords => {
  const r = coords.slice(0,coords.at(-1)[0] === coords[0][0] && coords.at(-1)[1] === coords[0][1] ? -1 : undefined)
    .flatMap(([lon,lat]) => project(lon,lat))
  return r
}
console.log('grid bearing',(bearing*180/Math.PI).toFixed(2),'degrees east of north')

// 2. The land: the largest polygon of the borough is the island itself.
const polygons = shore[0].geometry.coordinates.map(p => p.map(ring))
polygons.sort((a,b) => Math.abs(area(b[0]))-Math.abs(area(a[0])))
const island = polygons[0].map((r,k) => {
  const s = clean(simplify(r,1.2),.5,.01)
  return (area(s) > 0) === (k === 0) ? s : reverse(s)
})
const onLand = (x,z) => inside(island,x,z)
let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
for (let i = 0; i < island[0].length; i += 2) {
  x0 = Math.min(x0,island[0][i]); x1 = Math.max(x1,island[0][i])
  z0 = Math.min(z0,island[0][i+1]); z1 = Math.max(z1,island[0][i+1])
}
const middle = [Math.round((x0+x1)/2),Math.round((z0+z1)/2)]
console.log('island',(x1-x0).toFixed(0),'by',(z1-z0).toFixed(0),'m, land',(area(island[0])/1e6).toFixed(2),'km²')

// 3. Tax lots, by billing BBL.
const lots = new Map()
for (const {properties:p} of lotFeatures) {
  const bbl = String(Math.round(Number(p.bbl)))
  lots.set(bbl,{cls:p.bldgclass || '',landuse:Number(p.landuse) || 0,floors:Number(p.numfloors) || 0,
    year:Number(p.yearbuilt) || 0,lot:Number(p.lotarea)*FT*FT || 0,hist:p.histdist || ''})
}

// 4. Buildings.
// Feature codes kept: buildings, those under construction, garages, tanks,
// auxiliary structures and cantilevered parts. Skybridges, canopies,
// placeholders, parking and temporary structures are left out.
const keepCodes = new Set([2100,5100,5110,1002,1004,1006])
const buildings = []
for (const f of buildingFeatures) {
  const p = f.properties, code = Number(p.feature_code)
  if (!keepCodes.has(code)) { drop('feature code '+code); continue }
  const lot = lots.get(String(p.mappluto_bbl || p.base_bbl)) || lots.get(String(p.base_bbl)) || {}
  let height = Number(p.height_roof)*FT
  if (!(height > 0)) height = lot.floors ? lot.floors*3.6+1.5 : 0
  if (!(height >= 2.5)) { drop('no height'); continue }
  f.geometry.coordinates.forEach((polygon,part) => {
    let rings = polygon.map(ring).filter(r => r.length >= 6)
    if (!rings.length) return drop('empty')
    const outer = rings[0]
    const [mx,mz] = centroid(outer)
    if (!onLand(mx,mz)) return drop('off the island')
    const size = Math.abs(area(outer))
    // Slivers: under 12 m², or thinner than 1.6 m on average.
    if (size < 12 || 2*size/perimeter(outer) < .8) return drop('sliver')
    rings = rings.map((r,k) => {
      let s = r
      for (let tolerance = .5; ; tolerance *= 2) {
        s = clean(simplify(r,tolerance),.3,.02)
        if (s.length <= 96 || tolerance > 8) break
      }
      return (area(s) > 0) === (k === 0) ? s : reverse(s)
    })
    // Keep courtyards that matter: an opening of 80 m² or more.
    rings = [rings[0],...rings.slice(1).filter(r => Math.abs(area(r)) >= 80)]
    if (rings[0].length < 6) return drop('degenerate')
    const year = Number(p.construction_year) || lot.year || 0
    const id = hash(p.bin+':'+p.base_bbl+':'+part+':'+Math.round(mx)+':'+Math.round(mz))
    buildings.push({id,bin:Number(p.bin) || 0,height,ground:Number(p.ground_elevation)*FT || 0,floors:lot.floors || 0,
      year:year > 1600 && year < 2100 ? year : 0,cls:lot.cls || '',landuse:lot.landuse || 0,
      area:size,rings,cx:mx,cz:mz,flags:p.bin === ORIGIN_BIN ? 1 : 0,hist:lot.hist})
  })
}
console.log('buildings',buildings.length)

// 5. Party walls: an edge mostly covered by a neighbour's edge running the
// other way, within 0.7 m. They get no windows, cornices or parapets.
{
  const CELL = 16, grid = new Map()
  const key = (i,j) => i*100003+j
  buildings.forEach((b,index) => {
    b.edges = b.rings.map(r => new Uint8Array(r.length/2))
    b.rings.forEach((r,ri) => {
      for (let k = 0, n = r.length/2; k < n; k++) {
        const ax = r[2*k], az = r[2*k+1], bx = r[2*((k+1)%n)], bz = r[2*((k+1)%n)+1]
        const i0 = Math.floor(Math.min(ax,bx)/CELL), i1 = Math.floor(Math.max(ax,bx)/CELL)
        const j0 = Math.floor(Math.min(az,bz)/CELL), j1 = Math.floor(Math.max(az,bz)/CELL)
        for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
          const k2 = key(i,j)
          if (!grid.has(k2)) grid.set(k2,[])
          grid.get(k2).push([index,ri,k,ax,az,bx,bz])
        }
      }
    })
  })
  let party = 0, all = 0
  buildings.forEach((b,index) => b.rings.forEach((r,ri) => {
    for (let k = 0, n = r.length/2; k < n; k++) {
      all++
      const ax = r[2*k], az = r[2*k+1], bx = r[2*((k+1)%n)], bz = r[2*((k+1)%n)+1]
      const len = Math.hypot(bx-ax,bz-az)
      if (len < .5) continue
      const ux = (bx-ax)/len, uz = (bz-az)/len
      const seen = new Set(), spans = []
      const i0 = Math.floor(Math.min(ax,bx)/CELL), i1 = Math.floor(Math.max(ax,bx)/CELL)
      const j0 = Math.floor(Math.min(az,bz)/CELL), j1 = Math.floor(Math.max(az,bz)/CELL)
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (const e of grid.get(key(i,j)) || []) {
        if (e[0] === index) continue
        const tag = e[0]+':'+e[1]+':'+e[2]
        if (seen.has(tag)) continue
        seen.add(tag)
        const [, , ,px,pz,qx,qz] = e
        const l2 = Math.hypot(qx-px,qz-pz)
        if (l2 < .3 || ((qx-px)*ux+(qz-pz)*uz)/l2 > -.97) continue
        const dp = Math.abs((px-ax)*uz-(pz-az)*ux), dq = Math.abs((qx-ax)*uz-(qz-az)*ux)
        if (dp > .7 || dq > .7) continue
        const s = Math.max(0,Math.min((px-ax)*ux+(pz-az)*uz,(qx-ax)*ux+(qz-az)*uz))
        const t = Math.min(len,Math.max((px-ax)*ux+(pz-az)*uz,(qx-ax)*ux+(qz-az)*uz))
        if (t > s) spans.push([s,t])
      }
      spans.sort((a,b) => a[0]-b[0])
      let covered = 0, end = 0
      for (const [s,t] of spans) {
        if (t <= end) continue
        covered += t-Math.max(s,end)
        end = t
      }
      if (covered > .6*len) { b.edges[ri][k] |= PARTY; party++ }
    }
  }))
  console.log('party edges',party,'of',all)
}

// 6. Families.
for (const b of buildings) b.family = classify(b)

// 7. Bands of the island by cross street, measured from the centrelines.
const crossing = name => {
  let sum = 0, count = 0
  for (const f of streetFeatures) {
    if (!new RegExp('^(E|W)?\\s*'+name+'$').test(f.properties.full_street_name || '')) continue
    for (const line of f.geometry.coordinates) for (const [lon,lat] of line) { sum += project(lon,lat)[0]; count++ }
  }
  return count ? sum/count : NaN
}
const bands = [['Financial District',-Infinity],['Tribeca, SoHo and Chinatown',crossing('CHAMBERS ST')],
  ['Village and Lower East Side',crossing('HOUSTON ST')],['Chelsea to Gramercy',crossing('14 ST')],
  ['Midtown',crossing('34 ST')],['Upper East and West Side',crossing('59 ST')],['Harlem',crossing('110 ST')],
  ['Washington Heights and Inwood',crossing('155 ST')]].map(([name,from]) => ({name,from:Math.round(from)}))
const bandOf = x => bands.findLastIndex(b => x >= b.from)

// 8. Streets: streets, highways and alleys, simplified, by the tile of their middle.
const kinds = {1:1,2:2,10:3}
const streets = []
for (const f of streetFeatures) {
  const kind = kinds[f.properties.rw_type]
  if (!kind) continue
  for (const line of f.geometry.coordinates) {
    const points = line.flatMap(([lon,lat]) => project(lon,lat))
    if (points.length < 4) continue
    const mid = Math.floor(points.length/4)*2
    if (!onLand(points[mid],points[mid+1])) continue
    streets.push({kind,width:Number(f.properties.streetwidth)*FT || 0,points,cx:points[mid],cz:points[mid+1]})
  }
}

// 9. The base: the land, then parks of 2000 m² or more.
const base = [{kind:0,rings:island}]
let parkCount = 0
for (const f of parkFeatures) {
  const g = f.properties.typecategory
  if (!f.geometry || g === 'Buildings/Institutions' || g === 'Undeveloped') continue
  for (const polygon of f.geometry.coordinates) {
    const rings = polygon.map(ring).map((r,k) => {
      const s = clean(simplify(r,1),.5,.01)
      return (area(s) > 0) === (k === 0) ? s : reverse(s)
    }).filter(r => r.length >= 6)
    if (!rings.length || Math.abs(area(rings[0])) < 2000) continue
    const [mx,mz] = centroid(rings[0])
    if (!onLand(mx,mz)) continue
    base.push({kind:1,rings})
    parkCount++
  }
}

// 9b. How far each street's building fronts stand from its centreline, on
// each side: rays cast square to the street every 15 m, against every
// building's outline, the median of what they meet.
const EDGE_CELL = 32, edgeGrid = new Map()
for (const b of buildings) for (const r of b.rings) for (let k = 0; k < r.length; k += 2) {
  const n = (k+2)%r.length, ax = r[k], az = r[k+1], bx = r[n], bz = r[n+1]
  for (let i = Math.floor(Math.min(ax,bx)/EDGE_CELL); i <= Math.floor(Math.max(ax,bx)/EDGE_CELL); i++)
    for (let j = Math.floor(Math.min(az,bz)/EDGE_CELL); j <= Math.floor(Math.max(az,bz)/EDGE_CELL); j++) {
      const key = i+','+j
      if (!edgeGrid.has(key)) edgeGrid.set(key,[])
      edgeGrid.get(key).push(ax,az,bx,bz)
    }
}
function cast(x,z,dx,dz) {
  let best = Infinity
  const seen = new Set()
  const ex = x+dx*FACES, ez = z+dz*FACES
  for (let i = Math.floor(Math.min(x,ex)/EDGE_CELL); i <= Math.floor(Math.max(x,ex)/EDGE_CELL); i++)
    for (let j = Math.floor(Math.min(z,ez)/EDGE_CELL); j <= Math.floor(Math.max(z,ez)/EDGE_CELL); j++) {
      const list = edgeGrid.get(i+','+j)
      if (!list || seen.has(list)) continue
      seen.add(list)
      for (let k = 0; k < list.length; k += 4) {
        const ax = list[k], az = list[k+1], sx = list[k+2]-ax, sz = list[k+3]-az
        const den = dx*sz-dz*sx
        if (Math.abs(den) < 1e-9) continue
        const t = ((ax-x)*sz-(az-z)*sx)/den, u = ((ax-x)*dz-(az-z)*dx)/den
        if (t > 0 && t < best && u >= 0 && u <= 1) best = t
      }
    }
  return best <= FACES ? best : 0
}
const median = list => list.length ? list.sort((a,b) => a-b)[list.length>>1] : 0
function faces(points) {
  const sides = [[],[]]
  let samples = 0
  for (let k = 0; k+3 < points.length; k += 2) {
    const ax = points[k], az = points[k+1], bx = points[k+2], bz = points[k+3]
    const length = Math.hypot(bx-ax,bz-az)
    if (length < 1) continue
    const dx = (bx-ax)/length, dz = (bz-az)/length
    for (let d = Math.min(8,length/2); d < length-4 || d === length/2; d += 15) {
      const x = ax+dx*d, z = az+dz*d
      samples++
      const left = cast(x,z,dz,-dx), right = cast(x,z,-dz,dx)
      if (left) sides[0].push(left)
      if (right) sides[1].push(right)
      if (d === length/2) break
    }
  }
  return sides.map(list => list.length*3 >= samples ? median(list) : 0)
}
for (const s of streets) s.faces = faces(s.points)

// 9c. Tiles. A street also goes to every tile it passes within 30 m of
// (not its own there), and every tile a park covers has a tile, empty or not.
const tileOf = (x,z) => [Math.floor(x/TILE),Math.floor(z/TILE)]
const i0 = Math.floor(x0/TILE), j0 = Math.floor(z0/TILE)
const cols = Math.floor(x1/TILE)-i0+1, rows = Math.floor(z1/TILE)-j0+1
const tiles = new Map(), spill = []
const tileFor = (x,z) => {
  const [i,j] = tileOf(x,z), k = i+','+j
  if (!tiles.has(k)) tiles.set(k,{i,j,buildings:[],streets:[]})
  return tiles.get(k)
}
for (const b of buildings) tileFor(b.cx,b.cz).buildings.push(b)
for (const s of streets) {
  const own = tileFor(s.cx,s.cz)
  own.streets.push(s)
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
  for (let k = 0; k < s.points.length; k += 2) {
    x0 = Math.min(x0,s.points[k]); x1 = Math.max(x1,s.points[k]); z0 = Math.min(z0,s.points[k+1]); z1 = Math.max(z1,s.points[k+1])
  }
  for (let i = Math.floor((x0-30)/TILE); i <= Math.floor((x1+30)/TILE); i++)
    for (let j = Math.floor((z0-30)/TILE); j <= Math.floor((z1+30)/TILE); j++) {
      if (i === own.i && j === own.j || !near(s.points,i,j,30)) continue
      const t = tiles.get(i+','+j)
      if (t) t.streets.push({...s,own:false})
      else spill.push([i,j,s])
    }
}
// Within reach metres of tile (i,j)?
function near(points,i,j,reach) {
  const X0 = i*TILE-reach, X1 = i*TILE+TILE+reach, Z0 = j*TILE-reach, Z1 = j*TILE+TILE+reach
  for (let k = 0; k+3 < points.length; k += 2) {
    const steps = Math.max(1,Math.ceil(Math.hypot(points[k+2]-points[k],points[k+3]-points[k+1])/8))
    for (let q = 0; q <= steps; q++) {
      const x = points[k]+(points[k+2]-points[k])*q/steps, z = points[k+1]+(points[k+3]-points[k+1])*q/steps
      if (x >= X0 && x <= X1 && z >= Z0 && z <= Z1) return true
    }
  }
  return false
}
for (const shape of base) if (shape.kind === 1) {
  const r = shape.rings[0]
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
  for (let k = 0; k < r.length; k += 2) { x0 = Math.min(x0,r[k]); x1 = Math.max(x1,r[k]); z0 = Math.min(z0,r[k+1]); z1 = Math.max(z1,r[k+1]) }
  for (let i = Math.floor(x0/TILE); i <= Math.floor(x1/TILE); i++) for (let j = Math.floor(z0/TILE); j <= Math.floor(z1/TILE); j++) {
    if (tiles.has(i+','+j)) continue
    let covered = false
    for (let a = 0; a <= 8 && !covered; a++) for (let b = 0; b <= 8 && !covered; b++)
      covered = inside(shape.rings,i*TILE+a*TILE/8,j*TILE+b*TILE/8)
    for (let k = 0; k < r.length && !covered; k += 2) covered = Math.floor(r[k]/TILE) === i && Math.floor(r[k+1]/TILE) === j
    if (covered) tileFor(i*TILE+TILE/2,j*TILE+TILE/2)
  }
}
// The runs of a street that come within reach metres of tile (i,j), cut
// where they leave (to within 8 m), so a long highway is kept only where
// it is near. Straight stretches keep their two ends only.
function pieces(points,i,j,reach) {
  const X0 = i*TILE-reach, X1 = i*TILE+TILE+reach, Z0 = j*TILE-reach, Z1 = j*TILE+TILE+reach
  const dense = [], corner = []
  for (let k = 0; k+3 < points.length; k += 2) {
    const steps = Math.max(1,Math.ceil(Math.hypot(points[k+2]-points[k],points[k+3]-points[k+1])/8))
    for (let q = k ? 1 : 0; q <= steps; q++) {
      dense.push([points[k]+(points[k+2]-points[k])*q/steps,points[k+1]+(points[k+3]-points[k+1])*q/steps])
      corner.push(q === 0 || q === steps)
    }
  }
  const inBox = dense.map(([x,z]) => x >= X0 && x <= X1 && z >= Z0 && z <= Z1)
  const out = []
  let run = null
  dense.forEach((p,k) => {
    const keep = inBox[k] || inBox[k-1] || inBox[k+1]
    if (!keep) { run = null; return }
    if (!run) out.push(run = [])
    const ends = !inBox[k-1] || !inBox[k+1] || !inBox[k]
    if (corner[k] || ends) run.push(p[0],p[1])
  })
  return out.filter(r => r.length >= 4)
}
// Streets near a tile that only now exists.
for (const [i,j,s] of spill) tiles.get(i+','+j)?.streets.push({...s,own:false})
if (existsSync(out)) rmSync(out,{recursive:true})
mkdirSync(out,{recursive:true})
const name = (prefix,bytes) => prefix+'-'+createHash('sha256').update(bytes).digest('hex').slice(0,10)+'.bin'
const zip = bytes => gzipSync(bytes,{level:constants.Z_BEST_COMPRESSION})
const entries = []
let tileBytes = 0, tileRaw = 0, largest = 0
for (const t of [...tiles.values()].sort((a,b) => a.i-b.i || a.j-b.j)) {
  // Tall buildings first, so a partly built tile shows its skyline.
  t.buildings.sort((a,b) => b.height-a.height)
  const bytes = encodeTile(t.i,t.j,t.buildings,t.streets.flatMap(s => pieces(s.points,t.i,t.j,60)
    .map(points => ({...s,points:clean(simplify(points,1),.5,0)}))))
  const packed = zip(bytes), file = name('t'+t.i+'_'+t.j,packed)
  writeFileSync(join(out,file),packed)
  tileBytes += packed.length
  tileRaw += bytes.length
  largest = Math.max(largest,packed.length)
  entries.push([t.i,t.j,file,packed.length,t.buildings.length,Math.round(Math.max(0,...t.buildings.map(b => b.height)))])
}

// 10. Far outlines: each building of 6 m or more, at most 12 points, no holes.
const far = []
for (const b of buildings) {
  if (b.height < 6 || b.family === SMALL) continue
  let r = b.rings[0]
  for (let tolerance = 1.5; r.length > 24; tolerance *= 1.6) r = clean(simplify(b.rings[0],tolerance),1,.05)
  if (r.length < 6) continue
  if (area(r) < 0) r = reverse(r)
  const [i,j] = tileOf(b.cx,b.cz)
  far.push({id:b.id,bin:b.bin,height:b.height,family:b.family,floors:b.floors,ring:r,tile:(i-i0)+(j-j0)*cols})
}
far.sort((a,b) => b.height-a.height)
const farBytes = zip(encodeFar(middle,far)), farFile = name('far',farBytes)
writeFileSync(join(out,farFile),farBytes)

// 11. The base, gathered before the tiles.
const baseBytes = zip(encodeBase(middle,base)), baseFile = name('base',baseBytes)
writeFileSync(join(out,baseFile),baseBytes)

// 12. Index and summary.
const heights = [0,10,20,30,50,80,120,200,300,500]
const histogram = heights.map((h,k) => [h+(k+1 < heights.length ? '-'+heights[k+1] : '+')+' m',
  buildings.filter(b => b.height >= h && (k+1 >= heights.length || b.height < heights[k+1])).length])
const byBand = bands.map(b => ({band:b.name,count:0,families:Object.fromEntries(families.map(f => [f,0])),
  heights:[]}))
for (const b of buildings) {
  const k = bandOf(b.cx)
  byBand[k].count++
  byBand[k].families[families[b.family]]++
  byBand[k].heights.push(b.height)
}
for (const b of byBand) {
  b.heights.sort((a,c) => a-c)
  b.median = Math.round(b.heights[b.heights.length>>1] || 0)
  b.p90 = Math.round(b.heights[Math.floor(b.heights.length*.9)] || 0)
  delete b.heights
}
const origin = buildings.find(b => b.flags & 1)
const index = {
  format:VERSION,tile:TILE,
  frame:{origin:[lon0,lat0],bearing:+(bearing*180/Math.PI).toFixed(3),shift:[+cx.toFixed(3),+cz.toFixed(3)],
    note:'x up the avenues, z toward the East River, metres; the origin is the centre of the Empire State Building'},
  grid:{i0,j0,cols,rows},
  bounds:[x0,z0,x1,z1].map(Math.round),
  origin:{height:+origin.height.toFixed(1),id:origin.id},
  bands,families,
  files:{far:farFile,base:baseFile},
  tiles:entries,
  sources:sources.map(s => ({dataset:s.title,agency:s.agency,page:log[s.name]?.page,fetched:log[s.name]?.fetched,
    rows:log[s.name]?.rows})),
  terms,
  counts:{buildings:buildings.length,far:far.length,streets:streets.length,parks:parkCount}
}
writeFileSync(join(out,'index.json'),JSON.stringify(index))
const total = tileBytes+farBytes.length+baseBytes.length+Buffer.byteLength(JSON.stringify(index))
const kb = n => (n/1024).toFixed(0)+' KB'
console.log(JSON.stringify({kept:buildings.length,dropped:stats.dropped,tiles:entries.length,
  tileBytes:kb(tileBytes),tileRaw:kb(tileRaw),largestTile:kb(largest),meanTile:kb(tileBytes/entries.length),
  far:kb(farBytes.length)+' ('+far.length+')',base:kb(baseBytes.length),total:kb(total),
  heights:histogram,bands:byBand,grid:index.grid,origin:index.origin},null,1))
