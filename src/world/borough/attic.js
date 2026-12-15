import {rng} from '../batch.js'
import {outline,span,surface} from './attic/surface.js'
import {access} from './attic/access.js'
import {tank} from './attic/tank.js'
import {works,monitorProfile} from './attic/works.js'
import {terrace,planting} from './attic/terrace.js'
import {pavilion,silhouettes} from './attic/pavilion.js'
import {plenum} from './attic/plenum.js'
import {service} from './attic/service.js'
import {crest,roofline} from './attic/crowns.js'
import {impressions} from './attic/impressions.js'
import {walk,boards} from './attic/walk.js'
import {waterfront,galleries} from '../uptown/roofline/shore.js'

const stages=[Infinity,430,240,135,68,40]
const draw={shed:access,flue:access,wash:access,tank,plant:works,light:works,hatch:works,
  orchard:terrace,lunch:terrace,pavilion,plenum,service}

// Most of the tangle of pipes and wires shares a single, climbable mass.
// aw / ad include the eaves, ladder or terrace in front of that mass.
function design(r,type,seed) {
  const random=rng(seed)
  const j={type,seed}
  const tall=r.m.top>68
  const large=Math.max(0,Math.min(1,(r.area-382)/825))
  if (type==='tank') {
    const high=r.m.top>48
    const rad=(high?1.994:1.72)+random()*.79
    const lift=(high?4.482:2.98)+random()**2*3.8
    const roof=rad*(.32+random()*.22)
    const barrel=rad*(1.6+random()*.65)
    Object.assign(j,{rad,lift,roof,barrel,w:2*rad,d:2*rad,h:lift+barrel+roof,
      core:random()<.19,aw:2*rad+1.51,ad:2*rad+1.64})
  } else if (type==='shed') {
    j.w=3.43+random()*(tall?4:2.3)+large*3.39
    j.d=2.57+random()*(tall?1.94:1.33)+large*2.08
    j.h=2.77+random()*(tall?1.23:.62)
    j.mode=!r.old?(random()<.63?'plant':'lobby'):
      r.m.type==='mill'?'shop':(random()<.41?'zinc':'stairs')
    j.rise=j.mode==='zinc'?-.68:0
    j.mast=random()<(tall?.55:.35)
  } else if (type==='wash' || type==='flue') {
    j.w=1.11+random()*.88
    j.d=.76+random()*.4
    j.h=type==='wash'?2.17+random()*.53:1.46+random()**2*2.7
    j.mast=type==='flue' && random()<.59
    if (type==='wash') {
      j.aw=j.w+4.6+random()*2.2
      j.ad=2.45
      j.shift=-(j.aw-j.w)*.5+.19
    }
  } else if (type==='plant') {
    j.w=3.42+random()*3.28+large*3.88
    j.d=1.92+random()*.78+large*1.31
    j.h=1.17+random()**1.5*(tall?1.61:.91)
  } else if (type==='light') {
    j.w=3.27+random()*4.68+large*4.68
    j.d=1.66+random()*1.71+large
    j.h=.7+random()*.63
  } else if (type==='pavilion') {
    j.w=5.83+random()*3.17+large*3.57
    j.d=3.51+random()*1.12+large*.97
    j.h=3.21+random()*.664
  } else if (type==='plenum') {
    j.w=4.95+random()*3.09+large*4.57
    j.d=1.24+random()*.56
    j.h=.788+random()*.457
  } else if (type==='service') {
    j.w=3.74+random()*2.37+large*2.81
    const u=random()
    j.mode=u<.24?'pipes':u<.48?'vents':u<.63?'repair':!r.old||r.district==='college'?'solar':'wells'
    j.d=['solar','wells','repair'].includes(j.mode)?2.13:1.46
    j.h=.415
  } else if (type==='lunch') {
    j.w=3.89+random()*1.03
    j.d=1.15
    j.h=.87
    j.aw=j.w+.76
    j.ad=4.86
  } else if (type==='orchard') {
    j.w=3.35+random()*2.89+large*1.81
    j.d=1.03+random()*.36
    j.h=.58+random()*.33
    j.ad=3.18
    j.aw=j.w+.69
  } else {
    j.w=1.52+random()*1.61
    j.d=1.13+random()*.54
    j.h=.195+random()*.08
  }
  j.aw??=j.w+.66
  j.ad??=j.d+.72
  return j
}

