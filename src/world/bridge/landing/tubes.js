import { rose, buff, chalk, plinth, slate, pitch, blue, green, copper, brass,
  milk, amber, tile, inset, slash, heron, both } from './relief.js'
import { refuge } from '../crossing.js'

export const gate=43.82
const firstBay=11.22
const width=16.81
const floor=-19.24
const asphalt={kind:'asphalt',color:0x383444,ao:.74}

// Street level continues under the first bay. The cross passage is wide
// enough to clear the near sidewalk even under the overhanging west edge.
function underpass({b,d,place,bulb}) {
  place(0,-10.746,firstBay*.5,2*width,.321,firstBay,slate)
  place(0,-15.021,firstBay+.341,2*width,8.372,.71,rose)
  for (const sign of both) {
    const x=sign*8.247
    for (let i=0;i<3;i++) {
      d.box(x,-10.917,-1.73-i*3.76,16.64,.133,.391,green)
      d.box(x,-11.021,-1.73-i*3.76,2.653,.125,.333,milk)
    }
    bulb(x,-11.117,5.47,.181,0xffc67f,.53)
    d.push(x,0,-firstBay+.024,0)
    for (let k=-2;k<=2;k++) {
      const q=k*3.178
      inset(d,q,-14.74,.045,2.922,6.13,plinth)
      inset(d,q,-14.74,.089,2.61,5.876,blue)
      inset(d,q,-14.74,.118,2.381,5.614,tile)
      heron(d,q,-14.52,.135,1.016,sign,k%2?green:chalk,brass)
      for (let j=0;j<5;j++) {
        const y=-15.862-j*.271
        slash(d,q-1.18,y,q+.209,y+.241,.181,.116,green)
        slash(d,q+.209,y+.241,q+1.178,y,.181,.116,green)
      }
    }
    d.pop()
  }
  d.box(0,-18.48,-firstBay+.145,33.5,1.2,.336,plinth)
  d.box(0,-17.781,-firstBay+.178,33.5,.15,.361,buff)
}

// Stepped copper portals. A paired return carries down the ventilation
// duct. The broad varnished lip over each lane catches the last sunlight.
function mouth({b,d,solid,bulb},side,y) {
  const x=side*9.62
  for (const k of both) {
    const u=x+5.389*k
    for (const bed of [b,d]) bed.push(u,-3.756,.017)
    const point=(a,h,z)=>[a*-k,-h,z]
    b.tri(point(0,0,0),point(2.134,0,0),point(0,1.441,0),buff)
    b.quad(point(2.134,0,0),point(2.134,0,-.927),
      point(0,1.441,-.927),point(0,1.441,0),plinth)
    b.tri(point(0,0,-.927),point(2.134,0,-.927),point(0,1.441,-.927),rose)
    for (let j=0;j<7;j++) {
      const h=(6.5-j)/7*1.441
      const px=u-k*2.134*(j+.5)/7
      const a=point(j*.305,0,.028), c=point((j+1)*.305,0,.028)
      d.quad(a,c,[c[0],-h+.094,.028],[a[0],-h-.094,.028],j%3?buff:chalk)
      solid(px,-3.756-h/2,.46,.305,h,.92)
    }
    b.pop()
    d.pop()
    d.box(u+k*.178,(y-3.68)*.5,.118,.601,-3.63-y,.26,plinth)
    d.box(u+k*.247,(y-3.68)*.5,.291,.416,-3.43-y,.181,copper)
    d.box(u+k*.242,y+1.908,.381,.218,2.255,.079,amber)
    d.box(u+k*.19,-5.199,.229,.837,.328,.574,brass)
  }
  b.box(x,-3.634,.097,11.887,.452,.416,green)
  d.box(x,-3.862,.226,11.686,.096,.327,brass)
  for (const u of [-3.084,3.084]) {
    const px=x+u
    d.box(px,-3.476,.328,1.137,.616,.339,pitch)
    for (const k of both)
      slash(d,px+k*.272,-3.357,px,-3.624,.518,.111,side>0?milk:amber)
    bulb(px,-3.57,-.562,.217,side>0?0xc8ffee:0xfda55e,.32)
  }
}

