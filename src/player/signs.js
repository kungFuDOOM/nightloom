import {Vector3,Vector4,MathUtils} from 'three'

const {smoothstep,clamp}=MathUtils
// The thin returns of a sign should change where the sole rests without
// turning the window, the trim and the backing into three new ledges.
export function registerPanel(ctx,x,z,yaw,u,bottom,w,h,thickness,cast){
  if(w<.98||h<.95||thickness<.05)return
  const nx=Math.sin(yaw),nz=Math.cos(yaw)
  const panels=ctx.panels??=[]
  const throwM=clamp(1.91*Math.sqrt(w*h),4.6,48)
  panels.push({x:x+u*nz,z:z-u*nx,nx,nz,bottom,top:bottom+h,w:w*.5,thickness,cast,throwM})
  ctx.u.panelCast??={value:Array.from({length:3},()=>new Vector4(0,0,0,0))}
}

// Project each luminous sign to the nearest point on its face. Accumulate
// its direction per ink so that the red light from a window on the left
// never steals the blue rim from the other side of the street.
function tint(ctx,p){
  const channels=ctx.u.panelCast?.value
  if(!channels)return
  for(const c of channels)c.set(0,0,0,0)
  for(const b of ctx.panels){
    const x=p.x-b.x,z=p.z-b.z
    const front=x*b.nx+z*b.nz-b.thickness
    if(front<-.06||front>b.throwM)continue
    const u=x*b.nz-z*b.nx
    const across=u-clamp(u,-b.w,b.w)
    const up=clamp(p.y+1,b.bottom,b.top)-p.y-1
    const d=Math.sqrt(.049+front*front+across*across+up*up)
    if(d>b.throwM)continue
    const dx=-across*b.nz-front*b.nx,dz=across*b.nx-front*b.nz
    const pulse=smoothstep(front,-.06,.24)*(1-smoothstep(d,0,b.throwM))
    const power=pulse*(.57+.43*front/d)*smoothstep(b.throwM,2,11)
    for(let i=0;i<3;i++){
      const c=channels[i],w=power*b.cast[i],q=w/d
      c.x+=q*dx
      c.y+=q*up
      c.z+=q*dz
      c.w+=w
    }
  }
}