function clear(p,r,j) {
  const x=r.m.x+r.c*j.x+r.s*j.z, z=r.m.z-r.s*j.x+r.c*j.z
  if (r.m.keepClear) {
    const w=Math.abs(r.c)*j.aw+Math.abs(r.s)*j.ad
    const d=Math.abs(r.c)*j.ad+Math.abs(r.s)*j.aw
    for (const [u,v,a,t] of r.m.keepClear) {
      if (Math.abs(x-u)<(w+a)*.5+.4 && Math.abs(z-v)<(d+t)*.5+.4) return false
    }
  }
  for (const m of p.masses) {
    if (m===r.m || m.base>r.m.top+j.h+2.2 || m.top<r.m.top+.1) continue
    // A party wall or set-back upper floor must lie beyond at least one
    // axis of separation. Try the short local axes before its perimeter.
    const dx=m.x-x, dz=m.z-z
    const radius=Math.abs(dx*r.c-dz*r.s)-j.aw*.5
    const depth=Math.abs(dx*r.s+dz*r.c)-j.ad*.5
    if (Math.max(radius,depth)>.5*Math.hypot(m.w,m.d)+.4) continue
    if (m.faces.some(f=>f.nx*(x-f.x)+f.nz*(z-f.z)>.32+
      (Math.abs(f.nx*r.c-f.nz*r.s)*j.aw+Math.abs(f.nx*r.s+f.nz*r.c)*j.ad)*.5)) continue
    return false
  }
  return true
}

function seat(p,r,j) {
  if (r.items.some(q=>Math.abs(q.x-j.x)<(q.aw+j.aw)*.5+1.58 &&
    Math.abs(q.z-j.z)<(q.ad+j.ad)*.5+1.76)) return false
  if (!clear(p,r,j)) return false
  r.items.push(j)
  return true
}

function place(p,r,j,edgeRun=false) {
  if (j.ad>r.d-2.16) return false
  const random=rng(j.seed ^ 0xeca0)
  const fromLeft=(random()<.5)!==!!r.items.length
  const low=j.type==='service'
  const u=low?.271+random()*.33:.065+random()**2*.35
  const main=r.items[0]
  const front=main?!main.front:random()<.5
  for (let n=0; n<5; n++) {
    j.front=n===1 || n===3?!front:front
    const reach=(r.d-j.ad)*.5-1.09
    const shift=reach*(n===4?0:n>=2?.51:low?.19+random()*.131:1-random()*.25)
    j.z=(r.far+r.near)*.5 + (j.front?-shift:shift)
    const bounds=span(r,j.z,j.ad,0,true)
    if (!bounds) continue
    const width=bounds[1]-bounds[0]-j.aw
    if (width<0) continue
    for (let i=0;i<2;i++) {
      j.x=bounds[0]+j.aw*.5+width*((fromLeft!==!!i)?u:1-u)
      if (seat(p,r,j)) return true
    }
  }
  // A broad penthouse can leave two narrow terraces at the eaves. A
  // lightwell may still fit here even when all the middle lanes are full.
  if (edgeRun) {
    for (const z of [r.near+1.18+j.ad*.5,r.far-1.18-j.ad*.5]) {
      const bounds=span(r,z,j.ad,0,true)
      if (!bounds || bounds[1]-bounds[0]<j.aw) continue
      j.z=z
      j.front=z<(r.near+r.far)*.5
      for (const t of [.04,.96,.33,.67]) {
        j.x=bounds[0]+j.aw*.5+t*(bounds[1]-bounds[0]-j.aw)
        if (seat(p,r,j)) return true
      }
    }
  }
  return false
}

// The pitch runs along local Z. A sloped solid has parallel top and
// bottom faces, so sink the eaves into the supporting mass until the
// underside at the ridge meets it. Each half stops exactly at the ridge.
function gable(p,x,y,z,yaw,room,eave,peak,ridge=0) {
  const tag=room.type==='light'?'skylight':'building'
  const grip=tag==='building'||room.h>1.18
  for (const side of [-1,1]) {
    const edge=side*room.d*.5, run=Math.abs(edge-ridge)
    const offset=(edge+ridge)*.5, slope=(eave-peak)/(edge-ridge)
    p.solid(x+Math.sin(yaw)*offset,y+eave*.5,z+Math.cos(yaw)*offset,
      room.w,peak,run,{yaw,slope,grip,tag})
  }
}

