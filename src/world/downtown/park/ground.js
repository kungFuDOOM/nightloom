import { rng } from '../../batch.js'
import { flat, stripe, oval, arc, clump } from '../../borough/parks/site.js'
import { tau, walks, shore, lake, isle, meadow, fountain, wheel, lookout, bandstand, boathouse, grove, open } from './plan.js'

const gravel = {kind:'sand',color:0xc9a784}, edge = {kind:'stone',color:0x9c8576}
const water = {kind:'glass',color:0x4c8690,glow:.07}, deep = {kind:'glass',color:0x447c8c,glow:.06}
const shallow = {kind:'glass',color:0x62a09a,glow:.08}
const foam = {kind:'glass',color:0xb9dccb,glow:.12}
const sand = {kind:'sand',color:0xd4b78f}
const litter = [0xeeae4e,0xd87441,0xad4740,0x8b4758,0xa8a740,0x71844a,0xc23b3b,0xf0b83c,0x86a57a,0x8e3f5e]
const bloom = [0xe86a8a,0xf2a03c,0xb48ae0,0xf4d35e,0xe8553f,0xf3efe2]
const prop = {tag:'prop',grip:true,roof:false,camera:false,player:false}
function tone(a, b, t) {
  const f = n => Math.round((a>>n&255)*(1-t)+(b>>n&255)*t)
  return f(16)<<16 | f(8)<<8 | f(0)
}

function paths(park) {
  for (const [w,...points] of walks) {
    for (let i = 1; i < points.length; i++) {
      const [a,b] = points[i-1], [c,d] = points[i]
      const s = park.at((a+c)*.5,(b+d)*.5,'path')
      s.view(Infinity,g => {
        stripe(g,a,b,c,d,.05,w,gravel)
        if (w > 3) oval(g,c,.05,d,w*.5,w*.5,gravel,8)
      })
      s.view(110,g => {
        // A line of setts at either side.
        const length = Math.hypot(c-a,d-b), u = (d-b)/length*(w*.5), v = (a-c)/length*(w*.5)
        stripe(g,a+u,b+v,c+u,d+v,.062,.28,edge)
        stripe(g,a-u,b-v,c-u,d-v,.062,.28,edge)
      })
    }
  }
}

function plazas(park) {
  const disc = (x, z, r, style, rings, accent) => {
    const s = park.at(x,z,'plaza')
    s.view(Infinity,b => oval(b,x,.056,z,r,r,style,28))
    s.view(240,b => {
      for (const [radius,w] of rings) arc(b,x,.068,z,radius,w,accent,36)
    })
  }
  disc(fountain.x,fountain.z,fountain.r,{kind:'stone',color:0xbba390},[[fountain.r,.9],[11.5,.5],[8.4,.5]],{kind:'stone',color:0x8b6f74})
  disc(wheel.x,wheel.z,wheel.r,{kind:'brick',color:0xa9776a},[[wheel.r,1],[14,.6],[7,.6]],{kind:'stone',color:0xd9bf9c})
  disc(bandstand.x,bandstand.z,bandstand.r+3.5,{kind:'stone',color:0xb39a88},[[bandstand.r+3.5,.6]],{kind:'stone',color:0x8b6f74})
  disc(lookout.x,lookout.z,lookout.r,gravel,[[lookout.r,.5]],edge)
  const s = park.at(boathouse.x,boathouse.z,'plaza')
  s.view(Infinity,b => flat(b,boathouse.x+2,.056,boathouse.z,18,15,{kind:'stone',color:0xb39a88}))
}

function pond(park) {
  const steps = 48
  const rim = Array.from({length:steps+1},(_,i) => shore(tau*i/steps))
  const beach = Array.from({length:steps+1},(_,i) => shore(tau*i/steps,1.7))
  const inside = k => Array.from({length:steps+1},(_,i) => {
    const [x,z] = shore(tau*i/steps)
    return [lake.x+(x-lake.x)*k,lake.z+(z-lake.z)*k]
  })
  const shelf = inside(.86), inner = inside(.55)
  const s = park.at(lake.x,lake.z,'lake')
  s.view(Infinity,b => {
    for (let i = 0; i < steps; i++) {
      const [a,c] = rim[i], [d,e] = rim[i+1], [f,g] = inner[i], [h,j] = inner[i+1]
      const [o,p] = shelf[i], [q,r] = shelf[i+1]
      b.quad([o,.16,p],[a,.16,c],[d,.16,e],[q,.16,r],shallow)
      b.quad([f,.16,g],[o,.16,p],[q,.16,r],[h,.16,j],water)
      b.tri([lake.x,.16,lake.z],[f,.16,g],[h,.16,j],deep)
      const [k,l] = beach[i], [m,n] = beach[i+1]
      b.quad([a,.09,c],[k,.07,l],[m,.07,n],[d,.09,e],sand)
    }
    oval(b,isle.x,.5,isle.z,isle.r,isle.r*.8,0x6f8a4a,14)
    for (let i = 0; i < 14; i++) {
      const a = tau*i/14, t = tau*(i+1)/14
      const at = (angle, r, y) => [isle.x+Math.sin(angle)*r,y,isle.z+Math.cos(angle)*r*.8]
      b.quad(at(a,isle.r+1.2,.1),at(t,isle.r+1.2,.1),at(t,isle.r,.5),at(a,isle.r,.5),{kind:'stone',color:0x7a6c66})
    }
  })
  // A low kerb keeps a walker on the bank. The water itself is ankle deep.
  for (let i = 0; i < steps; i += 2) {
    const [a,c] = rim[i], [d,e] = rim[i+2]
    const room = park.at((a+d)*.5,(c+e)*.5)
    room.solid((a+d)*.5,.17,(c+e)*.5,Math.hypot(d-a,e-c)+.3,.34,.6,Math.atan2(c-e,d-a),{tag:'park',grip:false,roof:false})
  }
  park.at(isle.x,isle.z).disc(isle.x,isle.z,isle.r*.8,.5)
  s.view(Infinity,b => {
    for (let i = 0; i < steps; i += 2) {
      const [a,c] = rim[i], [d,e] = rim[i+2]
      b.beam([a,.17,c],[d,.17,e],.6,.34,edge)
    }
  })
  const random = rng(0x2b71)
  for (let i = 0; i < 6; i++) {
    const a = tau*(i+.3)/6, part = park.at(...shore(a,-8),'lake'+i)
    part.view(140,b => {
      for (let j = 0; j < 7; j++) {
        const t = a+(random()-.5)*.9, [x,z] = shore(t,-3-random()*16)
        // Lily pads with the odd flower, and a ring where a fish rose.
        oval(b,x,.175,z,.5+random()*.5,.45+random()*.4,j%3 ? 0x5f8f58 : 0x7da25c,7)
        if (j%3 === 0) oval(b,x+.2,.2,z,.2,.2,bloom[j%2 ? 0 : 5],5)
        const [u,v] = shore(t+.3,-7-random()*18)
        arc(b,u,.172,v,1.1+random(),.09,foam,12,random()*3,random()*3+3.4)
      }
    })
    part.paint(110,b => {
      for (let j = 0; j < 16; j++) {
        const [x,z] = shore(a+(random()-.5)*1,-.6+random()*1.6)
        clump(b,x,.1,z,.5+random()*.4,1.1+random()*1.3,j%4 ? 0x8a9a52 : 0xb7a659,j%3 ? 'reed' : 'sedge',random()*tau)
      }
    })
  }
}

