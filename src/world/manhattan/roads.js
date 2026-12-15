import { Batch, rng } from '../batch.js'
import { patina } from './haze.js'
import { boarding, edges } from './roads/edge.js'
import { inlets } from './roads/inlets.js'
import { corners, walk, WALK } from './roads/pavement.js'
import { surface } from './roads/surface.js'

const busStops = [1,4,7,9,14]
const palettes = [
  [0x978689,0xb59a89,0xa69997,0x99878b,0xad9690], // the old piers
  [0xaca1a1,0xb4a6a1,0xa39d9d,0xabb0ab,0x909399], // glass and gardens
  [0xb8a594,0xab9885,0xa79a98,0xa99280,0xb7a49a], // exchange
  [0xb59b90,0xb49e9e,0xa48580,0xb59c8b,0xab9089]  // music halls
]

// Road UVs state the travel axis and which curb uses the public right of
// way. All the paint is in one plane with the asphalt, even above the towers.
function tar(b,x,z,w,d,color,axis,route) {
  const uv=[axis,route],s={color,kind:'asphalt'},y=-19.2
  b.quad([x,y,z+d],[x+w,y,z+d],[x+w,y,z],[x,y,z],s,[uv,uv,uv,uv])
}

function avenues(b) {
  const rand=rng(320201)
  const tones=[0x575356,0x57525a,0x615758,0x5a565a,0x52545c,0x535257,0x534c54]
  const tint=()=>tones[Math.floor(tones.length*rand())]
  for(let n=0;n<=6;n++){
    const z=n===6?-1278:-698-96*n
    for(const x of [-1044,972])tar(b,x,z,96,14,0x554d57,1,0)
  }
  for(let k=0;k<=16;k++)tar(b,-939+118*k,-1355,14,72,0x5a5154,-1,0)
  for(let n=0;n<=6;n++) {
    const z=-691-96*n
    for(let k=0;k<=16;k++) {
      const x=-932+118*k
      const outside=k===0||k===16
      const route=n===0?1:n===4?-1:n===6?3:0
      if(k<16 && !(n===2 && k===13)) {
        const service=Math.abs(route)===1 && busStops.includes(k)
        tar(b,x-7,z-7,118,14,tint(),1,service?route*2:route)
      } else tar(b,x-7,z-7,14,14,0x5d5659,1,route)
      if(n<6)tar(b,x-7,z-89,14,82,tint(),-1,outside?4:0)
    }
  }
}

// The two west-facing slips at the viaduct stop at a pedestrian court.
// The adjoining plaza supplies the middle surface between these two walks.
function plaza(ctx,b) {
  walk(ctx,b,609,-871,24,5,1,0xb29e93,true,[2.3,21.7])
  walk(ctx,b,713,-895,24,5,3,0xb29e93,true,[2.3,21.7])
  ctx.solid(661,WALK-.1,-883,94,.2,24,{tag:'sidewalk',grip:false})
}

function flags(ctx,b,material,make) {
  const rand=rng(928261)
  const returns=[]
  for(let k=0;k<16;k++) for(let n=0;n<6;n++) {
    const x=-920+k*118,z=-775-n*96
    const palette=palettes[n<2?0:k<5?1:k<10?2:3]
    const tone=palette[Math.floor(palette.length*rand())]
    const north=k===13 && n===1, south=k===13 && n===2
    // Walk coordinates start on the curb and progress clockwise in plan.
    if(!north)walk(ctx,b,x,z-5,94,5,0,tone)
    if(!south)walk(ctx,b,x+94,z+77,94,5,2,tone)
    walk(ctx,b,x-5,z+72,72,5,1,tone)
    walk(ctx,b,x+99,z,72,5,3,tone)
    inlets(make,x,z,k,n,north,south)
    if(!north)returns.push([x-5,z-5,0,tone],[x+99,z-5,3,tone])
    if(!south)returns.push([x+99,z+77,2,tone],[x-5,z+77,1,tone])
  }
  corners(ctx,material,returns)
  plaza(ctx,b)
  const cuts=[]
  for(let k=0;k<16;k++){
    const start=16+118*k
    cuts.push(start+9.7)
    if(busStops.includes(k))cuts.push(start+59-6.05,start+59+6.05)
    cuts.push(start+118-9.7)
  }
  walk(ctx,b,-948,-684,1920,6,0,0xaf9a8b,false,cuts)
  walk(ctx,b,972,-1274,1920,9,2,0x938889,false)
  walk(ctx,b,-939,-1274,590,9,3,0x988a82,false)
  walk(ctx,b,963,-684,590,9,1,0x988a82,false)
}

export function roads(ctx,make) {
  const bed=new Batch(),material=patina(ctx,surface(ctx))
  avenues(bed)
  flags(ctx,bed,material,make)
  bed.build(ctx,{name:'Island • Avenues and granite walks',material,shadow:false})
  for(const k of busStops)boarding(ctx,make,-873+118*k)
  edges(ctx,make)
}
