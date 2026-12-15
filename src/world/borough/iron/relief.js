import { tile } from './atlas.js'
import { archAt } from '../fronts.js'
import { face, slab, cheek, sill, mix } from './shapes.js'

// These are the same floor lines and bay divisions used to shade the wall.
// Courses return into the masonry. Piers have a broad, quieter face than
// their capitals so that an elevation reads as a whole from the next street.
function course(b,s,range,mapped,row,major) {
  const {type,ww,wh,w,h,sill:offset,y0,c,left,right,level,first,last}=s
  const y = y0+row*h+offset-(h-wh)*.5
  const modern = s.modern
  const a = Math.min((h-wh)*.245,modern ? .113 : major ? .216 : .164)
  const l=left+.021, r=right-.021
  const z=modern ? .294 : major ? .337 : .287
  const trim=modern ? c.metal : {color:mix(s.m.color,c.stone.color,major ? .81 : .54),kind:'stone'}
  const ornate = major && level>=2 && a>.139 && (type==='arc' || type==='deco' ||
    type==='office' || type==='home' && s.pattern%3===1)
  if (mapped) {
    if (!ornate || range!==68) return
    const name=type==='office' ? 'louvre' : type==='deco' ? 'fanlight' : 'garland'
    const color=modern ? c.metal.color : mix(c.rim.color,0xf3d3af,.31)
    const style={color,kind:modern?'iron':'ceramic'}
    for (let j=first;j<=last;j++) {
      const x=s.x0+w*j
      const rw=Math.min(w*.41,1.46,ww*.71)
      face(b,x-rw,x+rw,y-a*.81,y+a*.68,z+.032,style,tile(name))
    }
  } else if (range===135) {
    face(b,l,r,y-a,y+a,z,trim)
    slab(b,l,r,y-a,z,0,modern ? c.black : c.dark)
    slab(b,l,r,y+a,0,z,trim)
    cheek(b,r,y-a,y+a,0,z,trim)
    cheek(b,l,y-a,y+a,z,0,trim)
  } else if (range===68 && level>1) {
    // Scored shadow joint and the inclined flashing on its top lip.
    face(b,l,r,y+a*.71,y+a,z+.051,modern?c.cap:c.rim)
    slab(b,l,r,y+a,z,z+.051,c.cap)
    face(b,l,r,y-a*.95,y-a*.76,z+.036,c.dark)
    if (!ornate && major) face(b,l,r,y-a*.208,y+a*.206,z+.028,c.accent)
  } else if (range===40 && level===3 && major) {
    for (let j=first;j<=last;j++) {
      const x=s.x0+w*j-w*.5
      if (x-.061<l || x+.061>r) continue
      face(b,x-.052,x+.052,y-a+.01,y+a-.015,z+.061,c.stone)
      face(b,x-.026,x+.026,y-a*.6,y+a*.51,z+.076,c.accent)
    }
  }
}

function blade(b,s,range,x,w,a,t) {
  const {c,pattern}=s
  const z=s.type==='glass' ? .284 : .347
  const point=x+(pattern%2?-.25:.25)*w
  const l=x-.5*w,r=x+.5*w
  if (range===135) {
    b.quad([l,a,0],[point,a,z],[point,t,z],[l,t,0],c.metal)
    b.quad([point,a,z],[r,a,0],[r,t,0],[point,t,z],c.rim)
    b.tri([l,a,0],[point,a,z],[r,a,0],c.black)
    b.tri([l,t,0],[r,t,0],[point,t,z],c.metal)
  } else if (range===68) {
    const band=Math.min(1.56,(t-a)*.23)
    face(b,point-.022,point+.022,a,t,z+.022,pattern%4?c.metal:c.cap)
    face(b,point-.046,point+.046,t-band,t,z+.048,c.cap)
  } else if (range===40 && s.level===3) {
    for (let i=0;i<Math.min(3,s.rows);i++) {
      const h=a+i*s.h
      face(b,point-.035,point+.035,h,h+.148,z+.051,c.black)
    }
  }
}

