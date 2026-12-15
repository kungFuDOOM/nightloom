import {rng} from '../../batch.js'
import {paints} from '../commerce/lease.js'
import {print,pane,title} from '../commerce/face.js'
import {crossing,reserved} from './places.js'
import {ink,brass,grade,patch,sides,pick,paint,metal,flat,post} from './materials.js'

// Trade, paint and notice indices refer to the existing shop plate.
const trades={
  seaport:[2,14,0,1,12,15,10],
  battery:[3,9,15,1,4,10,0],
  bourse:[11,7,4,1,10,9,0],
  orchestra:[6,5,8,12,10,4,9]
}
const bills=[2,2,2,1,5,0,0,1,0,0,0,1,2,1,4,5]
const shade=metal(0x332639)

// A few after-hours counters, set into the existing windows. The zinc
// returns come all the way back to the masonry. Nothing stands on the
// pavement and the trim stays within the depth of the door hardware.
function casing(b,q) {
  const {w,h,ink:colors,t,sill,shutter,edge,bulbs}=q
  const end=w*.5
  const rail=paint(colors[2])
  const bottom=sill-.21
  patch(b,0,(h+bottom)*.5,.151,w,h-bottom,shade)
  for (const s of sides) {
    const x=s*end
    b.quad([x,bottom,0],[x,bottom,.192],[x,h,.192],[x,h,0],rail)
    patch(b,x-s*.054,(h+bottom)*.5,.192,.108,h-bottom,rail)
    patch(b,x-s*.035,t*.5+bottom*.5,.199,.025,t-bottom,edge)
  }
  flat(b,0,h,.101,w,.202,rail)
  flat(b,0,bottom,.101,w,.202,shade)
  patch(b,0,h-.043,.201,w,.086,edge)
  patch(b,0,sill-.1,.191,w,.2,rail)
  patch(b,0,sill-.025,.208,w,.058,brass)
  flat(b,0,sill,.177,w,.063,edge)
  if (!bulbs) {
    const lamp={color:shutter?0x9be9e8:0xffb65f,glow:1.13}
    const y=t-(q.canvas?.303:.09)
    patch(b,0,y,.206,w-.223,.05,lamp)
    flat(b,0,y-.023,.181,w-.223,.055,lamp)
  }
}

// Signwriter's lettering, a ticket-office programme or a collection slip
// pressed against the glass, a last strip of light above the rolling gate.
function counter(b,q) {
  const {id,ink,w,h,t,sill,shutter,bulbs}=q
  const a=w*.5-.106
  pane(b,-a,a,sill,t,id,id,0,1.12,a>1.45?2:1,0,.163)
  title(b,q,a,t,.184,h-.063,.184)
  if (shutter) {
    print(b,-a,a,t-shutter,t,.181,5,ink[0],0)
    print(b,-a,a,t-shutter-.075,t-shutter,.194,6,ink[2],0)
  }
  if (bulbs) print(b,-a,a,t-.184,t,.204,14,ink[0],0,0,0,Math.round(w*3.6))
  else if (q.canvas) print(b,-a,a,t-.298,t,.204,9,ink[0],3,0,0,Math.round(w*2))
  else print(b,-a,a,t-.085,t,.203,6,ink[2],0)
  const l=q.side>0?a-.52:.14-a
  print(b,l,l+.371,sill+.156,sill+.68,.175,11,0xffffff,bills[id])
}

// A short pair of slide bolts on the shutters or glazed stock hatches.
function catches(b,q) {
  const {w,t,shutter,sill}=q
  if (shutter) for (const s of sides) {
    const x=s*(w*.5-.306), y=t-shutter+.02
    patch(b,x,y,.205,.19,.095,ink)
    patch(b,x,y-.014,.214,.138,.038,brass)
  }
  const x=q.side*(w*.5-.061)
  patch(b,x,sill+.328,.206,.131,.207,brass)
  patch(b,x,sill+.342,.213,.073,.072,ink)
  patch(b,x,sill+.342,.221,.043,.035,q.edge)
}

