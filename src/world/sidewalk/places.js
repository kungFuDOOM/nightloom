import { rng } from '../batch.js'

// The position of a park path is authored alongside its planting and
// furniture. Fillet the corners, then measure real walking distance.
function circuit(loop) {
  const data=[], n=loop.length
  let length=0,x0,z0
  function add(x,z){
    if(data.length)length+=Math.hypot(x-x0,z-z0)
    data.push(length,x,z,0,0,-.743,.743)
    x0=x
    z0=z
  }
  const corners=loop.map(([x,z],i)=>{
    const [a,b]=loop[(i+n-1)%n],[c,d]=loop[(i+1)%n]
    const h=Math.hypot(a-x,b-z),w=Math.hypot(c-x,d-z)
    const r=Math.min(1.68,h*.29,w*.29)
    return {x,z,a:x+(a-x)*r/h,b:z+(b-z)*r/h,c:x+(c-x)*r/w,d:z+(d-z)*r/w}
  })
  for(let i=0;i<n;i++){
    const {a,b,c,d,x,z}=corners[i],next=corners[(i+1)%n]
    for(let j=0;j<8;j++){
      const t=j/8,s=1-t
      add(a*s*s+2*s*t*x+c*t*t,b*s*s+2*s*t*z+d*t*t)
    }
    const m=Math.ceil(Math.hypot(c-next.a,d-next.b))
    for(let j=0;j<m;j++)add(c+(next.a-c)*j/m,d+(next.b-d)*j/m)
  }
  length+=Math.hypot(data[1]-x0,data[2]-z0)
  for(let i=0;i<data.length;i+=7){
    const a=(i+data.length-7)%data.length,b=(i+7)%data.length
    const x=data[b+1]-data[a+1],z=data[b+2]-data[a+2],h=Math.hypot(x,z)
    data[i+3]=-z/h
    data[i+4]=x/h
  }
  return {path:new Float32Array(data),length}
}

const bench=[14,2,18,20,11,6,17,23]
const talking=[11,13,7,9,8,17,4,0]

function park(a,build,random,pick) {
  const {x,y,z,yaw=0,role,seatHeight=.46,loop,spacing=.67,count=1}=a
  if(loop){
    const route=circuit(loop),run=role==='jog',base=route.length*random()
    const speed=run?2.494:1.14
    for(let i=0;i<count;i++){
      const design=run?(i%2?19:16):pick(talking)
      const p=build(design,run?'jog':'walk',0,0,0)
      p.y=y
      p.dir=1
      p.route=route
      p.speed=speed
      p.offset=base+i*route.length/count
      p.stride=run?1.917+.077*random():1.178+.121*random()
    }
  }else if(role==='newsstand'){
    const p=build(pick([11,15,22,23,24,25]),'cart',x,z,yaw)
    p.y=y
  }else if(role==='busker'){
    const p=build(x<0||x===584?26:27,role,x,z,yaw)
    p.y=y
    p.minZ=a.minZ
    p.maxZ=a.maxZ
  }else if(role==='piano'){
    const p=build(pick([11,23,24,25]),role,x,z,yaw)
    p.y=y
    p.seatHeight=seatHeight
  }else if(role==='florist'){
    const p=build(21,'wait',x,z,yaw)
    p.y=y
  }else if(role==='line'){
    const callers=a.island?[28,29,30,32,33,0,2,4,7,17,24]:[0,2,4,7,17,24]
    for(let j=0;j<count;j++){
      const d=(j-(count-1)*.5)*.97, side=j%2?-1:1
      const paired=j%2===1||j+1<count
      const design=callers.splice(Math.floor(random()*callers.length),1)[0]??pick(talking)
      const turn=paired?side*(.707+random()*.464):-.446+.516*random()
      const p=build(design,paired?'talk':'wait',x+d*Math.cos(yaw),z-d*Math.sin(yaw),yaw+turn,side)
      p.y=y
      if(paired){
        p.partner=side*(Math.PI/2-Math.abs(turn))
        p.conversation=x*.76+z*.845+Math.floor(j*.5)*2.19
        p.habit=Math.floor(p.seed*5)%4
      }
    }
  }else if(role==='football'){
    const p=build(a.design??16,role,x,z,yaw,a.side??1)
    p.y=y
  }else if(role==='spectators'){
    const party=[11,19,9,16,23,24,25]
    const first=Math.floor(random()*6)
    for(let j=0;j<count;j++){
      const u=(j-(count-1)*.5)*spacing
      const design=party.splice(Math.floor(random()*party.length),1)[0]??pick(talking)
      const p=build(design,'watch',x+u*Math.cos(yaw),z-u*Math.sin(yaw),yaw,j%2?-1:1)
      p.y=y
      p.seatHeight=seatHeight
      p.posture=(first+j)%6
      p.conversation=(x+z)*.524+Math.floor(j*.5)*2.931
    }
  }else{
    const seated=role==='sit'
    const p=build(pick(seated?bench:talking),role,x,z,yaw,random()<.5?-1:1)
    p.y=y
    if(seated)p.seatHeight=seatHeight
  }
}

