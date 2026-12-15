import {iron,shadow,bronze,oxide,brass,basalt,both,eave,pier,flat} from './fabric.js'

const ochre={kind:'paint',color:0xe8a33e}
const rust={kind:'iron',color:0x8e4d39}
const steel={kind:'iron',color:0x274754}
const teal={kind:'zinc',color:0x337983}
const rimLight={kind:'paint',color:0xffcf6b}

// Wheel faces in the plane of the avenue. The groove separates the bright
// outer lip from a cooler return. The spokes and hub remain visible through it.
function wheel(b,y,z) {
  const n=22
  const profile=[[3.04,-.31],[3.39,-.31,ochre],[3.39,-.2,rust],
    [3.26,.2,iron],[3.39,.2,shadow],[3.39,.31,rimLight],[3.04,.31,ochre],[3.04,-.31,rust]]
  function ring(j,[r,v]){
    const a=j*2*Math.PI/n
    return [r*Math.cos(a),y+r*Math.sin(a),z+v]
  }
  for(let j=0;j<n;j++) {
    for(let k=1;k<profile.length;k++){
      const a=profile[k-1],d=profile[k]
      b.quad(ring(j,a),ring(j+1,a),ring(j+1,d),ring(j,d),d[2])
    }
    if(j%2===0) {
      const t=ring(j,[3.17,0])
      b.beam([0,y,z],t,.135,.26,ochre,[0,0,1])
    }
  }
  b.rod([0,y,z-.52],[0,y,z+.52],.71,ochre,12)
  b.rod([0,y,z-.62],[0,y,z+.62],.48,rust,10)
}

function headframe({b,ctx,detail},x,z,base) {
  const angle=Math.PI/2, y=base+9.24
  b.push(x,0,z,angle)
  b.rod([0,y,-5.21],[0,y,5.21],.25,oxide,10)
  ctx.solid(x,y,z,4.78,.52,.52)
  b.box(0,base+.71,0,8.47,1.43,8.17,steel)
  b.box(0,base+1.46,0,8.89,.21,8.41,oxide)
  ctx.solid(x,base+.8,z,8.41,1.6,8.89)
  for(const side of both) {
    const v=side*2.72
    wheel(b,y,v)
    // Thin peripheral strips leave the dark gaps in the spokes open.
    const mid=x+v
    ctx.solid(mid,y,z,1.24,1.29,1.31)
    for(const i of both) {
      ctx.solid(mid,y+i*3.14,z,.62,.44,2.84)
      ctx.box(mid,y,z+i*3.14,.62,2.86,.44)
      for(const j of both)ctx.box(mid,y+i*2.21,z+j*2.21,.62,1.48,1.49)
    }
    ctx.box(x+side*4.21,y,z,1.88,.51,.51)
    const u=side*4.57
    b.box(0,y-.5,u,2.81,.6,.63,rust)
    b.box(0,y-.16,u,1.24,.61,.73,ochre)
    ctx.solid(x+u,y-.5,z,.63,.6,2.81)
    for(const sign of both){
      const root=[sign*6.72,base,u], tip=[sign*.69,y-.54,u]
      b.beam(root,tip,.57,.63,ochre,[0,0,1])
      b.beam([root[0],base,u+.34*side],[tip[0],tip[1],u+.34*side],.136,.088,rust)
      b.box(root[0],base+.4,u,1.48,.79,1.21,iron)
      b.box(root[0],base+.77,u,1.53,.15,1.34,ochre)
      for(let k=0;k<9;k++) {
        const t=(k+.5)/9
        ctx.box(x+u,base+8.7*t,z-sign*(6.72-6.03*t),.63,8.7/9,.72)
      }
      // Two cables disappear into the winding room below.
      b.beam([sign*3.38,y,v],[sign*3.38,base+1.52,v],.062,.062,shadow)
    }
    b.box(0,base+4.01,u,8.04,.26,.51,ochre)
    b.box(0,base+2.05,u,10.93,.23,.44,iron)
  }
  b.pop()
  for(const i of both) {
    b.box(x,base+.34,z+i*6.72,10.37,.68,.48,iron)
    ctx.solid(x,base+.34,z+i*6.72,10.37,.68,.48)
  }
  detail(()=>{
    b.push(x,0,z,angle)
    for(const i of both){
      const v=i*4.61
      for(const sign of both) {
        b.beam([sign*5,base+2.05,v],[0,base+4.01,v],.13,.176,rust)
        b.beam([sign*3.94,base+4.01,v],[0,y-.71,v],.14,.14,iron)
      }
      for(let k=0;k<4;k++)b.box((k-1.5)*.59,y-.51,v+.313*i,.08,.08,.21,brass)
    }
    b.pop()
  },true)
}