// Wharf signal flags, glass streetlights in the old banking courts,
// small theatre bulbs outside the concert halls. Work in six straight
// lengths so each pendant starts exactly on the cable.
function cord(b,line,q) {
  const {gap,low,high,x,z,yaw}=line
  const sag=Math.max(.075,Math.min(.86,.104*gap,(low+high)*.5-3.98))
  function cable(t,h=0,d=0) {
    const v=t*6-Math.floor(t*6)
    return [t*gap,low+(high-low)*t-(t*(1-t)-v*(1-v)/36)*4*sag-h,d]
  }
  b.push(x,grade,z,yaw)
  const y=cable(.5)[1]-.179
  const glow={glow:1.53,color:q.shutter?0x98f3e8:0xffac56}
  for (let i=0;i<6;i++) {
    const a=i/6,d=(i+1)/6,t=(a+d)*.5
    b.quad(cable(a),cable(a,.043),cable(d,.043),cable(d),ink)
    if (q.district==='bourse' || (q.district==='battery' && !q.canvas)) {
      const v=.176*Math.sin(a*Math.PI)
      const w=.176*Math.sin(d*Math.PI)
      b.quad(cable(a,v,.091),cable(a,v+.025,.091),cable(d,w+.025,.091),cable(d,w,.091),ink)
      continue
    }
    if (q.district==='orchestra') {
      const u=.051/gap
      for (const s of sides) {
        const k=t+s*.044, h=(i%2?.132:.21)+(s>0?.079:0)
        b.tri(cable(k-.018/gap),cable(k+.018/gap),cable(k,h+.025),ink)
        b.quad(cable(k-u,h),cable(k+u,h),cable(k+u,h+.134),cable(k-u,h+.134),s<0?glow:{color:0xff8a6a,glow:1.21})
      }
      continue
    }
    const u=Math.min(.369/gap,.067)
    const color=i%2?{color:q.ink[1],glow:.38}:{color:q.ink[0],glow:.5}
    if (i%3===0||q.district==='battery') {
      b.tri(cable(t-u),cable(t+u),cable(t+.014,.62,.223),color)
    } else {
      b.quad(cable(t-u),cable(t+u),cable(t+u+.01,.524,.143),cable(t-u+.01,.595,.207),color)
    }
    if (i===2||i===3) continue
    const l=(i+.94)/6, r=.065/gap
    b.quad(cable(l-r),cable(l+r),cable(l+r,.154),cable(l-r,.154),glow)
  }
  post(b,gap*.5,0,y,y+.21,.037,ink,.025,3)
  post(b,gap*.5,0,y-.082,y,.361,brass,.093,6)
  b.rod([gap*.5,y-.375,0],[gap*.5,y-.078,0],.143,glow,5,.252)
  b.pop()
}

function place(p,q,line) {
  const {x,z,yaw}=q
  function panel(draw) {
    return b=>{
      b.push(x,grade,z,yaw)
      draw(b,q)
      b.pop()
    }
  }
  p.draw(92,panel(casing))
  p.draw(92,panel(counter),'commerce')
  p.draw(32,panel(catches))
  if (line) p.draw(109,b=>cord(b,line,q))
}

// Pick a different trade along each long rake of empty glass. Use the
// storefront's actual pitch, including fractional bays at party walls.
export function counters(p,windows,runs,used) {
  if (!windows) return
  const random=rng(p.seed^0x71508),meet=crossing(p,runs)
  const options=[]
  for (const {f,l,r} of runs) {
    if (reserved(p,f) || r-l<9) continue
    const possible=[]
    for (const wall of windows) if (wall.f===f && wall.h>3.1) {
      for (const q of wall.bays) {
        if (q.type!=='pane') continue
        const pitch=q.w/q.n
        for (let j=0;j<q.n;j++) {
          const pair=pitch<3.95 && j<q.n-1
          const u=q.x-q.w*.5+pitch*(j+(pair?1:.5))
          const w=(q.window?q.window.width+.42:pitch-.22)+(pair?pitch:0)
          if (w<1.92 || u-w*.5<l+.21 || u+w*.5>r-.21) continue
          const x=f.x+u*f.nz,z=f.z-u*f.nx
          if (used.some(s=>Math.hypot(x-s.x,z-s.z)<s.radius+.64+w*.5)) continue
          const sill=q.window?.y??.72
          const t=Math.min(wall.h-.48,q.window?.t??3.18)
          const h=Math.min(wall.h,t+.827)
          const centrality=Math.abs((u-l)/(r-l)-.5)
          const line=meet(f,u,wall.grid.ground)
          const score=random()-1.36*centrality+(line?.82:0)+(pair?.72:0)
          possible.push({x,z,yaw:f.yaw,w,h,t,sill,line,score})
        }
      }
    }
    const best=possible.sort((a,b)=>b.score-a.score)[0]
    if (best) options.push({possible,score:r-l+random()*9+(best.line?8:0)})
  }
  // Never place opposing counters in the same narrow passage. Keep
  // distinct pools of light and at most one wire within a span's length.
  const lanes=[]
  const local=trades[p.district].slice(), chosen=[]
  for (const {possible} of options.sort((a,b)=>b.score-a.score)) {
    const site=possible.find(({x,z})=>chosen.every(s=>Math.hypot(x-s.x,z-s.z)>11.3))
    if (!site) continue
    const {x,z,line}=site
    const id=local.splice(Math.floor(random()*local.length),1)[0]
    const ink=paints[pick(random,[0,1,3,4,5,7,8,10,11,13,14,15])]
    const bulbs=id===5||id===6||id===8
    const shutter=!bulbs && random()<.39?.42+random()*.77:0
    const q={...site,id,ink,shutter,bulbs,label:id*6+Math.floor(random()*6),lit:true,
      side:pick(random,sides),edge:paint(ink[1]),district:p.district,canvas:[0,1,2,3,4,12,14].includes(id)}
    const wire=line && lanes.length<4 && lanes.every(s=>Math.hypot(line.cx-s.cx,line.cz-s.cz)>19)
    place(p,q,wire?line:null)
    if (wire) lanes.push(line)
    if (wire || !chosen.length) {
      const glow=shutter?0x69d4ee:0xff8436
      p.light(x+1.54*Math.sin(q.yaw),grade+q.t-.54,z+1.54*Math.cos(q.yaw),6.31,glow,1.24)
    }
    chosen.push(site)
    if (!local.length) break
  }
}
