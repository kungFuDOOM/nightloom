import {iron,oxide,shadow,bronze,brass,lime,basalt,brick,stone,both,eave,pier,flat} from './fabric.js'

const cream=stone(0xe1b78b), slate={kind:'zinc',color:0x416975}
const patina={kind:'zinc',color:0x539788}
const red=brick(0xa65b49)

// Faceted oriel above the corner café. A second, much steeper curve in
// the copper roof turns the cap into a fine point against the skyline.
function oriel({ctx,b,turn,pane},base) {
  const x=-129.6,z=124.6,n=10, angle=2*Math.PI/n
  const ring=(y,h,r,t,c,cap=false)=>b.rod([x,y,z],[x,y+h,z],r,c,n,t,cap)
  const solid=(y,h,r)=>ctx.solid(x,y+h/2,z,r*2,h,r*2,{r})
  const top=base+5.2
  ring(base,5.2,3.41,3.41,red)
  solid(base,5.2,3.31)
  ring(base,.42,3.69,3.65,bronze,true)
  ring(top-.64,.55,3.42,3.98,cream)
  ring(top-.09,.29,3.98,3.98,slate,true)
  const roof=[[.17,3.87],[1.76,3.52],[3.11,2.6],[4.07,1.41],[5.33,.84],[7.51,.21]]
  for(let i=1;i<roof.length;i++) {
    const [a,r]=roof[i-1],[c,t]=roof[i]
    ring(top+a,c-a,r,t,i===3?oxide:patina)
    if(i>1)ring(top+a-.02,.11,r+.06,r+.06,slate,true)
  }
  solid(top,.17,3.78)
  for(let i=1;i<roof.length;i++){
    const [a,r]=roof[i-1],[c,t]=roof[i]
    const count=Math.ceil((c-a)/.45)
    for(let j=0;j<count;j++)
      solid(top+a+j*(c-a)/count,(c-a)/count,(r+(t-r)*(j+.5)/count)*.98)
  }
  for(let j=0;j<n;j++) {
    const a=(j+.5)*angle
    turn(x,z,a,()=>{
      pane(0,base+.68,3.301,1.32,3.55,'arch',j%3===0?'bright':'soft')
      b.box(0,base+.65,3.34,1.58,.19,.27,cream)
      b.box(-1,base+2.35,3.14,.29,4.56,.42,cream)
      b.box(-1,base+4.19,3.21,.48,.49,.58,lime)
    })
    const seam=(y,r)=>[x+Math.sin(j*angle)*(r+.03),top+y,z+Math.cos(j*angle)*(r+.03)]
    for(let i=1;i<roof.length;i++)
      b.beam(seam(...roof[i-1]),seam(...roof[i]),.093,.09,i===5?bronze:slate)
  }
  ring(top+7.44,1.5,.167,.055,brass,true)
  b.sphere(x,top+7.6,z,.31,.34,.31,brass,8,4)
}

export function mansard(K,base) {
  const {b,ctx,faces,pane}=K
  const top=base+4.55
  const R=K.mass(-135,125.44,18.62,10.14,top,red,base)
  faces(R,(w,dir)=>{
    const n=w>12?6:3, step=(w-1.28)/n
    eave(b,w,top,[[-.71,0],[-.58,.32,basalt],[-.23,.62,cream],[-.09,.62,bronze],[0,.59,iron],
      [3.78,-1.16,slate],[3.91,-1.05,patina],[4.04,-1.05,iron]])
    for(let i=0;i<n;i++){
      const x=(i-(n-1)*.5)*step
      pane(x,base+.64,.071,1.47,2.91,'arch')
      if((dir==='N'&&i<3)||dir==='E')continue
      b.box(x,top+1.23,.026,1.64,2.67,1.01,patina)
      pane(x,top+.25,.603,1.22,2.08,'home')
      b.box(x,top+2.52,.073,2,.17,1.27,bronze)
      b.tri([x-.96,top+2.55,.701],[x+.96,top+2.55,.701],[x,top+3.19,.701],cream)
    }
    for(let j=0;j<n*2;j++){
      const u=(j/n-.942)*.5
      b.beam([u*(w+1.22),top,.6],[u*(w-2.45),top+3.86,-1.13],.069,.078,oxide)
    }
  })
  b.box(R.x,top+3.99,R.z,R.w-2.06,.13,R.d-2.06,slate)
  for(let i=0;i<12;i++) {
    const h=4.04/12, offset=1.18-3.5*(i+.5)/12
    ctx.solid(R.x,top+h*(i+.5),R.z,R.w+offset,h,R.d+offset)
  }
  oriel(K,top+4.04)
  for(const i of both){
    const x=-141+i*.51
    b.box(x,top+4.67,125.5,.87,1.59,1.15,red)
    b.box(x,top+5.46,125.5,1,.21,1.29,lime)
    b.rod([x,top+5.46,125.5],[x,top+6.37,125.5],.25,bronze,8)
  }
  ctx.solid(-141,top+4.81,125.5,1.95,1.54,1.15)
}

