// Field colours are albedo. Dark recesses and narrow metal returns keep the
// long shafts legible when the little office windows merge into one column.
export const ink = { kind:'iron', color:0x332b42 }
export const iron = { kind:'iron', color:0x45435b }
export const brass = { kind:'zinc', color:0xc5804b }
export const gold = { kind:'zinc', color:0xf0b666 }
export const verdigris = { kind:'iron', color:0x437078 }
export const ember = { kind:'ceramic', color:0x974245 }
export const lamp = { kind:'light', color:0xffbf72, glow:1.46 }
export const chalk = { kind:'stone', color:0xd7ac87 }
export const granite = { kind:'stone', color:0x755668 }

export function panel(b,x,y,z,w,h,style,uv) {
  const l=x-w*.5, r=x+w*.5
  b.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],style,uv)
}

export function tile(b,x,y,z,w,d,color,uv) {
  const l=x-w*.5, r=x+w*.5, p=z-d*.5, q=z+d*.5
  b.quad([l,y,q],[r,y,q],[r,y,p],[l,y,p],color,uv)
}

// A moulding keyed into the wall. Only the front and returns are exposed.
export function fin(b,x,y,z,w,h,d,color,ends=true) {
  const a=x-w/2, c=x+w/2, t=y+h, v=z-d
  panel(b,x,y,z,w,h,color)
  b.quad([a,y,v],[a,y,z],[a,t,z],[a,t,v],color)
  b.quad([c,y,z],[c,y,v],[c,t,v],[c,t,z],color)
  if(!ends) return
  b.quad([a,t,z],[c,t,z],[c,t,v],[a,t,v],color)
  b.quad([a,y,v],[c,y,v],[c,y,z],[a,y,z],color)
}

// Inlay motif in the glazed entrance and the lantern high above it.
export function rays(b,x,y,z,w,h) {
  const step=Math.PI/19
  for(let j=0;j<19;j++) {
    const point=(i,r)=>[x+Math.cos(step*i)*w*r*.5,y+Math.sin(step*i)*h*r,z]
    b.tri([x,y,z],point(j,1),point(j+1,1),j%2 ? (j%4===1 ? brass : gold) : ink)
  }
  for(let j=0;j<9;j++) {
    const point=i=>[x+Math.cos(i*Math.PI/9)*w*.14,y+Math.sin(i*Math.PI/9)*h*.28,z+.05]
    b.tri([x,y,z+.05],point(j),point(j+1),lamp)
  }
}

export function room(t,x,y,z,w,h,state,type='home') {
  const {atlas,g,rand}=t
  const {style,uv}=atlas.pane(type,state,Math.floor(rand()*65536),rand()<.5)
  panel(g,x,y,z,w,h,style,uv)
}

// Coordinate frames run round each street face, +Z pointing out into the air.
export function faces(t,{x,z,w,d},draw) {
  for(let i=0;i<4;i++) {
    const angle=i*Math.PI*.5, r=(i%2 ? w : d)*.5
    for(const b of t.batches) b.push(x+Math.sin(angle)*r,0,z+Math.cos(angle)*r,angle)
    draw(i,i%2 ? d : w)
    for(const b of t.batches) b.pop()
  }
}

