import {rng} from '../../batch.js'
import {fascia,figures} from '../letter.js'
import {fanlight} from './lights.js'
import {landing} from './landing.js'
import {face, shelf, ends, jamb, course, stroke, apron, hook, paint, card, clamp, mix,
  shadow, iron, brass, zinc, amber, cool, DISTANT, MASS, PRINT, TRIM, HAND, PAPER} from './joinery.js'

function reverse(uv) {
  return [uv[1],uv[0],uv[3],uv[2]]
}

// The recessed lower panel, mail slot and lock remain sharp on the top
// step. Sizes follow the joinery painted on the six residential leaves.
function moulding(b,x,y,z,w,h,id) {
  const single=id%3===0
  const dark=paint(0x2e2637,'wood',.78)
  const worn=paint(0x9c7358,'wood',.82)
  const foot=y+h*.073, rise=h*.252
  for(const s of [-1,1]) {
    face(b,x+s*w*.358,foot,z+.023,w*.021,rise,dark)
    face(b,x+s*w*.433,y+h*.037,z+.014,w*.012,h*.909,worn)
  }
  face(b,x,foot+rise-.019,z+.021,w*.74,.024,dark)
  face(b,x,foot,z+.018,w*.732,.016,worn)
  if(!single) {
    face(b,x,foot,z+.026,w*.062,rise,dark)
    face(b,x+.016,foot,z+.037,w*.019,rise,worn)
  }
  if(id!==18) {
    const slot=y+h*.37
    face(b,x,slot-.024,z+.028,w*.433,.083,brass)
    face(b,x,slot-.004,z+.039,w*.392,.032,dark)
    shelf(b,x,slot+.047,z+.072,w*.436,z+.012,brass)
  } else {
    const cy=y+h*.746
    let u=1,v=0
    for(let i=1;i<=9;i++) {
      const a=i*Math.PI*2/9, c=Math.cos(a), s=Math.sin(a)
      stroke(b,x+u*w*.095,cy+v*h*.047,x+c*w*.095,cy+s*h*.047,z+.053,.024,brass)
      u=c; v=s
    }
    b.box(x,cy+h*.04,z+.042,.077,.076,.071,brass)
  }
}

export function leaf(b,front,pass,x,y,z,w,h,pair=false) {
  const d=pair ? w*.5 : w
  if(pass===PRINT) {
    const bright=front.category==='home' ? .26 : front.category==='mill' ? .09 : front.glowWindow*.82
    const side=card(bright,0xffffff,'paint')
    if(pair) {
      face(b,x-d/2,y,z,d,h,side,front.door2)
      face(b,x+d/2,y,z,d,h,side,reverse(front.door2))
    } else face(b,x,y,z,w,h,side,front.door)
  } else if(pass===TRIM) {
    face(b,x,y+h-.013,z+.037,w+.09,.081,iron)
    if(pair) face(b,x,y,z+.026,.052,h,iron)
    shelf(b,x,y+.02,z+.096,w+.054,z-.1,zinc)
  } else if(pass===HAND) {
    const bar=front.category!=='home'&&front.category!=='mill'
    const style=front.category==='mill' ? zinc : brass
    for(let i=0;i<(pair ? 2 : 1);i++) {
      const u=pair ? x+(i ? 1 : -1)*d*.145 : x+d*.355
      if(front.category==='home') {
        moulding(b,pair ? x+(i ? 1 : -1)*d*.5 : x,y,z,d,h,front.doorId)
      }
      const cy=y+h*.46
      b.box(u,cy,z+.053,.045,bar ? .435 : .126,.072,style)
      if(!bar) {
        face(b,u+(i ? .052 : -.052),cy,z+.105,.124,.031,style)
        face(b,u,y+h*.307,z+.025,.046,.053,style)
        face(b,u,y+h*.312,z+.038,.011,.029,shadow)
      }
    }
    if(bar) face(b,x,y+.022,z+.025,w,.086,paint(0xc89874,'iron',.86))
  }
}