function pier(b,s,range,mapped,x,w,outer) {
  const {c,type,y0,end:t,h,rows,pattern,level}=s
  const deco=type==='deco', mill=type==='mill', arc=type==='arc'
  const a=y0+.032
  const l=x-w*.5,r=x+w*.5
  const z=arc ? .258 : deco ? .233 : .184
  const tall=t-a
  if (w<.065 || tall<1.3) return
  if (s.modern) {
    if (!mapped) blade(b,s,range,x,w,a,t)
    return
  }
  const crown=t-Math.min(tall*.26,h*.54)
  const carved=(arc || deco) && level>=2 && w>.32
  if (mapped) {
    if (range===68 && carved && (outer || pattern%2===0)) {
      const half=Math.min(w*.46,.34)
      if (deco) {
        const a=crown-half,t=crown+half
        for (const side of [-1,1]) {
          const l=x+side*half
          b.quad([x,a,z+.193],[l,a,z+.072],[l,t,z+.072],[x,t,z+.193],
            c.rim,tile('medallion',.5,side<0 ? 0 : 1))
        }
      } else face(b,x-half,x+half,crown-half,crown+half,z+.068,c.rim,tile('medallion'))
    }
  } else if (range===135) {
    face(b,l,r,a,t,z,c.pier)
    cheek(b,l,a,t,z,0,c.pier)
    cheek(b,r,a,t,0,z,c.pier)
    slab(b,l,r,t,0,z,c.rim)
    slab(b,l,r,a,z,0,c.dark)
    if (deco) {
      const stem=w*.26
      b.quad([x-stem,a,z],[x,a,z+.148],[x,t,z+.148],[x-stem,t,z],c.rim)
      b.quad([x,a,z+.148],[x+stem,a,z],[x+stem,t,z],[x,t,z+.148],c.stone)
    }
  } else if (range===68) {
    if (deco) {
      face(b,x-.026,x+.026,crown+(carved ? .351 : 0),t,z+.169,c.cap)
      for (const sign of [1,-1]) {
        const u=x+sign*w*.349
        face(b,u-.029,u+.029,a,t,z+.032,c.dark)
        face(b,u-.038,u+.038,t-h*.27,t,z+.059,c.cap)
      }
      return
    }
    if (level<2 && !outer) return
    const endMat=mill ? c.stone : c.rim
    const trimZ=z+.061
    face(b,l,r,a,a+.21,trimZ,endMat)
    slab(b,l,r,a+.21,z,trimZ,endMat)
    face(b,l,r,t-.194,t,trimZ,endMat)
    slab(b,l,r,t-.194,trimZ,z,c.dark)
    if (!carved && type!=='stack') {
      face(b,l+.028,r-.028,crown-.166,crown+.165,z+.034,c.accent)
    }
    for (const u of [l+.015,r-.015]) {
      face(b,u-.015,u+.015,a+.23,t-.22,z+.022,mill?c.dark:c.stone)
    }
  } else if (range===40 && level>1) {
    if (carved && !deco) {
      // Sloping corbels below the impost.
      const lo=crown-.64
      b.quad([l+.044,lo-.19,z],[r-.044,lo-.19,z],[r,lo,z+.091],[l,lo,z+.091],c.stone)
      face(b,l,r,lo,lo+.126,z+.091,c.rim)
      slab(b,l,r,lo+.126,z,z+.091,c.rim)
    }
    if (!outer || type==='stack') return
    const n=Math.min(rows,5)
    for (let i=0;i<n;i++) {
      const y=a+(i+.51)*h
      if (y+.31>t) break
      face(b,l,r,y-.105,y+.109,z+.023,c.stone)
      face(b,l,r,y-.107,y-.075,z+.041,c.dark)
    }
  }
}

