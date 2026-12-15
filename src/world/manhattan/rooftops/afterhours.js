import {sides,ink,flat,panel,casing,stroke,wire,iron,brass,glint,black,pitch,pearl,ember} from '../../borough/attic/common.js'
import {bench,foliage} from './planting.js'
import {name} from '../orchestra/playbills.js'

// Offsets from the centre of each roof in its long and short axes.
// The fronts of the loft and studio look down the avenue. Keep the
// club's long side open and furnish just the broad landing at the turn.
export const landings={
  '10.0':[[2,'wash',.5,1.6,true],[1,'steam',-3,-4,true]],
  '10.1':[[4,'loft',4,-1,true],[3,'shed',-2,0,false]],
  '11.1':[[2,'tank',1,1,false],[0,'seats',14,-19,false],[3,'aerial',2,-.5,false]],
  '10.2':[[5,'aerial',0,-1.5,true],[6,'tank',-12,3.3,false],[7,'steam',3,4,true]],
  '10.3':[[3,'studio',0,-2,true]],
  '11.3':[[2,'wash',2,1,false]]
}

export function fitting(r,type,design) {
  const seed=r.m.seed+7
  switch (type) {
    case 'tank': {
      if (r.m.type!=='home') return design(r,type,seed)
      // The club overlooks a shorter domestic tank with a painted anchor.
      const rad=1.81,lift=3.1,barrel=3.1,roof=.71,h=lift+barrel+roof
      return {type,seed,rad,lift,barrel,roof,w:2*rad,d:2*rad,h,core:true,painted:false,anchor:true,
        aw:2*rad+1.7,ad:2*rad+1.83,height:h+.26,cost:56}
    }
    case 'aerial': return {type,seed,w:3.7,h:.94,d:1.49,aw:4.79,ad:3.34,height:5.84,cost:4}
    case 'loft': return {type,seed,w:7.3,h:2.21,d:2.83,rise:.47,aw:8.4,ad:4.1,height:3.2,cost:10}
    case 'studio': return {type,seed,w:11,h:3.42,d:4.25,aw:5.55,ad:12.2,height:5.6,cost:20,turn:Math.PI*.5}
    case 'seats': return {type,seed,w:15,h:.73,d:1.02,aw:16,ad:2.52,height:2.81,cost:0}
    case 'wash': return {type,seed,w:1.55,h:2.64,d:1.07,aw:9.8,ad:2.45,height:3.91,shift:-3.75,cost:20}
    default: return design(r,type,seed)
  }
}

export function clothesline(j,solid) {
  const left=j.shift+j.w*.5+.043,right=j.aw*.5-.283,h=Math.max(3.3,j.h+.904)
  solid(left,(h+.125+.62)*.5,0,.064,h+.125-.62,.064)
  solid(right,(h+.317)*.5,0,.081,h+.317,.081)
  solid(right,.1085,0,.406,.217,.473)
  solid(left+.556,.191,.21,.694,.382,.476,false,0,0,.203)
}

const jade=ink(0x366967,'paint')
const teal=ink(0x244458,'paint')
const cream=ink(0xf1d5a7,'paint')
const red=ink(0xb4503e,'paint')
const wood=ink(0xa86c4b,'wood')
const patina=ink(0x54837c,'zinc')
const stone=ink(0xb79880,'stone')
const amber={kind:'glass',color:0xffb668,glow:-1.05}

export function landingSolids(j,solid) {
  const {type,w,h,d,rise}=j
  if (type==='loft') {
    solid(0,h*.5,0,w,h,d,true)
    solid(0,h+(rise-.5)*.5,0,w,.5,d,true,0,-rise/d)
    solid(.737,1.22,d*.5+.168,5.31,.094,.336)
  } else if (type==='aerial') {
    solid(0,h*.5,0,w,h,d)
    solid(-.74,3.29,0,.146,4.7,.146,false,.073)
    solid(-.74,5.013,0,3.28,.082,.082)
    for (let i=0;i<6;i++) solid(-2.23+i*.598,5.074,0,.063,.064,1.854-i*.186)
  } else if (type==='studio') {
    solid(0,h*.5,0,w,h,d,true)
    solid(0,h+1,0,7.7,2,d,true)
  } else {
    for (const s of sides) {
      solid(3.96*s,h*.5,-.21,5.3,h,d)
      solid(3.96*s,.237,.537,3.65,.474,.464)
      solid(7.21*s,1.044,-.21,.298,2.088,.298)
      solid(7.21*s,2.404,-.21,.524,.632,.524)
    }
  }
}

