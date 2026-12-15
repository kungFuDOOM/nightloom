import {FrontSide} from 'three'
import {Batch} from '../../batch.js'
import {facades} from '../sites.js'
import {plate,ledge,ink,metal,steel,stone} from '../dye/architecture.js'
import {prints} from './glazing/print.js'
import {opening,windowBay,shutter,light,service,bills,swatches,grate,pavement,stripes,cover,conduit} from './glazing/fittings.js'

const marine=metal(0x297871), ruby=metal(0xa84248)
const gold=0xffac56, ice=0x75f6ed

function paint({prints,uv},name,x,y,w,h,glow=.145,z=.028) {
  plate(prints,x,y,z,w,h,{kind:'brick',glow},uv[name])
}

function printshop(wall) {
  // The first sight of the diving bird is almost head-on from the viaduct.
  wall('Wide awake','-z',q=>{
    const {b}=q
    paint(q,'bird',-8.94,.545,7.79,4.21)
    service(q,-4.382,4.7)
    shutter(q,-.938,4.667,1)
    light(q,-.938,3.56,2.14,ice)
    bills(q,3.091)
    opening(q,5.25,1)
    windowBay(q,8.602,4.133,3,false)
    swatches(q,8.88,4.728,5,4)
    pavement(q,-13,13,26)
    grate(q,-3.34,1.37)
    ledge(b,-8.917,.111,.107,7.857,.184,steel)
  })
  wall('Wide awake','+x',q=>{
    const {b}=q
    service(q,8.29,7.41)
    windowBay(q,4.17,5.89,4,true)
    light(q,4.11,3.51,1.78,gold,1.37)
    opening(q,-.17,4)
    service(q,-1.722,4.37)
    shutter(q,-5.09,4.47,0)
    paint(q,'dip',-5.09,.436,4.091,1.933,.115,.092)
    ledge(b,4.083,3.797,.134,5.53,.759,marine)
    paint(q,'trade',4.083,3.84,5.268,.661,.28,.142)
    pavement(q,-8.71,8.71,32)
    grate(q,-.86,1.469)
    cover(q,2.218,2.07)
  })
  wall('Little pool','-x',q=>{
    swatches(q,-1.07,4.022,8)
    windowBay(q,-1.41,5.36,3,false)
    opening(q,3.313,3,ruby)
    service(q,-4.727,4.52)
    pavement(q,-5.26,5.25,73)
  })
  wall('The sparrows','-x',q=>{
    const {b}=q
    opening(q,-4.708,1,ruby)
    light(q,-4.71,3.123,1.106,ice,1.19)
    service(q,-3.011,8.57)
    windowBay(q,-.268,3.893,2,true)
    swatches(q,3.08,4.21,7,5)
    bills(q,3.03,.647)
    ledge(b,1.671,.174,.124,8.627,.375,stone(0x664855))
    pavement(q,-6.48,6.48,58)
    grate(q,4.23,1.142)
  })
  wall('Wide awake','+z',q=>{
    swatches(q,11.96,3.44,2,3)
    const {b}=q
    for(let i=0;i<4;i++)ledge(b,11.96,.04+i*.39,.112,1.847,.332,i%2?marine:steel)
  })
  wall('Barley','+x',q=>{
    opening(q,-2.517,2)
    service(q,3.636,4.59)
    windowBay(q,.787,4.108,3,false)
    light(q,.787,3.474,1.322,gold)
    pavement(q,-4.106,4.089,53,true)
  })
  // Existing mill doorways sit at sidewalk height above this yard.
  for(const [id,dir,w,doors] of [
    ['The dye works','-x',9.4,[-6.03,2.18]],['Carbon','+x',12,[-7.4,6.3]],
    ['Carbon','+z',12.5,[-7.4,6.3]],['January','-x',5.55,[2.67]]
  ])wall(id,dir,q=>{
    const {b}=q
    ledge(b,0,0,.061,w*2,.181,ink)
    for(const x of doors)ledge(b,x,0,.472,1.912,.151,steel)
    if(dir==='+x') {
      light(q,-7.4,3.087,1.231,gold,1.27)
      service(q,8.38,4.15)
      bills(q,-5.363)
      conduit(q,.098,3.631,8.831)
      cover(q,-1.21,4.36)
    } else if(id==='The dye works') {
      service(q,.484,4.133)
      service(q,-8.171,4.133)
      light(q,2.18,3.154,1.426,ice,1.53)
      swatches(q,-2.317,4.066,6,1)
      bills(q,4.17)
    }
    pavement(q,-w,w,32+w,true)
    grate(q,doors[0]+.64,1.723)
  })
}

