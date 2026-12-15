import { DataTexture, LinearFilter, LinearMipmapLinearFilter } from 'three'
import { Batch, rng } from '../batch.js'
import { crossingAir } from './wires.js'

// Filter the fabric as a single image. At the far crossing all thirteen
// stripes may fit inside six pixels.
function bunting() {
  const width=200, height=104
  const rgba = new Uint8Array(width*height*4)
  for (let j=0; j<height; j++) for (let i=0; i<width; i++) {
    const red = Math.floor(j/8)%2===0
    const base = i<80 && j<56 ? 0x293350 : red ? 0xa82e41 : 0xe2bfaa
    rgba.set([base>>16,(base>>8)&255,base&255,255],4*(j*width+i))
  }
  for (let i=1; i<12; i++) for (let j=1; j<10; j++) {
    if ((i+j)%2) continue
    const x=Math.round(80*i/12), y=Math.round(56*j/10)
    for (const n of [0,-1,1,-width,width])
      rgba.set([228,199,168,255],4*(y*width+x+n))
  }
  const map = new DataTexture(rgba,width,height)
  map.minFilter = LinearMipmapLinearFilter
  map.magFilter = LinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}

export function flags(ctx, frame, span) {
  const b = new Batch()
  b.push(frame)
  // The fold phase travels out along the cloth.
  for (const s of [0,span]) {
    const pos = (u,v) => [5.3*u,65.46-v*3.1,-s-2.55*u]
    for (let i=0; i<22; i++) for (let j=0; j<6; j++) {
      const u=i/22, v=j/6, q=(i+1)/22, end=(j+1)/6
      b.quad(pos(u,v),pos(q,v),pos(q,end),pos(u,end),{color:0xdbc2ca,kind:'cloth'},
        [[u,v],[q,v],[q,end],[u,end]])
    }
  }
  b.pop()
  b.build(ctx,{
    name:'East River · flags',dynamic:true,aerial:crossingAir,map:bunting(),
    bend:`
      float uFlag = uv.x, vFlag = uv.y, gust = .44+.56*wind;
      float fold = uFlag*9. - time*5.6 + .9*vFlag + (wp.x>0. ? 1.7 : 0.);
      float wave = sin(fold)+.31*sin(fold*1.83-1.);
      wp.xz += vec2(-.32,.95) * wave * (.18+.36*uFlag) * min(1.,4.*uFlag);
      wp.y += uFlag*(.33*wave+.21*sin(time*1.7+uFlag*2.)-.32-uFlag*(1.-gust));
      wp.x -= uFlag*.41*(.75+.4*sin(fold*.5));
      norm = normalize(vec3(-.32,.09,.95) - vec3(.95,0.,.32)*(.45+.47*uFlag)*cos(fold));
    `
  })
}

const palette = [0xffb831,0x4e535e,0x2d3449,0x5a5456,0x8ea4ac,0xd8c5aa,0x91434a,0x35445b]
const tire = {color:0x1c1a2c,kind:'tar',ao:.78}
const rim = {color:0xb39486,kind:'zinc'}
const bumper = {color:0x463749,kind:'paint'}
const ring = Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)])

