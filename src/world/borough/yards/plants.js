import {rng} from '../../batch.js'
import {both,brass,contact,face,far,ink,middle,near,pick,pine} from './ink.js'

// Broad, folded leaves. Give the younger shoots a tall, tight curl and
// let the outer leaves droop over the sides of the container.
export function pot(b,pass,x,y,z,radius,height,glaze,seed) {
  const r=rng(seed)
  const clay={kind:'ceramic',color:glaze}
  const wide=radius>.19
  const tone=pick(r,[0x56865e,0x578b78,0x98a343,0x6a9546])
  const vein=pick(r,[0xe8b750,0xbcc267,0xd7ba76])
  const bloom=pick(r,[0xfdb53e,0xe95d36,0xc73940])
  const fern=r()>.66
  b.push(x,y,z)
  if (pass===far) {
    b.rod([0,0,0],[0,height,0],radius*.65,clay,9,radius,false)
    b.rod([0,height*.91,0],[0,height,0],radius*.94,{kind:'tar',color:0x443133},8)
  } else if (pass===middle) {
    b.rod([0,height*.84,0],[0,height*1.026,0],radius*1.067,clay,10,radius*1.056,false)
  } else {
    b.rod([0,height*.749,0],[0,height*.79,0],radius*.947,{kind:'paint',color:0xffca7c},9,radius*.959,false)
    b.rod([0,height*.063,0],[0,height*.159,0],radius*.695,{...clay,ao:.67},9,radius*.726,false)
    for (let i=0;i<10;i++) {
      const lip=(u,k)=>[Math.sin(u*Math.PI/5)*radius*k,height*1.026,Math.cos(u*Math.PI/5)*radius*k]
      b.quad(lip(i,1.056),lip(i+1,1.056),lip(i+1,.877),lip(i,.877),clay)
    }
  }
  const n=wide?15:9
  for (let i=0;i<n;i++) {
    const t=(i+.5)/n
    const angle=i*2.4+r()*.38
    const v=(.51+t*.41+r()*.32)*radius
    const leg=v*(1.06+t*(fern?2.1:1.6))
    const length=radius*(.89+r()*.51-t*.57)*(wide?1.13:1)*(1-.23*Math.abs(Math.sin(angle)))
    const w=v*(.28+r()*.29)*(fern?.52:1)
    const start=[.016,height*.91,0]
    const bend=[length*.42,height+leg*.63,0]
    const back=[length*.76,height+leg,.031]
    const tip=[length*1.32,height+leg+v*(t-.49)*1.71,.053]
    const leaf={kind:'leaf',color:i%3?tone:0x3e7265,ao:.78+.36*t}
    b.push(0,0,0,angle)
    const range=(i===n-1 || i===n-6) && wide?far:i%2===0?middle:near
    if (pass===range) {
      const left=[back[0]-.016,back[1]-.014,-w], right=[back[0],back[1]-.027,w+.026]
      b.tri(start,[bend[0],bend[1],-.011],[bend[0],bend[1],.014],0x748946)
      const lit={kind:'leaf',color:i%4===0?vein:tone}
      if (range===near && !fern) {
        const farSide=[length,height+leg+.021,-w*.37]
        const here=[length*1.029,height+leg+.014,w*.61+.027]
        b.quad(bend,left,farSide,back,leaf)
        b.tri(back,farSide,tip,leaf)
        b.quad(bend,back,here,right,lit)
        b.tri(back,tip,here,lit)
      } else {
        b.quad(bend,left,tip,back,leaf)
        b.quad(bend,back,tip,right,lit)
      }
    }
    if (pass===near && range!==near) {
      b.tri([bend[0],bend[1]+.009,0],[back[0],back[1]+.012,.042],
        [back[0],back[1]+.012,.027],vein)
      if (i%4===0 && !fern) {
        const h=back[1]+.038
        b.tri(bend,[back[0]-.008,h,0],[back[0]+.008,h,0],tone)
        for (let j=0;j<5;j++) {
          const p=[back[0],h,0]
          b.push(...p,j*Math.PI*.4)
          b.quad([0,0,0],[.043,.034,-.021],[.041,.068,0],[.043,.034,.021],
            {kind:'leaf',color:bloom})
          b.pop()
        }
        b.rod([back[0],h+.017,0],[back[0],h+.054,0],.019,0xffca4b,4,.01,false)
      }
    }
    b.pop()
  }
  b.pop()
}

// A fruit box turned over to get a plant closer to the light.
export function planting(b,pass,s) {
  const r=rng(s.seed)
  const crate={kind:'wood',color:pick(r,[0x8a5442,0x427877,0xba794b,0x965144])}
  const glaze=pick(r,[0x34887e,0xc66845,0xabb571,0xcd9649])
  const side=pick(r,both)
  const x=side*.302
  const stool=r()<.37
  if (pass===far) {
    if (stool) {
      b.box(x,.376,0,.58,.068,.52,crate)
      for (const d of both) for (const v of both)
        b.beam([x+d*.281,.008,.223*v],[x+d*.206,.368,.148*v],.054,.054,pine)
    } else b.box(x,.205,0,.728,.41,.484,crate)
  } else if (pass===middle) {
    contact(b,.018,0,1.51,.561,s.paving)
    if (stool) {
      b.box(x,.17,.19,.502,.024,.027,brass)
    } else {
      for (const d of both) b.box(x+d*.324,.21,0,.052,.418,.518,pine)
      for (let i=0;i<3;i++) {
        face(b,x,.105+i*.095,.253,.599,.014,ink)
        face(b,x,.092+i*.095,.255,.599,.009,pine)
      }
    }
  } else if (stool) {
    for (const d of both) {
      b.box(x+d*.234,.224,0,.037,.035,.355,crate)
      face(b,x+d*.209,.387,.273,.037,.019,brass)
    }
  } else {
    for (const d of both) {
      face(b,x+d*.326,.332,.272,.028,.025,ink)
      face(b,x+d*.326,.051,.272,.024,.021,ink)
      face(b,x+d*.217,.341,.254,.071,.025,0xfcc773)
    }
    b.tri([x-.087,.153,.258],[x,.281,.258],[x+.112,.153,.258],0xdcb889)
    face(b,x,.166,.266,.142,.018,crate)
  }
  pot(b,pass,x,.41,0,.226,.438,glaze,s.seed+4)
  pot(b,pass,-side*.397,0,.028,.195,.343,0xc26744,s.seed+3)
  pot(b,pass,-side*.124,0,.166,.095,.163,0x7c999b,s.seed+8)
}
