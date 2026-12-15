import {rng} from '../../batch.js'
import {bay,brick,cherry,gold,iron,lamp,local,margin,plate,red,sage,shell,soot,strip,tin,wood} from './metal.js'

const zinc={color:0x88979a,kind:'zinc'}
const rust={color:0x7d4137,kind:'iron'}
const milk={color:0xe0b795,kind:'ceramic'}
const glazing={kind:'glass',color:0x427582}
const amber={kind:'glass',color:0xeb9668,glow:-.87}

function band(b,r,y,h,ink,n=12){
  b.rod([0,y,0],[0,y+h,0],r,ink,n,r,false)
}

// Obsolete steam flues. Iron straps, a party-coloured brick throat,
// ladders on the landward side and a strip of soot under the cap.
export function flue(p,m,x,z,r,end,enamel=red) {
  const height=end-m.top
  const radius=t=>r*(1-.23*t)
  for(let i=0;i<3;i++) {
    const a=radius((i+.5)/3)
    p.solid(x,m.top+height*(i+.5)/3,z,2*a,height/3,2*a,{r:a})
  }
  margin(m,x,z,4*r,4*r)
  local(p,x,m.top,z,0,Infinity,b=>{
    b.rod([0,0,0],[0,height,0],r,brick,12,radius(1))
    band(b,radius(.91)+.11,height-2.61,2.58,enamel)
    band(b,radius(.81)+.075,height-4.25,1.71,milk)
  })
  local(p,x,m.top,z,0,190,b=>{
    b.rod([0,height-.47,0],[0,height+.09,0],radius(1)+.26,iron,12)
    b.rod([0,height+.095,0],[0,height+.16,0],radius(1)*.77,soot,12)
    b.rod([0,0,0],[0,1.24,0],r+.24,rust,12,r+.11)
    for(const t of [.21,.44,.69])band(b,radius(t)+.08,height*t,.177,iron)
    for(const s of [-1,1])b.beam([s*.27,.36,-r-.118],[s*.27,height+.44,-radius(1)-.118],.061,.09,gold)
    b.box(0,height+.229,-radius(1),.185,.286,.174,cherry)
  })
  local(p,x,m.top,z,0,68,b=>{
    for(let y=.32;y<height+.36;y+=.42){
      const v=-radius(y/height)-.115
      plate(b,0,y,v,.64,.041,tin)
      b.quad([-.32,y,v-.034],[-.32,y,v+.034],[.32,y,v+.034],[.32,y,v-.034],tin)
    }
    for(let i=0;i<12;i++) {
      const y=height-4.43,a=i*Math.PI/6
      const r1=radius(y/height)+.03,r2=r1+.008
      const h=1.5+(i*31%7)*.53
      b.tri([r1*Math.sin(a-.037),y,r1*Math.cos(a-.037)],[r2*Math.sin(a+.064),y,r2*Math.cos(a+.064)],
        [(radius((y-h)/height)+.015)*Math.sin(a),y-h,(radius((y-h)/height)+.015)*Math.cos(a)],rust)
    }
    for(const s of [-1,1])b.box(s*(r+.13),.53,.13,.87,1.06,1.45,iron)
  })
}