// The treads are real slabs, with a sloping stone cheek under each railing.
function stair(b,{step,palette:p,role,seed},pass) {
  const {w,n,h,landing,tread,d}=step
  const rise=h/n
  const cap=role==='stoop' ? p.stone : p.pale
  if(pass===MASS) {
    for(let i=0;i<n;i++) {
      const y=h-i*rise
      const z=landing+i*tread
      face(b,0,y-rise,z,w,rise,p.base)
      shelf(b,0,y,z,w,i===0 ? .002 : z-tread,cap)
    }
    if(n===1) ends(b,0,0,d,w,h,0,p.base)
  } else if(pass===TRIM) {
    apron(b,0,d+.103,w+.137)
    if(n===1) return
    for(const sign of [-1,1]) {
      const x=sign*w*.5, a=x-sign*.123, y=h+.074
      b.quad([x,0,0],[x,0,d],[x,rise+.076,d],[x,y,landing],p.base)
      b.tri([x,0,0],[x,y,landing],[x,y,0],p.base)
      b.quad([x,y,landing],[a,y,landing],[a,y,0],[x,y,0],cap)
      b.quad([x,rise+.076,d],[a,rise+.076,d],[a,y,landing],[x,y,landing],cap)
      b.quad([a,y,0],[a,y,landing],[a,h,landing],[a,h,0],p.base)
      b.quad([a,y,landing],[a,rise+.076,d],[a,0,d],[a,h-rise,landing],p.base)
      face(b,(x+a)/2,0,d+.013,.123,rise+.076,p.stone)
      const u=(x+a)*.5
      b.beam([u,y+.8,.086],[u,y+.8,landing],.059,.059,p.rail)
      b.beam([u,y+.8,landing],[u,rise+.866,d-.039],.059,.059,p.rail)
      b.box(u,(rise+.91)*.5,d-.047,.099,rise+.91,.099,p.rail)
    }
  } else if(pass===HAND&&n>1) {
    const random=rng(seed^0x59a7)
    for(let i=0;i<n;i++) {
      const y=h-i*rise
      const z=landing+i*tread
      face(b,0,y-.031,z+.018,w-.18,.032,cap)
      // Feet polish the middle of the steps. Chips accumulate at both ends.
      const x=(random()-.5)*w*.44
      shelf(b,x,y+.012,z-.024,.24+random()*.33,z-.085,p.pale)
    }
    for(const sign of [-1,1]) {
      const x=sign*(w*.5-.063)
      const y=h+.074
      if(role==='stoop'&&(seed&4)) {
        // Wrought lozenges between alternating balusters, parallel to the rail.
        const u=x+sign*.013
        for(let j=0;j<n-1;j+=2) {
          const z=landing+tread*j, a=y-rise*j+.457
          const left=[u,a,z], right=[u,a-rise,z+tread]
          for(const s of [-1,1]) {
            const middle=[u,a-.5*rise+s*.205,z+tread*.5]
            const inner=[u,middle[1]-s*.039,middle[2]]
            b.quad(left,middle,inner,[u,left[1]-s*.039,z],p.rail)
            b.quad(middle,right,[u,right[1]-s*.039,right[2]],inner,p.rail)
          }
        }
      }
      for(let j=-2;j<n-1;j++) {
        const z=j<0 ? landing*(1+j*.31) : landing+tread*j
        const base=j<0 ? y : y-rise*j
        b.quad([x-.017,base-.071,z],[x+.017,base-.071,z],
          [x+.017,base+.802,z],[x-.017,base+.802,z],p.rail)
        b.quad([x,base-.071,z-.014],[x,base-.071,z+.014],
          [x,base+.802,z+.014],[x,base+.802,z-.014],p.rail)
      }
      b.box(x,rise+.923,d-.047,.136,.063,.136,brass)
      if(role==='stoop'&&(seed&8)) b.rod([x,rise+.95,d-.047],[x,rise+1.045,d-.047],.081,brass,4,.018,false)
    }
  }
}

