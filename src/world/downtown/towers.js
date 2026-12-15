import { low, pick } from './skins.js'

const ground = -19.25

// Plans are written for a tower standing in the near left corner of its
// block. The frame turns that plan to face a park, an avenue or the sun.
export function frame(p, flipX, flipZ) {
  return function mass(left, near, right, far, base, top, skin, options = {}) {
    if (flipX) [left,right] = [p.width-right,p.width-left]
    if (flipZ) [near,far] = [p.depth-far,p.depth-near]
    const [type,color,accent] = skin
    const yaw = options.yaw && flipX !== flipZ ? -options.yaw : options.yaw
    return p.mass(left,near,right,far,top,type,color,{...options,base:base ?? ground,accent,yaw})
  }
}

const inset = ([l,n,r,f], a, b = a) => [l+a,n+b,r-a,f-b]
const level = (H, t) => ground+(H-ground)*t

// Stepped masonry: a street wall, three or four diminishing shoulders
// and a slender shaft. The corners are cut back further with each step.
export function ziggurat(mass, rect, H, skin, random, lean = 0) {
  const [l,n,r,f] = rect
  const slim = Math.min(r-l,f-n) < 30
  const marks = [.1+.05*random(),.46+.1*random(),.7+.06*random(),.86+.04*random(),1]
  const tiers = []
  let a = 0, b = 0, base = ground
  for (let i = 0; i < marks.length; i++) {
    const top = level(H,marks[i])
    const cut = i ? Math.min(1.5+i*1.1,(r-l-2*a)*.18) : 0
    tiers.push(mass(l+a+lean*i,n+b,r-a+lean*i*.2,f-b,base,top,skin,{cut,roof:i === marks.length-1}))
    base = top
    const step = slim ? 1.3+random()*.9 : 2.2+random()*1.7
    a += step
    b += step*(.7+random()*.6)
  }
  return tiers
}

// A curtain-wall slab on a framed podium. Some have a rounded prow, some
// a notch high up where the plant floors and a terrace interrupt the glass.
export function slab(mass, rect, H, skin, podium, random) {
  const [l,n,r,f] = rect, w = r-l, d = f-n
  const street = ground+17+Math.floor(random()*4)*4.4
  const tiers = [mass(l,n,r,f,ground,street,podium,{roof:false})]
  const a = 2+random()*2.5, corner = Math.min(w,d)*(.12+random()*.16)
  const round = random() < .55 ? corner : 0
  const body = inset(rect,a,a*.8)
  if (random() < .5) {
    const notch = level(H,.84+random()*.07)
    tiers.push(mass(...body,street,notch,skin,{round,cut:round ? 0 : corner*.5,roof:false}))
    const side = random() < .5
    const upper = side ? [body[0]+w*.2,body[1],body[2],body[3]] : [body[0],body[1]+d*.22,body[2],body[3]]
    tiers.push(mass(...upper,notch,H,skin,{round:round*.7,cut:round ? 0 : corner*.4}))
  } else {
    tiers.push(mass(...body,street,H,skin,{round,cut:round ? 0 : corner*.5}))
  }
  return tiers
}

// A plain slab rising straight to a broad flat roof that is kept clear.
export function stage(mass, rect, H, skin, podium) {
  const [l,n,r,f] = rect
  const street = ground+21.6
  const body = inset(rect,3,3)
  return [
    mass(l,n,r,f,ground,street,podium,{roof:false}),
    mass(...body,street,H,skin,{roof:false})
  ]
}

// A residential needle a single apartment wide.
export function pencil(mass, rect, H, skin, podium, random) {
  const [l,n,r,f] = rect
  const street = ground+9+Math.floor(random()*3)*4.2
  const tiers = [mass(l,n,r,f,ground,street,podium,{roof:false})]
  const marks = [.78+.06*random(),.92+.03*random(),1]
  let body = inset(rect,1.4), base = street
  for (let i = 0; i < 3; i++) {
    const top = level(H,marks[i])
    tiers.push(mass(...body,base,top,skin,{cut:i ? 1.2 : 0,roof:i === 2}))
    base = top
    body = inset(body,1.5+random()*.8)
  }
  return tiers
}

