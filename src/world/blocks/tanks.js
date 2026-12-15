import { rng } from '../batch.js'
import { halfCourt, chess } from './tanks/afterhours.js'
import { crown } from './tanks/crowns.js'
import { quay, yard } from './tanks/quay.js'
import { residence, television } from './tanks/homes.js'
import { everyday } from './tanks/everyday.js'
import { staves } from './tanks/cedar.js'
import { hardware, supports } from './tanks/rivets.js'
import { care } from './tanks/upkeep.js'
import { radioCabin } from './matinee/radio.js'

const turn = Math.PI * 2
const iron = { kind: 'iron', color: 0x3f4151 }
const rust = { kind: 'iron', color: 0x65454b }
const zinc = { kind: 'zinc', color: 0x9b9595 }
const black = { kind: 'tar', color: 0x292839 }
const flash = { kind: 'zinc', color: 0xe9b8a0 }
const soot = { kind: 'iron', color: 0x494559 }
const pick = (u, values) => values[Math.floor(u() * values.length)]

// Front-facing plates use bottom elevation for ease of layering on walls.
function plate(b, x, y, z, w, h, paint) {
  const l = x - w * .5, r = x + w * .5
  b.quad([l,y,z], [r,y,z], [r,y+h,z], [l,y+h,z], paint)
}

function post(b, x, z, y, top, radius, paint, sides = 6, taper = radius, caps = false) {
  b.rod([x,y,z], [x,top,z], radius, paint, sides, taper, caps)
}

function rim(a, y, r) {
  return [Math.sin(a)*r, y, Math.cos(a)*r]
}

const towers = new Map([
  ['Citrus', {roof:0x467975}],
  ['Ice works', {wood:0x377470, roof:0x497e76, paint:0xcaaf81, pitch:.38}],
  ['Foundry row', {wood:0x73564e, roof:0x477168, pitch:.13}],
  ['Flour', {wood:0x9c5940, paint:0xd4b48e, pitch:-.12}],
  ['Sable', {wood:0x41655a, paint:0x73a298, pitch:.31, lift:.86}],
  ['Back lot 2 0 3 north', {wood:0x9f765b, roof:0x47787a, lift:1.35}],
  ['Back lot 0 3 1 north', {wood:0x3f7476, pitch:.23, lift:.58}]
])

