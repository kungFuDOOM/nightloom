import { Batch, rng } from '../batch.js'
import { face, iron, pick } from './hall.js'
import { region } from './lettering.js'

const grade=-19.05
const tar={color:0x302837,kind:'asphalt'}
const paint={color:0xe5ac5b,kind:'paint',ao:.75}
const steel={color:0x67606a,kind:'iron'}
const wood={color:0xad795b,kind:'wood'}
const timber={color:0x745452,kind:'wood'}

function patch(b,x,z,y,w,d,tint){
  b.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],tint)
}

function wet(b,rnd,x,z,w,d) {
  const tone=pick(rnd,[0x595678,0x604b64,0x6b5c76])
  const tint={kind:'glass',color:tone,ao:.77}
  let first,last
  for(let i=0;i<=17;i++){
    const a=2*Math.PI*i/17
    const r=(.72+.28*rnd())
    const edge=i<17?[x+w*r*Math.sin(a),.008,z+d*r*Math.cos(a)]:first
    if(i===0) first=edge
    else b.tri(last,edge,[x,.008,z],tint)
    last=edge
  }
  for(let j=0;j<17;j++){
    const v=z+(rnd()-.5)*1.35*d, u=x+(rnd()-.5)*.93*w
    const glint=pick(rnd,[0xac8e91,0x968193,0x8c7793,0x674963])
    b.tri([u,.011,v],[u+.071,.011,v+.018],[u+.07+rnd()*.37,.011,v],{color:glint,kind:'glass'})
  }
}

function channel(b,rnd,length) {
  patch(b,length/2,.276,.006,length,.55,tar)
  patch(b,length/2,.642,.006,length,.184,steel)
  for(let x=.01;x<length-.24;x+=1.17){
    const width=Math.min(length-x,1.153)
    b.box(x+width/2,.022,.628,width,.038,.195,
      {kind:'stone',color:pick(rnd,[0x867278,0x796267,0x665b68])})
    if(rnd()<.27){
      b.box(x+width/2,.027,.651,width,.038,.16,paint)
      for(let i=0;i<6;i++) {
        patch(b,x+rnd()*width,.62+rnd()*.08,.05,.018+rnd()*.053,.038,tar)
      }
    }
  }
  for(let x=2.1;x<length-1.35;x+=8.2) {
    patch(b,x,.96,.011,.765,.413,iron)
    for(let i=-5;i<=5;i++) patch(b,x+i*.065,.96,.015,.018,.373,steel)
    patch(b,x,.96,.019,.742,.042,steel)
    if(rnd()<.54) wet(b,rnd,x+1.28,1.35,.86,.414)
  }
  for(let j=0;j<length*.83;j++){
    const x=1+(length-2)*rnd(),z=.27+rnd()**2*1.68
    b.tri([x,.022,z],[x+.042,.031,z+.18],[x+.108,.021,z+.023],
      {color:pick(rnd,[0xe4b987,0xbb774b,0xe6bcc3,0x835650]),kind:'paper'})
  }
}

function pallet(b,x,y,z,cargo) {
  for(const dx of [-.48,0,.48]){
    b.box(x+dx,y+.07,z,.102,.101,1.055,timber)
  }
  for(let i=-3;i<=3;i++){
    b.box(x,y+.134,z+.16*i,1.14,.042,.115,wood)
    if(i%2===0)b.box(x,y+.021,z+.16*i,1.14,.042,.126,wood)
  }
  if(!cargo)return
  const h=.846
  b.box(x,y+.155+h*.5,z,.97,h,.92,{kind:'paper',color:0xab8a77})
  for(const u of [-.364,.328]){
    b.box(x+u,y+.154+h*.5,z,.047,h+.012,.938,iron)
  }
  for(let i=1;i<5;i++){
    face(b,x,y+.144+i*.171,.965,.017,z+.465,timber)
  }
  face(b,x,y+.61,.179,.224,z+.471,0xd9d1b6)
  for(let j=0;j<6;j++) face(b,x+.006,y+.635+.018*j,.08+.008*j,.009,z+.477,iron)
}

function skip(b,rnd) {
  const tint={color:pick(rnd,[0x416369,0x684759,0x60635f]),kind:'paint'}
  const w=2.135, h=1.156, d=1.228
  b.box(0,h/2+.147,0,w,h,d,tint)
  b.box(0,.233,0,w+.069,.127,d+.042,iron)
  for(let i=-1;i<=1;i++){
    b.box(.79*i,h*.5+.137,d*.5,.081,h,.058,tint)
  }
  for(const s of [-1,1]){
    b.box(s*.55,1.338,0,1.074,.089,1.31,iron)
    for(let i=-2;i<=2;i++)b.box(.551*s+.18*i,1.4,0,.057,.053,1.29,0x3f3c45)
    b.box(s*1.095,.934,0,.14,.19,.905,tint)
    b.box(s*1.098,.934,.458,.126,.16,.068,iron)
    for(const t of [-1,1]) b.rod([s*.812,.111,t*.435],[s*.917,.111,t*.435],.113,iron,8)
    face(b,s*.914,1.11,.174,.064,d*.5+.015,paint)
  }
  face(b,-.389,.793,.378,.243,.638,0xb8a481)
  for(let i=0;i<5;i++) face(b,-.416,.848+i*.031,.24,.014,.641,iron)
}

