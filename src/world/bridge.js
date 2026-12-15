import { Batch, rng } from './batch.js'
import { wires, crossingAir, landmarkAir } from './bridge/wires.js'
import { tower } from './bridge/tower.js'
import { promenade, solid } from './bridge/promenade.js'
import { approach } from './bridge/approach.js'
import { terminal } from './bridge/terminal.js'
import { route, beamSolid, crossing, lightOffset, inspectionRail, placement } from './bridge/crossing.js'
import { derrick } from './bridge/derrick.js'
import { bridgeTraffic } from './bridge/fleet.js'
import { landing as island } from './bridge/landing.js'
import { keepsakes } from './bridge/keepsakes.js'
import { promenaders } from './bridge/promenaders.js'
import { horizons } from './bridge/horizon.js'
import { watch } from './bridge/visibility.js'
import { flags, traffic } from './bridge/motion.js'

// Local X crosses the deck. Chainage s increases toward Manhattan along -Z.
const span = 343 * Math.SQRT2, skew = .72
const anchors = [-243,span+270], farEnd = 882
const grade = s => 13-.000041*(s-span/2)**2
const at = (x,h,s) => [x,grade(s)+h,-s]
const both = [-1,1]
const ink = 0x302d41, umber = 0x614553
const dark = {color:0x48394a,kind:'iron'}, steel = {color:0x795659,kind:'iron'}
const granite = {color:0x87675e,kind:'stone'}

function suspension(ctx, frame, { line, bulb }, random, path) {
  const clamps = []
  for (const side of both) for (const outer of [false,true]) {
    const gate = (outer ? 18.65 : 1.21) * side
    const girder = (outer ? 15.62 : 2.56) * side
    const high = outer ? 4.24 : 3.22
    const start = gate*skew
    for (let section=0; section<3; section++) {
      const main = section === 1
      const steps = main ? 80 : 44
      const s0 = [anchors[0], start, span][section]
      const s1 = [start, span, anchors[1]][section]
      const trace = t => {
        const s = s0 + t*(s1-s0), u = main ? Math.abs(2*t-1) : section ? 1-t : t
        const y = main ? 18.43+34.41*u*u : 10.73+4.2*u+37.91*u*u
        return [girder+(gate-girder)*u*u, y, -s]
      }
      let lastTone, lastSheen
      for (let i=0; i<steps; i++) {
        const a = trace(i/steps), b = trace((i+1)/steps), s = -a[2]
        // The exposed upper strands pick up a succession of short washes
        // of reflected sky. Keep the shaded lower braid continuous.
        const sun = .5+.5*Math.sin(s*.047+gate*.21)
        const spark = random(), highSide = side>0 && outer
        const light = spark>.975 ? 0xfad4a8 : sun>.52 ? 0xc88974 : 0x9f6660
        const tone = highSide || (side<0 && !outer) ? light : spark>.78 ? 0xa97161 : 0x5a4251
        const sheen = .21+.43*sun+.25*spark
        line(a,b,outer ? .61 : .5,lastTone ?? tone,1,lastSheen ?? sheen,tone,sheen)
        lastTone=tone
        lastSheen=sheen
        if (path) {
          const w=outer ? .58 : .47
          beamSolid(ctx,frame,a,b,w,w)
          clamps.push({a,b,outer})
        } else if (section===0 && s<-41) {
          clamps.push({a,b,outer})
          // Follow the changing pitch up to the tower, keeping contact
          // points tight against the cable even in the steepest reach.
          const n=Math.ceil((b[1]-a[1])/.31), w=outer ? .55 : .44
          for (let j=0;j<n;j++) {
            const t=(j+.5)/n
            solid(ctx,frame,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,
              s+(a[2]-b[2])*t,w,w,(a[2]-b[2])/n+.006)
          }
        }
        if (i===0) continue
        const [x,y,z] = a
        const edge = path && !outer ? [girder,path.walkHeight(s)+1.73,-s] : at(girder,high-.09,s)
        if (edge[1] < y && (!path || outer || path.distance(s)>34)) {
          line(a,edge,outer ? .09 : .063,side>0 ? 0x302339 : 0x443046,outer ? .89 : .64)
          if (outer && i%2===0 && y-edge[1]>3)
            line([x,y,z-.27],at(girder,high,s+.27),.04,0xffb57f,.34)
        }
        if (outer) {
          const u=x+(path ? side*.59 : 0)
          const v=b[0]+(path ? side*.59 : 0)
          line([x,y-.43,z],[x,y+.39,z],.215,ink,.93)
          if (path) line([x,y,z],[u,y,z],.142,ink)
          line([u,y+(path ? 0 : .22),z],[u,y+1.18,z],.068,0x563849)
          line([u,y+1.08,z],[v,b[1]+1.08,b[2]],.056,0x814853,.88)
          if (i%2===0) bulb([u,y+.63,z],.268,0xffc67a,.71+random()*.25,null,path ? .38 : 0)
        }
      }
    }
    // Fan stays from the cast-iron saddles. A narrow lick of reflected
    // color here and there keeps this second, finer web distinct.
    for (const pole of [start,span]) for (const sign of both) {
      const origin = pole+sign*3.21
      for (let j=0;j<12;j++) {
        const d = 23+j*10.14
        const s = pole+sign*d
        const a = [gate,51.8-(11-j)*.66,-origin]
        const b = path && !outer ?
          [side*path.edge(s),path.walkHeight(s)+(path.distance(s)<34 ? 1.16 : 1.82),-s] :
          at(girder,high-.26,s)
        const bright = random()>.77
        line(a,b,outer ? .098 : .075,bright ? 0xe89978 : 0x302037,outer ? .88 : .69)
        line(a,[gate,a[1]-.62,-origin-sign*(d-3.21)*.02],.235,ink,.95)
      }
    }
  }
  return clamps
}

