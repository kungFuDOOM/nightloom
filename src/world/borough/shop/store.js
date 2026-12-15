import {Matrix4} from 'three'
import {rng} from '../../batch.js'
import {fascia} from '../letter.js'
import {leaf} from './entries.js'
import {face,shelf,ends,jamb,course,stroke,apron,hook,paint,card,clamp,mix,
  shadow,iron,zinc,brass,amber,DISTANT,MASS,PRINT,TRIM,HAND,PAPER} from './joinery.js'

const chalk = paint(0xe5d5b0,'cloth',.86)

// Blade signs have a face for each approach along the block, both readable.
function blade(b,q,pass,x,y,trim) {
  const {front}=q
  const w=.753, z=.802, l=z-w/2, r=z+w/2
  if(pass===PRINT) {
    const ink=card(Math.max(.38,front.glowSign*1.3),0xffffff,'paint')
    for(const dir of [-1,1]) {
      const u=x+.069*dir
      const a=dir<0 ? l : r, d=dir<0 ? r : l
      b.quad([u,y,a],[u,y,d],[u,y+w,d],[u,y+w,a],ink,front.blade)
    }
  } else if(pass===MASS) {
    face(b,x,y,r,.139,w,trim)
    shelf(b,x,y+w,r,.139,l,trim)
    shelf(b,x,y,r,.139,l,trim)
  } else if(pass===TRIM) {
    face(b,x,y,l,.139,w,trim)
    b.box(x,y+w+.082,.599,.071,.059,1.17,iron)
    for(const u of [l+.12,r-.12]) b.box(x,y+w+.041,u,.047,.112,.047,brass)
  } else if(pass===HAND) {
    face(b,x,y+.049,r+.012,.055,w-.098,front.glowSign>.45 ? amber : brass)
  }
}

// Dropped cloth on a steel arm, or a shallow sheet-metal roof over the
// windows. Signage can hang on the straight fascia or on the slope itself.
function shade(b,q,pass,awning,strong) {
  const {front,motif}=q
  const folded=motif<.39
  const {x,w,high:y,low,back:z0,depth:z1,drop}=q.roof
  const l=x-w*.5,r=x+w*.5
  const edge=paint(mix(front.trim,0x493244,.3),'cloth',.84)
  function canopy(a,c,z,s) {
    b.quad([a,low,z1+z],[c,low,z1+z],[c,y,z0+z],[a,y,z0+z],s)
  }
  if(pass===DISTANT) {
    canopy(l,r,0,awning)
    face(b,x,low-drop,z1,w,drop,edge)
  } else if(pass===MASS) {
    for(const u of [l,r]) {
      b.quad([u,low-drop,z1],[u,low,z1],[u,y,z0],[u,low-drop,z0],edge)
    }
  } else if(pass===TRIM) {
    if(folded&&(q.seed&2)) {
      const n=Math.max(3,Math.round(w/.57))
      for(let j=0;j<n;j++) {
        const a=l+(j+.235)*w/n,c=l+(j+.61)*w/n
        canopy(a,c,.042,chalk)
        face(b,(a+c)*.5,low-drop,z1+.042,c-a,drop,chalk)
      }
    } else {
      face(b,x,low-drop+.031,z1+.042,w,.026,strong)
    }
    shelf(b,x,low-.047,z1-.057,w-.056,z1-.123,iron)
    if(motif>.75) for(const u of [l+.12,r-.12]) hook(b,u,low+.041,z1-.053,.48,zinc)
  } else if(pass===HAND) {
    for(const u of [l+.046,r-.046]) {
      b.beam([u,low-drop+.053,.096],[u,low-drop+.053,z1-.041],.036,.03,iron)
      if(motif<=.75) b.beam([u,low-drop+.043,.097],[u,y-.027,.356],.036,.036,iron)
    }
    if(folded&&(q.seed&4)) {
      const n=Math.floor(w/.292)
      for(let j=0;j<n;j++) {
        const a=l+j*w/n,c=l+(j+1)*w/n
        b.quad([a+.064,low-drop-.079,z1+.011],[c-.064,low-drop-.079,z1+.011],
          [c,low-drop,z1],[a,low-drop,z1],edge)
      }
    } else {
      const n=Math.ceil(w/1.35)
      for(let i=1;i<n;i++) {
        const a=l+i*w/n
        b.quad([a,low+.011,z1],[a+.023,low+.011,z1],[a+.023,y+.011,z0],[a,y+.011,z0],edge)
      }
    }
  }
}

