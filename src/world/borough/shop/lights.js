import {rng} from '../../batch.js'
import {shopfront} from '../letter.js'
import {face, shelf, ends, course, stroke, cutUV, paint, card, clamp,
  shadow, iron, zinc, STATION_DEPTH, DISTANT, MASS, PRINT, TRIM, HAND, PAPER} from './joinery.js'

// Close the narrow wedge between the projecting edges of two facets.
// The top of a sill returns to the original corner of the masonry.
function mitre(b,f,x,y,z,h,c,station=false) {
  const fs=f.m.faces
  const next=fs[(fs.indexOf(f)+1)%fs.length]
  if(next.hidden||!next.arcWidth) return
  const offset=station ? z*STATION_DEPTH : z
  const u=x+offset*(next.nx*f.nz-next.nz*f.nx)
  const v=z*(next.nx*f.nx+next.nz*f.nz)
  b.quad([x,y,z],[u,y,v],[u,y+h,v],[x,y+h,z],c)
  b.tri([x,y+h,z],[u,y+h,v],[x,y+h,.006],c)
}

// One spring line links adjacent businesses and the piers between them.
// The lower edge stays dark even on sunlit fronts.
export function belt(b,t,pass) {
  const {f,a,b:end,g,palette}=t
  const h=g.ground
  const w=end-a
  const x=(a+end)/2
  const old=f.m.type!=='glass'&&f.m.type!=='office'
  const turned=f.arcWidth>0
  if(pass===DISTANT&&f.street) {
    face(b,x,h-.25,.135,w,.23,old ? palette.stone : palette.rail)
  } else if(pass===MASS) {
    if(!f.street) face(b,x,h-.25,.135,w,.23,old ? palette.base : palette.rail)
    if(turned && end>=f.width*.5-.001) mitre(b,f,end,h-.25,.135,.23,palette.stone)
    shelf(b,x,h-.25,.135,w,0,shadow)
  } else if(pass===TRIM&&f.street) {
    const cap=old ? palette.pale : palette.accent
    course(b,x,h-.13,.202,turned ? w : w-.015,.096,cap)
    if(!turned) ends(b,x,h-.13,.202,w-.015,.096,.03,palette.base)
    else if(end>=f.width*.5-.001) mitre(b,f,end,h-.13,.202,.096,cap)
    face(b,x,h-.31,.092,w,.06,palette.rail)
  } else if(pass===HAND&&!turned&&!f.street&&w>3) {
    shelf(b,x,h-.02,.135,w,0,palette.base)
    ends(b,x,h-.25,.135,w,.23,.01,palette.base)
  }
}

// A half-elliptical fanlight. The rim projects from the darker infill, with
// narrow sun glints on the central spokes of deco halls and transoms.
export function fanlight(b,x,y,z,rx,ry,rim,glass,n,rays) {
  const center=[x,y,z]
  let u=1,v=0
  for(let i=1;i<=n;i++) {
    const theta=i*Math.PI/n, c=Math.cos(theta), s=i===n ? 0 : Math.sin(theta)
    const l=x+u*rx, r=x+c*rx, a=y+v*ry, d=y+s*ry
    b.tri(center,[l,a,z],[r,d,z],glass)
    const t=.09
    b.quad([l,a,z+.02],[x+u*(rx+t),a+v*t,z+.042],
      [x+c*(rx+t),d+s*t,z+.042],[r,d,z+.02],rim)
    if(rays&&i<n) stroke(b,x,y,r,d,z+.058,.032,rays)
    u=c; v=s
  }
}

function sash(b,x,y,w,h,style) {
  face(b,x,y,.11,w+.13,h+.135,style)
}

function grate(b,x,y,w,h,s) {
  face(b,x,y,.105,w,h,shadow)
  for(let j=1;j<4;j++) {
    face(b,x,y+h*j*.23,.135,w-.045,h*.09,s)
  }
}