// A hopper and a seamed copper rain leader, let into the storefront belt.
function leader(b,s,range) {
  const {c,first,last,x0,w,y0,end,pattern}=s
  // Return on the unoccupied corner when a stair or balcony runs right
  // up to the usual downpipe position.
  const corner=side=>x0+(side>0 ? last : first)*w+side*(w*.5-.178)
  const clear=x=>x-.14>=s.left && x+.14<=s.right &&
    (!s.deck || Math.abs(x-s.deck.x)>s.deck.width*.5+.156)
  const side=pattern%2 ? 1 : -1
  let x=corner(side)
  if (!clear(x)) x=corner(-side)
  const a=y0+.305, t=end-.292,z=.348
  if (!clear(x) || t-a<3) return
  if (range===135) {
    face(b,x-.12,x+.105,a,t,.082,c.black)
    face(b,x-.072,x+.072,a,t,z,c.rail)
  } else if (range===68) {
    b.rod([x,a,z],[x,t,z],.073,c.metal,6,.073,false)
    b.rod([x,t,z],[x,t+.213,z-.051],.092,c.metal,6,.129,false)
    b.beam([x,a,z],[x,a-.208,0],.147,.148,c.metal)
    b.box(x,t+.214,z-.142,.276,.095,.424,c.lip)
  } else if (range===40) {
    face(b,x-.039,x+.038,t+.037,t+.196,z+.102,c.cap)
    for (let i=0;i<s.rows;i+=2) {
      const y=a+s.h*(i+.445)
      if (y<t) b.rod([x,y,z],[x,y+.078,z],.089,c.lip,6,.089,false)
    }
    for (let i=0;i<Math.min(5,s.rows);i++) {
      const y=a+s.h*(i+.445)
      if (y<t) {
        cheek(b,x,y,y+.057,0,z,c.black)
        face(b,x-.095,x+.096,y+.021,y+.062,z+.094,c.cap)
      }
    }
  }
}

// The blocked-up loading doors still have their iron runners. Every third
// portal now vents a floor of the mill. Leave the lower bays clear where
// a hand-painted signature survives.
function goodsLift(b,s,range) {
  const {c,w,h,ww,wh,rows,shaft,x0,y0,end,sill:offset}=s
  if (shaft<s.first || shaft>s.last) return
  const x=x0+shaft*w, l=x-ww*.5, r=x+ww*.5
  const gap=Math.min(.15,(w-ww)*.2,l-s.left-.01,s.right-r-.01)
  const start=y0+offset+.14*wh, height=.72*wh
  const last=Math.min(rows-1,Math.floor((end-start-height-.192)/h))
  if (last<3 || gap<.1) return
  const first=s.f.signature ? 2 : 0
  const lower=start+first*h-.127, upper=start+last*h+height+.142
  const enamel={kind:'iron',color:mix(c.metal.color,c.rim.color,.31),ao:.87}
  for (const a of [l-gap*.56,r+gap*.56]) {
    const w=gap*.307
    if (range===135) face(b,a-w,a+w,lower,upper,.118,c.metal)
    else if (range===68) {
      cheek(b,a-w,lower,upper,.118,0,c.black)
      cheek(b,a+w,lower,upper,0,.118,c.metal)
      face(b,a-.012,a+.012,lower,upper,.139,enamel)
    } else if (range===40) {
      slab(b,a-w,a+w,upper,0,.118,enamel)
      slab(b,a-w,a+w,lower,.118,0,c.black)
    }
  }
  for (let row=first;row<=last;row++) {
    const y=start+row*h, top=y+height
    const vent=row%3===0
    if (range===135) {
      if (vent) sill(b,x,top+.09,ww+2*gap,.142,.271,enamel)
      else face(b,l,r,top+.024,top+.138,.116,c.metal)
    } else if (range===68) {
      face(b,l-gap,r+gap,y-.127,y-.022,.172,c.metal)
      slab(b,l-gap,r+gap,y-.022,0,.172,enamel)
      if (!vent) {
        slab(b,l,r,top+.138,0,.116,enamel)
        slab(b,l,r,top+.024,.116,0,c.black)
        continue
      }
      face(b,l-gap,r+gap,top+.086,top+.129,.292,c.rim)
      face(b,x-.052,x+.052,y,top,.146,c.metal)
      for (const a of [l-.026,r+.026]) {
        b.tri([a,top-.266,0],[a,top+.019,.26],[a,top+.019,0],c.metal)
      }
    } else if (range===40) {
      for (const a of [l-gap*.55,r+gap*.55]) {
        face(b,a-.037,a+.037,y-.129,y-.016,.184,c.black)
        face(b,a-.013,a+.013,y-.092,y-.064,.196,c.cap)
      }
      if (!vent) continue
      const count=Math.round(height*7.57)
      for (let i=0;i<count;i++) {
        const a=y+(i+.16)*height/count
        b.quad([l,a,.103],[r,a,.103],[r,a+.097,.012],[l,a+.097,.012],enamel)
        face(b,l,r,a-.022,a,.103,c.metal)
      }
      face(b,x-.018,x+.018,y-.019,top,.161,enamel)
    }
  }
}