export function furnish(g,build){
  const {k,j,island}=g.S,random=rng((island?622872:8747)+k*7723+j*5572)
  const pick=a=>a[Math.floor(random()*a.length)]
  for(const [x,y,z,yaw] of g.carts){
    const woman=random()>.52&&g.S.outer
    const s=Math.sin(yaw),c=Math.cos(yaw)
    const p=build(woman?22:15,'cart',x+.17*c+.813*s,z-.17*s+.813*c,yaw+Math.PI)
    p.y=y
  }
  for(const [x,y,z,yaw,h] of g.benches){
    if(random()<(island?.219:.384))continue
    const p=build(pick(bench),'sit',x,z,yaw)
    p.y=y
    p.seatHeight=h
  }
  // Four chairs per terrace, two to a table. Keep regulars distinct
  // and leave room for the ceramic cup served at the first table.
  const diners=new Set()
  for(let i=0;i<g.cafe.length;i+=2){
    const service=i%4===0
    if(service)diners.clear()
    const occupied=random()
    if(occupied<.181)continue
    const pair=occupied>.411
    const n=pair?2:1,alone=Number(!pair&&random()<.5&&i+1<g.cafe.length)
    for(let j=0;j<n&&i+j<g.cafe.length;j++){
      const [x,y,z,yaw,h]=g.cafe[i+j+alone]
      const choices=pair?
        (j?[9,11,23,24,25]:service?[24,16,25,11]:[7,17,18]):
        (service?[2,6,14,20]:[7,17,18,6])
      const fresh=choices.filter(id=>!diners.has(id))
      const design=pick(fresh.length?fresh:choices)
      diners.add(design)
      if(design===6)diners.add(18)
      if(design===20||design===2)diners.add(17)
      const p=build(design,'cafe',x,z,yaw,j?1:-1)
      p.y=y
      p.seatHeight=h
      p.pair=pair
    }
  }
  for(const scene of g.park)park(island?{...scene,island:true}:scene,build,random,pick)
  const waiting=[2,3,4,5,7,10,14,17,20,21,23,24,25]
  for(const {x,y,z,yaw,minZ,maxZ} of g.platform){
    const design=waiting.splice(Math.floor(random()*waiting.length),1)[0]??pick(talking)
    const p=build(design,'wait',x,z,yaw,random()>.5?-1:1)
    p.y=y
    p.minZ=minZ
    p.maxZ=maxZ
    p.anchor={x,z}
    p.dir=1
    p.nx=1
    p.nz=0
    p.inner=-.52
    p.outer=.52
    for(const q of g.platform){
      if(Math.abs(q.z-z)>.8)continue
      if(q.x<x)p.inner=Math.max(p.inner,Math.min(0,(q.x-x+.74)*.5))
      if(q.x>x)p.outer=Math.min(p.outer,Math.max(0,(q.x-x-.74)*.5))
    }
  }
}
