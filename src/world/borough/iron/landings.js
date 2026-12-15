import { Matrix4 } from 'three'
import { tile } from './atlas.js'
import { balcony } from './balcony.js'
import { face, slab, cheek, bar, edge, post, deckLevel, mix } from './shapes.js'

const reflect = new Matrix4().makeScale(-1,1,1)

// A separate direction for every stairwell, but within a stairwell the
// flights must rise the same way to leave headroom at every landing.
function flight(b,s,range,r,h) {
  const {rail,lip,black} = s.c
  const run=Math.min(1.4,r-.76)
  const treads=Math.ceil(h/.218), step=2*run/treads, rise=h/treads
  if (range===Infinity) {
    bar(b,-run,-.013,run,h-.013,1.127,.16,rail)
  } else if (range===135) {
    bar(b,-run,-.013,run,h-.013,.565,.16,rail)
    for (const z of [.585,1.106]) {
      bar(b,-run,.89,run,h+.89,z,.063,rail)
      for (const t of [0,.5,1]) {
        const x=run*(2*t-1)
        face(b,x-.026,x+.026,t*h,t*h+.89,z+.012,rail)
      }
    }
    for (let j=1;j<=treads;j++) {
      const x=-run+j*step
      slab(b,x-step-.03,x+(j===treads?0:.017),j*rise,.554,1.14,rail)
    }
  } else if (range===68) {
    for (const z of [.56,1.117]) {
      bar(b,-run,.038,run,h+.038,z+.021,.034,lip)
      b.quad([-run,.89,z-.026],[run,h+.89,z-.026],
        [run,h+.89,z+.026],[-run,.89,z+.026],lip)
    }
    for (let i=1;i<=treads;i++) {
      const x=-run+(i-1)*step-.03
      cheek(b,x,i*rise-.038,i*rise,.555,1.14,black)
    }
    for (let j=1;j<=3;j+=2) {
      const x=run*(j*.5-1)
      face(b,x-.019,x+.019,j*h*.25,.89+j*h*.25,1.118,rail)
    }
  } else if (range===40) {
    for (const z of [.566,1.12]) {
      bar(b,-run,.018,run,h+.018,z+.035,.018,black)
      for (let j=1;j<treads;j++) {
        const x=-run+(j-.52)*step
        face(b,x-.021,x+.021,j*rise-.032,j*rise+.011,z+.049,lip)
      }
    }
    for (let j=1;j<=treads;j++) {
      const x=-run+(j-1)*step-.03
      face(b,x,x+step,j*rise-.031,j*rise+.005,1.14,black)
    }
  }
}

function grate(b,s,first,r,h) {
  // The rear strip stays clear as a walkway. Leave an open well in the
  // front strip for the stairs arriving from the floor below.
  const {rail}=s.c, {depth}=s.deck
  const run=Math.min(1.4,r-.76), hole=run*(1-4.25/h)
  slab(b,-r,r,0,.126,.553,rail,tile('grate',0,1,.1,.52))
  if (first) slab(b,-r,r,0,.553,depth,rail,tile('grate',0,1,.52,1))
  else {
    slab(b,-r,hole,0,.553,depth,rail,tile('grate',0,.5+hole/(r*2),.52,1))
    slab(b,run,r,0,.553,depth,rail,tile('grate',.5+run/(r*2),1,.52,1))
  }
}

function braces(b,s,r,d,range,first) {
  const {rail,lip,black} = s.c
  const drop = first ? .385 : .83
  for (const x of [-r+.21,r-.21]) {
    if (range===135) {
      edge(b,x,-drop,0,x,-.112,d-.125,.094,rail)
      cheek(b,x+.019,-.154,-.088,0,d-.04,rail)
    } else if (range===68) {
      b.quad([x-.05,-drop,0],[x+.05,-drop,0],
        [x+.05,-.11,d-.125],[x-.05,-.11,d-.125],black)
      b.tri([x+.035,-.115,0],[x+.035,-.115,.31],[x+.035,-drop,0],rail)
      face(b,x-.082,x+.082,-drop-.028,-.09,.047,black)
    } else if (range===40) {
      edge(b,x+.031,-drop+.019,0,x+.031,-.08,d-.14,.013,lip)
      face(b,x-.022,x+.022,-drop+.028,-drop+.064,.064,lip)
    }
  }
}

