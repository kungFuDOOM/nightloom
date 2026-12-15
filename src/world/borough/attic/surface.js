import {rng} from '../../batch.js'
import {ink,mix,pick,flat,iron,steel,glint,pitch,brass} from './common.js'

// Intersection of offset half planes with one service strip. The extra
// support distances account for the entire prop, including overhanging caps.
export function span(shape,z,depth,inset=0,work=false) {
  let left=-Infinity, right=Infinity
  for (const e of shape.edges) {
    const stop=e.limit-e.nz*z-Math.abs(e.nz)*depth*.5-(work?e.reserve:inset)
    if (e.nx>.00001) right=Math.min(right,stop/e.nx)
    else if (e.nx<-.00001) left=Math.max(left,stop/e.nx)
    else if (stop<0) return null
  }
  return right>left?[left,right]:null
}

// Work along the long dimension, regardless of block axes or the winding
// of the outline. A terrace can run down either side of a chamfered roof.
export function outline(m) {
  const yaw=m.yaw + (m.d>m.w?Math.PI*.5:0) + ((m.seed&1)?Math.PI:0)
  const c=Math.cos(yaw), s=Math.sin(yaw)
  const points=m.points.map(([x,z])=>[
    (x-m.x)*c-(z-m.z)*s,(x-m.x)*s+(z-m.z)*c
  ])
  let area=0, near=Infinity, far=-Infinity
  for (let i=0; i<points.length; i++) {
    const [x,z]=points[i], [a,t]=points[(i+1)%points.length]
    area+=x*t-z*a
    near=Math.min(near,z)
    far=Math.max(far,z)
  }
  const d=far-near, edges=[]
  for (let i=0; i<points.length; i++) {
    const [x,z]=points[i], [a,t]=points[(i+1)%points.length]
    const dx=a-x, dz=t-z, size=Math.hypot(dx,dz)
    if (size<.001) continue
    const k=Math.sign(area)/size, nx=dz*k, nz=-dx*k
    const reserve=m.billboard?.some(f=>(c*f.nx-s*f.nz)*nx+(s*f.nx+c*f.nz)*nz>.999)?4.05:1.08
    edges.push({x,z,nx,nz,size,limit:nx*x+nz*z,reserve})
  }
  if (edges.length<3 || Math.abs(area)<28 || d<2.8) return
  for (let i=0; i<edges.length; i++) {
    const e=edges[i], prev=edges[(i+edges.length-1)%edges.length]
    const t=1/Math.max(.18,1+e.nx*prev.nx+e.nz*prev.nz)
    e.dx=-(e.nx+prev.nx)*t
    e.dz=-(e.nz+prev.nz)*t
  }
  return {m,c,s,yaw,near,far,d,area:Math.abs(area)*.5,edges,
    old:!['office','glass'].includes(m.type),
    shade:ink(m.tar,'tar',.63)}
}

