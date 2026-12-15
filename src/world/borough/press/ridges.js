import { both, dark, ink, bronze, copper, tile, pi, panel, mix, stroke, ring, pillar } from './site.js'

// Mansards on older apartment hotels. The upper strip stays flat enough to
// run along. A double break in the profile leaves a sheltered row of rooms.
export function mansard(q, m, l, v, r, t, pitch = 5, verdigris = false) {
  const x = (l+r)/2, z = (v+t)/2, w = r-l, d = t-v, y = m.top
  const run = Math.min(pitch*.73, w*.26, d*.26)
  const sheet = verdigris ? copper : tile
  const trim = verdigris ? 0x78a297 : 0x72747a
  const shade = verdigris ? 0x345455 : 0x283644
  const cap = m.type==='deco' ? 1 : (m.familySeed>>>5)%3
  const height = Math.min(2.62,pitch*.5)
  const sill = pitch*.14
  const steel = {color:trim,kind:'iron'}
  const rear = h => run*.034 + .071 - (sill+h)*(.55*run+.12)/(pitch*.79)
  const crest = cap===0 ? [[-1.169,0],[0,.646],[1.169,0]] :
    cap===1 ? [[-1.169,0],[-.874,.204],[-.466,.373],[0,.421],[.466,.373],[.874,.204],[1.169,0]] :
    [[-1.169,.278],[1.169,.278]]
  const dormers = (b,i,detail) => {
    const odd = i%2, len = odd ? d : w
    const n = Math.max(1,Math.floor((len-run*1.22) / 4.6))
    b.push(x,y,z,i*pi*.5).push(0,0,(odd?w:d)*.5)
    if (!detail) {
      b.box(0,.083,-.035,len+.18,.21,.42,shade)
      b.box(0,pitch*.781,-run*.536,len-run*1.05,.18,.15,trim)
    }
    for (let j = 0; j < n; j++) {
      const u = (j+.5-n*.5)*(len-run*1.21)/n
      b.push(u,sill,-run*.034)
      const seed = m.seed+i*7+j*17
      if (!detail) {
        dormer(b,height,steel,shade,sheet,crest,rear,seed)
      } else {
        shutters(b,height,cap,shade,seed)
      }
      b.pop()
    }
    b.pop().pop()
  }
  const course = (i, h) => [[l+i,h,t-i],[r-i,h,t-i],[r-i,h,v+i],[l+i,h,v+i]]
  const e = course(-.12,y+.03), f = course(run*.55,y+pitch*.79), g = course(run,y+pitch)
  m.roof = false
  q.draw(Infinity,b => {
    for (let i = 0; i < 4; i++) {
      const j = (i+1)%4
      b.quad(e[i],e[j],f[j],f[i],sheet)
      b.quad(f[i],f[j],g[j],g[i],shade)
    }
    b.quad(...g, { color:0x544b55, kind:'tar' })
  })
  // The steep dormer wall has handholds. Above the break the four
  // shallow slopes meet the tar deck at a common elevation.
  const n = run>5.25 ? 4:3, wall = pitch*.79, foot = run*.55
  for (let i = 0; i < n; i++) {
    const inset = -.12+(i+.5)*(foot+.12)/n
    q.solid(x,y+wall*(i+.5)/n,z,w-2*inset,wall/n,d-2*inset)
  }
  // End at the flashing, so the adjoining slope clears the foot as it
  // rounds the corner of the flat deck.
  const rise = pitch-wall, inset = run-.14
  const lip = rise+.09, depth = inset-foot, middle = (foot+inset)/2
  q.solid(x,y+wall+rise/2,z,w-2*inset,rise,d-2*inset)
  for (const s of both) {
    const slope = -s*lip/depth
    q.solid(x,y+wall,z+s*(d/2-middle),w-2*middle,lip,depth,{slope})
    q.solid(x+s*(w/2-middle),y+wall,z,d-2*middle,lip,depth,{slope,yaw:pi/2})
  }
  q.draw(149,b => {
    // Walkable metal flashing frames the long tar patch. The hatch and
    // ventilation grille are flush with the roof apart from their flanges.
    const high = y+pitch
    const span = w-2*run, deep = d-2*run
    const turn = span<deep
    b.push(x,high,z,turn?pi/2:0)
    const length = turn?deep:span, width = turn?span:deep
    for (const s of both) {
      b.box(0,.047,s*(width/2-.067),length,.136,.199,trim)
      b.box(s*(length/2-.064),.047,0,.188,.136,width,trim)
    }
    const u = length*.19*(m.seed%3?1:-1), v = width*.196*(m.seed%2?1:-1)
    b.box(u,.086,v,2.29,.208,1.52,dark)
    b.box(u,.199,v,2.02,.104,1.326,shade)
    b.box(-u,.084,-v,3.32,.209,1.86,shade)
    b.box(-u,.202,-v,3.16,.121,1.66,{color:0x75828e,kind:'glass'})
    for (let j=-2;j<=2;j++) b.box(-u+.743*j,.261,-v,.058,.069,1.72,dark)
    b.pop()
    for (let i = 0; i < 4; i++) dormers(b,i,false)
  })
  q.draw(68,b => {
    const span = w-2*run, deep = d-2*run
    const turn = span<deep
    b.push(x,y+pitch,z,turn?pi/2:0)
    const length = turn?deep:span, width = turn?span:deep
    const u = length*.19*(m.seed%3?1:-1), v = width*.196*(m.seed%2?1:-1)
    for (let j=0;j<9;j++) b.box(u+.105*j,.264,v,.052,.029,1.118,dark)
    b.box(u-.77,.278,v,.143,.091,.37,bronze)
    for (const s of both) {
      b.box(u+s,.233,v,.083,.072,1.275,trim)
      b.box(-u,.249,-v+s*.788,3.14,.116,.078,trim)
      const dx=s*(length*.321), dz=s*(width*.287)
      b.rod([dx,.03,dz],[dx,.18,dz],.271,dark,8,.221)
      b.rod([dx,.176,dz],[dx,.241,dz],.318,trim,8,.327)
    }
    const count = Math.round(length/1.15)
    for (let j=1;j<count;j++) {
      const a = length*(j/count-.5)
      b.quad([a,.027,width/2],[a+.025,.027,width/2],[a+.025,.027,-width/2],[a,.027,-width/2],shade)
    }
    b.pop()
    for (let i = 0; i < 4; i++) {
      dormers(b,i,true)
      const a = f[i], c = f[(i+1)%4], n = Math.round(Math.hypot(c[0]-a[0],c[2]-a[2])/.952)
      const start = e[i], end = e[(i+1)%4]
      b.beam(start,a,.159,.159,trim)
      b.beam(a,g[i],.117,.118,trim)
      for (let j = 1; j < n; j++) {
        const u = j/n
        const mid = (p,r) => [p[0]+(r[0]-p[0])*u,p[1]+.02,p[2]+(r[2]-p[2])*u]
        b.beam(mid(start,end),mid(a,c),.036,.083,shade)
      }
    }
  })
}

