import {bay,chute,escape,unit} from './turner/front.js'
import {barrel,northLights,rim} from './turner/roofs.js'
import {door,gallery} from './turner/gallery.js'
import {terraces} from './turner/terraces.js'
import {rng} from '../batch.js'
import {deck,mid,frame,floor,material,panel,profile,pier,pane,
  patina,ink,verdigris,buff,flash,brass,blue,lamp,signs} from './turner/drawing.js'

const press={
  brick:material(0x99514b,'brick'), pier:material(0xa7604d,'brick'), lip:material(0xc68661,'stone'),
  edge:material(0x985549,'ceramic'), sash:patina, trim:verdigris
}
const furnace={
  brick:material(0xbe8c65,'brick'), pier:material(0xd9af80,'stone'), lip:buff,
  edge:material(0xa9755b,'stone'), sash:material(0x4e424e), trim:material(0x855345,'zinc')
}

function street(site){
  const {kit}=site
  for(const f of kit.faces){
    const dock=(site.print?'+z':'-z')===f.dir
    if(dock) kit.signsAndStores({...f,store:'dock'})
    else if(f.store||f.letter) kit.signsAndStores(f)
    else continue
    kit.cut()
  }
  // The sliver of the party wall facing the lane has a separate delivery
  // gate, with protective bollards and a rain hood over the buzzer.
  frame(site,site.X(0),site.Z(.5),-1,0,4.6,s=>{
    const {b}=s
    const y=-19.05
    panel(kit.art,0,y+.067,.062,3.081,2.838,{glow:.184},kit.storefronts.tiles.grilles[site.print?3:6])
    for(const sign of signs){
      const u=sign*1.613
      pier(b,u,y,.176,2.913,.195,blue)
      b.rod([u,y,.47],[u,y+.885,.47],.093,patina,6)
      b.rod([u,y+.68,.47],[u,y+.812,.47],.109,brass,6)
      s.box(u,y+.453,.47,.22,.906,.22)
      s.contact(u,y,.47,.353,.422)
    }
    b.box(0,y+2.981,.122,3.513,.213,.258,blue)
    b.box(0,y+3.15,.334,3.697,.116,.668,patina)
    b.box(0,y+3.059,.425,.816,.07,.1,lamp)
    s.box(0,y+3.15,.334,3.697,.116,.668)
    b.box(1.907,y+1.462,.103,.19,.339,.196,blue)
    b.box(1.907,y+1.472,.205,.112,.098,.038,lamp)
  })
}

function masonry(s,first,last,edges){
  const {kit,width:w,r,b,print,nx,tone:t}=s
  const y=first?floor(first):-19.05, end=floor(last)
  const seed=(r.seed+first+2*nx)%5
  const uv=kit.washed.tiles[seed]
  panel(kit.matte,0,y,0,w,end-y,t.brick,uv)
  if(!first) profile(b,-w/2,w/2,floor(0),[
    [-.215,0],[-.18,.235,ink],[-.012,.235,t.edge],[.06,.33,t.lip],[.168,.33,t.lip],[.18,0,flash]
  ],true)
  const start=floor(first)+(first?0:.18)
  for(let j=0;j<edges.length;j++){
    const endPier=j===0||j===edges.length-1, x=edges[j]
    const dir=j===0?-1:1
    const span=print?.67:.62
    const h=end-start
    const px=endPier?x-dir*.207:x
    const w=endPier?.85:span
    pier(b,px,start,w,h,.224,t.pier)
    if(!print||endPier) pier(b,px,start,.211,h,.282,print?t.edge:t.lip,.224)
    if((s.nz!==0||s.nx===-1) && (last===11||last===15||last===17||last===22)) {
      // Cast ceramic caps, with three steps picked out in ochre.
      s.detail(g=>{
        const h=end-1.135
        panel(g,px,h,.297,.412,.703,t.edge)
        const m=print?t.lip:brass
        for(const k of [-1,0,1]){
          const v=k?.301:.527
          panel(g,px+k*.13,end-.527-v,.316,.087,v,m)
        }
        profile(g,px-w*.568,px+w*.568,end,[[-.452,.202],[-.452,.369,t.lip],[-.347,.369,t.lip],[-.347,.211,flash]])
      })
    }
    if(!first) {
      b.box(px,start+.26,.209,w+.077,.52,.214,t.lip)
      panel(b,px,start+.075,.322,w-.092,.16,t.edge)
    }
  }
}

// An exit for each roof and gallery, placed on the bay grid. The truck
// elevator is on the court, opposite the pair of loading doors below it.
function exit(s,row,i) {
  if(s.print){
    if(s.nx<0)return i===0&&row===4||i===1&&row===9
    if(s.nx>0)return row===14&&i===1
    if(s.nz<0)return row===6&&i===1
    return row===11&&i===1||row===16&&i===0
  }
  if(s.nz<0)return row===15&&i===1
  if(s.nz>0)return row===19&&i===2||row===21&&i===0||row===7&&i===1
  return false
}

