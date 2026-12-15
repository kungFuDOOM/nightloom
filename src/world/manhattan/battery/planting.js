import {rng} from '../../batch.js'
import {stamp} from '../../borough/attic/herbarium.js'
import {tile as decal} from '../../borough/iron/atlas.js'
import {material, drum, tile, panel, bronze, brass, marble, ivory, shade, gilt} from './setting.js'

const bark=material(0x604345,'wood'), twig=material(0x8a5841,'wood')
const loam=material(0x392735,'sand'), ash=material(0x798067)
const stem=material(0x466149,'leaf'), coral=material(0xe4827c,'leaf')
const paint=material(0xfffdf0,'leaf'), tint=material(0xd4e5e1,'leaf')
const species=['thyme','sumac','sumac','sage','thyme']
const foliage=[
  [0x384f55,0x386459,0x73935b,0xa6b967,0xdede82], // linden
  [0x7a363e,0xc4443d,0xee7042,0xff9f4a,0xffcc62], // maple
  [0x634448,0x995455,0xd37261,0xf6b77b,0xffdb91], // serviceberry
  [0x594847,0x967335,0xcd9c3b,0xf9bc43,0xffef83], // ginkgo
  [0x383b48,0x325754,0x3c775e,0x92a075,0xc6ce7e]
].map(scale=>scale.map(color=>material(color,'leaf')))

// Each cluster has its own lopsided hull with warm top planes, cool folded
// undersides and off-centre ridges. The last few sprigs break the outline.
function cluster(b,R,x,y,z,r,h,d,c,n) {
  const top=[x+r*.17,y+h,z+d*.11], base=[x-r*.31,y-h*.77,z-d*.19]
  const turn=R()*2, dt=6.283185/n
  const at=t=>[x+r*Math.sin(t),y+h*(R()*.45-.2),z+d*Math.cos(t)]
  const first=at(turn)
  let a=first
  for(let i=1;i<=n;i++) {
    const q=i===n?first:at(turn+dt*i)
    b.tri(a,q,top,c[R()<.66?2:3])
    b.tri(q,a,base,c[R()<.55?1:0])
    a=q
  }
}

// Outward-facing boughs extend well beyond the low polygon core, with
// shorter upper shoots to keep the tree full when viewed from above.
function tuft(b,R,x,y,z,r,h,d,type,count) {
  const turn=R()*6.283
  for(let i=0;i<count;i++) {
    const t=turn+i*2.4, a=Math.sin(t), v=Math.cos(t)
    const climb=h*(i%4===0?1.21:.53+R()*.51)
    const flare=i%4===0?.7:1.18
    const px=x+r*a*flare, pz=z+d*v*flare
    const bottom=s=>[x+r*(s*v*.56+a*.08),y,z+d*(v*.08-s*a*.56)]
    const top=s=>[px+s*r*v*.96,y+climb,pz-s*d*a*.96]
    b.quad(bottom(-1),bottom(1),top(1),top(-1),i%3?paint:tint,stamp(type,i%2))
  }
}

function tree(site,x,z,leaf,seed,size) {
  const c=foliage[leaf], R=rng(seed), bend=(R()-.4)*.94
  const y=.56+size*(2.57+R()*.46), a=x+bend*.3, r=size*(1.3+R()*.68)
  const twigs=[]
  for(let i=0;i<5;i++) {
    const t=i*2.46+R()*.64
    twigs.push([a+r*.69*Math.sin(t), y+size*(R()*1.36-.44),
      z+r*.62*Math.cos(t), size*(.64+R()*.44)])
  }
  site.solid(x,1.5,z,.29,1.9,.29,false,0,.145)
  site.draw(Infinity,b=>{
    b.rod([x,.57,z],[x,2.54,z],.135,bark,5,.09,false)
    cluster(b,rng(seed+979),a,y,z,r*.66,r*.55,r*.61,c,6)
  })
  site.draw(125,b=>{
    const random=rng(seed+19)
    for(const [tx,ty,tz,s] of twigs) {
      cluster(b,random,tx,ty,tz,s*.54,s*.52,s*.51,c,5)
      const q=1.57+random()*.69
      b.rod([x,q,z],[tx,ty,tz],.072,bark,4,.037,false)
    }
  })
  site.draw(70,b=>{
    for(const [tx,ty,tz] of twigs)
      b.rod([x*.34+tx*.66,ty-.45,z*.34+tz*.66],[tx-.56,ty+.36,tz-.44],.041,twig,4,.011,false)
    b.rod([x,.58,z],[x,.85,z],.23,twig,6,.13,false)
  })
  site.draw(70,b=>{
    const random=rng(seed+23)
    for(const [tx,ty,tz,s] of twigs) {
      tuft(b,random,tx,ty-s*.56,tz,s*1.01,s*1.56,s*.98,species[leaf],11)
    }
    tuft(b,random,a,y-r*.16,z,r*.78,r*1.27,r*.89,species[leaf],8)
  },'iron')
  site.draw(36,b=>{
    const random=rng(seed+73)
    tuft(b,random,a,y-.04,z,r*.77,-r*.82,r*.75,species[leaf],13)
    for(const [tx,ty,tz,s] of twigs) {
      tuft(b,random,tx,ty-.04,tz,s*1.01,s*-.97,s*.95,species[leaf],8)
      tuft(b,random,tx+s*.4,ty,tz-.3,s*.63,s*.97,s*.58,species[leaf],5)
    }
  },'iron')
}