// The folded dipole stands clear of the little equipment cabinet.
export function aerial(b,r,j,range) {
  const {w,h,d}=j
  if (range===Infinity) return wire(b,[-.74,0,0],[-.74,5.64,0],.146,iron)
  if (range===240) {
    casing(b,0,0,0,w,h,d,teal,patina)
    wire(b,[-2.38,5.013,0],[.9,5.013,0],.082,iron)
    for (let i=0;i<6;i++) {
      const x=-2.23+i*.598,a=.927-i*.093
      wire(b,[x,5.074,-a],[x,5.074,a],.063,glint)
    }
  } else if (range===135) {
    flat(b,0,.041,0,w+.65,d+.65,r.shade)
    for (const s of sides) {
      panel(b,0,.49,s*(d*.5+.018),3.4*s,.556,black)
      for (let i=0;i<5;i++) panel(b,0,.256+i*.111,s*(d*.5+.043),3.33*s,.069,patina)
      panel(b,0,.858,s*(d*.5+.027),3.58*s,.065,brass)
    }
    b.rod([-.74,h,0],[-.74,5.57,0],.076,iron,5,.061)
    for (let k=0;k<4;k++) b.box(-.74,1.276+1.117*k,0,.182,.137,.182,brass)
  } else if (range===68) {
    for (let i=0;i<6;i++) b.box(-2.23+i*.598,5.047,0,.091,.114,.118,brass)
    b.box(-.74,5.56,0,.174,.12,.174,red)
    for (const s of sides) panel(b,0,.49,s*(d*.5+.072),.136*s,.623,teal)
  }
}

// A pair of homing pigeons on the trap board. Give the heads, tails
// and pink feet a different bearing from the fan of the folded wing.
function bird(b,x,y,z,angle,pale) {
  b.push(x,y,z,angle)
  const coat=pale?cream:ink(0x8793a4,'paint'), head=pale?wood:teal
  b.rod([-.109,.112,0],[.058,.166,0],.047,coat,5,.096)
  b.rod([.045,.162,0],[.117,.288,0],.079,head,5,.051)
  b.rod([.14,.26,0],[.208,.258,0],.024,brass,4,.004)
  for (const s of sides) {
    b.tri([.067,.192,s*.09],[-.128,.161,s*.059],[-.008,.093,s*.082],head)
    b.tri([-.064,.14,0],[-.236,.108,s*.06],[-.218,.098,0],head)
    wire(b,[0,.098,0],[.015,0,s*.042],.013,red)
  }
  b.pop()
}

export function loft(b,r,j,range) {
  const {w,h,d,rise}=j,z=d*.5
  if (range===Infinity) return casing(b,0,0,0,w,h,d,wood,red,rise)
  if (range===240) {
    flat(b,0,.033,0,w+.53,d+.64,r.shade)
    panel(b,0,1.039,z+.024,w-.18,1.974,jade)
    panel(b,-2.837,1.035,z+.044,1.073,1.989,red)
    panel(b,.737,1.593,z+.043,5.327,.731,black)
    b.box(.737,1.22,z+.168,5.31,.094,.336,wood)
    for (const s of sides) panel(b,0,h+(s<0?rise:0)-.088,s*(z+.033),s*w,.163,cream)
    for (const k of [-3,-2,2,3]) stroke(b,[k,h+.021,z],[k,h+rise+.021,-z],.066,0,0,cream)
    // White wings painted across the standing seams of the roof.
    const at=(u,v)=>[u,h+.027+rise*(.5-v/d),v]
    for (const s of sides) {
      b.quad(at(0,.554),at(1.736*s,-.642),at(.64*s,-.562),at(0,-.19),cream)
      b.tri(at(.389*s,.144),at(.493*s,.918),at(0,.354),cream)
    }
  } else if (range===135) {
    for (let i=0;i<8;i++) {
      const x=.737+(i-3.5)*.659
      panel(b,x,1.643,z+.065,.601,.621,i%2?cream:wood)
      panel(b,x,1.578,z+.089,.337,.493,black)
      b.tri([x-.25,1.812,z+.111],[x+.25,1.812,z+.111],[x,1.982,z+.111],red)
      panel(b,x,.736,z+.057,.595,.784,teal)
      for (let k=-1;k<=1;k++) panel(b,x+k*.132,.736,z+.078,.034,.784,patina)
    }
    panel(b,-2.837,1.554,z+.069,.806,.61,amber)
    panel(b,.737,1.229,z+.346,5.31,.072,cream)
    for (const s of sides) {
      b.push(s*w*.5,0,0,s*Math.PI*.5)
      panel(b,0,1.437,.025,2.25,.97,pitch)
      for (let k=0;k<5;k++) panel(b,0,1.088+k*.169,.046,2.18,.116,jade)
      b.pop()
    }
  } else if (range===68) {
    for (let i=0;i<5;i++) wire(b,[.737+(i-2)*1.26,.939,z],[.737+(i-2)*1.26,1.183,z+.285],.056,iron)
    b.box(-2.506,1.07,z+.079,.061,.248,.083,brass)
    panel(b,-2.837,1.554,z+.083,.04,.637,cream)
    bird(b,-1.05,1.267,z+.207,-.29,false)
    bird(b,.77,1.267,z+.174,2.56,true)
  } else if (range===40) {
    for (let k=-6;k<=6;k++) panel(b,k*.53,1.266,-z-.014,-.028,2.526,iron)
    for (let i=0;i<8;i++) {
      const x=.737+(i-3.5)*.659
      panel(b,x,1.083,z+.089,.16,.068,glint)
      for (let k=-1;k<=1;k++) panel(b,x+k*.094,1.597,z+.109,.021,.459,brass)
    }
  }
}

