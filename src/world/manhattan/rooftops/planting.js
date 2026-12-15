import {rng} from '../../batch.js'
import {ink,mix,pick,sides,tau,flat,panel,casing,wire,stroke,
  iron,brass,glint,pitch} from '../../borough/attic/common.js'
import {stamp} from '../../borough/attic/herbarium.js'
import {stillLife} from './stilllife.js'

const oak=ink(0x704546,'wood')
const endGrain=ink(0xb78b66,'wood')
const chip=ink(0xe0c5a3,'stone')
const leaves=ink(0xffebdf,'leaf')
const bark=ink(0x714345,'wood')
const dark=ink(0x39443d,'leaf')
const greens=[0x557249,0x687d47,0x345653,0x86663f]
const reds=[0xad4433,0xd76839,0x8f3735,0x9a452e]

// The two planter styles share the same seat cleats. Water stains and
// the old red primer are concentrated around the fixing points.
export function bed(b,j,range,w,h,d) {
  const stone=!!(j.seed&2)
  const color=stone?0xb99b83:j.seed&8?0x3b6968:0x904a46
  const body=ink(color,stone?'stone':'paint')
  const cap=stone?chip:endGrain
  const trim=ink(mix(color,0x30263b,.57))
  const random=rng(j.seed ^ 0x1451)
  const base=j.type==='terrace'?Infinity:240
  if (range===base) casing(b,0,.033,0,w,h-.033,d,body,pitch)
  if (range===135) {
    flat(b,0,.098,0,w+.249,d+.21,pitch)
    for (const s of sides) {
      b.push(0,0,0,s>0?0:Math.PI)
      panel(b,0,h-.043,d*.5+.047,w+.109,.146,cap)
      flat(b,0,h+.034,d*.5-.035,w+.106,.178,cap)
      panel(b,0,.18,d*.5+.036,w,.139,trim)
      b.pop()
      b.push(0,0,0,s*Math.PI*.5)
      panel(b,0,h-.043,w*.5+.047,d+.109,.146,cap)
      flat(b,0,h+.029,w*.5-.035,d-.246,.178,cap)
      panel(b,0,.18,w*.5+.036,d,.139,trim)
      b.pop()
    }
  } else if (range===68) {
    const n=Math.ceil(w/1.41)
    for (const s of sides) {
      b.push(0,0,0,s>0?0:Math.PI)
      panel(b,0,h-.128,d*.5+.022,w,.043,trim)
      panel(b,0,.254,d*.5+.025,w,.03,brass)
      for (let i=0;i<=n;i++) {
        const a=(w-.158)*(i/n-.5)
        panel(b,a,h*.5+.03,d*.5+.024,.082,h-.259,trim)
        panel(b,a,h-.073,d*.5+.068,.067,.084,brass)
        flat(b,a,h+.047,d*.5-.048,.062,.165,brass)
      }
      b.pop()
    }
  } else if (range===40) {
    for (const s of sides) {
      for (let i=0;i<18;i++) {
        const x=(random()-.5)*(w-.18)
        const z=s*(d*.5+.018)
        const top=random()<.27
        const y=top?h-.154:.245
        const t=(top?-1:1)*(.04+random()**2*.21)
        const tint=ink(mix(color,random()<.61?0x443340:0xffbd80,.41),'paint')
        b.tri([x,y,z],[x+.088*random(),y,z],[x+.032,y+t,z],tint)
      }
      b.push(0,0,0,s*Math.PI*.5)
      panel(b,0,h-.137,w*.5+.016,d,.034,trim)
      panel(b,0,.276,w*.5+.016,d,.02,brass)
      for (const a of sides) panel(b,a*(d*.5-.091),h*.5+.051,w*.5+.027,.063,h-.246,trim)
      b.pop()
    }
  }
}

