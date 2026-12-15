import { rng } from '../../batch.js'
import { Y, pi, turn, tau, point, place, plate, prop, trunk, flat, panel,
  arc, tile, metal, stone, ink, gold, lamp, glow } from './ground.js'
import { entry } from './street.js'

const limestone=stone(0xd1ad96), copper=metal(0x477570)
const bronze=metal(0xb67b43)

export function basin(p,x,z,w,d,a,lotus=false) {
  // Shallow reflecting dish. Each curb can be stepped over; the stone
  // floor lies just under the ripples and supports a continuous crossing.
  prop(p,x,z,w,.168,d,a)
  for(const s of [-1,1]){
    const [u,v]=point(x,z,a,0,(d-.41)*.5*s)
    const [m,n]=point(x,z,a,(w-.41)*.5*s)
    prop(p,u,v,w,.33,.41,a)
    prop(p,m,n,.41,.33,d,a)
  }
  place(p,Infinity,x,z,a,b=>flat(b,0,.18,0,w,d,0x33747b))
  place(p,166,x,z,a,b=>{
    for(const side of [-1,1]) {
      const ex=(w-.41)*.5*side,ez=(d-.41)*.5*side
      b.box(0,.16,ez,w,.34,.41,limestone)
      b.box(ex,.16,0,.41,.34,d-.82,limestone)
      flat(b,0,.338,ez,w-.41,.063,metal(0x986e4d))
      flat(b,ex,.338,0,.063,d-.41,metal(0x986e4d))
      flat(b,0,.193,ez-side*.44,w-.81,.473,0x253949)
    }
  })
  plate(p,168,x,z,a,b=>tile(b,0,0,w-.86,d-.86,.212,5.8,{kind:'glass',color:0x619397},'water'))
  place(p,74,x,z,a,b=>{
    const r=rng(p.seed+2601)
    for(let j=0;j<Math.ceil(w*.45);j++){
      const u=(j+.51)/Math.ceil(w*.45)*w-w/2
      for (const side of [-1,1])flat(b,u,.34,side*(d-.41)*.5,.018,.39,0x66504b)
    }
    for(let j=0;j<w*d*.17;j++) {
      const u=(r()-.5)*(w-2), v=(r()-.5)*(d-2)
      const rc=.084+r()*.226
      if(lotus && j%2===0){
        const h=.228+r()*.023
        for(let i=0;i<6;i++){
          const k=i*tau/7, l=k+tau/7
          b.tri([u,h-.01,v],[u+rc*Math.sin(k),h,v+rc*Math.cos(k)],[u+rc*Math.sin(l),h,v+rc*Math.cos(l)],
            {color:j%3?0x77a05f:0x537f58,kind:'leaf'})
        }
        if(j%8===0)for(let i=0;i<6;i++){
          const k=i*tau/6, l=k+.61
          const tint={kind:'leaf',color:i%2?0xf99b86:0xffddbc,glow:.26}
          b.tri([u,h,v],[u+.151*Math.sin(k),h+.151,v+.151*Math.cos(k)],[u+.1*Math.sin(l),h+.143,v+.1*Math.cos(l)],tint)
        }
      }else flat(b,u,.231+r()*.025,v,rc*2.4,.017+r()*.021,{color:0xd0e4cc,kind:'glass',glow:.16})
    }
  })
}

export function compass(p,x,z,a,r) {
  place(p,162,x,z,a,b=>{
    arc(b,0,.062,0,r,.72,stone(0x955b54),56)
    arc(b,0,.071,0,r-.31,.087,metal(0xe8b96d),56)
    arc(b,0,.069,0,r-1,.25,stone(0x345366),56)
    arc(b,0,.063,0,r*.45,.36,stone(0x4b594e),40)
    for(let i=0;i<32;i++){
      b.push(0,0,0,i*tau/32)
      const w=i%4?.36:.65, outer=r-1.34, inner=i%4?r*.74:r*.466
      b.tri([-w,.071,outer],[0,.072,outer+.027],[0,.072,inner],stone(0x6f5354))
      b.tri([0,.072,outer+.027],[w,.071,outer],[0,.072,inner],metal(i%4?0x9e785e:0xc89152))
      b.pop()
    }
  })
  plate(p,177,x,z,a,b=>flat(b,0,.089,0,r*.885,r*.885,{color:0xfff8ea,kind:'ceramic'},'estuary'))
}

