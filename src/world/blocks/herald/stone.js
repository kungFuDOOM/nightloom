// Plan edges run left to right as viewed from the pavement. The same edges
// supply all the window cards, the mitres on the cornices and the roof.
export const ground=-19.05, sides=[-1,1], pi=Math.PI
export const iron=color=>({kind:'iron',color})
export const stone=color=>({kind:'stone',color})
export const zinc=color=>({kind:'zinc',color})
export const lamp=(color,glow=1.18)=>({kind:'glass',color,glow})
export const ink=iron(0x27243b), brass=zinc(0xc39255), gilt=zinc(0xfed48a)
export const filament=lamp(0xffd698,1.52), warning=lamp(0xff4836,2)
export const roof={color:0x535569,kind:'tar'}

export function face(b,x,y,z,w,h,p,uv) {
  const a=x-w/2, d=x+w/2
  b.quad([a,y,z],[d,y,z],[d,y+h,z],[a,y+h,z],p,uv)
}

// An applied relief with a cast shadow on its return. Suppress both
// end faces for shafts that meet a sill at both ends.
export function pier(b,x,y,t,w,d,p,shade=p,z=0,ends=false) {
  const a=x-w/2,c=x+w/2
  face(b,x,y,d,w,t-y,p)
  b.quad([a,y,z],[a,y,d],[a,t,d],[a,t,z],shade)
  b.quad([c,y,d],[c,y,z],[c,t,z],[c,t,d],shade)
  if(ends) {
    b.quad([a,t,d],[c,t,d],[c,t,z],[a,t,z],p)
    b.quad([a,y,z],[c,y,z],[c,y,d],[a,y,d],shade)
  }
}

export function bevel(w,d,c) {
  const x=w/2,z=d/2
  return [[-x+c,z],[x-c,z],[x,z-c],[x,-z+c],[x-c,-z],[-x+c,-z],[-x,-z+c],[-x,z-c]]
}

export function circle(n,r,z=0) {
  return Array.from({length:n},(_,i)=>{
    const t=(i-.5)*2*pi/n
    return [r*Math.sin(t),z+r*Math.cos(t)]
  })
}

export function cap(b,plan,y,p,x=0,z=0) {
  for(let i=0;i<plan.length;i++) {
    const [l,a]=plan[i], [r,c]=plan[(i+1)%plan.length]
    b.tri([l,y,a],[r,y,c],[x,y,z],p)
  }
}

export function course(b,plan,y,next,t,p) {
  for(let i=0;i<plan.length;i++) {
    const j=(i+1)%plan.length
    b.quad([plan[i][0],y,plan[i][1]],[plan[j][0],y,plan[j][1]],
      [next[j][0],t,next[j][1]],[next[i][0],t,next[i][1]],Array.isArray(p)?p[i%p.length]:p)
  }
}

// Offset both ends to the intersection of adjacent parallel edges.
function offset(plan,d) {
  if(!d)return plan
  const norms=plan.map(([x,z],i)=>{
    const [u,v]=plan[(i+1)%plan.length],w=Math.hypot(u-x,v-z)
    return [(z-v)/w,(u-x)/w]
  })
  return plan.map(([x,z],i)=>{
    const [a,c]=norms[(i+plan.length-1)%plan.length], [u,v]=norms[i]
    const k=d/(1+a*u+c*v)
    return [x+(a+u)*k,z+(c+v)*k]
  })
}

export function cornice(b,plan,y,profile) {
  let last=offset(plan,profile[0][1])
  for(let i=1;i<profile.length;i++) {
    const [h,d,p]=profile[i], next=offset(plan,d)
    course(b,last,y+profile[i-1][0],next,y+h,p)
    last=next
  }
}

export function site(ctx,r,b,kit) {
  const {upper,matte,art,glass}=kit
  function solid(x,y,z,w,h,d,yaw=0,opts={}) {
    ctx.solid(x+r.x,y,z+r.z,w,h,d,{yaw,...opts})
  }
  function block(w,d,y,t) {
    solid(0,(y+t)/2,0,w,t-y,d)
  }
  function round(r,y,t) {
    solid(0,(y+t)/2,0,r*2,t-y,r*2,0,{r})
  }
  function mitre(w,d,c,y,t) {
    block(w-2*c,d,y,t)
    block(w,d-2*c,y,t)
    for(const sx of sides)for(const sz of sides)
      solid(sx*(w/2-c),(y+t)/2,sz*(d/2-c),Math.SQRT2*c,t-y,Math.SQRT2*c,pi/4)
  }
  function wall(x,z,yaw,w,draw) {
    const batch=[b,upper,matte,art,glass]
    const ct=Math.cos(yaw), st=Math.sin(yaw)
    for(const g of batch)g.push(x,0,z,yaw)
    const part=(u,y,v,width,h,d,opts)=>
      solid(x+u*ct+v*st,y,z-u*st+v*ct,width,h,d,yaw,opts)
    const contact=(u,y,v,width,depth,opacity)=>
      ctx.contact(r.x+x+u*ct+v*st,y,r.z+z-u*st+v*ct,width,depth,opacity,yaw)
    const detail=fn=>kit.detail(g=>{
      g.push(x,0,z,yaw)
      fn(g)
      g.pop()
    })
    const panel=(u,v,width,y,t,n,m,index,tint,seed)=>{
      upper.push(u,0,v)
      kit.panel(width,y,t,n,m,index,tint,seed)
      upper.pop()
    }
    const window=(u,y,v,width,h,type,state,seed,flip=false)=>{
      const {style,uv}=kit.atlas.pane(type,state,seed,flip)
      face(glass,u,y,v,width,h,style,uv)
    }
    const wash=(y,t,p,k=5)=>face(matte,0,y,0,w,t-y,p,kit.washed.tiles[k])
    draw({w,part,contact,detail,panel,window,wash,b,tiles:kit.storefronts.tiles,art})
    for(const g of batch)g.pop()
  }
  function around(plan,draw) {
    for(let i=0;i<plan.length;i++) {
      const [a,h]=plan[i],[c,k]=plan[(i+1)%plan.length]
      wall((a+c)/2,(h+k)/2,Math.atan2(h-k,c-a),Math.hypot(c-a,k-h),s=>draw(s,i))
    }
  }
  return {b,r,kit,solid,block,round,mitre,wall,around}
}

