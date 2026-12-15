import { Matrix4 } from 'three'
import { rng } from '../batch.js'

const metal = (color, ao = 1) => ({ color, kind: 'iron', ao })
const pick = (rand, list) => list[Math.floor(rand() * list.length)]
const finishes = [
  // Pickets, stringers, top rail, edges worn back to older paint.
  [0x262436, 0x333446, 0x544957, 0x8a5b54],
  [0x1e303c, 0x294350, 0x46606a, 0x749089],
  [0x4a2431, 0x703442, 0x9f4a46, 0xc57457],
  [0x2c2534, 0x442e37, 0x62403f, 0x987363],
  [0x242436, 0x303043, 0x4d485a, 0x676478]
]

// Three smooth faces keep the pickets visible in profile. The tops
// and feet disappear into the rails.
const bar = (b, a, c, r, paint) => b.rod(a, c, r, paint, 3, r, false)

// Grating and stair treads are open channel sections. Looking up from
// the sidewalk, the underside reads as a second, darker grille.
function channel(b, x, u, y, z, v, p, paint) {
  const low = p.plain ? y : y-.033
  b.quad([x,y,z],[x,y,v],[u,y,v],[u,y,z],paint)
  b.quad([x,low,z],[u,low,z],[u,low,v],[x,low,v],p.dark)
  if (!p.plain) b.quad([x,low,v],[u,low,v],[u,y,v],[x,y,v],p.iron)
}

// The outlying tenements use flat strip iron. Leave the broad faces of
// the pickets towards the street and turn the end pickets along the walk.
function picket(b,x,z,w,h,paint,end=false) {
  if (!end) b.quad([x-w,0,z],[x+w,0,z],[x+w,h,z],[x-w,h,z],paint)
  else {
    const a=[x,0,z+w], c=[x,0,z-w], d=[x,h,z-w], e=[x,h,z+w]
    b.quad(a,c,d,e,paint)
    b.quad(c,a,e,d,paint)
  }
}

function flight(b, height, run, p) {
  const x = run / 2, steps = Math.round(height / .255)
  const dx = run / steps, dy = height / steps
  for (let i = 1; i < steps; i++) {
    const l = -x + (i - .49) * dx, r = l + dx * .98, y = i * dy
    channel(b,l,r,y,.71,1.29,p,i % 4 === 0 ? p.cap : p.edge)
    if (p.plain) continue
    b.quad([l,y-.067,.71],[l,y-.067,1.29],[l,y,1.29],[l,y,.71],p.iron)
    b.quad([r,y-.033,1.29],[r,y-.033,.71],[r,y,.71],[r,y,1.29],p.iron)
  }
  for (const z of [.70, 1.30]) {
    b.beam([-x,0,z],[x,height,z],.061,.143,p.iron)
    b.beam([-x,.92,z],[x,height+.92,z],.051,.052,p.cap)
    const gaps = p.plain ? 2 : 3
    for (let i = 0; i <= gaps; i++) {
      const here = run * i / gaps - x, y = height * i / gaps
      bar(b,[here,y,z],[here,y+.93,z],.028,p.dark)
    }
  }
}

function diamond(b, x, z, p) {
  const loop = (dx,dy,dz) => [
    [x,.48+dy,z+dz],[x-dx,.48,z+dz],[x,.48-dy,z+dz],[x+dx,.48,z+dz]
  ]
  const outer = loop(.141,.327,.017), inner = loop(.104,.244,.017)
  const back = loop(.141,.327,-.017), hole = loop(.104,.244,-.017)
  for (let i=0; i<4; i++) {
    const j = (i+1)%4
    b.quad(outer[i],outer[j],inner[j],inner[i],p.iron)
    b.quad(back[j],back[i],hole[i],hole[j],p.dark)
    b.quad(outer[j],outer[i],back[i],back[j],p.cap)
    b.quad(inner[i],inner[j],hole[j],hole[i],p.dark)
  }
}