function curb(b,r,range) {
  const {edges,m,old}=r
  const random=rng(m.seed ^ 0x1a31)
  const h=.166+random()*.074, w=.285+random()*.07
  const face=ink(m.cornice,old?'stone':'iron')
  const back=ink(mix(m.color,m.tar,.52),old?'stone':'iron',.81)
  const rim=ink(mix(m.cornice,old?0xccaca0:0xc4c3cc,.29),old?'stone':'zinc')
  const dark=ink(m.tar,'tar',.62)
  const pt=(e,n,y)=>[e.x+e.dx*n,y,e.z+e.dz*n]
  for (let i=0; i<edges.length; i++) {
    const a=edges[i], t=edges[(i+1)%edges.length]
    if (range===135) {
      b.quad(pt(a,.043,0),pt(t,.043,0),pt(t,.043,h),pt(a,.043,h),face)
      b.quad(pt(a,.043,h),pt(t,.043,h),pt(t,w,h),pt(a,w,h),rim)
      b.quad(pt(a,w,h),pt(t,w,h),pt(t,w,0),pt(a,w,0),back)
    } else if (range===68) {
      // Cant strip at the foot of the parapet, then the folded drip edge.
      b.quad(pt(a,w,.112),pt(t,w,.112),pt(t,w+.145,.008),pt(a,w+.145,.008),dark)
      b.quad(pt(a,w-.022,h+.008),pt(t,w-.022,h+.008),pt(t,w+.029,h-.052),pt(a,w+.029,h-.052),rim)
    } else if (a.size>3.4) {
      const n=Math.min(14,Math.ceil(a.size/(old?1.55:3.6)))
      const dx=(t.x-a.x)/n, dz=(t.z-a.z)/n
      for (let j=1; j<n; j++) {
        const x=a.x+dx*j, z=a.z+dz*j, l=.018
        const edge=(inset,offset,y)=>[x-inset*a.nx-offset*a.nz,y,z-inset*a.nz+offset*a.nx]
        const trim=old?back:steel
        b.quad(edge(.043,-l,h+.008),edge(w,-l,h+.008),edge(w,l,h+.008),edge(.043,l,h+.008),trim)
        if (random()<.25) {
          // A little crooked tide mark where the coping was patched.
          b.tri(edge(w+.007,-.12,h),edge(w+.007,.062,h),edge(w+.01,.014,.034),dark)
          b.tri(edge(w+.042,-.065,h-.044),edge(w+.1,.028,.055),edge(w+.48,.123,.023),back)
        }
      }
    }
  }
}

// Gravel and windblown leaves always collect on the down-slope side of
// the drain. The flecks continue into the corner of the standing water.
function scupper(b,r,random) {
  const candidates=r.edges.filter(e=>e.size>5.5)
  if (!candidates.length) return
  const e=pick(random,candidates)
  const {x,z,nx,nz}=e, t=e.size*(.19+random()*.61)
  const a=r.edges[(r.edges.indexOf(e)+1)%r.edges.length]
  const u=x+(a.x-x)*t/e.size-nx*.91, v=z+(a.z-z)*t/e.size-nz*.91
  let len=Math.min(2.45,e.size*.21)
  for (const f of r.edges) {
    const room=f.limit-u*f.nx-v*f.nz-.699*Math.abs(f.nx*nx+f.nz*nz)
    const angle=Math.abs(f.nx*nz-f.nz*nx)
    if (room<.064) return
    if (angle>.00001) len=Math.min(len,(room-.056)/angle)
  }
  if (len<.627) return
  b.push(u,0,v,Math.atan2(nx,nz))
  const wet=ink(mix(r.m.tar,0x707796,.32),'glass',.91)
  const leaves=[0xbf633b,0xc47941,0x853f37,0x884d3e,0xdb9a59,0x765642]
  const spot=ink(r.m.tar,'tar',.71)
  b.quad([-len,.029,.28],[-.44,.029,-.46],[.4,.029,-.59],[len*.62,.029,.32],spot)
  b.quad([-len*.68,.034,.21],[-.41,.034,-.31],[.17,.034,-.24],[len*.55,.034,.27],wet)
  flat(b,0,.042,0,.56,.48,iron)
  flat(b,0,.047,0,.44,.34,pitch)
  for (let i=-3; i<=3; i++) flat(b,i*.056,.056,0,.026,.34,steel)
  flat(b,-.17,.059,.185,.18,.028,glint)
  for (let i=0; i<12; i++) {
    const dx=(random()-.5)*len, dz=.36-random()**2*.95
    const w=.017+random()*.078
    const inkLeaf=ink(pick(random,leaves),'leaf')
    b.tri([dx-w,.049,dz],[dx,.058,dz-w*.87],[dx+w,.049,dz-.031],inkLeaf)
    if (i%3===0) b.tri([dx,.069,dz+w*.71],[dx-w,.049,dz],[dx+w,.049,dz-.031],brass)
  }
  b.pop()
}

export function surface(b,r,range) {
  if (range>135) return
  if (r.m.ledge) curb(b,r,range)
  const random=rng(r.m.seed ^ 0x62dc)
  if (range===40 && r.area>76 && random()<.77) scupper(b,r,random)
}
