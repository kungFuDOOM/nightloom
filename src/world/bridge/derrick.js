import { Vector3 } from 'three'
import { Batch } from '../batch.js'
import { beamSolid, moved } from './crossing.js'
import { crossingAir } from './wires.js'

// A cable crew's temporary derrick reaches the service lighter moored
// against the outer truss. Its foot straddles two deep floor beams.
export function derrick(ctx,b,{frame,grade,wire}) {
  const amber={kind:'paint',color:0xe69c41}
  const copper={kind:'iron',color:0x974039}
  const steel={kind:'iron',color:0x394557}
  const iron={kind:'iron',color:0x2f273d}
  const cream={kind:'paint',color:0xeecb92}
  const sea={kind:'iron',color:0x346567}
  const lamp={kind:'light',color:0xffc474,glow:-1.48}
  const sides=[-1,1], s=150*Math.SQRT1_2, base=grade(s)+4.51
  const point=(x,y,z)=>[x,y,z-s]
  const d=new Batch().push(frame).push(0,0,-s)
  b.push(0,0,-s)
  const box=(x,y,z,w,h,l,c,grip=true)=>{
    b.box(x,y,z,w,h,l,c)
    const p=new Vector3(...point(x,y,z)).applyMatrix4(frame)
    ctx.solid(p.x,p.y,p.z,w,h,l,{yaw:frame.yaw,tag:'bridge',grip})
  }
  box(-18.57,base,0,5.97,.48,9.14,steel)
  box(-18.57,base+.28,0,5.99,.16,9.2,copper)
  for (const k of sides) {
    const z=k*3.071
    b.beam([-15.84,base-5.94,z],[-21.01,base-.08,z],.42,.51,copper)
    b.box(-18.41,base-.46,z,6.17,.54,.68,iron)
    b.box(-15.73,base-2.28,z,.487,4.84,.5,amber)
    for (let i=0;i<5;i++)
      d.box(-16.48-i*.895,base-.13,z+k*.57,.078,.35,.075,cream)
    const edge=4.48*k
    for (let j=0;j<=4;j++) {
      const x=-21.41+j*1.41
      d.box(x,base+.91,edge,.092,1.13,.083,steel)
    }
    wire.line(point(-21.47,base+1.47,edge),point(-15.67,base+1.47,edge),.075,0xeba356)
  }

  // An open steel lattice leaves the main cable and the two catwalks clear.
  for (const k of sides) for (const e of sides) {
    const x=-19.36+.87*k, z=e*1.14
    box(x,(base+33.32)*.5,z,.316,33.32-base,.311,copper)
    d.box(x+k*.171,(base+33.32)*.5,z,.047,33.32-base,.355,amber)
    for (let i=0;i<6;i++) {
      const h=base+(33.32-base)*(i/6), t=base+(33.32-base)*((i+1)/6)
      const u=i%2===1?1:-1
      if (k===u) b.beam([x,h,z],[-19.36-.87*k,t,z],.164,.187,amber)
      if (e===u) b.beam([x,h,z],[x,t,-z],.159,.174,copper)
      d.box(x,h+.107,z,.43,.436,.441,steel)
    }
  }
  for (const y of [base+3.52,base+10.88,33.24]) {
    box(-19.36,y,0,3.21,.25,3.29,steel)
    d.box(-19.36,y+.148,0,3.267,.091,3.35,amber)
  }
  for (const z of [-.38,.38]) d.box(-20.63,25.23,z,.076,16.89,.077,sea)
  for (let i=0;i<39;i++) d.box(-20.67,base+.52+.413*i,0,.086,.061,.871,amber)

  // Cable drum, counterweight, glazed operator cabin and task lights.
  box(-18.58,31.58,2.4,3.99,.34,3.13,steel)
  box(-18.47,32.36,2.61,3.43,1.47,2.55,copper)
  box(-18.47,33.68,2.61,3.19,1.41,2.32,{kind:'glass',color:0x48808b,glow:-.46})
  box(-18.47,34.49,2.61,3.71,.25,2.79,amber)
  for (const k of sides) {
    const x=-18.47+k*1.566
    d.box(x,33.71,3.761,.156,1.47,.131,steel)
    d.box(x,33.71,2.64,.113,1.47,.141,steel)
    d.box(x,31.63,3.99,.33,.204,.25,lamp)
    d.box(-18.47,33.69,2.61+k*1.143,.099,1.41,.121,steel)
    d.box(-18.53,33.02,2.61+k*1.19,3.41,.12,.084,cream)
  }
  d.box(-18.47,32.1,3.916,3.29,.23,.054,cream)
  box(-19.46,32.13,-1.93,3.37,.324,2.76,iron)
  box(-19.46,32.91,-2.25,2.79,1.37,1.86,sea)
  for (let i=0;i<6;i++) d.box(-19.46,32.42+i*.185,-3.207,2.32,.1,.128,iron)
  d.rod([-19.53,34.11,-2.87],[-19.53,34.11,-1.47],.529,copper,10)
  for (const z of [-2.82,-1.53])
    d.rod([-19.53,34.11,z-.051],[-19.53,34.11,z+.051],.659,amber,12)

  // Tapered twin booms tied with diagonal panels. Their signed profiles
  // meet the same headpiece in physics and in the drawing.
  const end=-38*Math.SQRT1_2
  for (const k of sides) {
    const boom=(t,far)=>[-19.36+(end+19.36)*t+far*(1-t)*.87,
      33.2+13.43*t,k*(.937-.289*t)]
    for (const v of sides) {
      const a=boom(0,v), c=boom(1,v)
      b.beam(a,c,.237,.267,v===1?amber:copper,[0,0,1])
      const h=.237*Math.hypot(c[0]-a[0],c[1]-a[1])/Math.abs(c[0]-a[0])
      beamSolid(ctx,frame,point(...a),point(...c),.26,h)
    }
    for (let j=0;j<8;j++) {
      const v=j%2===0?1:-1
      b.beam(boom(j/8,v),boom((j+1)/8,-v),.113,.149,amber)
    }
    wire.line(point(-16.14,base+.49,k*3.09),point(end,47,k*.62),.094,0x473347)
    wire.line(point(-19.47,34.17,-2.26),point(end-.55,47.46,k*.31),.093,0x414359)
  }
  for (let j=0;j<6;j++) {
    const t=j/6
    d.box(-19.36+(end+19.36)*t,33.23+13.43*t,0,.198,.281,2.08-.666*t,steel)
  }
  b.box(end,47,0,2,1,3,copper,Math.PI/4)
  const [hx,hy,hz,turn]=moved(frame,-14,47,-276)
  ctx.solid(hx,hy,hz,2,1,3,turn ? {tag:'bridge',yaw:turn} : {tag:'bridge'})
  d.box(end,47.46,0,2.09,.117,3.09,amber,Math.PI/4)
  d.box(end,46.55,0,2.13,.13,3.17,iron,Math.PI/4)
  for (const k of sides) {
    d.box(end-.79,47.217,.74*k,.468,.154,.768,lamp)
    wire.bulb(point(end-.62,47.67,k*.71),.231,0xfe4328,.86,.45)
  }
  // Twin falls and a free sling. The hoist is parked above the boat.
  const load=end-1.24
  for (const k of sides) {
    wire.line(point(load,47.08,k*.28),point(load,-7.18,k*.16),.065,0x2b273a)
    d.rod([load,47.03,k*.36-.068],[load,47.03,k*.36+.068],.421,iron,10)
  }
  d.box(load,-7.48,0,.63,.862,.743,amber)
  d.box(load,-7.23,0,.692,.192,.776,iron)
  d.line([[load,-7.82,0],[load,-8.49,0],[load+.49,-8.79,0],[load+.74,-8.57,0]],.123,copper,6)
  b.pop()
  const mesh=d.pop().pop().build(ctx,{name:'East River · service derrick',aerial:crossingAir})
  const center=new Vector3(-19,24,-s).applyMatrix4(frame)
  ctx.tick((t,dt,camera)=>{mesh.visible=camera.position.distanceToSquared(center)<166*166})
}
