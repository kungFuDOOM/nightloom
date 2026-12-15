import {iron,oxide,shadow,bronze,basalt,lime,led,brick,both,service,freight,headhouse,flat,pier,eave} from './fabric.js'
import {stack} from './stacks.js'
import {windingTower} from './winder.js'

const red=brick(0xab5542), rust=brick(0x823f48), lintel=brick(0xcc8263)
const terracotta=brick(0xbd6945), soot=brick(0x664151)

// Segmented head of a cast-iron fanlight. The brick voussoirs sit proud
// of the glazing and a pale keystone interrupts the rhythm near the top.
function arch({b},x,y,r,lit) {
  const point=(a,r,z)=>[x+r*Math.cos(a),y+r*Math.sin(a),z]
  for(let j=0;j<13;j++) {
    const a=j*Math.PI/13, t=(j+1)*Math.PI/13, R=j===6?r+.63:r+.4
    const tint=lit?(j%3===0?0xb96d54:0xdd9566):(j%4===0?0x4f4663:0x44405a)
    b.tri([x,y,.077],point(a,r,.077),point(t,r,.077),{color:tint,glow:lit?.92:.27})
    b.quad(point(a,r,.16),point(a,R,.16),point(t,R,.16),point(t,r,.16),
      j===6?lime:j%2?red:lintel)
    if(j>0) b.tri([x,y,.12],point(a-.022,r,.12),point(a+.022,r,.12),iron)
  }
}

