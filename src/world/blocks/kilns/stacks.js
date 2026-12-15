import {iron,oxide,shadow,bronze,brick,basalt,lime,both} from './fabric.js'

const clinker=brick(0x965952), fired=brick(0x814757), ash=brick(0x604052)
const cream=brick(0xcf9474)
const signal={kind:'paint',color:0xd98940}
const green={kind:'iron',color:0x365366}
const sides=18
function point(y,r,i) {
  const a=i*Math.PI*2/sides
  return [r*Math.sin(a),y,r*Math.cos(a)]
}

// Riveted cast-iron inspection ring with a break next to the ladder.
function balcony({ctx,b,panel,turn,detail},x,z,y,yaw,r) {
  const edge=r+1.49
  turn(x,z,yaw,()=>{
    b.rod([0,y-.36,0],[0,y,0],edge-.42,green,sides,edge,true)
    b.rod([0,y-.13,0],[0,y+.033,0],edge+.048,signal,sides,edge+.048,false)
    b.rod([0,y+.96,0],[0,y+1.046,0],edge,bronze,sides,edge,false)
    for(let i=0;i<sides;i++) {
      const at=j=>point(y+.01,edge-.04,j)
      const high=j=>point(y+.98,edge-.04,j)
      panel('rail',at(i),at(i+1),high(i+1),high(i),0xccbfb0,0xe2ae79)
      if(i%2===0)b.beam(point(y-1.82,r-.045,i),point(y-.25,edge-.26,i),.127,.219,green)
    }
  })
  detail(()=>{
    b.push(x,0,z,yaw)
    for(let i=0;i<sides;i+=2) {
      const [u,_,v]=point(y,edge-.027,i)
      b.box(u,y+.53,v,.093,1.13,.093,signal)
      if(i%3===0)b.box(u,y-.16,v,.13,.115,.13,{kind:'light',color:0xff9737,glow:1.27})
    }
    b.pop()
  },true)
  ctx.solid(x,y-.17,z,2*edge,.34,2*edge,{r:edge})
}

