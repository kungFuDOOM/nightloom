// Turn the downloaded park, path and water data into the island's parks:
// every park the island draws, the lakes and ponds inside them, and their
// paths and drives, the buildings that stand in them and where the arch
// at the foot of Fifth Avenue stands, in the island's frame.
//
//   ISLAND_DATA=/path/to/raw-parent node tools/island/parks.mjs [--out src/island/park/data.js]
//
// Reads $ISLAND_DATA/raw/parks.geojson, streets.geojson, shore.geojson and
// buildings.geojson (fetch.mjs) and hydrography.geojson, which it downloads first if it is missing
// (NYC Planimetric Database: Hydrography, the island's box only). The
// frame is the one data/island/index.json records. Writes a small module
// of quantised, delta-coded outlines and prints a summary.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {frame} from './project.mjs'
import {area,centroid,reverse,simplify,clean,inside} from '../../src/island/polygon.js'

const root = process.env.ISLAND_DATA
if (!root || process.argv.includes('--help')) {
  console.log('Usage: ISLAND_DATA=<folder> node tools/island/parks.mjs [--out src/island/park/data.js]\n'+
    'Builds the parks module from the parks, centreline and hydrography data under <folder>/raw.')
  process.exit(root ? 0 : 1)
}
const outArg = process.argv.indexOf('--out')
const out = resolve(outArg > 0 ? process.argv[outArg+1] : 'src/island/park/data.js')
const raw = join(root,'raw')
const HYDRO = {id:'pjs3-c3z5',title:'NYC Planimetric Database: Hydrography',agency:'Office of Technology and Innovation'}

const hydroFile = join(raw,'hydrography.geojson')
if (!existsSync(hydroFile)) {
  // Lakes and ponds of the island's box, small enough to leave the rivers out.
  const query = new URLSearchParams({$where:'within_box(the_geom,40.880,-74.030,40.680,-73.905) AND shape_area < 5000000',$limit:5000})
  const response = await fetch(`https://data.cityofnewyork.us/resource/${HYDRO.id}.geojson?`+query,
    {headers:{'User-Agent':'data-client/1.0',Accept:'application/json'}})
  if (!response.ok) throw new Error(response.status+' hydrography')
  writeFileSync(hydroFile,await response.text())
}
const read = name => JSON.parse(readFileSync(join(raw,name+'.geojson'),'utf8')).features
const index = JSON.parse(readFileSync('data/island/index.json','utf8'))
const f = index.frame
const project = frame(f.origin[0],f.origin[1],f.bearing*Math.PI/180,f.shift)
const ring = coords => coords.slice(0,coords.at(-1)[0] === coords[0][0] && coords.at(-1)[1] === coords[0][1] ? -1 : undefined)
  .flatMap(([lon,lat]) => project(lon,lat))
const tidy = (rings,tolerance) => rings.map((r,k) => {
  const s = clean(simplify(r,tolerance),.5,.01)
  return (area(s) > 0) === (k === 0) ? s : reverse(s)
}).filter(r => r.length >= 6)

// 1. The parks the island draws: as its base does (2000 m² and up).
const parks = []
for (const feature of read('parks')) {
  const p = feature.properties, g = p.typecategory
  if (!feature.geometry || g === 'Buildings/Institutions' || g === 'Undeveloped') continue
  for (const polygon of feature.geometry.coordinates) {
    const rings = tidy(polygon.map(ring),1)
    if (!rings.length || Math.abs(area(rings[0])) < 2000) continue
    parks.push({name:p.signname || p.name311 || '',acres:Number(p.acres) || 0,rings})
  }
}
// The land, to leave out parks off the island (as the base does).
const shore = read('shore')
const polygons = shore[0].geometry.coordinates.map(p => p.map(ring))
polygons.sort((a,b) => Math.abs(area(b[0]))-Math.abs(area(a[0])))
const land = polygons[0]
for (let k = parks.length-1; k >= 0; k--) {
  const [x,z] = centroid(parks[k].rings[0])
  if (!inside(land,x,z)) parks.splice(k,1)
}

const inPark = (x,z) => parks.findIndex(p => inside(p.rings,x,z))

// 2. Lakes, ponds and pools whose middle is in a park.
const water = []
for (const feature of read('hydrography')) {
  const code = Number(feature.properties.feat_code)
  if (code !== 2600 && code !== 2610) continue
  for (const polygon of feature.geometry.coordinates) {
    const rings = tidy(polygon.map(ring),.6)
    if (!rings.length || Math.abs(area(rings[0])) < 60) continue
    const [x,z] = centroid(rings[0])
    const park = inPark(x,z)
    if (park < 0) continue
    water.push({park,name:feature.properties.name && feature.properties.name !== 'unset' ? feature.properties.name : '',rings})
  }
}

