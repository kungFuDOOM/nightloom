import {brass, cherry, far, flat, ink, ivory, middle, near, paint, paper, patch, pick, polished,
        post, shade, sides, slate, slateLight, walnut, wire} from './materials.js'

const hub=.349
const rubber=0x302837

// A silhouette on each side of the wheel with a single band of curved
// tread between them. The thin spokes alternate between fork flanges.
function wheel(b,pass,x) {
  const point=(i,r,z)=>[x+r*Math.cos(i*Math.PI/10),hub+r*Math.sin(i*Math.PI/10),z]
  for (let i=0;i<20;i++) {
    if (pass===far) {
      b.quad(point(i,.347,-.026),point(i+1,.347,-.026),
             point(i+1,.347,.026),point(i,.347,.026),rubber)
      for (const s of sides) {
        const z=s*.026
        b.quad(point(i,.347,z),point(i+1,.347,z),point(i+1,.306,z),point(i,.306,z),ink)
      }
    } else if (pass===middle) {
      b.quad(point(i,.311,0),point(i+1,.311,0),point(i+1,.292,0),point(i,.292,0),slateLight)
    } else if (i%2===0) {
      const s=i%4===0?1:-1
      const a=[x,hub,s*.043], p=point(i,.298,0)
      b.tri([x-.009,hub+.009,a[2]],p,[x+.008,hub-.01,a[2]],slateLight)
      b.tri([x-.008,hub-.008,a[2]],point(i+.23,.298,0),[x+.009,hub+.009,a[2]],slate)
    }
  }
  if (pass===middle) b.rod([x,hub,-.078],[x,hub,.078],.044,brass,7)
}

function news(b,random) {
  for (let i=0;i<4;i++) {
    const x=-.73+.082*i
    const y=.99+random()*.12
    const folded=[x+.105*(i/2-.75),y,.017]
    const base=[x,.89,0]
    b.rod(base,folded,.035,paper,5,.042)
    b.rod([.6*folded[0]+.4*x,.6*y+.356,.01],[.73*folded[0]+.27*x,.73*y+.24,.012],
      .042,i%2?cherry:slate,5,.042,false)
  }
}

function flowers(b,random) {
  for (let j=0;j<12;j++) {
    const theta=j*2.4
    const x=-.62+.234*Math.cos(theta), z=.158*Math.sin(theta)
    const y=.978+random()*.205
    const tip=[x,y,z]
    b.tri([-.635,.86,0],tip,[x+.082,y-.109,z],0x467954)
    b.tri([-.525,.85,0],tip,[x-.073,y-.066,z-.068],0x859850)
    b.tri([x-.058,y+.036,z],[x+.067,y+.046,z+.04],tip,j%4?0xf76660:0xf2ab37)
    b.tri([x,y+.072,z-.052],[x+.039,y+.06,z+.054],tip,j%3?0xf9a372:0xf4c457)
  }
}

function cycle(b,pass,{seed},random) {
  const enamel=paint(pick(random,[0xbe3e45,0x22968f,0xe59822,0x477da1,0xdbc6a3]))
  // Anchored twin-post staple. The bike is locked to it at the top tube.
  if (pass===far) {
    for (const s of sides) {
      shade(b,s*.371,-.137,.222,.154)
      b.rod([s*.371,0,-.137],[s*.371,.038,-.137],.094,ink,5)
      post(b,s*.371,-.137,.038,.72,.032,slateLight)
      wire(b,[s*.371,.72,-.137],[s*.25,.841,-.137],.032,slateLight)
    }
    wire(b,[-.25,.841,-.137],[.25,.841,-.137],.032,slateLight)
    shade(b,0,.048,1.417,.151)
  }
  b.push(0,0,.085,.087)
  wheel(b,pass,-.54)
  wheel(b,pass,.54)
  const h=[-.54,hub,0], crank=[-.109,.28,0], saddle=[-.26,.846,0]
  const neck=[.315,.847,0], fork=[.371,.666,0], grip=[.282,1.03,0]
  if (pass===far) {
    for (const [a,d,w] of [[h,crank,.018],[h,saddle,.017],[crank,saddle,.026],
         [crank,fork,.029],[saddle,neck,.024],[neck,fork,.034],[fork,[.54,hub,0],.022]]) {
      wire(b,a,d,w,enamel)
    }
    wire(b,saddle,[-.296,.974,0],.021,slateLight)
    b.sphere(-.31,.979,0,.149,.047,.096,walnut,7,3)
    wire(b,neck,grip,.024,slateLight)
    wire(b,[.282,1.03,-.228],[.282,1.03,.228],.019,slateLight)
    b.rod([-.109,.28,-.04],[-.109,.28,.04],.106,slate,8)
  }
  if (pass===middle) {
    for (const s of sides) {
      wire(b,[.282,1.03,s*.183],[.202,1.032,s*.25],.028,walnut)
      wire(b,[-.11,.28,s*.054],[-.14,.28+s*.135,s*.061],.018,brass)
      b.box(-.139,.28+s*.133,s*.101,.097,.026,.097,ink)
      wire(b,[-.54,hub+s*.042,.048],[-.109,.28+s*.104,.053],.008,ink)
    }
    wire(b,[.116,.841,0],[.192,.843,0],.027,ivory)
    wire(b,[.031,.841,0],[.083,.842,0],.027,ivory)
    b.box(-.435,.937,0,.044,.045,.081,{color:0xff3527,glow:.72})
    b.rod([.328,.987,0],[.414,.987,0],.063,polished,6,.047)
  }
  if (seed%3) {
    if (pass===far) {
      b.box(-.602,.82,0,.39,.163,.302,enamel)
      flat(b,-.602,.909,0,.36,.265,ink)
    }
    if (pass===middle) {
      b.box(-.603,.905,0,.403,.03,.318,ink)
      if (seed%3===2) news(b,random)
      else flowers(b,random)
      patch(b,-.603,.821,.156,.377,.022,brass)
      for (let i=0;i<4;i++) patch(b,-.748+.095*i,.808,.158,.046,.122,ink)
      for (const s of sides) {
        wire(b,[-.54,hub,s*.061],[-.729,.764,s*.089],.014,slateLight)
      }
    }
  }
  if (pass===near) {
    wire(b,[.282,1.03,.183],[.236,.79,.209],.007,ink)
    wire(b,[.236,.79,.209],[.411,.71,0],.007,ink)
    b.sphere(.286,1.056,.092,.045,.045,.045,brass,6,3)
    b.rod([-.109,.28,.04],[-.109,.28,.055],.068,ink,8)
    for (let i=0;i<6;i++) {
      const angle=i*Math.PI/3
      wire(b,crank,[-.109+.082*Math.cos(angle),.28+.082*Math.sin(angle),.065],.009,slateLight)
    }
    b.rod([.413,.987,0],[.419,.987,0],.044,{color:0xffe4b4,glow:.86},6)
  }
  b.pop()
  if (pass===middle) {
    for (const x of [-.09,.013]) {
      wire(b,[x,.899,.13],[x,.899,-.188],.014,cherry)
      wire(b,[x,.899,-.188],[x,.791,-.188],.014,cherry)
      wire(b,[x,.791,-.188],[x,.791,.129],.014,cherry)
    }
    b.box(-.039,.844,.124,.168,.118,.041,ink)
  }
}

export const bike={
  width:2.08,depth:.78,draw:cycle,
  reserve(a) {
    a.box(0,.431,.01,1.687,.86,.264)
    a.box(.264,.947,.064,.167,.167,.479)
  }
}