// Follow the sloping standing seam to the foot of each dormer cheek.
// Roof heights, head mouldings and flashing share the same profile.
function dormer(b,h,steel,shade,sheet,crest,rear,seed) {
  const eave = h+crest[0][1]
  panel(b,0,eave*.5,.021,2.338,eave,steel)
  for (const s of both) {
    const x=s*1.169
    b.quad([x,0,.021],[x,eave,.021],[x,eave,rear(eave)],[x,0,rear(0)],steel)
    b.quad([x,0,.093],[x,.138,.093],[x,.138,rear(.138)],[x,0,rear(0)],shade)
    panel(b,x*.837,h*.51,.088,.059,h-.053,shade)
  }
  b.box(0,.059,-.161,2.467,.167,.712,shade)
  for (let i=1;i<crest.length;i++) {
    const [x,v]=crest[i-1], [u,k]=crest[i]
    const a = h+v, c = h+k
    if (crest.length>2) b.tri([0,h-.024,.041],[x,a,.041],[u,c,.041],shade)
    b.quad([x,a,.118],[u,c,.118],[u,c,rear(c)],[x,a,rear(a)],sheet)
    stroke(b,x,a,u,c,.142,.116,steel)
  }
  const lit = seed%13<4 ? {color:0xe3a56b,glow:-.87} : {color:0x6d7387,kind:'glass'}
  panel(b,0,h*.492,.075,1.71,h-.34,dark)
  for (const s of both) panel(b,s*.393,h*.5,.123,.68,h-.51,lit)
  panel(b,0,h*.581,.165,1.6,.079,shade)
}