function station(K) {
  const {b,mass,band,roof,faces,pane,decal,random}=K
  // Keep the pilasters inside climbing clearance. Only the projecting
  // roof lip has a separate contact, close enough to vault from the wall.
  const lip=.41, cap=.43
  const R=mass(-166.6,72,26,53.2,45.36,rust,undefined,cap)
  K.ctx.solid(R.x,R.top-cap/2,R.z,R.w+2*lip,cap,R.d+2*lip)
  band(R,-16.77,4.92,.08,basalt)
  band(R,-14.28,.36,.245,lime)
  band(R,4.69,.29,.237,lintel)
  band(R,4.43,.23,.193,shadow)
  band(R,8.57,.22,.231,basalt)
  band(R,8.83,.32,.289,lintel)
  for(const y of [9.51,24.9,40.8]) {
    band(R,y,.54,.289,lintel)
    band(R,y-.31,.169,.236,soot)
  }
  roof(R,red,basalt)
  faces(R,(w,dir,solid,trim)=>{
    const n=w>30?9:4, step=(w-.95)/n
    eave(b,w,R.top,[[-.98,0],[-.96,.205,iron],[-.64,.23,terracotta],[-.43,.296,basalt],
      [-.36,.386,bronze],[-.19,.386,lime],[-.09,lip,oxide],[.03,.09,basalt]])
    for(let j=0;j<=n;j++) {
      const x=(j-n/2)*step
      pier(b,x,9.4,44.57,.87,.194,red)
      pier(b,x,10.2,44.04,.38,.266,terracotta)
      const corner=j===0||j===n
      if(corner?n===9:j%3===0){
        const center=corner?Math.sign(x)*(w*.5-.31):x
        b.box(center,44.4,-.31,1.2,4.63,1.2,soot)
        b.box(center,46.78,-.31,1.38,.31,1.38,lime)
        solid(center,46.14,-.31,1.2,1.56,1.2)
      }
      b.box(x,-2.78,.08,.83,23,.24,red)
      b.box(x,-14,.096,.96,.71,.35,lintel)
      b.box(x,8.16,.085,.92,.74,.38,lintel)
      b.box(x,1.21,.083,.97,.4,.36,lime)
      b.box(x,-16.76,.067,.97,4.95,.34,basalt)
      if(j===n)continue

      const u=x+step/2, r=step*.338
      const bay=n===9&&j%3===1
      if(bay)flat(b,u,10.12,.059,step*.82,30.26,soot)
      const warm=(dir==='W'||dir==='N')?[1.2,.92,.75]:[.95,1.05,1.07]
      for(let k=0;k<8;k++) {
        const y=10.16+k*3.88
        pane(u,y,.118,bay?2*r*.86:2*r,bay?3.79:3.17,'steel',
          bay?(k===1||k===5?'bright':'soft'):undefined,warm)
      }
      if(bay) {
        for(const i of both)pier(b,u+i*r,10.1,40.51,.164,.2,oxide)
      }
      decal('slats',u,41.47,.081,step*.71,2.49)
      trim(()=>{
        for(const i of both) {
          b.box(u+i*step*.34,44.01,.116,.33,1.04,.29,lintel)
          b.box(u+i*step*.34,44.39,.133,.47,.36,.34,lime)
        }
      })
      const lit=random()<.23
      for (let k=0;k<4;k++) {
        pane(u,-12.76+k*3.47,.073,2*r,3.42,'steel',lit?'bright':random()<.69?'dark':'soft')
        flat(b,u,-12.87+k*3.47,.164,2*r+.22,.14,iron)
      }
      b.box(u,-12.92,.094,2*r+.41,.24,.34,lime)
      b.box(u,1.11,.126,2*r+.36,.15,.21,iron)
      arch(K,u,1.08,r,lit)
      for (const i of both) {
        pane(u+i*step*.183,5.37,.062,step*.33,2.56)
        b.box(u+i*r,-5.92,.078,.129,13.97,.23,shadow)
      }
      b.box(u,5.34,.11,step*.738,.157,.23,lime)
      if((j===1||j===2)&&dir==='N'||(dir==='E'&&j>4&&j<8))freight(K,u,step*.719,j<4?null:j-5)
      else if(j===(dir==='E'?2:0))service(K,u,-19.05,2.08,dir==='N'?'office':dir==='E'?'staff':null)
      else {
        pane(u,-17.66,.153,step*.59,2.38)
        b.box(u,-17.74,.102,step*.64,.17,.34,lime)
      }
    }
    if(dir==='N'||dir==='S'){
      b.box(0,-13.57,.099,16.93,1.15,.235,shadow)
      b.box(0,-13.51,.213,16.77,1.02,.08,rust)
      decal('station',0,-13.86,.289,15.75,.68,{color:0xfce3c9,kind:'brick'})
      // Raised, stepped central bay on the two short walls.
      for(let j=-2;j<=2;j++){
        const t=49.4-Math.abs(j)*1.47, u=j*2.37
        b.box(u,(t+44.98)*.5,-.14,2.39,t-44.98,1.31,red)
        b.box(u,t,-.14,2.61,.38,1.54,lime)
        b.box(u,t-.4,.38,2.41,.26,.5,lintel)
      }
      for(const j of [-2,-1,0,1,2])pier(b,j*.84,45.3,48.72-.58*Math.abs(j),.36,.736,lintel)
      solid(0,46.31,-.16,7.12,1.9,1.22)
      solid(0,48.3,-.16,2.43,2.08,1.22)
    }
  })
  for(const [i,z] of [53.5,71.5,89.5].entries())stack(K,R.x,z,R.top,[103,124,108][i],i)
  headhouse(K,-173.25,80.5,R.top,7,6,rust)
  for (const z of [62.35,80.62]) for (const side of both) {
    if(z>70&&side===-1)continue
    const x=R.x+side*6.92,y=R.top
    b.box(x,y+.42,z,5.3,.77,4.38,iron)
    K.ctx.solid(x,y+.43,z,5.3,.85,4.38)
    for(let j=0;j<8;j++) b.box(x,y+.86,z-1.75+j*.5,5.16,.12,.33,oxide)
    const v=z-6.21
    b.rod([x,y+.53,v],[x,y+.53,z-2],.43,bronze,10)
    b.rod([x,y+.53,v],[R.x,y+.53,v],.43,bronze,10)
    b.sphere(x,y+.53,v,.46,.46,.46,bronze,10,5)
    b.rod([x,y+.53,v+.54],[x,y+.53,v+.74],.49,iron,10)
    b.rod([x-side*.54,y+.53,v],[x-side*.74,y+.53,v],.49,iron,10)
  }
}

