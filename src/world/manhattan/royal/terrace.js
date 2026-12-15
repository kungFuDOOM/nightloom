import { place, panel, inset, parapet, both, copper, brass, tin, ink, seal, honey, flame } from './metal.js'
import { tile } from './signs.js'

// Screened service kit and its roof curb. Place only where there is room
// to walk past the equipment and where no setback can cross the intake.
export function service(p,outer,inner,index) {
  const y=outer.top
  for(const f of outer.faces){
    if(f.width<22 || (inner ? f.nz>-.72 : f.nx>-.96))continue
    const clear=inner?-Math.max(...inner.points.map(([x,z])=>(x-f.x)*f.nx+(z-f.z)*f.nz)):6
    if(clear<1.24) continue
    const d=Math.min(clear-.39,1.72),w=3.42+.39*index,h=1.366+.17*index
    const z=-.34-d*.5
    for(const s of both){
      const x=(index%2===0?s:1)*(f.width*.206)
      place(p,f,x,y+h*.5,z,w,h,d)
      p.face(f,193,b=>{
        b.box(x,y+.12,z,w+.1,.24,d+.11,ink)
        b.box(x,y+h*.5+.11,z,w,h-.22,d,seal)
        b.box(x,y+h-.06,z,w+.13,.12,d+.09,tin)
        for(const s of both){
          panel(b,x+w*.17*s,y+h*.5+.11,z+d*.5+.047,w*.25,h-.64,ink)
        }
      })
      p.face(f,82,b=>{
        for(const s of both){
          const u=x+w*.17*s
          for(let i=0;i<9;i++){
            panel(b,u,y+.435+(h-.64)*(i+.5)/9,z+d*.5+.072,w*.25,.057,tin)
          }
          b.rod([u,y+h,z],[u,y+h+.087,z],d*.405,ink,10)
          for(let i=-3;i<=3;i++) inset(b,u+i*d*.09,y+h+.099,z,.033,d*(.79-.026*i*i),seal)
          b.rod([u,y+h+.089,z],[u,y+h+.16,z],.118,copper,7)
        }
        b.box(x,y+.38,z+d*.5+.09,.29,.22,.15,copper)
        panel(b,x,y+.39,z+d*.5+.18,.07,.04,honey)
        b.box(x,y+h*.55,z-d*.5-.033,.027,h-.51,.1,ink)
      })
      if(index%2)break
    }
  }
}

function viewer(p,f,x,y) {
  const z=-1.26
  place(p,f,x,y+.794,z,.44,1.588,.44,{r:.22,grip:false})
  p.face(f,113,b=>{
    b.push(x,y,z)
    b.rod([0,0,0],[0,.099,0],.32,ink)
    b.rod([0,.09,0],[0,1.28,0],.134,seal,8,.099)
    b.rod([0,.71,0],[0,1.17,0],.151,copper,8,.114)
    b.box(0,1.27,0,.32,.17,.26,brass)
    b.box(0,1.471,.04,.46,.348,.413,seal)
    for(const s of both) b.rod([s*.139,1.47,.11],[s*.139,1.435,.37],.09,brass,7,.128)
    b.pop()
  })
  p.face(f,41,b=>{
    b.push(x,y,z)
    for(const s of both){
      b.rod([s*.139,1.435,.367],[s*.139,1.43,.384],.087,ink,7)
      b.rod([s*.076,1.51,-.138],[s*.076,1.53,-.254],.063,ink,7)
      b.rod([s*.215,1.42,0],[s*.266,1.42,0],.113,brass,7)
      b.rod([s*.23,1.41,0],[s*.291,1.31,-.27],.038,copper,7)
      b.box(s*.124,.18,0,.078,.28,.091,seal)
    }
    panel(b,0,1.39,-.18,.096,.027,brass)
    b.pop()
  })
}