function lobby(t,w,entry,profile) {
  const {b,rand,detail:q}=t
  const step=Math.max(4,Math.round((w-1.2)/3.6))
  const pitch=(w-1.2)/step
  const deco=profile==='meridian'
  const base=profile==='loft' ? 0x75505a : deco ? 0x534352 : 0x774a49
  panel(b,0,-19.16,.06,w,5.34,{color:base,kind:'stone'})
  fin(b,0,-19.15,.34,w,.56,.36,granite)
  fin(b,0,-14.1,.5,w,.36,.52,deco ? brass : granite)
  fin(b,0,-13.76,.6,w,.12,.62,deco ? chalk : brass)
  for(let j=0;j<=step;j++) {
    const x=(j-step/2)*pitch
    if(!entry || Math.abs(x)>3.5) {
      fin(b,x,-18.7,.39,.54,4.82,.36,deco ? granite : 0x9b6358)
      panel(q,x,-17.94,.435,.14,3.63,deco ? brass : 0x805252)
    }
    if(j===step) continue
    const u=x+pitch*.5
    if(entry && Math.abs(u)<3.4) continue
    room(t,u,-18.57,.15,pitch-.56,4.4,rand()<.31?'bright':'soft','steel')
    panel(b,u,-18.57,.22,pitch-.54,.32,ink)
    panel(q,u,-15.14,.23,pitch-.46,.16,brass)
    // Fabric shop hoods on a few runs of bays.
    if((profile==='loft' || profile==='hall') && j%4!==3) {
      const l=x+.17,r=x+pitch-.17
      const cloth={kind:'cloth',color:profile==='hall'?0x9e3442:0x357075}
      q.quad([l,-15.83,1.36],[r,-15.83,1.36],[r,-15,.15],[l,-15,.15],cloth)
      panel(q,u,-16.08,1.36,r-l,.25,cloth)
      panel(q,u,-16.02,1.39,r-l,.044,chalk)
      for(const c of [l,r]) q.beam([c,-15.94,.2],[c,-15.82,1.34],.06,.06,ink)
    }
  }
  if(!entry) return
  const frame=deco ? verdigris : ember
  fin(b,0,-19.13,.47,7.3,6.03,.45,ink)
  for(const sign of [-1,1]) {
    const x=3.44*sign
    fin(b,x,-19,.84,.72,5.92,.55,deco ? chalk : brass)
    fin(q,x,-18,.95,.4,4.62,.2,frame)
    fin(q,x,-17.21,1.08,.25,1.43,.27,lamp)
    for(let i=0;i<2;i++) {
      const u=(.58+1.17*i)*sign
      fin(b,u,-19,.56,1.14,2.96,.13,brass)
      // Continuous door lights share the same warm lobby reflection.
      panel(b,u,-18.63,.61,.96,2.32,ink)
      panel(b,u,-18.56,.646,.85,2.18,{kind:'glass',color:deco?0xda946c:0xf8b572,glow:.74})
      panel(q,u,-18.56,.668,.85,.72,{kind:'glass',color:deco?0x98627a:0xb26252,glow:.51})
      panel(q,u,-16.96,.67,.87,.04,gold)
      fin(q,u,-17.93,.706,1.02,.096,.069,brass)
      fin(q,u-.36*sign,-18.16,.76,.067,.75,.16,gold)
    }
    for(let j=0;j<3;j++) fin(q,sign*(2.56+j*.19),-19,.74,.09,3.78,.35,brass)
  }
  rays(b,0,-15.92,.58,5.47,2.11)
  b.box(0,-15.82,1.03,6.42,.18,1.78,ink)
  b.box(0,-15.64,1.06,6.6,.31,1.83,frame)
  b.box(0,-15.44,1.06,6.64,.085,1.88,gold)
  panel(b,0,-15.73,2.01,6.25,.06,lamp)
  for(let k=-3;k<=3;k++) q.box(k*.76,-15.93,1.19,.079,.05,1.17,lamp)
  for(const s of [-2.58,2.58]) q.beam([s,-15.57,1.84],[s,-13.49,.49],.059,.059,brass)
}

