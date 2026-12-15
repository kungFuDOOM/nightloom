import {
  bronze, flame, gilt, gold, honey, jade,
  mint, oxide, shade, facing, lozenge, mould, pier, rect, tile
} from './relief.js'

// The copper pipes stand just outside the gallery corners. As the tower
// steps in they continue up past the next terrace into the open sky.
function shafts(b,pipes) {
  for (const {x,z,base,top,finish} of pipes) {
    b.push(x,0,z)
    mould(b,1.4,2.12,[
      [base,0],[top-8,0,finish],
      [top-.85,0,jade],[top+.25,-.25,bronze],
      [top+4.4,-.66,gold]
    ])
    tile(b,0,top+4.4,0,.08,.8,gilt)
    b.pop()
  }
}

function soundboard(b,pipes) {
  for (const {x,z,base,top} of pipes) {
    b.push(x,0,z)
    mould(b,1.4,2.12,[
      [top-8.75,0],[top-8.16,.08,shade],[top-7.54,.08,gold],[top-7.36,0,mint]
    ])
    facing(b,1.4,2.12,(w,side)=>{
      rect(b,0,base+.5,.07,w*.59,top-base-9.2,side%2 ? oxide : jade)
      rect(b,0,top-7.58,.08,w*.52,6.68,honey)
    })
    b.pop()
  }
}

// A folded arch. The inner facets of the lamp stay amber on all sides,
// while the outer copper facets pick up the low sun.
function lamp(b,w,y,h) {
  const a=w/2, u=y+h*.72
  const p=[-a,y,.04], q=[a,y,.04], l=[-a,u,.04], r=[a,u,.04]
  const head=[0,y+h,.2], heel=[0,y,.34], waist=[0,u-.14,.36]
  b.quad(p,heel,waist,l,{color:0xf18b55,kind:'ceramic',ao:.72,glow:-1.06})
  b.quad(heel,q,r,waist,{...honey,kind:'ceramic',ao:.72})
  b.tri(l,waist,head,gilt)
  b.tri(waist,r,head,flame)
  b.quad(p,l,[-a,u,-.12],[-a,y,-.12],bronze)
  b.quad(q,[a,y,-.12],[a,u,-.12],r,bronze)
  b.quad([-a,u,-.12],l,head,[0,y+h,-.12],gold)
  b.quad(head,r,[a,u,-.12],[0,y+h,-.12],gold)
}

function rays(b,w,y,h) {
  const a=w/2, u=y+h*.72
  for (const s of [-1,1]) {
    rect(b,s*a,y-.5,.15,.19,h*.72+.5,gold)
    const l=[s*a,u,.16], r=[0,y+h,.29]
    const a1=[s*a,u+.44,.16], a2=[0,y+h+.44,.29]
    if (s===1) b.quad(r,l,a1,a2,gold)
    else b.quad(l,r,a2,a1,gold)
    rect(b,s*a*.54,y,.28,w*.048,h*.72,oxide)
  }
  rect(b,0,y-.1,.42,.155,h*.91,bronze)
  lozenge(b,0,u,.505,w*.45,h*.31,oxide)
  lozenge(b,0,u,.55,w*.32,h*.24,gilt)
  rect(b,0,y,.45,w+.1,.34,bronze)
}

function vane(b,y) {
  b.push(1.92,y,0)
  mould(b,.94,.94,[
    [0,0],[.56,0,oxide],[.85,-.29,gold],[3.04,-.35,mint],[3.26,-.21,gilt],
    [3.94,-.24,flame],[5.5,-.46,gold]
  ])
  b.pop()
}

export function lantern(draw,tiers,pipes,brackets) {
  draw(Infinity,b=>{
    for (const {x,z,base,top,length,yaw} of brackets) {
      b.box(x,(top+base)/2,z,length,top-base,1.1,greenCopper,yaw)
    }
  })
  draw(Infinity,b=>shafts(b,pipes))
  draw(300,b=>soundboard(b,pipes))
  draw(285,b=>chasing(b,brackets))
  draw(115,b=>chasingNear(b,brackets))
  draw(145,b=>wire(b,pipes))
  draw(277,b=>anthem(b,tiers[3],false))
  draw(260,b=>anthem(b,tiers[4],true))
  draw(159,b=>beacon(b,tiers[6]))
  draw(122,b=>keystones(b,tiers[3],false))
  draw(122,b=>keystones(b,tiers[4],true))
  draw(Infinity,b=>vane(b,tiers.at(-1).top))
  for (const i of [5,6]) {
    const {w,d,base} = tiers[i]
    const fan = (b,fn) => facing(b,w,d,width=>fn(
      b,width*(i===5 ? .30 : .44),base+(i===5 ? 5.55 : 4.86),i===5 ? 11.4 : 13.8
    ))
    draw(Infinity,b=>fan(b,lamp))
    draw(303,b=>fan(b,rays))
    draw(156,b=>fan(b,grille))
  }
}