// Twin pier lights mark the city end of the long diagonal. The stepped
// caps and glazed fins take their silhouette from the clock roof.
export function pierLight(p,x,z,a) {
  const courses=[
    [0,.64,1.82,stone(0x926865)],[.64,6.19,1.32,limestone],
    [6.19,6.63,1.68,copper],[6.63,8.32,1.2,lamp]
  ]
  for(const [lo,hi,w] of courses)p.solid(x,Y+(lo+hi)*.5,z,w,hi-lo,w,{yaw:a})
  p.solid(x,Y+8.49,z,1.53,.34,1.53,{yaw:a})
  p.solid(x,Y+8.88,z,.84,.44,.84,{yaw:a})
  p.light(x,Y+7.36,z,11.17,0xffcd89,1.51)
  place(p,Infinity,x,z,a,b=>{
    for(const [lo,hi,w,tint] of courses)b.box(0,(lo+hi)*.5,0,w,hi-lo,w,tint)
    for(let i=0;i<4;i++){
      b.push(0,0,0,i*turn)
      b.quad([-.86,8.32,.86],[.86,8.32,.86],[.24,9.14,.24],[-.24,9.14,.24],copper)
      b.pop()
    }
    flat(b,0,9.14,0,.48,.48,bronze)
  })
  place(p,166,x,z,a,b=>{
    b.box(0,.648,0,1.716,.21,1.716,bronze)
    b.box(0,2.01,0,1.446,.158,1.446,copper)
    b.box(0,6.211,0,1.763,.108,1.763,bronze)
    b.box(0,8.301,0,1.756,.157,1.756,bronze)
    for(let i=0;i<4;i++){
      b.push(0,0,0,i*turn)
      b.box(.608,7.452,.608,.141,1.763,.141,copper)
      b.beam([.806,8.377,.806],[.239,9.138,.239],.076,.087,bronze)
      panel(b,0,4.086,.671,.588,3.98,metal(0x284454))
      panel(b,0,4.486,.688,.109,2.941,bronze)
      for(const s of [-1,1]){
        b.box(s*.494,4.573,.67,.131,3.132,.133,copper)
        panel(b,s*.22,7.449,.616,.049,1.719,copper)
        b.tri([s*.397,6.115,.753],[s*.561,6.115,.753],[s*.472,4.733,.753],bronze)
        b.tri([0,3.038,.701],[s*.203,3.701,.701],[0,3.313,.701],metal(0xffc96d))
      }
      b.pop()
    }
  })
  plate(p,87,x,z,a,b=>{
    for(const direction of [0,pi]){
      b.push(0,0,0,direction)
      panel(b,0,1.343,.687,.935,.935,{kind:'ceramic',color:0xfff0d2,glow:-.61},'estuary')
      b.pop()
    }
  })
}

