import { rng } from '../../batch.js'

const black = {kind:'iron',color:0x302d40}
const brass = {kind:'zinc',color:0xe4ae66}
const rust = {kind:'iron',color:0x8d4640}
const patina = {kind:'iron',color:0x3c7977}
const plate = {kind:'iron',color:0x3f5360}
const cadmium = {kind:'iron',color:0xffaf48}
const marine = {kind:'iron',color:0x24718a}

function projection(ctx,f,x,bottom,top,w,d,platform) {
  const {nx,nz}=f
  const cx=f.x+nz*x+nx*d*.5, cz=f.z-nx*x+nz*d*.5
  ctx.solid(cx,(bottom+top)*.5,cz,nx ? d : w,top-bottom,nx ? w : d,
    platform ? {tag:'platform',grip:false} : {tag:'building'})
}

// Each section of the projecting bay returns to the brick at both ends.
// Flare the skirt and keep the cornice wide enough to catch a sliver of sun.
function rim(y,w,a,d) {
  return [[-w,y,0],[-a,y,d],[a,y,d],[w,y,0]]
}

function skin(b,low,high,paint,front=paint) {
  for (let j=0; j<3; j++) b.quad(low[j],low[j+1],high[j+1],high[j],j===1 ? front : paint)
}

function ledge(b,r,y,h,paint,lip) {
  const top=r(y+h), foot=r(y)
  skin(b,foot,top,paint)
  b.quad(top[0],top[1],top[2],top[3],lip)
  b.quad(foot[3],foot[2],foot[1],foot[0],black)
}

function pane(glass,atlas,left,right,height,seed,state,side,shape) {
  const {uv,style}=atlas.pane(shape,state,seed,side>0)
  const edge=side ? .095 : .054
  const point=(s,t)=>[
    left[0]+(right[0]-left[0])*s+side*.032,
    left[1]+height*t,
    left[2]+(right[2]-left[2])*s+(side ? .017 : .039)
  ]
  glass.quad(point(edge,0),point(1-edge,0),point(1-edge,1),point(edge,1),style,uv)
}

function stamping(b,r,a,y,z,h) {
  const p=r.paint, w=a-.113
  if (r.id==='Night owl') {
    // A folded shell, high at the centre, with a gilt leading edge.
    const root=[0,y-h*.365,z+.048]
    const point=i=>{
      const t=i*Math.PI/8
      return [w*.834*Math.cos(t),y+h*(-.346+.722*Math.sin(t)),z+(i%2?.109:.037)]
    }
    for (let i=0;i<8;i++) b.tri(root,point(i),point(i+1),i%2 ? brass : p.rail)
  } else if (r.id==='The Arbour' || r.id==='Page') {
    // Three narrow ribs hammered into the zinc panel.
    for (const side of [-1,0,1]) {
      const x=w*side*.51, dy=(side?.287:.389)*h
      b.quad([x-.082,y-dy,z+.041],[x+.082,y-dy,z+.041],
        [x+.082,y+dy,z+.041],[x-.082,y+dy,z+.041],plate)
    }
  } else {
    const v=[0,y,z+.146], t=[0,y+h*.351,z+.044], d=[0,y-h*.351,z+.044]
    const l=[-w*.74,y,z+.043], u=[w*.74,y,z+.043]
    b.tri(v,t,l,p.lip)
    b.tri(v,u,t,p.sand)
    b.tri(v,l,d,p.mould)
    b.tri(v,d,u,p.shade)
  }
}