// A compass let into the landing, its long rays pointing along the rail.
function compass(b,x,y,z) {
  const ray=(a,r,h)=>[x+r*Math.sin(a),y+h,z+r*Math.cos(a)]
  b.rod([x,y,z],[x,y+.013,z],1.174,brass,24)
  b.rod([x,y+.012,z],[x,y+.019,z],1.048,ink,24)
  for(let i=0;i<8;i++) {
    const a=i*Math.PI/4,r=i%2?.626:1.02
    const point=ray(a,r,.026),centre=ray(0,0,.033)
    b.tri(point,ray(a-.393,.232,.027),centre,brass)
    b.tri(centre,ray(a+.393,.232,.027),point,copper)
    for(const j of [.3,.5,.7]) {
      const d=a+j*Math.PI/4
      b.tri(ray(d,.833,.026),ray(d-.019,1,.026),ray(d+.019,1,.026),tin)
    }
  }
}

// Public deck. The two machines look out towards different banks. Two
// sets of gates lead back to the lifts and leave a generous running loop.
export function walk(p,m,inside,id) {
  const y=m.top
  p.draw(59,b=>compass(b,m.x,y,m.z+18.824))
  for(const f of m.faces){
    parapet(p,f,0,y,f.width-.37,copper,1.11)
    if(f.width<9)continue
    if(f.nz>0 || f.nx>0) viewer(p,f,-f.width*.195,y)
    p.face(f,84,b=>{
      for(const z of [-.82,-3.61]) inset(b,0,y+.021,z,f.width-.33,.127,copper)
      const n=Math.floor(f.width/1.48)
      for(let i=1;i<n;i++) inset(b,f.width*(i/n-.5),y+.009,-2.21,.029,2.72,seal)
    })
  }
  for(const f of inside.faces){
    if(Math.abs(f.nz)<.95)continue
    place(p,f,0,y+1.85,.432,4.24,3.7,.864)
    place(p,f,0,y+3.59,.81,4.9,.33,1.62)
    p.face(f,177,b=>{
      b.box(0,y+1.77,.432,4.24,3.54,.864,copper)
      b.box(0,y+3.59,.81,4.9,.33,1.62,brass)
      b.box(0,y+3.437,1.63,4.68,.089,.12,flame)
      for(const s of [-1,0,1]) b.box(s*1.76,y+1.383,.89,.13,2.79,.21,brass)
    })
    p.face(f,125,b=>{
      for(let j=-1.5;j<=1.5;j++) tile(b,id,10,j*.84,y+1.384,.902,.82,2.74,.45,j<0)
      tile(b,id,1,0,y+3.058,.927,3.42,.472,.83)
    },'royal')
    p.face(f,54,b=>{
      b.box(0,y+.044,1.264,4.32,.088,.81,seal)
      for(const s of both) {
        b.box(s*.84,y+1.371,.944,.068,2.76,.074,copper)
        b.box(s*.84,y+1.08,.989,1.44,.089,.069,brass)
        panel(b,s*1.97,y+2,.879,.174,1.207,flame)
      }
      b.box(0,y+2.758,.91,3.49,.108,.13,brass)
    })
  }
}

