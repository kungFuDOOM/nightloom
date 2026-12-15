// Facade coordinates look out at the street. All heights in this kit use
// the same datum, even where a bay curves around the corner.
export const coat = (color,kind='paint',glow=0)=>({color,kind,glow})
export const brass = coat(0xda985e,'zinc'), iron = coat(0x342d43,'iron')
export const lead = coat(0x5b5968,'iron'), patina = coat(0x447172,'zinc')
export const chalk = coat(0xdbc3a8,'stone'), shade = coat(0x543849,'stone')
export const lamp = coat(0xffbc72,'glass',-1.55)

export function plane(b,x,y,w,h,z,paint,uv) {
  const l=x-w*.5,r=x+w*.5
  b.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],paint,uv)
}

export function pier(b,x,y,w,h,z,paint,side=paint) {
  const l=x-w*.5,r=x+w*.5
  plane(b,x,y,w,h,z,paint)
  b.quad([l,y,0],[l,y,z],[l,y+h,z],[l,y+h,0],side)
  b.quad([r,y,z],[r,y,0],[r,y+h,0],[r,y+h,z],side)
}

export function sill(b,x,y,w,z,paint,top=chalk,h=.145) {
  plane(b,x,y-h,w,h,z,paint)
  b.quad([x-w*.5,y,z],[x+w*.5,y,z],[x+w*.5,y,0],[x-w*.5,y,0],top)
}

// The face of a masonry sill stays legible from the far bank. The thin
// return is only visible from above during a close flyby.
export function ledges(b,near) {
  const tops=[]
  near(g=>{
    for(const [l,r,y,z,paint] of tops)
      g.quad([l,y,z],[r,y,z],[r,y,0],[l,y,0],paint)
  })
  return (x,y,w,z,paint,top,h=.145)=>{
    plane(b,x,y-h,w,h,z,paint)
    tops.push([x-w/2,x+w/2,y,z,top])
  }
}

// Extents of the folded sheet or ashlar as seen in a section drawing.
// All four elevations meet at the same mitre, including the soffit.
export function mould(b,w,y,path) {
  for(let j=1;j<path.length;j++) {
    const [a,v]=path[j-1],[c,u,paint]=path[j]
    b.quad([-w/2-v,y+a,v],[w/2+v,y+a,v],[w/2+u,y+c,u],[-w/2-u,y+c,u],paint)
  }
}

export function solid(d,x,y,z,w,h,depth,options) {
  d.ctx.solid(x+d.r.x,y+h*.5,z+d.r.z,w,h,depth,options)
}

export function drum(d,x,z,y,top,r) {
  solid(d,x,y,z,r*2,top-y,r*2,{r})
}

// Ridge cover folded from sheet metal, continuous at each bend of the
// hip. Its two visible faces pick up sunlight from opposite directions.
export function batten(b,a,c,w,paint,yaw=0) {
  const s=Math.sin(yaw),t=Math.cos(yaw)
  const side=([x,y,z],k)=>[x+t*w*k,y,z-s*w*k]
  const peak=([x,y,z])=>[x+s*w*.71,y+w*.77,z+t*w*.71]
  b.quad(side(a,-1),peak(a),peak(c),side(c,-1),paint)
  b.quad(peak(a),side(a,1),side(c,1),peak(c),paint)
}

export function orient(d,x,z,yaw,draw) {
  const batches = [d.b,d.kit.glass,d.kit.matte]
  for(const b of batches) b.push(x,0,z,yaw)
  const c=Math.cos(yaw),s=Math.sin(yaw)
  function near(fn) {
    d.kit.detail(b=>{
      b.push(x,0,z,yaw)
      fn(b)
      b.pop()
    })
  }
  function block(u,y,v,w,h,depth,options={}) {
    solid(d,x+c*u+s*v,y,z-s*u+c*v,w,h,depth,{yaw,...options})
  }
  draw(near,block)
  for(const b of batches)b.pop()
}

export function sides(d,draw,w=d.r.w,depth=d.r.d,x=0,z=0) {
  const a=[0,1,0,-1]
  let start=d.b.indexCount
  for(let i=0;i<4;i++) {
    const half=(i%2?w:depth)*.5,span=i%2?depth:w
    orient(d,x+half*a[i],z+half*a[(i+1)%4],i*Math.PI*.5,
      (near,block)=>draw(i,span,near,block))
    if(d.b.indexCount-start>1750) {
      d.kit.cut()
      start=d.b.indexCount
    }
  }
}

