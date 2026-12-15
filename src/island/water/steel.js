// The two steel suspension crossings up the East River from the Brooklyn
// Bridge.
//
// The Manhattan Bridge: four riveted steel columns to a tower, braced
// crosswise, carrying an arched portal and ball finials; a deep blue
// double-deck truss; necklace lamps along its four cables.
//
// The Williamsburg Bridge: open lattice towers on splayed legs, cables
// running straight down to the anchorages over side spans that stand on
// their own piers; a very deep truss.
//
// Both placed by their centreline segments fitted to a straight axis (12 m
// and 16 m residual), the near tower 15 m out from where that axis meets
// the shoreline; spans are each bridge's own (448 m and 222 m; 488 m and
// 182 m).
//
// What the two crossings share: the deck's rise and fall
// from street to street, the deck itself on its trusses, the main cables
// with their hangers and lamps, the anchorages, the approach viaducts over
// the streets and a plain landing on the far shore. Each crossing brings
// its own towers.
import {Batch,Solids,Strokes,crossing,sag,traffic,STREET,WATER,granite,ashlar,shadow,asphalt,dark,ink,umber,warm,amber,red} from './kit.js'

const both = [-1,1]
const lerp = (a,b,t) => a+(b-a)*t

// The deck's height along the crossing. Chainage s is 0 at the first tower,
// main at the second; anchorages stand side metres beyond each; the deck
// meets the street at the ends of its approaches.
export function profile({main,side,ends,tower,middle,anchor,far=STREET}) {
  const a0 = -side[0], a1 = main+side[1]
  return s => {
    if (s <= ends[0]) return STREET
    if (s < a0) return lerp(STREET,anchor,(s-ends[0])/(a0-ends[0]))
    if (s < 0) return lerp(anchor,tower,(s-a0)/side[0])
    if (s <= main) { const u = 2*s/main-1; return tower+(middle-tower)*(1-u*u) }
    if (s < a1) return lerp(tower,anchor,(s-main)/side[1])
    if (s < ends[1]) return lerp(anchor,far,(s-a1)/(ends[1]-a1))
    return far
  }
}