// Bronze-edged address tiles on the lintel. Numbering is derived from
// the position on this side of the street, including the setback.
function plate(b,q,pass,y) {
  const value=String(q.number)
  const h=q.role==='stoop' ? .113 : .131
  const dx=h*.627, z=.266
  const n=value.length
  const crest=q.kind==='deco'
  const w=dx*(n+(crest ? 2 : 0))
  if(pass===HAND) {
    face(b,0,y-.015,z,w+.036,h+.029,brass)
  } else if(pass===PAPER) {
    const glaze=card(.465)
    for(let j=0;j<n;j++) {
      face(b,(j-(n-1)*.5)*dx,y,z+.011,dx,h,glaze,figures[Number(value[j])])
    }
    if(crest) for(const side of [-1,1]) {
      face(b,side*(n+1)*dx*.5,y,z+.011,dx,h,glaze,figures[11])
    }
  }
}

function bell(b,x,y,z,color) {
  // Buzzers, brass slots and the different-colored slips of paper in them.
  b.box(x,y,z,.198,.322,.046,iron)
  for(let j=0;j<4;j++) {
    const v=y+.071-j*.056
    face(b,x-.024,v,z+.033,.101,.034,j===1 ? color : zinc)
    face(b,x+.055,v,z+.038,.029,.028,j===2 ? amber : brass)
  }
}

// Shallow bronze and glass canopy at a hotel or modern lobby.
function marquee(b,q,pass) {
  const {palette:p,kind,front}=q
  const {w,depth:d,high,thickness:height}=q.roof
  const y=high-height
  const hotel=q.f.m.type==='suite'
  const trim=hotel ? paint(front.trim,'cloth') : p.rail
  const edge=kind==='deco' ? brass : p.pale
  if(pass===DISTANT) {
    shelf(b,0,y+height,d,w,0,trim)
    face(b,0,y,d,w,height,trim)
  } else if(pass===MASS) {
    ends(b,0,y,d,w,height,.02,trim)
    shelf(b,0,y,d,w,.02,shadow)
  } else if(pass===PRINT) {
    fascia(b,front,0,y+height/2,d+.049,Math.min(w-.21,3.5),height-.044)
  } else if(pass===TRIM) {
    face(b,0,y-.028,d+.032,w,.052,edge)
    face(b,0,y+height-.024,d+.02,w,.046,edge)
    for(const s of [-1,1]) hook(b,s*(w*.5-.198),y+height,d-.09,.47,p.rail)
    const lights=Math.ceil(w/.925)
    for(let j=0;j<lights;j++) shelf(b,(j-(lights-1)*.5)*w/lights,y-.034,.93,.25,.68,amber)
  } else if(pass===HAND) {
    const n=Math.ceil(w/.74)
    for(let j=1;j<n;j++) shelf(b,(j/n-.5)*w,y+height+.012,d,.04,.015,p.pale)
  }
}