function handrail(b, width, y, z, p) {
  const w = width/2
  // A worn bevel across the outside catches the low sun.
  const section = x => [
    [x,y-.032,z-.035],[x,y-.032,z+.035],[x,y+.014,z+.035],
    [x,y+.032,z+.017],[x,y+.032,z-.035]
  ]
  const l = section(-w), r = section(w)
  const paint = [p.dark,p.cap,p.edge,p.cap,p.iron]
  for (let i=0; i<5; i++) {
    const j = (i+1)%5
    b.quad(l[i],r[i],r[j],l[j],paint[i])
  }
  for (let i=1; i<4; i++) {
    b.tri(l[0],l[i],l[i+1],p.iron)
    b.tri(r[0],r[i+1],r[i],p.iron)
  }
}

function platform(b, width, run, bottom, top, p, rand) {
  const half = width / 2, depth = 1.365, h = p.high
  b.box(0,-.071,depth,width+.12,.16,.08,p.iron)
  b.box(0,-.045,.69,width,.09,.062,p.dark)
  // Two short grated ends leave room for the stairs at the front.
  const slats=p.plain ? 6 : 8, spacing=1.31/slats
  for (let i = 0; i < slats; i++) {
    const z = .025+i*spacing
    const slat = (x,u) => channel(b,x,u,0,z,z+spacing*.733,p,i % 4 === 0 ? p.cap : p.iron)
    if (i < slats/2 || bottom) slat(-half, half)
    else {
      slat(-half,-run/2)
      slat(run/2,half)
    }
  }
  if (!bottom) {
    // Keep the inside walkway clear, with a guard around the stair opening.
    bar(b,[-run/2,.92,.70],[run/2,.92,.70],.033,p.iron)
    bar(b,[-run/2,.48,.70],[run/2,.48,.70],.024,p.dark)
    bar(b,[0,0,.70],[0,.92,.70],.028,p.dark)
    if (top) bar(b,[-run/2,.006,.70],[-run/2,.92,.70],.026,p.dark)
  }

  for (const side of [-1,1]) {
    const x = side*half, bracket = x - side*.19
    // The first landing sits just above the metal canopy. Bolt its end
    // beams directly to the wall where there isn't room for a brace.
    const knee = bottom ? -.304 : -.92
    const braced = !bottom || p.factory
    b.box(x,-.065,.66,.086,.133,1.45,p.iron)
    if (braced) b.beam([bracket,knee,0],[bracket,-.091,depth-.014],.086,.075,p.dark)
    bar(b,[x,p.belt,0],[x,p.belt,depth],.026,p.iron)
    b.box(x,h,.68,.065,.058,1.38,p.cap)
    b.box(x,h/2,depth,.069,h+.055,.066,p.iron)
    if (!p.plain) {
      b.box(bracket,-.098,.643,.085,.13,1.35,p.iron)
      if (braced) b.box(bracket,knee+.06,.042,.17,.24,.085,p.iron)
      // Riveted plates at the two outer corners.
      const u = x-side*.055
      b.box(u,-.065,depth+.04,.201,.164,.04,p.dark)
      for (const v of [-.051,.051]) {
        b.rod([u+v,-.065,depth+.055],[u+v,-.065,depth+.086],.033,p.cap,5,0,false)
      }
    }
    for (let j = 1; j <= 5; j++) {
      const z = j * .224
      if (p.plain) picket(b,x,z,.025,h,p.dark,true)
      else bar(b,[x,-.012,z],[x,h,z],.025,p.dark)
    }
  }
  handrail(b,width+.12,h,depth,p)
  bar(b,[-half,p.belt,depth],[half,p.belt,depth],.026,p.iron)
  const n = Math.ceil(width / p.spacing)
  for (let j = 1; j < n; j++) {
    const x = width*j/n-half
    const paint = rand() < .11 ? p.iron : p.dark
    const w=j % 5 ? .024 : .037
    if (p.plain) picket(b,x,depth,w,h,paint)
    else bar(b,[x,0,depth],[x+rand()*.017-.008,h,depth],w,paint)
    if (p.ornate && j%5 === 2) diamond(b,x,depth,p)
  }
}