// The curved underside follows the opening in the wall. Build the ring in
// voussoirs, leaving the largest, projecting stone for the key at the apex.
function archivolt(b,s,range,x,apex) {
  const {c,ww}=s
  const r=ww*.5, cy=apex-r, n=9
  const stone = s.c.stone, span=Math.PI/n
  const point = (i,radius,z) => [x+radius*Math.cos(span*i),cy+radius*Math.sin(span*i),z]
  for (let i=0;i<n;i++) {
    const key=i===4
    if (range===135 ? !key : range===68 ? key : range!==40) continue
    const z=key ? .238 : .144
    const inner=(r+.009)/Math.cos(span*.5)
    const outer=r+(key ? .311 : .19)
    const tint=key?c.rim:i%2 ? stone : c.pier
    if (range===40) {
      b.quad(point(i,outer,z),point(i,outer,0),point(i+1,outer,0),point(i+1,outer,z),tint)
      if (key) {
        for (const j of [i,i+1]) {
          b.quad(point(j,inner,z),point(j,outer,z),point(j,outer,0),point(j,inner,0),tint)
        }
      }
    } else {
      b.quad(point(i,inner,z),point(i,outer,z),point(i+1,outer,z),point(i+1,inner,z),tint)
      b.quad(point(i,inner,0),point(i,inner,z),point(i+1,inner,z),point(i+1,inner,0),c.dark)
    }
  }
  if (range===40) {
    const foot=apex-s.wh
    for (const sign of [-1,1]) {
      const l=x+sign*(r+.027), end=x+sign*(r+.19)
      face(b,l,end,foot,cy,.144,c.stone)
      cheek(b,l,foot,cy,0,.144,c.dark)
      cheek(b,end,foot,cy,.144,0,c.stone)
      const mid=(l+end)*.5
      sill(b,mid,cy-.061,.241,.118,.207,c.rim)
      face(b,mid-.102,mid+.102,cy-.098,cy-.066,.222,c.accent)
      for (let y=cy-.295;y>foot+.08;y-=.32) face(b,l,end,y,y+.016,.157,c.dark)
    }
  }
}

function keystone(b,x,y,z,height,w,c) {
  const a=[x-w*.32,y,z], d=[x+w*.32,y,z]
  const u=[x+w*.5,y+height,z+.042], v=[x-w*.5,y+height,z+.042]
  b.quad(a,d,u,v,c)
  b.quad(v,u,[u[0],u[1],0],[v[0],v[1],0],c)
  b.quad([a[0],y,0],[d[0],y,0],d,a,c)
  b.quad([a[0],y,0],a,v,[v[0],v[1],0],c)
  b.quad(d,[d[0],y,0],[u[0],u[1],0],u,c)
}