// Long runs of Boston ivy spill over the parapet in broken sections.
// The return against the wall keeps each hanging spray visibly planted.
function vines(site,x,z,w,seed) {
  const runs=[]
  const random=rng(seed)
  for(let i=-w*.5+.57; i<w*.5-.9;) {
    const reach=.83+random()*1.04, a=x+i, r=random()**2
    runs.push([a,reach,.7+r*3.51])
    i+=reach*.77+random()**2*2.13
  }
  site.draw(125,b=>{
    const R=rng(seed+11)
    for(const [x,r,h] of runs) {
      const shift=.13+R()*.33
      const a=x-r*.06, e=x+r*.06
      b.quad([a,.23,z],[e,.24,z],[e,.79,z-1.32],[a,.96,z-1.26],stem)
      b.tri([a,.24,z],[x+shift,-h,z+.01],[e,.24,z],stem)
    }
  })
  site.draw(125,b=>{
    const R=rng(seed+11)
    for(const [x,r,h] of runs) {
      const shift=.13+R()*.33, n=Math.ceil(h*1.15)
      b.quad([x-r*.46,.84,z-1.13],[x+r*.54,.85,z-1.02],
        [x+r*.56,.11,z+.073],[x-r*.37,.06,z+.082],tint,stamp('thyme'))
      for(let i=0;i<=n;i++) {
        const t=i/(n+1), u=x+shift*t, v=z+.016+.039*Math.sin(i*2)
        const top=.49-(h+.09)*t, l=(1-t*.71)*r*.64
        const bottom=top-(h+.74)/(n+1)-.41
        b.quad([u-l*.46,top,v-.024],[u+l*.42,top,v-.013],
          [u+l,bottom,v+.058],[u-l,bottom,v+.051],paint,stamp(i%3?'thyme':'sage',i%2))
      }
    }
  },'iron')
  site.draw(70,b=>{
    const R=rng(seed+31)
    for(const [x,r,h] of runs) {
      for(let i=0;i<2;i++) {
        tuft(b,R,x+r*(R()-.5),.4,z-.11,r*.4,-h*.49,.141,i?'thyme':'sumac',5)
      }
    }
  },'iron')
}

export function bed(site,x,z,w,tone=0,trees=1,lip=null) {
  const seed=site.seed^((x+z*5)*6007|0)
  const R=rng(seed), end=w*.5
  const stone=tone===3?ash:tone===2?marble:ivory
  site.solid(x,.315,z,w,.63,1.28)
  site.draw(190,b=>{
    drum(b,x,0,z,w,.63,1.28,stone,loam)
    const random=rng(seed+3), n=Math.ceil(w/2.1)
    for(let i=0;i<n;i++) {
      const px=x+(i+.5)*w/n-end
      cluster(b,random,px,.74,z,w/n*.46,.16+random()*.13,.41,foliage[4],5)
    }
  })
  site.draw(70,b=>{
    for(const s of [-1,1]) {
      tile(b,x,.646,z+s*.584,w,.139,brass)
      panel(b,x,.51,z+s*.648,w,.066,bronze)
      tile(b,x+s*(end-.063),.644,z,.135,1.045,ivory)
      panel(b,x,.14,z+s*.652,w,.024,gilt)
    }
    tile(b,x,.077,z,w+.28,1.52,shade)
  })
  site.draw(70,b=>{
    const random=rng(seed+41)
    const n=Math.ceil(w/.98)
    for(let i=0;i<n;i++) {
      const u=x+(i+.5)*w/n-end, a=random()<.74?4:tone
      tuft(b,random,u,.58,z,.77,.64+random()*.37,.64,species[a],6)
    }
    for(const s of [-1,1]) for(let i=0;i<n-1;i+=2) {
      const l=x+i*w/n-end, u=x+(i+2)*w/n-end
      b.quad([l,.42,z+s*.71],[u,.41,z+s*.72],[u,1.27,z+s*.56],[l,1.24,z+s*.63],
        paint,decal(tone===3?'herbs':'roses'))
    }
  },'iron')
  site.draw(36,b=>{
    const random=rng(seed+55), n=Math.ceil(w*1.24)
    for(let i=0;i<n;i++) {
      const u=x+(i+.5)*w/n-end
      const a=random()<.65?'thyme':tone===3?'aster':'sage'
      tuft(b,random,u,.64,z+.13,.61,.58,.63,a,4)
    }
  },'iron')
  site.draw(36,b=>{
    const random=rng(seed+75)
    for(let i=0;i<w*.94;i++) {
      const u=x+(random()-.5)*(w-.4)
      for(let j=0;j<4;j++) {
        const px=u+random()*.42, py=.91+random()*.2, pz=z+random()-.48
        b.tri([px-.052,py,pz],[px+.084,py+.03,pz+.069],[px,py+.12,pz-.05],(j&1)?ivory:coral)
      }
    }
    for(let i=1;i<Math.ceil(w/2.16);i++) {
      const u=x-end+i*w/Math.ceil(w/2.16)
      for(const s of [-1,1]) panel(b,u,.3,z+s*.649,.019,.52,shade)
    }
  })
  for(let i=0;i<trees;i++) {
    const at=x+((i+.5)/trees-.5)*w
    tree(site,at,z,tone,seed+3307*i,.83+R()*.31)
  }
  if(lip!==null) vines(site,x,lip+.17,w,seed+6)
}