export function bench(b,j,range,w,z,h,used) {
  const y=h-.08
  const plank=ink(j.seed&4?0xa75a48:0xa46d46,'wood')
  b.push(0,0,z+.237)
  if (range===135) {
    flat(b,0,.103,0,w+.162,.59,ink(0x5c4244,'wood',.69))
    b.box(0,y+.035,0,w,.078,.464,plank)
    for (const s of sides) casing(b,s*w*.387,.052,0,.132,y-.042,.376,iron)
  } else if (range===68) {
    for (const s of sides) {
      flat(b,0,h+.008,s*.078,w,.023,oak)
      panel(b,s*w*.387,y*.56,.205,.052,y-.096,brass)
      stroke(b,[s*w*.387,.166,.108],[s*w*.387,y,.218],.094,0,0,iron)
    }
    panel(b,0,h-.035,.245,w,.028,endGrain)
  } else if (range===40) {
    const random=rng(j.seed+481)
    for (const s of sides) {
      for (let i=-1;i<=1;i++) flat(b,s*w*.387,h+.013,i*.153,.026,.03,glint)
      for (let i=0;i<7;i++) {
        const x=w*(random()-.5)*.81,z=s*(.089+random()*.107)
        b.tri([x,h+.009,z],[x+.068,h+.009,z-.016],[x+.17,h+.009,z],oak)
      }
    }
    if (used) {
      b.push(-w*.238,h,0)
      stillLife(b,j)
      b.pop()
    }
  }
  b.pop()
}

function crown(b,random,x,y,z,w,h,d,tints) {
  const spin=random()*tau
  const leaf=i=>ink(tints[i%4],'leaf')
  const pt=i=>[x+w*Math.sin(spin+tau*i/5),y+h*(.34+.061*(i%5)),z+d*Math.cos(spin+tau*i/5)]
  const high=[x+.19*w,y+h,z+.02*d],low=[x-.13*w,y-.05*h,z-.15*d]
  for (let i=0;i<5;i++) {
    const a=pt(i),t=pt(i+1)
    b.tri(a,t,high,leaf(i))
    b.tri(t,a,low,tints===reds?ink(0x763540,'leaf'):dark)
  }
}

// Splayed fronds are cut from the existing print sheet. Mix the angle
// of every one and span the rosette horizontally too for a bird's-eye view.
function spray(b,random,x,y,z,w,h,d,species,count,skirt=false) {
  const start=random()*tau
  for (let i=0;i<count;i++) {
    const angle=start+tau*i/count,c=Math.cos(angle),s=Math.sin(angle)
    const u=.81+.29*random(), shade=i%2?leaves:ink(0xe1e8b2,'leaf',.91)
    const v=skirt?.19*random():0
    const base=[x+w*s*.16,y-v,z+d*c*.16], tip=[x+w*s*.9,y+h*u-v,z+d*c*.9]
    const pt=(p,k)=>[p[0]+k*w*c,p[1],p[2]-k*d*s]
    b.quad(pt(base,-.79),pt(base,.79),pt(tip,1.06),pt(tip,-1.06),shade,stamp(species,i%2))
  }
  b.quad([x-w,y+h*.49,z+d],[x+w,y+h*.62,z+d],[x+w,y+h*.77,z-d],
    [x-w,y+h*.61,z-d],leaves,stamp(species))
  if (skirt) for (const s of sides) {
    b.quad([x-w*.26,y+h*.29,z+.085*s],[x+w*.25,y+h*.27,z-.095*s],
      [x+w*.93,y-h*.12,z+d*s],[x-w*.77,y-h*.21,z+.55*d*s],leaves,stamp(species,s<0))
  }
}