function register(p,r,j) {
  if (j.type==='hatch'||j.type==='service') return
  const x=j.x+(j.shift??0)*(j.front?1:-1)
  const X=r.m.x+r.c*x+r.s*j.z, Z=r.m.z-r.s*x+r.c*j.z
  const y=r.m.top, yaw=r.yaw+(j.front?0:Math.PI)
  if (j.type==='tank') {
    const h=j.lift+j.barrel+j.roof*.56
    p.solid(X,y+(j.lift+h)*.5,Z,j.w,h-j.lift,j.d,{r:j.rad,tag:'building'})
    const leg=j.core?j.rad*1.51:.41
    p.solid(X,y+j.lift*.5,Z,leg,j.lift,leg,{yaw,tag:j.core?'building':'prop',grip:j.core})
    return
  }
  if (j.type==='pavilion') return gable(p,X,y,Z,yaw,j,j.h-.529,j.h+.456)
  if (j.type==='light') {
    const {eave,ridge}=monitorProfile(j)
    return gable(p,X,y,Z,yaw,j,eave,j.h,ridge)
  }
  if (j.type!=='shed') {
    p.solid(X,y+j.h*.5,Z,j.w,j.h,j.d,{yaw,grip:j.h>1.18,tag:'prop'})
    return
  }
  const h=j.h+.076, slope=-j.rise/j.d
  p.solid(X,y+(h+j.rise)*.5,Z,j.w,h,j.d,{yaw,slope,tag:'building'})
  const q=j.crest
  if (q.kind==='loft') {
    // The glass pitches sit on a vertical band of windows. Give their
    // frame its own face so toes cannot run up it at the edge of the pitch.
    const eave=q.h*.517
    p.solid(X,y+j.h+(j.rise+eave)*.5,Z,q.w+.206,eave-j.rise,q.d+.184,{yaw,tag:'building'})
    gable(p,X,y+j.h+eave,Z,yaw,q,0,q.h-eave)
  } else if (q.kind==='gallery') {
    // Keep the open terrace beneath the pitched canvas traversable.
    const d=j.d*.834
    p.solid(X,y+j.h+2.424-.02,Z,j.w*.92,.04,d,{yaw,slope:-.368/d,tag:'building',grip:false})
  } else if (q.contact) {
    const u=X+Math.cos(yaw)*q.x+Math.sin(yaw)*q.z
    const v=Z-Math.sin(yaw)*q.x+Math.cos(yaw)*q.z
    const foot=y+j.h+j.rise*(.5-q.z/j.d)
    const inset=Math.abs(slope)*q.contact*.5
    p.solid(u,foot+(q.h-inset)*.5,v,q.contact,q.h+inset,q.contact,
      {yaw,tag:'building',r:q.round?q.contact*.5:0})
  }
}

function choice(r,random,second,tanks,parties) {
  const {m,district}=r, u=random(), v=random()
  const mill=m.type==='mill', home=m.type==='home'||m.type==='stack'
  const high=m.top>66, garden=district==='garden'||district==='college'
  if (r.area>428 && !second && v<(garden?.27:m.type==='suite'?.24:.099)) return 'pavilion'
  if (!second && r.old && r.area>85 && m.top>3 && m.top<135 && tanks<2 &&
    u<(mill?.38:home?.20:.14)) return 'tank'
  if (second===1 && r.items[0].type==='tank' && v<.7) return 'shed'
  if (second>=2 && !r.items.some(j=>j.type==='shed'||j.type==='pavilion'||j.core)) return 'shed'
  if (second && r.area>365 && v>.62 && !r.items.some(j=>j.type==='plenum')) return 'plenum'
  if (parties<2 && r.area>80 && v<(second?.52:.19)*(garden?1.51:1)) {
    if (home && !high && !garden && random()<.65) return 'wash'
    return (m.type==='suite'||!r.old||garden) && random()<.48?'lunch':'orchard'
  }
  if (second) {
    if (home && !high) return u<.38?'flue':u<.7?'wash':'light'
    return u<(mill?.64:.39)?'light':'plant'
  }
  if (home && !high && v<.43) return u<.34?'wash':'flue'
  if (mill && v<.49) return u<.6?'light':'plant'
  if (!r.old && v<.34) return 'plant'
  return 'shed'
}

// The two adjoining roofs on the former brewery have one working pump.
// A public hothouse backs up to the gallery, with the longer walk to the
// west kept clear to see the painted wall above the old yard.
function brewery(p,r) {
  const {m}=r
  if (p.k!==-8 || p.n!==3 || m.w!==17 || m.type!=='arc' && m.type!=='home') return
  const rooms=[]
  // Offsets run down the long north wall and in from the west, even when
  // the building's local frame has been reversed.
  function add(type,x,z,facing,settings) {
    const j=design(r,type,m.seed ^ (0xa61f9+2792*rooms.length))
    Object.assign(j,settings)
    j.x=r.c*x-r.s*z
    j.z=r.s*x+r.c*z
    j.front=r.s*facing>0
    if (type!=='tank') {
      j.aw=j.w+.65
      j.ad=type==='orchard'?3.08:j.d+.64
    }
    const room=span(r,j.z,j.ad,0,true)
    if (room && j.x-j.aw*.5>=room[0] && j.x+j.aw*.5<=room[1] && clear(p,r,j)) rooms.push(j)
  }
  if (m.type==='home') {
    add('pavilion',4.245,-.52,-1,{w:9.674,d:4.301,h:3.491,sunroom:true})
    add('orchard',-5.414,-.47,1,{w:6.024,d:1.257,h:.7,garden:true})
    add('service',-.441,-3.34,1,{mode:'pipes',w:5.353,d:1.46})
  } else {
    add('tank',-3.42,-9.81,-1,{rad:2.321,w:4.642,d:4.642,core:false,lift:5.203,barrel:5.396,
      roof:1.273,h:11.872,aw:6.169,ad:6.293,painted:true,anchor:true})
    add('shed',3.72,8.633,-1,{w:6.316,d:4.373,h:3.41,rise:0,mode:'shop'})
    add('plenum',-3.911,6.19,1,{w:8.63,d:1.37,h:.959})
    add('service',3.831,-6.128,-1,{mode:'wells',w:7.231,d:2.07})
  }
  if (rooms.length>1) r.items=rooms
}