// The conveyor crossing leaves the lane open both above and below.
function crossing({b,ctx}) {
  const x=-148.1,y=-1.75,z=66.4,width=11
  b.push(x,y,z)
  b.box(0,0,0,width,.34,3.27,iron)
  b.box(0,3.35,0,width,.29,3.68,oxide)
  b.box(0,3.17,0,width,.18,3.56,shadow)
  ctx.solid(x,y,z,width,.34,3.27)
  ctx.solid(x,y+3.28,z,width,.43,3.68)
  for(const i of both) {
    const v=i*1.56
    for (let j=0;j<=6;j++) {
      const u=width*(j/6-.5)
      b.box(u,1.55,v,.16,3.21,.19,iron)
      if(j===6)continue
      const next=u+width/6
      b.beam([u,j%2?3.12:.17,v],[next,j%2?.17:3.12,v],.159,.15,bronze)
    }
    b.box(0,.94,v,width,.094,.14,oxide)
    b.box(0,.54,v,width,.068,.08,iron)
    b.box(0,-.03,v,width,.45,.21,oxide)
    b.box(i*3,3.07,0,1.6,.09,.22,led)
    ctx.box(x,y+1.58,z+v,width,3.2,.19)
    const u=i*(width/2-.38)
    b.box(u,1.57,0,.23,3,3.24,shadow)
    b.box(u-.13*i,1.39,0,.12,2.49,2.06,oxide)
    for(const j of both) {
      b.box(u-.21*i,1.9,j*.51,.13,1.06,.7,iron)
      b.box(u-.23*i,1.37,j*.16,.16,.41,.059,bronze)
    }
  }
  b.pop()
}

function sawtooth({b,pane,ctx},x,z,y) {
  const w=15.2
  b.push(x,0,z)
  for (let i=0;i<4;i++)pane(x+(i-1.5)*3.72,y+.24,z,3.67,1.86,'steel',i===1?'soft':'dark')
  b.box(0,y+.18,0,w,.27,.15,iron)
  b.box(0,y+2.18,0,w+.22,.165,.25,oxide)
  for(let i=-2;i<=2;i++)b.box(i*3.72,y+1.15,-.046,.13,2.23,.159,iron)
  for(const i of both) {
    const a=w/2*i
    const points=[[a,y,0],[a,y,-4.35],[a,y+2.16,0]]
    if(i<0)points.reverse()
    b.tri(...points,rust)
  }
  b.quad([-w/2,y+2.18,0],[w/2,y+2.18,0],[w/2,y,-4.35],[-w/2,y,-4.35],oxide)
  for(let j=-4;j<=4;j++)b.beam([j*1.79,y+2.22,0],[j*1.79,y+.06,-4.35],.057,.059,iron)
  b.pop()
  for (let j=0;j<10;j++) {
    const h=2.18*(.95-.1*j)
    ctx.solid(x,y+h*.5,z-.435*(j+.5),w,h,.435)
  }
}

// Alternating flights hung outside the machine shop. Each landing is a
// narrow perch with a clear opening behind the outboard stringers.
function stairs({b,panel},u,solid,trim){
  const w=7.26,h=3.86
  for(let j=1;j<=11;j++) {
    const y=-13.84+j*h, sign=j%2?1:-1
    b.box(u,y,.728,w,.169,1.59,iron)
    solid(u,y,.728,w,.169,1.59)
    for(const i of both) {
      const x=u+i*w*.5
      panel('rail',[x,y,0],[x,y,1.52],[x,y+.92,1.52],[x,y+.92,0],0x99949b,0x938994)
      b.box(x,y+.47,1.45,.083,.98,.086,iron)
      const a=u+i*w*.25
      panel('rail',[a-w*.25,y,1.47],[a+w*.25,y,1.47],[a+w*.25,y+.92,1.47],[a-w*.25,y+.92,1.47],0xc7b1a8,0x99939b)
    }
    if(j>1) {
      const a=u-2.31*sign,r=u+2.31*sign
      panel('rail',[a,y-h,.58],[a,y-h,1.39],[r,y,1.39],[r,y,.58],0xd6cbb2,0xae9995)
      b.beam([a,y-h,1.37],[r,y,1.37],.18,.15,iron)
      b.beam([a,y-h,.58],[r,y,.58],.18,.15,iron)
      b.beam([a,y-h+.96,1.44],[r,y+.96,1.44],.064,.061,bronze)
    }
    trim(()=>{
      b.box(u,y+.93,1.47,w,.081,.084,bronze)
      for(const i of both){
        const x=u+i*2.87
        b.beam([x,y-.96,.12],[x,y-.11,1.47],.103,.128,iron)
        b.box(x,y-.92,.141,.29,.31,.15,iron)
      }
    },false)
  }
  for(const i of both)b.box(u+i*.346,31.58,1.39,.075,5.37,.089,iron)
  trim(()=>{
    for(let j=0;j<14;j++)b.box(u,29.11+j*.368,1.41,.71,.053,.065,oxide)
  },false)
}