// A tank's timber and iron share a polygon so the hoops stay on the staves.
function cistern(b, u, radius, foot, h, fine, coat, matte, hero) {
  const n = 24, step = turn / n, y = foot + h
  const cedar = pick(u, [0x795654, 0x856257, 0x634e50, 0x5e5358, 0x756567])
  const metal = pick(u, [0x607078, 0x56626b, 0x425b60, 0x76656b])
  const strip = (a, d, r, lo, hi, s) =>
    b.quad(rim(a,lo,r), rim(a+d,lo,r), rim(a+d,hi,r), rim(a,hi,r), s)

  if(matte) {
    const green=coat.wood && (coat.wood>>16)<86
    staves(matte,radius,foot,h,hero,{kind:'wood',color:green?0x78ffff:0xffefea})
  }
  for (let i = 0; i < n; i++) {
    const a = step*i
    const wood = { kind: 'wood', color: coat.wood ?? cedar, ao: .84 + u()*.21 }
    if(!matte)strip(a, step, radius, foot, y, wood)
    // Staves of different ages. Let a few runoff marks straddle hoops.
    if (u() < .45) {
      const color=u()<.4 ? 0x4a3c46 : 0x836961
      if(!matte)strip(a+.05, .067, radius+.014, foot, y,{kind:'wood',color})
    }
    if (u() < .45) {
      const top = foot + .15 + .68*u(), r = radius+.019
      if(!hero)b.quad(rim(a,foot,r),rim(a+.15,foot,r),rim(a+.15,top-.08,r),
        rim(a+.035,top,r), { ...wood, ao: .65 })
    }
    if(!hero)strip(a, step, radius+.039, y-.23, y, { ...wood, ao: .56 })
    if (coat.paint) {
      // Faded enamel around the barrel, worn through on the lower lip.
      const color = {kind:'paint', color:coat.paint, ao:wood.ao*.936}
      strip(a,step,radius+.026,foot+h*.61,foot+h*.735,color)
      strip(a,step,radius+.026,foot+h*.551,foot+h*.579,color)
    }
  }
  const band = radius+.05
  if(!hero)post(b, 0, 0, foot+.024*h, foot+.024*h+.12, band, iron, n, band, true)
  fine(() => {
    if(hero)return
    const wear=rng(coat.wood ?? cedar)
    for (let i=0;i<n;i++) {
      const a=step*i, R=radius+.067, k=foot+h*.599
      const chip={kind:'wood',color:coat.wood ?? cedar}
      strip(a-.012,.024,R,foot+.134,foot+h*.957,{...chip,ao:.689+wear()*.23})
      if (!coat.paint) continue
      if (wear()<.79) {
        const w=.024+wear()*.047, h=.029+wear()**2*.375
        b.quad(rim(a,k,R),rim(a+w,k,R),rim(a+w*.8,k+h,R),rim(a,k+h*.67,R),chip)
      }
      if (wear()<.438) strip(a+.163,.026,R,k+.1,k+.109+wear()*.175,chip)
    }
    for (const level of [.104,.27,.52,.79,.965]) {
      const lo = foot+h*level
      post(b, 0, 0, lo, lo+.055, band+.052, iron, n, band+.052, true)
      b.box(.21,lo+.027,radius+.074,.29,.114,.097,rust)
      b.box(.25,lo+.027,radius+.13,.084,.075,.036,zinc)
    }
  })

  const eave = radius + .19, tip = y + radius * (.35 + .15*u() + (coat.pitch ?? 0))
  post(b, 0, 0, y, y+.085, eave, soot, n, eave, true)
  for (let i = 0; i < n; i++) {
    const a = i*step, left = rim(a,y+.085,eave)
    b.tri(left, rim(a+step,y+.085,eave), [0,tip,0],
      { kind:'zinc', color:coat.roof ?? metal, ao:.84+u()*.19 })
    if (!hero && i%3 === 0) b.tri(left, rim(a+.028,y+.11,eave+.02), [0,tip+.04,0], zinc)
  }
  post(b, 0, 0, tip-.12, tip+.04, .208, iron)
  post(b, 0, 0, tip+.04, tip+.14, .306, zinc, 8, .153, true)
  strip(1.23, .24, eave+.06, y+.035, y+.095, flash)
  strip(.95, .12, eave+.06, y+.035, y+.095, zinc)
  return tip+.07
}

function trestle(b, u, r, foot, height, fine) {
  const t = r*.78, f = r*(1.01+.14*u()), y = foot-.22
  const girder = u()<.5 ? iron : rust
  b.box(0, y+.125, 0, r*2+.3, .27, r*2+.3, girder)
  post(b, .45, -.36, 0, y+.05, .148, soot)
  for (const h of [.28,y-.45]) post(b, .45, -.36, h, h+.18, .207, rust, 6, .207, true)
  for (const x of [-t,0,t]) b.box(x,y-.10,0,.21,.27,r*2+.33,iron)
  for (let i = 0; i < 4; i++) {
    b.push(0,0,0,i*Math.PI*.5)
    b.beam([-f,.035,f], [-t,y,t], .17, .19, girder)
    b.box(-f,.1,f,.46,.22,.46,soot)
    b.box(-f,.225,f,.36,.054,.36,rust)
    // Cross straps meet high on the columns so there's a passage under the tank.
    const brace=2.01, spread=f+(t-f)*(brace-.035)/(y-.035)
    for (const s of [-1,1]) {
      const gap = .063*s
      b.beam([-s*spread,brace,spread+gap],[s*t,y-.12,t+.04+gap],.11,.075,iron)
    }
    b.box(0,y-.12,t+.1,2*t+.36,.25,.17,girder)
    b.tri([-t,y-.58,t+.24],[-t+.45,y,t+.24],[-t-.15,y,t+.24],rust)
    b.pop()
  }

  // One service landing, a side rail and a long iron ladder clear of the splay.
  const side = u() < .5 ? -1 : 1
  fine(() => landing(b, r, foot, height, side, girder))
  return {side,f,t}
}

