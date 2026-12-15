// Elevations are drawn looking in from the street. Depth runs out of the wall.
// Keep structural dimensions and the collision envelope on the same plan.
export const pavement = -19.05
export const pair = [-1,1]
export const iron = {kind:'iron',color:0x363245}
export const tin = {kind:'zinc',color:0x89828b}
export const brass = {kind:'zinc',color:0xd69853}
export const lamp = {kind:'glass',glow:-1.46,color:0xffbe74}

export function board(b,x,low,high,w,z,style,uv) {
  const l=x-w/2,h=x+w/2
  b.quad([l,low,z],[h,low,z],[h,high,z],[l,high,z],style,uv)
}

// A raised pier with its back already let into the wall.
export function pier(b,x,low,high,w,z,style,back=0) {
  const l=x-w/2,h=x+w/2
  board(b,x,low,high,w,z,style)
  b.quad([l,low,back],[l,low,z],[l,high,z],[l,high,back],style)
  b.quad([h,low,z],[h,low,back],[h,high,back],[h,high,z],style)
}

export function sill(b,x,y,w,z,style,h=.12) {
  const l=x-w/2,r=x+w/2
  board(b,x,y-h,y,w,z,style)
  b.quad([l,y,z],[r,y,z],[r,y,0],[l,y,0],style)
  b.quad([l,y-h,0],[r,y-h,0],[r,y-h,z],[l,y-h,z],style)
}

// Wrap a milled profile around all four corners with mitred returns.
export function string(b,w,base,profile) {
  for(let i=1;i<profile.length;i++) {
    const [a,d]=profile[i-1], [y,z,c]=profile[i]
    const l=d+w/2, h=z+w/2
    b.quad([-l,base+a,d],[l,base+a,d],[h,base+y,z],[-h,base+y,z],c)
  }
}

export function solid({ctx,r},x,z,w,d,low,high,opts) {
  ctx.solid(r.x+x,(low+high)/2,r.z+z,w,high-low,d,opts)
}

export function around(s,x,z,w,d,fn) {
  const {b,kit}=s
  for(const f of kit.faces) {
    const u=x+f.nx*w/2,v=z+f.nz*d/2
    const batches=[b,kit.glass,kit.matte]
    for(const g of batches)g.push(u,0,v,f.yaw)
    const pos=(dx,dz)=>[u+dx*f.nz+dz*f.nx,v-dx*f.nx+dz*f.nz]
    const stop=(dx,dz,span,depth,low,high,opts)=>{
      const [cx,cz]=pos(dx,dz)
      solid(s,cx,cz,f.nx?depth:span,f.nx?span:depth,low,high,opts)
    }
    const detail=paint=>kit.detail(g=>{
      g.push(u,0,v,f.yaw)
      paint(g)
      g.pop()
    })
    fn({...s,f,width:f.nx?d:w,detail,pos,stop})
    for(const g of batches)g.pop()
  }
}

export function section(s,plan,low,top,finish,draw) {
  const {x=0,z=0,w,d}=plan, {matte,washed}=s.kit
  const roof={kind:'tar',color:finish.roof??0x665667}
  const l=x-w/2,r=x+w/2,a=z-d/2,c=z+d/2
  matte.quad([l,top,c],[r,top,c],[r,top,a],[l,top,a],roof,washed.tiles[6+s.r.seed%2])
  solid(s,x,z,w,d,low,top)
  let start=s.b.indexCount
  around(s,x,z,w,d,side=>{
    const {width,f}=side
    board(matte,0,low,top,width,0,finish,washed.tiles[finish.kind==='brick'?f.seed%5:5])
    draw(side)
    if(s.b.indexCount-start>=4200) {
      s.kit.cut()
      start=s.b.indexCount
    }
  })
  if(start!==s.b.indexCount)s.kit.cut()
}

export function coping({b,width,stop},y,profile) {
  string(b,width,y,profile)
  const h=Math.max(...profile.map(([a])=>a))
  stop(0,-.128,width,.256,y,y+h,{grip:false,tag:'parapet'})
}

// Carry a few rooms' light into the next bay on the same floor.
export function pane({kit,f},x,y,w,h,shape,index,state,z=.054) {
  const seed=f.seed+index
  const {uv,style}=kit.atlas.pane(shape,state,seed,f.nz<0||f.nx>0)
  if(state==='soft'&&seed%4===1)style.glow=-1.17
  board(kit.glass,x,y,y+h,w,z,style,uv)
}

export function windows(random,lit) {
  let last
  return ()=>{
    const n=random()
    if(lit)last=n>.4?'bright':'soft'
    else if(last!=='bright'||random()>.16)last=n<.064?'bright':n>.61?'soft':'dark'
    return last
  }
}

export function cooler(b,x,y) {
  const aluminum={kind:'zinc',color:0xa39895}
  b.box(x,y+.214,.304,.77,.413,.483,aluminum)
  board(b,x-.087,y+.05,y+.362,.511,.56,iron)
  for(let j=1;j<5;j++)board(b,x-.087,y+.06+j*.055,y+.08+j*.055,.513,.572,tin)
  board(b,x+.246,y+.05,y+.116,.147,.56,0x864449)
  for(const j of pair)b.quad([x+j*.262,y-.22,0],[x+j*.284,y-.22,0],[x+j*.284,y,.464],[x+j*.262,y,.464],iron)
}

export function door(b,x,y,w,style,lit=true) {
  pier(b,x,y,y+2.32,w+.22,.131,iron)
  board(b,x,y,y+2.23,w,.152,style)
  board(b,x,y+1.15,y+2.06,w*.68,.173,iron)
  board(b,x,y+1.2,y+2.02,w*.62,.187,lit?{kind:'glass',glow:.9,color:0xf6a562}:{kind:'glass',glow:.33,color:0x495068})
  board(b,x,y+1.5,y+1.56,w*.66,.198,iron)
  b.box(x-.28,y+1,.19,.21,.056,.078,tin)
  b.box(x,y+2.36,.219,w+.34,.126,.479,tin)
  b.box(x,y+.036,.171,w+.17,.072,.36,iron)
}
