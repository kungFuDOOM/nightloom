import {bays} from '../fronts.js'
import {brass, cream, iron, panel, patina, strip, teal, zinc} from './iron.js'

const clay={kind:'ceramic',color:0xaa644b}
const brassLine={color:0xffc685,kind:'light',glow:-1.38}

function walls(b,m,draw) {
  for(const f of m.faces){
    if(f.width<4 || f.hidden || f.arcWidth) continue
    b.push(f.x,0,f.z,f.yaw)
    draw(f,bays(f))
    b.pop()
  }
}

// Leave out the three buried sides of an engaged stone pier. At the
// capital the sloping returns catch a second, much thinner edge of sun.
function pier(b,x,y,top,w,d,material) {
  const l=x-w*.5,r=x+w*.5
  panel(b,l,y,r,top,d,material)
  b.quad([l,y,.018],[l,y,d],[l,top,d],[l,top,.018],material)
  b.quad([r,y,d],[r,y,.018],[r,top,.018],[r,top,d],material)
}

// The vertical piers follow the actual window bays, including across
// shared party walls. Glazed brick slips and brass reeds break up the
// long shadows at the very top and bottom of each order.
export function reeds(p,m,metal=teal,stone=cream,stride=2,major=false){
  m.mural=m.trim=false
  const masonry={color:m.color,kind:m.kind}
  const shade={color:m.cornice,kind:m.kind}
  const y=m.top, h=y-m.base
  if(major) p.draw(Infinity,b=>walls(b,m,(f,g)=>{
    if(!g.rows) return
    const e=f.width/2, a=g.y0
    for(let j=0;j<=g.cols;j+=stride){
      const u=j===g.cols?e-.33:j===0?.33-e:g.x0+(j-.5)*g.w
      const q=Math.min(.235,(g.w-g.ww)*.34)
      panel(b,u-q,a,u+q,y,.21,shade)
    }
    panel(b,-e,y-.63,e,y-.23,.195,metal)
  }))
  p.draw(125,b=>walls(b,m,(f,g)=>{
    if(!g.rows)return
    const e=f.width*.5, a=g.y0
    const flute=Math.min(Math.max(.205,g.w-g.ww-.095),.63)
    for(let j=0;j<=g.cols;j++){
      const end=j===0||j===g.cols
      if(!end && j%stride)continue
      const u=j===g.cols?e-.33:j===0?.33-e:g.x0+(j-.5)*g.w
      const wide=end?.69:flute
      pier(b,u,a,y,wide,.314,major?shade:masonry)
      const capital=h>40?2.66:1.52
      const q=major?capital*2:capital
      panel(b,u-wide*.36,y-.31-q,u+wide*.36,y-.31,.366,metal)
      pier(b,u,y-.58,y-.085,wide+.14,.513,stone)
      panel(b,u-wide*.5,a+.05,u+wide*.5,a+1.1,.379,shade)
      if(major){
        const t=Math.min(q,(y-a)*.15)
        panel(b,u-.079,a+.13,u+.079,y-q-.31,.339,stone)
        if(t>1) panel(b,u-.07,a+.07,u+.07,a+t,.415,metal)
      }
    }
    b.box(0,a+.105,.202,f.width+.12,.2,.47,stone)
    b.box(0,y-.7,.19,f.width+.18,.32,.44,shade)
    if(h>39){
      const y1=a+g.h*(g.rows-2)
      b.box(0,y1,.152,f.width+.24,.34,.39,metal)
      if(h>77) {
        const y2=a+g.h*Math.floor(g.rows*.29)
        b.box(0,y2,.12,f.width+.07,.275,.32,shade)
      }
    }
  }))
  p.draw(70,b=>walls(b,m,(f,g)=>{
    if(!g.rows)return
    for(let j=0;j<=g.cols;j++){
      const edge=j===0||j===g.cols
      if(!edge&&j%stride)continue
      const u=j===g.cols?f.width*.5-.33:j===0?.33-f.width*.5:g.x0+(j-.5)*g.w
      const q=(h>40?2.66:1.52)*(major?2:1)
      for(const dir of [-1,1]){
        strip(b,u+.135*dir,y-.84,.409,u+.135*dir,y-q-.03,.041,brass)
        strip(b,u,y-q-.23,.405,u+.135*dir,y-q+.33,.045,brass)
      }
      panel(b,u-.051,y-.574,u+.051,y-.412,.55,major?brassLine:metal)
      if(m.ground){
        const t=g.y0+.75
        b.tri([u-.2,t-.35,.404],[u+.2,t-.35,.404],[u,t+.58,.404],stone)
        b.tri([u-.07,t-.27,.433],[u+.07,t-.27,.433],[u,t+.28,.433],metal)
      }
    }
    const w=f.width*.5
    panel(b,-w,y-.83,w,y-.754,.435,metal)
    panel(b,-w,g.y0+.016,w,g.y0+.073,.451,brass)
  }))
  return m
}