export function windingTower(K,x,z,base) {
  const {b,mass,band,faces,pane,decal,roof}=K
  const step=3.86, shoulder=base+7*step, top=base+39.5
  const R=mass(x,z,16.2,18.61,shoulder,steel,base)
  band(R,base+.22,.46,.49,iron)
  band(R,base+.49,.087,.55,ochre)
  band(R,shoulder-.51,.42,.36,oxide)
  band(R,shoulder-.27,.19,.55,ochre)
  band(R,shoulder-.04,.24,.37,teal)
  faces(R,(w,dir,solid,trim)=>{
    const pitch=(w-.78)/4
    const warm=dir==='N'||dir==='W'
    const tint=warm?[1.13,1.01,.91]:[.77,1.24,1.43]
    for(let j=-2;j<=2;j++) {
      const u=j*pitch
      pier(b,u,base,shoulder-.63,j===0?.93:.53,.44,teal)
      flat(b,u,base,.486,.096,shoulder-base-.72,ochre)
      b.box(u,base+.39,.36,j===0?1.21:.86,.69,.81,oxide)
      b.box(u,base+.74,.39,j===0?1.34:.94,.17,.91,bronze)
      trim(()=>{
        for(const sign of both)b.box(u+.209*sign,base+.41,.831,.099,.107,.086,brass)
      },false)
    }
    for(let j=0;j<7;j++) {
      for(let i=0;i<4;i++){
        const u=(i-1.5)*pitch
        if(j===3)decal('slats',u,base+j*step+.42,.12,pitch*.82,2.97)
        else pane(u,base+.4+j*step,.096,pitch*.81,3.17,'steel',j===6&&i===2?'bright':undefined,tint)
      }
    }
    // The two continuous yellow trusses screen a full-height louver belt.
    const y=base+3*step
    for(const i of [0,1])b.box(0,y+.25+3.35*i,.42,w+.51,.23,.42,ochre)
    trim(()=>{
      for(let j=0;j<6;j++){
        const a=w*(j/6-.5)
        b.beam([a,y+(j%2?3.6:.25),.51],[a+w/6,y+(j%2?.25:3.6),.51],.18,.17,ochre)
      }
    })
  })
  const crown=mass(x,z,13.11,16.48,top,teal,shoulder)
  roof(crown,iron,bronze)
  band(crown,top-.58,.34,.9,shadow)
  band(crown,top-.41,.19,.93,ochre)
  faces(crown,(w,dir)=>{
    eave(b,w,shoulder,[[0,1.03],[2.27,.57,oxide],[2.45,.56,iron],[2.76,.18,brass],[2.89,.13,bronze]])
    const n=dir==='E'||dir==='W'?5:4, pitch=(w-.9)/n
    for(let j=0;j<n;j++){
      const u=pitch*(j-(n-1)*.5)
      for(let h=0;h<2;h++)pane(u,shoulder+3.24+h*4.05,.109,pitch*.86,3.69,'steel',
        h===1&&j!==0?'bright':'dark',[1.21,.99,.82])
      pier(b,u-pitch/2,shoulder+2.18,top-.61,.251,.42,steel)
    }
    flat(b,0,shoulder+6.91,.26,w,.35,iron)
    for(const i of both)pier(b,i*(w/2-.41),shoulder,top,.68,.64,ochre)
  })
  headframe(K,x,z,top)
}
