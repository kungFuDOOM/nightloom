// The old freight line ran at second and third storey level. A few of the
// bridges still carry goods. The others became enclosed walks or terraces.
export const iron = { color:0x414455, kind:'iron' }
export const tar = { color:0x393444, kind:'tar' }
export const zinc = { color:0x9da0a0, kind:'zinc' }
export const brass = { color:0xc98e4d, kind:'zinc' }
export const teal = { color:0x447477, kind:'iron' }
export const patina = { color:0x68948a, kind:'iron' }
export const rust = { color:0x9f5237, kind:'iron' }
export const ochre = { color:0xd69028, kind:'paint' }
export const lamp = { color:0xffb45e, kind:'light', glow:-2.1 }
export const cream = { color:0xe0bf94, kind:'stone' }

export function strip(b, x0, y0, z, x1, y1, width, mat) {
  const s = .5*width/Math.hypot(y1-y0,x1-x0), dx = s*(y1-y0), dy = s*(x0-x1)
  b.quad([x0+dx,y0+dy,z],[x1+dx,y1+dy,z],[x1-dx,y1-dy,z],[x0-dx,y0-dy,z],mat)
}

export function panel(b, x0, y0, x1, y1, z, mat) {
  b.quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],mat)
}

// Chiselled corners on the canopy of the mutual and the sign over the
// rope works. Unit strokes let the design survive a change of scale.
export function lettering(b,name,y,z,s,spacing,paint){
  const type={
    B:[[0,0,0,9,5,9,6,8,6,6,5,5,0,5],[5,5,6,4,6,1,5,0,0,0]],
    P:[[0,0,0,9,5,9,6,8,6,6,5,5,0,5]],
    O:[[1,0,0,1,0,8,1,9,5,9,6,8,6,1,5,0,1,0]],
    R:[[0,0,0,9,5,9,6,8,6,6,5,5,0,5],[2,5,6,0]],
    T:[[0,9,6,9],[3,9,3,0]],
    E:[[6,0,0,0,0,9,6,9],[0,5,4,5]],
    F:[[0,0,0,9,6,9],[0,5,4,5]],
    S:[[6,8,5,9,1,9,0,8,0,6,1,5,5,5,6,4,6,1,5,0,1,0,0,1]],
    M:[[0,0,0,9,3,4,6,9,6,0]],
    U:[[0,9,0,1,1,0,5,0,6,1,6,9]],
    A:[[0,0,0,6,3,9,6,6,6,0],[0,4,6,4]],
    L:[[0,9,0,0,6,0]]
  }
  for(let i=0;i<name.length;i++){
    const u=(i-(name.length-1)*.5)*spacing-3*s
    for(const path of type[name[i]]??[]) for(let j=0;j<path.length-2;j+=2) {
      strip(b,u+s*path[j],y+s*path[j+1],z,u+s*path[j+2],y+s*path[j+3],1.1*s,paint)
    }
  }
}

export function band(b,x,y,z,r,d,style,n=12){
  b.rod([x,y-d*.5,z],[x,y+d*.5,z],r,style,n,r,false)
}

export function ties(b, x0, x1, y, z, coat = iron, height = 1.08){
  const count = Math.max(1,Math.ceil((x1-x0)/2.35))
  for(let i=0;i<=count;i++) b.box(x0+(x1-x0)*i/count,y+height*.5,z,.065,height,.065,coat)
  b.box((x0+x1)*.5,y+height,z,x1-x0+.055,.075,.076,coat)
  b.box((x0+x1)*.5,y+height*.55,z,x1-x0,.044,.048,coat)
}

// Along the record gallery the counters show through the glass. Half
// of the counters hold ledgers, the others have potted aspidistras.
function records(b,u,w,step,j,side){
  const bright=(j+side*2)%5===0, plant=(j+side)%2===1
  const sx=j%2?1:-1, x=step*.19*sx
  const desk=bright?0x76484a:0x3e3548, ink=bright?0x50373a:0x363046
  b.push(u+step*.5,0,w+.087)
  const l=x-step*.177, r=x+step*.177
  panel(b,l,1.412,r,1.56,0,desk)
  for(const k of [-1,1]){
    const post=x+k*step*.145
    panel(b,post-.05,.763,post+.05,1.461,.001,ink)
  }
  if(plant){
    panel(b,x-.242,1.549,x+.242,1.942,.006,bright?0x974336:0x633946)
    panel(b,x-.282,1.88,x+.282,1.98,.011,ink)
    for(let i=0;i<6;i++){
      const v=x+(i-2.5)*.228, t=2.41+(i%3)*.195
      b.tri([x,1.958,.006],[v-.106,t-.084,.006],[v+.108,t+.141,.006],i%2?0x375349:ink)
    }
  }else{
    for(let i=0;i<8;i++){
      const v=x-.513+i*.115,t=1.88+(i%3)*.071
      panel(b,v,1.557,v+.101,t,.007,i%3?desk:ink)
      panel(b,v+.016,t-.113,v+.092,t-.062,.013,bright?0xc17c60:0x625563)
    }
    strip(b,x+.443,1.579,.008,x+.616,1.926,.109,ink)
  }
  if((j+side)%3!==1){
    const v=-x, t=3.23+(j%3)*.115
    panel(b,v-.026,t,v+.026,4.234,.006,ink)
    b.quad([v-.429,t-.254,.009],[v+.429,t-.254,.009],[v+.167,t,.009],[v-.167,t,.009],ink)
    panel(b,v-.381,t-.302,v+.381,t-.256,.013,bright?lamp:0xc68865)
  }
  b.pop()
}