// spec: {name, origin [x,z] of the first tower, dir, main, side [m, far],
//   ends [street s, far landing s], deck {width, depth, tower, middle,
//   anchor, colour, rail}, cables [{across, saddle, low, sideLow}],
//   pitch (hangers), stays (count per fan, or 0), tower(b, far, solids,
//   strokes, f, s, spec), land(s): true where the approach runs over land}
export function suspension(spec) {
  const f = crossing(spec.origin,spec.dir)
  const {main,side,ends,deck} = spec
  const y = profile({main,side,ends,tower:deck.tower,middle:deck.middle,anchor:deck.anchor})
  const near = new Batch(), far = new Batch(), solids = new Solids(), strokes = new Strokes()
  const at = (x,h,s) => f.world(x,h,s)
  near.push(f.frame)
  far.push(f.frame)
  const half = deck.width/2, a0 = -side[0], a1 = main+side[1]
  const steel = deck.colour, rail = deck.rail ?? 0xb18e81

  // The deck in short runs that follow its curve, with its stiffening
  // trusses, lamp posts and rails; one collision ramp per run.
  const run = 12
  const n = Math.ceil((ends[1]-ends[0])/run)
  for (let i = 0; i < n; i++) {
    const s = ends[0]+(ends[1]-ends[0])*i/n, t = ends[0]+(ends[1]-ends[0])*(i+1)/n
    const ys = y(s), yt = y(t), m = (s+t)/2
    const over = m > a0-4 && m < a1+4
    near.beam([0,ys-.5,s-.03],[0,yt-.5,t+.03],deck.width,1,asphalt)
    if (over) {
      for (const k of both) {
        near.beam([k*(half-.3),ys-deck.depth/2,s],[k*(half-.3),yt-deck.depth/2,t],.6,deck.depth,{color:steel,kind:'iron'})
        near.beam([k*(half-.3),ys-deck.depth+.3,s],[k*(half-.3),yt-deck.depth+.3,t],1.1,.6,dark)
      }
      near.beam([0,ys-deck.depth+.2,s],[0,yt-deck.depth+.2,t],deck.width-1.4,.3,{color:0x3a3246,kind:'iron',ao:.7})
    } else {
      // Over the streets: a parapet each side and stone below.
      for (const k of both) near.beam([k*(half-.35),ys+.55,s],[k*(half-.35),yt+.55,t],.7,1.1,granite)
    }
    // The deck collides as deep as it is drawn: over the water down to the
    // trusses' floor, over the streets to the stone, with its parapets.
    const deep = over ? deck.depth-.05 : 1.2
    solids.beam(f,[0,ys-deep/2,s],[0,yt-deep/2,t],deck.width,deep)
    if (!over) for (const k of both) solids.beam(f,[k*(half-.35),ys+.55,s],[k*(half-.35),yt+.55,t],.7,1.1)
    // Truss lattice drawn as ink strokes along the span.
    if (over) for (const k of both) {
      const x = k*(half-.25)
      strokes.line(at(x,ys-deck.depth+.4,s),at(x,lerp(ys,yt,.5)-.3,m),.32,ink,1)
      strokes.line(at(x,lerp(ys,yt,.5)-.3,m),at(x,yt-deck.depth+.4,t),.32,0x5a4251,1)
    }
    // Rails and lamp posts with their lamps.
    for (const k of both) strokes.line(at(k*(half-.15),ys+1.15,s),at(k*(half-.15),yt+1.15,t),.12,rail,.9)
    if (i%3 === 0) for (const k of both) {
      const x = k*(half-.4)
      strokes.line(at(x,ys,s),at(x,ys+6.2,s),.16,ink)
      strokes.line(at(x,ys+6.2,s),at(x-k*1.6,ys+6.6,s),.12,ink)
      strokes.bulb(at(x-k*1.6,ys+6.4,s),.3,i%7 ? amber : 0xffe0b6,.9)
    }
  }
  far.beam([0,y(ends[0])-1,ends[0]],[0,y(a0)-1,a0],deck.width,2,asphalt)
  for (const [s,t] of [[a0,0],[0,main/4],[main/4,main/2],[main/2,3*main/4],[3*main/4,main],[main,a1]])
    far.beam([0,y(s)-deck.depth/2,s],[0,y(t)-deck.depth/2,t],deck.width,deck.depth,{color:steel,kind:'iron'})
  far.beam([0,y(a1)-1,a1],[0,y(ends[1])-1,ends[1]],deck.width,2,asphalt)

  // Main cables: saddle to saddle over the river, saddle to anchorage each
  // side; hangers down to the deck; a necklace of lamps; held for swings.
  for (const c of spec.cables) for (const k of both) {
    const xs = k*c.across, xm = k*(c.mid ?? c.across)
    const top = c.saddle
    const curve = sag([xs,top,0],[xs,top,main],c.low,.5)
    const across = t => xs+(xm-xs)*(1-(2*t-1)**2)
    const spans = [
      {from:[xs,c.anchor,a0],to:[xs,top,0],dip:c.sideDip,steps:10},
      {fn:t => { const p = curve(t); p[0] = across(t); return p },steps:24},
      {from:[xs,top,main],to:[xs,c.anchor,a1],dip:c.sideDip,steps:10}
    ]
    for (const sp of spans) {
      const fn = sp.fn ?? (t => [sp.from[0],lerp(sp.from[1],sp.to[1],t)-sp.dip*4*t*(1-t),lerp(sp.from[2],sp.to[2],t)])
      let prev = fn(0)
      for (let i = 1; i <= sp.steps; i++) {
        const p = fn(i/sp.steps)
        strokes.line(at(...prev),at(...p),c.width,0x9f6660,1,.5,0xc88974)
        // Thin, high, held: a grip to swing from and a line to run up.
        solids.beam(f,[prev[0],prev[1]-c.width/2,prev[2]],[p[0],p[1]-c.width/2,p[2]],Math.max(.6,c.width),Math.max(.6,c.width),{tag:'bridge'})
        prev = p
      }
      // The necklace: lamps strung along the cable a few metres apart.
      if (c.lamps) {
        const count = Math.round(Math.hypot(...fn(0).map((v,j) => v-fn(1)[j]))/16)
        for (let i = 1; i < count; i++) { const p = fn(i/count); strokes.bulb(at(p[0],p[1]+.35,p[2]),.22,warm,.95) }
      }
    }
    // Hangers: straight down from the cable to the deck edge.
    const pitch = spec.pitch ?? 7.6
    for (let s = pitch; s < main; s += pitch) {
      const p = curve(s/main), deckY = y(s)
      const ax = across(s/main)
      if (p[1]-deckY < 1) continue
      strokes.line(at(ax,p[1],s),at(k*Math.min(half-.2,Math.abs(ax)),deckY+.5,s),.07,0x302339,.8)
    }
    if (spec.sideHangers !== false) for (const [from,to] of [[a0,0],[main,a1]]) for (let s = from+pitch; s < to; s += pitch) {
      const t = (s-from)/(to-from)
      const yA = from === a0 ? lerp(c.anchor,top,t) : lerp(top,c.anchor,t)
      const yc = yA-c.sideDip*4*t*(1-t)
      if (yc-y(s) < 1.5) continue
      strokes.line(at(xs,yc,s),at(k*Math.min(half-.2,Math.abs(xs)),y(s)+.5,s),.07,0x302339,.8)
    }
    // Diagonal stays fanning from the saddles down to the deck.
    if (spec.stays) for (const [pole,dirs] of [[0,[-1,1]],[main,[-1,1]]]) for (const sgn of dirs) {
      for (let j = 0; j < spec.stays; j++) {
        const s = pole+sgn*(24+j*10.5)
        if (s < a0+20 || s > a1-20) continue
        strokes.line(at(xs,top-1.4-j*.5,pole+sgn*2.6),at(k*Math.min(half-.2,Math.abs(xs)),y(s)+.8,s),.09,j%3 ? 0x302037 : 0xe89978,.75)
      }
    }
  }

  // Anchorages: rusticated granite blocks, the cables vanishing into them.
  // The deck runs over the block between two high side walls.
  for (const s of [a0,a1]) {
    const len = spec.anchorLength ?? 36, w = deck.width+8
    const under = Math.min(y(s-len/2),y(s+len/2))-1.1, yTop = Math.max(y(s-len/2),y(s+len/2))+3
    const base = s === a0 && spec.land(s) ? STREET : WATER-1
    const h = under-base
    near.box(0,base+h/2,s,w,h,len,granite)
    far.box(0,base+h/2,s,w,h,len,granite)
    solids.box(f,0,base+h/2,s,w,h,len,{tag:'building'})
    for (const k of both) {
      const x = k*(deck.width/2+2), hw = yTop-under
      near.box(x,under+hw/2,s,4,hw,len,granite)
      near.box(x,yTop-1.6,s,5.2,.9,len+1.2,umber)
      near.box(x,yTop+.2,s,4.6,.8,len+.6,ashlar)
      solids.box(f,x,under+hw/2+.5,s,4,hw+1,len,{tag:'building'})
      for (const e of [-1,0,1]) near.box(k*(w/2+.05),base+(yTop-base)*.42,s+e*len*.3,.3,(yTop-base)*.5,len*.18,shadow)
    }
  }

  // Approach viaducts over the land: stone piers and arches under the deck.
  for (const [from,to] of [[ends[0],a0-20],[a1+20,ends[1]]]) {
    const step = 28
    for (let s = from+step; s < to-4; s += step) {
      const top = y(s)-1
      const base = spec.land(s) ? STREET : WATER-1
      if (top-base < 2) continue
      near.box(0,(top+base)/2,s,deck.width-1,top-base,4.6,granite)
      solids.box(f,0,(top+base)/2,s,deck.width-1,top-base,4.6,{tag:'building'})
      // The arch to the next pier, where there is room for one.
      const t = s+step, crown = Math.min(top,y(t)-1)-1.2
      if (crown-base > 7) {
        const spring = base+(crown-base)*.55, mid = (s+t)/2, span = step-4.6
        for (const k of both) {
          for (let i = 0; i < 8; i++) {
            const a = Math.PI*i/8, b = Math.PI*(i+1)/8
            const pa = [k*(deck.width/2-.5),spring+Math.sin(a)*(crown-spring),mid-Math.cos(a)*span/2]
            const pb = [k*(deck.width/2-.5),spring+Math.sin(b)*(crown-spring),mid-Math.cos(b)*span/2]
            near.quad(pa,pb,[pb[0],top,pb[2]],[pa[0],top,pa[2]],granite)
          }
          near.quad([k*(deck.width/2-.5),crown,mid],[k*(deck.width/2-.5),top,mid],[k*(deck.width/2-.5),top,mid+.01],
            [k*(deck.width/2-.5),crown,mid+.01],shadow)
        }
      }
    }
  }

  // The far shore: a plain landing at street height with a lit quay edge.
  if (spec.landing) {
    const {s,size} = spec.landing
    near.box(0,(STREET+WATER-2)/2,s+size/2-10,size,STREET-WATER+2,size,{color:0x6d5a62,kind:'stone'})
    near.box(0,STREET+.02,s+size/2-10,size-6,.06,size-6,{color:0x4a4152,kind:'asphalt',ao:.8})
    far.box(0,(STREET+WATER-2)/2,s+size/2-10,size,STREET-WATER+2,size,{color:0x6d5a62,kind:'stone'})
    solids.box(f,0,(STREET+WATER-2)/2,s+size/2-10,size,STREET-WATER+2,size,{tag:'pier'})
    for (let j = 0; j < 10; j++) for (const k of both)
      strokes.bulb(at(k*(size/2-1),STREET+4,s-10+size*j/10),.35,amber,.8)
  }

  spec.tower(near,far,solids,strokes,f,0,spec,y)
  spec.tower(near,far,solids,strokes,f,main,spec,y)
  spec.extra?.(near,far,solids,strokes,f,y)
  traffic(strokes,f,y,[[ends[0],a0],[a0,0],[0,main,deck.middle-deck.tower],[main,a1],[a1,ends[1]]],{lane:half*.45})
  // Aircraft warning lamps on the tower tops.
  if (spec.beacon) for (const s of [0,main]) for (const k of both) strokes.bulb(at(k*spec.beacon[0],spec.beacon[1],s),.5,red,1,s*.01+k)
  near.pop()
  far.pop()
  return {name:spec.name,frame:f,near,far,solids:solids.list,strokes:strokes.list,y,
    centre:f.world(0,0,main/2),reach:Math.max(main,(ends[1]-ends[0])/2)}
}


