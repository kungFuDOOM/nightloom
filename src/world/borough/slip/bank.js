import {iron, brass, strip, cream, patina, panel, passage, teal, zinc, lettering} from './iron.js'
import {reeds, bonnet, setback, facing} from './town.js'
import {sprigs} from './heritage.js'

const oxide={color:0x743f38,kind:'brick'}
const gilt={color:0xe7ae57,kind:'zinc'}
const dark={color:0x393341,kind:'iron'}
const lantern={color:0xffb969,kind:'glass',glow:-1.56}
const glass={color:0x4f6069,kind:'glass'}

// The same fluted shell appears at both street entrances and on the
// protective copper screens under the beacon.
function shell(b,x,y,z,r,mat){
  const point=(i,t)=>[x+r*t*Math.sin(i*Math.PI/12),y+r*t*Math.cos(i*Math.PI/12),z]
  for(let i=-6;i<6;i++){
    b.quad(point(i,.86),point(i+1,.86),point(i+1,1),point(i,1),mat)
    b.tri([x,y,z],point(i,.86),point(i+.32,.86),i%2?brass:mat)
  }
}

function cabinet(b,x,width,i){
  const w=width*.367
  b.push(x,0,0)
  // Thin ranks of forms, pigeonholes, a brass desk lamp and the
  // neighboring frames reflected over them in the tall glass.
  const lit=i===1, shade=lit?0x70454a:0x444154
  const paper=lit?0xd49e6e:0x776667
  panel(b,-w,3.68,w,3.927,.216,shade)
  panel(b,-w,3.28,w,3.6,.214,lit?0xb27961:0x78616a)
  for(let j=0;j<6;j++){
    const u=-w+.12+j*w*.3
    panel(b,u,3.45,u+.16,3.847,.232,j===i?paper:shade)
    panel(b,u+.035,3.695,u+.131,3.752,.239,0x897974)
  }
  if(i%2){
    panel(b,-w,1.51,w,1.864,.224,shade)
    for(let j=0;j<4;j++){
      const u=-w+.104+j*.096
      panel(b,u,1.855,u+.073,2.123+(j%2)*.06,.241,j%2?paper:0x574049)
    }
    panel(b,.38,1.84,.433,2.48,.237,dark)
    b.quad([.11,2.37,.237],[.68,2.37,.237],[.56,2.59,.237],[.26,2.59,.237],lit?0x2e6455:0x523f46)
    panel(b,.13,2.337,.67,2.372,.236,lit?lantern:paper)
    strip(b,.61,1.9,.241,.93,2.12,.107,paper)
  }else{
    panel(b,-w,1.73,w,1.78,.221,shade)
    panel(b,-w*.72,1.78,-w*.35,2.04,.236,0x754a45)
    for(let k=0;k<6;k++){
      const u=(k-3)*.12-.46*w
      b.tri([-.52*w,1.908,.231],[u-.052,2.389+.033*k,.231],[u+.083,2.575-.042*(k%3),.231],k%2?0x38454d:0x54574f)
    }
  }
  panel(b,-w+.04,2.945,w-.04,2.99,.256,brass)
  for(const s of [-1,1]){
    const u=s*w
    panel(b,u-.031,1.1,u+.031,4.33,.282,brass)
  }
  strip(b,-.11,1.22,.271,w*.86,3.847,.061,lit?0xdf9d73:0x656c7e)
  b.pop()
}