// Draw one end of a bridge into each party wall. The narrow orange lamps
// are hung below it so they are visible from the street, even at blue hour.
export function passage(p, ax,az, bx,bz, y, style='walk', coat=teal){
  const x=(ax+bx)*.5, z=(az+bz)*.5, yaw=Math.atan2(az-bz,bx-ax)
  const len=Math.hypot(bx-ax,bz-az), a=len*.5, arches=len>=18
  const hall=style==='gallery', roof=style!=='walk'
  const h=hall?5.2:roof?3.35:0, w=hall?3.12:roof?1.92:1.64
  const cells=Math.max(3,Math.round(len/(hall?4.8:3.85))), step=len/cells
  const arch=u=>-.55-(hall?4.5:2.25)*u*u*u*u
  p.solid(x,y+(h-.64)*.5,z,len,h+.64,w*2,{yaw})
  if(arches) for(const end of [-1,1]) for(const side of [-1,1]){
    // Each lower flange is a continuation of the enclosed span. Its
    // upper edge stays inside the gallery as the underside curves down.
    for(let i=0;i<4;i++){
      const t=end*a*(i+.5)/4, z0=side*w, pitch=a*.25
      const lo=arch(i/4)-.39, hi=arch((i+1)/4)-.39, drop=-.56-hi
      p.solid(x+t*Math.cos(yaw)+z0*Math.sin(yaw),y+(lo+hi+drop)*.5,z-t*Math.sin(yaw)+z0*Math.cos(yaw),
        .39,drop,pitch,{yaw:yaw+Math.PI*.5,slope:end*(hi-lo)/pitch,roof:false})
    }
  }
  if(!roof) for(const d of [-1,1]) {
    p.solid(x+Math.sin(yaw)*w*d,y+.53,z+Math.cos(yaw)*w*d,len,1.06,.11,{yaw,grip:false,roof:false})
  }
  p.draw(Infinity,b=>{
    b.push(x,y,z,yaw)
    b.box(0,-.32,0,len+.08,.64,2*w+.18,iron)
    if(roof) b.box(0,h*.5,0,len+.12,h,2*w,{kind:'glass',color:hall?0x716674:0x556574})
    if(arches) for(const d of [-1,1]) {
      for(let i=-4;i<4;i++){
        const u=i/4, v=(i+1)/4
        b.quad([a*u,arch(u)-.36,d*w],[a*v,arch(v)-.36,d*w],[a*v,-.53,d*w],[a*u,-.53,d*w],coat)
      }
    }
    if(hall) {
      b.box(0,h+.11,0,len-.14,.32,2*w+.36,coat)
      b.box(0,h+.29,0,len-.7,.135,2*w-1.94,{kind:'zinc',color:0x778486})
    }
    b.pop()
  })
  p.draw(240,b=>{
    b.push(x,y,z,yaw)
    if(roof&&!hall)b.box(0,h,0,len+.06,.41,w*2+.42,coat)
    for(let side=0;side<2;side++){
      b.push(0,0,0,side*Math.PI)
      if(roof) for(let i=0;i<cells;i++){
        const u=-a+step*i
        strip(b,u,i%2?h-.1:0,w+.21,u+step,i%2?0:h-.1,hall?.47:.31,coat)
      }
      else b.box(0,1.03,w,len,.095,.125,ochre)
      if(arches) for(let i=-4;i<4;i++){
        const u=i/4,v=(i+1)/4
        strip(b,a*u,arch(u)-.35,w+.09,a*v,arch(v)-.35,.29,iron)
      }
      b.pop()
    }
    b.pop()
  })
  p.draw(125,b=>{
    b.push(x,y,z,yaw)
    for(let side=0;side<2;side++){
      b.push(0,0,0,side*Math.PI)
      if(roof){
        b.box(0,.23,w+.03,len,.46,.23,coat)
        b.box(0,h-.32,w+.02,len,.23,.21,iron)
        b.box(0,h+.036,w+.276,len,.18,.294,hall?brass:iron)
        b.box(0,h-.84,w+.173,len,.087,.16,iron)
        if(hall) b.box(0,h+.29,w-.57,len-.35,.12,.21,brass)
      }else b.box(0,.49,w,len,.08,.09,iron)
      for(let i=0;i<=cells;i++){
        const u=-a+step*i
        b.box(u,(roof?h*.5:.52),w+.08,.16,roof?h:1.06,.18,coat)
        if(i===cells) break
        if(roof){
          const hot=((i+side*2)%5===0)
          const inner=hot?{kind:'glass',color:0xbd7657,glow:-.94}:{kind:'glass',color:0x545573}
          panel(b,u+.12,.49,u+step*.48,h-.98,w+.04,inner)
          panel(b,u+step*.51,.49,u+step-.13,h-.98,w+.04,i%2?0x695b6b:inner)
          panel(b,u+.13,.54,u+step-.13,.77,w+.088,iron)
          strip(b,u+step*.18,h*.24,w+.098,u+step*.47,h*.64,.24,hot?0xd98865:0x74798a)
          for(let j=1;j<4;j++) b.box(u+j*step*.25,h*.5,w+.06,.065,h-.64,.08,iron)
          b.box(u+step*.5,h-.93,w+.095,step,.1,.08,iron)
          if((i+side)%3!==1){
            const tint=(i+side)%2?0xffc580:0xd78566
            panel(b,u+.12,h-.87,u+step-.12,h-.46,w+.024,{color:tint,glow:-1.21,kind:'glass'})
          }
        }else{
          const v=u+step*.5
          b.box(v,.5,w,.072,1,.11,iron)
          b.box(v,.085,w,step,.135,.12,coat)
        }
        b.box(u+step*.5,-.18,w+.15,step,.11,.115,hall?brass:ochre)
      }
      if(arches){
        b.box(0,-.47,w+.13,len,.12,.19,iron)
        for(let i=-4;i<4;i++){
          const u=i/4,v=(i+1)/4
          b.beam([a*u,arch(u)-.37,w],[a*v,arch(v)-.37,w],.39,.14,coat)
          b.quad([a*u,arch(u)-.39,w-.24],[a*v,arch(v)-.39,w-.24],
            [a*v,arch(v)-.39,w+.24],[a*u,arch(u)-.39,w+.24],iron)
          if(Math.abs(i)>1) b.box(u*a,(arch(u)-.88)*.5,w+.05,.12,-arch(u)-.06,.11,iron)
        }
      }
      if(!roof){
        b.push(-a,0,0,Math.PI*.5)
        b.box(0,1.37,0,2,2.74,.36,iron)
        panel(b,-.81,.1,.81,2.53,.22,teal)
        panel(b,-.54,1.35,.54,2.3,.24,{color:0xdc9575,kind:'glass',glow:-.91})
        b.pop()
      }
      b.pop()
    }
    for(let j=0;j<cells;j++){
      const u=-a+step*(j+.5)
      b.box(u,-.73,0,.21,.29,w*2,iron)
      if(roof){
        const height=h+(hall?.39:.244)
        for(const k of [-.25,.25]) b.box(u+step*k,height,0,.079,.085,hall?2*w-1.74:2*w+.34,zinc)
        if(hall&&j%2){
          b.box(u,height+.034,0,2,.17,.91,iron)
          for(let k=0;k<5;k++) b.box(u-.69+k*.344,height+.139,0,.173,.061,.77,teal)
        }
      }
      if(!(j%2)){
        b.box(u,-.9,0,.59,.26,1.65,coat)
        b.box(u,-1.04,0,.45,.075,1.44,lamp)
      }
    }
    b.pop()
  })
  p.draw(70,b=>{
    b.push(x,y,z,yaw)
    b.box(0,-.79,-w*.44,len,.145,.13,brass)
    for(let side=0;side<2;side++){
      b.push(0,0,0,side*Math.PI)
      for(let j=0;j<=cells;j++){
        const u=-a+step*j
        panel(b,u-.25,-.55,u+.25,.24,w+.275,coat)
        for(let i=0;i<4;i++) b.box(u+(i&1?.16:-.16),i<2?-.4:.13,w+.3,.065,.072,.058,zinc)
        if(j===cells) break
        if(roof){
          strip(b,u,j%2?h-.2:.03,w+.32,u+step,j%2?.03:h-.2,.06,hall?brass:zinc)
          if(hall)records(b,u,w,step,j,side)
        }
        else for(let i=0;i<6;i++){
          const v=u+step*i/6
          panel(b,v-.022,.06,v+.022,.96,w+.05,iron)
        }
        b.box(u+step*.42,-.55,w+.215,step*.66,.032,.042,zinc)
      }
      b.pop()
    }
    b.pop()
  })
}
