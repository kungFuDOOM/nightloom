import { rng } from '../../batch.js'

// Centres of the outlying towns. Coordinates are in metres on the
// same ground plane as the streets. The reach controls the change of
// building height around each local centre.
const hubs=[
  // Water towers, power houses and ochre masonry south of the docks.
  [-3321,486,204,440,0xcd9a73,'needles'],
  [-4560,803,139,640,0x785663,'shingle'],
  [-3698,2872,271,743,0xc78472,'garden'],
  [-5421,2057,196,634,0xc88564,'needle'],
  [-2148,3555,187,623,0xb07869,'shingle'],
  // East of the financial district. Separate crests with long low valleys.
  [ -547,3970,267,589,0xe2b684,'needle'],
  [  388,5341,194,722,0x809999,'needles'],
  [ 1352,3509,185,401,0x729493,'needle'],
  [ 2880,3186,295,671,0x76a6ac,'garden'],
  [ 3932,4124,212,777,0xb9937d,'needle'],
  // Cold blue glass on the northern flats.
  [ 3264,1738,153,570,0x53879e,'shingle'],
  [ 3915,328,242,477,0x387679,'courts'],
  [ 5240,2111,255,706,0x717f9c,'garden'],
  // Across the river. Preserve the gap in the west for the sun.
  [-4378,-1136,220,689,0xb0938a,'needle'],
  [-3304,-2290,214,665,0xde9267,'garden'],
  [-4595,-3025,285,655,0x7995a5,'needles'],
  [-1627,-4193,213,600,0xceae8e,'needle'],
  [ -138,-3658,167,377,0x825d77,'shingle'],
  [ 2186,-3763,273,417,0xc58879,'needles'],
  [ 3935,-2960,184,778,0xc3918b,'shingle'],
  [ 3652,-2063,258,466,0xbd995f,'needle'],
  [ 4791,-1136,182,379,0xbe8754,'garden']
]

const lightBrick=[0xc57464,0xb47868,0xe3ac79,0x8a5762,0x9e6a61,0xb9a490]
const campus=[0xa06c72,0x51778a,0xb6b189,0xc38f77,0x5f8183,0x798ba3]
const island=[0x876781,0xae908a,0x7b7687,0xb4b4a7,0xe3b889,0x9a766a]
const glazed=[0x657f9c,0x508b93,0x485379,0x6a7588,0x996e81,0xc98272]
export const estuaryEnd=6530

function overWater(x,z){
  return z> -662 && z< -135 && Math.abs(x)<estuaryEnd
}

function unbuilt(x,z){
  const u=Math.abs(x)
  if(z>=-135){
    return u>2545 || z>2920 ||
      Math.hypot(Math.max(0,u-984),Math.max(0,z-1256))>1765
  }
  if(z<=-662)return u<2290?z< -3050:u<3640?z< -1790:true
  return false
}

// The records hall and the court towers share a reading room halfway
// up. Each wing keeps the same stone finish through its setbacks.
function courts(put,x,z,h,a,dye,roll){
  // Keep the same six random samples as the other paired towers.
  const stone=roll(),north=roll(),south=roll(),glass=roll(),roof=roll(),trim=roll()
  const c=Math.cos(a),s=Math.sin(a)
  const part=(u,v,w,d,lo,hi,color,kind,seed,taper=1)=>
    put(x+c*u+s*v,z-s*u+c*v,w,d,lo,hi,color,kind,a,seed,taper)
  const shell=0xe8b580,clay=0xb57b66,bronze=0x4d3d53
  part(0,-9,72,88,-20.3,73,clay,3,stone)
  part(0,-9,62,85,73,116,shell,4,stone)

  // South archive, with a steep copper roof and a narrow ridge.
  part(-4,-36,39,29,116,213,clay,4,south)
  part(-4,-36,41,31,213,218,shell,0,trim)
  part(-4,-36,40,30,218,248,dye,0,roof,.28)
  part(-4,-36,12,9,248,252,bronze,0,trim)
  part(1,-13,21,17,177,190,0xa5d6cb,6,glass)
  part(1,-13,23,17,190,194,bronze,0,trim)

  part(0,14,49,37,116,h,shell,4,north)
  part(-2,17,42,31,h,h+32,shell,4,north)
  part(-4,21,33,23,h+32,h+59,shell,4,north)
  part(-4,21,34,24,h+59,h+64,bronze,0,trim)
  part(-4,21,25,15,h+64,h+78,dye,6,glass)
  part(-4,21,26,16,h+78,h+84,dye,0,roof,.67)
  part(-4,21,4,4,h+84,h+106,bronze,0,trim,.31)
  part(-27,22,5,11,116,h+7,clay,3,stone)
}