function portal(p,f){
  f.shop=false
  const floor=-19.04, w=f.width*.5, a=4.8
  const n=Math.max(1,Math.round((w-a)/3.05)), d=(w-a)/n
  p.solid(f.x+.73*f.nx,floor+2.97,f.z+.73*f.nz,6.9,.55,1.12,{yaw:f.yaw,tag:'awning'})
  for(const s of [-1,1]) p.solid(f.x+.89*f.nx+s*4.036*f.nz,floor+2.21,
    f.z+.89*f.nz-s*4.036*f.nx,.58,1.58,.64,{yaw:f.yaw,grip:false,roof:false,tag:'lamp'})
  p.face(f,125,b=>{
    b.push(0,floor,0)
    b.box(0,2.5,.054,w*2,5.05,.14,oxide)
    b.box(0,.38,.138,w*2,.76,.19,dark)
    b.box(0,4.76,.216,w*2,.22,.36,gilt)
    for(const sign of [-1,1]){
      for(let i=0;i<n;i++){
        const x=sign*(a+d*(i+.5))
        panel(b,x-d*.5,.8,x+d*.5,4.58,.165,dark)
        panel(b,x-d*.41,1.04,x+d*.41,4.42,.192,i===1?{color:0xd78150,kind:'glass',glow:-.93}:glass)
        b.box(x,2.71,.23,.123,3.54,.11,brass)
        b.box(x,3.96,.231,d-.36,.117,.13,brass)
        panel(b,x-d*.39,1.12,x+d*.39,1.57,.224,{color:0x343240,kind:'glass'})
        strip(b,x-d*.34,1.62,.209,x+.05,3.68,.125,i===1?0xdca069:0x666e7e)
        b.box(x+sign*(d*.5-.13),2.42,.164,.31,4.76,.45,cream)
        b.box(x,.87,.217,d-.14,.18,.41,cream)
      }
      for(let i=0;i<3;i++){
        const x=sign*(3.46+i*.56)
        b.box(x,2.48,.24,.53,4.86,.51,teal)
        b.box(x,2.32,.49,.16,4.47,.18,gilt)
        b.box(x,.45,.384,.58,.83,.58,iron)
        b.box(x,4.42,.41,.57,.38,.42,brass)
      }
      b.box(sign*2.77,2.1,.245,.46,4.35,.45,dark)
      b.box(sign*2.77,2.16,.488,.18,1.03,.219,lantern)
      const x=sign*4.036
      b.box(x,2.15,.67,.22,.89,.4,dark)
      b.rod([x,1.4,.91],[x,1.63,.91],.13,brass,6,.283)
      b.rod([x,1.63,.91],[x,2.59,.91],.24,lantern,6,.289)
      b.rod([x,2.59,.91],[x,2.83,.91],.341,brass,6,.13)
      b.rod([x,2.83,.91],[x,3.04,.91],.077,gilt,6,.012)
    }
    b.box(0,2.46,.174,5.19,4.92,.18,dark)
    for(let j=-2;j<=2;j++){
      const x=j*.98
      b.box(x,1.36,.285,.91,2.72,.114,brass)
      panel(b,x-.379,.38,x+.379,2.57,.356,j===0?{color:0x5e5962,kind:'glass'}:glass)
      panel(b,x-.379,1.986,x+.379,2.55,.381,{color:0x9e6e52,kind:'glass',glow:-.83})
      b.box(x+.26,1.29,.397,.058,.58,.137,gilt)
    }
    b.box(0,.049,.785,6.16,.11,1.012,cream)
    b.box(0,.122,.796,4.84,.043,.92,{color:0x623744,kind:'cloth'})
    b.box(0,2.97,.72,6.74,.465,1.09,teal)
    b.box(0,2.728,.768,6.9,.072,1.05,gilt)
    b.box(0,3.204,.768,6.9,.075,1.05,gilt)
    shell(b,0,3.24,.35,1.71,gilt)
    b.pop()
  })
  p.face(f,70,b=>{
    b.push(0,floor,0)
    lettering(b,'PORTERS MUTUAL',2.842,1.294,.031,.386,{color:0xffd994,kind:'zinc',glow:-1.45})
    for(const sign of [-1,1]){
      for(const t of [.18, .26]){
        b.box(sign*(2.42-t),.145,.793,.04,.014,.91,brass)
      }
      const x=sign*4.036
      for(let i=0;i<6;i++){
        const t=i*Math.PI/3, s=Math.sin(t), c=Math.cos(t)
        b.beam([x+.238*s,1.62,.91+.238*c],[x+.288*s,2.6,.91+.288*c],.029,.03,dark)
      }
      const u=sign*2.925
      b.box(u,2.979,1.262,.06,.16,.038,gilt,Math.PI*.25)
    }
    for(let j=0;j<9;j++){
      const u=(j-4)*.41
      const v=Math.sqrt(1.71*1.71-u*u)
      b.box(u,3.24+v+.016,.396,.091,.115,.11,brass)
    }
    for(const sign of [-1,1]){
      for(let i=0;i<n;i++){
        const x=sign*(a+d*(i+.5))
        cabinet(b,x,d,i)
      }
      for(let j=0;j<4;j++) b.box(sign*2.77,1.73+j*.3,.604,.26,.059,.062,dark)
      for(let j=0;j<3;j++) b.box(sign*(3.46+j*.56),4.08,.62,.21,.35,.123,patina)
    }
    for(let j=-2;j<=2;j++){
      const x=j*.98
      if(j===-1||j===2){
        const mat={kind:'paper',color:j===-1?0xecc187:0xada798}
        panel(b,x-.287,1.29,x+.113,1.76,.381,mat)
        for(let k=0;k<4;k++) panel(b,x-.23,1.56-k*.04,x+.07-.032*(k%2),1.575-k*.04,.398,iron)
        panel(b,x-.23,1.644,x-.12,1.701,.402,oxide)
      }
      b.box(x,1.13,.376,.79,.06,.06,brass)
      b.box(x,1.986,.396,.81,.044,.068,brass)
      strip(b,x-.295,.57,.389,x-.02,1.82,.096,0x657181)
      for(let k=0;k<3;k++) panel(b,x-.33+k*.237,2.16,x-.27+k*.237,2.49,.414,iron)
    }
    b.box(0,2.685,.99,3.91,.062,.113,lantern)
    b.pop()
  })
}

