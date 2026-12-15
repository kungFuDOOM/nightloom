// Boats on the rivers and the harbour: today's city's own ferry, express
// catamaran and tugs (src/world/river/boats.js), with sloops, barges
// under tow and party boats (craft.js); each kind one instanced draw,
// running to and fro along their lanes. A boat past 3 km is not drawn.
// The lanes keep to mid-channel (checked in the tests). Each boat's
// place, heading and speed go to the water for its wake.
import {DoubleSide,InstancedMesh,Object3D,Vector4} from 'three'
import {ferry,express,tug} from '../../world/river/boats.js'
import {sloop,barge,party} from './craft.js'
import {Batch,WATER} from './kit.js'

// Lanes: [x, z] points in the island's frame, metres.
export const LANES = {
  // From the Battery out past Governors Island to the far side of the harbour.
  harbour:[[-5830,520],[-6300,150],[-7400,-380],[-9000,-600],[-11500,-650]],
  // Across the Hudson.
  hudsonSouth:[[-4320,-1020],[-4520,-1420],[-4700,-1720]],
  hudsonMid:[[-2100,-1950],[-2500,-2150],[-2850,-2250]],
  hudsonNorth:[[420,-2280],[900,-2650],[1300,-3000]],
  // Up the East River, under the bridges.
  eastRiver:[[-5400,1288],[-4600,1453],[-4200,1863],[-3600,2600],[-2837,2855],[-2200,2750],[-1400,2610],[-600,2113],[200,1773],[1000,1728]],
  // Up the Hudson.
  hudson:[[-5000,-1082],[-4000,-1320],[-3000,-1767],[-2000,-2025],[-500,-2445],[500,-2502],[1500,-2597],[3000,-2492]],
  // Sloops beating about the Upper Bay.
  sailWest:[[-8000,-900],[-9500,-300],[-10500,400]],
  sailSouth:[[-7600,-850],[-8800,-950],[-9800,-750]],
  sailNorth:[[-7700,1250],[-9000,900],[-10200,1350]],
  // A party boat's circuit: the Battery, round the statue, and back.
  cruise:[[-6100,-650],[-7600,-950],[-8350,-950],[-8450,-1300],[-8300,-1600],[-7900,-1620],[-7700,-1200],[-7300,-700],[-6300,250]],
  // Another up the East River to the bridges.
  cruiseEast:[[-5600,900],[-5000,1330],[-4300,1700],[-3700,2450]]
}

// The ferries are the city's own, to ride (world/river/service.js): its
// ferry and express on the island's lanes, coming about at the slips at
// each end. hull: 0 the ferry, 1 the express; halfLength in its own metres.
// slips: where a crossing ferry lies, 30 m off the shore, straight on
// from its lane's ends where they stop short (the tests keep them in open water).
export const FERRIES = [
  {name:'Harbour ferry',lane:'harbour',hull:0,speed:7.5,phase:.05,scale:2.1,count:2},
  {name:'Hudson ferry, south',lane:'hudsonSouth',hull:0,speed:5,phase:.2,count:1,slips:[[-4167,-714],[-4774,-1843]]},
  {name:'Hudson ferry, midtown',lane:'hudsonMid',hull:0,speed:5,phase:.2,count:2,slips:[[-1587,-1694],[-3274,-2371]]},
  {name:'Hudson ferry, north',lane:'hudsonNorth',hull:0,speed:5,phase:.4,count:1,slips:[[281,-2173]]},
  {name:'East River express',lane:'eastRiver',hull:1,speed:11,phase:.15,count:2},
  {name:'Hudson express',lane:'hudson',hull:1,speed:11,phase:.35,count:1},
  {name:'Harbour express',lane:'harbour',hull:1,speed:10,phase:.4,count:1}
].map(({slips,...f}) => ({...f,halfLength:f.hull ? 18 : 20.8,
  lane:[...(slips ? [slips[0]] : []),...LANES[f.lane],...(slips?.[1] ? [slips[1]] : [])]}))