// A cantilevered gallery above the steam main on the turbine house.
// The heads of all three stacks meet the walk on their river side.
export function gallery(p,m){
  const x=27,z=15,y=m.top+14.1
  const girder=3.14
  margin(m,x,z+girder,39,4.4)
  p.solid(x,y-.167,z+girder,36.8,.334,2.16)
  p.solid(x,y+.501,z+girder+1.01,36.7,1.002,.095,{grip:false})
  p.solid(x,y-3.82,z,32,1.21,1.21)
  local(p,x,y,z,0,Infinity,b=>{
    b.box(0,-.167,girder,36.8,.334,2.16,bay)
    b.rod([-16,-3.82,0],[16,-3.82,0],.66,rust,8,.66,false)
  })
  local(p,x,y,z,0,165,b=>{
    for(const u of [-16,0,16]){
      for(const t of [-1,1]){
        b.beam([u+t*.86,-2.388,1.98],[u+t*.86,-.26,girder+.883],.148,.167,bay)
        b.box(u+t*.86,-.32,girder,.176,.292,2.29,iron)
      }
    }
    b.box(0,.948,girder+1.01,36.83,.12,.121,gold)
    b.box(0,-.163,girder+1.09,36.82,.216,.09,iron)
    for(let i=-10;i<=10;i++){
      const u=i*1.83
      b.box(u,.436,girder+1.01,.09,1.08,.13,bay)
      if(i<10)strip(b,u,i%2?.936:0,u+1.83,i%2?0:.936,girder+1.068,.059,bay)
    }
    for(const u of [-13,-6,-3,3,6,13])b.rod([u-.12,-3.82,0],[u+.12,-3.82,0],.83,iron,8)
  })
  local(p,x,y,z,0,72,b=>{
    for(let i=-23;i<=23;i++){
      const u=i*.776
      b.quad([u,.015,2.2],[u,.015,4.11],[u+.052,.015,4.11],[u+.052,.015,2.2],tin)
    }
    for(const u of [-8,8]) {
      b.box(u,-.84,3.24,.066,1.33,.077,iron)
      b.rod([u,-1.58,3.24],[u,-1.27,3.24],.31,iron,6,.079)
      b.box(u,-1.631,3.24,.28,.134,.26,lamp)
    }
  })
}

// Stencil number painted on a facet of the kiln. Cracks in each
// stroke leave small bridges of stone between the pieces of paint.
const numbers=['bc','abged','abgcd','fgbc']
const lines={a:[0,1.47,1.38,.27],b:[.683,.744,.263,1.132],c:[.683,-.742,.263,1.14],
  d:[0,-1.47,1.38,.27],e:[-.683,-.744,.263,1.133],f:[-.683,.744,.263,1.13],g:[0,0,1.38,.266]}
function stencil(b,r,h,number,paint){
  b.push(0,h*.54,0,Math.PI/12)
  const z=r*Math.cos(Math.PI/12)+.069
  for(const s of numbers[number]) {
    const [x,y,w,d]=lines[s]
    plate(b,x,y,z,w,d,paint)
  }
  plate(b,0,-2.02,z,1.55,.126,paint)
  b.pop()
}

// Grain cells from the old bakery, with a covered conveyor on the common roof.
export function bins(p,m,x,z,r,count,end,paint=sage) {
  const h=end-m.top,step=2*r+.07,w=step*count-2.07
  const xs=Array.from({length:count},(_,i)=>x+step*(i-(count-1)/2))
  margin(m,x,z,w+4,r*2+4)
  for(const u of xs)p.solid(u,m.top+h/2,z,2*r,h,r*2,{r})
  p.solid(x,end+1.32,z,w,2.64,3.65)
  local(p,x,m.top,z,0,Infinity,b=>{
    for(const u of xs) b.rod([u-x,0,0],[u-x,h,0],r,{kind:'stone',color:0xb7a38d},12)
    b.box(0,h+1.32,0,w,2.64,3.65,paint)
  })
  local(p,x,m.top,z,0,190,b=>{
    b.box(0,h+2.71,0,w+.46,.22,4.17,tin)
    for(const side of [-1,1]) {
      plate(b,0,h+1.26,side*1.89,w-.58,1.58,soot)
      for(let u=1.77;u<w-2;u+=2.2)plate(b,u-w/2,h+1.25,side*1.94,1.98,1.39,
        u<4.1||u>17&&u<22?amber:glazing)
    }
    const random=rng(m.seed)
    for(const [n,u] of xs.entries()) {
      b.push(u-x)
      band(b,r+.08,h-2.45,2.42,paint)
      band(b,r+.068,.061,2.1,rust)
      stencil(b,r,h,n,paint)
      for(let i=0;i<12;i++) {
        if(i<2||random()<.189)continue
        b.push(0,0,0,i*Math.PI/6)
        const y=h-2.429,drip=h*(.05+random()*.39)
        const w=.09+random()*.22
        b.tri([-w,y,r+.045],[w,y,r+.051],[.035,y-drip,r+.028],{color:0x987f6b,kind:'stone'})
        b.pop()
      }
      b.pop()
    }
  })
  local(p,x,m.top,z,0,82,b=>{
    for(const u of xs) {
      b.push(u-x)
      for(let i=0;i<4;i++)band(b,r+.043,2.7+i*(h-5.71)/3,.104,iron)
      b.box(0,h+.098,r-.997,1.622,.193,1.12,rust)
      plate(b,0,h+.159,r-.425,.643,.069,shell)
      b.box(0,h+.227,r-.989,1.074,.092,.717,tin)
      b.rod([0,h+.02,-r+.8],[0,h+.24,-r+.8],.49,soot,8)
      b.pop()
    }
    const u=w*.5+.91
    for(const s of [-1,1])b.box(u,h*.5,s*.353,.06,h,.061,iron)
    for(let y=.45;y<h;y+=.46) {
      b.quad([u,y-.022,-.4],[u,y+.022,-.4],[u,y+.022,.4],[u,y-.022,.4],iron)
      b.quad([u-.042,y,-.4],[u-.042,y,.4],[u+.042,y,.4],[u+.042,y,-.4],tin)
    }
    b.box(u-.31,h-.1,0,.86,.24,1.62,iron)
  })
}