function landing(b, r, foot, height, side, girder) {
  b.push(0,0,0,side*Math.PI*.5)
  b.box(0,foot-.085,r+.39,r*2+.3,.17,.56,soot)
  const z = r+.64, ladder = side*r*.43
  const l = ladder-.35, right = ladder+.35
  for (const x of [-r,l,right,r]) b.box(x,foot+.49,z,.058,1.04,.062,girder)
  for (const h of [foot+.47,foot+1.01]) {
    b.box((l-r)*.5,h,z,r+l+.05,.07,.08,zinc)
    b.box((r+right)*.5,h,z,r-right+.05,.07,.08,zinc)
  }
  for (const x of [ladder-.25,ladder+.25]) {
    b.beam([x,0,z+.48],[x,foot+.78,z+.10],.065,.075,iron)
    b.box(x,foot+height*.52,r+.26,.065,height*1.05,.06,iron)
    b.box(x,foot+height-.11,r-.16,.07,.08,.87,iron)
    b.box(x,foot-.06,z+.058,.07,.075,.32,iron)
  }
  for (let h = .34; h < foot+height; h += .34) {
    const lower = h<foot, depth = lower ? z+.48-.38*h/(foot+.78) : r+.26
    b.rod([ladder-.25,h,depth],[ladder+.25,h,depth],.034,soot,4,.034,false)
  }
  b.pop()
}

function waterTower(b, u, r, {solid, fine}, id,matte) {
  const coat=towers.get(id) ?? {}
  const height = (1.83+.49*u())*r
  const foot = 3.03 + u()*1.58 + (coat.lift ?? 0)
  const {side,f,t}=trestle(b,u,r,foot,height,fine)
  const tip=cistern(b,u,r,foot,height,fine,coat,matte,id==='Citrus')
  if(id==='Citrus')fine(()=>hardware(b,r,foot,height,tip,f,t))
  const support={tag:'tank',grip:false}
  const deck=foot-.447, span=f*.71+t*.29
  for (const x of [-span,span]) for (const z of [-span,span]) {
    solid(.52,.52,deck,0,x,z,support)
  }
  solid(.328,.328,deck,0,.45,-.36,{...support,r:.164})
  solid(.19,.55,foot,0,side*(r+.932),-r*.43,support)
  solid(r*2+.82,r*2+.3,foot,deck,side*.26,0,{tag:'platform'})
  const disc=(radius,lo,hi)=>solid(2*radius,2*radius,hi,lo,0,0,{r:radius,tag:'tank'})
  const eave=foot+height+.085
  disc(r+.045,foot,eave)
  // Steeper cones need more rings to stay below a walking step. Offset
  // each rim for the player's radius, as on the pitched glass roofs.
  const rings=Math.max(3,Math.ceil((tip-eave)/.232)), step=(tip-eave)/rings
  for (let i=0;i<rings;i++) {
    disc(Math.max(.09,(r+.19)*(1-i/rings)-.316),eave+i*step,eave+(i+1)*step)
  }
  if(id==='Citrus')supports(solid,r,foot,height,f,t)
  return f
}