function columns(near,far,solids,f,s,{xs,base,top,w,d,colour,deck}) {
  const paint = {color:colour,kind:'iron'}
  for (const x of xs) {
    // A slight taper toward the top.
    near.beam([x,base,s],[x*.985,top,s],w,d,paint)
    far.beam([x,base,s],[x*.985,top,s],w,d,paint)
    solids.box(f,x,(base+top)/2,s,w,top-base,d,{tag:'building'})
  }
  // The masonry pier the columns stand on.
  const span = Math.max(...xs)-Math.min(...xs)+w+4
  near.box(0,(WATER-2+base)/2,s,span,base-WATER+2,d+8,{color:0x87675e,kind:'stone'})
  far.box(0,(WATER-2+base)/2,s,span,base-WATER+2,d+8,{color:0x87675e,kind:'stone'})
  solids.box(f,0,(WATER-2+base)/2,s,span,base-WATER+2,d+8,{tag:'building'})
  return paint
}

function manhattanTower(near,far,solids,strokes,f,s,spec,y) {
  const deck = y(s), top = 80, base = deck-10
  const xs = [-17,-6,6,17], w = 3.4, d = 5.5
  const paint = columns(near,far,solids,f,s,{xs,base,top,w,d,colour:0x6f86a0,deck})
  const trim = {color:0x8aa0b6,kind:'iron'}
  // Struts at the deck, part way up and under the portal.
  for (const h of [deck+1,deck+24,top-14]) {
    near.box(0,h,s,34+w,2.2,d*.8,paint)
    solids.box(f,0,h,s,34+w,2.2,d*.8,{tag:'bridge'})
  }
  // Crosswise bracing between the columns, as riveted members.
  for (const [a,b] of [[-17,-6],[6,17],[-6,6]]) for (const [h0,h1] of [[deck+1,deck+24],[deck+24,top-14]]) {
    near.beam([a,h0,s],[b,h1,s],.9,.9,{color:0x5d728b,kind:'iron'})
    near.beam([b,h0,s],[a,h1,s],.9,.9,{color:0x5d728b,kind:'iron'})
  }
  // The portal: a deep frieze over the columns with an arched opening,
  // a cornice and a ball finial on each outer column.
  const p0 = top-14, p1 = top
  for (const e of both) {
    const z = s+e*(d*.4)
    const steps = 10
    for (let i = 0; i < steps; i++) {
      const a = Math.PI*i/steps, b = Math.PI*(i+1)/steps
      const pa = [-6*Math.cos(a)*e,p0+1+Math.sin(a)*6,z], pb = [-6*Math.cos(b)*e,p0+1+Math.sin(b)*6,z]
      near.quad(pa,pb,[pb[0],p1-2,z],[pa[0],p1-2,z],trim)
    }
  }
  near.box(0,p1-1,s,36+w,2.4,d+.8,paint)
  near.box(0,p1+.3,s,37+w,.6,d+1.4,trim)
  far.box(0,p1-3,s,34+w,6,d,paint)
  solids.box(f,0,p1-1,s,36+w,2.4,d+.8,{tag:'building'})
  for (const x of [-17,17]) {
    near.box(x,p1+1.6,s,2.6,2,2.6,trim)
    near.sphere(x,p1+3.8,s,1.5,1.5,1.5,trim,10,6)
    strokes.bulb(f.world(x,p1+5.6,s),.45,0xff5a3a,1,s*.02+x)
  }
  // Floodlights up the columns.
  for (const x of xs) for (const e of both) strokes.bulb(f.world(x,deck+2,s+e*(d/2+1.5)),.3,warm,.6)
}