function farViaduct(b, wire, random) {
  const s = anchors[1], y = grade(s)
  // Rusticated anchor blocks, saddle boxes and approach arcade.
  b.push(0,y,-s)
  b.box(0,-13,0,42,21.9,34,granite)
  for (const side of both) {
    for (const dx of [2.16,17.88]) {
      const x = side*dx, w = dx<5 ? 3.74 : 6.4
      b.box(x,2.5,0,w,10.4,29,granite)
      b.box(x,5.92,0,w+.57,.62,30,umber)
      b.box(x,7.93,0,w+.95,.85,31,granite)
      for (const face of both) {
        b.box(x,9.07,face*12,w+.28,2.43,5.21,granite)
        b.box(x,10.44,face*12,w+.97,.66,5.87,umber)
        b.box(x,10.97,face*12,w+.77,.41,5.53,granite)
      }
    }
    for (const q of [-14,-4.5,4.5,14]) b.box(21.1*side,-12.8,q,1.5,21.76,3,umber)
    for (const q of [-2.6,4.6]) b.box(20.89*side,q,0,1.51,.82,33,granite)
  }
  // Half-round fanlights set into the face of the abutment, where
  // the approach frames the first street.
  for (const face of both) {
    const z=17.26*face
    b.box(0,-2.62,z,42.8,.72,1.08,umber)
    b.box(0,-3.37,z,43.3,.54,1.61,granite)
    b.box(0,-5.11,z,42.8,.58,1.09,steel)
    for (const x of [-18.41,-6.09,6.09,18.41]) {
      b.box(x,-13.42,z,2.61,15.9,1.44,{color:0x72545a,kind:'stone'})
      b.box(x,-6.4,z,3.32,1.68,2.1,granite)
      b.box(x,-7.42,z,3.88,.5,2.52,umber)
      b.box(x,-16.73,z,3.07,2.24,2.1,granite)
    }
    for (const x of [-12.23,0,12.23]) {
      const arc = (a,r,d) => [x+Math.cos(a)*r,-12.72+Math.sin(a)*r,d*face]
      for (let i=0;i<11;i++){
        const a=Math.PI*i/11, f=Math.PI*(i+1)/11
        b.tri(arc(0,0,17.41),arc(a,3.82,17.41),arc(f,3.82,17.41),ink)
        b.quad(arc(a,3.82,17.51),arc(a,4.81,17.51),arc(f,4.81,17.51),arc(f,3.82,17.51),
          i===5 ? 0xbb7659 : i%2 ? umber : steel)
      }
      b.box(x,-16.92,face*17.24,7.62,8.67,.48,ink)
      for (let i=-3;i<=3;i++) b.box(x+i,-16.72,face*17.68,.17,8.12,.26,steel)
      b.box(x,-12.72,face*17.71,7.92,.37,.59,steel)
    }
  }
  b.pop()
  const count = 5
    const pitch = (farEnd-s)/count
  for (let j=0; j<count; j++) {
    const a = s+pitch*j, c = a+pitch
    const w = Math.abs(pitch)*.5-1.8, mid = (c+a)*.5
    b.box(0,(grade(c)-22)/2,-c,31.5,grade(c)+18,4.2,granite)
    const v = grade(mid) - 4.5
    for (let i=0; i<10; i++) {
      const arc = (x,t) => [x,v-6.5*(1-Math.sin(t)),-mid+Math.cos(t)*w]
      const p = i*Math.PI*.1, q = p+Math.PI*.1
      b.quad(arc(-15.8,p),arc(15.8,p),arc(15.8,q),arc(-15.8,q),dark)
      for (const side of both) {
        const x = side*15.8, la = arc(x,p), lb = arc(x,q)
        b.quad(la,lb,at(x,-1.6,-lb[2]),at(x,-1.6,-la[2]),granite)
        wire.line(la,lb,.75,random()>.23 ? 0x825456 : 0x6b4656)
      }
    }
  }
}