function stack(b, u, {solid, steam, fine}) {
  const n = 16, h = 6.6+u()*4.2, r = .53+u()*.39
  solid(2.28*r,2.28*r,h+.104,0,0,0,{tag:'stack',r:1.14*r})
  steam(0,h+.106,r*.8,h*.94)
  const brick = { kind:'brick', color:pick(u,[0x86544e,0x73505b,0x804349]) }
  b.box(0,.33,0,2.9*r,.67,2.9*r,iron)
  post(b,0,0,.66,h,r*1.28,brick,n,r)
  post(b,0,0,h-.47,h-.11,r+.115,brick,n,r+.16,true)
  post(b,0,0,h-.12,h+.104,r+.15,soot,n,r+.16)
  for (let i=0;i<n;i++) {
    const a=i*turn/n, c=(i+1)*turn/n
    b.quad(rim(a,h+.104,r+.16),rim(c,h+.104,r+.16),
      rim(c,h+.104,r-.13),rim(a,h+.104,r-.13),soot)
    b.quad(rim(c,h,r-.13),rim(a,h,r-.13),
      rim(a,h+.104,r-.13),rim(c,h+.104,r-.13),black)
    b.tri(rim(a,h,r-.13),rim(c,h,r-.13),[0,h,0],black)
  }
  fine(() => {
    for (const t of [.16,.54,.73,.91,.96]) {
      const ring = r*(1.32-t*.28)+.04
      post(b,0,0,h*t,h*t+.105,ring,iron,n,ring,true)
    }
    for (const x of [-.27,.27]) b.beam([x,0,1.28*r+.25],[x,h+.34,r+.22],.055,.07,iron)
    for (let y=.84; y<h; y+=.38) {
      const z=1.28*r+.25-(.28*r+.03)*y/(h+.34)
      b.rod([-.27,y,z],[.27,y,z],.032,iron,4,.032,false)
    }
  })
}

function wire(b, a, c, sag, steps) {
  let p = a
  for (let i=1; i<=steps; i++) {
    const t=i/steps, q=a.map((x,j)=>x+(c[j]-x)*t)
    q[1] -= 4*t*(1-t)*sag
    b.rod(p,q,.027,black,3,.027,false)
    p=q
  }
}

function aerial(b, u, w, d) {
  const h=1.94+u()*1.28, x=.39*w, z=-d*.31
  post(b,x,z,0,h,.055,soot,5,.03,true)
  post(b,-x,z,0,h*.47,.045,iron,4,.045,true)
  wire(b,[x,h-.71,z],[-x,h*.45,z],.62,7)
  for (const s of [-1,1]) b.box(s*x,.09,z,.29,.19,.27,iron)

  // Swept TV antenna elements, leaning a little out of plumb.
  b.push(x,h-.12,z,u()-.15)
  b.beam([-.84,.06,0],[1.12,-.08,0],.055,.06,zinc)
  for (let i=0; i<5; i++) {
    const span = .84-i*.14, s = i*.41-.81
    b.rod([s,-s*.07,span],[s,-s*.07,-span],.026,i===0?flash:zinc,4,.026,false)
  }
  b.pop()
}

function bulkhead(b, u, r, w, d, {solid, fine}) {
  const h = 2.62+u()*1.24, z=d*.5, x=w*.5
  solid(w+.24,d+.24,h+.16)
  const wall = u()<.45 ? {kind:'brick',color:r.color} :
    {kind:'sand',color:pick(u,[0x99746a,0x726876,0x77616a,0x816468])}
  b.box(0,h*.5,0,w,h,d,wall)
  b.box(0,.17,0,w+.18,.36,d+.18,soot)
  b.box(0,h,0,w+.28,.225,d+.28,iron)
  b.box(0,h+.13,0,w+.36,.06,d+.36,zinc)
  plate(b,.27,h+.115,z+.209,w*.32,.065,flash)
  const door = -x+.96, vent = x-.97
  b.box(door,1.33,z+.052,1.24,2.26,.14,black)
  const enamel = {kind:'paint',color:[0x33565c,0x754648,0x465168,0x605565][r.seed%4]}
  plate(b,door,.22,z+.17,1.06,2.13,enamel)
  plate(b,door,.23,z+.205,1.06,.19,soot)
  plate(b,door,1.515,z+.205,.714,.62,black)
  plate(b,vent,h-1.09,z+.09,1.1,.73,black)
  fine(() => {
    for (const y of [.52,1.82]) plate(b,door-.515,y,z+.21,.113,.147,zinc)
    b.push(0,0,0,Math.PI)
    plate(b,0,h-1.19,z+.067,1.37,.83,iron)
    for (let j=0;j<6;j++) plate(b,0,h-1.12+j*.114,z+.105,1.26,.044,black)
    post(b,x-.31,z+.113,0,h-.17,.072,soot,6,.072,true)
    b.pop()
  })
  if (r.near || r.seed%2 === 0) {
    b.box(door,.106,z+.28,1.39,.23,.62,iron)
    b.box(door+.36,1.04,z+.24,.15,.09,.11,zinc)
    b.box(door,2.43,z+.20,1.54,.105,.42,soot)
    const lit = u()<.28
    plate(b,door,1.58,z+.241,.58,.49,
      lit?{color:0xffbb91,glow:-1.24}:{kind:'glass',color:0x827f99})
    for (let i=0; i<5; i++) plate(b,vent,h-1+i*.126,z+.14,1.08,.05,soot)
    for (const s of [-1,1]) {
      b.push(s*x,0,0,s*Math.PI*.5)
      plate(b,0,h-1.43,.075,d*.52,.92,soot)
      for (let j=-1; j<=1; j++) {
        plate(b,j*d*.153,h-1.35,.127,d*.13,.77,{kind:'glass',color:j?0x554f69:0x75667a})
      }
      b.pop()
    }
    if (u()<.53) {
      b.push(0,h+.14,0)
      aerial(b,u,w,d)
      b.pop()
    }
  } else {
    plate(b,door,1.58,z+.241,.58,.49,{kind:'glass',color:0x566475})
    b.box(door+.38,1.04,z+.24,.15,.09,.11,zinc)
    for (let j=0;j<5;j++) plate(b,vent,h-1+j*.126,z+.14,1.08,.05,soot)
    if (u()<.5) {
      b.box(0,h+.46,0,w*.46,.65,d*.55,soot)
      b.box(0,h+.81,0,w*.49,.08,d*.57,iron)
      solid(w*.47,d*.56,h+.85,h+.16)
    }
  }
}