export function wall(d,w,y,top,paint,key,x=0,z=0) {
  const tile=key??(paint.kind==='brick'?Math.floor(d.rand()*5):5)
  plane(d.kit.matte,x,y,w,top-y,z,paint,d.kit.washed.tiles[tile])
}

export function deck(d,y,w=d.r.w,depth=d.r.d,x=0,z=0,paint=coat(0x676071,'tar')) {
  const l=x-w/2,r=x+w/2,a=z-depth/2,b=z+depth/2
  d.kit.matte.quad([l,y,b],[r,y,b],[r,y,a],[l,y,a],paint,d.kit.washed.tiles[6])
}

export function pane(d,x,y,w,h,shape='steel',z=.054,state) {
  const a=d.rand()
  const light=state??(a<.094?'bright':a<.39?'soft':'dark')
  const {uv,style}=d.kit.atlas.pane(shape,light,d.seed++,d.rand()<.5)
  if(light==='soft' && a<.215)style.glow=-1.13
  plane(d.kit.glass,x,y,w,h,z,style,uv)
}

// Unoccupied pavement edges have service entrances and basement windows.
// Leave shared walls below the adjoining roof clear.
export function ground(d,face) {
  const {b,kit}=d,{width:w}=face
  if(face.store) {
    kit.signsAndStores(face,true,false)
    return
  }
  if(face.shared && face.chimney>-14.6)return
  orient(d,face.x-d.r.x,face.z-d.r.z,face.yaw,()=>{
    plane(b,0,-19.17,w,.82,.038,shade)
    const n=Math.round(w/4.2),span=(w-.65)/n
    for(let i=0;i<n;i++) {
      const x=(i-n/2+.5)*span
      if(i===1) {
        door(b,x,-19.05)
        continue
      }
      pane(d,x,-17.75,span*.65,1.91)
      sill(b,x,-17.75,span*.72,.19,lead)
    }
    const a=w*.5-.34
    pier(b,a,-19.15,.127,4.35,.16,lead)
    for(let k=0;k<3;k++)plane(b,a,-18.92+k*1.55,.204,.079,.179,brass)
  })
}

export function door(b,x,y,color=patina) {
  plane(b,x,y,1.41,2.56,.074,iron)
  plane(b,x,y+.04,1.18,2.35,.113,color)
  plane(b,x,y+.99,.69,1.04,.141,iron)
  plane(b,x,y+1.035,.60,.94,.161,lamp)
  for(const h of [1.27,1.69])plane(b,x,y+h,.63,.031,.177,iron)
  b.box(x+.46,y+1.08,.187,.073,.22,.138,brass)
  b.box(x,y+.047,.23,1.53,.094,.48,lead)
  b.box(x,y+2.61,.31,1.68,.12,.64,lead)
  b.box(x,y+2.52,.435,.64,.07,.076,lamp)
}

// The main rail has a top face. Narrow intermediate rails are folded
// strips, visible on both sides from an approach at street or roof level.
export function rails(b,x,y,z,w,h=1,paint=iron,step=1.1) {
  for(const [height,weight] of [[h,.071],[h*.51,.039]]) {
    const l=x-w/2,r=x+w/2,a=y+height,t=a+weight
    plane(b,x,a,w,weight,z+.021,paint)
    b.quad([r,a,z-.021],[l,a,z-.021],[l,t,z-.021],[r,t,z-.021],paint)
    if(height===h)b.quad([l,t,z+.021],[r,t,z+.021],[r,t,z-.021],[l,t,z-.021],lead)
  }
  const n=Math.max(1,Math.ceil(w/step))
  for(let j=0;j<=n;j++) {
    const u=x+(j/n-.5)*w
    b.rod([u,y,z],[u,y+h,z],.044,paint,3,.044,false)
  }
}

export function air(b,x,y) {
  b.box(x,y+.15,.28,.88,.46,.57,coat(0xb2a497,'zinc'))
  plane(b,x,y,.75,.32,.581,lead)
  for(let i=0;i<5;i++)plane(b,x,y+.03+i*.055,.673,.021,.599,iron)
  plane(b,x-.33,y+.326,.12,.059,.58,coat(0xac5244))
}