// Papier pennants and punched flags. The cord sags slightly more over
// broad panes. A second string picks up the color order from the first.
function flags(b,x,y,w,seed) {
  const r=rng(seed)
  const n=Math.ceil(w/(.263+r()*.196))
  const step=w/n
  const colors=[
    [0xe49925,0xcc5472,0x64998e,0xcf623b],
    [0xc34c3b,0xefe1c4,0x59705c,0xe5c177],
    [0x4e9392,0xd7a948,0xd3794c,0xebc08d]
  ][Math.abs(seed)%3]
  const point=seed&0x10
  const sag=.041+w*.021
  for(let i=0;i<n;i++) {
    const l=x-w*.5+i*step, c=l+step*.52
    const a=y-sag*Math.sin(Math.PI*i/n)
    const d=y-sag*Math.sin(Math.PI*(i+1)/n)
    const h=.132+r()*.111
    const cloth=paint(colors[(i+seed)&3],'paper',1,.21)
    stroke(b,l,a,l+step,d,.251,.015,chalk)
    const u=[c+step*.39,d,.252], v=[c-step*.39,a,.252]
    if(point) {
      b.tri([c,(a+d)*.5-h,.269],u,v,cloth)
    } else {
      b.quad([c-step*.35,a-h,.266],[c+step*.35,d-h,.266],u,v,cloth)
      if(i%3===1) face(b,c,.5*(a+d)-h*.7,.279,.067,.054,chalk)
    }
  }
}

// The lower panels survive successive tenants. A diner might inherit
// enamel diamonds, dotted porcelain or an old grocer's scratched paint.
function tile(b,x,h,w,q) {
  const {front}=q
  const motif=q.seed>>>13&3
  const n=Math.max(1,Math.floor(w/(motif===3 ? .739 : 1.04))), u=w/n
  const warm=paint(mix(front.accent,front.trim,.37),'ceramic')
  const dark=paint(mix(front.trim,0x3c2335,.32),'ceramic')
  for(let i=0;i<n;i++) {
    const a=x+(i-(n-1)*.5)*u
    face(b,a,.092,.198,u-.038,h-.177,dark)
    const v=h*.479
    if(motif===0) {
      const d=Math.min(.18,h*.22)
      b.quad([a,v-d,.218],[a+d*1.345,v,.218],[a,v+d,.218],[a-d*1.345,v,.218],warm)
    } else if(motif===1) {
      face(b,a,.126,.218,u-.117,.027,warm)
      face(b,a,h-.137,.218,u-.117,.027,warm)
      if((q.seed+i)%3===0) stroke(b,a-.109,v,a-.033,v-.018,.21,.012,brass)
    } else if(motif===2) {
      face(b,a,v-.022,.218,u-.142,.046,paint(mix(front.trim,front.accent,.135)))
      face(b,a-.026,v-.018,.236,.052,.061,brass)
    } else {
      const d=Math.min(.087,h*.21)
      for(const j of [-1,0,1]) {
        const y=(i+j)&1 ? v : v-d
        face(b,a+j*d,y,.217,d,d,warm)
      }
    }
  }
}

function windowRun(b,q,pass,left,right,sill,head,index,trim,frame) {
  const {front}=q
  const w=right-left
  const x=(left+right)*.5
  const n=clamp(Math.round(w/(q.motif<.46 ? 2.392 : 2.944)),1,q.wide ? 2 : 4)
  const span=w/n
  const top=head-.093
  if(pass===MASS) {
    face(b,x,.031,.156,w,sill-.031,trim)
    face(b,x,top,.198,w,.097,frame)
  } else if(pass===PRINT) {
    const art=[front.window,front.window2,front.window3,front.window4]
    for(let i=0;i<n;i++) {
      const t=left+(i+.5)*span
      const uv=art[i===0 ? index : q.wide ? 2+index : i]
      const tint=i===1&&n===3 ? 0xe6ebfc : 0xfff4e9
      face(b,t,sill,.16,span-.026,top-sill,card(front.glowWindow,tint,'glass'),uv)
    }
  } else if(pass===TRIM) {
    course(b,x,sill-.036,.257,w,.061,frame,.114)
    for(let i=1;i<n;i++) {
      const u=left+i*span
      jamb(b,u,sill-.03,.244,.081,top-sill+.112,frame,.114)
    }
    if(head>3.38) {
      face(b,x,top-.44,.196,w,.063,frame)
      face(b,x,top-.364,.204,w,.019,zinc)
    }
  } else if(pass===HAND) {
    if(q.motif<.56&&sill>.335) tile(b,x,sill,w,q)
    else face(b,x,.074,.212,w,.094,q.palette.rail)
    const c=q.front.category
    if((c==='bakery'||c==='pizza'||c==='deli')&&w>2.77) {
      flags(b,x,top-.044,w-.14,q.seed+index*4)
    } else if(q.motif>.6) {
      // Light from a small strip below the transom.
      face(b,x,top-.058,.208,w*.71,.032,amber)
    }
  } else if(pass===PAPER&&index===0&&(q.seed&8)) {
    if(q.goods&&(front.category==='records'||front.category==='books')) return
    const a=q.hand>0 ? right-.269 : left+.269
    face(b,a,sill+.174,.198,.309,.354,card(.37,0xe1ddc4),front.poster)
  }
}