function roofLadder(b, x, foot, top, p) {
  const y = top + .84, depth = .62
  const n = Math.ceil((y-foot)/.303)
  for (let i = 1; i <= n; i++) {
    const h = foot + (y-foot)*i/n
    bar(b,[x-.298,h,depth],[x+.298,h,depth],.027,p.cap)
  }
  for (const side of [-1,1]) {
    const u = x+side*.298
    b.box(u,(y+foot)/2,depth,.061,y-foot,.061,p.iron)
    b.box(u,top-.59,depth/2,.065,.09,depth,p.dark)
    // Bend a continuous square rail back over the cornice.
    const segments = p.plain ? 6 : 8
    const point = (i, dx, dr) => {
      const a = i*Math.PI/segments, radius = .43+dr
      return [u+dx,y+radius*Math.sin(a),.19+radius*Math.cos(a)]
    }
    const t=.031
    for (let i=0; i<segments; i++) {
      const [a,c,d,e] = [point(i,-t,t),point(i,t,t),point(i,t,-t),point(i,-t,-t)]
      const [g,h,j,k] = [point(i+1,-t,t),point(i+1,t,t),point(i+1,t,-t),point(i+1,-t,-t)]
      b.quad(a,c,h,g,i === segments/2-1 ? p.edge : p.cap)
      b.quad(c,d,j,h,p.iron)
      b.quad(d,e,k,j,p.dark)
      b.quad(e,a,g,k,p.iron)
    }
    b.box(u,top+.415,-.24,.06,.87,.061,p.iron)
  }
}

function dropLadder(b, x, foot, p) {
  const y = -15.51, z = 1.455, span = Math.min(foot+2.55-y, 4.22)
  for (const side of [-1,1]) {
    const u = x + side*.275
    b.box(u,y+span*.5,z,.052,span,.05,p.iron)
    for (const v of [-.07,p.high]) b.box(u,foot+v,1.42,.094,.111,.155,p.cap)
  }
  for (let i=.09; i<span; i+=.304) bar(b,[x-.275,y+i,z],[x+.275,y+i,z],.026,p.iron)
  const pivot = foot+p.high
  b.rod([x+.352,pivot,1.38],[x+.352,pivot,1.469],.073,p.cap,8)
  b.rod([x+.352,pivot,1.46],[x+.352,pivot,1.49],.024,p.dark,5)
  b.box(x+.424,foot+.32,z,.11,.65,.078,p.dark)
  bar(b,[x+.424,foot+.64,z],[x+.424,pivot,z],.015,p.iron)
  b.box(x+.424,foot+.57,z,.124,.051,.086,p.cap)
}