export function clock(p) {
  const clear={shop:false,mural:false,roof:false,accent:0xb27c51}
  const hall=p.mass(1,1,37,23,1.86,'arc',0xb98f81,{...clear,cut:2.8})
  p.mass(37,2,52,16,-3.57,'mill',0x8e5a54,{...clear,roof:true})
  entry(p,hall,19,23,0,'clock')
  p.mass(9.5,3.5,28.5,21,6.2,'arc',0xcf9a79,{...clear,base:1.86})
  p.mass(12,5,26,19,21.4,'deco',0xc89f88,{...clear,base:6.2})
  p.mass(12,5,26,19,31.3,'blank',0xb18c7c,{...clear,trim:false,base:21.4})
  p.mass(13.1,6.1,24.9,17.9,34,'arc',0xd4b199,{...clear,base:31.3})
  // Each short course follows the taper within a player's foot width.
  // Avoid presenting the little lips as separate climbing targets.
  for(const [y,r,h,t,count] of [[34,5.96,5.3,3.665,8],[39.3,2.57,2.8,1.41,4]]) {
    for(let i=0;i<count;i++){
      const d=h/count,k=(i+.5)/count,w=2*(r+(t-r)*k)
      p.solid(19,y+k*h,12,w,d,w,{tag:'spire',grip:i===count-1})
    }
  }
  p.solid(19,44.7,12,.28,5.2,.28,{r:.14})
  // A chain of blue-glazed hip roofs narrows to the lightning rod.
  place(p,Infinity,19,12,0,b=>{
    b.push(0,-Y,0)
    for(let i=0;i<4;i++) {
      b.push(0,0,0,i*turn)
      b.quad([-5.96,34,5.96],[5.96,34,5.96],[3.665,39.3,3.665],[-3.665,39.3,3.665],copper)
      b.quad([-3.665,39.3,3.665],[3.665,39.3,3.665],[2.52,39.3,2.52],[-2.52,39.3,2.52],bronze)
      b.quad([-2.57,39.3,2.57],[2.57,39.3,2.57],[1.41,42.1,1.41],[-1.41,42.1,1.41],copper)
      b.pop()
    }
    flat(b,0,42.1,0,2.82,2.82,bronze)
    b.rod([0,42.1,0],[0,47.35,0],.26,metal(gold),6,.044,false)
    b.pop()
  })
  place(p,256,19,12,0,b=>{
    for(let i=0;i<4;i++){
      b.push(0,-Y,0,i*turn)
      for(const s of [-1,1]){
        b.box(s*5.819,26.36,7.028,1.18,9.836,.24,limestone)
        b.box(s*5.809,26.54,7.17,.248,6.9,.06,bronze)
        b.box(s*5.91,14.06,7.01,.81,14.63,.25,limestone)
        b.box(s*5.91,16.74,7.16,.261,9.1,.066,bronze)
        b.beam([s*5.98,34,5.98],[s*3.68,39.34,3.68],.16,.21,bronze)
      }
      panel(b,0,26.338,7.024,9.19,8.89,metal(0x324454))
      for(let j=-2;j<=2;j++) {
        b.beam([j*1.968,34,6.026],[j*1.182,39.3,3.72],.056,.066,metal(0x537370))
        panel(b,j*.832,40.43,2.591,.523,1.151,glow)
      }
      b.pop()
    }
    b.sphere(0,44.19-Y,0,.711,.836,.711,metal(gold),7,4)
    b.sphere(0,47.25-Y,0,.16,.18,.16,lamp,5,3)
  })
  plate(p,380,19,12,0,b=>{
    for(let i=0;i<4;i++) {
      b.push(0,-Y,0,i*turn)
      panel(b,0,26.35,7.09,8.71,8.71,{kind:'ceramic',color:0xffeac6,glow:-1.13},'dial')
      b.pop()
    }
  })
  place(p,148,19,23,0,b=>{
    for(const x of [-14.52,-9.7,-4.72,4.72,9.7,14.52]) {
      b.box(x,4.48,.196,.81,8.96,.44,limestone)
      b.box(x,.56,.23,1.031,1.101,.54,stone(0x916662))
      b.box(x,8.84,.227,1.08,.636,.55,metal(0xae8061))
    }
    b.box(0,9.38,.23,30.15,.556,.62,limestone)
    for(let j=-2;j<=2;j++)panel(b,j*5.004,9.41,.554,4.86,.094,metal(0xae7951))
  })
}

const wing=[
  // span, elevation, leading and trailing edges
  [.0,8.58,-.79,1.08], [1.52,9.75,-1.07,1.51], [3.33,11.3,-.87,1.91],
  [5.62,12.09,.001,1.705], [7.61,12.4,.99,1.45]
]

// Sections through the hammered shell, from the point of the bill
// to the root of the fanned tail. Each pair of faces catches the sky.
const bird=[
  [-2.564,8.664,.029,.041], [-1.874,8.743,.188,.128],
  [-1.461,8.726,.417,.467], [-.941,8.483,.462,.507],
  [-.41,8.335,.651,.641], [.463,8.39,.669,.548],
  [1.382,8.387,.391,.312], [2.027,8.318,.184,.097]
]

function plumage(b){
  const at=([z,y,w,h],k)=>[w*Math.cos(k*pi/4),y+h*Math.sin(k*pi/4),z]
  for(let i=1;i<bird.length;i++){
    const f=bird[i-1],r=bird[i]
    for(let j=0;j<8;j++){
      const hue=i===1?0xf4af53:j<4?0xcb8a47:j>4&&j<7?0xd5a66f:0x936446
      b.quad(at(f,j),at(f,j+1),at(r,j+1),at(r,j),metal(hue))
    }
  }
  for(const s of [-1,1]){
    b.tri([s*.72,8.364,2.727],[s*.94,8.524,2.584],[s*.389,8.407,1.16],copper)
    b.quad([s*.77,8.412,2.633],[s*.413,8.427,1.209],[0,8.452,1.236],[0,8.217,2.912],bronze)
    b.tri([s*.817,8.416,2.606],[0,8.192,2.901],[0,8.176,1.172],metal(0x825843))
  }
}

