import {Block} from '../borough/plan.js'
import {bulkhead} from './bulkheads.js'

// Beyond the esplanades, a last row of addresses keeps the shopfronts,
// chimney line and street rhythm running right into the painted distance.
// The outer wings line the gaps between successive groups of towers.
const ridge=[152,209,185,169,224,160,187,124,182,154,73,41,53,119,190,174,147,203]
const south=[36,93,136,188,226,163]
const north=[43,81,119,154,173,225]
const house=['mill','arc','home','stack','suite','deco','office','glass']
const brick=[0xa1645d,0xb2816d,0x884950,0xb47a61,0xdbb694,0x694457,0xb68677,0x946553]
const marble=[0xa98485,0xb59582,0x8d818b,0x8a8f96,0x668591,0xc4a09b,0xab9289,0x82778a]
const iron={kind:'iron',color:0x39425a}
const enamel={kind:'zinc',color:0x345661}
const gold={kind:'paint',color:0xc68c48}
const lamp={kind:'light',color:0xffc679,glow:-1.2}
const glass={kind:'glass',color:0x273453}
const stone={kind:'stone',color:0x96837a}

// After the rail the avenues cross a delivery street with coach lamps.
// Mark the far end of each turning with a small van, bronze lanterns and a
// length of overhead cable. Keep this detail in the last streaming band.
function depot(p,x,z,yaw,length,left=5,right=5) {
  const shade={kind:'paint',color:[0x8c3740,0xcfa056,0x376775,0x7e87a2][p.seed%4]}
  p.draw(164,b=>{
    b.push(x,0,z,yaw)
    for(const side of [-1,1]){
      const v=side*9
      const depth=side===1?right:left
      b.box(length*.5,-19.135,side*(7+.5*depth),length,.13,depth,stone)
      b.box(length*.5,-19.089,v-side*1.9,length,.107,.24,iron)
      for(const u of [8,length-19]){
        b.box(u,-16.41,v,.16,5.31,.16,iron)
        b.box(u,-18.7,v,.34,.81,.34,iron)
        b.box(u,-13.77,v-side*.63,.21,.18,1.59,iron)
        b.box(u,-13.91,v-side*1.2,.42,.16,.56,lamp)
        b.box(u,-14.52,v+side*.07,.48,1.23,.13,shade)
      }
    }
    for(const u of [8,length-19]){
      b.beam([u,-13.6,9],[u,-14.2,0],.06,.06,iron)
      b.beam([u,-14.2,0],[u,-13.6,-9],.06,.06,iron)
    }
    if(p.seed%3!==1){
      b.push(17+p.seed%14,-19.2,5.26)
      b.box(0,.36,0,5.3,.43,1.93,iron)
      b.box(-.85,1.52,0,3.81,1.98,2.04,shade)
      b.box(1.87,1.02,0,1.58,1.42,1.94,shade)
      b.box(2.02,1.49,0,1.33,.62,1.97,glass)
      b.box(1.87,1.92,0,1.67,.15,2,stone)
      for(const s of [-1,1]){
        for(const t of [-1,1])b.box(1.91*s,.34,.94*t,.81,.71,.26,iron)
        b.box(-.85,1.53,s*1.03,3.81,.23,.038,gold)
        b.box(2.69,.78,s*.67,.034,.19,.42,lamp)
      }
      b.pop()
    }
    b.pop()
  })
}

function address(p,side,peak){
  const r=p.random
  // Work along the curb, with depth pointing away from it. The two
  // return avenues inherit these details on the faces toward the park.
  const w=side===0?p.width:p.depth,d=side===0?p.depth:p.width
  const plot=(l,a,t,b,y,type,tone,base=-19.25)=>{
    const q=!side?[l,d-b,t,d-a]:side<0?[d-b,l,d-a,t]:[a,l,b,t]
    return p.mass(...q,y,type,tone,{base,ledge:false,shop:base< -19})
  }
  const depth=d*(.41+.11*r()), slots=2+Math.floor(r()*3)
  let start=0
  for(let j=0;j<slots;j++){
    const end=j===slots-1?w:w*(j+.68+.42*r())/slots
    const top=Math.min(peak*.62,9+54*r()**1.35)
    const set=r()<.6?.55:r()*3+.28, color=brick[Math.floor(8*r())]
    const m=plot(start,set,end,depth-.32,top,house[Math.floor(r()*4)],color)
    p.solid(m.x,top+1.3,m.z,3.8,2.6,5.23,{tag:'building'})
    for(const s of [-1,1]) p.solid(m.x+s*.63,top+3.32,m.z,.4,1.5,.55,{tag:'prop',grip:false,roof:false})
    bulkhead(p,m,side)
    start=end
  }
  const plinth=7+r()*.27*peak
  const metal=marble[Math.floor(r()*8)]
  const type=house[4+Math.floor(r()*4)]
  const l=w*r()*.17,t=w*(.79+.18*r())
  plot(l,depth,t,d,plinth,'office',metal)
  const cut=(t-l)*(.05+r()*.14)
  const a=depth+3, b=d-2
  const y=peak*(.65+.21*r())
  plot(l+cut,a,t-cut,b,y,type,metal,plinth)
  const wind=r()<.5
  const last=plot(l+cut+(wind?2:6),a+3,t-cut-(wind?6:2),b-2,peak,type,metal,y)
  if(peak>64){
    const ox=last.x+(r()-.5)*last.w*.34
    const core=plot(l+cut+8,a+5,t-cut-7,b-4,peak+4,'blank',metal,peak)
    p.draw(Infinity,b=>{
      b.quad([ox-.31,peak,core.z],[ox+.31,peak,core.z],
        [ox+.12,peak+13,core.z],[ox-.12,peak+13,core.z],enamel)
    })
  }
}

export function* terraces(ctx){
  for(let n=0;n<=6;n++)for(let k=-1;k<=16;k++){
    if(n<6&&k>=0&&k<16)continue
    const side=k<0?-1:k>15?1:0
    const width=side?96:94,depth=72
    const x=side<0?-1044:side>0?972:-920+118*k
    const z=n===6?-1355:-775-96*n
    const p=new Block(ctx,k+1,n,'terrace',{x,z,width,depth,seed:0x675af+(k+6)*4969+(n+4)*12983})
    const shapes=p.shapes
    p.shapes=(x,y,z,w,h,d,o)=>shapes(x,y,z,w,h,d,{...o,grip:false})
    // The lower streets continue on the two returns. Their visitors
    // and lights belong to the public promenade in front of the rail.
    p.parkLife=null
    p.lamp=null
    address(p,side,n===6?ridge[k+1]:side<0?south[n]:north[n])
    for(const m of p.masses)for(const f of m.faces)if(!f.street)f.shop=false
    if(side)depot(p,0,84,0,width,5,n===6?9:5)
    if(n===6&&k>=0)depot(p,k===16?-16:-12,72,Math.PI*.5,depth,k===0?9:5,k===16?9:5)
    yield p
  }
}