// Expansion of the steel frame up the sides of a new tower. The gussets
// are bolted over the continuous battered paint of the original iron.
export function frame(p,m,steel=iron,light=brass){
  m.trim=m.mural=false
  function cross(b,detail){
    walls(b,m,(f,g)=>{
      if(f.width<12||!g.rows)return
      const n=Math.min(7,Math.max(2,Math.round(g.rows*g.h/(1.18*f.width))))
      const left=.36-f.width*.5
      const y=g.y0+.18
      const tick=i=>i===n?m.top-.38:y+Math.round(g.rows*i/n)*g.h
      for(let i=0;i<n;i++){
        const y0=tick(i), y1=tick(i+1)
        const a=(i%2?-left:left)
        if(detail===0){
          strip(b,a,y0,.203,-a,y1,.83,steel)
          strip(b,left,y1,.211,-left,y1,.42,steel)
        }else if(detail===1) {
          b.beam([a,y0,.205],[-a,y1,.205],.89,.39,steel,[0,0,1])
          b.box(0,y1,.177,f.width+.06,.48,.44,steel)
          b.box(-a,y1,.28,1.28,1.43,.42,steel)
          strip(b,a,y0,.428,-a,y1,.124,light)
          panel(b,-a-.45,y1-.58,-a+.45,y1+.58,.508,light)
        }else{
          strip(b,a,y0,.435,-a,y1,.054,zinc)
          strip(b,0,y1,.421,a*.98,y1,.086,light)
          for(let j=0;j<6;j++){
            const x0=-a+(j%2?.31:-.31), v=y1-.44+Math.floor(j/2)*.44
            panel(b,x0-.065,v-.083,x0+.065,v+.083,.554,iron)
          }
        }
      }
      if(detail===1) for(const u of [left,-left]) b.box(u,(y+m.top)*.5,.157,.51,m.top-y,.37,steel)
    })
  }
  p.draw(240,b=>cross(b,0))
  p.draw(125,b=>cross(b,1))
  p.draw(70,b=>cross(b,2))
  return m
}

