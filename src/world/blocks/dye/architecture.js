import {rng} from '../../batch.js'

export const pair=[-1,1]
export const brick=color=>({color,kind:'brick'})
export const metal=color=>({color,kind:'iron'})
export const stone=color=>({color,kind:'stone'})
export const brass={color:0xd59962,kind:'zinc'}
export const ink=metal(0x312939), steel=metal(0x645566), pale=stone(0xeac6a1)
export const bulb={color:0xffbd77,glow:-1.66}
export const grade=-19.05, first=-14.78

// Four views of a floor plan. The same transform is used for render geometry,
// landings and the deferred modelling of the smaller fittings.
export function elevations(ctx,r,b,kit) {
  const {glass,matte,washed,atlas}=kit
  const cut=kit.cut
  function mass(x,y,z,w,h,d,options) {
    ctx.solid(r.x+x,y,r.z+z,w,h,d,options)
  }
  function patch(x,y,z,w,d) {
    ctx.contact?.(r.x+x,y,r.z+z,w,d,.47)
  }
  function level(bottom,top,w,d,finish,render,x=0,z=0) {
    mass(x,(top+bottom)/2,z,w,top-bottom,d)
    matte.quad([x-w/2,top,z+d/2],[x+w/2,top,z+d/2],[x+w/2,top,z-d/2],[x-w/2,top,z-d/2],
      {kind:'tar',color:finish.roof},washed.tiles[6+r.seed%2])
    for(const f of kit.faces) {
      const {nx,nz,yaw,dir}=f
      const width=nx ? d : w, a=x+nx*w/2, c=z+nz*d/2
      const seed=f.seed+Math.round((bottom+20)*264)
      for(const draw of [b,glass,matte]) draw.push(a,0,c,yaw)
      plate(matte,0,bottom,0,width,top-bottom,finish.wall,washed.tiles[finish.tile??seed%5])
      function near(fn) {
        kit.detail(draw=>{
          draw.push(a,0,c,yaw)
          fn(draw)
          draw.pop()
        })
      }
      function solid(u,y,v,span,h,depth,options) {
        mass(a+nz*u+nx*v,y,c-nx*u+nz*v,nx?depth:span,h,nx?span:depth,options)
      }
      function pane(x,y,w,h,key,shape='home',z=.057,lit) {
        const roll=rng(seed+key*72)
        const t=roll()
        const state=lit || (t>.909 ? 'bright' : t>.58 ? 'soft' : 'dark')
        const {uv,style}=atlas.pane(shape,state,seed+key,nz>=0&&nx>=0)
        if(state==='soft' && roll()>.48) style.glow=-1.12
        plate(glass,x,y,z,w,h,style,uv)
      }
      const face={b,glass,dir,near,pane,solid,width,bottom,top,seed,f}
      render(face)
      for(const draw of [b,glass,matte]) draw.pop()
    }
  }
  return {b,mass,patch,cut,r,level,near:kit.detail,glass,atlas}
}

export function plate(b,x,y,z,w,h,style,uv) {
  const l=x-w/2,r=x+w/2
  b.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],style,uv)
}

// Project a piece of masonry to the front plane z. The concealed plane
// lies in the wall at 'from'. A separate return catches the grazing sun.
export function pier(b,x,y,z,w,h,style,edge=style,from=0) {
  const l=x-w/2,r=x+w/2
  plate(b,x,y,z,w,h,style)
  b.quad([l,y,from],[l,y,z],[l,y+h,z],[l,y+h,from],edge)
  b.quad([r,y,z],[r,y,from],[r,y+h,from],[r,y+h,z],edge)
}

export function ledge(b,x,y,z,w,h,style,edge=style,from=0) {
  const l=x-w/2,r=x+w/2
  pier(b,x,y,z,w,h,style,style,from)
  b.quad([l,y+h,z],[r,y+h,z],[r,y+h,from],[l,y+h,from],edge)
  b.quad([l,y,from],[r,y,from],[r,y,z],[l,y,z],style)
}

// Mitred courses around all four corners. Read the section from the
// lower drip groove up over the coping and down again on the other side.
export function course(face,y,path) {
  const {b,width}=face
  for(let i=1;i<path.length;i++) {
    const [v,z]=path[i-1], [h,t,paint]=path[i]
    const a=width/2+z, c=width/2+t
    b.quad([-a,y+v,z],[a,y+v,z],[c,y+h,t],[-c,y+h,t],paint)
  }
}
export function rim(face,body,edge,cap) {
  const {width,top,solid}=face
  course(face,top,[[-.57,0],[-.45,.29,body],[-.33,.29,edge],[-.26,.18,edge],
    [.25,.18,body],[.29,.27,body],[.41,.27,cap],[.43,-.28,cap],[.29,-.28,edge],[.24,-.19,body],[-.06,-.19,body]])
  solid(0,top+.215,-.06,width,.43,.34,{tag:'parapet',grip:false})
}

// A gridded service entrance in the alley. Metal steps
// and frame also used on the upper landing at the head of a stair.
export function door(b,x,y,z,w=1.16,paint=steel) {
  const h=2.29
  ledge(b,x,y,z+.14,w+.24,h+.12,ink)
  plate(b,x,y+.055,z+.17,w,h,paint)
  plate(b,x,y+1.12,z+.20,w*.68,.94,ink)
  const light={kind:'glass',color:0xe8a366,glow:-1.203}
  for(const i of pair) plate(b,x+i*w*.15,y+1.18,z+.225,w*.268,.82,light)
  plate(b,x,y+1.58,z+.244,w*.62,.045,ink)
  plate(b,x,y+.21,z+.20,w*.76,.69,metal(0x43394b))
  plate(b,x+w*.33,y+.854,z+.21,.121,.216,ink)
  plate(b,x+w*.33,y+.886,z+.226,.079,.15,brass)
  b.box(x+w*.33-.057,y+.99,z+.26,.172,.045,.074,brass)
  ledge(b,x,y,z+.39,w+.37,.098,steel)
  ledge(b,x,y+h+.18,z+.58,w+.68,.115,paint,brass)
  plate(b,x,y+h+.073,z+.158,w*.44,.069,bulb)
}

export function service(face,entries,vents) {
  const {b,width:w,near}=face
  plate(b,0,grade,.052,w,.72,stone(0x504051))
  for(const x of entries) door(b,x,grade,.046,1.48)
  for(const x of vents) {
    ledge(b,x,grade+1.61,.11,2.1,1.48,ink)
    near(g=>{
      for(let i=0;i<9;i++) plate(g,x,grade+1.66+i*.16,.144,1.91,.088,steel)
      plate(g,x,grade+1.6,.17,.073,1.5,ink)
      ledge(g,x,grade+1.48,.25,2.28,.143,steel)
    })
  }
}

export function airbox(b,x,y,z=.52) {
  const casing=metal(0xa49488)
  ledge(b,x,y,z,.81,.48,casing)
  plate(b,x,y+.056,z+.024,.706,.373,ink)
  for(let i=0;i<4;i++) plate(b,x,y+.089+i*.085,z+.036,.66,.034,casing)
  for(const u of pair) {
    const p=x+u*.27
    b.tri([p,y-.27,.01],[p,y,z],[p,y,.01],steel)
    b.tri([p,y,.01],[p,y,z],[p,y-.27,.01],steel)
  }
}