// "Outbound", a folded bronze seabird. Each side is an independent folded
// sheet with a gliding top. The same four slopes form its running surface.
export function outbound(p,x,z,a) {
  trunk(p,x,z,3.3,.22)
  trunk(p,x,z,1.96,.731)
  trunk(p,x,z,1.188,1.26)
  trunk(p,x,z,.54,7.09,1.26,true)
  for(const [v,y,w,d] of [[-1.264,8.627,.806,1.133],[.034,8.403,1.157,1.732],[1.28,8.341,.624,.789]]) {
    const [u,k]=point(x,z,a,0,v)
    p.solid(u,Y+y,k,w,w,d,{yaw:a,tag:'prop'})
  }
  for(let i=1;i<wing.length;i++){
    const [u,y,z0,z1]=wing[i-1],[v,h,k0,k1]=wing[i]
    for(const s of [-1,1]){
      const [mx,mz]=point(x,z,a,s*(u+v)*.5,(z0+z1+k0+k1)*.25)
      p.solid(mx,Y+(h+y)*.5-.12,mz,(z1-z0+k1-k0)*.5,.24,v-u,{yaw:a+s*turn,slope:(h-y)/(v-u)})
    }
  }
  place(p,Infinity,x,z,a,b=>{
    b.rod([0,.69,0],[0,8.475,0],.853,copper,6,.36,false)
    plumage(b)
    for(let i=1;i<wing.length;i++){
      const [u,y,z0,z1]=wing[i-1],[v,h,k0,k1]=wing[i]
      for(const s of [-1,1]){
        const q=[s*u,y,z0],w=[s*v,h,k0],e=[s*v,h,k1],r=[s*u,y,z1]
        b.quad(q,w,e,r,metal(i%2?0xbb854f:0xd5a05c))
        b.quad([q[0],y-.23,z0],[w[0],h-.23,k0],w,q,copper)
        b.quad(r,e,[e[0],h-.23,k1],[r[0],y-.23,z1],copper)
      }
    }
  })
  place(p,240,x,z,a,b=>{
    b.rod([0,-.01,0],[0,.22,0],3.3,limestone,16)
    b.rod([0,.22,0],[0,.73,0],1.96,stone(0x815e59),14)
    b.rod([0,.73,0],[0,1.26,0],1.19,limestone,12)
    for (let j=0;j<6;j++){
      b.push(0,0,0,j*tau/6)
      b.tri([-.106,.98,.871],[.106,.98,.871],[0,8.55,.39],bronze)
      b.pop()
    }
    for(const s of [-1,1]){
      b.sphere(s*.394,8.799,-1.49,.07,.093,.084,ink,5,3)
      b.tri([s*.384,8.859,-1.493],[s*.419,8.789,-1.463],[s*.449,8.713,-1.103],copper)
      for(let i=1;i<wing.length;i++){
        const [u,y,z0,z1]=wing[i-1],[v,h,k0,k1]=wing[i]
        b.quad([s*u,y-.23,z1],[s*v,h-.23,k1],[s*v,h-.23,k0],[s*u,y-.23,z0],metal(0x996340))
        for(let j=0;j<6;j++){
          const m=(j+.314)/6,n=(j+.642)/6
          b.tri([s*u,y-.253,z0+m*(z1-z0)],[s*u,y-.257,z0+n*(z1-z0)],
            [s*v,h-.249,k0+n*(k1-k0)],metal(0xdba564))
          b.tri([s*u,y+.019,z0+m*(z1-z0)],[s*u,y+.024,z0+n*(z1-z0)],
            [s*v,h+.024,k0+n*(k1-k0)],bronze)
        }
      }
    }
    arc(b,0,.232,0,2.747,.149,metal(0x836051),32)
    for(let j=0;j<6;j++){
      b.push(0,0,0,j*tau/6)
      flat(b,0,.239,2.298,.352,.135,lamp)
      b.pop()
    }
  })
  plate(p,107,x,z,a,b=>{
    for(const direction of [0,pi]) {
      b.push(0,0,0,direction)
      panel(b,0,1.973,.871,.885,.885,metal(0xffcc81),'estuary')
      b.pop()
    }
  })
  place(p,107,x,z,a,b=>{
    for(const direction of [-1,1])b.box(0,1.973,direction*.759,.938,.934,.193,metal(0x926546))
  })
  p.light(x,Y+1.52,z,8.2,0xffbe76,1.42)
}