export function stack(K,x,z,floor,top,index) {
  const {ctx,b,random,detail}=K
  const h=top-floor, collar=h-5.75
  const pitch=1/(collar-3.6)
  const radius=y=>2.84-(y-3.6)*pitch
  ctx.plumes??=[]
  ctx.plumes.push([x,top,z,1.52,[19,29,22][index]])

  // Split the taper so a line hooked near the crown hits the narrower shaft.
  ctx.solid(x,floor+1.5,z,6.8,3,6.8)
  for(let k=0;k<3;k++) {
    const step=(h-3)/3, y=3+step*(k+.5)
    const r=k===2?2.08:radius(y)+.055
    ctx.solid(x,floor+y,z,2*r,step,2*r,{r})
  }

  function run(y0,y1,r,s,c,caps=false) {
    b.rod([0,y0,0],[0,y1,0],r,c,sides,s,caps)
  }

  b.push(x,floor,z)
  b.box(0,1.39,0,6.72,2.78,6.72,fired)
  b.box(0,.29,0,7.17,.5,7.17,basalt)
  b.box(0,2.77,0,7,.48,7,lime)
  b.box(0,3.035,0,6.91,.11,6.91,shadow)
  b.pop()
  const yaw=[.34,-.57,2.61][index]
  const gallery=[.58,.82,.63][index]*h
  balcony(K,x,z,floor+gallery,yaw,radius(gallery))
  b.push(x,floor,z,yaw)
  run(3,3.78,3.25,2.84,fired,true)
  run(3.66,4.01,3.04,3.04,basalt,true)

  // Heat-stained shafts. Large irregular stains follow the standing seams
  // down a few metres under each iron tie and pick up a few pale bricks.
  run(3.8,collar,radius(3.8),1.84,clinker)
  run(4,9.42,3.01,radius(9.42)+.076,fired)
  run(9.31,9.84,2.94,2.95,lime,true)
  const wide=collar-4.23
  run(wide,wide+1.24,radius(wide)+.04,radius(wide+1.24)+.04,cream)
  if(index===1)run(wide-2.04,wide-1.31,radius(wide-2.04)+.05,radius(wide-1.31)+.05,cream)
  for (let i=0;i<sides;i++) {
    const y=collar-(1+random()*5)
    b.quad(point(y,radius(y)+.032,i),point(y+.75,radius(y+.75)+.032,i+1),
      point(collar,1.88,i+1),point(collar,1.88,i),random()<.55?fired:brick(0x8b504e))
  }
  for (let y=5.7;y<collar-1.2;y+=6.3) {
    run(y,y+.17,radius(y)+.092,radius(y)+.092,iron,true)
    for(let i=0;i<sides;i+=3){
      const t=y-1-random()*2.75
      b.tri(point(y,radius(y)+.042,i),point(t,radius(t)+.041,i+.24),
        point(y,radius(y)+.042,i+.61),random()<.3?brick(0xa76254):brick(0x814954))
    }
  }

  // Corbelled capital, two old ivory courses and a black flue.
  run(collar-.04,h-3.39,1.89,1.85,fired)
  run(collar-.14,collar+.09,2,2,iron,true)
  run(h-5.12,h-4.14,1.95,1.93,cream)
  run(h-3.68,h-3.35,1.95,1.98,cream,true)
  run(h-3.42,h-2.24,1.88,1.81,ash)
  run(h-2.58,h-2.36,1.95,1.95,iron,true)
  run(h-2.33,h-1.95,1.85,2.08,clinker)
  run(h-1.98,h-.8,2.06,2.06,fired)
  for (let j=0;j<sides;j++) {
    b.quad(point(h-1.99,2.15,j),point(h-1.99,2.15,j+.69),
      point(h-.72,2.21,j+.69),point(h-.72,2.21,j),j%2?ash:clinker)
  }
  run(h-.99,h-.52,2.1,2.33,ash)
  run(h-.54,h-.33,2.33,2.33,iron)
  run(h-.33,h,2.33,2.26,basalt)
  for (let j=0;j<sides;j++) {
    b.quad(point(h,2.26,j),point(h,2.26,j+1),point(h,1.52,j+1),point(h,1.52,j),
      j%3===0?bronze:basalt)
    b.quad(point(h,1.52,j),point(h,1.52,j+1),point(h-2.4,1.51,j+1),point(h-2.4,1.51,j),shadow)
  }
  run(h-2.48,h-2.39,1.61,1.61,0x191627,true)

  // Maintenance ladder set out on alternating sides of the three flues.
  const off=y=>Math.max(2.61,radius(y)+.49)
  const bend=3.6+(.72/pitch)
  for(const i of both) {
    const u=.36*i
    b.beam([u,3,off(3)],[u,bend,off(bend)],.074,.093,iron)
    b.beam([u,bend,off(bend)],[u,h+.89,off(h)],.074,.093,iron)
    b.beam([u,h+.89,off(h)],[u,h+.89,1.97],.081,.09,oxide)
    b.beam([u,h+.89,1.97],[u,h,1.97],.081,.09,oxide)
    for(let y=3.94;y<h;y+=4.98) b.box(u,y,off(y)-.34,.08,.1,.86,iron)
  }
  for(const i of both) {
    b.box(i*1.94,h+.24,0,.18,.49,.18,shadow)
    b.box(i*1.94,h+.54,0,.21,.23,.21,{kind:'light',glow:2.25,color:0xff453b})
  }
  b.pop()
  detail(()=>{
    b.push(x,floor,z,yaw)
    for(let y=3.4;y<h;y+=.38) {
      const v=off(y), a=[-.36,y-.035,v], btm=[.36,y-.035,v], c=[.36,y+.035,v], d=[-.36,y+.035,v]
      b.quad(a,btm,c,d,oxide)
      b.quad(d,c,btm,a,iron)
    }
    // Iron spark screen at the top of each flue.
    for(let i=-9;i<=9;i++){
      const u=i*.15, v=Math.sqrt(1.56**2-u*u)
      const y=h-.045, t=y-.028
      b.quad([u-.02,y,v],[u+.02,y,v],[u+.02,y,-v],[u-.02,y,-v],iron)
      b.quad([-v,t,u+.02],[v,t,u+.02],[v,t,u-.02],[-v,t,u-.02],iron)
    }
    b.pop()
  })
}