const greenCopper = {color:0x477978,kind:'ceramic',ao:.78}
const recess = {color:0x383445,kind:'iron',ao:.6}

// Three descending runs of pressed sheet metal. Pale glass cut down
// the middle of each rib catches the lights of the lantern galleries.
function chasing(b,brackets) {
  for (const {x,z,base,top,length,yaw} of brackets) {
    b.push(x,0,z,yaw)
    const h=top-base
    for (const sign of [0,1]) {
      b.push(0,0,0,sign*Math.PI)
      const s=length*.43
      b.quad([-s,base+.28,.62],[s,base+.28,.62],[s,top-.64,.62],[-s,top-.64,.62],oxide)
      const t=base+.22
      b.tri([-s*.67,top-.58,.68],[0,t,.68],[s*.67,top-.58,.68],gold)
      b.tri([-s*.67,top-.58,.7],[0,base+h*.63,.7],[s*.67,top-.58,.7],mint)
      rect(b,0,top-.38,.63,length+.03,.26,bronze)
      b.pop()
    }
    b.pop()
  }
}

function chasingNear(b,brackets) {
  for (const {x,z,base,top,length,yaw} of brackets) {
    b.push(x,0,z,yaw)
    b.push(length/2,0,0,Math.PI/2)
    rect(b,0,base+.16,.04,.76,top-base-.38,oxide)
    rect(b,0,base+.24,.09,.27,top-base-.86,gold)
    rect(b,0,top-.41,.11,1.1,.25,bronze)
    b.pop()
    tile(b,0,top+.024,0,length-.12,.92,mint)
    tile(b,0,top+.038,0,length-.20,.64,greenCopper)
    b.pop()
  }
}

// Small scale metalwork only becomes legible on approach to a spire.
function wire(b,pipes) {
  for (const {x,z,top,base} of pipes) {
    b.push(x,0,z)
    for (const y of [top-6.81,top-2]) {
      mould(b,1.4,2.12,[[y-.08,0],[y,.12,oxide],[y+.14,.12,bronze],[y+.19,0,oxide]])
    }
    facing(b,1.4,2.12,width=>{
      rect(b,0,top-7.59,.13,.102,6.84,oxide)
      lozenge(b,0,top-1.96,.154,.48,1.5,gilt)
      rect(b,0,base+.82,.105,.11,top-base-10.5,gold)
      lozenge(b,0,top-11,.124,.68,2.48,mint)
      lozenge(b,0,top-11,.171,.31,1.56,oxide)
    })
    b.pop()
  }
}

// Stained glass below each light. The joints and the two planes of glass
// follow the folds in the brass, instead of floating above the facets.
function grille(b,w,y,h) {
  const r=w/2
  const edge=(s,k,t)=>[s*r*k,y+h*t,.41-.30*k]
  for (const s of [-1,1]) {
    const colors=[{color:0xfb9861,kind:'glass',glow:-1.48},
      {color:0xe76044,kind:'glass',glow:-1.07},
      {color:0xffc880,kind:'glass',glow:-1.35}]
    for (let i=0;i<3;i++) {
      const a=.08+.31*i, d=.34+.31*i, t=[.41,.34,.26][i]
      const p=edge(s,a,.04),q=edge(s,d,.04),l=edge(s,a,t),r=edge(s,d,t-.063)
      if (s===1) b.quad(p,q,r,l,colors[i])
      else b.quad(q,p,l,r,colors[i])
    }
    for (const u of [.36,.68]) {
      const p=edge(s,u,.01),q=edge(s,u+.039,.01),l=edge(s,u,.72),r=edge(s,u+.039,.72)
      if (s===1) b.quad(p,q,r,l,bronze)
      else b.quad(q,p,l,r,bronze)
    }
    // The sight line from the base to the summit follows these ribs.
    const u=s*(r+.33)
    rect(b,u,y-.72,.31,.38,h*.82,gold)
    rect(b,u,y-.43,.36,.23,h*.76,oxide)
    rect(b,u,y+.22,.394,.06,h*.62,gilt)
    lozenge(b,u,y+h*.74,.375,.65,1.74,mint)
    lozenge(b,u,y+h*.74,.42,.42,1.26,gilt)
    for (const t of [.12,.48,.57]) {
      const a=y+h*t
      const p=[0,a,.435],q=[s*r,a,.15],l=[0,a+.124,.435],r2=[s*r,a+.124,.15]
      if (s===1) b.quad(p,q,r2,l,oxide)
      else b.quad(q,p,l,r2,oxide)
    }
  }
  lozenge(b,0,y,.52,w*.48,h*.26,recess)
  lozenge(b,0,y,.56,w*.32,h*.18,gold)
  lozenge(b,0,y+h*.72,.61,w*.16,h*.15,flame)
  // Reveal and moulded sill.
  b.tri([-r,y,-.12],[r,y,-.12],[0,y,.35],oxide)
  b.box(0,y-.35,.023,w+.98,.29,.462,greenCopper)
}

