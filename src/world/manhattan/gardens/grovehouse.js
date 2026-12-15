import { rng } from '../../batch.js'
import { Y,pi,turn,tau,place,plate,prop,trunk,guest,pair,walk,pave,lawn,path,
  flowers,panel,flat,disc,arc,metal,stone,ink } from './ground.js'
import { grove } from './grove.js'
import { beacon,bench,entry } from './street.js'

// The eaves flatten into a cosine curve on the taller glasshouse.
// The chord at the first joint must still fit under a runner's stride.
// Collision, glazing, fascia and painted steel ribs share the profile.
export function vault(p,x,z,span,depth,spring,rise,n,thickness,solid) {
  const nodes=[]
  for(let j=0;j<=n;j++) {
    const v=2*j/n-1, u=v*span*.5, y=spring+rise*(solid?Math.cos(v*turn):1-v*v)
    const next={u,y}
    if(j){
      const prev=nodes[j-1], w=u-prev.u, mx=x+(prev.u+u)*.5
      // Recess the inner packing below both edges. A runner's footprint
      // spans the joint and must meet the curved glazing first.
      const low=Math.min(y,prev.y)-spring-.38
      const h=solid?Math.abs(y-prev.y)+.4:thickness
      p.solid(mx,Y+(prev.y+y-h)*.5,z,depth,h,w,{yaw:turn,slope:(y-prev.y)/w})
      if(solid && low>.08) p.solid(mx,Y+spring+low*.5,z,w,low,depth,{grip:false})
    }
    nodes.push(next)
  }
  return nodes
}

function glasshouse(p) {
  const x=66,z=18,h=10.21,green=metal(0x365853),bronze=metal(0x896845)
  const glass={color:0x729293,kind:'glass'}
  const m=p.mass(48,5,84,31,Y+h,'glass',0x6a887f,
    {ledge:false,trim:false,roof:false,shop:false,mural:false})
  entry(p,m,x,31,0,'herb')
  const q=vault(p,x,z,36,26,h,6.84,12,.25,true)
  place(p,Infinity,x,z,0,b=>{
    for(let i=1;i<q.length;i++) {
      const {u,y}=q[i-1],{u:v,y:k}=q[i]
      b.quad([u,y,13],[v,k,13],[v,k,-13],[u,y,-13],i%3?glass:{color:0x658585,kind:'glass'})
      for(const edge of [-13,13]) {
        const A=[u,y,edge],B=[v,k,edge],C=[v,h,edge],D=[u,h,edge]
        const tone={color:i%3===0?0x8a9792:0x668582,kind:'glass',glow:-.53}
        if(i===1)b.tri(A,B,C,tone)
        else if(i===q.length-1)b.tri(A,B,D,tone)
        else b.quad(A,B,C,D,tone)
      }
    }
  })
  place(p,220,x,z,0,b=>{
    for(const s of [-1,1]){
      b.box(0,h,s*13.15,36.39,.411,.47,green)
      b.box(s*18,h,0,.418,.411,26.36,green)
      for(let j=0;j<=8;j++)b.box(s*18.041,h*.49,-13+j*3.25,.259,h,.237,green)
      b.box(s*18.061,.721,0,.26,1.49,26.25,stone(0x916a54))
    }
    for(let j=0;j<q.length;j++) {
      const {u,y}=q[j]
      b.box(u,y+.07,0,.135,.166,26.09,green)
      for(const side of [-1,1]){
        b.box(u,h*.5,13.052*side,.232,h,.151,green)
        if(y>h+.1)b.box(u,(h+y)*.5,13.052*side,.172,y-h,.183,green)
        if(j) {
          const {u:v,y:k}=q[j-1], g=13.08*side
          b.beam([v,k+.093,g],[u,y+.093,g],.22,.26,green)
        }
      }
    }
    b.box(0,h+6.98,0,.613,.298,26.5,bronze)
    for(let j=1;j<8;j++){
      const g=-13+j*3.25
      for(let i=1;i<q.length;i++){
        const A=q[i-1],B=q[i]
        b.quad([A.u,A.y+.064,g-.057],[B.u,B.y+.064,g-.057],
          [B.u,B.y+.064,g+.057],[A.u,A.y+.064,g+.057],green)
      }
    }
    for(const side of [-1,1]) for(let j=0;j<=10;j++){
      const a=pi*(j/10),u=Math.cos(a),v=Math.sin(a)
      const g=side*13.18
      b.beam([0,h+.13,g],[12.69*u,h+.14+3.113*v,g],.109,.102,bronze)
    }
  })
  plate(p,132,x,z,0,b=>{
    for(const s of [-1,1]) {
      for(let i=-2;i<=2;i++)panel(b,i*7,1.117,13.197*s,6.93,1.926,green,'rail')
      panel(b,0,7.41,s*13.184,6.364,5.25,metal(0xb68c5f),'gate')
    }
  })
  place(p,78,x,z,0,b=>{
    for(const side of [-1,1]){
      for(let j=0;j<2;j++){
        const g=13.168*side
        panel(b,0,h+1.647+j*1.72,g,j===0?30.25:24.11,.087,bronze)
        panel(b,0,3.43+j*3.3,g,35.952,.107,green)
      }
      for(const i of [-5,-3,3,5]){
        b.box(i*3,.366,side*13.093,.521,.739,.668,stone(0x92715f))
        b.box(i*3,9.756,side*13.083,.594,.711,.592,stone(0xb48d71))
      }
      for(let j=3;j<=8;j++) {
        const left=q[j],right=q[j+1]
        panel(b,(left.u+right.u)/2,Math.min(left.y,right.y)-.284,13.19*side,2.78,.133,green)
      }
    }
  })
}

