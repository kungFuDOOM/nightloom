// The far shores across the rivers, for the painted backdrop
// (src/island/water/shores.js): Brooklyn and Queens from the city's open
// data, New Jersey's Hudson shore from a hand-drawn waterline and a few
// tower sites (the city's data stops at the river).
//
// node tools/island/shores.mjs --brooklyn BK.geojson --queens QN.geojson --boroughs BORO.geojson
//   BK/QN: Building Footprints (data.cityofnewyork.us/d/5zhs-2jue) for the
//   waterfront boxes below, fields the_geom, height_roof; BORO: Borough
//   Boundaries (data.cityofnewyork.us/d/gthc-hcne), the shoreline-clipped set.
// Writes src/island/water/shores-data.js.
import {readFileSync,writeFileSync} from 'node:fs'
import {parseArgs} from 'node:util'
import {frame} from './project.mjs'
import {SHORE} from '../../src/island/water/shore-data.js'

const {values:arg} = parseArgs({options:{brooklyn:{type:'string'},queens:{type:'string'},boroughs:{type:'string'},
  out:{type:'string',default:new URL('../../src/island/water/shores-data.js',import.meta.url).pathname},
  max:{type:'string',default:'5200'},help:{type:'boolean'}}})
if (arg.help || !arg.brooklyn || !arg.queens || !arg.boroughs) {
  console.log('node tools/island/shores.mjs --brooklyn BK.geojson --queens QN.geojson --boroughs BORO.geojson [--out FILE] [--max N]')
  process.exit(arg.help ? 0 : 1)
}

const index = JSON.parse(readFileSync(new URL('../../data/island/index.json',import.meta.url)))
const f = index.frame
const P = frame(f.origin[0],f.origin[1],f.bearing*Math.PI/180,f.shift)
const FT = .3048

// The parts of the far shores a player on the island can see, in the
// island's frame: [x0, z0, x1, z1].
const BOXES = {
  brooklyn:[-7600,600,3600,4200],
  queens:[-200,1600,9400,5200],
  bronx:[7600,-2600,16800,5200]
}

// Douglas-Peucker on an open polyline.
function simplify(pts,eps) {
  if (pts.length < 3) return pts
  let dmax = 0, k = 0
  const [ax,az] = pts[0], [bx,bz] = pts.at(-1), L = Math.hypot(bx-ax,bz-az) || 1
  for (let i = 1; i < pts.length-1; i++) {
    const d = Math.abs((bx-ax)*(az-pts[i][1])-(ax-pts[i][0])*(bz-az))/L
    if (d > dmax) { dmax = d; k = i }
  }
  return dmax > eps ? simplify(pts.slice(0,k+1),eps).slice(0,-1).concat(simplify(pts.slice(k),eps)) : [pts[0],pts.at(-1)]
}
function simplifyRing(r,eps) {
  let far = 0, fd = 0
  for (let i = 0; i < r.length; i++) { const d = Math.hypot(r[i][0]-r[0][0],r[i][1]-r[0][1]); if (d > fd) { fd = d; far = i } }
  return simplify(r.slice(0,far+1),eps).slice(0,-1).concat(simplify(r.slice(far).concat([r[0]]),eps).slice(0,-1))
}
const area = r => { let A = 0; for (let i = 0; i < r.length; i++) { const [x,z] = r[i], [u,v] = r[(i+1)%r.length]; A += x*v-u*z } return A/2 }

// Sutherland-Hodgman against an axis box.
function clip(ring,[x0,z0,x1,z1]) {
  const edges = [[p => p[0] >= x0,(a,b) => cut(a,b,0,x0)],[p => p[0] <= x1,(a,b) => cut(a,b,0,x1)],
    [p => p[1] >= z0,(a,b) => cut(a,b,1,z0)],[p => p[1] <= z1,(a,b) => cut(a,b,1,z1)]]
  function cut(a,b,k,v) { const t = (v-a[k])/(b[k]-a[k]); return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t] }
  let out = ring
  for (const [inside,meet] of edges) {
    const src = out; out = []
    for (let i = 0; i < src.length; i++) {
      const a = src[(i+src.length-1)%src.length], b = src[i]
      if (inside(b)) { if (!inside(a)) out.push(meet(a,b)); out.push(b) }
      else if (inside(a)) out.push(meet(a,b))
    }
    if (!out.length) break
  }
  return out
}