// Enamel inlays on a flat fascia. Strokes are cut on a ten-part grid.
const alphabet={
  A:[[0,0,3,10,6,0],[1,3,5,3]],
  B:[[0,0,0,10,4.5,10,6,8.5,6,6.5,4.5,5,0,5],[4.5,5,6,3.5,6,1.5,4.5,0,0,0]],
  D:[[0,0,0,10,4,10,6,8,6,2,4,0,0,0]],
  E:[[6,0,0,0,0,10,6,10],[0,5,4,5]],
  H:[[0,0,0,10],[6,0,6,10],[0,5,6,5]],
  I:[[3,0,3,10],[1,0,5,0],[1,10,5,10]],
  K:[[0,0,0,10],[6,10,0,4],[2,6,6,0]],
  L:[[0,10,0,0,6,0]],
  M:[[0,0,0,10,3,4,6,10,6,0]],
  N:[[0,0,0,10,6,0,6,10]],
  R:[[0,0,0,10,4.5,10,6,8.5,6,6,4.5,4.5,0,4.5],[2,4.5,6,0]],
  S:[[6,9,4.5,10,1.5,10,0,8.5,0,6.5,1.5,5.5,4.5,4.5,6,3.5,6,1.5,4.5,0,1.5,0,0,1]],
  T:[[0,10,6,10],[3,10,3,0]],
}
export function label(b,text,x,y,z,w,h,p) {
  const unit=w/(text.length*11-5), weight=h*.063
  for(let i=0;i<text.length;i++)for(const path of alphabet[text[i]]||[]) {
    for(let j=2;j<path.length;j+=2) {
      const a=x-w/2+unit*(11*i+path[j-2]),c=y+h*path[j-1]/10
      const u=x-w/2+unit*(11*i+path[j]),v=y+h*path[j+1]/10
      const f=weight/Math.hypot(u-a,v-c),dx=f*(u-a),dy=f*(v-c)
      b.quad([a+dy-dx*.6,c-dx-dy*.6,z],[u+dy+dx*.6,v-dx+dy*.6,z],
        [u-dy+dx*.6,v+dx+dy*.6,z],[a-dy-dx*.6,c+dx-dy*.6,z],p)
    }
  }
}

// Clipped glass transom and masonry voussoirs over a pair of doors.
export function fan(b,x,y,z,r,h,p,edge,spokes=10) {
  const at=(i,d,lift)=>[x+Math.cos(i*pi/spokes)*(r+d),y+Math.sin(i*pi/spokes)*(h+d),z+lift]
  for(let i=0;i<spokes;i++) {
    b.tri([x,y,z],at(i,0,0),at(i+1,0,0),i%2?p:ink)
    b.quad(at(i,0,.1),at(i,.16,.1),at(i+1,.16,.1),at(i+1,0,.1),i%3?edge:brass)
    b.quad(at(i,0,0),at(i,0,.1),at(i+1,0,.1),at(i+1,0,0),ink)
    b.quad(at(i,.16,.1),at(i,.16,-z),at(i+1,.16,-z),at(i+1,.16,.1),edge)
  }
  face(b,x,y-.12,z+.14,2*r+.44,.14,brass)
}

export function foyer(s,design,title,doors=1) {
  const {b,w,part,detail,tiles,art}=s
  const {dark,mid,light}=design, base=ground+.025
  const span=doors===1?2.38:doors*1.74
  const width=Math.min(w-.4,span+1.43)
  face(b,0,ground,.05,width,3.49,dark)
  for(let j=0;j<doors;j++) {
    const x=1.74*(j-(doors-1)/2)
    face(art,x,base,.102,1.68,2.94,lamp(0xffd9b1,.83),tiles.doors[1])
  }
  for(const a of sides) {
    const x=(width/2-.23)*a
    pier(b,x,ground,ground+3.27,.53,.456,mid,dark)
    pier(b,x,ground+1.37,ground+2.61,.143,.54,filament,brass,.45,true)
  }
  const top=ground+3.76
  b.box(0,top-.333,.709,width+.46,.663,1.415,dark)
  for(const y of [top-.617,top-.115])b.box(0,y,.742,width+.53,.053,1.446,brass)
  part(0,top-.333,.709,width+.46,.663,1.415)
  if(title)label(b,title,0,top-.51,1.461,width*.74,.307,lamp(0xffdc8d,1.18))
  detail(g=>{
    for(const x of sides) {
      for(let i=0;i<2;i++) {
        const a=x*(width/2-.12)
        g.box(a,ground+1.329+i*1.328,.496,.205,.069,.163,brass)
      }
      const a=x*(width/2-.323)
      g.beam([a,top,.989],[a,top+1.073,.113],.04,.053,brass)
    }
    for(let k=-2;k<=2;k++)g.box(k*width*.19,top-.677,.74,width*.145,.031,.37,filament)
    for(let i=0;i<=doors;i++)pier(g,(i-doors/2)*1.74,base,ground+3.11,.073,.153,light,brass,.09)
    g.box(0,base+.003,.166,width-.09,.055,.317,light)
  })
}