// Recessed strips run through an entire group of floors. A strip may hold
// a run of lit rooms or a single bright sash in a field of blue reflections.
function bays(t,p,width,index) {
  const {b,rand,matte,washed}=t, {bottom,top,profile,wall,trim,entry=[]}=p
  const meridian=profile==='meridian', lyra=profile==='lyra'
  const loft=profile==='loft', hall=profile==='hall'
  const street=bottom<-19
  const floor=street ? -13.51 : bottom+.12
  const gallery=meridian&&(width>36 || (width>25 && index%2)) || lyra&&width>26
  const n=Math.max(1,Math.round((top-floor-.46)/(gallery?3.83:3.44)))
  const rise=(top-floor-.68)/n
  let cols=Math.max(3,Math.round((width-1)/(gallery ? 3.82 : loft ? 3.6 : hall ? 2.98 : meridian ? 2.29 : 2.14)))
  if((lyra || meridian) && cols%2===0) cols+=width/cols>2.25 ? 1 : -1
  const pitch=(width-1.25)/cols
  const knee=rise*.2, h=rise*(loft ? .7 : .68)
  const opening=pitch*(gallery ? .84 : loft ? .76 : hall ? .55 : meridian ? .7 : .66)
  if(street) {
    const door=entry.includes(index)
    lobby(t,width,door,profile)
    if(door) {
      const side=index%2, face=(side?p.w:p.d)*.5
      const yaw=index*Math.PI*.5, nx=Math.sin(yaw), nz=Math.cos(yaw)
      // The closed bronze doors are in front of the stone wall.
      const doors=face+.34
      t.ctx.solid(p.x+nx*doors,-17.53,p.z+nz*doors,7.3,3.14,.68,
        {tag:'threshold',yaw,grip:false,roof:false})
      // Frame and lamps project beyond either side of the canopy.
      const depth=face+.685
      for(const x of [-3.44,3.44]) {
        t.ctx.solid(p.x+nx*depth+nz*x,-16.04,p.z+nz*depth-nx*x,.72,5.92,.79,
          {tag:'trim',grip:false,roof:false,player:false,yaw})
      }
      const r=face+1.04
      t.ctx.solid(p.x+nx*r,-15.62,p.z+nz*r,
        side?1.89:6.58,.45,side?6.58:1.89)
    }
  }
  const side=index===2 || index===1
  const rooms=Array.from({length:n},()=>rand()<.22)
  const shaft=lyra || meridian
  const texture=washed?.tiles[meridian ? 5 : Math.abs(Math.round(top)+index)%5]
  if(matte) panel(matte,0,bottom,0,width,top-bottom-.19,wall,texture)
  for(let i=0;i<cols;i++) {
    const x=(i-(cols-1)*.5)*pitch
    if(p.pipes && index%2===0 && Math.abs(x)<3.2) continue
    const big=i===0 || i===cols-1 || i===(cols-1)*.5
    if(shaft) {
      const uvs=texture?.map(([u,v])=>{
        const left=texture[0][0],span=texture[1][0]-left
        return [left+(span*i+u-left)/cols,v]
      })
      const color=meridian ? (big ? 0x333f57 : gallery ? 0x45626e : 0x60546b)
        : (big ? 0x57303e : gallery ? 0x683b43 : 0x8f3e3d)
      panel(matte??b,x,floor+.14,.086,opening+.15,top-floor-1,color,uvs)
    }
    for(let j=0;j<n;j++) {
      const y=floor+rise*j+knee
      if(hall && street && index===2 && Math.abs(x)<2 && y<1.52) continue
      const bright=(rooms[j] ? .24 : .045)+(street&&j===0?.075:0)
      const roll=rand()
      room(t,x,y,shaft?.17:.102,opening,h,
        roll<bright ? 'bright' : roll<(side?.48:.28) ? 'soft' : 'dark',
        loft || gallery ? 'steel' : hall && j===n-1 ? 'arch' : 'home')
      if(hall) {
        const a=x-opening/2-.08, c=x+opening/2+.08, z=.29
        panel(b,x,y-.13,z,c-a,.13,trim)
        b.quad([a,y,z],[c,y,z],[c,y,.05],[a,y,.05],trim)
      }
      if(lyra && big && j!==0) {
        const z=.127
        b.tri([x-.26,y-.25,z],[x,y-.61,z],[x+.26,y-.25,z],0xb87e60)
      }
    }
  }
  // The piers divide each continuous stone sill into individual lights.
  if(!hall) {
    const end=width*.5-.53
    for(let j=0;j<n;j++) {
      const y=floor+rise*j+knee, last=j===0||j===n-1
      const ledge=loft ? trim : meridian ? 0x98847b : 0x985548
      const z=loft ? .32 : last ? .34 : .215
      panel(b,0,y-.142,z,end*2,.142,ledge)
      if(last || loft) b.quad([-end,y,z],[end,y,z],[end,y,.05],[-end,y,.05],trim)
    }
  }
  for(let j=0;j<=cols;j++) {
    const x=(j-cols/2)*pitch, edge=j===0||j===cols
    const fluted=shaft && (edge || Math.abs(j-cols/2)===1.5)
    const depth=fluted ? .52 : edge ? .36 : .28
    const high=top-floor-(fluted ? .27 : .55)
    const w=fluted ? .57 : edge ? .51 : shaft ? .32 : .38
    if(shaft || edge || loft || j%3===0) {
      fin(b,x,floor,depth,w,high,depth+.02,fluted ? trim : wall,false)
      if(fluted) {
        panel(b,x,floor+.56,depth+.05,w*.32,high-1.86,meridian ? 0xac866f : 0x9f6050)
        fin(b,x,top-1.81,depth+.11,w+.15,.91,.24,meridian ? granite : ember,false)
        panel(b,x,top-1.57,depth+.18,w*.57,.61,brass)
        fin(b,x,top-.92,depth+.17,w+.25,.19,.29,trim)
      }
    }
  }
  return {floor,rise,pitch,head:knee+h}
}