// Land: each borough's rings, clipped to its box and simplified.
const boroughs = JSON.parse(readFileSync(arg.boroughs))
const land = []
for (const feature of boroughs.features) {
  const code = feature.properties.borocode
  const box = code === '3' ? BOXES.brooklyn : code === '4' ? BOXES.queens : code === '2' ? BOXES.bronx : null
  if (!box) continue
  const polys = feature.geometry.type === 'MultiPolygon' ? feature.geometry.coordinates : [feature.geometry.coordinates]
  for (const poly of polys) {
    let ring = poly[0].map(([lon,lat]) => P(lon,lat))
    if (ring.length > 1 && ring[0][0] === ring.at(-1)[0] && ring[0][1] === ring.at(-1)[1]) ring.pop()
    ring = clip(ring,box)
    if (ring.length < 3 || Math.abs(area(ring)) < 4000) continue
    ring = simplifyRing(ring,5)
    if (ring.length < 3) continue
    if (area(ring) < 0) ring.reverse()
    land.push(ring.flatMap(p => p.map(Math.round)))
  }
}

// Distance from Manhattan's shore, on a 50 m grid of nearest shore points.
const shore = []
for (let i = 0; i < SHORE.length; i += 2) shore.push([SHORE[i],SHORE[i+1]])
const nearest = (x,z) => { let d = Infinity; for (const [u,v] of shore) d = Math.min(d,(u-x)**2+(v-z)**2); return Math.sqrt(d) }

// Buildings: an oriented box each, [x, z, w, d, yaw (centiradians), height].
function boxOf(ring) {
  let best = 0, yaw = 0
  for (let i = 0; i < ring.length; i++) {
    const [ax,az] = ring[i], [bx,bz] = ring[(i+1)%ring.length], l = Math.hypot(bx-ax,bz-az)
    if (l > best) { best = l; yaw = Math.atan2(bx-ax,bz-az) }
  }
  const s = Math.sin(yaw), c = Math.cos(yaw)
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity
  for (const [x,z] of ring) {
    const u = x*c-z*s, v = x*s+z*c
    u0 = Math.min(u0,u); u1 = Math.max(u1,u); v0 = Math.min(v0,v); v1 = Math.max(v1,v)
  }
  const u = (u0+u1)/2, v = (v0+v1)/2
  return [u*c+v*s,-u*s+v*c,u1-u0,v1-v0,yaw]
}
const sites = []
for (const [file,box] of [[arg.brooklyn,BOXES.brooklyn],[arg.queens,BOXES.queens]]) {
  for (const feature of JSON.parse(readFileSync(file)).features) {
    const h = +feature.properties.height_roof*FT
    if (!(h > 7)) continue
    const g = feature.geometry
    const outer = (g.type === 'MultiPolygon' ? g.coordinates[0] : g.coordinates)[0]
    const ring = outer.map(([lon,lat]) => P(lon,lat))
    const [x,z,w,d,yaw] = boxOf(ring)
    if (x < box[0] || x > box[2] || z < box[1] || z > box[3] || w < 4 || d < 4) continue
    const dist = nearest(x,z)
    // Low streets near the water, the taller blocks further back.
    if (!(dist < 1700 && h > 8 || dist < 2800 && h > 20 || dist < 4500 && h > 50)) continue
    sites.push({x,z,w,d,yaw,h,score:h*Math.sqrt(w*d)/(dist+250)})
  }
}
sites.sort((a,b) => b.score-a.score)
const kept = sites.slice(0,+arg.max)
console.log(`land rings ${land.length}, sites ${sites.length} -> ${kept.length}`)