function shutters(b,h,cap,shade,seed) {
  const paint = seed%2 ? 0xa17c70 : 0x73727a
  const color = seed%13<4 ? 0x98725b : paint
  if (cap===0) {
    ring(b,0,h+.184,.132,.188,bronze,0,8)
    ring(b,0,h+.184,.152,.132,ink,0,8)
  } else {
    const half = cap===1 ? .48 : .734
    for (let j=-3; j<=3; j++) panel(b,j*half*.312,h+.137,.133,half*.144,.138,shade)
    panel(b,0,h-.039,.145,1.922,.093,bronze)
  }
  if (seed%5===1) {
    for (const s of both) {
      panel(b,s*.387,h-.463,.153,.643,.426,paint)
      panel(b,s*.387,h-.657,.168,.643,.049,shade)
      stroke(b,s*.674,.356,s*.227,.746,.148,.056,color)
    }
  } else if (seed%3===1) {
    for (const s of both) {
      b.quad([s*.41,.291,.146],[s*.727,.291,.146],[s*.727,h-.24,.146],[s*.346,h-.24,.146],color)
      panel(b,s*.561,.906,.168,.262,.071,shade)
    }
  } else if (seed%7===0) {
    panel(b,-.347,.422,.149,.321,.313,0x9e644a)
    for (let j=-1;j<=1;j++) stroke(b,-.35,.531,-.38+.167*j,.785-.026*j,.159,.09,0x3c5b54)
  }
}

// Sawtooth roofs admit cool light into the composing room. Each roof fold
// has a short, nearly vertical glazed side and a long sloping metal back.
export function lights(q, m, l, v, r, t, n) {
  const top = m.top, w = r-l, d = (t-v)/n
  const h = Math.min(3.87,d*.4)
  const sheeting = {color:mix(m.color,0x3c565c,.76),kind:'zinc'}
  const glass = {color:0x788f9c,kind:'glass'}
  m.roof = false
  for (let i = 0; i < n; i++) {
    const a = v+i*d, e = a+d*.135
    q.solid((l+r)/2,top,(a+e)/2,w,h,e-a,{slope:h/(e-a)})
    q.solid((l+r)/2,top,(e+a+d)/2,w,h,a+d-e,{slope:-h/(a+d-e)})
  }
  q.draw(Infinity,b => {
    for (let i = 0; i < n; i++) {
      const a = v+i*d, e = a+d*.135
      b.quad([l,top,a],[l,top+h,e],[r,top+h,e],[r,top,a],glass)
      b.quad([l,top+h,e],[l,top,a+d],[r,top,a+d],[r,top+h,e],sheeting)
      b.tri([l,top,a],[l,top,a+d],[l,top+h,e],dark)
      b.tri([r,top,a],[r,top+h,e],[r,top,a+d],dark)
    }
  })
  q.draw(129,b => {
    const count = Math.max(4,Math.round(w/2.48))
    for (let i = 0; i < n; i++) {
      const a = v+i*d, e = a+d*.135
      b.box((l+r)/2,top+h,e,w+.21,.192,.277,dark)
      b.box((l+r)/2,top+h*.58,a+d*.0683,w,.118,.126,ink)
      for (let j = 0; j <= count; j++) {
        const x = l+j*w/count
        if (j<count && (m.seed+7*i+17*j)%9<2) {
          const color = (m.seed+j)%3===1 ? 0x665f61 : 0x62697b
          const width = w/count
          b.quad([x,top+.012,a-.037],[x,top+.56*h,a+(e-a)*.56-.041],
            [x+width,top+.56*h,a+(e-a)*.56-.041],[x+width,top+.012,a-.037],{color,kind:'glass'})
        }
        b.beam([x,top,a], [x,top+h,e],.127,.18,0x3d454d)
        if (j % 2 === 0) b.beam([x,top+h,e],[x,top,a+d],.084,.115,0x5d6a68)
      }
    }
  })
}