function wash(b, span, y) {
  const left = -span/2+.788, length = span-.68
  const cord = x => {
    const u = x/length
    return [left+x,y+2.34-.09*u-1.01*u*(1-u),.62-.48*u]
  }
  for (let i=0; i<12; i++) {
    bar(b,cord(length*i/12),cord(length*(i+1)/12),.012,metal(0x62565e))
  }
  b.box(left+length,y+2.25,.076,.096,.14,.215,metal(0x716069))

  // Cut the garments out of folded strips. The fabric follows the sag
  // between the two pins and kicks forward a little at the hems.
  function cloth(center, tilt, clips) {
    const point = (x, v) => {
      const [cx,cy,cz] = cord(center+x)
      const ripple = Math.min(1,v*4) * Math.sin(x*26+v*2.1)
      return [cx+tilt*v+.046*v*v,cy-v+.013*ripple,cz+.18*v+.045*ripple]
    }
    for (const x of clips) {
      const [cx,cy,cz] = point(x,0)
      b.beam([cx-.012,cy+.041,cz],[cx+.008,cy-.066,cz+.017],.033,.033,{kind:'wood',color:0xf6c386})
    }
    return function strip(rows, n=4) {
      let last
      for (const [v,l,r,color] of rows) {
        const row = Array.from({length:n+1},(_,i)=>point(l+(r-l)*i/n,v))
        if (last) for (let i=0; i<n; i++) {
          const style = {kind:'cloth',color,ao:i%3===0 ? .89 : 1}
          b.quad(row[i],row[i+1],last[i+1],last[i],style)
          b.quad(row[i],last[i],last[i+1],row[i+1],style)
        }
        last = row
      }
    }
  }
  const red=0xd95550, cream=0xfce3c0, denim=0x32738d
  for (let j=0; j<2; j++) {
    const sock = cloth(.27+j*.247,j===0 ? .08 : .16,[.006])
    sock([[0,-.06,.06],[.048,-.06,.06,red],[.088,-.06,.06,cream],
      [.275,-.051,.046,red],[.357,-.059,.153,red],[.422,-.03,.14,cream]],2)
  }
  const jeans = cloth(1.07,.12,[-.215,.222])
  jeans([[0,-.238,.24],[.085,-.247,.25,0x224c6b],[.327,-.258,.258,denim]])
  for (const side of [-1,1]) {
    const d=.129*side
    jeans([[.327,d-.129,d+.129],[.74,d*1.27-.117,d*1.27+.117,denim],
      [1.014,d*1.56-.108,d*1.56+.108,0x335d7d],
      [1.082,d*1.56-.11,d*1.56+.11,0x90b5bd]],2)
  }
  const shirt = cloth(2.012,.135,[-.243,.243])
  shirt([[0,-.26,.26],[.135,-.428,.428,cream],[.24,-.39,.39,0xe07652]],6)
  shirt([[.24,-.26,.26],[.43,-.266,.27,cream],[.58,-.261,.243,red],[.724,-.247,.261,cream]])
  if (length>3.43) {
    const linen = cloth(2.89,.09,[-.27,.286])
    linen([[0,-.295,.30],[.32,-.32,.29,0xdb8f88],[.56,-.29,.296,0xdd998f],
      [.614,-.302,.285,0x933f53],[.74,-.287,.30,0xe8ada0]])
  }
}

function blossom(b, x, y, z, color, angle) {
  b.push(x,y,z,angle)
  const shade = {kind:'leaf',color}
  b.sphere(0,0,0,.05,.05,.045,shade,5,2)
  for (let i=0; i<5; i++) {
    const a = 2*i*Math.PI/5
    const paint = i===1 || i===3 ? {kind:'leaf',color:0xff8164} : shade
    b.sphere(.05*Math.cos(a),.021+.04*Math.sin(a),.02-.03*Math.sin(a),.04,.038,.034,paint,5,2)
  }
  b.sphere(0,.029,.047,.028,.023,.021,{kind:'leaf',color:0xffb749},5,2)
  b.pop()
}

function planter(b, x, y, side, rand) {
  // Beside the end rail, clear of the climbing lane.
  b.push(x+side*.16,y,.66,side*Math.PI/2)
  const pot = {color:pick(rand,[0xa74e39,0x714859,0x8a4434]),kind:'ceramic'}
  b.box(0,-.157,0,.70,.189,.249,pot)
  b.box(0,-.059,0,.76,.066,.277,{...pot,color:0xc57b59})
  b.box(0,-.03,0,.695,.036,.229,0x372638)
  for (const u of [-.236,.236]) {
    b.box(u,-.143,-.153,.048,.327,.052,metal(0x313141))
    b.box(u,-.267,0,.048,.044,.313,metal(0x3a3140))
  }
  const greens = [0x33505a,0x667357,0x429176,0x488270,0x51604d]
  for (let i=0; i<23; i++) {
    const x = rand()*.57-.285, z = rand()*.12-.06
    const angle = rand()*Math.PI*2, w = .076+rand()*.052
    const h = .084+rand()*.144, l = .127+rand()*.141
    const color = pick(rand,greens)
    const leaf = {color,kind:'leaf'}
    b.push(x,0,z,angle)
    const a=[0,-.035,0], c=[-.57*w,h*.68,.54*l], d=[0,h-.067,l], e=[.54*w,h*.65,.62*l]
    const m=[0,h,.56*l]
    b.tri(a,c,m,leaf).tri(c,d,m,leaf)
    b.tri(m,d,e,{...leaf,ao:.77}).tri(a,m,e,{...leaf,ao:.73})
    b.tri(a,d,c,leaf).tri(a,e,d,leaf)
    b.pop()
  }
  const flower = pick(rand,[0xe64638,0xf56657,0xe24959])
  for (const u of [-.21,-.06,.156,.264]) {
    const h = .197+.111*rand(), z=.032+rand()*.09
    bar(b,[u,0,0],[u-.044,h,z],.011,{kind:'leaf',color:0x426559})
    blossom(b,u-.044,h,z,flower,rand()*1.74-.87)
  }
  let last = [.175,.03,.05]
  for (let i=0; i<7; i++) {
    const u = .155+Math.sin(i*1.06)*.033, v = -.052*i
    const wide = (i%2 ? 1 : -1)*(.098-i*.006)
    const next = [u,v,.175]
    const a=[u+.55*wide,v+.012,.182], c=[u+wide,v-.08,.214], d=[u+.18*wide,v-.055,.209]
    bar(b,last,next,.009,{color:0x304843,kind:'leaf'})
    const leaf = {kind:'leaf',color:pick(rand,greens)}
    b.quad(next,a,c,d,leaf).quad(next,d,c,a,leaf)
    last = next
  }
  b.pop()
}