export function onSigns(ctx){
  const shift=new Vector3(),target=new Vector3()

  // Shop trim is drawn in the facade frame, including the sloped pieces
  // of a rolled awning. Work from those faces in the same frame as the IK.
  const trim=(ctx.shapes||[]).filter(s=>s.tag==='trim'&&s.player===false&&s.h<=1.1&&s.w>1&&s.d<1.36)
  const pose=ctx.actor?.root?.userData||{}
  const front={surfaces:[]}
  const launch=new Vector3(),normal=new Vector3()
  let passing=false

  const awnings=trim.filter(s=>s.d>=.38||s.slope)
  // A jump or a fall can cross the canvas without a prior wall plant.
  // Aim for its outer edge. Spread the approach over the depth of the
  // slope and the distance covered in the next fraction of a second.
  function airborne(p,v,dt){
    const below=Math.max(1.62,-v.y*.19)
    // On a short hop the head and reaching hand come through first.
    const upright=1-smoothstep(-v.y,9,13)
    const above=Math.max(2.72+.29*upright,1.5+v.y*.16)
    let best=target.length()
    for(const s of awnings){
      const y=s.y-p.y
      if(y< -below-1||y>above+1)continue
      const x=p.x-s.x,z=p.z-s.z
      if(Math.max(Math.abs(x),Math.abs(z))>s.w*.5+3)continue
      const nx=Math.sin(s.yaw),nz=Math.cos(s.yaw)
      const gap=x*nx+z*nz-s.d*.5
      if(gap>=.82||gap+s.d<.12)continue
      const across=Math.abs(x*nz-z*nx)-s.w*.5
      const width=Math.max(.95,Math.abs(v.x*nz-v.z*nx)*.14)
      if(across>width)continue
      const slope=(s.slope||0)*s.d,face=y+slope*.5
      const enter=smoothstep(face+s.h*.5,-below+Math.min(0,slope),.47)
      const leave=1-smoothstep(face-s.h*.5,.99+.38*upright,above)
      const reach=(.82-gap)*enter*leave*(1-smoothstep(across,.5,width))
      if(reach<=best)continue
      target.set(nx*reach,0,nz*reach)
      best=reach
    }
    const rate=clamp(Math.max(-v.y*.72,v.y*1.6),11.5,17)
    shift.lerp(target,Math.min(1,dt*rate/Math.max(.001,target.distanceTo(shift))))
    return shift
  }

  function storefront(p,a,dt){
    const climbing=a.mode==='wall'&&a.wall&&!a.lip
    if(!climbing&&(!passing||a.mode!=='jump'&&a.mode!=='air')){
      if(passing&&(a.mode==='land'||a.mode==='ground'))shift.setScalar(0)
      passing=false
      return
    }
    // A kick or drop can interrupt the plant. Subtract the real outward
    // travel from the clearance so the actor rejoins the motor in flight.
    const n=climbing?a.wall:normal
    const out=climbing?0:(p.x-launch.x)*n.x+(p.z-launch.z)*n.z
    const room=climbing?0:.24*smoothstep(a.age+.015,0,.05)*(1-smoothstep(a.age,.08,.2))
    let reach=0,projection=0
    front.surfaces.length=0
    for(const s of trim){
      if(s.y<p.y-1.45||s.y>p.y+3.45)continue
      const x=p.x-s.x,z=p.z-s.z
      const across=Math.abs(x*n.z-z*n.x)-s.w*.5
      if(across>.76||n.x*Math.sin(s.yaw)+n.z*Math.cos(s.yaw)<.9999)continue
      const depth=.3501+s.d*.5+out-x*n.x-z*n.z
      if(depth<.27||depth>1.3||depth-s.d<-.045)continue
      // A thin course by itself does not warrant a jump. Once in the air
      // the same molding can catch a toe just above the canvas.
      if(!passing&&depth<.35&&s.h<.2&&!s.slope)continue
      const center=s.y+(s.slope||0)*s.d*.5-p.y
      const bottom=center-s.h*.5,top=center+s.h*.5
      const weight=1-smoothstep(across,.42,.76)
      const approach=1-smoothstep(bottom,climbing?1.52:1.57,climbing?2.72:2.49)
      const away=smoothstep(top,-.69,climbing?.79:.23)
      if(!s.slope&&bottom<2.05&&top>-.3)front.surfaces.push({bottom,top,depth:depth*weight})
      reach=Math.max(reach,((depth+.01+room)*approach*away-out)*weight)
      // All the folds contribute clearance. Keep the grip on the foremost
      // band as the lower body passes it and the folds recede.
      if(top< -1.16||bottom>2.72||depth*weight<=projection+.001)continue
      projection=depth*weight
      Object.assign(front,{depth,bottom,top,weight})
    }
    if(reach>target.length()){
      target.copy(n).multiplyScalar(reach)
      if(projection&&climbing){
        pose.shop=front
        launch.copy(p)
        normal.copy(n)
        passing=true
      }
    }
    if(passing){
      shift.lerp(target,Math.min(1,dt*(climbing?12:17)/Math.max(.001,target.distanceTo(shift))))
      front.shift=shift.dot(normal)
      front.edge=.3501+front.shift-front.depth
      if(shift.lengthSq()<1e-8){
        passing=false
        shift.setScalar(0)
      }
    }
  }

  return function seat(p,a,dt){
    pose.shop=null
    if(!dt)passing=false
    tint(ctx,p)
    if(!dt)return shift.set(0,0,0)
    const n=a.wall||a.ascent
    target.set(0,0,0)
    if(n && ctx.panels){
      const distance=a.wall ? .3501 : a.holdDist
      let stand=0
      for(const b of ctx.panels){
        if(n.x*b.nx+n.z*b.nz<.965)continue
        const dx=p.x-b.x,dz=p.z-b.z
        const inset=dx*b.nx+dz*b.nz-distance
        if(inset<-.1||inset>=b.thickness)continue
        const across=Math.abs(dx*b.nz-dz*b.nx)-b.w
        // Clear the frame before a raised knee or a reaching hand arrives.
        const x=1-smoothstep(across,.4,1.13)
        const y=smoothstep(p.y,b.bottom-2.32,b.bottom-1.36)*(1-smoothstep(p.y,b.top-.21,b.top+.56))
        stand=Math.max(stand,(b.thickness-inset)*x*y)
      }
      if(a.mode==='vault')stand*=1-smoothstep(a.age,0,.127)
      target.copy(n).multiplyScalar(stand)
    }
    storefront(p,a,dt)
    if(!passing&&(a.mode==='air'||a.mode==='jump'||a.mode==='swing'))return airborne(p,a.velocity,dt)
    if(passing||!target.lengthSq()&&!shift.lengthSq())return shift
    shift.lerp(target,1-Math.exp(-dt*(target.lengthSq()>shift.lengthSq()?43:29)))
    if(shift.lengthSq()<.00000001)shift.set(0,0,0)
    return shift
  }
}