// New Jersey: the Hudson's west waterline from the harbour to the bridge
// at the island's north end, by eye from the river's charted shore.
const jersey = [
  [-74.0720,40.6650],[-74.0600,40.6800],[-74.0500,40.6930],[-74.0440,40.6990],[-74.0410,40.7060],[-74.0360,40.7120],[-74.0330,40.7160],[-74.0318,40.7230],
  [-74.0312,40.7290],[-74.0285,40.7345],[-74.0262,40.7410],[-74.0250,40.7480],[-74.0222,40.7540],[-74.0185,40.7590],
  [-74.0140,40.7660],[-74.0080,40.7740],[-74.0010,40.7840],[-73.9930,40.7940],[-73.9850,40.8060],[-73.9760,40.8200],
  [-73.9680,40.8360],[-73.9620,40.8520],[-73.9490,40.8720],[-73.9370,40.8900],[-73.9240,40.9100]
].map(([lon,lat]) => P(lon,lat).map(Math.round))
// The Palisades' rim: [lon, lat, cliff height m].
const rim = [
  [-74.0230,40.7620,30],[-74.0180,40.7700,52],[-74.0110,40.7800,62],[-74.0030,40.7900,70],[-73.9950,40.8010,80],
  [-73.9860,40.8140,92],[-73.9770,40.8280,100],[-73.9700,40.8420,106],[-73.9650,40.8540,108],[-73.9530,40.8720,110],
  [-73.9420,40.8900,112],[-73.9290,40.9100,112]
].map(([lon,lat,h]) => [...P(lon,lat).map(Math.round),h])
// Tower sites on the Jersey shore: [lon, lat, height m, plan m].
const towers = [
  [-74.0378,40.7154,261,38],[-74.0322,40.7146,238,46],[-74.0337,40.7185,180,34],[-74.0352,40.7172,155,32],
  [-74.0340,40.7208,142,30],[-74.0335,40.7265,170,34],[-74.0330,40.7300,160,30],[-74.0347,40.7243,140,36],
  [-74.0362,40.7288,128,30],[-74.0372,40.7262,118,28],[-74.0310,40.7240,96,40],[-74.0398,40.7195,150,30],
  [-74.0420,40.7178,120,30],[-74.0630,40.7330,210,32],[-74.0612,40.7340,196,30],[-74.0450,40.7280,92,30],
  [-73.9705,40.8505,62,30],[-73.9690,40.8470,58,34],[-73.9725,40.8440,52,30],[-73.9675,40.8545,60,28],
  [-73.9748,40.8395,48,28]
].map(([lon,lat,h,w]) => [...P(lon,lat).map(Math.round),h,w])

const line = (name,a,per=24) => {
  const rows = []
  for (let i = 0; i < a.length; i += per) rows.push('  '+a.slice(i,i+per).join(','))
  return `export const ${name} = [\n${rows.join(',\n')}\n]\n`
}
const text = `// Generated by tools/island/shores.mjs from the city's open data
// (Building Footprints, Borough Boundaries) and a drawn Jersey shore.
// Island frame, metres.

// Far land rings, counter-clockwise, flat [x, z, ...].
export const LAND = [
${land.map(r => '  ['+r.join(',')+']').join(',\n')}
]

// Buildings: [x, z, width, depth, yaw in centiradians, height], six a row.
${line('SITES',kept.flatMap(s => [Math.round(s.x),Math.round(s.z),Math.round(s.w),Math.round(s.d),Math.round(s.yaw*100),Math.round(s.h)]),36)}
// The Hudson's west waterline, [x, z] pairs from the harbour north.
${line('JERSEY',jersey.flat())}
// The Palisades' rim: [x, z, cliff height].
${line('RIM',rim.flat())}
// Jersey towers: [x, z, height, plan].
${line('TOWERS',towers.flat())}`
writeFileSync(arg.out,text)
console.log('wrote',arg.out,(text.length/1024).toFixed(0)+' KB')