// Lettering on an inclined plane is set out on the flat first. The
// perimeter seam, lettering and bottom hem then share a single pitch.
function sloping(b,q,pass,trim,strong) {
  const {front}=q
  const {back:a,depth:d,x,w:width,low:y,high}=q.roof
  const h=high-y
  const span=Math.hypot(d-a,h)
  const m=new Matrix4().makeRotationX(-Math.atan2(d-a,h)).setPosition(x,y+.5*h,(d+a)*.5)
  b.push(m)
  if(pass===DISTANT) {
    face(b,0,-span*.5,0,width,span,trim)
  } else if(pass===PRINT) {
    const glyph=Math.min(span-.118,width*.143)
    fascia(b,front,0,0,.065,width-.167,glyph)
  } else if(pass===TRIM) {
    face(b,0,-span*.5+.03,.057,width-.05,.048,strong)
    face(b,0,span*.5-.069,.057,width-.05,.039,strong)
  } else if(pass===HAND) {
    for(const s of [-1,1]) {
      face(b,s*(width*.5-.051),-span*.5+.044,.03,.028,span-.105,strong)
    }
  }
  b.pop()
  if(pass===DISTANT) {
    face(b,x,y-.156,d,width,.157,trim)
  } else if(pass===MASS) {
    for(const s of [-1,1]) {
      const u=x+s*width*.5
      b.quad([u,y-.156,d],[u,y,d],[u,high,a],[u,y-.156,a],trim)
    }
    shelf(b,x,high,a,width,0,q.palette.rail)
    face(b,x,y-.13,.204,width,.207,shadow)
  } else if(pass===TRIM) {
    face(b,x,y-.142,d+.032,width,.019,strong)
    shelf(b,x,y-.073,d-.046,width-.032,d-.112,iron)
  } else if(pass===HAND) {
    for(const s of [-1,1]) {
      b.box(x+s*(width*.5-.05),y-.085,d*.5,.046,.063,d-.074,iron)
    }
    if(q.motif>.37) face(b,x,y-.119,d-.175,width*.79,.031,amber)
  }
}

function pendant(b,q,pass,w,y,h,trim,frame) {
  const width=Math.min(w*.762,5.709)
  const height=Math.min(h-.087,.595)
  const low=y+(h-height)*.5-.049
  const z=.542
  if(pass===MASS) {
    face(b,0,y,.123,w,h+.031,q.palette.rail)
    jamb(b,0,low,z,width,height,frame,.391)
    shelf(b,0,low,z,width,.391,shadow)
    shelf(b,0,low+height,z,width,.391,trim)
  } else if(pass===PRINT) {
    fascia(b,q.front,0,low+height*.5,z+.061,width-.08,height-.061)
  } else if(pass===TRIM) {
    for(const s of [-1,1]) {
      const x=s*width*.339
      hook(b,x,low+height,z-.058,h*.5,iron,.048)
      face(b,s*(w+width)*.25,y,.157,.054,h,q.palette.pale)
    }
    face(b,0,low,z+.063,width,.024,q.palette.pale)
  } else if(pass===HAND) {
    for(const s of [-1,1]) {
      const x=s*(width*.5+.134)
      b.box(x,low+.167,.275,.167,.357,.204,q.palette.rail)
      face(b,x,low+.038,.385,.099,.255,amber)
    }
  }
}