// Buildings standing in the parks (museums, boathouses, rinks): no tree
// grows through them.
const built = []
for (const feature of read('buildings')) {
  const g = feature.geometry
  if (!g) continue
  for (const polygon of g.coordinates) {
    const r = tidy([ring(polygon[0])],1)[0]
    if (!r || Math.abs(area(r)) < 30) continue
    const [x,z] = centroid(r)
    const park = inPark(x,z)
    if (park >= 0) built.push({park,ring:r})
  }
}

// 3. Paths and drives inside the parks.
const FT = .3048
const drive = /( DR| DRIVE|TRANSVERSE|LOOP DR)$/
const paths = []
for (const feature of read('streets')) {
  const p = feature.properties, type = Number(p.rw_type), name = p.full_street_name || ''
  const isPath = type === 6 || type === 7, isDrive = (type === 1 || type === 3) && drive.test(name)
  if (!isPath && !isDrive) continue
  for (const line of feature.geometry.coordinates) {
    const points = line.flatMap(([lon,lat]) => project(lon,lat))
    if (points.length < 4) continue
    const mid = Math.floor(points.length/4)*2
    const park = inPark(points[mid],points[mid+1])
    if (park < 0) continue
    const width = isDrive ? Math.max(8,Number(p.streetwidth)*FT || 10) : Math.min(8,Math.max(3,Number(p.streetwidth)*FT || 3.5))
    let simple = []
    // Douglas-Peucker on an open line, half a metre.
    const keep = new Uint8Array(points.length/2); keep[0] = keep[keep.length-1] = 1
    const stack = [[0,keep.length-1]]
    while (stack.length) {
      const [a,b] = stack.pop()
      let worst = .5, at = -1
      for (let i = a+1; i < b; i++) {
        const ax = points[2*a], az = points[2*a+1], dx = points[2*b]-ax, dz = points[2*b+1]-az, len = dx*dx+dz*dz
        const t = len ? Math.max(0,Math.min(1,((points[2*i]-ax)*dx+(points[2*i+1]-az)*dz)/len)) : 0
        const d = Math.hypot(points[2*i]-ax-t*dx,points[2*i+1]-az-t*dz)
        if (d > worst) { worst = d; at = i }
      }
      if (at >= 0) { keep[at] = 1; stack.push([a,at],[at,b]) }
    }
    for (let i = 0; i < keep.length; i++) if (keep[i]) simple.push(points[2*i],points[2*i+1])
    paths.push({park,kind:isDrive ? 1 : 0,width:Math.round(width*2)/2,points:simple})
  }
}

// The arch at the foot of Fifth Avenue: where the avenue's centreline
// ends, facing up it.
let arch = null
{
  let best = null
  for (const feature of read('streets')) {
    if (!/^5 AVE$/.test(feature.properties.full_street_name || '')) continue
    for (const line of feature.geometry.coordinates) for (const [lon,lat] of line) {
      const [x,z] = project(lon,lat)
      if (!best || x < best[0]) best = [x,z]
    }
  }
  if (best) arch = best.map(v => Math.round(v*10)/10)
}

// Quantised to a fifth of a metre, delta coded, as plain number lists.
const Q = 5
const code = r => {
  const outList = []
  let px = 0, pz = 0
  for (let i = 0; i < r.length; i += 2) {
    const x = Math.round(r[i]*Q), z = Math.round(r[i+1]*Q)
    outList.push(x-px,z-pz)
    px = x; pz = z
  }
  return outList
}
const data = {
  parks:parks.map(p => ({name:p.name,acres:Math.round(p.acres*10)/10,rings:p.rings.map(code)})),
  water:water.map(w => ({park:w.park,name:w.name,rings:w.rings.map(code)})),
  paths:paths.map(p => [p.park,p.kind,p.width,code(p.points)]),
  built:built.map(b => [b.park,code(b.ring)]),
  arch
}
const text = `// Generated by tools/island/parks.mjs from open data published by the City
// of New York (Parks Properties, Centerline, and the Planimetric Database's
// Hydrography, Building Footprints), in the island's frame: outlines in fifths of a metre,
// delta coded. Do not edit by hand.
export const Q = ${Q}
export const data = ${JSON.stringify(data)}
`
writeFileSync(out,text)
const named = water.filter(w => w.name).map(w => w.name)
console.log(JSON.stringify({built:built.length,arch,parks:parks.length,water:water.length,named,paths:paths.length,
  drives:paths.filter(p => p.kind === 1).length,bytes:text.length}))
