// Pools of coloured light over the island's neighbourhoods at night, as
// the old city has over its own (render/scatter.js): the same dyes, a
// broad tone for each district and a scatter of smaller pools at street
// crossings, painted once into a plan the atmosphere pass integrates.
import {DataTexture,LinearFilter} from 'three'
import {plan,dyes} from '../../render/scatter.js'

// The plan's cells are the old city's (5600 m over 448), over the whole
// island: x from the Battery to Inwood, z across both rivers.
const CELL = 12.5
export const AREA = {x0:-6000,x1:15400,z0:-2800,z1:2800}

// Districts from the island's bands (x where each begins): the dyes of
// their streets, how bright, and broad pools [x, z, r, w, dye, level].
const {cyan,blue,rose,violet,apricot,peach} = dyes
export const districts = [
  // High glass at the tip: blue and cyan, as the old city's downtown.
  {from:-Infinity,street:[blue,cyan,blue,violet],level:.8,
    pools:[[-5100,-100,700,900,blue,.85],[-4700,500,300,500,cyan,1.0]]},
  // Lofts and the narrow streets east: rose and apricot.
  {from:-4156,street:[rose,apricot,peach,cyan,rose],level:.85,
    pools:[[-3500,700,420,520,rose,.9],[-3300,-500,500,450,apricot,.8]]},
  // The Village: warm, low.
  {from:-2600,street:[apricot,peach,rose,violet],level:.7,
    pools:[[-2100,-300,600,600,apricot,.9],[-2000,700,450,500,peach,.8]]},
  {from:-1530,street:[violet,blue,rose,apricot],level:.7,
    pools:[[-900,-700,500,450,violet,.72],[-700,500,520,520,rose,.6]]},
  // Midtown: the brightest, the theatre district a blaze of rose and cyan.
  {from:47,street:[rose,cyan,blue,violet,apricot,cyan],level:.95,
    pools:[[900,-430,260,330,rose,1.5],[900,-430,140,200,cyan,1.1],[500,100,600,500,blue,.8],
      [1500,600,500,450,violet,.7],[1300,-900,450,400,cyan,.6]]},
  // The park's long dark between the two sides, warm windows either side.
  {from:2057,street:[apricot,peach,violet,apricot],level:.6,park:[2100,6100,-760,60],
    pools:[[4000,700,1500,500,apricot,.75],[4000,-1300,1500,450,peach,.7]]},
  {from:6192,street:[peach,rose,violet,apricot],level:.7,
    pools:[[7800,0,1200,550,peach,.75],[7400,-300,600,400,rose,.6]],east:550},
  {from:9822,street:[cyan,violet,peach],level:.6,east:350,
    pools:[[11500,0,1300,600,violet,.6],[12500,300,700,400,cyan,.55]]}
]

// The avenues (z) and the spacing of the cross streets (x) in Midtown;
// the pools at their crossings carry on north and south.
const AVENUES = [-1592,-1452,-1312,-1172,-1032,-892,-752,-612,-472,-332,-192,-52,88,213,338,463,588,688,788,888,988]
const STREETS = 80

export function islandPlan() {
  const n = Math.round((AREA.x1-AREA.x0)/CELL), rows = Math.round((AREA.z1-AREA.z0)/CELL)
  const span = n*CELL
  const {ink,light} = plan(n,rows,span)
  // The plan counts x from its middle and z from the middle of a square one.
  const cx = (AREA.x0+AREA.x1)/2, cz = AREA.z0+span/2
  const paint = (x,z,r,w,dye,level) => light(x-cx,z-cz,r,w,dye,level)
  let seed = 7735411
  const rand = () => ((seed = Math.imul(16807,seed)+1|0)>>>0)/4294967296
  const district = x => districts.findLast(d => x >= d.from)
  for (const d of districts) for (const p of d.pools) paint(...p)
  for (let x = AREA.x0+40; x < AREA.x1; x += STREETS) {
    const d = district(x)
    for (const z of AVENUES) {
      if (rand() < .6) continue
      if (d.park && x > d.park[0] && x < d.park[1] && z > d.park[2] && z < d.park[3]) continue
      // North of the park the island narrows: no pools out over the river.
      if (d.east != null && z > d.east) continue
      const dye = d.street[Math.floor(rand()*d.street.length)]
      const r = 92+111*rand()
      const along = rand() < .48
      paint(x,z,r*(along ? .66 : 1.27),r*(along ? 1.3 : .57),dye,1.35*d.level*(.18+.74*rand()))
      if (rand() < .39) paint(x,z,along ? 25 : 93,along ? 166 : 23,dye,.62)
    }
  }
  const map = new DataTexture(ink,n,rows)
  map.magFilter = map.minFilter = LinearFilter
  map.name = 'Island light on haze'
  map.needsUpdate = true
  return {map,centre:[cx,cz-span/2+rows*CELL/2],size:[span,rows*CELL]}
}

// Give the atmosphere pass the island's plan (a capture build can keep the
// old city's to compare: ?iplan=0).
export function islandScatter(ctx) {
  const off = typeof __CAPTURE__ !== 'undefined' && __CAPTURE__ && typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('iplan') === '0'
  if (off || !ctx.lightPlan) return null
  const p = islandPlan()
  ctx.lightPlan(p.map,p.centre,p.size)
  return p
}