function mitre(outline,i) {
  const [x,z]=outline[i]
  const [l,a]=outline[i-1] ?? outline[i]
  const [r,c]=outline[i+1] ?? outline[i]
  const p=Math.hypot(x-l,z-a)||1, q=Math.hypot(r-x,c-z)||1
  const u=(a-z)/p, v=(x-l)/p, w=(z-c)/q, h=(r-x)/q
  const k=1+u*w+v*h
  return [(u+w)/k,(v+h)/k]
}

// Straight return, then a short clipped corner on the glazed balconies.
function contour(b,s,range,mapped,r,d) {
  const {guard,mode}=s.deck
  const stairs=mode==='escape', glass=guard==='glass'
  const {rail,black,lip,rim,metal,accent,cap} = s.c
  const cut=glass ? Math.min(.21,d*.37) : 0, full=r-cut
  const trim=guard==='pickets' ? rail : glass ? metal : rim
  const height=stairs ? 1.01 : 1.055
  const beam=stairs ? .125 : .195
  if (range===Infinity) {
    face(b,-full,full,-beam,0,d,trim)
    if (stairs) slab(b,-r,r,0,0,.126,rail)
    else slab(b,-r,r,-beam,d-cut,0,rim)
    return
  }
  const outline = cut ?
    [[-r,.01],[-r,d-cut],[-full,d],[full,d],[r,d-cut],[r,.01]] :
    [[-r,.01],[-r,d],[r,d],[r,.01]]
  for (let i=1;i<outline.length;i++) {
    const [x,z]=outline[i-1], [u,v]=outline[i]
    const front=x!==u && z===v
    const w=Math.hypot(u-x,v-z)
    const nx=(z-v)/w, nz=(u-x)/w
    if (mapped) {
      if (range!==135) continue
      const a=front ? 1 : Math.min(1,w/(full*2))
      const tint=glass ? {kind:'glass',color:mix(0x79acaa,s.m.accent,.26)} :
        {kind:'iron',color:mix(rail.color,lip.color,.49)}
      const top=glass ? .819 : height-.008
      b.quad([x,.028,z],[u,.028,v],[u,top,v],[x,top,z],tint,tile(guard,0,a))
    } else if (range===240) {
      if (front) {
        edge(b,x,height,z+.024,u,height,v+.024,.062,glass?cap:rail)
        for (const a of [x,u]) post(b,a,0,height,z+.031,.067,trim)
      }
    } else if (range===135) {
      if (!front) {
        edge(b,x,-beam*.5,z,u,-beam*.5,v,beam,trim)
        edge(b,x+nx*.024,height,z+nz*.024,u+nx*.024,height,v+nz*.024,.062,glass?cap:rail)
      }
      if (!stairs) {
        b.tri([0,0,.004],[x,0,z],[u,0,v],rim)
        if (cut && !front && x!==u) {
          const a = x<0 ? -r : r
          b.tri([x,-beam,z],[u,-beam,v],[a<0?u:x,-beam,d-cut],rim)
        }
      }
      if (front) {
        face(b,-.033,.033,0,height,z-.038,rail)
        face(b,x,u,-beam*.86,-beam*.54,z+.037,stairs?black:accent)
        face(b,x,u,.068,.114,z+.036,glass?metal:rail)
        if (glass) face(b,x,u,.796,.835,z+.036,metal)
      }
    } else if (range===68) {
      const c=glass ? cap : lip
      const [a,l]=mitre(outline,i-1), [e,g]=mitre(outline,i)
      b.quad([x-a*.035,height+.029,z-l*.035],[u-e*.035,height+.029,v-g*.035],
        [u+e*.05,height+.029,v+g*.05],[x+a*.05,height+.029,z+l*.05],c)
      if (front) {
        for (const f of [-.5,.5])
          post(b,f*u,0,height-.03,v+.043,.044,glass?metal:rail)
      }
      if (cut && !front && x!==u) {
        const side=x<0 ? -1 : 1
        post(b,r*side+side*.018,0,height-.02,d-cut,.046,metal)
      }
      if (!stairs) {
        edge(b,x+nx*.021,-.024,z+nz*.021,u+nx*.021,-.024,v+nz*.021,.044,rim)
      }
    } else if (range===40) {
      edge(b,x+nx*.042,height+.009,z+nz*.042,u+nx*.042,height+.009,v+nz*.042,
        .023,glass ? cap : lip)
      if (front) {
        for (let j=0;j<=4;j++) {
          const px=full*(j*.5-1)
          face(b,px-.046,px+.046,-beam+.015,.079,v+.055,trim)
          face(b,px-.014,px+.014,-.047,-.016,v+.074,lip)
          if (guard==='pickets' && j<4) {
            // Flaked enamel along the upper flange, weathered beneath bolts.
            const rust={color:j%2?0x945641:0x76423c,kind:'iron'}
            b.tri([px+.013,.063,v+.061],[px+.21,.09,v+.061],[px+.042,.102,v+.061],rust)
            b.tri([px-.02,.011,v+.068],[px+.024,.032,v+.068],[px+.003,-beam*.79,v+.068],rust)
            face(b,px+.174,px+.30,height+.004,height+.026,v+.059,lip)
          }
        }
      }
    }
  }
  if (!mapped && range===135 && !stairs) {
    b.tri([0,0,.004],[r,0,.01],[-r,0,.01],rim)
    if (cut) slab(b,-full,full,-beam,d,d-cut,rim)
  }
}