// An original freight crossing. Each end meets a brick wall, or in
// the open version lands flush on the edge of a flat factory roof.
export function crossing(p,x1,z1,x2,z2,y,closed=false,paint=bay){
  const w=Math.hypot(x2-x1,z2-z1),x=(x1+x2)/2,z=(z1+z2)/2
  const a=Math.atan2(z1-z2,x2-x1)
  const d=closed?3.49:3.07, h=closed?3.44:.91
  p.solid(x,y+(closed?h/2:0)-.21,z,w,closed?h+.42:.42,d,{yaw:a})
  if(!closed)for(const s of [-1,1]) {
    const v=s*(d*.5-.032)
    p.solid(x+v*Math.sin(a),y+h*.5,z+v*Math.cos(a),w,h,.085,{yaw:a,grip:false})
  }
  const bays=Math.max(2,Math.round(w/(closed?3.71:2.68)))
  local(p,x,y,z,a,Infinity,b=>{
    b.box(0,-.21,0,w,.42,d,iron)
    if(closed){
      b.box(0,h-.11,0,w,.22,d+.25,tin)
      for(const s of [-1,1])plate(b,0,h*.5,s*d*.5,w,h,glazing)
    }
  })
  local(p,x,y,z,a,211,b=>{
    for(const s of [-1,1]){
      b.push(0,0,0,s<0?Math.PI:0)
      const u=d*.5
      b.box(0,.012,u,w,.33,.16,paint)
      b.box(0,h-.027,u,w,.12,.109,paint)
      if(closed) {
        plate(b,0,.52,u+.054,w,.82,paint)
        plate(b,0,3.042,u+.054,w,.53,paint)
      }
      for(let i=0;i<bays;i++) {
        const from=w*(i/bays-.5),to=from+w/bays
        strip(b,from,i%2?h:0,to,i%2?0:h,u+.131,closed?.154:.097,paint)
        plate(b,from+.055,h*.5,u+.14,.11,h,iron)
        if(closed&&i===1)plate(b,(from+to)*.5,1.875,u+.044,w/bays-.18,1.78,amber)
      }
      b.pop()
    }
  })
  local(p,x,y,z,a,96,b=>{
    for(const s of [-1,1]) {
      const v=s*(d*.5+.15)
      b.box(0,.14,v,w,.051,.09,gold)
      if(closed) {
        b.box(0,1.98,v,w,.075,.07,iron)
        b.box(0,.91,v,w,.08,.07,iron)
      }
      for(let k=0;k<bays;k++) {
        const u=w*(k/bays-.5)
        b.box(u+.11,h*.5,v,.11,h,.14,paint)
        plate(b,u+w/bays*.5,h*.52,v,.062,h*.9,tin)
      }
    }
    for(let i=0;i<bays;i++) {
      const u=((i+.5)/bays-.5)*w
      b.box(u,-.49,0,.14,.16,d+.07,iron)
      if(!closed)b.box(u,.027,0,.36,.057,d-.26,wood)
    }
    b.box(0,-.671,-.37,.77,.22,.42,soot)
    b.box(0,-.79,-.37,.69,.033,.361,lamp)
  })
}