// Splayed metal shades below the factory cornice. Full-width courses carry
// the rhythm of the long runs of steel windows round the corners.
function shades(b,width,bottom,top) {
  const w=width/2-.45
  const brace=y=>{
    b.quad([-w,y-.36,.79],[w,y-.36,.79],[w,y,.1],[-w,y,.1],verdigris)
    b.quad([-w,y,.1],[w,y,.1],[w,y-.36,.79],[-w,y-.36,.79],iron)
    panel(b,0,y-.47,.8,w*2,.11,chalk)
  }
  brace(top-.48)
  if(bottom<0) {
    for(const i of [6,12]) {
      const y=-13.51+(top+12.83)*i/16
      brace(y+.12)
      panel(b,0,y-.57,.39,w*2,.18,brass)
    }
  }
}

export function tier(t,x,z,w,d,bottom,top,profile,wall,trim,entry,link,pipes) {
  const {b,ctx}=t
  const p={x,z,w,d,bottom,top,profile,wall,trim,entry,pipes,grid:[]}
  const height=top-bottom
  // On the two towers the glazing sits forward of the masonry. Follow
  // that surface so a climb clears the fluted uprights between windows.
  const sash=bottom>0 && (profile==='lyra'||profile==='meridian') ? .17 : 0
  ctx.solid(x,top-height*.5,z,w+2*sash,height,d+2*sash)
  if(!t.matte) b.box(x,bottom+(height-.14)*.5,z,w,height-.14,d,wall)
  b.box(x,top-.61,z,w+.48,.24,d+.48,granite)
  b.box(x,top-.31,z,w+.77,.4,d+.77,trim)
  b.box(x,top-.07,z,w+.64,.14,d+.64,iron)
  tile(t.matte??b,x,top+.036,z,w-.18,d-.18,profile==='meridian' ? 0x947988 : {kind:'tar',color:0x74657c},
    t.washed?.tiles[w>d ? 6 : 7])
  faces(t,p,(i,width)=>{
    p.grid.push(bays(t,p,width,i))
    if(profile==='loft') shades(b,width,bottom,top)
    function lip(a,c) {
      b.box((a+c)/2,top+.12,.12,c-a,.29,.33,trim)
      b.box((a+c)/2,top+.29,.12,c-a+.08,.098,.38,profile==='meridian'?brass:chalk)
    }
    const end=width/2+.205
    if(link?.face===i) {
      const mid=(link.z-z)*(i===1?-1:1)
      lip(-end,mid-link.width*.5)
      lip(mid+link.width*.5,end)
    } else lip(-end,end)
    t.cut()
  })
  return p
}