// Clerestories above the canopy. Fluted bronze chevrons in the tall
// stone halls and narrow aluminium jambs in the curtain-wall buildings.
function clerestory(b,pass,q,width,bottom,top) {
  const old=q.kind==='deco'
  const height=top-bottom
  if(height<.2) return
  const n=Math.max(3,Math.round(width/(old ? .59 : .833)))
  const pitch=width/n
  if(pass===TRIM) {
    const finish=old ? brass : q.palette.rail
    face(b,0,bottom,.216,width,.081,finish)
    face(b,0,top-.04,.185,width,.055,finish)
    for(let i=1;i<n;i++) face(b,(i/n-.5)*width,bottom,.186,.043,height,finish)
  } else if(pass===HAND) {
    const spacing=height-.145
    if(old) {
      const green=paint(0x417572,'glass',1,-.686)
      const bronze=paint(0xb98364,'zinc',1,-.558)
      for(let i=0;i<n;i++) {
        const x=pitch*(i-(n-1)*.5)
        const high=bottom+spacing*(.82-.535*Math.abs(x/width))+.05
        const low=high-spacing*.246
        const d=pitch*.445
        b.quad([x-d,low,.162],[x,high,.162],[x+d,low,.162],[x,low-spacing*.246,.162],green)
        for(const s of [-1,1]) stroke(b,x,high,x+d*s,low,.183,.031,bronze)
        face(b,x,high+.024,.164,.033,Math.max(.02,top-high-.048),bronze)
      }
    } else {
      for(let i=0;i<n;i++) {
        const x=pitch*(i-(n-1)*.5)
        const c=i%3===0 ? paint(0x667e88,'glass',1,-.625) : q.palette.rail
        face(b,x,bottom+.054,.141,pitch-.051,spacing,c)
        face(b,x,top-.114,.193,pitch*.81,.025,zinc)
      }
    }
  }
}

// Bands of colored glass carry the palette of the four facades facing
// the school green. Stars crown the entrance below the telescope.
const stained={
  observatory:[0x415a89,0x327576],
  mural:[0xcf7756,0x3b8987],
  library:[0xd6905d,0x8d4246],
  ivy:[0xdea765,0x356a54],
  oxblood:[0xdda665,0x823343]
}
function leadwork(b,q,open,fan,spring) {
  const n=10
  const crest=stained[q.crest]
  const frame=paint(crest?.[1]??(q.publicHall ? 0x4c8a83 : 0x826d78),'glass',1,-.74)
  const gold=paint(0xe8a258,'zinc',1,-.916)
  const inner=q.publicHall ? .68 : .78
  for(let j=0;j<n;j++) {
    const a=j*Math.PI/n, c=a+Math.PI/n
    const u=open*.5*Math.cos(a),v=fan*Math.sin(a)
    const x=open*.5*Math.cos(c),y=fan*Math.sin(c)
    b.quad([u*inner,spring+v*inner,.174],[u*.945,spring+v*.945,.174],
      [x*.945,spring+y*.945,.174],[x*inner,spring+y*inner,.174],frame)
    stroke(b,u*inner,spring+v*inner,x*inner,spring+y*inner,.193,.024,gold)
    b.tri([0,spring,.202],[u*.216,spring+v*.258,.202],[x*.216,spring+y*.258,.202],gold)
    if(q.crest==='observatory') {
      const l=(x+u)*.414, h=spring+(y+v)*.414
      const size=j%3===0 ? .082 : .049
      const z=.218
      b.quad([l,h-size*1.21,z],[l+size*.303,h,z],[l,h+size*1.21,z],[l-size*.303,h,z],amber)
      b.quad([l,h-size*.27,z+.012],[l+size,h,z+.012],[l,h+size*.27,z+.012],[l-size,h,z+.012],amber)
    } else if(q.crest==='mural') {
      const gem=paint([0xa84844,0xf5ba6b,0x326982,0x3e716a,0xf3bb86][j%5],'glass',1,-1.062)
      const l=(x+u)*.5, h=(v+y)*.5
      b.quad([l*.714,spring+h*.714,.182],[u*.695+x*.124,spring+v*.695+y*.124,.182],
        [l*.91,spring+h*.91,.182],[x*.695+u*.124,spring+y*.695+v*.124,.182],gem)
    }
  }
  if(q.crest==='library') {
    const cover=paint(0xa44641,'paint',1,-.91)
    const page=paint(0xf2c99b,'paper',1,-.75)
    const w=open*.139
    for(const sign of [-1,1]) {
      const x=w*sign, y=spring+.061
      b.quad([0,y,.226],[x,y+.079,.226],[x,y+.361,.226],[0,y+.286,.226],cover)
      b.quad([0,y+.041,.239],[x*.869,y+.119,.239],[x*.869,y+.381,.239],[0,y+.286,.239],page)
      for(let j=0;j<3;j++) stroke(b,x*.17,y+.106+.06*j,x*.71,y+.163+.06*j,.25,.017,gold)
    }
  }
}