function fenestration(s,i,x,y,w,row,state,seed) {
  const {kit,b,tone:t,print,nx,nz}=s
  if(exit(s,row,i)){
    door(s,x,y,3.24,row===14||row===11||row===19)
    return
  }
  const height=print?2.68:2.78
  const ww=w-(print?1.3:1.13)
  const sill=y+.71
  if(!print && (nz!==0||i%2===0)){
    const width=ww*.423
    for(const sign of signs){
      pane(kit,x+sign*ww*.272,sill,.055,width,height,'arch',state,seed+13*sign,.94,nx+nz>0)
    }
    if(row%4===2||row===21) {
      panel(b,x,sill-.037,.189,.288,2.88,t.pier)
      panel(b,x,sill+.197,.202,.079,2.49,t.edge)
    }
    return
  }
  pane(kit,x,sill,.051,ww,height,'steel',state,seed,1,nx+nz>0)
  if(row<16 && seed%19===3){
    s.detail(g=>unit(g,x+.389,sill+.065))
    return
  }
  if(state!=='dark' && (seed%17===7 || seed%11===0)) {
    // A vent opening above an awning sash.
    s.detail(g=>{
      const h=sill+height*.64
      const u=x-ww*.232,v=x+ww*.208
      g.quad([u,h-.57,.376],[v,h-.57,.376],[v,h,.074],[u,h,.074],material(0x788b91,'glass'))
      panel(g,mid(u,v),h-.571,.377,v-u,.049,t.sash)
      panel(g,mid(u,v),h-.78,.078,v-u,.44,ink)
      g.box(mid(u,v),h-.387,.252,.032,.043,.069,t.trim)
    })
  }
}

function elevation(s,first,last,cols) {
  const {b,width:w,print,nx,nz,r,tone:t}=s
  const stride=w/cols
  const edges=Array.from({length:cols+1},(_,j)=>(j-cols/2)*stride)
  masonry(s,first,last,edges)
  const random=rng(r.seed+nx*617+nz*1703+first)
  for(let row=first;row<last;row++) {
    const y=floor(row)
    const operating=random()<.15
    const faceSeed=r.seed+(3+nx*2+nz)*417+row*(cols+1)
    let adjacent=false
    for(let i=0;i<cols;i++) {
      const x=mid(edges[i],edges[i+1])
      if(nx===-1 && (print?row===0&&i>0:row<10&&i>0))continue
      if(print&&nz===-1&&i===3&&row>=1&&row<11)continue
      if(!print&&nx===1&&row>=3&&row<15&&i===1)continue
      const value=random()-(adjacent?.23:0)
      const state=value<(operating?.46:.094)?'bright':value<(operating?.85:.36)?'soft':'dark'
      adjacent=state==='bright'
      fenestration(s,i,x,y,stride,row,state,faceSeed+i)
    }
    if(nx===-1 && (print?row===0:row<10)){
      profile(b,edges[0]+.46,edges[1]-.46,y,[[.559,.162],[.691,.162,t.edge],[.716,0,t.lip]])
      continue
    }
    const marks=print?[0,5]:[0,3,10]
    if(marks.includes(row)) {
      profile(b,-w/2,w/2,y,[[.242,.012],[.345,.367,t.sash],[.593,.367,t.trim],[.681,.426,t.lip],[.711,0,flash]],true)
    }else{
      profile(b,-w*.5+.46,w*.5-.46,y,[[.559,.162],[.691,.162,print?t.edge:t.sash],[.716,0,t.lip]])
    }
  }
  profile(b,-w/2,w/2,floor(last),[
    [-.379,0],[-.335,.35,ink],[-.181,.379,t.trim],[-.092,.514,t.lip],[0,.514,t.lip],[0,0,flash]
  ],true)
}

function level(site,first,last,i,j,k,l) {
  const {X,Z,kit}=site
  const x=X(i),u=X(j),z=Z(k),v=Z(l)
  deck(site,x,u,z,v,floor(last),first?floor(first):-19.05,6+first%2)
  for(const sign of signs) {
    frame(site,mid(x,u),sign===1?v:z,0,sign,u-x,s=>elevation(s,first,last,j-i))
    frame(site,sign===1?u:x,mid(z,v),sign,0,v-z,s=>elevation(s,first,last,l-k))
    kit.cut()
  }
}

// The same pier lines carry the workshops all the way to the two roof studios.
// Setbacks happen in whole structural bays so that each released strip can
// become an outdoor workroom, with a clear path to the hoist and the doors.
export function turner(ctx,r,b,kit) {
  const print=r.id==='Turner'
  const site={ctx,r,b,kit,print,tone:print?press:furnace,
    X:i=>r.w*(i/(print?4:3)-.5),Z:i=>r.d*(i/(print?4:5)-.5)}
  street(site)
  if(print) {
    level(site,0,11,0,4,0,4)
    level(site,11,14,0,4,0,3)
    level(site,14,16,0,3,0,3)
    level(site,16,17,0,2,0,2)
    rim(site,0,4,3,4,11,'-z')
    rim(site,3,4,0,3,14,'-x')
    rim(site,0,3,0,3,16)
    barrel(site)
    kit.cut()
    frame(site,0,site.Z(0),0,-1,r.w,s=>bay(s,6.9,r.w/4,1,11))
    frame(site,site.X(0),0,-1,0,r.d,s=>{
      chute(s,-r.d*.25,1,16)
      gallery(s,site.Z(.5),4,4.026,1.74,true)
      gallery(s,site.Z(1),9,9.044,1.45)
    })
    frame(site,0,site.Z(0),0,-1,r.w,s=>gallery(s,-4.6,6,8.66,1.411))
    kit.cut()
    frame(site,site.X(0),2.83,-1,0,r.d,escape)
    kit.cut()
  } else {
    level(site,0,15,0,3,0,5)
    level(site,15,19,0,3,1,5)
    level(site,19,21,0,3,1,4)
    level(site,21,22,0,3,1,3)
    rim(site,0,3,0,1,15,'+z')
    rim(site,0,3,4,5,19,'-z')
    rim(site,0,3,3,4,21,'-z')
    northLights(site)
    frame(site,0,site.Z(5),0,1,r.w,s=>gallery(s,0,7,8.712,1.34,true))
    kit.cut()
    frame(site,site.X(3),0,1,0,r.d,s=>{
      bay(s,-r.d*.2,r.d/5,3,15)
      chute(s,r.d*.3,0,15)
    })
    kit.cut()
  }
  terraces(site)
}
