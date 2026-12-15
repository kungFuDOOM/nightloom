import {paints} from './lease.js'

export function print(b,l,r,y,t,z,kind,color,id,glow=0,start=0,end=1) {
  if (r-l<.003 || t-y<.003) return
  b.quad([l,y,z],[r,y,z],[r,t,z],[l,t,z],{kind,color,ao:id+1,glow},
    [[start,0],[end,0],[end,1],[start,1]])
}

export function pane(b,l,r,y,t,room,item,style,light,cols=1,start=0,z=.064,ceiling=t) {
  // Pass the glazed leaf's true size. Keep a clock circular and a figure
  // at human scale as the bay widens and the view becomes more oblique.
  const frame=[(r-l)/(cols*8),(t-y)/8,ceiling/8]
  print(b,l,r,y,t,z,8,frame,room+16*item+512*style,light,start,start+cols)
}

// Glazing on curved corners follows a single continuous bay grid around
// the pier. Taller masonry bays leave the wall visible between openings.
function arcade(b,q) {
  const {wall,f,w,h,n}=q
  const {grid,modern,home,style}=wall
  const arc=!!f.arcWidth
  const street=f.street
  const seed=arc?f.m.seed:q.seed
  if (arc || modern) {
    const x0=arc?(f.arcOffset+q.x+(f.width-w)*.5)/grid.w:0
    const span=arc?w/grid.w:n
    pane(b,-w*.5,w*.5,.17,h-.12,modern?7:13,seed%3===0?16:31,3,street?.49:.19,span,x0,.051)
    return
  }
  const {pitch,iron,width,y,t}=q.window
  for(let j=0;j<n;j++) {
    const x=(j+.5)*pitch-w*.5
    const v=((seed%7919+j*1531)%43)/43
    const room=iron?14:home?(v>.6?15:9):v>.5?13:7
    const item=home?(v<.21?18:v<.6?21:17):iron?(v<.23?23:22):v<.27?16:v<.4?19:31
    if (iron && v<.29) {
      print(b,x-width*.5,x+width*.5,y,t,.061,4,style.metal,0)
    } else {
      pane(b,x-width*.5,x+width*.5,y,t,room,item,home||iron?2:3,(.11+.46*v)*(street?1:.69),iron?2:1)
    }
  }
}

function entrance(b,q) {
  const {h,wall,type,address,door,lintel,span,above}=q
  const home=type==='house', dx=door*.5
  const surround=home?wall.style.metal:wall.modern?0x3e474f:0x573d3b
  if (home) {
    print(b,-dx,dx,.08,lintel,.063,6,surround,0,0,0,2)
    pane(b,-dx+.094,dx-.094,1.07,lintel-.14,13,21,2,.36,1,0,.092)
  } else {
    pane(b,-span,span,.14,h-.24,13,19,3,.69,Math.max(2,Math.round(2*span/2.8)))
    pane(b,-dx,dx,.041,lintel,13,31,1,.56,q.pair?2:1,0,.11,h-.24)
  }
  if (q.fan && above-lintel>.29)
    print(b,-span,span,lintel,above,.126,13,surround,0)
  else if (above-lintel>.13) pane(b,-dx,dx,lintel,above,13,31,3,.35,2,0,.118)
  const u=Math.min(.47,dx*.78,.14*String(address).length+.052)
  print(b,-u,u,lintel-.1,lintel+.13,.184,2,surround,address)
}

function loading(b,q) {
  const {h,door,type,address,f}=q
  const freight=type==='bay'
  const w=door*.5,t=Math.min(h-.36,freight?3.58:2.36)
  const skin=freight?[0x5c6871,0x7e625b,0x49525e,0x7c878a][f.seed%4]:f.m.accent
  print(b,-w,w,.04,t,.068,freight?5:4,skin,0)
  print(b,-.33,.33,t+.073,t+.298,.092,2,0x47393d,address)
  if (freight && q.w>door+3.7)
    pane(b,w+.5,q.w*.5-.38,.93,t-.3,14,22,2,.27)
}

export function title(b,q,half,y,z,t,d) {
  const h=Math.hypot(t-y,d-z)
  const margin=Math.min(0,.5-Math.min(.89,half/(h*7.5)))
  b.quad([-half,y,z],[half,y,z],[half,t,d],[-half,t,d],
    {kind:3,color:q.ink[0],ao:1+q.label+96*paints.indexOf(q.ink),glow:q.lit?.012:0},
    [[margin,0],[1-margin,0],[1-margin,1],[margin,1]])
}

function rail(b,w,y,t,z,k,color,count,code) {
  print(b,-w*.5,w*.5,y,t,z,k,color,code,0,0,count)
}