function works(K,low) {
  const {b,mass,faces,pane,band,roof,decal,random}=K
  const top=low?24.71:32.93, color=low?brick(0x966552):brick(0xb47054)
  const R=mass(-133.55,low?89:62.5,18.1,low?19.1:34.1,top,color)
  band(R,-14.57,.32,.28,basalt)
  band(R,-18.7,.81,.075,basalt)
  band(R,top-.71,.37,.39,red)
  roof(R,color,basalt)
  faces(R,(w,dir,solid,trim)=>{
    if(dir==='N'&&low)return
    const n=w>30?8:4, step=(w-1)/n
    eave(b,w,top,[[-.87,.09],[-.8,.48,shadow],[-.55,.62,oxide],[-.34,.64,iron],[-.29,.83,lime],[-.17,.83,lime],[-.11,.16,basalt]])
    if(dir==='E'&&!low)stairs(K,-step*2,solid,trim)
    if(dir!=='S'||low) {
      for(const y of low?[1.19,16.48]:[1.29,20.76]){
        eave(b,w,y,[[-.57,0],[-.49,.24,soot],[-.34,.37,lintel],[-.19,.46,low?oxide:rust],[-.07,0,lime]])
      }
    }
    if(low&&dir==='S'){
      for(const i of both) {
        const u=-step+i*.36,h=i===1?6.21:4.88
        b.rod([u,-13.13,.61],[u,top+h,.61],.244,i===1?oxide:iron,9)
        b.rod([u,top+h-.68,.61],[u,top+h,.61],.32,bronze,9)
        b.rod([u,top+h,.61],[u,top+h+.23,.61],.58,iron,9,.24)
        for(let k=0;k<8;k++)b.box(u,-12+k*5.14,.46,.57,.148,.78,iron)
        solid(u,top+h*.5,.61,.49,h,.49)
      }
    }
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*step
      const featured=low?i===1:i===n-1||i===n-2
      const offset=dir==='S'&&!low?24.71:1.47
      if(featured)flat(b,x,offset,.051,step*.83,top-.64-offset,low?rust:soot)
      for(let j=dir==='S'&&!low?10:4;j<(low?10:12);j++) {
        const y=-13.74+j*(low?3.82:3.86)
        if(featured&&!low) {
          for(const side of both)pane(x+step*side*.168,y,.11,step*.307,2.94,'arch',
            i===n-1&&j>7&&dir==='E'?'bright':undefined)
        } else pane(x,y,.097,step*.73,featured?3.16:2.78,'steel',featured&&j===6?'bright':undefined)
      }
      if(i>0&&(low||i%2===0)) {
        const u=x-step*.5
        pier(b,u,offset,top-.42,.56,.39,low?basalt:terracotta)
        b.box(u,top-.87,.28,.79,.52,.89,lime)
      }
      if(!low&&dir==='E'&&i>=4){
        if(i===4)decal('power',x+step*1.5,-13.55,.065,13.52,14.21,{color:0xe3cfd5,kind:'brick'})
      } else {
        const lit=random()<.18
        for(let j=0;j<(dir==='S'&&!low?0:4);j++) {
          const y=-13.74+j*(low?3.82:3.86)
          pane(x,y,.063,step*.73,low?2.46:2.97,'steel',lit&&j!==2?'bright':undefined)
          flat(b,x,y-.166,.144,step*.8,.162,lime)
        }
      }
      if(i===0||i===n-1)b.box(x+step*(i===0?-.5:.5),-14.3+(top+14.3)/2,.14,.57,top+14.3,.37,red)
      if(dir==='S'&&!low)continue
      if(i===0)service(K,x,-19.05,1.89,dir==='E'&&!low?'office':dir==='N'?'staff':null)
      else if(low||i%3===1)freight(K,x,step*.79,low&&dir==='E'?i-1:null)
      else pane(x,-17.88,.116,step*.68,2.4)
    }
  })
  if(low)for(let i=0;i<3;i++)sawtooth(K,R.x,85.5+5.12*i,top)
  else {
    headhouse(K,-130.72,72,top,6.48,6.3,rust)
    windingTower(K,R.x,56.13,top)
  }
}

