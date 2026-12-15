import { brass,gold,copper,patina,bronze,oyster,jade,pearl,panel,mark } from './materials.js'

const moon={color:0x73bbbb,kind:'glass',glow:-.98}
const wine={color:0x8c3943,kind:'ceramic'}
const glass={color:0x38586c,kind:'glass',glow:-.47}
const emerald={color:0x61a592,kind:'ceramic'}
const pi=Math.PI
function arc(b,x,y,r,a,t,z,c,w,n,thin=1) {
  for(let i=0;i<n;i++){
    const q=a+(t-a)*i/n,v=a+(t-a)*(i+1)/n
    mark(b,x+r*Math.cos(q),y+r*Math.sin(q)*thin,x+r*Math.cos(v),y+r*Math.sin(v)*thin,z,w,c)
  }
}

// A single cast seal, high over each central gate. The central pieces
// have enamel between the bronze ribs and a warm reflection on the bevel.
function gem(b,r,z) {
  const base=[0,-r*.82,z], high=[0,r*.44,z+.093], low=[0,r*.11,z+.18]
  for(const s of [-1,1]){
    const side=[s*r*.79,r*.16,z], shoulder=[s*r*.41,r*.54,z]
    b.tri(base,side,low,s>0?patina:gold)
    b.tri(side,low,shoulder,s>0?oyster:moon)
    b.tri(shoulder,low,high,s>0?gold:pearl)
    mark(b,side[0],side[1],shoulder[0],shoulder[1],z+.052,.058,brass)
    mark(b,shoulder[0],shoulder[1],high[0],high[1],z+.09,.075,gold)
  }
}

function clipper(b,r) {
  const h=r*.12
  const z=.32
  b.tri([-r*.66,-h,z],[0,r*.78,z+.06],[0,-h,z],oyster)
  b.tri([r*.625,-h,z],[r*.1,r*.6,z+.081],[r*.1,-h,z],gold)
  b.quad([-r*.76,-h*1.53,z],[r*.76,-h*1.53,z],[r*.34,-h*3.4,z+.04],[-r*.49,-h*3.4,z+.04],copper)
  mark(b,-r*.72,-h*1.58,r*.72,-h*1.58,z+.047,.083,brass)
  for(let i=-3;i<3;i++) {
    mark(b,i*h*1.7,-h*4.08,(i+.6)*h*1.7,-h*4.65,.386,.075,moon)
    mark(b,(i+.6)*h*1.7,-h*4.65,(i+1)*h*1.7,-h*4.08,.386,.075,emerald)
  }
}

function armillary(b,r) {
  const t=r*.74
  arc(b,0,0,t,0,pi*2,.385,gold,.086,20)
  arc(b,0,0,t,0,pi*2,.399,patina,.064,20,.41)
  for(let j=-1;j<=1;j++) {
    const w=Math.sqrt(1-j*j*.25)*t
    mark(b,-w,j*t*.5,w,j*t*.5,.407,.054,brass)
  }
  for(let s of [-1,1]) {
    let x=0,y=-t
    for(let i=1;i<=7;i++){
      const u=t*.43*Math.sin(pi*i/7)*s,v=-t*Math.cos(pi*i/7)
      mark(b,x,y,u,v,.407,.066,brass)
      x=u;y=v
    }
  }
  mark(b,-t*.42,-t*1.11,t*.42,t*1.11,.438,.074,pearl)
}

function hourglass(b,r) {
  for(let s of [-1,1]){
    const a=.51*r,v=s*.66*r
    b.tri([-a,v,.28],[a,v,.28],[0,0,.342],s<0?gold:moon)
    b.tri([-.29*r,v,.307],[.29*r,v,.307],[0,0,.367],s<0?copper:emerald)
    mark(b,-a-.11,v,a+.11,v,.372,.12,brass)
    panel(b,a*s,0,.354,.065,r*1.3,bronze)
  }
}

export function cast(b,q) {
  const {id,gate,top,lintel}=q
  const r=Math.min(gate*.351,(top-lintel-1.88)*.5)
  const y=(top+lintel+.08)*.5
  const metal=id===5||id===16?brass:id===13?copper:patina
  const dial=id===1||id===16, sun=id===7
  b.push(0,y)
  const n=20
  const point=(i,w,z)=>[w*Math.cos(i*2*pi/n),w*Math.sin(i*2*pi/n),z]
  for(let i=0;i<n;i++) {
    const a=point(i,r,.342),d=point(i,r+.14,.251)
    const u=point(i+1,r,.342),v=point(i+1,r+.14,.251)
    b.quad(a,u,v,d,i<n*.5?gold:brass)
    b.quad(d,v,point(i+1,r+.14,.152),point(i,r+.14,.152),metal)
    if(!sun&&!dial)b.tri([0,0,.205],point(i,r,.205),point(i+1,r,.205),id===13?wine:id===0?jade:glass)
  }
  if(id===0||id===15)clipper(b,r)
  if(id===5||id===13)gem(b,r,.302)
  if(id===6)hourglass(b,r)
  if(id===11||id===10)armillary(b,r)
  b.pop()
}

export function medallion(b,q,uv,color) {
  const {gate,top,lintel}=q
  const a=Math.min(gate*.351,(top-lintel-1.88)*.5)
  const y=(top+lintel+.08)*.5
  const n=20
  function point(i,r) {
    return [r*Math.cos(i*2*pi/n),r*Math.sin(i*2*pi/n)]
  }
  const middle=[(uv[0][0]+uv[1][0])/2,(uv[0][1]+uv[2][1])/2]
  const xyz=i=>[point(i,a)[0],y+point(i,a)[1],.289]
  const st=i=>[middle[0]+point(i,.12)[0],middle[1]+point(i,.16)[1]]
  for(let i=0;i<n;i++)b.tri([0,y,.289],xyz(i),xyz(i+1),color,[middle,st(i),st(i+1)])
}