function recordshop(wall) {
  wall('Side B','-z',q=>{
    paint(q,'cat',.581,.426,10.101,4.237,.204)
    service(q,6.419,6.13)
    opening(q,8.337,1,ruby)
    bills(q,10.421)
    light(q,8.338,3.243,1.337,gold,1.33)
    shutter(q,-8.299,4.643,3,ruby)
    light(q,-8.292,3.597,2.156,ice)
    pavement(q,-11.658,11.661,736)
    grate(q,5.992,1.322)
  })
  wall('Glazing','+z',q=>{
    cover(q,3.22,4.81)
    windowBay(q,-5.144,6.559,4,true)
    opening(q,-.402,4)
    light(q,-2.213,3.531,2.138,ice,1.46)
    service(q,1.414,4.147)
    bills(q,2.815,1.33)
    shutter(q,7.091,5.107,6)
    paint(q,'dip',7.091,.559,4.371,1.939,.126,.095)
    pavement(q,-10.96,10.97,857,true)
    grate(q,-1.121,1.339)
  })
  wall('Hot rods','-z',q=>{
    const {b}=q
    shutter(q,-2.842,4.719,4,ruby)
    shutter(q,2.842,4.719,5,ruby)
    for(const x of [-2.842,2.842])stripes(q,x,5.162)
    for(const x of [-6.09,6.094])service(q,x,4.36)
    ledge(b,0,3.414,.151,6.607,1.177,ink)
    paint(q,'speed',0,3.436,6.498,1.131,.31,.165)
    light(q,0,3.146,.641,gold,1.71)
    for(const x of [-4.644,4.644])light(q,x,3.641,1.618,gold)
    grate(q,0,1.79)
    pavement(q,-6.648,6.658,760)
  })
  wall('Side B','+x',q=>{
    bills(q,6.073,1.433)
    service(q,7.874,4.632)
    windowBay(q,9.951,3.104,2,true)
    pavement(q,4.71,12.445,339)
  })
  wall('Sullivan','-z',q=>{
    opening(q,7.48,5)
    windowBay(q,3.756,4.835,3,true)
    service(q,.371,4.318)
    windowBay(q,-4.238,7.104,4,false)
    light(q,7.477,3.195,1.077,gold)
    pavement(q,-9.338,9.339,866)
    grate(q,5.778,1.481)
  })
  wall('Sullivan','-x',q=>{
    opening(q,-9.711,3,ruby)
    service(q,-6.843,4.194)
    plate(q.art,-7.886,1.386,.031,.719,1.245,{kind:'paper'},q.tiles.cards[2])
    pavement(q,-11.51,-5.6,742)
  })
  wall('Gusset','+z',q=>{
    opening(q,-13.179,1,ruby)
    bills(q,-11.011,.941)
    service(q,-9.22,4.067)
    shutter(q,-5.107,5.263,2,ruby)
    light(q,-5.114,3.668,2.32,0xff6868)
    windowBay(q,2.134,6.134,4,false)
    service(q,6.469,4.047)
    opening(q,8.082,7)
    windowBay(q,11.94,4.818,3,true)
    pavement(q,-15.447,15.47,847,true)
    grate(q,-1.21,1.334)
    grate(q,10.24,1.833)
  })
  wall('Glazing','+x',q=>{
    service(q,-7.114,4.033)
    opening(q,-5.344,2)
    windowBay(q,1.581,7.21,5,false)
    bills(q,7.981)
    pavement(q,-10.432,10.451,588)
  })
  wall('Gusset','-x',q=>{
    shutter(q,.657,4.16,0)
    service(q,8.931,4.035)
    conduit(q,-6.384,2.215,8.32)
    light(q,-3.41,2.746,1.299,gold,1.06)
    grate(q,-2.67,1.434)
    pavement(q,-11.377,11.37,552)
  })
}

export function glazing(b,list,parts,kit,ctx) {
  const dye=list.some(r=>r.id==='The dye works')
  if(!dye&&!list.some(r=>r.id==='Side B'))return
  const uv=kit.courtPrints??=prints(ctx.low)
  const paper=new Batch(),breaks=[]
  const {art,glass,atlas,storefronts}=kit
  function wall(id,dir,draw) {
    const r=list.find(r=>r.id===id)
    const {x:X,z:Z,yaw,nx,nz}=facades(r,list).find(f=>f.dir===dir)
    const layers=[b,art,glass,paper]
    for(const layer of layers)layer.push(X,-19.2,Z,yaw)
    draw({b,ctx,art,glass,atlas,prints:paper,uv,tiles:storefronts.tiles,X,Z,nx,nz})
    for(const layer of layers)layer.pop()
    parts.push(b.indexCount)
    kit.panes.push(glass.indexCount)
    breaks.push(paper.indexCount)
  }
  if(dye)printshop(wall)
  else recordshop(wall)
  const mesh=paper.build(ctx,{name:dye?'Dye samples':'Record pressing',map:uv.map,shadow:false,
    side:FrontSide,transparent:true,alphaTest:.055,depthWrite:false})
  kit.watch(mesh,[[80,0]],breaks)
}