// A clear center lane under the crossing, with deliveries waiting against
// the walls. Most small fittings drop out of the draw at skyline distance.
function deliveries({b,ctx}) {
  const timber={kind:'wood',color:0xae755b}, oak={kind:'wood',color:0xd09b6b}
  const ochre={kind:'paint',color:0xe6a54b}
  const ground=-19.2
  for(const [x,z,n] of [[-143.86,56.63,2],[-143.76,73.51,1],[-152.56,48.3,1],[-152.5,90.25,2]]) {
    ctx.solid(x,ground+.58*n,z,1.54,1.16*n,1.61)
    for(let i=0;i<n;i++) {
      b.push(x,ground+.58+i*1.16,z,.075*i)
      b.box(0,0,0,1.45,1.12,1.5,timber)
      for(const side of both){
        const u=side*.755
        b.box(0,side*.45,0,1.54,.15,1.61,oak)
        b.beam([u,-.43,-.7],[u,.43,.7],.13,.059,oak)
        b.beam([-.64,-.43,u],[.64,.43,u],.13,.059,oak)
        for(const j of both)b.box(u,0,j*.663,.083,.85,.132,oak)
        b.box(.46*side,0,0,.067,1.16,1.631,iron)
      }
      b.box(-.31,.15,.778,.32,.173,.03,lime)
      b.pop()
    }
  }
  // Roll-up door rain hood and the cast posts protecting its jambs.
  b.box(-152.29,-14.66,60.39,2.91,.17,17.84,oxide)
  b.box(-150.85,-14.77,60.39,.16,.27,17.89,iron)
  ctx.solid(-152.29,-14.69,60.39,2.91,.23,17.84)
  for(let i=0;i<=3;i++) {
    const z=51.68+i*5.805,x=-152.32
    b.beam([-153.49,-13.47,z],[-150.97,-14.59,z],.085,.085,iron)
    b.rod([x,ground,z],[x,ground+1.03,z],.14,ochre,8)
    b.rod([x,ground+.67,z],[x,ground+.86,z],.149,shadow,8)
    b.rod([x,ground,z],[x,ground+.17,z],.23,basalt,8,.19)
    ctx.box(x,ground+.5,z,.28,1,.28)
    if(i===3)continue
    b.box(-152.29,-14.79,z+2.91,.34,.12,1.6,iron)
    b.box(-152.29,-14.87,z+2.91,.24,.067,1.37,led)
    for(let j=0;j<5;j++)
      b.box(-151.63,ground+.017,z+.58+j*1.14,1.31,.034,.12,ochre,.62)
  }
  for(const [x,z,side] of [[-142.6,60.18,-1],[-153.6,75,1],[-142.6,88.8,-1]]) {
    b.box(x+.23*side,-17.64,z,.52,1.4,1.34,iron)
    for(const i of both) {
      const u=x+.23*side,v=z+.32*i
      b.rod([u,ground,v],[u,-14.71,v],.083,oxide,8)
      b.box(x+.51*side,-17.64,v,.085,1.29,.59,oxide)
      for(let k=0;k<4;k++) b.box(x+.57*side,-17.98+k*.099,v,.067,.047,.44,iron)
      b.box(x+.57*side,-17.34,v,.047,.162,.29,i<0?ochre:lime)
    }
  }
}

export function powerhouse(K) {
  station(K)
  works(K,false)
  works(K,true)
  crossing(K)
  K.detail(()=>deliveries(K))
}