function truck(b) {
  const enamel={kind:'paint',color:0x9b5148}
  for(const x of [-.334,.334]){
    b.rod([x,.122,-.352],[x,.95,-.352],.027,enamel,6)
    for(const z of [-.351,.351]) b.rod([x-.049,.09,z],[x+.049,.09,z],.093,iron,7)
  }
  b.box(0,.96,-.352,.7,.047,.042,enamel)
  b.box(0,.202,0,.78,.066,1.12,enamel)
  b.box(0,.414,.161,.58,.356,.433,{color:0xa08161,kind:'paper'})
  face(b,0,.237,.067,.349,.387,wood)
}

function bollard(b,x) {
  b.rod([x,.05,0],[x,.874,0],.083,paint,8)
  b.rod([x,.721,0],[x,.816,0],.086,iron,8)
  b.box(x,.036,0,.258,.065,.258,iron)
}

function packages(ctx,b,tags,rnd) {
  // Broad approach from the western street, and clear running channels
  // through both narrower arms.
  for(const [x,z,turn,prop] of [
    [-11.8,-7.93,0,'skip'],[-9.83,-7.86,0,'stack'],[6.5,-7.94,0,'bale'],
    [8.03,-7.91,0,'cart'],[-5.3,.82,2,'stack'],[11.68,.89,2,'skip'],
    [20.88,-25.1,-1,'skip'],[17.05,-14,1,'bale'],[17.05,-12.56,1,'stack'],
    [20.94,-5.6,-1,'stack'],[20.96,4.35,-1,'bale'],[17.08,18.32,1,'skip']
  ]) {
    const yaw=turn*Math.PI*.5
    const [w,h,d]=prop==='skip'?[2.32,1.4,1.32]:prop==='cart'?[.75,.96,1.1]:[1.15,prop==='bale'?1:.62,1.06]
    ctx.solid(x,grade+h/2,z,Math.abs(turn)===1?d:w,h,Math.abs(turn)===1?w:d,{tag:'freight',grip:false})
    ctx.contact(x,grade,z,w*1.04,d*1.14,.62,yaw)
    b.push(x,0,z,yaw)
    patch(b,0,0,.023,w+.14,d+.12,{color:0x272333,kind:'tar'})
    if(prop==='skip'){
      skip(b,rnd)
      tags.push(x,grade,z,yaw)
      face(tags,.414,.482,1.06,.366,.66,{color:0xc9a986,kind:'paint'},region(rnd()<.5?'seed':'ink'))
      tags.pop()
    } else if(prop==='stack'){
      for(let j=0;j<4;j++){
        b.push(0,.155*j,0,(rnd()-.5)*.21)
        pallet(b,0,0,0,false)
        b.pop()
      }
    } else if(prop==='bale') pallet(b,0,0,0,true)
    else truck(b)
    b.pop()
  }
  for(const [x,z] of [[-14.86,-7.53],[-14.86,.61],[14.86,-7.52],[14.84,.55],[17.16,23.96],[20.88,23.96]]){
    b.push(x,0,z)
    bollard(b,0)
    b.pop()
    ctx.disc(x,grade+.45,z,.11,.9)
  }
}

export function yard(ctx,tags) {
  const b=new Batch(),rnd=rng(43669)
  b.push(0,grade,0)
  for(const [x,z,w,d] of [[0,-3.5,32,11],[19,-2,6,54]]) {
    b.box(x,-.094,z,w,.188,d,{color:0x534758,kind:'asphalt',ao:.74})
    ctx.solid(x,grade-.094,z,w,.188,d,{tag:'sidewalk',grip:false})
  }
  for(const [x,z,turn,length] of [
    [-16,-9,0,32],[16,2,2,32],[16,-9,1,20],[16,25,1,23],[22,-29,-1,54]
  ]){
    b.push(x,0,z,turn*Math.PI*.5)
    channel(b,rnd,length)
    b.pop()
  }
  for(let i=-3;i<=3;i++){
    const z=i*7-.45
    patch(b,18.93,z,.004,1.92,3.08,{color:0x473a50,kind:'asphalt',ao:.78})
  }
  for(const [x,z,w,d] of [[-8,-1.09,4.7,1.23],[5,-6.6,2.58,.65],[11.09,-2.2,3.63,.64],
    [17.62,-15,.61,2.31],[20.37,11,.59,1.76],[20.43,-23,.44,1.42]]){
    wet(b,rnd,x,z,w,d)
  }
  packages(ctx,b,tags,rnd)
  b.pop()
  // Utility lamps over the mill doors, well below the roof plane.
  ctx.light(-11.41,-15.27,-8.35,5.65,0xffa872,1.73)
  ctx.light(0,-15.27,1.35,5.9,0xffab85,1.84)
  ctx.light(21.35,-15.27,-5.14,5.65,0x7dd1ef,1.72)
  ctx.light(21.35,-15.27,-14.56,4.87,0xffac74,1.58)
  return b.build(ctx,{name:'Foundry • loading yard'})
}