// The steep glass façade of a run of industrial northlights leaves
// a gentle zinc slope facing the sun. One continuous walkable pitch.
export function saw(p,m,x,z,w,d,h,paint=bay) {
  const r=w*.5,v=d*.5,low=.342,y=m.top
  margin(m,x,z,w+1.4,d+1.6)
  p.solid(x,y+low*.5,z,w,h,d,{slope:(h-low)/d})
  local(p,x,y,z,0,Infinity,b=>{
    plate(b,0,h/2,v,w,h,iron)
    plate(b,0,low/2,-v,w,low,paint)
    for(const s of [-1,1]) {
      b.quad([s*r,0,v],[s*r,0,-v],[s*r,low,-v],[s*r,h,v],paint)
    }
    b.quad([-r,h,v],[r,h,v],[r,low,-v],[-r,low,-v],zinc)
  })
  local(p,x,y,z,0,167,b=>{
    const k=Math.round(w/2.36),pitch=w/k
    b.box(0,h-.049,v,w+.132,.142,.311,paint)
    b.box(0,.186,v,w+.09,.271,.234,tin)
    for(let i=0;i<k;i++){
      const u=pitch*(i+.5)-r
      plate(b,u,h*.521,v+.062,pitch-.182,h-.597,(i*19+p.k)%7>4?amber:glazing)
      const q=u-pitch*.5
      b.quad([q-.027,h+.046,v],[q+.027,h+.046,v],[q+.027,low+.046,-v],[q-.027,low+.046,-v],iron)
    }
  })
  local(p,x,y,z,0,72,b=>{
    b.box(0,h*.63,v+.086,w,.062,.078,soot)
    for(const s of [-1,1]) {
      b.beam([s*r,low,-v],[s*r,h,v],.16,.111,tin)
      b.box(s*r,h*.5,v,.176,h,.215,bay)
    }
    const k=Math.round(w/2.36),pitch=w/k
    for(let i=0;i<k;i++) {
      const u=pitch*(i+.5)-r
      plate(b,u,h*.521,v+.089,.05,h-.355,iron)
      if(i%5<2)b.tri([u+.139,h*.588,v+.093],[u+.98,h*.586,v+.093],[u+.974,h*.394,v+.093],{...zinc,ao:.79})
    }
  })
}

// A long raised strip of shop windows brings north light down into
// the sorting rooms. Its upper level is narrow enough for a running jump.
export function monitor(p,m,x,z,w,d,h=3.8,tone=sage) {
  const y=m.top,lit=h*.61
  margin(m,x,z,w+2,d+2)
  p.solid(x,y+h*.5,z,w,h,d)
  local(p,x,y,z,0,Infinity,b=>{
    b.box(0,h*.5,0,w,h,d,tone)
    b.box(0,h-.11,0,w+.54,.34,d+.41,zinc)
  })
  local(p,x,y,z,0,175,b=>{
    for(let i=0;i<4;i++) {
      const side=i%2?d:w, edge=(i%2?w:d)*.5
      b.push(0,0,0,i*Math.PI/2)
      plate(b,0,h*.52,edge+.04,side-.52,lit+.34,iron)
      const n=Math.round((side-.5)/2.31)
      for(let j=0;j<n;j++) {
        const c=((j+.5)/n-.5)*(side-.62)
        plate(b,c,h*.52,edge+.12,(side-.62)/n-.127,lit,i===0&&(j===0||j===n-2)?amber:glazing)
      }
      b.pop()
    }
  })
  local(p,x,y,z,0,68,b=>{
    for(const s of [-1,1]) {
      b.box(0,h*.52,d*.51*s,w,.053,.21,tin)
      b.box(0,h*.52-lit*.5-.14,d*.5*s,w,.16,.4,shell)
    }
    for(let u=-w*.5+.76;u<w*.5;u+=1.6)b.box(u,h+.09,0,.036,.068,d+.39,tin)
    for(const s of [-1,1]){
      b.box(w*.5*s,.49,0,.32,1.04,1.74,iron)
      b.box((w*.5+.17)*s,.59,0,.034,.74,1.54,soot)
    }
  })
}
