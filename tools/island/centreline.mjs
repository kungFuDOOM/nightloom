// The island's streets and highways as the city's centreline draws them,
// whole: every street or highway line with its name, the way traffic may drive on it (trafdir: FT
// with the line as drawn, TF against it, TW both ways, NV no traffic), its
// lanes and width, in the island's frame. The tiles carry the same lines
// cut to each tile's reach; the plan (tools/island/plan.mjs) needs them
// whole, and their directions.
//
//   ISLAND_DATA=/path/to/raw-parent node tools/island/centreline.mjs [--out data/island/centreline.json]
//
// Reads $ISLAND_DATA/raw/streets.geojson (fetch.mjs). The frame is the one
// data/island/index.json records; the lines are simplified as the tiles'
// are. One row a line: name, way (1 along the points, -1 back, 0 both, 2
// none), the data's lanes in all, width in metres, points in decimetres,
// and its kind (1 a street, 2 a highway, as the tiles carry them).
import {readFileSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {frame} from './project.mjs'
import {simplify,clean} from '../../src/island/polygon.js'

const root = process.env.ISLAND_DATA
if (!root || process.argv.includes('--help')) {
  console.log('Usage: ISLAND_DATA=<folder> node tools/island/centreline.mjs [--out data/island/centreline.json]\n'+
    'Writes the island\'s whole street and highway lines, with their traffic directions, from the centreline data under <folder>/raw.')
  process.exit(root ? 0 : 1)
}
const outArg = process.argv.indexOf('--out')
const out = resolve(outArg > 0 ? process.argv[outArg+1] : 'data/island/centreline.json')
const index = JSON.parse(readFileSync(new URL('../../data/island/index.json',import.meta.url),'utf8'))
const f = index.frame
const project = frame(f.origin[0],f.origin[1],f.bearing*Math.PI/180,f.shift)
const FT = .3048
const ways = {FT:1,TF:-1,TW:0,NV:2}
const rows = []
for (const feature of JSON.parse(readFileSync(join(root,'raw','streets.geojson'),'utf8')).features) {
  const p = feature.properties
  if (p.rw_type !== '1' && p.rw_type !== '2') continue
  for (const line of feature.geometry.coordinates) {
    const points = clean(simplify(line.flatMap(([lon,lat]) => project(lon,lat)),1),.5,0)
    if (points.length < 4) continue
    rows.push([(p.full_street_name || '').replace(/\s+/g,' ').trim(),ways[p.trafdir] ?? 0,Number(p.number_total_lanes) || 0,
      Math.round(Number(p.streetwidth)*FT*10)/10 || 0,points.map(v => Math.round(v*10)),Number(p.rw_type)])
  }
}
rows.sort((p,q) => p[4][0]-q[4][0] || p[4][1]-q[4][1] || p[4].at(-2)-q[4].at(-2) || p[4].at(-1)-q[4].at(-1))
writeFileSync(out,JSON.stringify({source:'City street centreline (name, trafdir, number_total_lanes, streetwidth)',
  fields:['name','way','lanes','width','points','kind'],unit:'points in decimetres',rows}))
const count = {}
for (const r of rows) count[r[1]] = (count[r[1]] ?? 0)+1
console.log('wrote',out,rows.length,'lines,',rows.filter(r => r[5] === 2).length,'of them highway; one way',(count[1] ?? 0)+(count[-1] ?? 0),'two way',count[0] ?? 0,'no traffic',count[2] ?? 0)
