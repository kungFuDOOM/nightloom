import {cherry, far, flat, ink, ivory, middle, paint, patch, pick, post, shade, sides, slate, slateLight, wire} from './materials.js'

const boundary={kind:'paint',color:0xe2bc8b}
const rust=paint(0xd05239)

function key(b,pass,site,random) {
  const blue=paint(pick(random,[0x4c6875,0x617070,0x914e54,0x495984]))
  if (pass===far) {
    shade(b,0,.506,.383,.284)
    b.rod([0,.014,.493],[0,.147,.493],.156,ink,7)
    post(b,0,.492,.121,3.271,.094,slate,.069)
    for (const s of sides) {
      wire(b,[0,3.243,.49],[s*.467,3.606,1.003],.041,slateLight)
      wire(b,[0,2.67,.49],[s*.417,3.116,1.003],.039,ink)
    }
    b.box(0,3.441,1.036,1.75,1.033,.095,blue)
    patch(b,0,3.46,1.091,1.636,.897,ivory)
    patch(b,0,3.313,1.106,.647,.493,rust)
    patch(b,0,3.313,1.121,.548,.379,ivory)
    b.box(0,3.054,1.174,.187,.071,.17,rust)
  }
  const rim=(i,y=3.064,r=.231)=>[r*Math.cos(i*Math.PI/6),y,1.472+r*Math.sin(i*Math.PI/6)]
  if (pass===middle) {
    for (let i=0;i<12;i++) {
      wire(b,rim(i),rim(i+1),.019,cherry)
      if (i%2===0) wire(b,rim(i),rim(i+1,2.7,.154),.009,ivory)
    }
    const y=.017
    // A chalk key in the alley, shortened to give deliveries room.
    for (const s of sides) {
      flat(b,s*1.632,y,3.109,.066,4.552,boundary)
      for (let i=0;i<3;i++) flat(b,s*1.777,y,1.714+i*.91,.168,.069,boundary)
    }
    flat(b,0,y,5.42,3.317,.07,boundary)
    flat(b,0,y,.801,4.79,.054,boundary)
    const circle=(i,r)=>[r*Math.cos(i*Math.PI/12),y,5.42+r*Math.sin(i*Math.PI/12)]
    for (let i=0;i<24;i++) if (i<12 || i%2) {
      b.quad(circle(i,1.614),circle(i+1,1.614),circle(i+1,1.54),circle(i,1.54),boundary)
    }
    for (const s of sides) {
      b.quad([s*1.12,.016,1.02],[s*.823,.016,1.02],[s*.23,.016,2.036],[s*.51,.016,2.036],blue)
    }
  }
  if (pass!==far && pass!==middle) {
    for (let i=0;i<12;i++) {
      if (i%2) wire(b,rim(i),rim(i+1,2.7,.154),.008,ivory)
      wire(b,rim(i),rim(i-1,2.7,.154),.008,ivory)
      wire(b,rim(i,2.7,.154),rim(i+1,2.7,.154),.007,ivory)
    }
    post(b,0,.491,.172,1.679,.111,blue,.111,8)
    post(b,0,.491,1.503,1.556,.113,ivory,.113,8)
  }
}

export const court={
  wall:true,width:5.21,depth:7.03,draw:key,
  reserve(a) {
    a.box(0,1.657,.493,.2,3.31,.2,.1)
    a.box(0,3.441,1.036,1.743,1.023,.096)
  }
}