// A drum on a square base, with a narrower drum for the last floors.
export function cylinder(mass, rect, H, skin, podium, random) {
  const [l,n,r,f] = rect
  const size = Math.min(r-l,f-n), x = (l+r)*.5, z = (n+f)*.5
  const street = ground+14+Math.floor(random()*3)*4.4
  const tiers = [mass(l,n,r,f,ground,street,podium,{roof:false,cut:2})]
  const a = size*.5-1.6, c = a-3.2-random()*2
  const neck = level(H,.83+random()*.08)
  tiers.push(mass(x-a,z-a,x+a,z+a,street,neck,skin,{round:a,roof:false}))
  tiers.push(mass(x-c,z-c,x+c,z+c,neck,H,skin,{round:c}))
  return tiers
}

// Two shafts of unequal height on one podium. The enclosed bridges are
// added by the caller once both shafts exist.
export function twins(mass, rect, H, skin, podium, random) {
  const [l,n,r,f] = rect, w = r-l
  const street = ground+13+Math.floor(random()*3)*4.4
  const base = mass(l,n,r,f,ground,street,podium,{roof:false})
  const gap = 8+random()*3, half = (w-gap)*.5-1.5
  const round = random() < .5 ? 3+random()*3 : 0
  const first = mass(l+1.5,n+2,l+1.5+half,f-2,street,H,skin,{round,cut:round ? 0 : 2})
  const second = mass(r-1.5-half,n+2,r-1.5,f-2,street,level(H,.8+random()*.1),skin,{round,cut:round ? 0 : 2})
  return [base,first,second]
}

// A square shaft that turns through forty-five degrees for its upper third.
export function diamond(mass, rect, H, skin, podium, random) {
  const [l,n,r,f] = rect
  const size = Math.min(r-l,f-n), x = (l+r)*.5, z = (n+f)*.5
  const street = ground+16+Math.floor(random()*3)*4.4
  const tiers = [mass(l,n,r,f,ground,street,podium,{roof:false})]
  const a = size*.5-2.2
  const waist = level(H,.56+random()*.1)
  tiers.push(mass(x-a,z-a,x+a,z+a,street,waist,skin,{cut:2.4,roof:false}))
  const c = a*Math.SQRT1_2-.3
  tiers.push(mass(x-c,z-c,x+c,z+c,waist,H,skin,{yaw:Math.PI*.25}))
  return tiers
}

// Offset boxes: every volume keeps two walls of the one below and steps
// back from the other two, turning as it climbs.
export function stack(mass, rect, H, skin, podium, random) {
  const street = ground+13+Math.floor(random()*4)*4.4
  const tiers = [mass(...rect,ground,street,podium,{roof:false})]
  let body = inset(rect,1.2), base = street
  const count = 3+Math.floor(random()*2), turn = Math.floor(random()*4)
  for (let i = 0; i < count; i++) {
    const top = level(H,i === count-1 ? 1 : (i+1)/count*(.82+random()*.12)+.06)
    tiers.push(mass(...body,base,top,skin,{roof:i === count-1}))
    base = top
    const step = 3.5+random()*3.5, side = (turn+i)%4
    body = body.slice()
    if (body[2]-body[0] > 18) body[side%2 ? 2 : 0] += side%2 ? -step : step
    if (body[3]-body[1] > 18) body[side < 2 ? 1 : 3] += side < 2 ? step : -step
  }
  return tiers
}

// Whatever was left standing between the towers: walk-ups, lofts and
// small hotels on narrow plots, party wall to party wall.
export function infill(mass, rect, random, ceiling = 70) {
  const [l,n,r,f] = rect
  const along = r-l >= f-n
  const length = along ? r-l : f-n
  const built = []
  let at = 0
  while (at < length-.5) {
    let plot = 11+random()*13
    if (length-at-plot < 10) plot = length-at
    const a = at, c = at+plot
    at = c
    const skin = pick(low,random)
    const u = random()
    const height = ground+(u < .3 ? 14+random()*12 : u < .8 ? 26+random()*28 : ceiling*(.7+random()*.3))
    const lot = along ? [l+a,n,l+c,f] : [l,n+a,r,n+c]
    if (height > 28 && random() < .45) {
      const shoulder = ground+(height-ground)*(.55+random()*.25)
      const m = mass(...lot,ground,shoulder,skin,{roof:false})
      const back = 2+random()*3
      const upper = along ? [lot[0]+1,lot[1]+back,lot[2]-1,lot[3]-1] : [lot[0]+back,lot[1]+1,lot[2]-1,lot[3]-1]
      built.push(m,mass(...upper,shoulder,height,skin))
    } else built.push(mass(...lot,ground,height,skin))
  }
  return built
}