export function entrance(b,q,pass) {
  const {step,front,palette:p,g,role,hand}=q
  const stoop=role==='stoop'
  const old=q.kind==='deco'
  const modern=!old&&q.kind!=='home'
  const h=g.ground
  const wide=!stoop&&q.w>2.36
  const cap=Math.min(q.w-.18,stoop ? 1.94 : 5.32)
  const frame=Math.min(cap*.118,old ? .295 : .198)
  const open=cap-frame*2
  const dw=Math.min(open-.13,wide ? 2.22 : 1.18)
  const dh=Math.min(h-step.h-.67,wide ? 2.57 : 2.274)
  const top=step.h+dh
  const curved=old&&(q.f.m.type==='arc'||q.publicHall)||stoop&&(q.seed&1)
  const spring=curved ? top+(stoop ? .075 : .245) : top+.19
  const fan=Math.min(h-.53-spring,open*.45)
  const arch=curved&&fan>.265
  const awning=q.roof
  const signed=!arch&&!awning&&!stoop&&!q.publicHall
  const board=clamp(open*.115,.21,.385)
  const ySign=top+.256+board/2
  const post=stoop ? p.stone : old ? p.pale : p.rail
  const bottom=stoop ? step.h : 0
  // Mount the sconces above shoulder height, flush with the raised moulding.
  const sconce=bottom+2.11
  const head=arch ? spring+.102 : old||modern ? h-.438 : Math.min(h-.41,top+.54)
  const field=stained[q.crest]?.[0]??(q.publicHall ? 0xcd825a : 0x8c6455)
  const glass=old ? paint(field,'glass',1,-.92) :
    paint(stoop ? 0x845249 : 0x455467,'glass',1,-.59)
  if(awning) marquee(b,q,pass)
  if(pass===DISTANT) return
  if(!arch&&(old||modern)) {
    const y=awning ? awning.high : ySign+board*.5+.033
    clerestory(b,pass,q,open,y,head-.117)
  }
  stair(b,q,pass)
  if(pass===HAND||pass===PAPER) {
    plate(b,q,pass,top+.082)
    if(stoop) landing(b,q,pass,dw)
  }
  leaf(b,front,pass,0,step.h,.163,dw,dh,wide)
  if(pass===MASS) {
    face(b,0,bottom,.086,cap,head-bottom,shadow)
    face(b,0,top,.123,open,head-top,glass)
    for(const s of [-1,1]) jamb(b,s*(cap-frame)*.5,bottom,.279,frame,head-bottom,post)
    if(arch) {
      const rays=old ? paint(0xeac189,'zinc',1,-.765) : brass
      fanlight(b,0,spring,.148,open*.503,fan,post,glass,old ? 10 : 7,rays)
    } else {
      course(b,0,head-.06,.31,cap+.084,.135,p.stone)
    }
  } else if(pass===PRINT) {
    if(signed) fascia(b,front,0,ySign,.193,open-.162,board)
    if(open-dw>.71 && !stoop) {
      const width=(open-dw)*.5-.097
      for(const s of [-1,1]) face(b,s*(open*.5-(width+.112)*.5),step.h+.08,.16,width,dh-.076,
        card(front.glowWindow*.88,0xe1daf4,'glass'),s<0 ? front.window2 : front.window3)
    }
  } else if(pass===TRIM) {
    const metal=old ? paint(0xeac189,'zinc',1,-.765) : stoop ? brass : zinc
    for(const s of [-1,1]) {
      const x=s*(cap-frame)*.5
      course(b,x,bottom,.336,frame+.068,.218,p.base)
      face(b,x,bottom+.223,.313,frame*.36,head-bottom-.28,p.base)
      face(b,s*(dw+.065)*.5,step.h,.225,.071,dh+.032,p.rail)
      if(!stoop||s===-hand) {
        const y=sconce
        const length=old ? .622 : .298
        b.box(x,y,.325,old ? .191 : .137,length+.167,.058,p.rail)
        b.box(x,y,.341,old ? .171 : .138,length,.063,old||stoop ? amber : cool)
      }
      if(old||stoop) face(b,x,head-.143,.352,frame+.039,.083,metal)
    }
    if(arch) {
      face(b,0,spring-.018,.246,open+.02,.059,metal)
      b.box(0,spring+fan,.247,.172,.258,.242,p.pale)
    } else {
      ends(b,0,head-.06,.31,cap+.084,.135,.01,p.stone)
      face(b,0,head+.054,.332,cap+.104,.057,p.pale)
    }
  } else if(pass===HAND) {
    bell(b,hand*(cap-frame)*.5,step.h+1.24,.348,p.pale)
    for(const s of [-1,1]) {
      const x=s*(cap-frame)*.5
      ends(b,x,bottom,.336,frame+.068,.218,.028,p.base)
      face(b,x,bottom+.248,.327,.023,head-bottom-.517,old ? brass : p.pale)
      if(old) {
        for(const a of [-1,1]) {
          face(b,x+a*.067,.303,.311,.029,head-.59,p.stone)
          face(b,x+a*.067,.303,.325,.008,head-.59,brass)
        }
      }
    }
    if(old) {
      for(const s of [-1,1]) {
        const x=s*(cap-frame)*.5,y=sconce
        face(b,x,y-.324,.378,.018,.642,brass)
        for(const v of [-1,1]) {
          face(b,x,y+v*.211,.377,.184,.025,brass)
          b.box(x,y+v*.361,.335,.232,.065,.077,brass)
        }
      }
    }
    if(arch&&old) leadwork(b,q,open,fan,spring)
    if(!arch && !modern && !old) {
      for(let j=-1;j<=1;j++) face(b,j*open*.25,top+.031,.184,.034,.365,brass)
    }
  }
}