function monitor(b, u, low, w, d, {solid}) {
  const z=d*.5, x=w*.5, sill=low ? .55 : 1.14, rise=low ? .84 : 1.12
  // A runner can step up 23.5 cm. Tuck the upper courses in from the
  // drawn slope to account for contact at the edge of the runner's feet.
  const steps=low ? 4 : 5
  let base=0
  for (let i=0;i<steps;i++) {
    const width=i===0 ? d : Math.max(.09,d*(1-i/steps)-.6)
    const top=sill+.21+i*(rise-.198)/(steps-1)
    solid(w,width,top,base)
    base=top
  }
  const frame = pick(u,[iron,soot,rust]), bays=Math.floor(w/1.16)
  const glass = pick(u,[0x574d65,0x717186,0x466978,0x7e677b])
  const lit = u()<.24
  b.box(0,sill*.5,0,w,sill,d,frame)
  // Sloped glass in a standing seam frame. Group lit panes in one bay.
  for (const s of [-1,1]) {
    b.push(0,0,0,s===1?0:Math.PI)
    b.tri([x,sill,z],[x,sill,-z],[x,sill+rise,0],frame)
    b.quad([-x,sill,z],[x,sill,z],[x,sill+rise,0],[-x,sill+rise,0],frame)
    b.box(0,sill+.067,z,w+.14,.125,.13,soot)
    for (let i=0; i<bays; i++) {
      const l = i*w/bays-x+.067, r=(i+1)*w/bays-x-.067
      const color = lit && i<3 ? {color:0xecac8d,glow:-.88} :
        {kind:'glass',color:glass,ao:.76+u()*.27}
      b.quad([l,sill+.10,z],[r,sill+.1,z],[r,sill+rise,.14],[l,sill+rise,.14],color)
      if (u()<.25) {
        const gleam={kind:'glass',color:lit?0xd2a393:0x9296ac}
        b.quad([l,sill+.178,z],[l+.156,sill+.178,z],
          [r,sill+rise*.74+.127,z*.26+.10],[r-.16,sill+rise*.74+.127,z*.26+.10],gleam)
      }
      if (!low) {
        plate(b,(l+r)*.5,.36,z+.065,r-l,.54,color)
        plate(b,(l+r)*.5,.535,z+.112,r-l,.046,frame)
      }
    }
    b.pop()
  }
  b.box(0,sill+rise,0,w+.14,.116,.26,zinc)
  b.box(x*.47,sill+rise+.025,0,w*.27,.14,.28,flash)
}