function planting(park) {
  const m = park.at(meadow.x,meadow.z,'meadow')
  m.view(Infinity,b => {
    oval(b,meadow.x,.04,meadow.z,meadow.rx,meadow.rz,0x8a9a50,30)
    oval(b,meadow.x+4,.045,meadow.z-2,meadow.rx*.62,meadow.rz*.6,0x97a457,24)
  })
  // Drifts of flowers where the mown grass gives way to the wood.
  const random = rng(0x9d27)
  for (let i = 0; i < 90; i++) {
    const x = 6+random()*208, z = 6+random()*264
    if (!open(x,z,1.5)) continue
    const s = park.at(x,z,'drift')
    const tint = bloom[Math.floor(random()*bloom.length)]
    const rx = 2+random()*4.5, rz = 1.5+random()*3, seed = Math.floor(random()*1e6)
    s.view(Infinity,b => oval(b,x,.042,z,rx,rz,i%3 ? 0x62803f : 0x869149,9))
    s.view(150,b => {
      const r = rng(seed)
      for (let j = 0; j < 9; j++) {
        const a = r()*tau, d = Math.sqrt(r())
        oval(b,x+Math.sin(a)*d*rx*.8,.06,z+Math.cos(a)*d*rz*.8,.5+r()*.6,.4+r()*.5,tint,6)
      }
    })
    s.paint(60,b => {
      const r = rng(seed+7)
      for (let j = 0; j < 12; j++) {
        const a = r()*tau, d = Math.sqrt(r())
        clump(b,x+Math.sin(a)*d*rx*.85,.05,z+Math.cos(a)*d*rz*.85,.4+r()*.3,.5+r()*.6,j%2 ? tint : 0x7d9550,j%2 ? 'aster' : 'wild',r()*tau)
      }
    })
  }
}

// Leaf fall under every tree, and a hold for a rope high in its crown.
function trees(park) {
  for (const [x,z,h,d,hue] of grove()) {
    const s = park.at(x,z,'grove')
    const base = z > 140 && Math.hypot(x-isle.x,z-isle.z) < isle.r ? .5 : 0
    s.solid(x,base+h*.7,z,d*.42,h*.3,d*.42,0,{...prop,r:d*.21})
    const color = litter[hue], seed = Math.round(x*53+z*977)
    // Fallen leaves stain the turf in the colour of the crown above.
    const stain = tone(color,0x71884a,.58)
    s.view(150,b => {
      oval(b,x+.4,base+.048,z+.3,d*.36,d*.3,stain,9)
      oval(b,x-.3,base+.052,z+.2,d*.2,d*.17,tone(color,0x71884a,.3),7)
      oval(b,x,base+.058,z,1.1,1,0x5a463f,7)
    })
    s.view(60,b => {
      const r = rng(seed)
      for (let i = 0; i < 26; i++) {
        const a = r()*tau, reach = Math.sqrt(r())*d*.55
        const u = x+Math.sin(a)*reach, v = z+Math.cos(a)*reach
        const size = .07+r()*.1, t = r()*tau
        const ax = size*Math.cos(t), az = size*Math.sin(t), y = base+.07
        const style = {kind:'leaf',color:i%4 === 1 ? litter[(hue+1)%10] : color,ao:.63+r()*.5}
        b.quad([u-ax,y,v-az],[u+az*.55,y-.012,v-ax*.55],[u+ax,y+r()*.045,v+az],[u-az*.36,y-.009,v+ax*.36],style)
      }
    })
  }
}

export function ground(park) {
  paths(park)
  plazas(park)
  pond(park)
  planting(park)
  trees(park)
}