// Service entries have unglazed steel leaves, pipes and meter boxes instead
// of the main entrance's cut stone and brass.
export function service(b,q,pass) {
  const {palette:p,front,hand}=q
  const w=Math.min(1.21,q.w-.54),h=2.25
  leaf(b,front,pass,0,.065,.126,w,h)
  if(pass===MASS) {
    face(b,0,0,.064,w+.218,h+.215,p.rail)
    face(b,0,h+.185,.254,w+.37,.13,p.stone)
  } else if(pass===TRIM) {
    ends(b,0,0,.099,w+.218,h+.215,.005,p.rail)
    shelf(b,0,h+.185,.254,w+.37,0,shadow)
    shelf(b,0,h+.315,.254,w+.37,0,p.pale)
    shelf(b,0,.066,.304,w+.208,0,p.stone)
    face(b,0,0,.304,w+.208,.066,p.base)
    b.box(0,h+.36,.121,.413,.124,.221,p.rail)
    face(b,0,h+.315,.257,.375,.072,q.kind==='mill' ? cool : amber)
  } else if(pass===HAND&&q.w>2.29) {
    const x=hand*(w*.5+.337)
    b.box(x,1.23,.132,.322,.496,.177,p.rail)
    b.box(x,1.23,.228,.258,.38,.062,zinc)
    face(b,x,1.257,.268,.167,.078,shadow)
    face(b,x,1.084,.269,.128,.057,q.palette.accent)
    b.rod([x,1.37,.109],[x,q.g.ground-.264,.109],.041,zinc,5,.041,false)
    b.rod([x,.035,.109],[x,1.04,.109],.041,p.rail,5,.041,false)
  } else if(pass===PAPER && q.w>2.53 && (q.seed&2)) {
    face(b,-hand*(w*.5+.372),1.24,.055,.338,.489,card(.06,0xeddbc8),front.poster)
  }
}