function solid(ctx, f, x, y, span) {
  const {nx,nz} = f
  const cx = f.x+nz*x+nx*.70, cz = f.z-nx*x+nz*.70
  ctx.solid(cx,y-.08,cz,nx ? 1.40 : span+.1,.17,nx ? span+.1 : 1.40,{grip:false, tag:'platform'})
}

function escape(b, f, rand, ctx) {
  const { cols, pitch, sills, ww, width, r } = f
  const scheme = pick(rand, finishes)
  const named = {'The sparrows':1, Marlowe:2, Glazing:3}
  const [dark,iron,cap,edge] = (finishes[named[r.id]] ?? scheme).map(c=>metal(c))
  const p = {
    dark, iron, cap, edge, high: .99 + rand()*.093,
    plain: !r.near, factory:r.use==='mill', ornate: r.id==='The copper bay' || r.id==='Marlowe',
    spacing: r.near ? .197+rand()*.037 : .26, belt: rand()<.5 ? .17 : .82
  }
  const bays = cols % 2 && pitch < 2.8 && cols >= 5 && rand()<.42 ? 3 : Math.min(cols,2)
  const span = Math.min(width-.56, (bays-1)*pitch + ww + .94)
  const x = (cols-bays)%2 ? (rand()<.5 ? -1 : 1)*pitch/2 : 0
  const run = Math.min(3.24,span-1.54)
  const foot = y => y-.46
  b.push(new Matrix4().makeScale(rand()<.5 ? -1 : 1,1,1).setPosition(x,0,0))
  for (let i=0; i<sills.length; i++) {
    if (ctx) solid(ctx,f,x,foot(sills[i]),span)
    b.push(0,foot(sills[i]),0)
    platform(b,span,run,i===0,i===sills.length-1,p,rand)
    if (i+1<sills.length) flight(b,sills[i+1]-sills[i],run,p)
    b.pop()
  }
  roofLadder(b, -.5*span+.49, foot(sills.at(-1)), r.top, p)
  dropLadder(b, .5*span-.67, foot(sills[0]),p)
  const high = foot(sills.at(-1))
  if (r.id==='The copper bay') wash(b,span,high)
  if (r.id==='The sparrows' || r.id==='Marlowe') {
    planter(b,.5*span,high+p.high,1,rand)
    if (r.id==='The sparrows' && sills.length>=3) {
      planter(b,-.5*span,foot(sills.at(-2))+p.high,-1,rand)
    }
  }
  b.pop()
  return { x, span }
}