function bay(b,glass,atlas,ctx,f,col,start,stop,base,glaze) {
  const {pitch,ww,wh,sills,r}=f, p=r.paint
  const rand=rng(f.seed+col*19)
  const x=(col-(f.cols-1)*.5)*pitch
  const foot=sills[start]-.187, head=sills[stop]+wh+.126
  const a=ww*.54, w=Math.min(a+.574,pitch*.449)
  const depth=r.id==='Night owl' ? 1.04 : .887
  const frame=(y,grow=0)=>rim(y,w+grow,a+grow,depth+grow)
  b.push(x,0,0)
  glass.push(x,0,0)
  skin(b,frame(foot),frame(head),base)
  for (let i=start; i<=stop; i++) {
    const y=sills[i], ring=frame(y)
    const room=rand(), state=room<.16 ? 'bright' : room<.47 ? 'soft' : 'dark'
    for(let j=0; j<3; j++) {
      pane(glass,atlas,ring[j],ring[j+1],wh,f.seed+i*53+col*7+j,state,j-1,f.shape)
    }
    ledge(b,t=>frame(t,.066),y-.108,.093,glaze,p.lip)
    if(i<stop) {
      // Stamped concave panels between sashes.
      const low=y+wh+.127, high=sills[i+1]-.221
      const left=-a+.108, right=a-.108, z=depth+.041
      b.quad([left,low,z],[right,low,z],[right,high,z],[left,high,z],glaze)
      b.quad([left,low,z],[right,low,z],[right-.093,low+.081,z+.038],[left+.093,low+.081,z+.038],p.shade)
      stamping(b,r,a,(low+high)/2,z,high-low)
    }
  }
  for (const side of [-1,1]) {
    const u=side*a
    b.box(u,(foot+head)*.5,depth,.078,head-foot,.095,p.sand)
  }
  const toe=foot-.36, lintel=head+.087
  skin(b,rim(toe,w*.71,a*.93,.125),frame(foot),p.shade,base)
  ledge(b,y=>frame(y,.107),foot-.143,.161,p.sand,p.lip)
  ledge(b,y=>frame(y,.055),head-.047,.139,p.sand,p.lip)
  ledge(b,y=>frame(y,.135),lintel,.116,glaze,p.lip)
  b.pop()
  glass.pop()
  projection(ctx,f,x,toe,lintel+.116,w+a+.095,depth+.103,false)
}

function balcony(b,ctx,f,col,row,count,rail,cap) {
  const {sills,pitch,cols,ww,r}=f
  const x=(col-(cols-count)*.5)*pitch, y=sills[row]-.094
  const w=(pitch*(count-1)+ww+.74)*.5, a=w-.29
  const ring=t=>rim(t,w,a,.95)
  const outer=t=>rim(t,w+.072,a+.055,1.026)
  b.push(x,y,0)
  ledge(b,outer,-.182,.182,r.paint.sand,r.paint.lip)
  for (const side of [-1,1]) {
    const v=side*(a-.147)
    b.beam([v,-.694,0],[v,-.211,.921],.09,.126,rail)
  }
  skin(b,ring(.068),ring(.139),rail)
  // Flat rolled uprights, a heavier paired post at the two bends.
  const route=ring(0)
  const handrail=ring(.947)
  for (let edge=0; edge<3; edge++) {
    b.beam(handrail[edge],handrail[edge+1],.078,.091,cap)
    const left=route[edge],right=route[edge+1]
    const n=edge===1 ? Math.ceil(2*a/.177) : 5
    for(let k=0; k<n; k++) {
      const t=k/n
      const u=left[0]+t*(right[0]-left[0]), z=left[2]+t*(right[2]-left[2])
      const thick=k===0 ? .054 : .031
      b.rod([u,-.01,z],[u,.944,z],thick,rail,3,thick,false)
    }
  }
  b.quad([-.31,.51,.986],[0,.137,.986],[.31,.51,.986],[0,.886,.986],rail)
  b.quad([-.173,.51,1.012],[0,.287,1.028],[.173,.51,1.012],[0,.733,1.028],cap)
  b.pop()
  projection(ctx,f,x,y-.182,y,2*w+.1,1.025,true)
}

// An old freight runway and its travelling wheel. Paired narrow cables
// show a small patch of sky through the block and tackle.
function trolley(b,x) {
  b.push(x,0,0)
  b.box(0,-.162,1.229,.66,.194,.205,black)
  for(const side of [-1,1]) {
    const v=side*.217
    b.rod([v,-.117,1.263],[v,-.117,1.397],.119,cadmium,7)
    b.rod([v,-.168,1.24],[v,-1.418,1.24],.022,black,3,.022,false)
  }
  b.rod([0,-1.371,1.184],[0,-1.371,1.348],.248,cadmium,9)
  b.rod([0,-1.371,1.336],[0,-1.371,1.408],.111,plate,7)
  b.rod([0,-1.371,1.4],[0,-1.371,1.431],.058,brass,6)
  b.pop()
}