export function works(b,q,pass) {
  const {palette:p,front,hand,g}=q
  const w=q.w-.48
  const door=w>4.13
  const dw=1.127
  const width=Math.min(4.96,w-(door ? 2.06 : 0))
  const x=door ? -hand*.994 : 0
  const dx=x+hand*(width*.5+.977)
  const h=Math.min(3.59,g.ground-1.11)
  const top=h+.268
  const canopy=q.roof
  const lip=canopy ? canopy.depth : .365
  const aw=width+(door ? 1.99 : 0)
  const cx=door ? x+hand*.956 : 0
  const braced=paint(mix(front.trim,0x59464a,.36),'iron')
  const stripe=paint(0xd79c53,'paint')
  if(door) leaf(b,front,pass,dx,.064,.135,dw,2.32)
  if(pass===DISTANT) {
    if(canopy) shelf(b,cx,top+.154,lip,aw+.28,.034,braced)
  } else if(pass===MASS) {
    face(b,x,0,.075,width+.261,h+.164,shadow)
    face(b,cx,top,lip,aw+.28,.154,braced)
    if(door) face(b,dx,0,.079,dw+.17,2.59,p.rail)
  } else if(pass===PRINT) {
    face(b,x,.037,.132,width,h-.04,card(.094,0xf2daca,'iron'),front.window)
    if(door) fascia(b,front,dx,2.836,.138,1.771,.305)
    else fascia(b,front,x,h-.616,.193,Math.min(width-.12,2.877),.357)
  } else if(pass===TRIM) {
    if(!canopy) shelf(b,cx,top+.155,lip,aw+.28,.002,braced)
    shelf(b,cx,top,lip,aw+.28,.002,shadow)
    ends(b,cx,top,lip,aw+.28,.154,.01,braced)
    for(const sign of [-1,1]) {
      const u=x+sign*(width*.5+.065)
      jamb(b,u,0,.233,.143,h+.137,p.rail)
      jamb(b,u,0,.29,.202,.672,stripe,.123)
      if(canopy) hook(b,cx+sign*(aw*.5-.156),top+.175,lip,.382,zinc)
    }
    b.box(x,h+.047,.196,width+.25,.24,.29,p.rail)
    face(b,x,0,.179,width,.104,iron)
    if(door) {
      face(b,dx,2.519,.154,dw+.162,.087,p.rail)
      shelf(b,dx,.062,.22,dw+.17,0,p.base)
      face(b,dx,0,.221,dw+.17,.062,p.base)
      b.box(dx,3.17,.155,.557,.174,.225,p.rail)
      face(b,dx,3.134,.283,.45,.095,cool)
    }
  } else if(pass===HAND) {
    for(const sign of [-1,1]) {
      const u=x+sign*(width*.5+.065)
      for(let j=0;j<3;j++) {
        stroke(b,u-.081,.061+j*.193,u+.081,.166+j*.193,.305,.061,iron)
      }
      shelf(b,u,.679,.309,.22,.123,p.stone)
      b.box(u,h+.067,.289,.212,.275,.202,braced)
    }
    face(b,x,.091,.203,width,.034,zinc)
    for(let i=0;i<4;i++) {
      const u=cx+(i/3-.5)*(aw-.34)
      face(b,u,top+.058,lip+.02,.042,.041,zinc)
    }
    if(door) {
      const u=dx-hand*.746
      b.box(u,1.15,.118,.134,.235,.126,zinc)
      face(b,u,1.143,.196,.069,.066,amber)
    }
  } else if(pass===PAPER&&door&&(q.seed&2)) {
    face(b,dx-hand*.719,1.676,.097,.224,.338,card(.022),front.poster)
  }
}