function williamsburgTower(near,far,solids,strokes,f,s,spec,y) {
  const deck = y(s), top = 80, base = deck-12
  const rust = {color:0x8c5f58,kind:'iron'}, light = {color:0xa8776a,kind:'iron'}
  // Each leg is an open frame of four corner posts, splayed in at the top.
  const legs = [-19,19]
  for (const x of legs) {
    const spread = (h,k) => [x+k*(3.2-1.6*(h-base)/(top-base)),h]
    for (const kx of both) for (const kz of both) {
      const [xa,ha] = spread(base,kx), [xb,hb] = spread(top,kx)
      near.beam([xa,ha,s+kz*3.6],[xb,hb,s+kz*2.2],.9,.9,rust)
    }
    far.beam([x,base,s],[x,top,s],5,7,rust)
    solids.box(f,x,(base+top)/2,s,5.2,top-base,6.4,{tag:'building'})
    // Lattice on the faces: crossing diagonals in bays up the leg.
    const bays = 9
    for (let i = 0; i < bays; i++) {
      const h0 = base+(top-base)*i/bays, h1 = base+(top-base)*(i+1)/bays
      const w0 = 3.2-1.6*i/bays, w1 = 3.2-1.6*(i+1)/bays
      const z0 = 3.6-1.4*i/bays, z1 = 3.6-1.4*(i+1)/bays
      for (const kz of both) {
        strokes.line(f.world(x-w0,h0,s+kz*z0),f.world(x+w1,h1,s+kz*z1),.28,ink,1)
        strokes.line(f.world(x+w0,h0,s+kz*z0),f.world(x-w1,h1,s+kz*z1),.28,0x5a4251,1)
      }
      for (const kx of both) {
        strokes.line(f.world(x+kx*w0,h0,s-z0),f.world(x+kx*w1,h1,s+z1),.24,ink,1)
        strokes.line(f.world(x+kx*w0,h0,s+z0),f.world(x+kx*w1,h1,s-z1),.24,0x5a4251,1)
      }
      near.box(x,h1,s,2*w1+1,.6,2*z1+1,rust)
    }
    near.box(x,top+.6,s,4.6,1.6,6,light)
    strokes.bulb(f.world(x,top+2,s),.45,0xff5a3a,1,s*.02+x)
  }
  // Portal trusses between the legs.
  for (const h of [deck+2,deck+30,top-3]) {
    near.box(0,h,s,38,1.2,2.4,rust)
    near.box(0,h+4,s,38,1,2.2,rust)
    for (let x = -16; x < 16; x += 4) {
      strokes.line(f.world(x,h,s),f.world(x+4,h+4,s),.3,ink)
      strokes.line(f.world(x+4,h,s),f.world(x,h+4,s),.3,0x5a4251)
    }
    solids.box(f,0,h+2,s,38,5,2.4,{tag:'bridge'})
  }
  far.box(0,top-1,s,38,5,2.4,rust)
  // A masonry pier under each leg.
  for (const x of legs) {
    near.box(x,(WATER-2+base)/2,s,10,base-WATER+2,12,{color:0x87675e,kind:'stone'})
    far.box(x,(WATER-2+base)/2,s,10,base-WATER+2,12,{color:0x87675e,kind:'stone'})
    solids.box(f,x,(WATER-2+base)/2,s,10,base-WATER+2,12,{tag:'building'})
  }
  for (const x of legs) for (const e of both) strokes.bulb(f.world(x,deck+2,s+e*6),.3,warm,.6)
}