// Corbelled stacks still mark the businesses that once ran on steam.
export function flue(q, m, x, z, h, color) {
  const y = m.top
  const brick = {color,kind:'brick'}, w = h > 20 ? 1.56 : .99
  const foot = w + .49
  const brim = w * .67
  m.keepClear ??= []
  m.keepClear.push([...q.point(x,z), 2*foot, 2*foot])
  q.contact(x,z,foot*1.61,foot*1.61,.611,y+.015)
  pillar(q,x,z,y,y+h*.5,(foot*.75+brim*.25)*.97)
  pillar(q,x,z,y+h*.5,y+h,(foot*.25+brim*.75)*.97)
  q.draw(Infinity,b => {
    b.rod([x,y,z],[x,y+h,z],foot,brick,9,brim,false)
    b.rod([x,y+h-.92,z],[x,y+h,z],brim+.24,brick,9,brim+.21)
  })
  q.draw(141,b => {
    b.rod([x,y+h+.058,z],[x,y+h+.113,z],brim-.13,ink,9)
    for (let j = 1; j <= 5; j++) {
      const a = j/6, high = y+h*a
      b.rod([x,high-.088,z],[x,high+.088,z],brim*a+(1-a)*foot+.067,dark,9,brim*a+(1-a)*foot+.067,false)
    }
    b.rod([x,y+h-1.1,z],[x,y+h-1.015,z],brim+.166,bronze,9,brim+.16,false)
  })
}