function ramp(b,wire,s,landing,low) {
  const y = grade(s)
  const surface = {color:0x484457,kind:'asphalt',ao:.74}
  const point = (x,h,q) => [x,h+y+(low-y)*(q-s)/(landing-s),-q]
  b.beam(point(0,-.97,s),point(0,-.97,landing),31.73,1.94,surface)
  b.beam(point(0,.42,s),point(0,.42,landing),4.71,.84,dark)
  for (const side of both) {
    const x = side*15.7
    b.beam(point(x,.1,s),point(x,.1,landing),.73,1.35,steel)
    b.quad([x,y,-s],[x,low,-landing],[x,-21,-landing],[x,-21,-s],granite)
    b.beam(point(side*2.5,.57,s),point(side*2.5,.57,landing),.48,1.16,dark)
    for (const u of [3.76,14.79]) wire.line(point(u*side,.26,s),point(u*side,.26,landing),
      .18,u<10 ? 0xc7935b : 0xb18e81)
    for (let i=0; i<24; i++) {
      const a=s-6.25*i
      wire.line(point(side*9.53,.19,a),point(side*9.53,.19,a-3.15),.23,0xb18e81)
      if (i%5===1) {
        const pin=point(x,6.8,a), lamp=point(x-side*2.63,7.4,a)
        wire.line(point(x,.2,a),pin,.176,ink)
        wire.line(pin,lamp,.26,ink)
        wire.bulb(lamp,.37,0xffac68)
      }
    }
  }
}

function roadway(b, { line, bulb }, random,ends,path) {
  // Plate girders, promenade and inboard guard rails in short, gently
  // cambered runs. The lattice is independent of the chord resolution.
  const n = Math.round((ends[1]-ends[0])/24.1667)
  for (let i=0; i<n; i++) {
    const s = ends[0]+(ends[1]-ends[0])*i/n, t=s+(ends[1]-ends[0])/n
    const beam = (x,y,w,h,c) => b.beam(at(x,y,s-.056),at(x,y,t+.056),w,h,c)
    beam(0,-.97,31.72,1.93,{color:0x484457,kind:'asphalt',ao:.74})
    if (!path) beam(0,.64,4.71,1.47,{color:0x805143,kind:'wood'})
    for (const side of both) {
      const x = side*15.78
      beam(x,-.53,.56,2.11,steel)
      beam(x,-1.51,.9,.43,dark)
      beam(x,.46,.55,.48,dark)
      beam(side*2.5,.73,.26,1.71,dark)
      if (!path && (s<-443 || t>-43)) beam(side*2.5,2.1,.26,1.2,dark)
      line(at(x+side*.54,-1.3,s),at(x+side*.54,-1.3,t),.15,0xdb8d68,.85)
      line(at(x+side*.47,.14,s),at(x+side*.47,.14,t),.15,0x9d6f63)
      line(at(x,.87,s),at(x,.87,t),.116,ink)
      if (path && (s<anchors[0] || t>anchors[1])) {
        line(at(side*3.76,.036,s),at(side*3.76,.036,t),.16,0xc18f59,.82,.05)
        line(at(side*14.79,.036,s),at(side*14.79,.036,t),.127,0xc2aea6,.56,.03)
      }
    }
  }
  const pitch=6.25, count=(ends[1]-ends[0])/pitch
  for (let i=0; i<count; i++) {
    const s = ends[0]+pitch*i, t = s+pitch, m = (s+t)*.5
    const spanBay = s>anchors[0] && s<anchors[1]
    // Underslung floor beams with alternating fishbone sway bracing.
    line(at(-16.42,-1.85,s),at(16.42,-1.85,s),.71,0x382f40)
    if (spanBay) {
      line(at(-15.8,-2,s),at(15.8,-2,t),.36,ink)
      line(at(15.8,-2,s),at(-15.8,-2,t),.36,0x624552)
    }
    for (const side of both) {
      const x=side*15.62, c=random()>.24 ? ink : 0x724a51
      if (spanBay) {
        const high = at(x,4.24,m)
        line(at(x,.63,s),high,.31,c,1,.12)
        line(high,at(x,.63,t),.31,0x674654,1,.42)
        line(at(x,.23,s),at(x,4.16,s),.217,0x43384a)
        line(at(x,4.21,s),at(x,4.21,t),.49,0x604550,1,.53)
        line(at(x,3.93,s),at(x,3.93,t),.16,ink)
        line(at(x,.49,s),at(x,2.37,s),.44,ink)
        line(at(x,2.36,s),at(x,2.36,t),.114,0x764c52)
        if (!path || path.distance(m)>76) {
          line(at(side*2.56,3.25,s),at(side*2.56,3.25,t),.39,0x5f4252,1,.4)
          line(at(side*2.56,3.25,s),at(side*2.56,.63,m),.2,ink)
          line(at(side*2.56,.63,m),at(side*2.56,3.25,t),.2,ink)
        }
        if (side===1) {
          const rail=path ? inspectionRail : 16.72
          line(at(16.1,-1.2,s),at(rail,-.4,s),.36,ink)
          line(at(rail,-.4,s),at(rail,1.35,s),.114,ink)
          line(at(rail,1.29,s),at(rail,1.29,t),.101,0xa26658)
          if (path) line(at(rail,-.401,s),at(rail,-.401,t),.242,ink)
        }
      }
      if (i%5===0) {
        // The alternating pools of amber and shell white are visible
        // through the stringers, above the dark flow of traffic.
        const base = side*(path ? lightOffset : 15.22)
        const p = at(base,6.9,s), q = at(base-side*2,7.39,s)
        line(at(base,.48,s),p,.164,0x4b3546)
        line(p,q,.166,0x533c48)
        line(at(base,6.23,s),at(base-side*1.8,7.27,s),.088,ink)
        line(q,at(base-side*3.19,7.39,s),.334,ink)
        bulb(at(base-side*2.79,7.12,s),.32,random()<.2 ? 0xffe0b6 : 0xffac64,.84,null,path ? .24 : 0)
      }
    }
    if (i%4===0 && spanBay) bulb(at(16.43,-1.42,s),.198,0xff793a,.7)
  }
}

