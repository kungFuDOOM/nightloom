import { signs, iron, ink, steel, blue, oxide, lip, nut, bolt } from './parts.js'

function girder(b, x, y, z, l, h, w, yaw, color = steel) {
  b.push(x,y,z,yaw)
  b.box(0,0,0, l,h*.89,.027, color)
  b.box(0,.46*h,0, l,h*.10,w, blue)
  b.box(0,-.46*h,0, l,h*.10,w, steel)
  for (const s of signs) {
    b.box(0,.354*h,s*.0165, l,.10*h,.01, ink)
    b.box(0,-.465*h,s*w*.50, l,.012,.009, nut)
  }
  b.pop()
}

// Bitumen boots, sole plates, exposed anchors and welded stiffeners.
function foot(b, coat, rng) {
  b.box(0,.028,0, .724,.064,.703, {kind:'tar',color:0x302b38}, .018)
  b.box(0,.107,0, .592,.164,.574, {kind:'stone',color:0x74636a})
  b.box(0,.187,0, .561,.048,.551, {kind:'stone',color:0x977d76})
  b.box(0,.224,0, .468,.042,.466, ink)
  b.box(0,.247,0, .475,.025,.474, oxide)
  for (let i = 0; i < 4; i++) {
    b.push(0,0,0,i*Math.PI/2)
    b.rod([.172,.259,.172], [.172,.303,.172], .042, nut, 6)
    b.rod([.172,.293,.172], [.172,.326,.172], .021, ink, 6)
    for (const s of signs) b.tri([s*.009,.26,.21],[s*.009,.26,.093],[s*.009,.495,.093], coat)
    b.quad([-.009,.26,.21],[.009,.26,.21],[.009,.495,.093],[-.009,.495,.093], steel)
    const x = .24*rng()-.12
    b.tri([x,.165,.289],[x+.066,.173,.289],[x+.05,.11,.289], 0x574956)
    b.pop()
  }
}

function column(b, height, round, rng) {
  const coat = round ? iron(0x596879) : steel
  foot(b,coat,rng)
  if (round) {
    b.rod([0,.256,0],[0,height,0], .125, coat, 12)
    for (const y of [.5, 2.48, height-.22]) b.rod([0,y,0],[0,y+.093,0],.146, ink, 12)
  } else {
    b.box(0,(height+.253)/2,0, .04,height-.253,.202, ink)
    for (const s of signs) {
      b.push(0,0,0,s<0?Math.PI:0)
      b.box(0,(height+.253)/2,.101, .212,height-.253,.025, coat)
      b.box(-.098,1.41,.114, .014,2.28,.009, blue)
      b.box(0,.45,.117, .225,.221,.015, iron(0x5d4950))
      for (const x of [-.071,.071]) bolt(b,x,.46,.124,.023)
      // Flakes cluster at seams in the paint and at the foot of each post.
      for (let i=0;i<17;i++) {
        const x = (rng()-.5)*.19, y = .56+rng()**2*1.76
        const w = .006+rng()**3*.034, h = .012+rng()**2*.122
        b.quad([x,y,.116],[x+w,y+.012,.116],[x+.59*w,y+h,.116],
          [x-.27*w,y+h*.75,.116],i%3?oxide:lip)
      }
      b.pop()
    }
  }
  b.box(0,height-.026,0,.338,.062,.336, ink)
}

function truss(b, s, lo, hi, round) {
  const half = (lo+hi)/2
  const face = round ? .161 : .122
  girder(b,0,lo,0, s*2-.18,.103,.105,0,ink)
  for (const k of signs) {
    const z = k*.042
    const a = [-k*(s-.09),lo,z], d = [k*(s-.09),hi,z]
    b.beam(a,d,.093,.049, k>0?steel:iron(0x554959),[0,0,1])
    b.beam([a[0],lo+.038,z+.014],[d[0],hi+.038,z+.014],.012,.063,blue,[0,0,1])
    for (const y of [lo,hi]) {
      const dir = y===lo ? 1 : -1
      const x = k*s
      b.box(x-.075*k,y+.058*dir,face*.5, .393,.21,face-.016,ink)
      b.box(x-.087*k,y+.054*dir,face-.01, .435,.239,.025, steel)
      b.tri([x+.098*k,y+.14*dir,face-.006],[x-.511*k,y+.14*dir,face-.006],
        [x+.098*k,y+.39*dir,face-.006], iron(0x4b4958))
      for (const dx of [.055,-.056,-.23]) bolt(b,x+dx*k,y+.075*dir,face)
      bolt(b,x,y+.235*dir,face-.006)
    }
  }
  b.box(0,half,0,.22,.225,.165,ink)
  for (const s of signs) bolt(b,s*.052,half,.082,.029)
}

function portal(b, s, y) {
  for (const k of signs) {
    const x = k*s
    b.beam([x,.24+y-.85,0],[x-k*.93,y+.11,0],.122,.121, steel,[0,0,1])
    b.tri([x+k*.08,y+.16,.092],[x-k*.66,y+.16,.092],[x+k*.08,y-.41,.092], ink)
    b.box(x-k*.046,y-.585,.119,.303,.252,.024, blue)
    for (const dx of [.039,-.11]) bolt(b,x+dx*k,y-.583,.132)
  }
}

export function frame(ctx, b, cfg, rng) {
  const { x, y, z, s, deck, round } = cfg
  const top = deck-(round ? .28 : .49)
  for (const i of signs) for (const j of signs) {
    b.push(i*s,0,j*s)
    column(b,top,round,rng)
    b.pop()
    ctx.contact(x+i*s,y,z+j*s,.74,.69,.73)
    ctx.box(x+i*s,y+top/2,z+j*s,.32,top,.32)
  }
  // Side braces are high enough for the character's head. A separate shape
  // prevents a high chase camera from rising through the lower chord.
  for (const side of signs) {
    const lo = round ? 2.41 : 2.23
    ctx.box(x+side*s,y+(lo+top)/2,z,.21,top-lo,2*s)
  }
  for (let i=0;i<4;i++) {
    b.push(0,0,0, i*Math.PI/2).push(0,0,s)
    if (i%2) truss(b,s,round?2.51:2.33,top,round)
    else {
      portal(b,s,top)
      girder(b,0,top+.147,0, 2*s+(round ? .42 : 1.38),.294,.228,0)
    }
    if (round && i%2) girder(b,0,top+.135,0,2*s-.23,.271,.18,0)
    if (i%2===0) for (const k of signs) {
      b.box(k*s,top+.14,.067,.024,.26,.108,blue)
      b.box(k*(s-.11),top+.14,.022,.172,.251,.031,ink)
      for (const dy of [.078,.198]) bolt(b,k*(s-.091),top+dy,.037,.028)
    }
    b.pop().pop()
  }
  if (!round) {
    for (let i=-4;i<=4;i++) {
      girder(b,.54*i,deck-.096,0, 5.20,.193,.118,Math.PI/2,i%3===0?oxide:ink)
    }
    for (let j=-16;j<=16;j++) {
      const z = j*.143, w = 2*Math.sqrt(cfg.r**2-z**2)
      b.box(0,deck+.045,z, w,.083,.1435,{kind:'wood',color:j%2?0x61413e:0x513943})
    }
  }
  ctx.contact(x,y,z,3.5,3.5,.26)
}