function meadow(p) {
  const x=23.4,z=35.6,shade=stone(0x736959)
  lawn(p,23.4,35.6,42.6,66.4,0,0x869059)
  place(p,181,x,z,0,b=>{
    arc(b,0,.079,0,19.41,4.15,stone(0xceaa80),54)
    arc(b,0,.091,0,19.41,.182,shade,54)
    arc(b,0,.092,0,15.5,.239,shade,54)
    for(let i=0;i<4;i++) {
      b.push(0,0,0,i*turn)
      const length=i%2?5.75:16.9
      flat(b,0,.097,18.8+length*.5,4.095,length,stone(0xcfa87c))
      for(const s of [-1,1])flat(b,s*1.958,.108,18.8+length*.5,.161,length,shade)
      b.pop()
    }
  })
  place(p,75,x,z,0,b=>{
    for (let i=0;i<72;i++){
      b.push(0,0,0,i*tau/72)
      flat(b,0,.099,17.32,.028,3.69,0x90725b)
      b.pop()
    }
  })
  // A sawn elm trunk left as a low seat. The rings are incised into
  // the pale cross-section, with an old lightning split to one side.
  trunk(p,x,z,1.062,.526)
  place(p,113,x,z,0,b=>{
    b.rod([0,.039,0],[0,.524,0],1.24,{color:0x71484b,kind:'wood'},10,1.061)
    disc(b,0,.542,0,.986,{color:0xe0ae77,kind:'wood'},10)
    for(let i=1;i<6;i++)arc(b,.061,.549,0,i*.151,.028,0x985c3e,12)
    b.tri([.073,.555,.111],[.611,.554,.786],[.531,.551,.814],0x573742)
  })
  const loop=[]
  for (let i=0;i<20;i++) loop.push([x+Math.sin(tau*i/20)*17.4,z+Math.cos(tau*i/20)*17.4])
  walk(p,loop,4,'jog')
  bench(p,11.82,41.51,2.16,1)
  bench(p,32.16,45.48,-2.42,1)
  bench(p,27.82,23.44,-.42)
  for(const a of [.715,2.35,3.885,5.58])beacon(p,x+Math.sin(a)*14.31,z+Math.cos(a)*14.31,a,false,a===.715)
  grove(p,[
    [6.13,9.1,17.61,4],[16.19,12.6,14.31,0],[33.19,10.2,18.41,1],
    [8.15,59.17,16.4,1],[16.44,64.34,12.48,3],[37.44,60.15,18.92,2],
    [19.09,26.14,15.32,4],[31.04,32.71,12.4,2],[17.02,38.72,15.98,1],
    [59.4,59.96,13.4,2],[78.65,48.96,16.84,3],[84.41,56.18,11.87,4]
  ])
}

function display(p,x,z,a,seed) {
  // Racks of clay pots for the weekend plant exchange.
  prop(p,x,z,4.11,.79,.789,a)
  place(p,100,x,z,a,b=>{
    b.box(0,.735,0,4.124,.08,.797,{color:0x966a53,kind:'wood'})
    for(const s of [-1,1])b.box(s*1.82,.36,0,.096,.72,.714,metal(0x53645b))
    for(let j=-3;j<=3;j++){
      b.rod([j*.536,.776,0],[j*.536,1.109,0],.126,stone(j%2?0xb76042:0xae764f),6,.177)
      disc(b,j*.536,1.124,0,.153,ink,7)
    }
  })
  plate(p,91,x,z,a,b=>{
    const r=rng(seed)
    for(let j=-3;j<=3;j++)for(let i=0;i<2;i++) {
      b.push(j*.536,1.099,0,i*turn+r()*.481)
      const h=.224+r()*.443
      panel(b,0,h*.5,0,.749,h,{kind:'leaf',color:j%3?0x93ad6c:0xffde88},j%3?'fern':'flowers')
      b.pop()
    }
  })
}

export function arboretum(p) {
  pave(p,0xa7907c)
  glasshouse(p)
  path(p,66,51.8,39.9,6.2,turn,0xc5b08c)
  lawn(p,54.4,55.36,14.81,24.43)
  lawn(p,81.11,54.2,19.42,27.34)
  flowers(p,54.37,41.66,14.64,1.44)
  flowers(p,81.3,39.12,19,1.52)
  meadow(p)
  display(p,54,33.81,0,67)
  display(p,59.82,33.81,0,324)
  display(p,77,33.81,0,878)
  pair(p,56.39,36.52,1.53)
  guest(p,78.09,34.92,pi)
  guest(p,59.09,35.12,pi)
  guest(p,20.4,34.42,1.08)
  bench(p,80.31,68.39,0,2)
  bench(p,70.39,58.17,-turn)
  beacon(p,61.49,39.46,0,false,true)
  beacon(p,70.89,39.4)
  walk(p,[[64.55,34.81],[67.79,34.81],[67.79,69.03],[64.55,69.03]],3)
}