function runway(b,ctx,f,row,bays,paint,trim,hoist=false) {
  const span=f.pitch*bays, left=-span*.5, d=1.205
  const y=row ? f.sills[row]-.169 : f.sills[0]+f.wh+.219
  const depth=d-.076
  b.push(0,y,0)
  b.box(0,-.1,d*.5,span+.195,.2,d,black)
  b.box(0,-.074,d,span+.214,.168,.091,paint)
  b.box(0,.902,depth,span+.135,.104,.112,trim)
  b.box(0,.123,depth,span+.135,.096,.094,paint)
  for (let j=0; j<=bays; j++) {
    const u=left+j*f.pitch
    const edge=j===0 || j===bays
    if (edge) {
      b.box(u,.902,depth*.5,.109,.104,depth,trim)
      b.beam([u,.902,.045],[u,.094,depth],.069,.069,paint)
    }
    b.box(u,.401,depth,.132,1.063,.109,paint)
    b.beam([u,-1.238,.033],[u,-.191,depth],.151,.109,paint)
    b.box(u,-1.089,.093,.276,.521,.209,black)
    b.box(u,-.096,d+.059,.323,.241,.062,trim)
    if (j===bays) continue
    // Split at the braces so a climber can reach between them. Where
    // the travelling wheel hangs below the rail it blocks that catch.
    const x=u+f.pitch*.5
    ctx.solid(f.x+f.nz*x+f.nx*depth,y+.902,f.z-f.nx*x+f.nz*depth,
      .112,.104,f.pitch,{yaw:f.nx?0:Math.PI/2,tag:hoist&&!j?'rail':'handrail',grip:false})
    // Pairs of open chevrons span the gaps between the brackets.
    for (let k=0; k<4; k++) {
      const a=u+f.pitch*k*.25, h=k%2 ? .895 : .132
      b.rod([a,h,depth],[a+f.pitch*.25,1.027-h,depth],.058,paint,3,.058,false)
    }
    b.tri([u-.025,.146,d],[u+.348,.146,d],[u-.025,.471,d],trim)
    const v=u+f.pitch
    b.tri([v-.348,.146,d],[v+.025,.146,d],[v+.025,.471,d],trim)
  }
  if (hoist) trolley(b,left+f.pitch*.59)
  b.pop()
  projection(ctx,f,0,y-.2,y,span+.195,d,true)
}

export function projections(b,f,glass,atlas,ctx) {
  const {r,dir,cols,sills}=f, n=sills.length
  if (!f.street || !ctx) return
  if (r.use==='yard' || r.use==='mill') {
    if (r.id==='Blue hoist' && dir==='+z') runway(b,ctx,f,0,3,marine,cadmium,true)
    if (r.id==='Electric wire' && dir==='+z') runway(b,ctx,f,1,4,plate,patina)
    if (r.id==='Paper rolls' && dir==='-z') runway(b,ctx,f,n-3,3,rust,brass,true)
    if (r.id==='Horse car') runway(b,ctx,f,2,6,plate,rust,true)
    if (r.id==='Side B' && dir==='+z') runway(b,ctx,f,5,3,black,cadmium)
    if (r.id==='Foundry row' && dir==='-x') runway(b,ctx,f,1,4,rust,black,true)
    return
  }
  if (n<3) return
  const oriel=(i,lo,hi,base,finish)=>bay(b,glass,atlas,ctx,f,i,lo,hi,base,finish)
  const deck=(i,row,w=1,rail=black,cap=patina)=>balcony(b,ctx,f,i,row,w,rail,cap)
  const pair=(i,fn)=>{fn(i);fn(cols-1-i)}
  if (r.id==='Night owl') {
    pair(0,i=>oriel(i,2,n-1,plate,patina))
    for (const row of [2,n-1]) deck(1,row,2,black,patina)
  } else if (r.id==='Page') {
    oriel(1,1,n-1,black,patina)
  } else if (r.id==='Copley') {
    pair(0,i=>oriel(i,2,n-3,black,rust))
  } else if (r.id==='The copper bay' && dir==='-x') {
    pair(1,i=>oriel(i,1,n-2,rust,r.paint.sand))
    for (const row of [1,2,n-2]) deck(Math.floor(cols/2)-1,row,2,plate,brass)
  } else if (r.id==='Mezzanine' && dir==='+z') {
    for(const row of [2,4,8,10,n-2]) deck(1,row,1,black,patina)
  } else if (r.id==='Clock cafe' && dir==='-z') {
    deck(1,n-2,2,rust,brass)
  } else if (r.id==='Upstairs' || r.id==='Small hours' && dir==='-x') {
    pair(1,i=>{for(let row=1; row<n-1; row+=2) deck(i,row)})
  } else if (r.id==='The Arbour' && dir==='+z') {
    pair(1,i=>oriel(i,2,n-3,plate,r.paint.sand))
  } else if (r.id==='Bandbox' && dir==='-z') {
    for (const row of [2,4,n-2]) deck(1,row,cols-2,plate,brass)
  } else if (r.use==='home' && n>8 && f.seed%5===0) {
    const col=Math.floor(cols/2)
    for(let row=2; row<n-1; row+=3) deck(col,row,1,plate,r.paint.sand)
  }
}
