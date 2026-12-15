// The piers along the island's shore, found in its own outline: land
// narrower than a city block that juts into the water. Each comes out as
// an oriented box, [x, z, length, width, yaw (centiradians)], its local +z
// running from the bulkhead out to the tip.
//
// A sixth value, 1, marks a pier the city's footprints already build on
// (more than a fifth of its deck), so it is not given a shed of its own.
//
// node tools/island/piers.mjs [--buildings FOOTPRINTS.geojson] [--out FILE]
//   (writes src/island/water/piers-data.js; footprints: the city's Building
//   Footprints for Manhattan, data.cityofnewyork.us/d/5zhs-2jue)
import {readFileSync,writeFileSync} from 'node:fs'
import {frame} from './project.mjs'
import {parseArgs} from 'node:util'
import {SHORE} from '../../src/island/water/shore-data.js'
import {inside} from '../../src/island/water/isles.js'

const {values:arg} = parseArgs({options:{buildings:{type:'string'},out:{type:'string',default:new URL('../../src/island/water/piers-data.js',import.meta.url).pathname},help:{type:'boolean'}}})
if (arg.help) { console.log('node tools/island/piers.mjs [--buildings FOOTPRINTS.geojson] [--out FILE]'); process.exit(0) }

const CELL = 4, R = 44
let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
for (let i = 0; i < SHORE.length; i += 2) { x0 = Math.min(x0,SHORE[i]); x1 = Math.max(x1,SHORE[i]); z0 = Math.min(z0,SHORE[i+1]); z1 = Math.max(z1,SHORE[i+1]) }
x0 -= 200; z0 -= 200; x1 += 200; z1 += 200
const cols = Math.ceil((x1-x0)/CELL), rows = Math.ceil((z1-z0)/CELL)
const land = new Uint8Array(cols*rows)
// Scanline fill, even-odd.
for (let r = 0; r < rows; r++) {
  const z = z0+(r+.5)*CELL, cuts = []
  for (let i = 0, j = SHORE.length-2; i < SHORE.length; j = i, i += 2) {
    const za = SHORE[i+1], zb = SHORE[j+1]
    if ((za > z) !== (zb > z)) cuts.push(SHORE[i]+(z-za)/(zb-za)*(SHORE[j]-SHORE[i]))
  }
  cuts.sort((a,b) => a-b)
  for (let k = 0; k+1 < cuts.length; k += 2) {
    const c0 = Math.max(0,Math.ceil((cuts[k]-x0)/CELL-.5)), c1 = Math.min(cols-1,Math.floor((cuts[k+1]-x0)/CELL-.5))
    for (let c = c0; c <= c1; c++) land[r*cols+c] = 1
  }
}
// Chamfer distance (in metres) to the nearest cell where mask is 0.
function distance(mask) {
  const D = new Float32Array(cols*rows), a = CELL, b = CELL*Math.SQRT2
  for (let k = 0; k < D.length; k++) D[k] = mask[k] ? 1e9 : 0
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const k = r*cols+c; if (!D[k]) continue
    if (c > 0) D[k] = Math.min(D[k],D[k-1]+a)
    if (r > 0) { D[k] = Math.min(D[k],D[k-cols]+a); if (c > 0) D[k] = Math.min(D[k],D[k-cols-1]+b); if (c < cols-1) D[k] = Math.min(D[k],D[k-cols+1]+b) }
  }
  for (let r = rows-1; r >= 0; r--) for (let c = cols-1; c >= 0; c--) {
    const k = r*cols+c; if (!D[k]) continue
    if (c < cols-1) D[k] = Math.min(D[k],D[k+1]+a)
    if (r < rows-1) { D[k] = Math.min(D[k],D[k+cols]+a); if (c < cols-1) D[k] = Math.min(D[k],D[k+cols+1]+b); if (c > 0) D[k] = Math.min(D[k],D[k+cols-1]+b) }
  }
  return D
}
// Opening: erode by R, then grow back by R. What it removes are the piers.
const fromWater = distance(land)
const core = Uint8Array.from(fromWater,d => d > R ? 1 : 0)
const toCore = distance(Uint8Array.from(core,v => 1-v))
const thin = Uint8Array.from(land,(v,k) => v && toCore[k] > R+CELL ? 1 : 0)
// Connected pieces of the thin land.
const seen = new Uint8Array(cols*rows), piers = []
for (let k = 0; k < thin.length; k++) {
  if (!thin[k] || seen[k]) continue
  const stack = [k], cells = []
  seen[k] = 1
  while (stack.length) {
    const q = stack.pop(); cells.push(q)
    const r = Math.floor(q/cols), c = q%cols
    for (const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const rr = r+dr, cc = c+dc, n = rr*cols+cc
      if (rr < 0 || cc < 0 || rr >= rows || cc >= cols || seen[n] || !thin[n]) continue
      seen[n] = 1; stack.push(n)
    }
  }
  if (cells.length*CELL*CELL < 2400) continue
  // Principal axes.
  let mx = 0, mz = 0
  const pts = cells.map(q => [x0+(q%cols+.5)*CELL,z0+(Math.floor(q/cols)+.5)*CELL])
  for (const [x,z] of pts) { mx += x; mz += z }
  mx /= pts.length; mz /= pts.length
  let sxx = 0, szz = 0, sxz = 0
  for (const [x,z] of pts) { sxx += (x-mx)**2; szz += (z-mz)**2; sxz += (x-mx)*(z-mz) }
  const angle = .5*Math.atan2(2*sxz,sxx-szz)
  const ux = Math.cos(angle), uz = Math.sin(angle)
  let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity
  for (const [x,z] of pts) {
    const a = (x-mx)*ux+(z-mz)*uz, b = -(x-mx)*uz+(z-mz)*ux
    a0 = Math.min(a0,a); a1 = Math.max(a1,a); b0 = Math.min(b0,b); b1 = Math.max(b1,b)
  }
  const length = a1-a0+CELL, width = b1-b0+CELL
  if (length < 70 || length < 1.8*width || width < 9) continue
  const ca = (a0+a1)/2, cb = (b0+b1)/2
  const cx = mx+ux*ca-uz*cb, cz = mz+uz*ca+ux*cb
  if (!inside(SHORE,cx,cz)) continue
  // Point the length from the bulkhead (the end nearer the core) out.
  const end = s => { const x = cx+ux*s*length/2, z = cz+uz*s*length/2, c = Math.floor((x-x0)/CELL), r = Math.floor((z-z0)/CELL); return toCore[r*cols+c] ?? 1e9 }
  const sign = end(1) > end(-1) ? 1 : -1
  const yaw = Math.atan2(ux*sign,uz*sign)
  piers.push([Math.round(cx),Math.round(cz),Math.round(length),Math.round(width),Math.round(yaw*100)])
}
// Which piers the city's own buildings already stand on.
if (arg.buildings) {
  const index = JSON.parse(readFileSync(new URL('../../data/island/index.json',import.meta.url)))
  const f = index.frame, P = frame(f.origin[0],f.origin[1],f.bearing*Math.PI/180,f.shift)
  const built = piers.map(() => 0)
  for (const feature of JSON.parse(readFileSync(arg.buildings)).features) {
    const g = feature.geometry
    const ring = (g.type === 'MultiPolygon' ? g.coordinates[0] : g.coordinates)[0].map(([lon,lat]) => P(lon,lat))
    let cx = 0, cz = 0, a = 0
    for (let i = 0; i < ring.length-1; i++) { const [x,z] = ring[i], [u,v] = ring[i+1], k = x*v-u*z; a += k; cx += (x+u)*k; cz += (z+v)*k }
    if (Math.abs(a) < 1) continue
    cx /= 3*a; cz /= 3*a
    piers.forEach(([px,pz,length,width,yaw],k) => {
      const s = Math.sin(yaw/100), c = Math.cos(yaw/100), dx = cx-px, dz = cz-pz
      if (Math.abs(dx*c-dz*s) < width/2 && Math.abs(dx*s+dz*c) < length/2) built[k] += Math.abs(a)/2
    })
  }
  piers.forEach((p,k) => p.push(built[k] > .2*p[2]*p[3] ? 1 : 0))
}
piers.sort((a,b) => a[0]-b[0])
const text = `// Generated by tools/island/piers.mjs from the island's shoreline: the
// piers, each [x, z, length, width, yaw (centiradians), built], local +z
// from the bulkhead out to the tip; built 1 where the city's own buildings
// already stand on it.
export const PIERS = [
${piers.map(p => '  ['+p.join(',')+']').join(',\n')}
]
`
writeFileSync(arg.out,text)
console.log(piers.length,'piers ->',arg.out)