function placards(b,q,district,x,y,w,r) {
  const n=Math.max(1,Math.min(5,Math.floor(w/.485)))
  const h=Math.min(.83,w*.94/n)
  const size=h*.704
  const rows=r()<.52 ? 2 : 1
  const group=1+Math.floor(r()*2)
  for(let i=0;i<n;i++) {
    const front=shopfront(q.f,i<group ? 0 : 1,q.seed+(i<group ? 0 : 2311),'shop',district)
    for(let j=0;j<rows;j++) {
      if(j===1&&r()<.33) continue
      const u=x+(i-(n-1)/2)*(size+.009), v=y+j*(h+.014)+.012*r()
      face(b,u,v,.085,size,h,card(.032,j ? 0xf9eece : 0xdad1db),front.poster)
    }
  }
}

// Alternating banks of blinds turn an interior into part of the elevation.
// Each lease has one fabric. People leave them at different heights.
function shade(b,q,pass,x,w,sill,h,index) {
  const old=q.kind==='deco'
  const office=q.kind==='office'
  const r=rng(index^0x725867)
  const variation=r()
  const half=old ? .21 : office ? .27 : .16
  const fret=old&&variation>.73
  const latch=paint(0xb89769,'zinc',.93,-.48)
  const top=sill+h
  if(fret) {
    // A bronze chevron screen rising from the sill in a reading room.
    const a=w*.388
    const y=sill+h*.36
    if(pass===TRIM) {
      face(b,x,y,.189,w,.073,q.palette.rail)
      face(b,x,sill,.181,w,h*.361,paint(0x47505e,'glass',1,.237))
    } else if(pass===HAND) {
      for(const s of [-1,1]) {
        const center=sill+h*.18
        stroke(b,x,sill+.102,x+s*a,center,.208,.037,latch)
        stroke(b,x,y-.102,x+s*a,center,.209,.037,latch)
        face(b,x+s*a,sill,.219,.043,h*.36,latch)
        face(b,x+s*a*.68,center-.079,.208,.027,.158,latch)
      }
      face(b,x,sill+.156,.214,.031,h*.36-.312,latch)
    }
  } else if(variation<half) {
    const finish=Math.min(h-.063,h*(.276+Math.floor(r()*4)*.199))
    const bottom=top-finish
    const tape=w*.394
    if(pass===MASS) {
      const tint=(q.f.seed&16) ? 0xb8a395 : 0x7c8490
      face(b,x,bottom,.182,w-.05,finish,paint(tint,'cloth',.78,-.39))
    } else if(pass===TRIM) {
      face(b,x,bottom,.213,w-.05,.071,q.palette.rail)
    } else if(pass===HAND) {
      const s=paint(0x4c4756,'wood',.71)
      const n=Math.min(10,Math.floor(finish/.147))
      for(let i=1;i<n;i++) {
        const y=bottom+i*finish/n
        face(b,x,y,.198,w-.069,.016,s)
      }
      for(const a of [-1,1]) face(b,x+a*tape,bottom+.041,.213,.024,finish-.05,s)
      face(b,x+tape,bottom-.151,.225,.013,.192,latch)
      face(b,x+tape,bottom-.166,.231,.035,.053,latch)
    }
  } else if((office||old)&&variation>.39) {
    const metal=old ? latch : q.palette.rail
    const high=old ? top-.392 : top-.657
    if(pass===MASS) {
      face(b,x,high,.197,w,.044,metal)
      if(!old||variation>.536) face(b,x,sill,.186,.055,h,metal)
    } else if(pass===HAND&&old) {
      for(const s of [-1,1]) {
        face(b,x+s*w*.276,high,.183,.031,top-high,metal)
      }
    }
  }
}