// Radii here are circumradii, not distances to the plane of a facet.
// The octagon is rotated so each major street has a full view into it.
const pie=Math.PI*.25
const A=Math.cos(pie*.5), B=Math.sin(pie*.5)
function octagon(b,y,r,top,R,material){
  for(let k=0;k<8;k++){
    b.push(0,0,0,k*pie)
    b.quad([-B*r,y,A*r],[B*r,y,A*r],[B*R,top,A*R],[-B*R,top,A*R],material)
    b.pop()
  }
}
function beacon(p,x,y,z){
  const support=(a,b,r)=>p.solid(x,y+(a+b)*.5,z,2*r,b-a,2*r,{r})
  // Four crossing slabs fill the octagonal plinth. The average radius
  // follows the slight batter and leaves room at all four buttress tips.
  for(let i=0;i<4;i++){
    p.solid(x,y+1.6,z,21.12*B,3.2,21.12*A,{yaw:i*pie})
  }
  support(3.2,6.4,4.38)
  support(6.4,13.2,4.74)
  support(13.2,18.4,4.32)
  for(let j=0;j<8;j++) {
    const phi=(j+.5)*pie
    for(let k=0;k<2;k++){
      const r=8.89-k*.715
      p.solid(x+r*Math.sin(phi),y+7+k*7.6,z+r*Math.cos(phi),1.46,7.6,2.07,{yaw:phi})
    }
  }
  support(18.4,19.43,9.49)
  support(19.43,21.35,8.68)
  for(let i=0;i<16;i++)support(21.35+.75*i,22.1+.75*i,.961*(8.45-(i+.5)*6.71/16))
  support(33.35,35.32,1.58)
  support(35.32,37.25,1.08)
  support(37.25,46,.31)
  p.draw(Infinity,b=>{
    b.push(x,y,z)
    octagon(b,0,10.82,3,10.3,teal)
    b.rod([0,3,0],[0,3.2,0],10.4,brass,16)
    octagon(b,3.1,4.32,6.4,4.75,iron)
    octagon(b,6.4,4.75,11,5.16,lantern)
    octagon(b,11,5.16,16.14,4.29,lantern)
    octagon(b,16.14,4.29,18.77,4.64,iron)
    for(let j=0;j<8;j++){
      b.push(0,0,0,pie*(j+.5))
      b.beam([0,2.92,9.19],[0,18.91,7.71],1.48,1.94,oxide,[0,0,1])
      b.beam([0,3,10.22],[0,18.92,8.71],.47,.49,gilt,[0,0,1])
      b.pop()
    }
    b.rod([0,18.4,0],[0,19.43,0],9.45,dark,16,9.63)
    octagon(b,19.31,9.55,21.37,8.45,brass)
    octagon(b,21.37,8.45,33.38,1.74,teal)
    b.rod([0,33.22,0],[0,37.24,0],1.86,brass,8,.85)
    b.rod([0,37.24,0],[0,46.26,0],.43,gilt,6,.19)
    b.box(0,46.36,0,.58,.61,.58,{color:0xff4932,glow:1.59})
    b.pop()
  })
  p.draw(240,b=>{
    b.push(x,y,z)
    octagon(b,1.17,10.8,1.73,10.73,brass)
    for(const t of [6.48,10.86,15.89]){
      const r=t<8?4.9:t<12?5.37:4.52
      octagon(b,t,r,t+.36,r,dark)
    }
    for(let j=0;j<8;j++){
      b.push(0,0,0,pie*(j+.5))
      b.beam([0,20.87,8.84],[0,33.9,1.51],.4,.33,brass)
      b.box(0,18.83,8.88,1.98,2.26,1.46,oxide)
      b.pop()
    }
    octagon(b,20.35,9.6,20.77,9.42,dark)
    b.pop()
  })
  p.draw(125,b=>{
    b.push(x,y,z)
    for(let j=0;j<8;j++){
      b.push(0,0,0,pie*j)
      b.box(0,4.28,9.28,7.95,.132,.172,gilt)
      b.box(0,3.65,9.28,7.96,.102,.096,iron)
      for(let i=-2;i<=2;i++) b.box(i*1.23,3.69,9.28,.066,1.14,.076,iron)
      for(const dir of [-1,1]){
        const u=dir*3.23
        b.beam([u,3.38,8.18],[u*.84,18.47,6.84],.23,.28,brass)
        b.beam([u*.89,15.81,7.18],[dir*.71,18.78,7.11],.49,.45,teal)
        b.beam([u*.9,15.36,7.26],[dir*.41,18.78,7.18],.125,.15,gilt)
      }
      shell(b,0,.34,9.99,1.48,brass)
      b.box(0,17.95,7.08,1.31,.34,.38,gilt)
      for(let j=1;j<4;j++){
        const t=j*.25
        b.beam([(t-.5)*2*B*8.45,21.37,A*8.45+.07],[(t-.5)*2*B*1.74,33.38,A*1.74+.07],.11,.17,patina)
      }
      b.pop()
    }
    for(let j=0;j<=14;j++){
      const t=6.53+j*.67
      const r=(t<11?4.75+.41*(t-6.4)/4.6:5.16-.87*(t-11)/5.14)+.098
      octagon(b,t,r,t+.09,r,brass)
    }
    for(let j=0;j<8;j++) {
      b.push(0,0,0,(j+.5)*pie)
      b.beam([0,6.4,4.83],[0,11,5.26],.17,.24,iron)
      b.beam([0,11,5.26],[0,16.13,4.37],.17,.24,iron)
      b.box(0,3.88,9.06,1.77,1.2,2.47,teal)
      b.box(0,4.55,9.13,1.95,.22,2.37,gilt)
      b.pop()
    }
    b.pop()
  })
  p.draw(70,b=>{
    for(let j=0;j<4;j++) courtDetails(b,j)
    b.push(x,y,z)
    for(let j=0;j<8;j++){
      b.push(0,0,0,j*pie)
      const width=B*4.45
      panel(b,-width,3.44,width,5.33,A*4.75+.04,dark)
      for(let i=0;i<5;i++) panel(b,-width+.12,3.74+i*.31,width-.12,3.84+i*.31,A*4.75+.08,zinc)
      for(let i=-3;i<=3;i++) {
        b.box(i*.72,3.57,9.34,.046,.073,.07,brass)
        b.box(i*.84,17.87,6.84,.08,.107,.12,brass)
      }
      b.pop()
    }
    b.pop()
  })
}