// [draw, lane, speed m/s, phase 0..1, scale, metres astern of the boat
// before it (a barge under tow)]
export const FLEET = [
  ['tug','eastRiver',4.5,.42,1],['tug','hudson',4.5,.8,1],['tug','hudson',4.5,.1,1],['small','harbour',4,.3,1],
  ['tug','harbour',4,.72,1],['barge','harbour',4,.72,1,62],
  ['barge','eastRiver',4.5,.42,1,60],['barge','hudson',4.5,.8,1,60],['barge','hudson',4.5,.8,1,124],
  ['sloop','sailWest',3,.1,1],['sloop','sailWest',3.2,.6,1],['sloop','sailSouth',2.8,.3,1],
  ['sloop','sailSouth',3.1,.85,1],['sloop','sailNorth',2.9,.45,1],['sloop','harbour',3,.9,1],
  ['party','cruise',4,.25,1],['party','cruiseEast',3.5,.5,1]
]

// Wakes the water draws (the most boats near the viewer at once).
export const WAKES = 24

export const draws = {ferry:b => ferry(b),express:b => express(b),tug:b => tug(b,false),small:b => tug(b,true),
  sloop:b => sloop(b),barge:b => barge(b,3),party:b => party(b)}
// Lit decks streak the water after dark.
const LIT = {ferry:1,express:1,party:1.6}

// Lengths along a lane.
function measure(lane) {
  const at = [0]
  for (let i = 1; i < lane.length; i++) at.push(at[i-1]+Math.hypot(lane[i][0]-lane[i-1][0],lane[i][1]-lane[i-1][1]))
  return at
}

// Where a boat is at time t: position, heading (bow +x turned to travel).
export function pose(lane,at,speed,phase,t) {
  const total = at.at(-1), run = (t*speed/total+phase)%2
  const back = run > 1, s = (back ? 2-run : run)*total
  let i = 1
  while (i < at.length-1 && at[i] < s) i++
  const [ax,az] = lane[i-1], [bx,bz] = lane[i], k = (s-at[i-1])/(at[i]-at[i-1] || 1)
  const dx = (bx-ax)*(back ? -1 : 1), dz = (bz-az)*(back ? -1 : 1)
  return {x:ax+(bx-ax)*k,z:az+(bz-az)*k,yaw:Math.atan2(-dz,dx)}
}

// wakes: a uniform of WAKES vec4s (x, z, heading, speed+100 if lit).
// ferries(t): the ferries' sailings, lit, whose wakes come first.
export function boats(ctx,air,wakes = {value:Array.from({length:WAKES},() => new Vector4())},ferries = () => []) {
  const material = ctx.material({name:'Island boats',side:DoubleSide,dynamic:true,aerial:air})
  const kinds = {}
  for (const [draw] of FLEET) kinds[draw] ??= 0
  const meshes = {}
  for (const kind of Object.keys(kinds)) {
    const b = new Batch()
    draws[kind](b)
    const count = FLEET.filter(f => f[0] === kind).length
    const mesh = new InstancedMesh(b.geometry(),material,count)
    mesh.name = 'Island boats · '+kind
    mesh.userData.dynamic = true
    mesh.frustumCulled = false
    ctx.scene.add(mesh)
    meshes[kind] = mesh
  }
  const lanes = Object.fromEntries(Object.entries(LANES).map(([k,l]) => [k,measure(l)]))
  const o = new Object3D()
  const sail = (t,dt,camera) => {
    for (const m of Object.values(meshes)) m.count = 0
    let w = 0
    for (const s of ferries(t)) {
      if (w === WAKES || camera && Math.hypot(camera.position.x-s.x,camera.position.z-s.z) > 3000) continue
      wakes.value[w++].set(s.x,s.z,s.yaw,Math.hypot(s.vx,s.vz)*s.scale+100)
    }
    FLEET.forEach(([kind,lane,speed,phase,scale,tow = 0],i) => {
      const p = pose(LANES[lane],lanes[lane],speed,phase,t-tow/speed)
      if (camera && Math.hypot(camera.position.x-p.x,camera.position.z-p.z) > 3000) return
      if (w < WAKES) wakes.value[w++].set(p.x,p.z,p.yaw,speed*scale*(kind === 'sloop' ? .5 : 1)+(LIT[kind] ? 100 : 0))
      o.position.set(p.x,WATER+.086*Math.sin(1.34*t+i),p.z)
      o.rotation.set(.013*Math.sin(t*.83+i),p.yaw,.006*Math.sin(1.12*t-i),'YXZ')
      o.scale.setScalar(scale)
      o.updateMatrix()
      const m = meshes[kind]
      m.setMatrixAt(m.count++,o.matrix)
    })
    for (const m of Object.values(meshes)) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true }
    for (let k = w; k < WAKES; k++) wakes.value[k].w = 0
  }
  sail(0)
  ctx.tick(sail)
  return meshes
}