function lintel(b,s,range,x,y,first) {
  const {c,pattern,ww,type}=s
  const span=ww+Math.min(.353,(s.w-ww)*.35)
  const l=x-span*.5,r=x+span*.5
  const peak=type==='home' && first && pattern%3===1 && s.h-s.wh>1.01
  if (range===135) {
    sill(b,x,y+.097,span,.162,.166,c.stone)
  } else if (range===68) {
    if (peak) {
      b.tri([l,y+.172,.133],[r,y+.172,.133],[x,y+.397,.133],c.rim)
      for (const u of [l,r]) {
        b.quad([u,y+.146,.183],[x,y+.369,.183],[x,y+.427,.183],[u,y+.204,.183],c.rim)
        b.quad([u,y+.195,0],[u,y+.195,.183],[x,y+.418,.183],[x,y+.418,0],c.rim)
      }
    } else if (type!=='mill' && first) {
      keystone(b,x,y-.031,.219,.27,.293,c.rim)
    }
    face(b,l,r,y+.127,y+.184,.201,c.rim)
    slab(b,l,r,y+.184,0,.201,c.rim)
  } else if (range===40 && first) {
    for (const u of [l+.07,r-.07]) {
      face(b,u-.068,u+.068,y-.104,y+.011,.105,c.stone)
      slab(b,u-.068,u+.068,y-.104,.105,0,c.dark)
      face(b,u-.052,u+.052,y-.074,y-.044,.119,c.rim)
    }
    if (peak) {
      b.tri([x-.129,y+.212,.157],[x+.129,y+.212,.157],[x,y+.319,.157],c.accent)
    }
  }
}

function openings(b,s,range,mapped) {
  const {type,rows,h,y0,sill:offset,ww,wh,end,first,last,c,level}=s
  const arc=type==='arc'
  if (!s.old || level===0) return
  const base = s.m.ground && !s.m.shop && rows>1 ? 1 : 0
  const hero=level===3, wide=last-first>=9
  const count=level===1 ? 1 : 2
  for (let j=0;j<count;j++) {
    const row=j ? rows-1 : base
    if (j && row===base) continue
    const y=y0+row*h+offset, top=y+wh
    const bowed=archAt(s,row)
    const rings=arc && bowed && !j && hero && !s.f.school
    for (let col=first;col<=last;col++) {
      if (col===s.shaft) continue
      const x=s.x0+col*s.w
      const ends=col===first || col===last
      const street=!j && hero
      const carved=rings && top+.33<end && (!wide || ends || col%3===1)
      if (mapped) {
        if (range===40 && carved) {
          face(b,x-.104,x+.104,top+.065,top+.268,.262,c.rim,tile('medallion'))
        }
        continue
      }
      if (range===68 && level>1 && (street || !wide || ends)) {
        sill(b,x,y-.078,ww+.182,.15,.159,c.stone)
      }
      if (carved) {
        archivolt(b,s,range,x,top)
      } else if (bowed) {
        if (range===68 && top+.201<end) keystone(b,x,top-.016,.183,.216,.297,c.rim)
      } else if (!s.f.school && level>1 && top+.24<end && (street || !wide || ends)) {
        lintel(b,s,range,x,top,!j)
      }
      if (range===40 && street && !arc) {
        for (const u of [x-ww*.34,x+ww*.34]) {
          b.tri([u,y-.286,0],[u,y-.15,.155],[u,y-.15,0],c.stone)
        }
      }
    }
  }
}

export function relief(b,s,range,mapped) {
  const {f,rows,type,w,ww,first,last,level}=s
  openings(b,s,range,mapped)
  if (!level || f.school) return
  const {piers,bands}=s
  const gap=w-ww
  const width=s.modern ? Math.max(.075,Math.min(.18,gap*.69)) : Math.min(.78,gap*.57)
  if (piers && (level>1 || rows>=6)) {
    for (let i=first;i<=last+1;i++) {
      const outer = i===0 || i===s.cols
      if (!outer && (i%piers || level===1 && s.cols<8)) continue
      const size=outer ? width*.5 : width
      const x=s.x0+(i-.5)*w+(outer ? (i ? -1:1)*(size*.5+.027) : 0)
      if (x-size/2<s.left || x+size/2>s.right) continue
      pier(b,s,range,mapped,x,size,outer)
    }
  }
  for (let i=1;bands && i<rows;i++) {
    const major=i===rows-1 && rows>=5
    const lower=i===1 && rows>=5
    if (!major && !lower && (i%bands || level===1)) continue
    course(b,s,range,mapped,i,major)
  }
  if (!mapped && level>1 && (type==='mill' || s.home && s.pattern%3===2) &&
    s.rows<20 && gap>.76) leader(b,s,range)
  if (!mapped && level>1 && type==='mill') goodsLift(b,s,range)
}