// Folded copper hip roof with standing seams and a glazed top lantern.
// Ramps follow the centre of each pitch. The four tapering corners
// share narrow ledges recessed by the radius of the player's foot.
export function bonnet(p,m,rise=5,metal=patina){
  m.roof=false
  const {x,z,top,yaw}=m, seat=Math.max(.42,m.cut*.51), a=m.w*.5-seat, c=m.d*.5-seat
  const taper=.52
  const foot=.35
  for(let j=0;j<4;j++){
    const angle=yaw+j*Math.PI*.5, w=j%2?c:a, d=j%2?a:c
    const half=w*(1-taper)-foot, run=d*taper, centre=d-run*.5
    p.solid(x+Math.sin(angle)*centre,top,z+Math.cos(angle)*centre,half*2,rise,run,
      {yaw:angle,slope:-rise/run,tag:'skylight'})
  }
  // Near a corner the circular footprint reaches less far on either
  // axis. Allow for that lost distance when choosing the vertical pitch.
  const grade=2*rise/(taper*(a+c))
  const pitch=Math.min(.41,.495-foot*(1-Math.SQRT1_2)*grade)
  const steps=Math.ceil(rise/pitch)
  for(let i=1;i<steps;i++){
    const t=i/steps, w=2*(a*(1-taper*t)-foot), d=2*(c*(1-taper*t)-foot)
    p.solid(x,top+rise*t*.5,z,w,rise*t,d,{yaw,tag:'skylight'})
  }
  // Keep the projecting lip clear and turn a short grip face across
  // each corner so a diagonal approach can reach the top of the glass.
  const h=rise+1.4, radius=.71, span=4.03
  const w=a*(1-taper), d=c*(1-taper), y=top+h*.5
  p.solid(x,y,z,2*(w-radius),h,2*d,{yaw})
  p.solid(x,y,z,2*w,h,2*(d-radius),{yaw})
  for(const sx of [-1,1]) for(const sz of [-1,1]){
    const inset=(radius+span*Math.SQRT1_2)*.5
    const u=sx*(w-inset), v=sz*(d-inset)
    p.solid(x+u*Math.cos(yaw)+v*Math.sin(yaw),y,z-u*Math.sin(yaw)+v*Math.cos(yaw),
      1.67,h,span,{yaw:yaw+sx*sz*Math.PI*.25})
  }
  const sheet=(w,d,u,t,v)=>[u*w*(1-taper*t),rise*t+v,d*(1-taper*t)+v]
  function sides(b,fn){
    for(let j=0;j<4;j++){
      b.push(x,top,z,yaw+j*Math.PI*.5)
      fn(j%2?c:a,j%2?a:c)
      b.pop()
    }
  }
  p.draw(Infinity,b=>{
    sides(b,(w,d)=>{
      const q=1-taper
      b.quad([-w,0,d],[w,0,d],[w*q,rise,d*q],[-w*q,rise,d*q],metal)
      panel(b,-w*.462,rise+.21,w*.462,rise+.93,.48*d+.09,brassLine)
      for(const s of [-1,1]){
        const u=s*.74,v=s*.31
        const frame=(q,t)=>sheet(w,d,q,t,.094)
        b.quad(frame(u,.222),frame(v,.222),frame(v,.788),frame(u,.788),iron)
        const matte=s>0?brassLine:{color:0xbb7950,kind:'glass',glow:-.73}
        const reveal=(k,t)=>sheet(w,d,k,t,.141)
        b.quad(reveal(u*.934,.266),reveal(v*1.14,.266),reveal(v*1.14,.73),reveal(u*.934,.73),matte)
      }
    })
    b.box(x,top+rise+.56,z,a*.96,1.19,c*.96,iron,yaw)
    b.box(x,top+rise+1.24,z,a+.52,.32,c+.52,metal,yaw)
  })
  p.draw(125,b=>{
    sides(b,(w,d)=>{
      const n=Math.max(4,Math.round(2*w/1.7)), q=1-taper
      b.box(0,.07,d,2*w+.2,.24,.25,brass)
      for(const s of [-1,1]){
        const r=(u,t,v=.182)=>sheet(w,d,s*u,t,v)
        for(const u of [.31,.74]) b.quad(r(u,.222,.0),r(u,.788,.0),r(u,.788),r(u,.222),iron)
        for(const t of [.222,.788]) b.quad(r(.31,t,.0),r(.74,t,.0),r(.74,t),r(.31,t),iron)
        for(const u of [.326,.522,.728]) b.quad(r(u-.012,.228),r(u+.012,.228),r(u+.012,.78),r(u-.012,.78),teal)
        for(const t of [.266,.51,.746]) b.quad(r(.31,t-.011),r(.74,t-.011),r(.74,t+.011),r(.31,t+.011),teal)
      }
      for(let j=0;j<n;j++){
        const u=w*(j/n*2-1)
        b.beam([u,0,d+.03],[u*q,rise+.035,d*q+.05],j===0?.22:.102,.14,j===0?brass:teal)
        b.box(u*q,rise+.54,.48*d+.11,.105,1.16,.13,iron)
      }
      b.box(0,rise+.07,d*q+.07,2*w*q+.32,.16,.19,iron)
    })
  })
  p.draw(70,b=>{
    sides(b,(w,d)=>{
      for(const s of [-1,1]) {
        const j=w*.52*s
        const a=[j,.065,d+.027], c=[j*.48,rise+.097,d*.48+.035]
        b.beam(a,c,.06,.093,zinc)
      }
      panel(b,-w*.48,rise+.28,w*.48,rise+.338,.48*d+.142,iron)
    })
  })
}

