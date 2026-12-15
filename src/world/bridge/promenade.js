import { Vector3 } from 'three'
import { Batch, rng } from '../batch.js'
import { crossingAir } from './wires.js'

const girder = {kind:'iron',color:0x815351}
const steel = {kind:'iron',color:0x46505d}
const dusky = {kind:'iron',color:0x393448}
const bronze = {kind:'zinc',color:0xbc8264}
const sides = [-1,1]

export function solid(ctx,frame,x,y,s,w,h,d,grip=true) {
  const p = new Vector3(x,y,-s).applyMatrix4(frame)
  const reach=(w+d)*Math.SQRT1_2*.5
  // Pieces past the city's playable ground are left out, measured at the
  // city's own place wherever the crossing stands.
  const home = frame.home ? new Vector3(x,y,-s).applyMatrix4(frame.home) : p
  if ((frame.borough!==true && home.x+reach < -368) || home.z+reach < -146) return
  ctx.solid(p.x,p.y,p.z,w,h,d,{yaw:frame.yaw,tag:'bridge',grip})
}

// Break the hardware into short runs. Only the bays around the camera
// need individual planks, collar bands, capitals and rivet heads.
export function promenade(ctx,b,wire,frame,at,grade,ends,anchor,clamps) {
  const random = rng(172)
  const runs = [-385,-285,-185,-85].map(s => ({
    center:new Vector3(0,grade(s)+2,-s).applyMatrix4(frame),
    batch:new Batch().push(frame)
  }))
  const hardware = s => runs[Math.min(3,Math.max(0,Math.floor((s+435)/100)))].batch
  const pitch=6.25, count=(ends[1]-ends[0])/pitch
  function stripe(batch,x,s,t,width,col,h=.04) {
    const a=x-width/2,c=x+width/2
    batch.quad(at(a,h,s),at(c,h,s),at(c,h,t),at(a,h,t),{kind:'paint',color:col})
  }
  for (let i=0; i<count; i++) {
    const s=ends[0]+pitch*i, t=s+pitch, middle=s+pitch/2
    const near=s>=-443 && s<-35
    const detail=hardware(middle), truss=s>anchor
    const y = grade(middle)
    if (near) {
      // Low steps approximate the grade to within a shoe sole, even
      // when the player is running up the incline against the traffic.
      const steps=s<-282 ? 4 : 3
      const step=pitch/steps
      for (let j=0;j<steps;j++) {
        const q=s+(j+.5)*step, road=grade(q)
        solid(ctx,frame,0,road-.97,q,31.72,1.93,step+.01)
        solid(ctx,frame,0,road+.68,q,4.71,1.48,step+.01)
      }
      for (let j=0;j<25;j++) {
        const a=s+j*.25, c=a+.233
        const g = .71+.29*random(), x=(j%3-1)*.46
        for (const [u,v] of [[-2.36,x-.01],[x+.01,2.36]]) {
          const k = g*(.93+.07*random())
          detail.quad(at(u,1.42,a),at(v,1.42,a),at(v,1.42,c),at(u,1.42,c),
            {kind:'wood',color:[k*.62,k*.41,k*.31]})
        }
      }
      stripe(detail,0,s+.09,t-.08,.088,0xe4ad66,1.445)
      if (truss) {
        detail.beam(at(-16.34,-1.96,s),at(16.34,-1.96,s),.44,.66,dusky)
        detail.beam(at(-15.5,-2.045,s),at(15.5,-2.045,t),.39,.41,steel)
        detail.beam(at(15.5,-2.045,s),at(-15.5,-2.045,t),.39,.41,steel)
      } else {
        // A ribbon of green enamel along each edge of the wooden path.
        for (const k of sides) stripe(detail,k*2.13,s,t,.245,0x48716b,1.443)
      }
    }
    for (const side of sides) {
      const x=15.62*side, r=2.54*side
      const lift = near ? .028 : .095
      stripe(b,side*9.53,s+1,t-2.1,.205,0xd6b6a2,lift)
      stripe(b,side*3.76,s,t,.17,0xdf9852,lift)
      stripe(b,side*14.79,s,t,.138,0xd9b19c,lift)
      if (!near) continue

      // Only the visible chords take a web. The open part of each guard
      // keeps the body on this side of the ironwork without catching it.
      const rail = truss ? 3.24 : 2.74, rim = truss ? 4.2 : 1.28
      solid(ctx,frame,r,y+rail/2,middle,.29,rail,pitch+.02,false)
      solid(ctx,frame,x,y+rim/2,middle,.46,rim,pitch+.02,false)
      for (const sign of sides) {
        const a=middle+sign*pitch*.25
        solid(ctx,frame,r,grade(a)+rail,a,.31,.36,pitch*.5+.02)
        solid(ctx,frame,x,grade(a)+rim,a,.46,truss ? .44 : .2,pitch*.5+.02)
      }
      if (truss) {
        // Upper chords, rust-red diagonal webs, vertical posts and end plates.
        const high=at(x,4.24,middle)
        detail.beam(at(x,.65,s),high,.284,.34,girder,[1,0,0])
        detail.beam(high,at(x,.65,t),.284,.34,girder,[1,0,0])
        detail.beam(at(x,.27,s),at(x,4.25,s),.31,.33,steel)
        detail.beam(at(x,4.2,s),at(x,4.2,t),.49,.43,girder)
        detail.beam(at(x,4.41,s),at(x,4.41,t),.63,.09,bronze)
        detail.beam(at(x,2.36,s),at(x,2.36,t),.15,.14,steel)
        for (const [a,h] of [[s,.85],[middle,3.98]]) {
          detail.box(x,grade(a)+h,-a,.43,.64,.93,steel)
          const u=x-side*.23
          for (const d of sides) detail.box(u,grade(a)+h,-a+.31*d,.062,.1,.1,bronze)
        }
      } else {
        const post=side*15.67
        detail.beam(at(post,rim,s),at(post,rim,t),.48,.23,steel)
        detail.beam(at(post,rim+.12,s),at(post,rim+.12,t),.51,.07,bronze)
        wire.line(at(post,rim,s),at(post,rim,t),.27,0x544956)
        wire.line(at(r,rail,s),at(r,rail,t),.34,0x62434b)
        for (const a of [s,middle]) {
          detail.box(post,grade(a)+.96,-a,.31,.73,.25,steel)
          detail.box(post-side*.17,grade(a)+1,-a,.06,.11,.31,bronze)
        }
      }
      // Open steel promenade rails, cane handrail and lamp reflectors.
      detail.beam(at(r,rail,s),at(r,rail,t),.34,.38,girder)
      detail.beam(at(r,1.48,s),at(r,rail,s),.31,.24,steel)
      detail.beam(at(r,rail,s),at(r,1.4,middle),.139,.157,girder)
      detail.beam(at(r,1.4,middle),at(r,rail,t),.139,.157,girder)
      detail.beam(at(r-side*.29,2.47,s),at(r-side*.29,2.47,t),.104,.105,bronze)
      for (let j=0; j<9; j++) {
        const a=s+j*pitch/9
        const x=r-side*.26
        wire.line(at(x,1.5,a),at(x,2.45,a),.055,0x67474b)
      }
      detail.box(r-side*.183,grade(s)+rail-.47,-s,.061,.16,.18,
        {kind:'light',color:0xffab65,glow:.71})
      if (i%5===0) {
        const u=side*15.22
        detail.rod(at(u,.49,s),at(u,6.9,s),.121,steel,6,.095)
        detail.rod(at(u,6.9,s),at(u-side*2,7.39,s),.089,steel,6)
        detail.box(u-side*2.56,grade(s)+7.39,-s,1.38,.35,.45,steel)
        detail.box(u-side*2.57,grade(s)+7.17,-s,1.09,.11,.35,
          {kind:'light',color:0xffbd78,glow:1.56})
      }
    }
  }
  // The four strands have rolled-steel collars where the suspenders
  // leave the main cable. Below, a clevis grips the vertical tie.
  for (const {a,b,outer} of clamps) {
    const radius = outer ? .38 : .318
    const [x,y,z] = a
    const detail=hardware(-z)
    const neck = t => [x+t*(b[0]-x),y+t*(b[1]-y),z+t*(b[2]-z)]
    detail.rod(neck(-.034),neck(.034),radius,steel,8,radius,false)
    detail.rod(neck(-.023),neck(-.013),radius+.025,bronze,8,radius+.025,false)
    detail.box(x,y-radius,z,.23,.49,.24,dusky)
    if (outer) detail.box(x,y+.49,z,.23,.176,.26,bronze)
  }
  const sections=runs.map(({batch,center})=>({
    center,mesh:batch.pop().build(ctx,{name:'East River · promenade hardware',aerial:crossingAir})
  }))
  ctx.tick((t,dt,camera) => {
    for (const run of sections) run.mesh.visible = run.center.distanceToSquared(camera.position)<145*145
  })
}