import { machinery } from './tanks/machinery.js'

function plant(b, u, w, d, variant, {solid, fine}, id) {
  const h=.93+u()*.66
  solid(w+.12,d+.12,h+.355)
  machinery(b,w,d,h,variant,Math.floor(u()*4),fine,id)
}

function flues(b, u, r, {solid, steam, fine}) {
  const h = r.low ? .92 : 1.18 + .92*u()
  if (r.use==='home' || u()<.55) {
    solid(1.73,.81,h+.54)
    b.box(0,h*.5,0,1.57,h,.74,{kind:'brick',color:r.color})
    b.box(0,h,0,1.8,.17,.89,soot)
    const clay = {kind:'ceramic',color:pick(u,[0x9a5849,0x9e6651,0xaa7b6d])}
    for (const x of [-.54,0,.54]) post(b,x,0,h+.08,h+.46,.22,clay,7,.18,true)
    fine(() => {
      for (const x of [-.54,0,.54]) {
        post(b,x,0,h+.42,h+.52,.205,clay,7,.205,true)
        post(b,x,0,h+.51,h+.55,.132,black,7,.132,true)
      }
    })
  } else {
    solid(1.76,.78,h+.61)
    if (['Cooperage','Launch','Carbon','Turner','Citrus','Bandshell','Flour'].includes(r.id)) {
      steam(.444,h+.42,.265,3.64)
    }
    b.box(0,.16,0,1.77,.33,.82,iron)
    for (const s of [-1,1]) {
      const x=.444*s, y=h+.26*s, n=8
      post(b,x,0,.32,y,.243,zinc,n)
      post(b,x,0,.316,.42,.302,soot,n,.294,true)
      post(b,x,0,y-.08,y+.17,.245,black,n)
      post(b,x,0,y+.16,y+.37,.397,zinc,n,.124,true)
    }
  }
}

function tarPaper(b,w,d,seed) {
  const u=rng(seed)
  const selvedge={kind:'tar',color:0x665562}
  const field={kind:'tar',color:0x494557}
  const x=(u()-.5)*w*.48, z=(u()<.5?-1:1)*d*.29
  const dx=.65+w*.119, dz=.42+d*.174
  const sheet=(cx,y,cz,s,t,color)=>b.quad(
    [cx-s,y,cz+t],[cx+s,y,cz+t],[cx+s,y,cz-t],[cx-s,y,cz-t],color)
  sheet(x,.031,z,dx,dz,field)
  sheet(x+dx-.094,.063,z,.042,dz,selvedge)
  sheet(x-dx,.063,z,.04,dz,black)
  sheet(x,.064,z+dz,dx-.147,.064,black)
  for (let i=0;i<7;i++) {
    const h=z+(i/3-1)*dz, t=.1+u()*.27
    b.tri([x-dx,.095,h-.061],[x-dx+t,.095,h],[x-dx,.095,h-.186],black)
  }
}