function plan(p) {
  const roofs=[]
  const random=rng(p.seed ^ 0x346ffe)
  for (const m of p.masses) {
    if (!m.roof) continue
    const r=outline(m)
    if (!r) continue
    r.items=[]
    r.district=p.district
    r.iron=p.ironAtlas!==false
    r.weight=r.area*(.68+random()*.62)
    roofs.push(r)
  }
  roofs.sort((a,b)=>b.weight-a.weight)
  let budget=7+Math.floor(random()*3), tanks=0, parties=0
  for (let round=0; round<4 && budget>0; round++) {
    for (const r of roofs) {
      if (budget<1) break
      if (round!==r.items.length || r.area<[48,184,575,1030][round]) continue
      let type=choice(r,random,round,tanks,parties)
      if (r.items.some(j=>j.type===type)) {
        type=['light','plenum','plant','flue'].find(t=>!r.items.some(j=>j.type===t))
      }
      const seed=(r.m.seed ^ (0x1b3c89+round*0x59a1c))|0
      let j=design(r,type,seed)
      if ((type==='tank' && budget<2) || !place(p,r,j)) {
        j=design(r,r.old?'flue':'plant',seed)
        if (!place(p,r,j)) continue
      }
      if (j.type==='tank') { tanks++; budget-- }
      if (['wash','lunch','orchard'].includes(j.type)) parties++
      budget--
    }
  }
  for (const r of roofs) {
    if (r.area>32 && !r.items.some(j=>j.type==='shed'||j.type==='pavilion'||j.core)) {
      place(p,r,design(r,'hatch',r.m.seed ^ 0xb5a58))
    }
    const open=r.area>235 && r.items.reduce((a,j)=>a+j.aw*j.ad,0)<r.area*.061
    const minimum=open||(r.area>138 && r.items.length<2)?1:0
    const sets=Math.max(minimum,Math.min(4,Math.floor(r.area/504+random()*.67)))
    for (let k=0;k<sets;k++) {
      const j=design(r,'service',r.m.seed ^ (0x8d2e+k*0xbe3f))
      if (j.mode==='repair'&&r.items.some(q=>q.mode===j.mode)) j.mode='pipes'
      place(p,r,j,open&&k===0)
    }
    brewery(p,r)
    for (const j of r.items) {
      if (j.type==='shed') crest(p,r,j)
      register(p,r,j)
    }
    r.walk=walk(p,r,clear)
    r.deck=waterfront(p,r)
  }
  return roofs
}

function roof(b,r,range) {
  if(r.deck && range<=135){
    b.push(r.m.x,r.m.top,r.m.z)
    r.deck(b,range)
    b.pop()
  }
  b.push(r.m.x,r.m.top,r.m.z,r.yaw)
  if (range<=135) surface(b,r,range)
  if ((range<=135 || range===Infinity) && r.walk) boards(b,r,range)
  for (const j of r.items) {
    b.push(j.x,0,j.z,j.front?0:Math.PI)
    if (range!==430 || j.type==='tank'||j.type==='shed'||j.type==='service') draw[j.type](b,r,j,range)
    if (j.crest) roofline(b,r,j,range)
    b.pop()
  }
  b.pop()
}

export function attic(p) {
  const roofs=plan(p)
  galleries(p)
  if (!roofs.length) return
  for (const range of stages) {
    if (range>135) p.draw(range,b=>{ for (const r of roofs) roof(b,r,range) })
    else for (const r of roofs) p.draw(range,b=>roof(b,r,range))
  }
  for (const r of roofs) {
    if (!r.iron) continue
    const items=r.items.filter(j=>j.type!=='service'&&j.type!=='hatch'&&j.type!=='light')
    if (!items.length) continue
    p.draw(68,b=>{
      b.push(r.m.x,r.m.top,r.m.z,r.yaw)
      for (const j of items) {
        b.push(j.x,0,j.z,j.front?0:Math.PI)
        if (j.type==='orchard') planting(b,r,j)
        else if (j.type==='pavilion') silhouettes(b,r,j)
        impressions(b,r,j)
        b.pop()
      }
      b.pop()
    },'iron')
  }
}