const wood={color:0xaf664d,kind:'wood'}
const green=[0x457967,0x597948,0xa38a43,0x5d734a,0xc88138,0x9e493b]
function windowBox(p,x,z,s) {
  const y=279
  p.solid(x,y+.42,z,1.4,.84,6.2,{grip:false})
  p.solid(x+s*1.05,y+.237,z,.76,.474,4.33,{grip:false})
  p.draw(166,b=>{
    b.box(x,y+.42,z,1.4,.84,6.2,seal)
    b.box(x,y+.78,z,1.51,.15,6.27,tin)
    b.box(x,y+.86,z,1.23,.06,5.98,ink)
    b.box(x+s*1.05,y+.412,z,.76,.124,4.33,wood)
    for(const v of both) b.box(x+s*1.05,y+.204,z+1.72*v,.67,.408,.28,seal)
    for(let j=0;j<9;j++){
      const h=.32+.22*Math.cos(j*1.13+z)
      b.sphere(x+.18*Math.sin(j),y+.917,z+.62*(j-4),.586,.64*h+.13,.59,
        {color:green[j%6],kind:'leaf'},5,3)
    }
  })
  p.draw(53,b=>{
    for(let i=-2;i<=2;i++) b.box(x+s*1.05+i*.14,y+.486,z,.125,.034,4.31,wood)
    for(const a of both){
      const v=z+a*2.046
      b.box(x+s*1.089,y+.582,v,.058,.299,.092,copper)
      b.box(x+s*.892,y+.726,v,.548,.053,.128,brass)
      panel(b,x,y+.391,z+a*3.117,1.07,.476,copper)
      panel(b,x,y+.391,z+a*3.144,.917,.362,ink)
      panel(b,x,y+.391,z+a*3.159,.701,.097,flame)
    }
    for(let j=0;j<58;j++){
      const dx=Math.sin(j*7.11+z)*.507,dz=.095*(j-28.5)
      const u=x+dx, v=z+dz
      const a=280.015+.224*Math.cos(j*.98+z)
      const c={color:green[(j+2)%6],kind:'leaf'}
      const root=[u,279.864,v],point=[u+dx*.42,a+.31,v+.05]
      b.tri(root,[u+.125,a+.11,v-.116],point,c)
      b.tri(root,point,[u-.076,a+.12,v+.118],c)
      if(j%3===0) {
        const petal={color:j%2===0?0xf38b66:0xffc586,kind:'leaf'}
        b.tri(point,[point[0]-.149,a+.364,v+.073],[point[0]+.078,a+.431,v+.094],petal)
        b.tri(point,[point[0]+.062,a+.403,v-.021],[point[0]-.021,a+.402,v+.176],petal)
      }
    }
  })
}

export function lounge(p){
  const y=279
  const m=p.mass(48.5,23,56.5,39,y+4.2,'glass',0x688285,
    {base:y,shop:false,trim:false,mural:false,roof:false,cut:1.31,accent:0xb66e56})
  for(const f of m.faces){
    p.face(f,194,b=>{
      for(const s of both) b.box(s*(f.width*.5-.1),y+2.1,.061,.19,4.2,.24,copper)
      b.box(0,y+.15,.043,f.width,.27,.15,seal)
      b.box(0,y+3.86,.175,f.width,.18,.45,brass)
      panel(b,0,y+3.79,.432,f.width,.087,flame)
    })
    if(Math.abs(f.nz)>.97){
      f.face=false
      p.face(f,139,b=>{
        tile(b,2,1,0,y+3.34,.23,3.37,.529,.88)
        for (const s of both) {
          tile(b,2,10,s*.592,y+1.51,.164,1.15,2.768,.67,s<0)
          tile(b,2,12,s*1.88,y+1.51,.087,1.178,2.768,.55,s<0)
        }
      },'royal')
      p.face(f,127,b=>{
        b.box(0,y+3.31,.07,f.width,.82,.195,seal)
        b.box(0,y+2.902,.172,f.width,.061,.169,brass)
        for(const s of [-1,0,1]) b.box(s*1.19,y+1.51,.136,.085,2.81,.147,copper)
        for(const s of both) b.box(s*.252,y+1.3,.207,.068,.77,.106,brass)
      })
    }
  }
  for(const s of both){
    windowBox(p,52.5+s*6.41,14,-s)
    windowBox(p,52.5+s*6.41,49.5,-s)
  }
  p.draw(114,b=>{
    b.box(52.5,283.233,31,7.21,.066,13.37,{color:0x4a526b,kind:'glass'})
    for(let i=0;i<8;i++) b.box(52.5,283.29,24.31+i*1.912,7.51,.143,.118,copper)
    for (let i=-2;i<=2;i++) b.box(52.5+i*1.796,283.284,31,.102,.136,13.51,seal)
    for(const s of both){
      inset(b,52.5+s*3.46,279.031,32,.119,46,copper)
      inset(b,52.5+s*5.132,279.026,60,.067,5,copper)
    }
  })
  p.draw(69,b=>{
    for(const [z,length] of [[14.64,16.71],[50,21.94]]) {
      const n=Math.round(length/2.79)
      for(let i=1;i<n;i++) inset(b,52.5,279.035,z+length*(i/n-.5),6.831,.046,seal)
      for(const s of both) inset(b,52.5+s*1.72,279.049,z,.052,length,seal)
    }
  })
}