// Tall recessed top floors end in a metal pediment. The ridge and two
// outboard turrets are the only parts needed on the horizon.
export function compass(q, l, v, r, t, base, peak, body, trim) {
  const x = (l+r)/2, z = (v+t)/2, w = r-l, d = t-v
  const slab = { color:body, kind:'stone' }, zinc = { color:trim, kind:'iron' }
  const h = peak-base
  q.solid(x,base+h*.29,z,w,h*.58,d)
  q.solid(x,base+h*.684,z,w*.73,h*.214,d*.87)
  q.solid(x,base+h*.884,z,w*.37,h*.232,d*.72)
  for (const s of both) q.solid(x+s*(w*.5-.64),base+h*.68,z,1.31,h*.24,d*.78)
  q.draw(Infinity,b => {
    b.box(x,base+h*.29,z,w,h*.58,d,slab)
    b.box(x,base+h*.684,z,w*.73,h*.214,d*.87,zinc)
    b.box(x,base+h*.884,z,w*.37,h*.232,d*.72,slab)
    for (const s of both) b.box(x+s*(w*.5-.64),base+h*.68,z,1.31,h*.24,d*.78,zinc)
  })
  q.draw(145,b => {
    for (const s of both) {
      b.push(x,base,z+s*d/2,s===1?0:pi)
      const bay = (w-2.31)/5
      for (let i = -2; i <= 2; i++) {
        const x = i * bay
        panel(b,x,h*.281,.11,bay-.45,h*.44,ink)
        for (let j = 0; j < 3; j++) panel(b,x+(j-1)*bay*.22,h*.278,.157,bay*.172,h*.39,
          j===1 ? {color:0xcd915c,glow:-.91}:zinc)
        b.box(x+bay*.5,h*.311,.078,.245,h*.6,.263,zinc)
      }
      b.box(0,.18,.123,w+.37,.249,.546,trim)
      b.box(0,h*.581,.097,w+.38,.313,.51,trim)
      const glass = {color:mix(trim,0x635465,.57),kind:'glass'}
      for (let j=-2; j<=2; j++) {
        const u=j*bay
        b.box(u-bay*.5,h*.536,.074,.335,h*.103,.449,trim)
        panel(b,u,h*.216,.226,bay-.451,.149,dark)
        panel(b,u,h*.404,.226,bay-.451,.149,dark)
        panel(b,u,h*.491,.23,bay-.573,.127,0x956c52)
        panel(b,u,h*.078,.211,bay-.61,.198,trim)
      }
      b.box(-2.5*bay,h*.258,.074,.246,h*.511,.242,trim)
      for (let j=-3; j<3; j++) {
        const u=(j+.5)*w*.079
        panel(b,u,.696*h,.095-d*.065,w*.062,h*.13,dark)
        for (let m=-2; m<=2; m++) panel(b,u,h*(.695+m*.024),.128-d*.065,w*.064,h*.012,glass)
      }
      for (const j of both) {
        const x=j*(w*.5-.64), front=-.11*d
        panel(b,x,.702*h,front+.067,.639,h*.147,bronze)
        panel(b,x,.702*h,front+.131,.314,h*.097,{color:0xf0b375,glow:-1.14})
      }
      panel(b,0,h*.891,-d*.139+.13,w*.24,h*.17,zinc)
      for (const j of both) {
        stroke(b,0,h*.833,j*w*.083,h*.929,-d*.139+.18,.14,0xe7b87b)
        stroke(b,0,h*.881,j*w*.083,h*.966,-d*.139+.18,.132,0xe7b87b)
      }
      b.pop()
    }
    for (const s of both) {
      b.box(x,base+.791*h+.079,z+s*d*.382,w*.652,.342,.349,trim)
      b.box(x,base+.793*h,z+s*d*.386,w*.649,.16,.472,dark)
      for (let j=-3; j<=3; j++) {
        b.box(x+j*.079*w,base+.697*h,z+s*d*.436,.242,h*.165,.226,trim)
      }
      b.box(x+s*.489*w,base+.8*h+.081,z,1.62,.363,d*.773,trim)
      b.box(x+s*.183*w,base+.998*h,z,.34,.307,d*.732,trim)
      b.box(x,base+.991*h,z+s*.359*d,w*.392,.361,.212,trim)
    }
    for (const side of both) {
      b.push(x+side*w/2,base,z,side*pi/2)
      for (const s of both) {
        const u = .425*d*s
        b.box(u,h*.309,.139,.391,h*.541,.314,trim)
        panel(b,u,h*.309,.341,.112,h*.396,bronze)
      }
      for (let j=-3;j<=3;j++) {
        const u=j*d*.094
        panel(b,u,h*.694,.137,d*.079,h*.136,dark)
        panel(b,u,h*.695,.181,d*.047,h*.079,0x786e6b)
        panel(b,u,h*.883,-w*.315+.094,d*.045,h*.117,trim)
        panel(b,u,h*.882,-w*.315+.136,d*.018,h*.086,bronze)
      }
      for (let i = -2; i <= 2; i++) {
        const u = i*d*.137
        panel(b,u,.286*h,.109,d*.098,h*.413,dark)
        for (let j = 0; j < 6; j++) panel(b,u,h*(.107+.064*j),.165,d*.1,.12,zinc)
      }
      b.pop()
    }
  })
}