// Axis-aligned reservations leave the cornice and billboard supports clear.
// Place the large silhouettes first and leave a run of quiet roof opposite.
export function tanks(b, r, ctx, pending, matte) {
  const u = rng(r.seed ^ 0xc485a), items = []
  const factory = r.use==='yard' || r.use==='mill'
  const left = -r.w*.5 + (r.board==='-x'?4.1:1), right = r.w*.5 - (r.board==='+x'?4.1:1)
  const back = -r.d*.5 + (r.board==='-z'?4.1:1), front = r.d*.5 - (r.board==='+z'?4.1:1)
  const yaw = Math.round(Math.atan2(-r.x,-r.z)/(Math.PI*.5))*Math.PI*.5
  const rotate = Math.abs(Math.sin(yaw))>.5
  const W=rotate?front-back:right-left, D=rotate?right-left:front-back
  const side = u()<.5 ? -1 : 1, end = u()<.5 ? -1 : 1
  if (r.id==='Citrus') {
    items.push({x:5,z:0,w:7.2,d:7.6})
    halfCourt(b,r,ctx)
  }
  if (r.id==='The sparrows') {
    items.push({x:-5,z:-2,w:2,d:2.4})
    chess(b,r,ctx)
  }
  const fit = (w,d,draw) => {
    if (w>W || d>D) return
    const halfW = (rotate?d:w)*.5, halfD = (rotate?w:d)*.5
    const spanX = (right-left)*.5-halfW, spanZ = (front-back)*.5-halfD
    for (let i=0;i<12;i++) {
      const x=(left+right)*.5 + side*(i%3===2?-1:1)*spanX*(.2+.8*u())
      const z=(front+back)*.5 + end*(i%2?-1:1)*spanZ*(.34+.66*u())
      if (items.some(v=>Math.abs(v.x-x)<v.w+halfW+.33 && Math.abs(v.z-z)<v.d+halfD+.33)) continue
      items.push({x,z,w:halfW,d:halfD})
      b.push(x,r.top,z,yaw)
      // The draw call is local to a rotated lot. Collision lives in the
      // city frame, with all roof objects aligned to a cardinal direction.
      const c=Math.cos(yaw), s=Math.sin(yaw)
      const site={
        solid(width,depth,top,base=0,dx=0,dz=0,options={tag:'prop'}) {
          items.at(-1).height ??= top
          ctx?.solid(r.x+x+c*dx+s*dz,r.top+(top+base)*.5,r.z+z+c*dz-s*dx,
            rotate?depth:width,top-base,rotate?width:depth,options)
        },
        steam(offset,h,radius,height) {
          if (ctx) (ctx.plumes ??= []).push([
            r.x+x+offset*c,r.top+h,r.z+z-offset*s,radius,height
          ])
        },
        // Fine shapes replay at the end of the block's draw range. Keep
        // their random seeds independent of the layout and register all
        // collision before this pass so both distance levels agree.
        fine(fn) {
          if (!pending) return fn()
          pending.push(() => {
            b.push(x,r.top,z,yaw)
            fn()
            b.pop()
          })
        }
      }
      if (w>=4.89 && d>=2.94 && factory) {
        const seed=r.seed+items.length*6241
        site.fine(()=>tarPaper(b,w,d,seed))
      }
      draw(site)
      b.pop()
      return true
    }
  }

  if (r.tank && !r.low) {
    const rad = Math.min(1.69+u()*.57,(W-2.30)*.5,(D-.58)/2.3)
    if (rad>1.24) fit(rad*2+2.30,rad*2.3+.58,site=>{
      const base=items.at(-1)
      const {x,z}=base
      matte?.push(x,r.top,z,yaw)
      base.footprint=waterTower(b,u,rad,site,r.id,matte)
      matte?.pop()
    })
  }
  if (r.stack && !r.low) fit(3,3,site=>stack(b,u,site))

  const special = crown(b,r,W,D,fit) || quay(b,r,fit) || residence(b,r,fit)
  yard(b,r,fit)
  if (!special && factory && u()<.67) {
    const w=Math.min(6+u()*6,W-.45), d=Math.min(2.65+u()*2,D-.2)
    fit(w+.22,d+.2,site=>monitor(b,u,r.low,w,d,site))
  } else if (!special && !r.low && u()<(items.length ? .49 : .86)) {
    const w=Math.min(3.69+u()*2.95,W-.48), d=Math.min(3.21+u()*1.64,D-1)
    fit(w+.47,d+.99,site=>bulkhead(b,u,r,w,d,site))
  }
  if (!items.length || u()<(factory ? .77 : .39)) {
    const w=2.54+u()*1.68, d=1.5+u()*.82
    fit(w+.21,d+.2,site=>plant(b,u,w,d,r.seed%7,site,r.id))
  }
  if (!items.length || u()<(r.use==='home' ? .87 : .54)) fit(1.92,1,site=>flues(b,u,r,site))
  television(b,r,fit)
  if (r.id==='Flour') radioCabin(b,r,ctx)
  everyday(b,r,ctx,items,pending)
  care(b,r,ctx,items,pending)
}