// Fan-shaped alloy panels above the two tiers of office windows.
function anthem(b,r,upper) {
  const {w,d,top} = r
  facing(b,w,d,width=>{
    const y=top-(upper ? 2.36 : 2.8)
    for (const side of [-1,1]) {
      const x=side*width*(upper ? .27 : .247)
      const foot=y-(upper ? 4.22 : 6.6)
      const pitch=width*(upper ? .043 : .035)
      for (let j=-2;j<=2;j++) {
        const u=x+j*pitch, h=foot+Math.abs(j)*1.13
        const c=j===0 ? gold : Math.abs(j)===1 ? mint : jade
        b.quad([u-pitch*.5,h+.44,.37],[u+pitch*.5,h+.44,.37],
          [u+pitch*.5,y,.37],[u-pitch*.5,y,.37],c)
        b.tri([u-pitch*.5,h+.44,.37],[u,h-.44,.47],[u+pitch*.5,h+.44,.37],c)
      }
      lozenge(b,x,y-1.57,.45,pitch*2,3.22,oxide)
      lozenge(b,x,y-1.57,.49,pitch*1.31,2.64,gilt)
    }
  })
}

// There are no apartments inside the beacon. Its folded metal leaves
// are pierced for light and the service gallery breathes through a row
// of dark angled louvres at the foot of each face.
function beacon(b,r) {
  const {base,top,w,d} = r
  const reflected={color:0x6da19a,kind:'iron',glow:-.36}
  const amber={color:0xe58954,kind:'glass',glow:-1.09}
  facing(b,w,d,width=>{
    for (const a of [0,1]) {
      const s=a ? 1 : -1
      const x=s*(width*.39-.08)
      const m=width*.064, y=base+2.24, h=top-4.77
      pier(b,x,y,h,m*1.64,.105,oxide,greenCopper,greenCopper,-.1,.076)
      rect(b,x,y+.37,.16,m*1.43,h-y-.77,recess)
      rect(b,x,y+.48,.209,m*.585,h-y-.96,amber)
      for (const v of [y+.16,h-.3]) {
        const q=[x,v,.259], l=[x-m*.86,v,.104], d=[x,v-1.303,.104]
        const u=[x,v+1.303,.104], j=[x+m*.86,v,.104]
        b.tri(l,d,q,greenCopper)
        b.tri(d,j,q,bronze)
        b.tri(j,u,q,reflected)
        b.tri(u,l,q,gold)
      }
      const k=x+s*(m+.22)
      pier(b,k,base+.68,top-1.43,.109,.056,gold,oxide,oxide,-.1,.027)
      rect(b,x,h+.22,.124,1.73*m,2.56,greenCopper)
      // A swept reflector folds into the slit.
      const line=h-2.98
      const a1=[x,line,.28],a2=[x,top-2.06,.19],a3=[s*width*.088,top-2.06,.242]
      if (s===1) b.tri(a1,a2,a3,greenCopper)
      else b.tri(a1,a3,a2,greenCopper)
      const l=[s*.092*width,top-2,.298], q=[x,line+1.66,.31]
      const f=[x,line+2.44,.31]
      if (s===1) b.tri(l,q,f,gilt)
      else b.tri(l,f,q,gilt)
    }
    const span=width*.34
    rect(b,0,base+.93,.117,span,2.16,recess)
    for (let k=0;k<8;++k) {
      const t=base+.98+k*.255
      b.quad([-span*.45,t,.21],[span*.45,t,.21],[span*.45,t+.151,.133],[-span*.45,t+.151,.133],k===7 ? bronze : jade)
    }
    rect(b,0,base+1,.242,.094,2,oxide)
    rect(b,0,top-1.94,.272,width-.57,.14,gilt)
  })
}

// Set the chased panels back into the walls. The return faces run all
// the way to the masonry so the viewer can look through a corner.
function keystones(b,r,upper) {
  const {w,d,top}=r
  facing(b,w,d,width=>{
    const y=top-(upper ? 2.36 : 2.8)
    for (const side of [-1,1]) {
      const x=side*width*(upper ? .27 : .247)
      const foot=y-(upper ? 4.22 : 6.6)
      const p=width*(upper ? .043 : .035)
      for (let j=-2;j<=2;j++) {
        const u=x+j*p, h=foot+Math.abs(j)*1.13
        const a=[u-p/2,h+.44,.37], c=[u+p/2,h+.44,.37], k=[u,h-.44,.47]
        const ab=[a[0],a[1],-.1], cb=[c[0],c[1],-.1], kb=[u,h-.44,-.1]
        b.quad(ab,kb,k,a,oxide)
        b.quad(kb,cb,c,k,oxide)
      }
      const l=x-p*2.5, h=x+p*2.5, u=foot+2.7
      b.quad([l,u,-.1],[l,u,.37],[l,y,.37],[l,y,-.1],oxide)
      b.quad([h,u,.37],[h,u,-.1],[h,y,-.1],[h,y,.37],oxide)
      tile(b,x,y,.135,5*p,.47,mint)
    }
  })
}