// The Brooklyn Bridge, with its real 486 m main span. By default it stands
// where the city has it. A map that has the river elsewhere passes:
//   frame: {x, z, yaw}, the first (Brooklyn) tower on the centreline and the
//     deck's bearing, local -Z toward Manhattan (see crossing.js placement);
//   ends: [Brooklyn street, Manhattan end] chainage, landing: the Brooklyn
//     ramp's foot, when its streets meet the deck elsewhere;
//   reaches: false, to leave out the city's two painted crossings up and
//     down the river when the map has its own;
//   civic: false, to leave out the Manhattan landing's pavilion and its
//     plaza where the map's own streets run;
//   borough, open: the city's modes, read from ctx when not given.
export function bridge(ctx,options={}) {
  const borough=options.borough??ctx.borough===true
  const open=options.open??ctx.crossing===true
  const ends=options.ends??[borough?-443:-568,open?975.75:farEnd], landing=options.landing??(borough?-479.5:-732)
  const foot=borough?grade(landing):-19.1
  const frame = placement(options.frame)
  frame.borough = borough
  const random=rng(1883), b=new Batch(), wire=wires(ctx,frame)
  const path=open ? {...route(frame,grade,span),at,wire,anchor:anchors[1],end:ends[1],landing:1010,
    civic:options.civic!==false} : null
  if (open) {
    const slope=-.000082*(path.end-span/2), length=path.landing-path.end
    const top=grade(path.end), bend=(top+length*slope+13.76)/(length*length)
    path.exitGrade=s=>top+(s-path.end)*(slope-bend*(s-path.end))
  }
  b.push(frame)
  tower(b,wire,0,skew,random,ctx,frame)
  tower(b,wire,span,0,random,ctx,frame)
  const clamps = suspension(ctx,frame,wire,random,path)
  roadway(b,wire,random,ends,path)
  if (open) island(ctx,path)
  else farViaduct(b,wire,random)
  approach(ctx,b,wire,frame,grade,anchors[0],ends[0],borough)
  if (borough) terminal(ctx,b,wire,frame,grade,ends[0])
  else ramp(b,wire,ends[0],landing,foot)
  if (open) {
    crossing(ctx,b,path,ends,anchors,clamps)
    derrick(ctx,b,path)
    keepsakes(ctx,path)
    promenaders(ctx,path)
  } else promenade(ctx,b,wire,frame,at,grade,ends,anchors[0],clamps)
  b.pop()
  const structure=b.build(ctx,{
    name:'East River · masonry, roadway and arched approaches',
    aerial:open ? landmarkAir : crossingAir
  })
  if (open) {
    watch(ctx,structure)
    if (options.reaches!==false) horizons(ctx,wire,frame)
  }
  wire.draw()
  flags(ctx,frame,span)
  if (open) bridgeTraffic(ctx,path,ends[0],landing)
  else traffic(ctx,frame,span,ends,landing,foot,grade(ends[0]))
}