// The Manhattan Bridge's entrance off the Bowery: a granite triumphal arch
// over the roadway between two curving colonnades.
function entrance(near,far,solids,strokes,f,y) {
  const s = -828, g = y(s-12), stone = {color:0xb9a48e,kind:'stone',glow:-.15}, deep = {color:0x7a6860,kind:'stone',ao:.8}
  const half = 20, pier = 9, H = 22, attic = 8
  for (const k of both) {
    const x = k*(half+pier/2)
    near.box(x,g+H/2,s,pier,H,12,stone)
    far.box(x,g+H/2,s,pier,H,12,stone)
    solids.box(f,x,g+H/2,s,pier,H,12,{tag:'building'})
    // Paired columns on the pier faces.
    for (const e of both) for (const dx of [-2.6,2.6]) near.rod([x+dx,g,s+e*6.4],[x+dx,g+H-3,s+e*6.4],.75,stone,10,.68)
    near.box(x,g+H-2.2,s,pier+.8,1.2,13.2,deep)
  }
  // The arch itself, its soffit, and the attic over it.
  for (let i = 0; i < 12; i++) {
    const a = Math.PI*i/12, b = Math.PI*(i+1)/12, r = half, spring = g+H-r*.55
    const pa = [-Math.cos(a)*r,spring+Math.sin(a)*r*.55,0], pb = [-Math.cos(b)*r,spring+Math.sin(b)*r*.55,0]
    for (const e of both) {
      const z = s+e*6
      const q = [[pa[0],pa[1],z],[pb[0],pb[1],z],[pb[0],g+H,z],[pa[0],g+H,z]]
      if (e > 0) near.quad(...q,stone)
      else near.quad(q[1],q[0],q[3],q[2],stone)
    }
    near.quad([pb[0],pb[1],s-6],[pa[0],pa[1],s-6],[pa[0],pa[1],s+6],[pb[0],pb[1],s+6],deep)
  }
  near.box(0,g+H+attic/2,s,2*(half+pier)+1,attic,12.6,stone)
  near.box(0,g+H+attic+.5,s,2*(half+pier)+2,1,13.6,deep)
  far.box(0,g+H+attic/2-2,s,2*(half+pier),attic+4,12,stone)
  solids.box(f,0,g+H+attic/2,s,2*(half+pier)+1,attic,12.6,{tag:'building'})
  // Colonnades curving back from the arch on either side.
  for (const k of both) {
    const cx = k*(half+pier+2), cz = s+26
    for (let i = 0; i <= 14; i++) {
      const a = -Math.PI/2+Math.PI*.55*i/14
      const x = cx+k*Math.cos(a)*26, z = cz+Math.sin(a)*26
      near.rod([x,g,z],[x,g+11,z],.6,stone,8,.52)
      if (i < 14) {
        const b = -Math.PI/2+Math.PI*.55*(i+1)/14
        const x2 = cx+k*Math.cos(b)*26, z2 = cz+Math.sin(b)*26
        near.beam([x,g+11.8,z],[x2,g+11.8,z2],1.8,1.6,stone)
        solids.beam(f,[x,g+11.8,z],[x2,g+11.8,z2],1.8,1.6,{tag:'building'})
      }
      if (i%3 === 0) strokes.bulb(f.world(x,g+10,z),.3,warm,.7)
    }
  }
  for (const k of both) strokes.bulb(f.world(k*half*.6,g+H-2,s+7),.4,warm,.8)
}