function windowBox(b,x,y,w,r) {
  const width=Math.min(1.38,w*.887)
  b.box(x,y+.095,.321,width,.226,.169,paint(0x9b513d,'ceramic'))
  b.box(x,y+.186,.321,width+.04,.079,.203,paint(0xc17759,'ceramic'))
  // Brackets tucked under the projecting rim, with a triangular return.
  for(const side of [-1,1]) {
    const u=x+side*width*.382
    shelf(b,u,y-.013,.405,.045,.041,iron)
    b.tri([u,y-.013,.384],[u,y-.013,.054],[u,y-.242,.054],iron)
  }
  for(let i=0;i<15;i++) {
    const u=x+(i/15-.46)*width
    const h=.129+r()*.224
    const d=(r()-.5)*.191
    const leaf=paint([0x4a7955,0x814243,0xab6f34,0x416458][i%4],'leaf',1,.061)
    b.tri([u-.077,y+.206,.35],[u+.054,y+.206,.351],[u+d,y+.207+h,.321+d],leaf)
    if(i%4===1) b.tri([u-.019,y+.178,.407],[u+.064,y+.197,.41],[u+d,y-.159,.432],leaf)
  }
}

// The small curved transoms share the same ellipse across each joint.
// Subdivide by angle to keep the vertical tangents at the two springers.
function lunette(b,x,y,w,l,r,cap) {
  const low=Math.acos(clamp(2*(r-x)/w,-1,1))
  const high=Math.acos(clamp(2*(l-x)/w,-1,1))
  const parts=Math.max(1,Math.ceil((high-low)*2.6))
  const glass=paint(0x886051,'glass',1,-.548)
  const radius=Math.min(.68,w*.351)
  let u=r,v=y+radius*Math.sin(low)
  for(let i=1;i<=parts;i++) {
    const theta=low+(high-low)*i/parts
    const a=x+w*.5*Math.cos(theta), c=y+radius*Math.sin(theta)
    b.quad([a,y-.048,.092],[u,y-.048,.092],[u,v,.092],[a,c,.092],glass)
    b.quad([a,c-.044,.129],[u,v-.044,.129],[u,v+.053,.129],[a,c+.053,.129],cap)
    u=a; v=c
  }
}

function bowed(b,q,pass,x,w,sill,h,l,r,cx,width) {
  const {f,palette:p}=q
  const glazed=f.m.type==='glass'||f.m.type==='office'
  const arc=f.m.type==='arc'
  const head=sill+h
  const joint=q.x+r>=f.width*.5-.001
  const base=glazed ? p.rail : p.stone
  if(pass===MASS) {
    face(b,x,sill-.065,.11,w,h+.135,p.rail)
    if(joint) mitre(b,f,r,sill-.065,.159,h+.135,p.rail,q.byStation)
  } else if(pass===TRIM) {
    const high=head+.011
    const low=sill-.154
    for(const sign of [-1,1]) {
      face(b,x+sign*(w-.049)*.5,sill-.035,.183,.049,h+.087,p.rail)
    }
    course(b,x,low,.211,w,.125,base)
    face(b,x,high,.197,w,.092,base)
    if(joint) {
      mitre(b,f,r,low,.211,.125,base,q.byStation)
      mitre(b,f,r,high,.197,.092,base,q.byStation)
    }
    if(arc) lunette(b,cx,head+.149,width,l,r,p.stone)
  } else if(pass===HAND) {
    face(b,x,sill-.052,.227,w,.017,glazed ? zinc : p.pale)
    shelf(b,x,head+.104,.196,w,.017,p.stone)
    shelf(b,x,head+.011,.196,w,.017,shadow)
    for(const u of [l,r]) {
      if(Math.abs(q.x+u)>=f.width*.5-.001) continue
      b.quad([u,sill-.154,.01],[u,sill-.154,.21],[u,sill-.029,.21],[u,sill-.029,.01],p.base)
      b.quad([u,head+.011,.01],[u,head+.011,.196],[u,head+.104,.196],[u,head+.104,.01],p.base)
    }
    const y=q.kind==='home' ? sill+h*.575 : head-.429
    face(b,x,y,.207,w,.048,p.rail)
    if(joint) mitre(b,f,r,y,.207,.048,p.rail,q.byStation)
    if(arc&&cx>l+.021&&cx<r-.021) face(b,cx,head+.095,.124,.036,Math.min(.68,width*.351)+.053,p.rail)
    if(q.kind==='deco') {
      face(b,x,sill+.18,.211,w,.037,p.rail)
      face(b,x,sill+.25,.211,w,.018,p.pale)
    }
  }
}