// Keep the roof mechanicals, headhouse and cornice in the same family
// as the underlying floors. All offsets are measured at the eave.
export function setback(p,m,insetX,insetZ,y,o={}){
  m.roof=false
  const {x,z,w,d,kind,yaw}=m
  return p.mass(x-w*.5+insetX,z-d*.5+insetZ,x+w*.5-insetX,z+d*.5-insetZ,y,m.type,m.color,
    {kind,yaw,base:m.top,accent:m.accent,mural:false,trim:false,familySeed:m.familySeed,...o})
}

// Pre-war telegraph and insurance offices. The ground and top floors
// receive more sculpture than the comparatively economical shaft.
export function exchange(p,l,n,r,f,y,color,cap=teal,corner=2.4){
  const m=p.mass(l,n,r,f,y-19,'deco',color,{kind:'brick',cut:corner,accent:cap.color})
  reeds(p,m,cap,cream,2,y>115)
  const crown=setback(p,m,2,2,y,{cut:corner})
  reeds(p,crown,cap,cream,1)
  return crown
}

// A pediment in cast tile. A small lip of shadow separates the overlapping
// voussoirs. In the long central slot, three amber bulbs stay on all night.
export function crest(p,m,direction,coat=clay){
  const f=facing(m,direction)
  const r=Math.min(f.width*.32,5.65), h=r*.56
  const y=m.top
  const x=f.x-f.nx*.43, z=f.z-f.nz*.43
  m.keepClear ??= []
  m.keepClear.push([x,z,Math.abs(f.nx)>.5?2.4:2*r+.4,Math.abs(f.nx)>.5?2*r+.4:2.4])
  for(const side of [-1,1]){
    p.solid(x+side*r*.5*f.nz,y,z-side*r*.5*f.nx,1.34,h,r,
      {yaw:f.yaw+Math.PI*.5,slope:-side*h/r,tag:'skylight'})
  }
  p.face(f,Infinity,b=>{
    for(const d of [.24,-1.1]) b.tri([-r,y-.08,d],[r,y-.08,d],[0,y+h,d],coat)
    for(const s of [-1,1]) b.quad([s*r,y-.07,-1.1],[s*r,y-.07,.24],[0,y+h,.24],[0,y+h,-1.1],coat)
  })
  p.face(f,125,b=>{
    b.tri([-r*.79,y+.12,.31],[r*.79,y+.12,.31],[0,y+h*.81,.31],iron)
    for(const s of [-1,1]){
      b.beam([s*r,y,.27],[0,y+h,.27],.29,.28,cream)
      for(let i=1;i<5;i++){
        const u=i*.185
        strip(b,0,y+.15,.37,s*u*r*.85,y+h*((1-u)*.7+.1),.135,brass)
      }
    }
    b.box(0,y+.28,.34,2*r+.73,.28,.34,cream)
    b.box(0,y+h*.57,.39,.48,h*.96,.27,coat)
    b.box(0,y+h,.45,.68,.22,.36,cream)
    for(let j=0;j<3;j++) b.box(0,y+h*(.34+.14*j),.545,.14,.141,.058,brassLine)
  })
}

export function facing(m,side){
  const [x,z]=side==='river'?[0,-1]:side==='inland'?[0,1]:side==='left'?[-1,0]:[1,0]
  return m.faces.reduce((u,v)=>u.nx*x+u.nz*z>v.nx*x+v.nz*z?u:v)
}