// Two glazed tile aprons leave a passage between the club settees.
export function seats(b,r,j,range,textured=false) {
  for (const s of sides) {
    const x=3.96*s
    b.push(x,0,-.21)
    foliage(b,j,range,5.08,j.h,.92,textured,s)
    if (!textured) {
      bench(b,j,range,3.65,.51,.48,s===1)
      if (range===240) {
        casing(b,0,0,0,5.3,j.h,j.d,jade,pitch)
        flat(b,0,.036,.308,6.59,2.22,cream)
      } else if (range===135) {
        for (const t of sides) {
          panel(b,0,.663,.533*t,5.316*t,.124,stone)
          panel(b,0,.202,.536*t,5.316*t,.073,brass)
          flat(b,0,.752,.456*t,5.321,.132,stone)
          flat(b,0,.05,.308+.953*t,6.398,.173,red)
        }
      } else if (range===68) {
        for (let i=-4;i<=4;i++) {
          const u=i*.704
          b.quad([u-.34,.044,1.149],[u,.044,1.149],[u+.32,.044,.813],[u-.02,.044,.813],teal)
        }
      }
      const u=s*3.25
      if (range===240) {
        casing(b,u,0,0,.298,2.088,.298,teal)
        casing(b,u,2.088,0,.524,.632,.524,amber,brass)
      } else if (range===135) {
        for (const t of sides) {
          b.box(u,2.404+t*.293,0,.584,.073,.584,brass)
          for (const a of sides) wire(b,[u+t*.255,2.088,a*.255],[u+t*.255,2.72,a*.255],.055,iron)
        }
        panel(b,u,1.18,.17,.07,1.54,glint)
      }
    }
    b.pop()
  }
}

// The conservatory records its own sessions. Keep the studio entrance
// on the service side and hang the letters over the clerestory.
export function studio(b,r,j,range) {
  const {w,d,h}=j,z=d*.5
  if (range===Infinity) {
    casing(b,0,0,0,w,h,d,teal,patina)
    casing(b,0,h,0,7.7,2,d,jade,patina)
  } else if (range===240) {
    flat(b,0,.038,0,w+.73,d+.59,r.shade)
    panel(b,0,h-.28,z+.046,w,.113,brass)
    panel(b,0,h+1,z+.031,7.32,1.684,teal)
    for (const s of sides) {
      panel(b,0,h+1.901,s*(z+.034),s*7.72,.143,glint)
      for (let k=0;k<4;k++) {
        const y=3.84-k*.448
        panel(b,s*(3.531+.486*k),y*.5,z+.06,.26,y,brass)
      }
      panel(b,s*1.605,1.801,z+.021,3.086,1.799,s<0?amber:pearl)
      b.push(s*w*.5,0,0,s*Math.PI*.5)
      panel(b,0,1.801,.021,d-.77,1.799,amber)
      for (let i=-2;i<=2;i++) panel(b,i*.61,1.801,.052,.122,1.83,teal)
      b.pop()
    }
    panel(b,-2,1.188,-z-.033,-1.402,2.376,wood)
    panel(b,-2,1.615,-z-.059,-.871,.875,amber)
  } else if (range===135) {
    for (let k=-5;k<=5;k++) {
      panel(b,k*.543,1.816,z+.053,.104,1.879,teal)
      flat(b,k*.7,h+2.038,0,.063,d,brass)
    }
    for (let i=0;i<6;i++) panel(b,1.59,1.25+i*.232,-z-.038,-3.4,.134,patina)
    for (const s of sides) panel(b,0,1.819+.646*s,z+.067,6.507,.086,teal)
    panel(b,-2,2.519,-z-.061,-.486,.116,ember)
  } else if (range===68) {
    b.box(-2.434,1.053,-z-.08,.062,.307,.099,brass)
    for (const s of sides) {
      for (let i=0;i<7;i++) panel(b,s*(3.53+i*.25),.227,z+.079,.115,.282,glint)
      panel(b,s*1.629,.691,z+.022,3.216,.15,patina)
      panel(b,s*1.629,.508,z+.022,3.216,.069,brass)
    }
  }
}

export function lettering(b,j) {
  name(b,'STUDIO',0,j.h+1,j.d*.5+.073,1.76,pearl)
}