// Street fittings in the yards share these cuts with the glass below.
export function posterWall({f,kind,seed,w}) {
  const plain=f.m.type==='blank'||f.m.face===false||f.face===false
  return w>2.2 && (plain || !f.street && kind==='mill' && (seed&3)===0)
}

export function paneWidth({f,pitch,g,kind}) {
  const glazed=f.m.type==='glass'||f.m.type==='office'
  return Math.min(pitch-.21,glazed ? pitch-.24 : g.ww+(kind==='mill' ? .05 : .12))
}

export function lights(b,q,pass,district) {
  if(pass===DISTANT) return
  const {g,f,palette:p,pitch,kind}=q
  const {m}=f
  const warehouse=kind==='mill'
  const flat=kind==='home'
  const glazed=m.type==='glass'||m.type==='office'
  const arc=m.type==='arc'
  const plain=m.type==='blank'||m.face===false||f.face===false
  const turn=f.arcWidth>0
  const side=!f.street
  if(posterWall(q)) {
    if(pass===PAPER) placards(b,q,district,0,.93,Math.min(q.w-.26,3.24),rng(q.seed))
    else if(pass===TRIM) {
      const n=Math.max(1,Math.floor(q.w/2.7))
      for(let j=0;j<n;j++) grate(b,(j-(n-1)/2)*q.w/n,.18,1.05,.43,p.rail)
    }
    return
  }
  if(plain||pass===PAPER&&(!warehouse||!side)) return

  const sill=glazed ? .19 : warehouse ? 1.03 : flat ? .93 : .65
  const head=clamp(g.ground-(arc ? 1.21 : glazed ? .39 : warehouse ? .89 : .66),sill+1.25,g.ground-.32)
  const h=head-sill
  const width=paneWidth(q)
  const start=turn ? Math.max(0,Math.floor((-q.w/2-q.x0)/pitch)) : 0
  const end=turn ? Math.min(q.n,2+Math.floor((q.w/2-q.x0)/pitch)) : q.n
  for(let i=start;i<end;i++) {
    const cx=q.x0+i*pitch
    const a=cx-width*.5
    const margin=turn ? 0 : .095
    const l=Math.max(-q.w*.5+margin,a),r=Math.min(q.w*.5-margin,a+width)
    const w=r-l,x=(r+l)*.5
    if(w<=.125) continue
    const seed=(q.seed+Math.imul(i+7,5003249))|0
    const detailed=!turn&&w>.85
    const size=turn ? w : w+.13
    const header=arc&&detailed&&w>1.24
    const variation=Math.imul(seed^(seed>>>15),0x2c1b3c6d)
    if(detailed&&!warehouse&&pass!==PRINT&&pass!==PAPER) shade(b,q,pass,x,w,sill,h,variation)
    if(pass===PRINT) {
      // Adjacent facets of a curved shop share one picture. Only the
      // texture interval changes as the glass turns the corner.
      const art=shopfront(turn ? m.faces[0] : f,q.first+i,seed,kind,district)
      const uv=width<h*.753 ? art.narrow : art.quiet
      const warm=kind==='deco'&&(variation&8)!==0
      const glow=(warehouse ? .68 : art.glowWindow)*(side ? .58 : flat ? .84 : glazed ? .92 : warm ? 1.078 : .74)
      const tint=(seed&8) ? 0xf7dfd2 : (seed&1) ? 0xd6dcf3 : 0xe7f5f0
      face(b,x,sill,.145,w,h,card(glow,tint,'glass'),cutUV(uv,(l-a)/width,(r-a)/width))
    } else if(turn) {
      bowed(b,q,pass,x,w,sill,h,l,r,cx,width)
    } else if(pass===MASS) {
      sash(b,x,sill-.065,w,h,p.rail)
      if(!side) ends(b,x,sill-.065,.115,size,h+.135,.01,p.rail)
    } else if(pass===TRIM) {
      if(side) ends(b,x,sill-.065,.115,size,h+.135,.01,p.rail)
      if(!glazed) {
        course(b,x,sill-.135,.235,size+.06,.109,warehouse ? p.rail : p.stone)
      } else {
        face(b,x,sill-.165,.185,size,.122,p.rail)
      }
      if(header) {
        const ry=Math.min(.685,w*.34)
        const stained=paint((variation&2) ? 0x917464 : 0x557376,'glass',1,-.723)
        fanlight(b,x,head+.056,.092,w*.48,ry,p.stone,stained,6,false)
      }
    } else if(pass===HAND&&detailed) {
      if(!glazed) {
        ends(b,x,sill-.135,.235,size+.06,.109,.01,warehouse ? p.rail : p.stone)
        if(!header) course(b,x,head+.025,.187,size+.035,.115,flat ? p.stone : p.rail)
      } else {
        // Full-height vertical returns continue the aluminium mullions above.
        face(b,x-w*.5-.045,.05,.21,.074,head+.12,p.rail)
        shelf(b,x,head+.07,.15,size,.01,p.rail)
      }
      if(header) {
        for(let j=-1;j<=1;j++) stroke(b,x,head+.056,x+j*w*.305,head+.054+Math.min(.685,w*.34)*(j ? .75 : 1),.152,.033,p.rail)
        face(b,x,head,.174,size,.071,p.stone)
      }
      if(flat) {
        // The meeting rail and two thin shadow lines rhyme with the
        // double-hung bedroom sashes immediately overhead.
        const y=sill+h*.575
        face(b,x,y,.229,w,.07,p.rail)
        face(b,x,y+.063,.239,w,.014,p.pale)
        for(const s of [-1,1]) face(b,x+s*(w*.5-.024),sill,.209,.043,h,p.rail)
        if((variation&4)!==0) face(b,x,y+.069,.208,.036,head-y-.069,p.rail)
      }
      if(flat&&!side&&(variation&15)<2) {
        windowBox(b,x,sill-.062,w,rng(variation))
      } else if(flat&&(seed&7)<3) {
        grate(b,x,.2,Math.min(1,w*.67),.35,p.rail)
      } else if(!glazed&&!warehouse&&(seed&7)===5&&(variation&3)!==0) {
        // Bowed iron guards below an open sash.
        const u=w*.43
        b.quad([x-u,sill+.26,.17],[x+u,sill+.26,.17],
          [x+u+.02,sill+.34,.32],[x-u-.02,sill+.34,.32],iron)
        const n=Math.min(10,Math.floor(w*4.5))
        for(let j=0;j<=n;j++) {
          const v=x+u*(j/n*2-1)
          b.quad([v-.014,sill,.235],[v+.014,sill,.235],
            [v+.014,sill+.34,.323],[v-.014,sill+.34,.323],iron)
        }
      }
      if(warehouse&&w>2.3) {
        face(b,x,sill,.177,.084,h,p.rail)
        face(b,x,head-.61,.182,w,.053,p.rail)
        if((seed&1)===0) grate(b,x+.17,.24,w*.39,.39,zinc)
      }
    } else if(pass===PAPER&&warehouse&&side&&(seed&7)<2&&detailed) {
      placards(b,q,district,x,.18,w*.79,rng(seed))
    }
  }
}
