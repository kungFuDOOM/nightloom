import {rng} from '../../batch.js'
import {mix,sides,casing,flat,panel,ink,iron,steel,pitch,brass} from './common.js'
import {span} from './surface.js'

// A removable path of sleepers and boards (or pavers on modern roofs)
// protects the roofing between the stair door and the busiest stop. Each
// landing includes the full width of the path. A corner belongs to the
// preceding leg so the boards meet end to end even if the span is short.
function entries(j,t) {
  const f=j.front?1:-1
  const at=(a,d)=>[j.x+f*a,j.z+f*d]
  const x=j.w*.5,z=j.d*.5
  switch (j.type) {
    case 'shed': return [at(-.414*x,z+.485+t)]
    case 'tank': return [at(0,j.core?j.rad*.755+.462+t:z+.346+t)]
    case 'pavilion': return [at(x+.476+t,0),at(-x-.476-t,0)]
    case 'wash': return [at(.48,z+.217+t),at(.48,-z-.175-t)]
    case 'orchard': return [at(0,1.204+t)]
    case 'lunch': return [at(0,1.601+t),at(0,-1.601-t)]
    case 'plant': return [at(x+.216+t,0),at(0,z+.124+t)]
    case 'light':
    case 'flue': return []
    case 'service':
      if (j.mode==='wells'||j.mode==='solar') return []
      break
  }
  return [at(0,z+.118+t),at(0,-z-.118-t)]
}

function strip(a,b,t,first) {
  const across=Math.abs(a[0]-b[0])>.001
  const i=across?0:1, dir=b[i]>a[i]?1:-1
  const u=a[i]+t*(first?-dir:dir)
  const v=b[i]+t*dir
  const size=Math.abs(v-u)
  const x=across?(u+v)*.5:a[0], z=across?a[1]:(u+v)*.5
  return {x,z,h:.103,aw:across?size:2*t,ad:across?2*t:size,across,size}
}

function blocked(r,a) {
  if (a.size<.19) return true
  const ends=span(r,a.z,a.ad,0,true)
  if (!ends || ends[0]>a.x-a.aw*.5 || ends[1]<a.x+a.aw*.5) return true
  for (const j of r.items) {
    const w=j.type==='wash'?j.aw:j.w
    const d=j.type==='lunch'?3.1:j.type==='orchard'?2.323:j.core?j.rad*1.51:j.d
    if (Math.abs(a.x-j.x)<(w+a.aw)*.5+.022 && Math.abs(a.z-j.z)<(d+a.ad)*.5+.022) return true
    if (j.crest?.step) {
      const u=j.x+(j.front?1:-1)*j.crest.side*(w*.5+.341)
      if (Math.abs(a.x-u)<a.aw*.5+.357 && Math.abs(a.z-j.z)<(d+a.ad)*.5) return true
    }
  }
  return false
}

export function walk(p,r,clear) {
  if (r.items.length<2 || r.area<127) return
  const random=rng(r.m.seed^0x535cc2)
  const door=r.items.find(j=>j.type==='shed'||j.type==='pavilion'||j.core) ??
    r.items.find(j=>j.type==='hatch')
  const stops=r.items.filter(j=>j!==door)
  if (!door || !door.sunroom && random()<.176) return
  const t=.481+random()*.144
  const wood=r.old && (random()<.72 || door.sunroom)
  const start=entries(door,t)
  for (const stop of stops) {
    const end=entries(stop,t)
    let best=null, metric=Infinity
    function via(knots) {
      const parts=[]
      let run=0
      for (let i=1;i<knots.length;i++) {
        const a=strip(knots[i-1],knots[i],t,i===1)
        run+=a.size
        if (run>=metric || run>38 || blocked(r,a) || !clear(p,r,a)) return
        parts.push(a)
      }
      if (run<2.29) return
      metric=run
      best=parts
    }
    for (const a of start) for (const b of end) {
      const [x,z]=a,[u,v]=b
      if (Math.abs(x-u)<.284) via([a,[x,v]])
      else if (Math.abs(z-v)<.284) via([a,[u,z]])
      else {
        via([a,[x,v],b])
        via([a,[u,z],b])
        if (!best && Math.abs(x-u)>2.6 && Math.abs(z-v)>2.6) {
          const mx=(x+u)*.5,mz=(z+v)*.5
          via([a,[x,mz],[u,mz],b])
          via([a,[mx,z],[mx,v],b])
        }
      }
    }
    if (best) return {wood,t,parts:best}
  }
}

export function boards(b,r,range) {
  const {wood,t,parts}=r.walk
  const random=rng(r.m.seed^0x8ac15)
  const body=wood?ink(0x9c704f,'wood'):ink(0x948d92,'stone')
  const old=ink(mix(r.m.tar,0x35283c,.511),'tar')
  for (const a of parts) {
    const l=a.size, w=t*2-.031, n=Math.max(1,Math.round(l/(wood?.351:.717)))
    b.push(a.x,0,a.z,a.across?0:Math.PI*.5)
    if (range===Infinity) {
      flat(b,0,.049,0,l-.016,w,body)
    } else if (range===135) {
      flat(b,0,.033,0,l+.022,w+.242,r.shade)
      for (const s of sides) panel(b,0,.039,s*t,l-.029,.078,old)
      for (const s of sides) flat(b,0,.064,s*(t-.052),l-.035,.091,pitch)
    } else if (range===68) {
      for (let i=0;i<n;i++) {
        const x=l*((i+.5)/n-.5), len=l/n
        const shade=wood?mix(0x735544,0xb08a68,random()):mix(0x706e75,0xa19a90,random())
        const skin=ink(shade,wood?'wood':'stone')
        flat(b,x,.081,0,len-.012,w,skin)
        if (!wood) flat(b,x,.087,0,len-.018,.021,old)
      }
    } else if (range===40) {
      for (let i=0;i<n;i++) {
        const x=l*((i+.5)/n-.5), len=l/n
        if (wood) {
          for (const s of sides) {
            flat(b,x,.089,s*(t-.114),.036,.047,i%7?iron:steel)
            if (random()<.417) {
              const z=t*s
              b.tri([x-.014,.089,z],[x+.044,.089,z],[x+.009,.089,z-s*(.106+random()*.26)],old)
            }
          }
        } else if (i%7===2) {
          const z=t-.128
          flat(b,x,.091,z,len*.521,.089,brass)
          for (let k=0;k<3;k++) flat(b,x+len*.126*(k-1),.096,z,.053,.092,iron)
        }
      }
      for (const s of sides) {
        casing(b,s*(l*.5-.043),0,0,.029,.077,w,old,iron)
        if (wood) flat(b,0,.086,s*(t-.026),l-.071,.024,old)
      }
    }
    b.pop()
  }
}