export function tubes(site,exit,road) {
  const {b,d,grade,solid,place,bulb}=site
  underpass(site)
  const y=grade(0)
  const stop=exit-3.65
  for (const side of both) {
    const center=side*9.62
    const lane=(offset,h,t)=>[center+side*offset,road(t)+h,-t]
    if (side>0) refuge(d,lane,stop)
    // Shoulder and center walls touch the pavement only beyond the passage.
    for (const [u,w] of [[3.24,1.84],[15.945,1.73]]) {
      place(side*u,-7.187,gate/2,w,6.848,gate,rose)
      place(side*u,(floor-10.511)/2,(firstBay+gate)/2,w,-10.511-floor,gate-firstBay,buff)
    }
    place(side*9.565,-3.154,gate/2,14.49,1.283,gate,plinth)
    place(side*9.565,-2.484,gate/2,14.49,.153,gate,blue)
    // Keep a whole running van behind the dark end of the visible grade.
    place(center,(floor-3.741)/2,(stop+gate)/2,10.951,-3.741-floor,gate-stop,pitch)
    b.box(center,(y-10.654)/2,-.081,10.928,y+10.571,.187,plinth)
    mouth(site,side,y)
    for (let j=0;j<9;j++) {
      const a=stop*j/9, c=stop*(j+1)/9
      const slope=(road(a)-road(c))/(c-a)
      solid(center,(road(a)+road(c))*.5-.135,(a+c)*.5,10.93,.27,c-a+.008,true,slope)
      const surface=j<5?asphalt:{...asphalt,ao:.656-.136*(j-5)}
      b.quad(lane(-5.477,0,a),lane(5.477,0,a),lane(5.477,0,c),lane(-5.477,0,c),surface)
      for (const k of both) {
        const u=5.281*k
        d.quad(lane(u,0,a),lane(u,0,c),lane(u,.611,c),lane(u,.611,a),slate)
        d.quad(lane(u,.611,a),lane(u,.611,c),lane(u+k*.208,.611,c),lane(u+k*.208,.611,a),buff)
        d.quad(lane(u-.5*k,.032,a),lane(u-.5*k,.032,c),
          lane(u-.66*k,.032,c),lane(u-.66*k,.032,a),brass)
        d.quad(lane(u+.03*k,1.251,a),lane(u+.03*k,1.251,c),
          lane(u+.03*k,1.654,c),lane(u+.03*k,1.654,a),chalk)
      }
    }
    for (let i=0;i<7;i++) {
      const q=1.328+i*4.346
      const a=q-2.173, c=i===6?stop+.05:q+2.173
      const ceiling=i<3?-3.796:road(a)+5.401-(i-3)*.451
      if (i>=3) {
        // Ventilation plenums step down into the unlit section of the
        // bore. The last of the sodium lights sits behind a short hood.
        place(center,(ceiling-3.668)/2,(a+c)/2,10.937,-3.668-ceiling,c-a+.01,i<5?blue:pitch)
        d.box(center,ceiling+.109,-a,10.751,.289,.219,green)
        for (const k of both) {
          const x=center+side*k*5.411
          d.quad([x,ceiling,-a],[x,ceiling,-c],lane(k*5.411,1.748,c),
            lane(k*5.411,1.748,a),i<5?plinth:slate)
        }
      }
      if (side<0) d.quad(lane(-.095,.014,q),lane(.095,.014,q),
        lane(.095,.014,q+1.844),lane(-.095,.014,q+1.844),chalk)
      for (const k of both) {
        const x=center+k*3.177
        d.box(x,ceiling-.089,-q,1.938,.261,.533,green)
        d.box(x,ceiling-.229,-q,1.651,.112,.289,i>=5?amber:milk)
        if (i%2===0) bulb(x,ceiling-.319,q,.167,0xffb868,.37)
        d.box(center+k*5.367,(road(q)+ceiling)/2,-q,.171,ceiling-road(q),.47,plinth)
        d.box(center+k*5.255,road(q)+1.89,-q,.113,.494,.203,amber)
      }
    }
  }
}
