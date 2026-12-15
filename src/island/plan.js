// The island's street and block plan (data/island/plan.json, made by
// tools/island/plan.mjs), read into records. Plain data: any thread.
//
//   const plan = await loadPlan(url)          // on the page
//   const plan = readPlan(JSON.parse(text))   // anywhere
//
// plan.streets[i]   {a, b, width, cls, lanes:[a->b, b->a], oneway, yaw, fronts:[left, right], points, band,
//                   name, dataLanes}; oneway 1 a->b only, -1 b->a only, 0 both, 2 no traffic;
//                   cls 0 street, 1 avenue, 2 off the grid, 3 highway (it bounds no block)
// plan.junctions[n] {x, z, phase:[along x, along z], streets, yaws, outline}
// plan.blocks[k]    {outline, faces}
// plan.edges        every block's faces as the city's pavement edges
//                   (world/street/map.js sidewalks()): {k, j, x, z, yaw,
//                   length, face, street, trees, lamps, shelter, cafe,
//                   works, bike, station, outer, borough}; k the block,
//                   j the face. trees, lamps and the rest are left empty
//                   or false for the streets' own dressers to fill.
// plan.shore, plan.piers, plan.parks as rows (see the builder).
// plan.zones[k]     {name, ring, cars, taxis, parked, people, phone}: busier
//                   places (see the builder); zoneAt(plan, x, z) the one there,
//                   or the city's own (every number 1, taxis -1). phone: the
//                   share of its extra moving cars a phone keeps (1 = all).
export const PLAN_VERSION = 3

const rows = (table,make) => table.rows.map((r,i) => make(r,i))

export function readPlan(json) {
  if (json.version !== PLAN_VERSION) throw new Error('Island plan version '+json.version)
  const streets = rows(json.streets,([a,b,width,cls,ab,ba,oneway,yaw,left,right,points,band,name,dataLanes]) =>
    ({a,b,width,cls,lanes:[ab,ba],oneway,yaw,fronts:[left,right],points,band,name,dataLanes}))
  const junctions = rows(json.junctions,([x,z,px,pz,list,yaws,outline]) =>
    ({x,z,phase:[px,pz],streets:list,yaws,outline}))
  const edges = []
  const blocks = rows(json.blocks,([outline,faces],k) => ({outline,faces:faces.map(([x,z,yaw,length,face,street],j) => {
    const e = {k,j,x,z,yaw,length,face,street,trees:[],lamps:[],shelter:false,cafe:false,works:0,bike:false,
      station:false,outer:true,borough:true,dist:Infinity}
    edges.push(e)
    return e
  })}))
  const zones = (json.zones?.rows ?? []).map(([name,ring,cars,taxis,parked,people,phone = 1]) => ({name,ring,cars,taxis,parked,people,phone}))
  return {streets,junctions,blocks,edges,shore:json.shore.rows,piers:json.piers.rows,parks:json.parks.rows,zones}
}

export const CITY = Object.freeze({name:'',ring:[],cars:1,taxis:-1,parked:1,people:1,phone:1})

// The zone a point lies in (the first that holds it), else the city's own.
// The plan as a phone runs it: each zone's extra moving cars cut to its phone share.
export function onPhone(plan) {
  if (!plan.zones?.some(z => z.phone !== 1 && z.cars > 1)) return plan
  return {...plan,zones:plan.zones.map(z => ({...z,cars:z.cars > 1 ? 1+(z.cars-1)*z.phone : z.cars}))}
}

export function zoneAt(plan,x,z) {
  for (const zone of plan.zones ?? []) {
    const r = zone.ring
    let inside = false
    for (let i = 0, j = r.length-2; i < r.length; j = i, i += 2)
      if ((r[i+1] > z) !== (r[j+1] > z) && x < (r[j]-r[i])*(z-r[i+1])/(r[j+1]-r[i+1])+r[i]) inside = !inside
    if (inside) return zone
  }
  return CITY
}

// A file the island cannot start without: a missing one fails by its name
// and status, not as unreadable JSON.
export async function needJSON(url) {
  const r = await fetch(url)
  if (!r.ok) throw new Error(`${String(url).split('/').pop()} ${r.status}`)
  return r.json()
}

export async function loadPlan(url) {
  return readPlan(await needJSON(url))
}