function courtDetails(b,j){
  const lower=j%2===1, edge=lower?24.7:23.2
  b.push(28,lower?106.2:134.2,27,j*Math.PI*.5)
  for(const s of [-1,1]){
    if(lower) sprigs(b,s*3.45,.91,edge-1.01,4.62,.97,78,3571+j+s)
    const x=s*8.94
    for(let k=0;k<7;k++){
      b.box(x,1.05+.47*k,20.13,2.23,.063,.21,teal)
      panel(b,x-.98,.87+.47*k,x+.98,.91+.47*k,20.157,iron)
    }
    b.box(x,4.942,17.17,2.45,.093,4.91,patina)
    for(let k=0;k<5;k++)b.box(x,5.041,15.37+k*.931,2.56,.067,.134,teal)
    for(let k=0;k<7;k++){
      const u=s*(.71+1.354*k)
      b.box(u,.64,edge,.048,.62,.059,teal)
    }
    b.box(s*1.75,1.08,14.31,1.37,.091,.093,brass)
    b.box(s*1.42,1.24,14.37,.069,.49,.104,gilt)
    b.box(s*1.75,2.41,14.36,.85,.088,.09,lantern)
    panel(b,s*1.75-.53,1.49,s*1.75-.21,1.85,14.335,cream)
    b.box(s*4.31,3.786,16.21,1.081,.069,2.65,patina)
    b.box(s*5.72,1.48,14.29,.377,.693,.173,gilt)
  }
  b.pop()
}