function ac(b, x, y, rand) {
  const w = .37+rand()*.079, h = .44+rand()*.118, z = .448+rand()*.098
  const shell = pick(rand,[0xbfb1a3,0xae9f99,0xd6c8ac,0xb1b3bd,0x9094a1])
  const body = metal(shell), grille = metal(shell,.86)
  const shade = metal(0x353041)
  b.push(x,y+.015,0,rand()*.049-.025)
  b.box(0,h*.5,z*.5,w*2,h,z,body)
  b.box(0,h*.5,z,w*1.78,h-.084,.047,shade)
  const n = rand()<.6 ? 5 : 4
  for (let i=1; i<=n; i++) {
    const v=.036+i*(h-.094)/(n+1)
    b.quad([-.88*w,v,z+.053],[.88*w,v,z+.053],[.88*w,v+.024,z+.024],[-.88*w,v+.024,z+.024],grille)
    b.quad([-.88*w,v,z+.053],[-.88*w,v+.024,z+.024],[.88*w,v+.024,z+.024],[.88*w,v,z+.053],grille)
  }
  // Raised, stamped vents wrap around both sides.
  for (let i=0; i<7; i++) {
    const u = w*(i-3)*.218, t = h+.009
    b.quad([u-.017,t,z*.44],[u-.012,t,z*.78],[u+.012,t,z*.78],[u+.017,t,z*.44],metal(0x55495c))
  }
  for (const side of [-1,1]) {
    const u = side*(w+.011)
    for (let i=0; i<4; i++) {
      const t=z*(.36+i*.13), d=side*.022
      b.quad([u,h*.27,t+d],[u,h*.27,t-d],[u,h*.80,t-d],[u,h*.80,t+d],shade)
    }
    b.beam([u*.77,-.32,0],[u*.77,-.005,z*.88],.046,.032,metal(0x53465a))
  }
  if (rand()<.45) b.box(.57*w,h*.69,z+.057,.123,.048,.023,metal(0x8e393d))
  b.pop()
}

function service(b, f, rand) {
  // An old service riser in the mortar between two window stacks.
  // Stand off the full-width courses on the industrial fronts.
  b.push(0,0,f.r.use==='mill' || f.r.use==='deco' ? .134 : 0)
  const side = f.letter==='blade' || rand()<.5 ? 1 : -1
  const x = side*(f.cols-2)*f.pitch/2
  const color = pick(rand,[0x554550,0x49455b,0x684844,0x66707a])
  const pipe = metal(color), clamp = metal(0x30283b)
  const y = f.r.top-.68
  b.rod([x,-14.68,.157],[x,y,.157],.062,pipe,6)
  b.beam([x,y-.01,.157],[x,y+.128,0],.126,.123,pipe)
  b.box(x,-14.678,.088,.157,.141,.25,clamp)
  for (const h of f.sills) {
    b.box(x,h-.076,.112,.169,.068,.245,clamp)
    b.rod([x,h,.157],[x,h+.112,.157],.088,pipe,6,.074,false)
  }
  // Loose cable swoops from a splice box under the cornice.
  const end = x-side*f.pitch
  b.box(end,y-.015,.09,.214,.29,.207,metal(0x5d5766))
  let last = [end,y-.10,.151]
  for (let i=1; i<=9; i++) {
    const t = i/9
    const a = [end+t*(x-end),y-.10-1.14*t*(1-t),.157+.126*Math.sin(t*Math.PI)]
    bar(b,last,a,.021,clamp)
    last = a
  }
  b.pop()
}

export function fire(b, f, ctx) {
  const { sills, pitch, cols, seed } = f
  if (!sills.length || cols < 1) return
  const stairs = f.escape ? escape(b,f,rng(seed^0xd9211),ctx) : null
  if (!stairs) {
    const chance = rng(seed^0x567a34)
    if (cols>=3 && sills.length>1 && chance()<.23) service(b,f,chance)
    const density = f.r.use==='home' ? .89 : f.r.use==='mill' ? .48 : .25
    if (chance()>density) return
  }
  const rand = rng(seed^0x6bc17c)
  const count = Math.min(Math.round(rand()*2)+1,sills.length+1)
  const occupied = new Set()
  for (let i=0; i<count; i++) {
    const bay = Math.floor(rand()*cols), row = Math.floor(rand()*sills.length)
    const x = (bay-(cols-1)/2)*pitch, id = row*cols+bay
    if (stairs && Math.abs(x-stairs.x)<stairs.span*.5+.52 || occupied.has(id)) continue
    occupied.add(id)
    const sash = f.ww>1.9 ? (rand()-.5)*f.ww*.58 : (rand()-.5)*.14
    ac(b,x+sash,sills[row],rand)
  }
}
