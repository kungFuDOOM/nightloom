export const metal=color=>({color,kind:'iron'})
export const brick=color=>({color,kind:'brick'})
export const stone=color=>({color,kind:'stone'})
export const tube=(color,glow=-1.24)=>({color,glow,kind:'glass'})
export const iron=metal(0x373344), copper=metal(0x428078), brass=metal(0xc68c59)
export const edge=stone(0xdca780), coal=stone(0x4b3647)
export const both=[-1,1]

export function panel(b,x,y,z,w,h,style,uv) {
  const l=x-w/2,r=x+w/2
  b.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],style,uv)
}

// Almost all the brick and cast decoration shares a bed with the wall.
// Draw the exposed faces only. Tops are covered by the next coping.
export function pier(b,x,a,h,w,z,style) {
  const l=x-w/2,r=x+w/2
  panel(b,x,a,z,w,h-a,style)
  b.quad([l,a,0],[l,a,z],[l,h,z],[l,h,0],style)
  b.quad([r,a,z],[r,a,0],[r,h,0],[r,h,z],style)
}
export function sill(b,x,y,w,z,h,style) {
  const l=x-w/2,r=x+w/2
  panel(b,x,y-h,z,w,h,style)
  b.quad([l,y,z],[r,y,z],[r,y,0],[l,y,0],style)
}

// Follow a section around the street corner. A negative return carries
// the flashing over a knee wall on the roof side.
export function mold(b,w,base,section) {
  for(let i=1;i<section.length;i++) {
    const [a,z]=section[i-1],[h,t,paint]=section[i]
    b.quad([-w/2-z,base+a,z],[w/2+z,base+a,z],[w/2+t,base+h,t],[-w/2-t,base+h,t],paint)
  }
}

function coping(color,dark) {
  return [[-.35,0],[-.32,.28,dark],[-.18,.31,color],[-.09,.13,dark],
    [.42,.13,color],[.42,.22,dark],[.54,.22,dark],[.54,-.26,edge],[0,-.26,dark]]
}

export function terrace(f,y,color,dark=iron) {
  mold(f.b,f.width,y,coping(color,dark))
  f.ledge(0,y+.27,-.025,f.width+.22,.54,.37,{grip:false,tag:'parapet'})
}

export function exit(f,x,y,style,width=1.2) {
  const b=f.b
  pier(b,x,y,y+2.42,width+.27,.14,iron)
  panel(b,x,y+.05,.18,width,2.29,style)
  panel(b,x,y+1.38,.22,width*.53,.53,iron)
  panel(b,x,y+1.42,.24,width*.49,.45,tube(0xf9c596,-.95))
  b.box(x+.32,y+1.1,.245,.215,.044,.103,brass)
  b.box(x,y+2.53,.19,width+.44,.16,.44,iron)
  panel(b,x,y+2.56,.417,.39,.08,tube(0xffdfa6))
  b.box(x,y+.055,.195,width+.32,.11,.455,edge)
}

// The same battered window units turn up on several converted floors.
export function condenser(b,x,y) {
  b.box(x,y+.2,.234,.9,.4,.49,stone(0xb6917d))
  panel(b,x-.05,y+.036,.495,.686,.307,iron)
  for(let i=0;i<4;i++)panel(b,x-.05,y+.07+i*.07,.504,.69,.023,metal(0x877987))
  for(const sign of both)b.beam([x+sign*.305,y-.29,.014],[x+sign*.305,y,.38],.046,.057,iron)
}

// Close a short return between the long coping and the next wall. These
// little end bays are often the first place a visitor sees on a fly-by.
export function returns(f,y,inset,color,dark=iron) {
  const {b,width}=f
  const cap=coping(color,dark)
  for(const sign of both) {
    const x=sign*(width-inset)/2
    const l=z=>sign<0?-width/2-z:width/2-inset
    const r=z=>sign<0?-width/2+inset:width/2+z
    for(let i=1;i<cap.length;i++) {
      const [a,z]=cap[i-1],[h,t,style]=cap[i]
      b.quad([l(z),y+a,z],[r(z),y+a,z],[r(t),y+h,t],[l(t),y+h,t],style)
    }
    f.ledge(x,y+.27,-.025,inset,.54,.37,{grip:false,tag:'parapet'})
  }
}

// Old lead-lined boxes planted with boxwood and rust-coloured sedge.
// The leaves stay low and wind-pruned on the exposed end of each terrace.
export function bed(t,x,y,z,yaw,width,fall=false) {
  const {b,dice,solid}=t
  const tips=[]
  b.push(x,y,z,yaw)
  const fired=stone(fall?0xa95e43:0x806054)
  b.box(0,.069,0,width-.11,.138,.636,iron)
  b.box(0,.296,0,width,.386,.758,fired)
  b.box(0,.477,0,width+.081,.098,.827,edge)
  b.box(0,.527,0,width-.106,.04,.691,coal)
  const count=Math.ceil(width/.62),step=width/count
  for(let i=0;i<count;i++) {
    const x=(i+.5-count/2)*step
    const h=.185+.327*dice()
    const light=fall?[0xa55f38,0xd89243,0xefaf47]:[0x2e5352,0x466459,0x9a9c55]
    const p=(k,r,h)=>[x+Math.sin(Math.PI*.4*k)*step*r,h,.34*r*Math.cos(Math.PI*.4*k)]
    for(let j=0;j<5;j++) {
      const a=p(j,.7,.49),q=p(j+1,.7,.49),r=p(j+1,1,.5+h*.58),s=p(j,1,.5+h*.58)
      b.quad(a,q,r,s,{kind:'leaf',color:light[j%2]})
      b.tri(s,r,[x+.088,.52+h,.028],{kind:'leaf',color:light[j%2+1]})
      const tip=p(j+.8,.84,.789+h*(.28+.92*dice()))
      tips.push([p(j-.08,.57,.646),p(j+.913,.618,.668),tip,light[(i+j)%3],light[(i+j+1)%3]])
    }
  }
  b.pop()
  t.detail(b=>{
    b.push(x,y,z,yaw)
    for(const [a,c,p,front,back] of tips) {
      b.tri(a,c,p,{kind:'leaf',color:front})
      b.tri(c,a,p,{kind:'leaf',color:back})
    }
    b.pop()
  })
  solid(x,y+.429,z,width,.858,.81,{yaw,grip:false,tag:'planter'})
}

// Short steel guard on the French windows. It projects just far enough
// to catch a broken bright line at sunset.
export function guard(b,x,y,z,width,style) {
  b.box(x,y+.907,z,width+.114,.064,.087,style)
  b.box(x,y+.051,z/2,width+.044,.093,z+.083,iron)
  for(const s of both)b.box(x+s*width/2,y+.903,z/2,.069,.067,z,style)
  const count=Math.ceil(width/.289)
  for(let i=0;i<=count;i++) {
    const h=width*(i/count-.5)
    panel(b,x+h,y+.022,z+.017,i%3===0?.058:.034,.879,iron)
    b.quad([x+h+.019,y+.022,z-.016],[x+h-.019,y+.022,z-.016],
      [x+h-.019,y+.903,z-.016],[x+h+.019,y+.903,z-.016],iron)
  }
}