// The two inspection courts have copper air intakes. A lower pair, once
// used by the adjusters at lunch, have long planters facing the inlet.
function shoulder(b,j,detail){
  const lower=j%2===1, edge=lower?24.7:23.2
  b.push(28,lower?106.2:134.2,27,j*Math.PI*.5)
  if(!detail){
    b.box(0,3.59,15.94,10.92,.31,3.75,teal)
    b.box(0,.18,edge,20.83,.38,.49,oxide)
    for(const s of [-1,1]) b.box(s*8.94,2.42,17.17,2.83,4.84,5.58,oxide)
  }else{
    b.box(0,3.53,17.84,11.18,.27,.23,brass)
    b.box(0,3.41,16.41,7,.053,.25,lantern)
    for(let k=-4;k<=4;k++)b.box(k*1.25,3.792,15.94,.068,.115,3.76,patina)
    b.box(0,.964,edge,20.82,.087,.11,brass)
    for(let k=-5;k<=5;k++) b.box(k*2,.64,edge,.08,.68,.09,dark)
    for(const s of [-1,1]){
      b.box(s*1.75,1.33,14.139,1.95,2.67,.25,teal)
      panel(b,s*1.75-.76,.18,s*1.75+.76,2.29,14.28,glass)
      b.box(s*1.75,.092,14.47,2.02,.217,1.12,oxide)
      const x=s*8.94
      b.box(x,4.814,17.17,3.19,.27,5.91,teal)
      b.box(x,4.58,17.17,3.03,.19,5.76,gilt)
      panel(b,x-1.09,.58,x+1.09,4.37,20.04,dark)
      for(let k=0;k<7;k++) panel(b,x-1.05,.85+.47*k,x+1.05,1.04+.47*k,20.106,patina)
      for(const t of [-1,1]) b.box(x+1.17*t,2.37,19.99,.23,4.42,.44,brass)
      b.beam([s*4.93,2.01,14.27],[s*4.93,3.42,17.46],.23,.23,teal)
      b.box(s*10.27,.94,edge*.5+9.87,.09,.11,edge-19.62,brass)
      b.box(s*10.27,.46,edge,.11,.94,.11,dark)
      b.box(s*3.45,.38,edge-.98,4.76,.77,1.16,teal)
      b.box(s*3.45,.81,edge-.98,4.94,.14,1.29,brass)
      if(lower){
        b.box(s*3.45,.881,edge-.98,4.65,.042,1.02,dark)
        for(let k=0;k<9;k++) {
          const u=s*(1.45+.487*k), h=1.13+.21*Math.sin(k*1.25)
          b.quad([u-.29,.94,edge-1.17],[u+.29,.91,edge-.86],[u+.187,h+.17,edge-.87],[u-.23,h,edge-1.11],k%2?0x7a833a:0x927833)
        }
      }else for(let k=0;k<4;k++) b.box(s*(1.94+1.03*k),.94,edge-.91,.82,.115,1.03,dark)
    }
  }
  b.pop()
}