// Short, windblown flowers along the outer borders. Lay a different
// silhouette under each tuft so these still read well from the next roof.
export function lowBorder(b,j,range,x,length,textured) {
  if (!textured && range!==135) return
  const n=Math.ceil(length/.836), step=length/n
  const random=rng(j.seed ^ (x>0?0x72f1:0x9544))
  const warm=j.seed&1
  for (let k=0;k<n;k++) {
    const z=step*(k+.5-n*.5)-.314
    const height=.434+random()*.297
    const species=(k%3)?(warm?'sumac':'thyme'):(warm?'aster':'sage')
    const draw=rng(j.seed^((k+18)*313))
    const u=x+.085*(random()-.5)
    if (textured) {
      spray(b,draw,u,.384,z,.449,height,step*.764,species,5)
      for (const s of sides) {
        const v=z+s*step*.42,t=z+s*step*.63
        b.quad([u-.21,.406,v],[u+.21,.416,v],[u+.376,.796,t],[u-.34,.72,t],leaves,stamp('sage',k%2))
      }
    } else {
      crown(b,draw,u,.435,z,.283,height*.654,step*.561,species==='sumac'?reds:greens)
    }
  }
}

export function foliage(b,j,range,w,h,d,textured,s) {
  if (!textured && range!==135) return
  const n=Math.ceil(w/.911)
  const random=rng(j.seed ^ (s*0x5a121))
  for (let i=0;i<n;i++) {
    const x=w*((i+.5)/n-.5),z=(random()-.5)*.164
    const height=.622+.576*random(), width=w/n*.769
    const species=pick(random,['sage','thyme','aster','thyme','sumac'])
    const draw=rng(j.seed+i*351+s*14)
    if (textured) {
      spray(b,draw,x,h-.061,z,width,height,d*.547,species,7)
      // Clumps of starflowers lean over the rim. The splayed leaves
      // start down in the soil, among the leggy stems of the herbs.
      for (const t of sides) {
        const reach=t*d, tilt=.21*(draw()-.5), size=.27+.33*draw()
        b.quad([x-.219,h-.041,reach*.219],[x+.164,h-.041,reach*.182],
          [x+.391+tilt,h+size,reach*.692],[x-.446+tilt,h+size+.091,reach*.56],
          leaves,stamp(t<0?'sage':'aster',i%2))
      }
    } else crown(b,draw,x,h-.013,z,width*.75,height*.61,d*.31,species==='sumac'?reds:greens)
  }
}

export function japaneseMaple(b,j,range,textured) {
  const {w,h}=j
  const root=[-w*.263,h,0]
  const fork=[root[0]-.051,h+.95,.07]
  const top=[root[0]+.13,h+1.973,-.179]
  const random=rng(j.seed ^ 0x98e2)
  const leaves=j.seed&8?'sumac':'sage', spin=random()*tau
  if (range===240) {
    wire(b,root,fork,.21,bark)
    wire(b,fork,top,.136,bark)
  } else if (range===135) {
    b.rod(root,fork,.113,bark,6,.098,false)
    b.rod(fork,top,.098,bark,6,.067,false)
  }
  for (let i=0;i<7;i++) {
    const angle=spin+i*tau/6
    const radius=i===6?0:.53+random()*.53
    const a=radius*Math.sin(angle), c=radius*Math.cos(angle)
    const y=top[1]+(i===6?.54:-.65+random()*.893)
    const u=top[0]+a+.19,v=top[2]+c
    const height=.71+random()*.439
    const draw=rng(j.seed+i*131)
    if (textured) {
      spray(b,draw,u,y-.179,v,1.02,height*1.18,.927,leaves,8,true)
    } else if (range===240) {
      crown(b,draw,u,y-.12,v,.612,height*.75,.557,leaves==='sumac'?reds:greens)
    } else if (range===135) {
      const origin=i%2?fork:top
      wire(b,origin,[u,y+.183,v],.074,bark)
      const from=[(u+origin[0])*.5,(y+.183+origin[1])*.5,(v+origin[2])*.5]
      wire(b,from,[u+.298,y+.316,v-.107],.049,bark)
    } else if (range===40) {
      const origin=i%2?fork:top
      b.rod(origin,[u,y+.16,v],.06,bark,5,.025,false)
      stroke(b,origin,[u,y+.16,v],.017,0,.039,endGrain)
    }
  }
}