function canvas(b,q) {
  const {front:y,rise,drop,depth:z,w,mode,section}=q.cover
  const l=-w*.5,r=w*.5
  const color=q.ink?.[0]??q.wall.style.metal
  if (mode===1) {
    // Pair the oblique lettering with a cut hem and narrow return cheeks.
    title(b,q,r,y,z,y+rise,.07)
    rail(b,w,y-drop,y,z,9,color,Math.max(3,Math.floor(w*1.72)),q.awning?3:2)
    const side={kind:9,color,ao:1}
    b.tri([l,y,.07],[l,y,z],[l,y+rise,.07],side)
    b.tri([r,y+rise,.07],[r,y,z],[r,y,.07],side)
  } else if (mode===4) {
    const bands=Math.max(7,Math.round(w*1.95))
    const cloth={kind:9,color,ao:2}
    const side={kind:9,color,ao:1}
    for(let i=1;i<section.length;i++) {
      const [near,t]=section[i-1],[far,bottom]=section[i]
      const u=(i-1)*.25,v=i*.25
      b.quad([l,bottom,far],[r,bottom,far],[r,t,near],[l,t,near],cloth,
        [[0,1-v],[bands,1-v],[bands,1-u],[0,1-u]])
      for(const x of [l,r]) b.tri([x,y,.07],[x,t,near],[x,bottom,far],side)
    }
    rail(b,w,y-drop,y,z,9,color,bands,3)
  } else if (mode===2) {
    rail(b,w,y-drop,y,z,14,color,Math.max(4,Math.floor(w*3.49)),0)
  }
}

function display(b,q) {
  const {h,w,id,ink,dx,door,lintel,sill}=q
  const side=w*.5-.205
  const left=dx-door*.5,right=dx+door*.5
  const light=q.lit?.838:.56
  const fret=q.sash*.5
  const divide=(l,r)=>{
    const dx=r-l
    if (dx<.26) return
    const panels=Math.min(6,Math.max(1,Math.round(dx/2.7)))
    const start=q.center&&l>0?1:0
    pane(b,l,r,sill,lintel,id,id,0,light,panels,start)
    print(b,l,r,.038,sill,.083,6,ink[2],0,0,0,panels*2)
  }
  divide(-side,left-fret)
  divide(right+fret,side)
  pane(b,left,right,.048,2.43,id,31,1,light,q.pair?2:1,0,.064,lintel)
  if(q.fan) print(b,left,right,2.43,lintel,.085,13,ink[2],0)
  else pane(b,left,right,2.43,lintel,id,31,3,light,q.pair?2:1)
  const fabric=q.cover?.mode===1
  if (fabric) {
    const top=q.cover.front+q.cover.rise
    if(top>lintel) pane(b,-side,side,lintel,top,id,31,0,.24,Math.max(3,Math.round(w/1.7)))
  } else {
    const a=w*.5-.143,y=lintel+.065,t=h-.058
    title(b,q,a,y,.196,t,.196)
  }
  if (q.blade) {
    const {x,y,radius:r}=q.blade
    for(const s of [-1,1]) {
      const u=x+s*.062
      const near=.872+r*s,far=.872-r*s
      b.quad([u,y-r,near],[u,y-r,far],[u,y+r,far],[u,y+r,near],
        {kind:1,color:ink[0],ao:1+id,glow:q.lit?.03:0})
    }
  }
}

// Sheet metal, old delivery notices, takeout menus and the occasional
// two-colour show bill taped to the inside of a display case.
export function notices(b,q) {
  const {type,door,w,dx,id}=q
  if (type==='store') {
    const side=dx>0?-1:1
    const wide=id===5||id===6||id===8
    const x=side*(w*.5-(wide?.64:.53))
    const y=wide?.76:1.06
    const h=wide?.78:.56
    const a=wide?.292:.21
    const code=wide?0:id===0||id===1||id===12||id===2?2:id===4?5:1
    print(b,x-a,x+a,y,y+h,.077,11,0xffffff,code)
    if ((q.seed&3)===1) {
      const u=dx+(q.pair?door*.24:0)
      print(b,u-.224,u+.224,1.39,1.72,.084,11,0xffffff,3)
    }
  } else if (type==='bay'||type==='back') {
    const x=type==='bay'?door*.5-.34:0
    print(b,x-.138,x+.138,1.15,1.53,.089,11,0xffffff,4)
  }
}

export function elevation(b,q) {
  if (q.type==='pane') return arcade(b,q)
  if (q.type==='store') display(b,q)
  else if(q.type==='lobby'||q.type==='house') entrance(b,q)
  else loading(b,q)
  if(q.cover) canvas(b,q)
}