function buttresses(p,y0,y1){
  p.draw(Infinity,b=>{
    for(let j=0;j<4;j++) shoulder(b,j,false)
    b.push(28,0,27)
    for(let j=0;j<4;j++){
      b.push(0,0,0,(j+.5)*Math.PI*.5)
      b.box(0,(y0+y1)*.5,19.34,2.61,y1-y0,2.22,oxide)
      b.beam([0,y1-.35,19.34],[0,y1+11.9,10.69],2.61,2.25,oxide,[0,0,1])
      panel(b,-.49,y0,.49,y1,20.61,teal)
      b.beam([0,y1-.35,20.64],[0,y1+12.41,11.64],1.01,.41,gilt,[0,0,1])
      b.pop()
    }
    b.pop()
  })
  for(let j=0;j<4;j++){
    const turn=j*Math.PI*.5, a=Math.cos(turn), c=Math.sin(turn)
    const piece=(x,y,z,w,h,d)=>p.solid(28+x*a+z*c,(j%2?106.2:134.2)+y,27-x*c+z*a,w,h,d,{yaw:turn})
    piece(0,3.59,15.94,10.92,.31,3.75)
    for(const s of [-1,1]){
      piece(s*8.94,2.42,17.17,2.83,4.84,5.58)
      piece(s*3.45,.424,(j%2?24.7:23.2)-.98,4.88,.85,1.21)
    }
    const yaw=(j+.5)*Math.PI*.5, u=Math.sin(yaw),v=Math.cos(yaw)
    p.solid(28+19.34*u,(y0+y1)*.5,27+19.34*v,2.61,y1-y0,2.22,{yaw})
    // A pitched beam with a square end. Turning the end into the second
    // slope lets a runner cross the arris onto the lantern's terrace.
    const run=8.65, rise=12.25, length=Math.hypot(run,rise)
    const dz=1.125*rise/length, dy=1.125*run/length, thick=2.25*length/run
    const centre=10.69+dz+run*.5
    p.solid(28+u*centre,y1+11.9+dy-(rise+thick)*.5,27+v*centre,2.61,thick,run,
      {yaw,slope:-rise/run,tag:'skylight'})
    // The player's boots reach around the arris. Ease the reverse pitch
    // back by a handspan to avoid hitting its high edge on the ascent.
    const inset=.16, end=10.69-inset*.5
    p.solid(28+u*end,y1+11.9-(thick+inset*run/rise)*.5,27+v*end,2.61,thick,dz*2-inset,
      {yaw,slope:run/rise,tag:'skylight'})
  }
  p.draw(125,b=>{
    for(let j=0;j<4;j++){
      shoulder(b,j,true)
      b.push(28,0,27,(j+.5)*Math.PI*.5)
      for(const u of [-1,1]){
        b.box(u*.59,(y0+y1)*.5,20.57,.17,y1-y0,.28,brass)
        b.beam([u*.83,y1-.36,20.52],[u*.83,y1+12.43,11.56],.35,.44,patina,[0,0,1])
      }
      for(let i=0;i<7;i++){
        const v=y1-4-i*2.1
        b.box(0,v,20.64,1.2,.42,.18,teal)
        b.box(0,v,20.76,.82,.15,.16,lantern)
      }
      b.box(0,y0+1.92,19.4,2.88,3.84,2.65,teal)
      b.box(0,y1-1.31,19.49,2.83,1.74,2.41,brass)
      b.pop()
    }
  })
}

// Porters' Mutual. The reinforced corners run through every setback to
// support the beacon. The outer wings all use the same 4 m floor rhythm.
export function mutual(p){
  const options={kind:'brick',trim:false,roof:false,mural:false,accent:teal.color}
  const plinth=p.mass(0,0,56,54,34.2,'deco',0x905042,{...options,cut:7.5})
  plinth.rows=12
  for(const f of plinth.faces) f.cols=f.width>28?13:3
  portal(p,facing(plinth,'right'))
  portal(p,facing(plinth,'river'))
  reeds(p,plinth,teal,cream,2,true)
  const wing=(l,n,r,f,top,cut=0)=>{
    const m=p.mass(l,n,r,f,top,'deco',0x864139,{...options,base:34.2,familySeed:plinth.familySeed,cut})
    m.rows=Math.round((top-m.base)/4)
    for(const face of m.faces)face.cols=Math.round(face.width/3.5)
    return m
  }
  const core=wing(14,13,42,41,178.2)
  reeds(p,core,teal,gilt,1,true)
  for(const site of [[17.5,3.5,38.5,13,134.2],[3,16.5,14,37.5,106.2],
    [42,16.5,53,37.5,106.2],[17.5,41,38.5,50.5,134.2]]) {
    const m=wing(...site)
    reeds(p,m,teal,cream,2)
  }
  const top=setback(p,core,3.5,3.5,190.2,{cut:5,roof:false})
  top.rows=3
  reeds(p,top,teal,gilt,2)
  buttresses(p,34.2,178.2)
  beacon(p,28,190.2,27)
  passage(p,28,54,28,74,18.24,'gallery',teal)
}

// The older record hall across the street grew two separate office wings.
// Public gallery over the front street, private filing bridge far overhead.
export function registry(p){
  const common={accent:patina.color,mural:false,trim:false}
  const lobby=p.mass(0,0,56,18,30.2,'deco',0xc28a62,{...common,cut:3.1})
  lobby.rows=11
  reeds(p,lobby,teal,cream,2)
  const west=p.mass(0,18,21,54,130.2,'deco',0xc59472,{...common,familySeed:lobby.seed})
  const east=p.mass(35,18,56,54,162.2,'deco',0xbe8b65,{...common,familySeed:lobby.seed})
  west.rows=36
  east.rows=44
  reeds(p,west,oxide,cream,2,true)
  reeds(p,east,oxide,cream,2,true)
  const roof=setback(p,west,1.6,4,146.2,{cut:3.5})
  reeds(p,roof,teal,gilt,2)
  const pent=setback(p,east,2.8,5,174.2)
  reeds(p,pent,teal,cream,1)
  bonnet(p,pent,10,patina)
  passage(p,21,34,35,34,94.18,'gallery',teal)
}