export function silhouettes(put){
  const roll=rng(502617)
  const pick=colors=>colors[Math.floor(roll()*colors.length)]
  const add=(x,z,w,d,h,color,kind,angle,base=-20.3,taper=1)=>{
    put(x,z,w,d,base,h,color,kind,angle,roll(),taper)
  }
  // The avenues rotate with the old townships. Uneven frontages, long
  // superblocks and parallel rows of thin house roofs are visible from high up.
  for(let j=-56;j<=56;j++)for(let i=-56;i<=56;i++){
    let x=i*123+61,z=j*123-13
    const drift=Math.sin(x*.00137+Math.cos(z*.0018)*.7)+.37*Math.cos(z*.00194+x*.00079)
    const bearing=.27*drift+.1*Math.cos(x*.002+z*.0023)
    x+=Math.sin(z*.00162+x*.00082)*166+roll()*38-19
    z+=Math.cos(x*.0014+z*.0017)*182+roll()*38-19
    if(!unbuilt(x,z) || x*x+z*z>44488900)continue
    const waterfront=z<0 && z> -1150
    const upstate=z< -662
    let surge=0,dist=Infinity
    for(const [cx,cz,h,r] of hubs){
      const square=(x-cx)**2+(z-cz)**2
      dist=Math.min(dist,square)
      if(square<r*r*3)surge=Math.max(surge,(h-46)*Math.exp(-square/(r*r)))
    }
    if(dist<55*55)continue
    const field=.43+.19*Math.sin(x*.00365+z*.0019)+.2*Math.cos(z*.00264-x*.0021)+.14*drift
    if(field<.29 && surge<40 && roll()<.74)continue
    const high=surge>62 || field>.791
    const colors=high?glazed:upstate?island:x< -780?lightBrick:campus
    const notch=z<0 && x/-z>.167 && x/-z<.397
    const w=high?27+roll()*38:44+roll()*49
    const d=high?29+roll()*33:34+roll()*48
    const front=(w+d)*.49
    if(overWater(x,z-front) || overWater(x,z+front))continue
    const tall=Math.min(notch?123:270,
      (17+Math.max(0,field)*86+surge)*(.37+.59*roll())*(waterfront?.84:1))
    const kind=high?pick([4,5,6,6,7,8]):pick([1,2,2,3,3,5])
    const color=pick(colors)
    const form=roll()
    if(form<.243 && tall>87){
      const sill=tall*.63
      add(x,z,w+12,d+9,sill,color,kind,bearing)
      add(x+2,z,w*.73,d*.78,tall,color,kind,bearing,sill)
      add(x+3,z,w*.51,d*.54,tall+7,pick(colors),10,bearing,tall)
    }else{
      add(x,z,w,d,tall,color,kind,bearing)
      if(form>.69 || high){
        const dx=(1-roll()*2)*w*.25,dz=(1-roll()*2)*d*.14
        add(x+dx,z+dz,w*.39,d*.43,tall+3+roll()*9,pick(colors),10,bearing,tall)
      }
      if(form<.16 || (form>.74 && field>.38)){
        add(x-w*.43,z-d*.17,w*.49,d*.78,tall*(.47+.29*roll()),pick(colors),pick([1,2,3]),bearing)
      }
    }
  }

  // Small variations in roof height disappear at this range. Let broad
  // shoulders and the silhouette of each lantern describe the town.
  for(const [x,z,h,,dye,shape] of hubs){
    const a=.57*roll()-.26
    if(shape==='courts'){
      courts(put,x,z,h,a,dye,roll)
      continue
    }
    const steps=(w,d,top,kind,base,dx=0,dz=0,taper=1,color=dye)=>
      add(x+dx,z+dz,w,d,top,color,kind,a,base,taper)
    steps(91,84,h*.32,3,-20.3)
    if(shape==='needles'){
      steps(42,57,h,6,h*.32,-16)
      steps(49,41,h*.79,5,h*.32,22,5,1,0x9c8798)
      steps(42,57,h+21,4,h,-16,0,.38)
      steps(8,8,h+52,0,h+21,-16,0,.23)
      steps(8,8,h*.79+20,10,h*.79,28)
    }else if(shape==='needle'){
      steps(53,56,h*.79,4,h*.32)
      steps(37,44,h,4,h*.79)
      steps(39,46,h+32,4,h,0,0,.19)
      steps(6,6,h+62,0,h+31,0,0,.22)
    }else if(shape==='garden'){
      steps(68,59,h*.53,5,h*.32)
      steps(56,51,h*.88,4,h*.53)
      steps(35,43,h,6,h*.88)
      steps(38,45,h+8,4,h,0,0,.6)
      steps(24,25,h+27,6,h+8,0,0,.19)
    }else{
      steps(63,49,h,5,h*.32)
      steps(74,61,h+28,4,h,0,0,.2)
    }
  }

  // The old generating station sits between the two street grids.
  // The twin stacks clear the turbine sheds and the newer flats.
  const brick=0xac5743, iron=0x493349
  add(2920,79,72,135,68,brick,2,.03)
  add(2920,79,54,94,81,iron,10,.03,68)
  for(const z of [46,112]){
    add(2920,z,18,18,174,iron,0,.03,81,.57)
    add(2920,z,13,13,180,0xdba470,0,.03,174)
  }
  add(2851,98,45,104,42,0xc68352,3,.03)
  add(2772,126,71,109,24,0x9c685f,2,.03)
  add(3036,202,94,56,66,iron,2,.22)
  add(3022,287,117,51,45,brick,2,.22)
  add(2881,-64,90,78,27,0x875673,2,.03)

  // Apartment slabs following the sidings. The lift cores break
  // the long roof lines and face the same way on each street.
  const slab=(x,z,h,a,color)=>{
    add(x,z,36,68,h,color,8,a)
    add(x+4,z,18,27,h+9,iron,10,a,h)
  }
  const low=[68,113,95],high=[133,159,111]
  for(let j=0;j<3;j++){
    slab(2809-19*j,274+123*j,low[j],-.16,0x58758f)
    slab(2886-19*j,287+123*j,high[j],-.16,0x9ab7b3)
  }
  slab(2731,677,91,-.16,0x58758f)
  for(let j=0;j<3;j++)slab(2726+j*94,1087+j*26,76+24*j,-.27,0x7398a7)

  // Two brick courts to the south with lower wings facing the gardens.
  for(const [x,z,h] of [[-2978,1252,105],[-2901,1234,146],[-2764,1202,127],[-2687,1184,84]]){
    slab(x,z,h,.23,brick)
    add(x+18,z+77,54,42,h*.68,0xd49e72,1,.23)
  }

  // Glass offices over the old stone halls beyond the civic towers.
  for(const [x,z,h] of [[-562,3182,89],[-434,3151,172],[-306,3120,117]]){
    add(x,z,83,61,h*.46,0x4d6882,3,.238)
    add(x,z,47,49,h,0x548b9d,6,.238,h*.46)
    add(x+8,z,24,43,h+9,0x628198,4,.238,h)
  }

  // Clerestories running across the turbine sheds. Low houses and
  // the brick boiler room step down towards the water.
  for(const z of [84,111,138,165])add(2772,z,62,21,37,iron,2,.03,24,.51)
  add(2851,87,31,71,59,brick,3,.03,42)
  add(2851,87,32,72,66,iron,0,.03,59,.76)
  add(3036,202,78,37,78,0x6b5e73,2,.22,66,.62)
  add(2987,293,27,20,61,iron,10,.22,45)
  add(3042,282,52,36,52,0x75657c,2,.22,45,.71)
  add(2871,-62,31,52,46,brick,3,.03,27)
  add(2871,-62,33,54,53,iron,0,.03,46,.57)

  // A stepped municipal exchange at the edge of the old grid.
  const copper=0x528988,sand=0xe4a979
  add(3221,-15,68,91,83,brick,3,-.24)
  add(3221,-15,57,65,118,sand,4,-.24,83)
  add(3224,-27,44,30,157,copper,6,-.24,118)
  add(3224,-27,46,32,162,iron,0,-.24,157)
  add(3224,-27,26,19,178,sand,4,-.24,162)
  add(3224,-27,27,20,184,copper,0,-.24,178,.57)
  add(3224,-27,4,4,208,iron,0,-.24,184,.23)
  add(3218,3,47,21,133,brick,4,-.24,118)

  // Glass offices along Court Avenue.
  add(3178,344,47,41,152,0x58758f,7,-.29)
  add(3178,344,32,33,164,copper,6,-.29,152,.68)
  add(3170.3,369.9,23,12,171,iron,4,-.29)
  add(3170.3,369.9,18,9,179,sand,0,-.29,171,.45)
  add(3458,562,47,56,164,0x517d92,6,-.33)
  add(3458,562,47,56,169,copper,0,-.33,164)
  add(3461,551,36,26,182,0x7e95a4,6,-.33,169,.83)
  add(3461,551,26,17,189,iron,10,-.33,182)

  // A narrow radio building above the flats. The two masts rise
  // from the recessed plant floor behind the limestone parapet.
  add(3367,57,47,53,104,brick,3,-.23)
  add(3367,57,38,44,172,0x638296,5,-.23,104)
  add(3367,57,40,46,176,sand,0,-.23,172)
  add(3367,57,28,31,186,iron,10,-.23,176)
  for(const z of [46,67])add(3367,z,4,4,204,iron,0,-.23,186,.29)

  // Lift houses and projecting end bays on the long housing blocks.
  for(let j=0;j<3;j++){
    const x=2886-19*j,z=287+123*j,h=high[j]
    add(x-23,z-18,13,24,h-19,brick,4,-.16)
    add(x-23,z-18,14,25,h-7,iron,0,-.16,h-19,.69)
    add(x-7,z+23,15,16,h+18,sand,3,-.16,h)
    add(x-7,z+23,16,17,h+26,copper,0,-.16,h+18,.52)
  }
}
