import {rng} from '../../batch.js'
import {span} from '../../borough/attic/surface.js'
import {ink,mix,sides,flat,brass,steel,pitch} from '../../borough/attic/common.js'

function entry(j) {
  const dir=j.front?1:-1
  if (j.type==='station' || j.type==='shed') {
    return {x:j.x-dir*j.w*.207,z:j.z+dir*j.d*.5,dir}
  }
  let depth=j.d*.5
  if (j.type==='terrace') depth=1.53
  if (j.type==='tank') depth=j.core?j.rad*.755:j.rad+.18
  return {x:j.x,z:j.z+dir*depth,dir}
}

// Roofers lay down sacrificial treads between the stair door and the
// plant. Trace a single clear run, with right-angle turns at the joints.
export function treads(p,r,clear) {
  if (r.area<163 || r.items.length<2) return
  const a=r.items.find(j=>j.type==='shed'||j.type==='station'||j.core||j.type==='hatch')
  if (!a) return
  const gardens=['walk','pergola','terrace']
  const t=[...gardens,'tank','cooler','plant','northlights']
  const b=t.map(type=>r.items.find(j=>j!==a && j.type===type)).find(Boolean)
  if (!b) return
  const garden=gardens.includes(b.type),width=garden?1.583:1.158
  const A=entry(a),B=entry(b)
  if (Math.abs(A.x-B.x)<width*.68) B.x=A.x
  const middle=(A.z+B.z)*.5
  const ok=q=>{
    const [x,z,w,d]=q
    const bounds=span(r,z,d,0,true)
    if (!bounds || x-w*.5<bounds[0] || x+w*.5>bounds[1]) return false
    for (const j of r.items) {
      if (j===a || j===b) continue
      if (Math.abs(j.x-x)<(w+j.aw)*.5 && Math.abs(j.z-z)<(d+j.ad)*.5) return false
    }
    return clear(p,r,{x,z,aw:w,ad:d,height:.12})
  }
  if (A.x===B.x) {
    const length=Math.abs(A.z-B.z)
    const line=[A.x,middle,width,length]
    if (length>.61 && (B.z-A.z)*A.dir>0 && (A.z-B.z)*B.dir>0 && ok(line)) {
      r.walkway={garden,lines:[line]}
    }
    return
  }
  for (const bend of [middle,A.z+A.dir*2.16,B.z+B.dir*2.13]) {
    const from=A.dir*(bend-A.z)-width*.5
    const to=B.dir*(bend-B.z)-width*.5
    if (Math.min(from,to)<1.13 || from+to+Math.abs(A.x-B.x)>62) continue
    const lines=[
      [A.x,A.z+A.dir*from*.5,width,from],
      [(A.x+B.x)*.5,bend,Math.abs(B.x-A.x)+width,width],
      [B.x,B.z+B.dir*to*.5,width,to]
    ]
    if (lines.every(ok)) {
      r.walkway={garden,lines}
      return
    }
  }
}

export function path(b,r,range) {
  const {garden,lines}=r.walkway
  const random=rng(r.m.seed^0x733d)
  const color=garden?mix(r.m.cornice,0xa28d7b,.66):mix(r.m.tar,0x61747a,.42)
  const base=ink(mix(color,0x333349,.38),'tar')
  const kind=garden?'stone':'tar'
  for (const [x,z,w,d] of lines) {
    const width=Math.min(w,d),length=Math.max(w,d)
    const n=Math.ceil(length/(garden?.926:1.375)),step=length/n
    b.push(x,0,z,w>d?Math.PI*.5:0)
    if (range===135) {
      flat(b,0,.036,0,width,length,base)
    } else if (range===68) {
      for (let i=0;i<n;i++) {
        const u=(i+.5-n*.5)*step
        const tint=mix(color,random()<.44?0x56454d:0xcbad91,.124*random())
        flat(b,0,.048,u,width-.128,step-.032,ink(tint,kind))
      }
    } else if (range===40) {
      for (const s of sides) {
        flat(b,s*(width*.5-.071),.056,0,.018,length,garden?brass:steel)
      }
      for (let i=0;i<n;i++) {
        const u=(i+.5-n*.5)*step
        if (random()>.59) continue
        const x=(random()-.5)*(width-.43)
        b.tri([x,.053,u-step*.472],[x+.08,.053,u-step*.472],[x+.056,.053,u-.181],base)
        if (!garden) flat(b,x-.078,.056,u-step*.411,.042,.035,pitch)
      }
    }
    b.pop()
  }
}