function corbels(b,s,r,d,row) {
  const t=row===0 ? .434 : .633
  const {rim,stone,dark}=s.c
  for (const x of [-r+.311,r-.311]) {
    const l=x-.108,u=x+.108
    b.quad([l,-t,0],[u,-t,0],[u,-.298,d*.74],[l,-.298,d*.74],stone)
    face(b,l,u,-.298,-.192,d*.74,rim)
    for (const a of [l,u]) {
      b.quad([a,-t,0],[a,-.298,d*.74],[a,-.195,d*.74],[a,-.195,0],stone)
    }
    slab(b,l-.038,u+.038,-.221,d*.822,0,dark)
    face(b,l-.038,u+.038,-.221,-.192,d*.822,rim)
  }
}

function ladder(b,s,range,r,height,roof) {
  const {rail,lip,black}=s.c
  const z=roof ? .504 : 1.255, x=-r+.415
  const base=roof ? .02 : -.19, high=roof ? height+.91 : height-.35
  const w=.264
  if (range===240) {
    for (const a of [x-w,x+w]) face(b,a-.032,a+.032,base,high,z,rail)
  } else if (range===135) {
    const top=roof ? height+.28 : high
    const n=Math.floor((top-base)/.28)
    for (let i=0;i<n;i++) {
      const y=base+(i+.68)*(top-base)/n
      face(b,x-w,x+w,y-.021,y+.021,z-.029,lip)
    }
    for (const a of [x-w,x+w]) {
      cheek(b,a,base,high,z-.032,z+.032,rail)
      if (roof) {
        // Grab irons return over the roof coping and curl back inboard.
        b.beam([a,high-.017,z],[a,high+.141,z-.147],.084,.067,rail)
        b.beam([a,high+.125,z-.135],[a,high+.125,-.322],.054,.067,rail)
        b.beam([a,high+.139,-.301],[a,high-.019,-.465],.084,.067,rail)
        b.box(a,height+.455,-.465,.067,.923,.067,rail)
      } else cheek(b,a+.017,1.07,1.136,1.164,z,black)
    }
  } else if (range===68) {
    const top=roof ? height+.28 : high
    const n=Math.floor((top-base)/.28)
    for (let i=0;i<n;i++) slab(b,x-w,x+w,base+(i+.68)*(top-base)/n,z-.059,z+.008,rail)
    if (roof) {
      for (const a of [x-w,x+w]) {
        for (const y of [.34,height-.39]) cheek(b,a+.017,y-.034,y+.034,0,z,rail)
      }
    } else {
      // Counterweight and a pair of runners, with the ladder stowed.
      const k=x+w+.118
      face(b,k-.012,k+.012,.35,high,1.246,rail)
      b.box(k,.63,1.238,.117,.41,.098,black)
      face(b,k-.053,k+.053,.706,.749,1.299,0xbca15b)
      face(b,x-w-.03,k+.037,high-.035,high+.035,1.227,lip)
    }
  } else if (range===40) {
    for (const a of [x-w,x+w]) {
      for (const y of [.05,.96]) {
        face(b,a-.055,a+.055,y-.043,y+.043,z+.027,lip)
        face(b,a-.013,a+.013,y-.016,y+.016,z+.044,black)
      }
      if (roof) {
        b.box(a,height+.027,-.466,.144,.055,.152,black)
        face(b,a-.026,a+.026,height-.2,high,z+.015,lip)
      }
    }
  }
}