function vehicle(b, random) {
  const van = random()>.85
  const body = {color:van ? 0xc7bba4 : palette[Math.floor(random()*palette.length)],kind:'paint'}
  const glass = {color:random()<.3 ? 0x936a69 : 0x39455a,kind:'glass'}
  const length = van ? 5.9 : 4.2+random()*.74
  const top = van ? 2.48 : 1.52+random()*.35
  const r = length/2, rear=van ? r-.1 : r-.72, front=-r+(van ? .83 : 1.14)
  const rearGlass=van ? r : r-.19, roof=front+(van ? .5 : .8)
  // Low contact shadow, body sill and pinched hood. Keep the roof and
  // glazing contiguous when the vehicle passes directly below the lens.
  b.quad([-1.13,.019,r+.11],[1.13,.019,r+.11],[1.13,.019,-r-.1],[-1.13,.019,-r-.1],tire)
  b.quad([-.96,1,r],[.96,1,r],[.96,1,-r],[-.96,1,-r],body)
  for (const side of [-1,1]) {
    const x = side*.96, u=side*.825
    b.quad([x,.23,r],[x,.23,-r],[x,1,-r],[x,1,r],body)
    b.quad([x,.17,r-.1],[x,.17,-r+.1],[x,.31,-r+.1],[x,.31,r-.1],bumper)
    const v = van ? -.43 : rearGlass
    b.quad([x,1,v],[x,1,front],[u,top,roof],[u,top,van ? -.43 : rear],glass)
    if (van) b.quad([x,1,rearGlass],[x,1,v],[u,top,v],[u,top,rear],body)
    const post = van ? -.52 : .19
    b.quad([x*1.06,1,post-.09],[x*1.06,1,post+.08],[u*1.075,top,post+.13],
      [u*1.075,top,post-.04],body)
    for (const end of [-1,1]) {
      const z = end*(r-.86)
      const wheel = ring.map(([h,q])=>[side*1.015,.341+h*.34,z+q*.34])
      for (let i=1; i<7; i++) b.tri(wheel[0],wheel[i],wheel[i+1],tire)
      const face=side*1.04
      b.quad([face,.14,z],[face,.34,z-.207],[face,.54,z],[face,.34,z+.207],rim)
    }
  }
  b.quad([-.96,1,front],[.96,1,front],[.825,top,roof],[-.825,top,roof],glass)
  b.quad([-.96,1,rearGlass],[.96,1,rearGlass],[.825,top,rear],[-.825,top,rear],van ? body : glass)
  b.quad([-.825,top,rear],[.825,top,rear],[.825,top,roof],[-.825,top,roof],body)
  for (const end of [-1,1]) {
    const z = r*end
    b.quad([-.96,.34,z],[.96,.34,z],[.96,1,z],[-.96,1,z],body)
    const panel = (u,v,y,h,c,d) =>
      b.quad([u,y,z+d],[v,y,z+d],[v,y+h,z+d],[u,y+h,z+d],c)
    panel(-.99,.99,.2,.26,bumper,end*.023)
    if (end<0) panel(-.47,.47,.48,.31,tire,-.037)
    panel(-.24,.24,.45,.2,0xe9a352,end*.074)
    for (const side of [-1,1]) {
      panel(side*.52,side*.956,.61,.258,
        {color:end>0 ? 0xff311e : 0xffdbb8,glow:end>0 ? 2.18 : 1.78,kind:'light'},end*.052)
    }
  }
  if (van) {
    const bottom = r+.021, crest=rear+.021
    b.quad([-.026,1,bottom],[.026,1,bottom],[.026,top,crest],[-.026,top,crest],bumper)
    for (const side of [-1,1]) {
      const x = side*.746, w = side*.158
      b.quad([w,1.43,bottom-.023],[x,1.43,bottom-.023],[x,top-.26,crest+.02],
        [w,top-.26,crest+.02],glass)
      b.quad([w,1.17,bottom],[w*2,1.17,bottom],[w*2,1.26,bottom],[w,1.26,bottom],bumper)
    }
  }
  if (body.color===0xffb831) b.box(0,top+.15,.16,.89,.31,.48,{color:0xffc473,glow:.86})
}

export function traffic(ctx, frame, span, ends, landing, foot, crest) {
  const b = new Batch(), random = rng(33)
  b.push(frame)
  for (const lane of [-12.71,-6.33,6.33,12.71]) {
    let s=Math.round(landing/10)*10+20
    for (let cars=0; cars<162 && s<ends[1]-10; cars++) {
      b.push(lane,0,-s,lane>0 ? 0 : Math.PI)
      vehicle(b,random)
      b.pop()
      s += 10 * (1+Math.round(random()**2*8))
    }
  }
  b.pop()
  // Every vertex in a lane receives the same velocity. Wrap the stream at
  // the hidden street ends and evaluate the road profile after moving it.
  b.build(ctx,{
    name:'East River · traffic',dynamic:true,aerial:crossingAir,
    bend:`
      vec2 crossing = vec2(.70710678,-.70710678);
      vec2 origin = wp.xz + vec2(70.,182.);
      float lane = dot(origin,vec2(.70710678));
      float s = dot(origin,crossing);
      float speed = sign(lane)*(abs(lane)<9. ? 13.1 : 9.7);
      float travel = time*speed;
      float drift = travel + floor(s*.1+.5)*10.;
      float loop = ${(ends[1]-landing).toFixed(1)};
      travel -= loop * floor((drift - ${landing.toFixed(1)})/loop);
      float chain = s+travel-${span/2};
      wp.xz += crossing * travel;
      float ramp = ${foot} + (s+travel - ${landing.toFixed(1)}) * ${(crest-foot)/(ends[0]-landing)};
      wp.y += s+travel < ${ends[0].toFixed(1)} ? ramp : 13. - .000041*chain*chain;
    `
  })
}