export function store(b,q,pass) {
  const {front,hand,palette:p}=q
  const width=q.w-.282
  const narrow=width<4.46
  const pier=narrow ? .165 : .191
  const inside=width-pier*2
  const right=inside*.5
  const door=q.wide&&width>7.5 ? 1.918 : Math.min(1.198,width*.31)
  const dx=q.wide ? 0 : hand*(right-door*.5-.064)
  const cut=.069
  const {top,h}=q.sign
  const slope=q.header==='slope'
  const hanging=q.header==='hanging'
  const sign=q.header==='sign'
  const head=top-h
  const sill=q.motif<.46 ? .521 : q.motif<.79 ? .351 : .199
  const dh=Math.min(head-.204,q.wide ? 2.489 : 2.347)
  const trim=paint(front.trim,'paint')
  const frame=paint(mix(front.trim,0xd9bbb1,q.motif<.31 ? .61 : .23),'iron')
  const strong=paint(mix(front.accent,0xfce5b9,.21),'paint')
  const tint=paint(mix(front.trim,p.accent.color,.13),'cloth')
  const projecting=q.motif>.54
  const reach=projecting ? .379 : .303
  const bladeX=hand*(width*.5-pier*.5)
  if(slope&&pass!==PAPER) sloping(b,q,pass,trim,strong)
  if(hanging&&pass!==PAPER) pendant(b,q,pass,width,head,h,trim,frame)
  if(q.blade&&pass!==PAPER) blade(b,q,pass,bladeX,Math.max(2.359,top-.92),trim)
  if(q.roof&&!slope&&pass!==PAPER) shade(b,q,pass,tint,strong)

  if(pass===DISTANT) {
    face(b,0,.005,.089,width,top-.005,paint(mix(front.trim,0x432e46,.59),'iron',.79))
    return
  }
  leaf(b,front,pass,dx,.061,.145,door,dh,door>1.7)
  if(q.wide||hand>0) windowRun(b,q,pass,-right,dx-door*.5-cut,sill,head,0,trim,frame)
  if(q.wide||hand<0) windowRun(b,q,pass,dx+door*.5+cut,right,sill,head,q.wide ? 1 : 0,trim,frame)
  if(pass===PRINT) {
    if(!sign) return
    const w=Math.min(width-.119,h*10.4)
    fascia(b,front,0,head+h*.5,reach+.049,w,h-.059)
  } else if(pass===MASS) {
    for(const s of [-1,1]) jamb(b,s*(width-pier)*.5,.009,.314,pier,head,trim)
    face(b,dx,dh+.072,.151,door,head-dh-.071,paint(0x594f59,'glass',1,.17))
    if(!sign) return
    jamb(b,0,head,reach,width+.064,h,trim)
    shelf(b,0,top,reach,width+.064,0,p.base)
    shelf(b,0,head,reach,width+.064,0,shadow)
  } else if(pass===TRIM) {
    for(const s of [-1,1]) {
      jamb(b,dx+s*(door*.5+.026),.031,.238,.066,head-.042,frame,.094)
      face(b,s*(width-pier)*.5,.099,.344,pier*.37,head-.103,frame)
    }
    face(b,dx,.003,.261,door+.18,.064,p.stone)
    if(sign) {
      face(b,0,top-.019,reach+.064,width+.096,.059,frame)
      face(b,0,head-.032,reach+.068,width+.078,.055,strong)
    }
    if(sign&&!q.roof) {
      face(b,0,head-.06,reach+.052,width*.82,.026,front.glowSign>.48 ? amber : p.pale)
    }
    apron(b,dx,.449,door+.113)
  } else if(pass===HAND) {
    const r=rng(q.seed^0xdab33b)
    // Bright vertical slivers on the paired brass stops of the sign tray.
    for(const s of [-1,1]) {
      if(sign) face(b,s*(width*.5-.021),head+.021,reach+.069,.047,h-.052,q.motif>.41 ? brass : zinc)
      const x=s*(width-pier)*.5
      course(b,x,.006,.38,pier+.057,.157,p.rail)
      face(b,x,head-.265,.374,pier+.035,.106,p.rail)
      for(let j=0;j<3;j++) {
        const y=.479+r()*.83
        face(b,x+(r()-.5)*.069,y,.371,.019+r()*.052,.018+r()*.048,r()<.49 ? frame : strong)
      }
    }
    if(sign&&!q.roof&&q.motif>.31) {
      const count=Math.round(width/2)
      for(let i=0;i<count;i++) {
        const u=((i+.5)/count-.5)*width
        shelf(b,u,top+.119,.656,.036,.147,iron)
        face(b,u,top+.009,.645,.215,.106,iron)
        shelf(b,u,top+.006,.668,.193,.518,amber)
      }
    }
    const transom=head-dh-.167
    if(transom>.235) {
      face(b,dx,dh+.169,.18,door-.075,transom-.058,
        paint(mix(front.trim,front.accent,.21),'glass',1,.256))
      if(transom>.63) {
        face(b,dx,dh+.172,.201,.062,transom-.058,frame)
        face(b,dx,dh+.469,.202,door-.062,.05,frame)
      } else {
        for(const a of [-1,1]) face(b,dx+a*door*.17,dh+.168,.212,.046,transom-.05,frame)
      }
    }
    if(q.lamp) {
      const u=q.goods.x
      b.box(u,2.366,.376,.047,.051,.718,iron)
      b.rod([u,2.264,.715],[u,2.363,.715],.137,frame,7,.049,false)
      b.sphere(u,2.241,.715,.069,.086,.069,amber,6,4)
    }
    if(front.category==='barber') {
      const x=-hand*(width-pier)*.5
      b.rod([x,1.585,.358],[x,2.385,.358],.079,zinc,8)
      for(let i=0;i<6;i++) {
        const c=i%2 ? 0x3b6382 : 0xd94639
        stroke(b,x-.063,1.615+i*.119,x+.063,1.764+i*.119,.446,.057,paint(c,'paint',1,.61))
      }
      b.sphere(x,2.398,.358,.089,.112,.089,amber,6,3)
    }
  }
}
