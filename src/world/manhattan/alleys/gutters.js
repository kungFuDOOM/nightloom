import {brass, bronze, cherry, far, flat, ink, middle, paper, patch, pick, planter, post,
        shade, sides, slate, slateLight, wire} from './materials.js'

function grate(b,pass,{seed},random) {
  if (pass===far) return
  if (pass===middle) {
    flat(b,0,.012,0,1.557,.393,slate)
    flat(b,0,.018,0,1.501,.344,ink)
    flat(b,0,.022,.177,1.451,.032,slateLight)
    for (let i=-9;i<=9;i++) flat(b,i*.076,.025,0,.042,.33,slate)
    flat(b,0,.027,0,1.446,.022,bronze)
    return
  }
  const warm=seed%2?0xca693b:0xd89b48
  for (let i=0;i<23;i++) {
    const x=.729+random()*.636,z=(random()-.37)*.468
    const color=pick(random,[0x97543c,0x895554,warm,warm,0xb78954])
    const c=[x,.023+random()*.028,z]
    const l=[x-.071,.012,z+.026], h=[x+.046,.014,z-.067]
    b.tri(l,[x-.033,.019,z-.056],c,color)
    b.tri(c,h,[x+.022,.011,z+.019],color)
  }
  b.push(-1.002,0,.069,.351)
  b.quad([-.138,.011,.157],[.086,.028,.168],[.101,.011,-.129],[-.089,.064,-.14],paper)
  b.tri([-.114,.015,.138],[-.056,.07,-.012],[-.037,.05,.11],cherry)
  b.pop()
}
export const drain={width:2.82,depth:.61,draw:grate}

function standpipe(b,pass,{seed}) {
  if (pass===far) {
    shade(b,0,.361,.617,.271)
    for (const s of sides) {
      const x=s*.197
      post(b,x,.347,0,1.038,.075,bronze)
      b.rod([x,1.015,.347],[x,1.114,.249],.079,bronze,6,.079,false)
      b.rod([x,1.11,.27],[x,1.11,-.031],.081,bronze,6,.081,false)
      post(b,x,.347,.42,.667,.108,ink)
      b.rod([x,.534,.407],[x,.534,.553],.067,brass,7)
    }
  }
  if (pass===middle) {
    for (const s of sides) {
      const x=s*.197
      for (const h of [.019,.812]) post(b,x,.347,h,h+.077,.095,brass)
      for (let i=0;i<6;i++) {
        const t=i*Math.PI/3,u=t+Math.PI/3
        if (i%2===0) wire(b,[x,.534,.55],[x+.117*Math.sin(t),.534+.117*Math.cos(t),.561],.014,cherry)
        wire(b,[x+.117*Math.sin(t),.534+.117*Math.cos(t),.561],
               [x+.117*Math.sin(u),.534+.117*Math.cos(u),.561],.017,cherry)
      }
    }
    b.box(0,.966,.328,.571,.088,.071,ink)
    patch(b,0,.963,.371,.312,.054,seed%2?paper:cherry)
  }
}

export const service={
  wall:true,attach:.652,width:.9,depth:.65,draw:standpipe,
  reserve(a) {
    for (const s of sides) a.box(s*.197,.574,.347,.196,1.15,.198,.098)
  }
}

function flowering(b,pass,site,random) {
  planter(b,pass,0,0,random,false)
}
export const pot={
  width:1.09,depth:.94,draw:flowering,
  reserve(a) { a.box(0,.36,0,.592,.694,.598,.296) }
}

function squares(b,pass,{seed}) {
  if (pass===far) return
  const chalk=seed%2?0xe3b2a4:0xdeceaf
  if (pass===middle) {
    for (let i=0;i<7;i++) {
      const x=-1.278+.426*i, w=i===2||i===4?.857:.423
      flat(b,x,.014,-w*.5,.41,.022,chalk)
      flat(b,x+.007,.014,w*.5,.411,.023,chalk)
      flat(b,x+.204,.014,0,.018,w-.021,chalk)
      if (!i || w>.425) flat(b,x-.201,.014,0,.018,w-.021,chalk)
      if (w>.425) flat(b,x,.014,0,.399,.019,0xefa496)
    }
    b.tri([1.5,.017,.239],[1.729,.018,-.042],[1.5,.018,-.221],0xe1a27c)
  } else {
    flat(b,-1.256,.017,0,.232,.027,chalk)
    for (const s of sides) {
      flat(b,-.89+.078*s,.017,-s*.057,.153,.026,chalk)
      flat(b,-.867+.117*s,.017,0,.026,.146,chalk)
    }
    flat(b,-.871,.017,0,.026,.138,chalk)
    b.tri([-.069,.024,.042],[.011,.021,.017],[-.038,.044,-.023],slateLight)
  }
}

export const chalk={width:3.71,depth:.94,draw:squares}