// Barrel light of the old composing room. The lantern ribs turn into
// braces for the long panes along the east wall.
function composingRoom(K,floor) {
  const {b,ctx,pane,faces}=K
  const x=-162.88,z=163.6,top=floor+4.48
  const R=K.mass(x,z,9.1,14.41,top,brick(0x704554),floor)
  faces(R,w=>{
    const n=w>10?4:3, step=(w-.94)/n
    for(let i=0;i<n;i++){
      pane(step*(i-(n-1)*.5),floor+.68,.087,step*.84,2.91)
      pier(b,(i-n*.5)*step,floor,top,.37,.34,bronze)
    }
  })
  K.band(R,top-.165,.37,.48,iron)
  const pt=(i,t)=>[x+4.51*Math.cos(i*Math.PI/12),top+3.67*Math.sin(i*Math.PI/12),z+t]
  for(let i=0;i<12;i++){
    const c={kind:'glass',color:[0x4e6a7d,0x485575,0x746e8b][i%3],glow:.26}
    b.quad(pt(i,-7.21),pt(i+1,-7.21),pt(i+1,7.21),pt(i,7.21),c)
    for(const s of both) {
      const tri=[[x,top,z+s*7.21],pt(i,s*7.21),pt(i+1,s*7.21)]
      if(s<0)tri.reverse()
      b.tri(...tri,i%2?oxide:iron)
    }
    b.beam(pt(i,-7.29),pt(i,7.29),.115,.15,bronze)
  }
  for(let j=-2;j<=2;j++) for(let i=0;i<12;i++)
    b.beam(pt(i,3.59*j),pt(i+1,3.59*j),.171,.163,iron)
  for(let j=0;j<16;j++){
    const h=3.67/16, t=(j+.5)/16
    ctx.solid(x,top+h*(j+.5),z,9.02*Math.sqrt(1-t*t),h,14.42)
  }
}

export function gallery(K,floor) {
  composingRoom(K,floor)
  const {b,faces,pane,band}=K
  const cx=-167.34, z=148.43, y=28.24
  const R=K.mass(cx,z,3.72,13.18,y+3.8,oxide,y)
  for(const s of both)for(const side of both) {
    K.ctx.box(cx+side*1.91,y-1.22,z+s*5.86,.36,2.44,1.46)
    K.ctx.box(cx+side*1.91,y-.67,z+s*4.18,.36,1.34,1.9)
  }
  band(R,y+.3,.52,.27,iron)
  band(R,y+3.68,.32,.34,bronze)
  faces(R,(w,dir)=>{
    if(w<5)return
    for(let i=-2;i<=2;i++) {
      const x=i*2.49
      pane(x,y+.69,.079,2.21,2.57,'steel',i%2?'soft':'bright')
      b.box(x-1.23,y+1.91,.14,.18,3.36,.26,iron)
    }
    // Arch ribs are tied into the two piers with gussets at the springing.
    const pt=(j,h,t)=>[w/2*(j/6-1),y-.19-2.52*(j/6-1)**2+h,t]
    for(let j=0;j<12;j++){
      b.beam(pt(j,0,.027),pt(j+1,0,.027),.34,.36,oxide)
      if(j!==0) {
        const a=pt(j,0,.093)
        b.beam(a,[a[0],y+.04,.093],.091,.14,bronze)
      }
    }
    for(const s of both)b.box(s*(w/2-.24),y-1.34,.072,.43,2.87,.56,iron)
  })
}