// Remnant of the freight lift. The pulley still holds its block and a
// slack loop of hemp, tied back to the converted loading gallery.
function hoist(b,s,range,r,d) {
  const {rail,lip,black,cap} = s.c
  const x=r-.34, y=Math.min(s.h-.78,s.wh+.18), z=d-.09
  const cord={color:0xab825d,kind:'cloth'}
  if (range===135) {
    b.box(x,y,.598,.13,.14,1.195,rail)
    b.beam([x,y-.76,0],[x,y,z-.11],.09,.092,rail)
    b.box(x,y-.24,.073,.27,.85,.142,black)
    face(b,x-.083,x-.033,1.055,y,z,cord)
    face(b,x+.034,x+.084,1.115,y,z,cord)
  } else if (range===68) {
    b.rod([x-.121,y-.16,z],[x+.12,y-.16,z],.132,black,8)
    b.box(x,y-.166,z,.168,.23,.143,lip)
    b.box(x,1.155,z,.174,.207,.168,rail)
    b.rod([x,1.155,z+.072],[x,1.155,z+.11],.045,cap,6)
    for (const side of [-1,1]) {
      const a=x+side*.071
      edge(b,a,y+.048,.008,a,y+.048,1.196,.032,lip)
    }
  } else if (range===40) {
    b.rod([x-.155,y-.16,z],[x+.154,y-.16,z],.051,cap,6)
    b.box(x,y+.067,.595,.211,.027,1.222,lip)
    const pin=x-.054
    b.box(pin,1.078,d+.06,.056,.05,.184,cap)
    b.box(pin,1.087,d+.144,.073,.084,.026,cap)
    b.line([[x+.067,1.126,z],[x+.047,1.164,d],[pin,1.106,d+.086]],.021,cord,5)
    for (let i=0;i<3;i++) {
      const mid=pin+.024*(i-1)
      const a=.111+i*.018, h=.295+i*.031
      const loop=t=>[mid+a*Math.cos(t),1.103-h*(1+Math.sin(t)),d+.071+.023*i+.008*Math.sin(2*t)]
      let start=loop(0)
      for (let j=1;j<=12;j++) {
        const end=loop(Math.PI*j/6)
        b.rod(start,end,.017,cord,5,.017,false)
        start=end
      }
    }
  }
}

export function landing(b,s,range,mapped) {
  const {x,mode,width,rows,depth,turn,story}=s.deck
  const r=width*.5, d=depth, stairs=mode==='escape'
  if (mapped && range===40) return
  b.push(x,0,0)
  if (turn<0) b.push(reflect)
  for (let i=0;i<rows.length;i++) {
    const row=rows[i], y=deckLevel(s,row)
    const first=i===0, last=i===rows.length-1
    b.push(0,y,0)
    contour(b,s,range,mapped,r,d)
    if (mapped) {
      if (stairs && range===135) grate(b,s,first,r,s.h)
    } else if (range<=135 && (stairs || mode==='hoist')) {
      braces(b,s,r,d,range,row===0)
      if (mode==='hoist' && last) hoist(b,s,range,r,d)
    }
    if (!mapped && stairs) {
      if (!last) flight(b,s,range,r,s.h)
      if (first) ladder(b,s,range,r,s.h,false)
      if (last && s.m.roof) ladder(b,s,range,r,s.f.top-y,true)
    }
    if (!mapped && range===68 && s.deck.guard==='scrolls') corbels(b,s,r,d,row)
    if (row===story && range<=68) balcony(b,s,range,mapped,r,d)
    b.pop()
  }
  if (turn<0) b.pop()
  b.pop()
}