// Steel piers under the Williamsburg's side spans.
function sidePiers(near,far,solids,strokes,f,y) {
  for (const s of [-60,-120,488+60,488+120]) {
    const top = y(s)-10, base = WATER-1
    for (const x of [-13,13]) {
      near.beam([x,base,s],[x,top,s],2.2,2.2,{color:0x8c5f58,kind:'iron'})
      solids.box(f,x,(base+top)/2,s,2.2,top-base,2.2,{tag:'building'})
    }
    near.box(0,top,s,30,1.6,2.4,{color:0x8c5f58,kind:'iron'})
  }
}

export const manhattanBridge = () => suspension({
  name:'Manhattan Bridge',
  origin:[-4044.1,1647.5],dir:[-.61516,.7884],
  main:448,side:[222,222],ends:[-839,970],
  land:s => s < -15,
  deck:{width:37,depth:8,tower:22,middle:27,anchor:15,colour:0x5d728b,rail:0x9fb3c6},
  cables:[
    {across:17,saddle:78,low:31,anchor:17,sideDip:4,width:.55,lamps:true},
    {across:6,saddle:78,low:31,anchor:17,sideDip:4,width:.55}
  ],
  pitch:6,stays:0,
  landing:{s:950,size:150},anchorLength:44,
  tower:manhattanTower,extra:entrance
})

export const williamsburg = () => suspension({
  name:'Williamsburg Bridge',
  origin:[-2869.7,2613.3],dir:[.13235,.9912],
  main:488,side:[182,182],ends:[-974,970],
  land:s => s < -15,
  deck:{width:30,depth:10,tower:22,middle:28,anchor:16,colour:0x7a5550,rail:0xc09a88},
  cables:[
    {across:19.8,mid:14.5,saddle:80.5,low:30,anchor:18,sideDip:0,width:.5,lamps:true},
    {across:18.2,mid:13,saddle:80.5,low:30,anchor:18,sideDip:0,width:.5}
  ],
  pitch:7,stays:0,sideHangers:false,
  landing:{s:950,size:150},anchorLength:40,
  tower:williamsburgTower,extra:sidePiers
})
