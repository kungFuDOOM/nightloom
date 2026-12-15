import {vendors} from './vendors.js'
import { print, caption } from './prints.js'
import {
  pair, street, brass, gilt, green, blue, shadow, ivory, buff, amber, opal, ruby,
  panel, floor, line, jewel, arc, reed, obstacle, door, lamp, faces
} from './workshop.js'

const claret={kind:'ceramic',color:0x843947}
const velvet={kind:'cloth',color:0xb6334a}
const charcoal={kind:'iron',color:0x422b43}
const tomato={kind:'light',color:0xff4e3b,glow:1.38}
const lilac={kind:'light',color:0xff9281,glow:-1.2}
const turquoise={kind:'light',color:0x69dad0,glow:-1.31}

// A folded-paper lark, repeated in the posters and in the great window.
function bird(b,x,y,z,s,back,edge) {
  const v=(u,t,d=0)=>[x+s*u,y+s*t,z+d]
  b.tri(v(-.04,0),v(-1,.54),v(-.16,.47),back)
  b.tri(v(-.04,0),v(-.16,.47),v(.12,.18),edge)
  b.tri(v(-.04,0,.017),v(.08,.28,.017),v(.95,.88,.017),back)
  b.tri(v(-.04,0),v(.95,.88),v(.43,.2),edge)
  b.tri(v(-.04,0),v(-.37,-.46),v(.07,-.25),back)
  b.tri(v(-.04,0,.023),v(.07,-.25,.023),v(.29,.16,.023),edge)
  b.tri(v(-.04,0,.045),v(-.25,.04,.045),v(-.12,.17,.045),edge)
}

const glyphs = [
  [[-.4,.58,-.4,-.57],[-.48,-.57,.47,-.57]],
  [[-.45,-.61,0,.62],[0,.62,.45,-.61],[-.26,-.13,.26,-.13]],
  [[-.37,-.62,-.37,.58],[-.46,.58,.22,.58],[.22,.58,.42,.34],[.42,.34,.42,.13],[.42,.13,.19,-.03],[.23,-.03,-.34,-.03],[.02,-.03,.4,-.6]],
  [[-.37,-.62,-.37,.6],[-.37,-.12,.42,.62],[-.13,.13,.46,-.6]]
]

function blade(p,f) {
  const x=-13.6, y=street+17.31
  obstacle(p,f,x-.02,y-11,y+11,2.77,.82,4.21)
  p.face(f,Infinity,b=>{
    b.push(x,y,0)
    b.box(0,0,2.77,.82,22,4.22,claret)
    b.box(0,0,4.88,1.06,22.36,.31,brass)
    b.box(0,0,5.04,.39,23,.23,blue)
    for (const a of pair) b.box(0,a*8.06,.46,.53,.48,1.05,blue)
    b.pop()
  })
  p.face(f,240,b=>{
    panel(b,x,y,5.21,.145,22.93,tomato)
    for(const a of pair) {
      b.push(x+a*.41,y,2.73,a*Math.PI*.5)
      for(const c of pair) panel(b,c*1.81,0,.104,.11,21.28,amber)
      for (let i=0;i<4;i++) {
        const t=(1.5-i)*4.51
        for(const [u,v,r,s] of glyphs[i])
          line(b,u*3.19,v*2.91+t,r*3.19,s*2.91+t,.136,.38,opal)
      }
      b.pop()
    }
  })
  p.face(f,92,b=>{
    for (const a of pair) {
      b.push(x+a*.41,y,2.73,a*Math.PI*.5)
      for(const c of pair) {
        jewel(b,0,c*9.96,.11,1.26,.98,gilt,brass)
        for (let j=-21;j<=21;j++) panel(b,c*1.81,j*.49,.19,.147,.167,opal)
      }
      for (let i=0;i<4;i++) {
        const t=(1.5-i)*4.51
        for(const [u,v,r,s] of glyphs[i])
          line(b,u*3.19,v*2.91+t,r*3.19,s*2.91+t,.197,.082,tomato)
      }
      b.pop()
    }
  })
}

function fanlight(b) {
  const at=street+9.94
  // Panels in ruby and raisin glass with a radiating pattern of lead.
  for (let j=0;j<19;j++) {
    const t=j*Math.PI/19, r=(j+1)*Math.PI/19
    b.tri([0,at,.226],[8.23*Math.cos(t),at+8.52*Math.sin(t),.226],
          [8.23*Math.cos(r),at+8.52*Math.sin(r),.226],j%2 ? 0xba5847 : claret)
    line(b,0,at,8.23*Math.cos(t),at+8.52*Math.sin(t),.27,.097,gilt)
  }
  arc(b,0,at,.39,8.97,9.21,.79,ivory,0,Math.PI,24,.16)
  arc(b,0,at,.45,8.49,8.79,.27,gilt,0,Math.PI,24)
  arc(b,0,at,.44,7.91,8.12,.086,amber,0,Math.PI,24)
  arc(b,0,at,.32,6,6.1,.12,amber,0,Math.PI,20)
  bird(b,0,at+2.25,.52,4.82,opal,gilt)
  for(const a of pair) {
    for(let j=0;j<5;j++) {
      const x=a*(.36+j*1.62)
      panel(b,x,at-2,.24,.16,3.9,brass)
      jewel(b,x,at-1.08,.36,.55,1.85,amber,lilac)
    }
    reed(b,a*8.68,street,at+.16,.93,.42,ivory,buff)
    b.box(a*9.12,street+3.07,.24,.38,6.14,.44,brass)
    jewel(b,a*9.12,at-.98,.38,1,4.16,gilt,claret)
  }
}

function boxOffice(p,f) {
  const wood={kind:'wood',color:0x613541}
  const pane={kind:'glass',color:0x926552,glow:-.64}
  const rope={kind:'cloth',color:0xa13448}
  const rail={tag:'prop',roof:false,grip:false}
  obstacle(p,f,0,street,street+4.38,.97,2.49,1.96)
  for(const a of pair) obstacle(p,f,1.73*a,street,street+.95,3.05,.28,2.27,rail)
  p.face(f,Infinity,b=>{
    b.box(0,street+2.22,.94,2.48,4.43,1.98,wood)
  })
  p.face(f,136,b=>{
    b.push(0,street,0)
    b.box(0,2.04,1.93,2.23,1.92,.14,pane)
    b.box(0,1.08,2,2.71,.132,.39,brass)
    b.box(0,3.48,1.93,2.72,.63,.38,claret)
    for (const a of pair) {
      b.box(a*1.21,2.21,1.97,.17,4.36,.19,brass)
      b.box(a*1.24,2.06,1.07,.11,1.77,1.48,pane)
    }
    for(const y of [.17,.86,3.11,3.87,4.24]) b.box(0,y,1.01,2.66,.097,2.1,brass)
    b.pop()
  })
  p.face(f,68,b=>{
    b.push(0,street,0)
    // Socketed brass posts carry a slack velvet cord either side of the
    // queue. The outer pairs of doors remain clear for the late show.
    for(const a of pair) {
      const x=a*1.73
      for(const z of [1.96,4.14]) {
        b.rod([x,0,z],[x,.062,z],.203,brass,8,.168)
        b.rod([x,.061,z],[x,.89,z],.038,bronzeFrame,6)
        b.sphere(x,.94,z,.084,.098,.084,gilt,7,4)
      }
      for(let j=0;j<5;j++) {
        const point=t=>[x,.87-.97*t*(1-t),1.96+2.18*t]
        b.rod(point(j/5),point((j+1)/5),.038,rope,5,.038,false)
      }
      for(const z of [.45,1.64])
        b.box(a*1.31,2.09,z,.11,1.82,.09,brass)
      floor(b,a*4.7,.013,2.07,5.56,3.92,wood)
      for(const c of pair) {
        const x=a*4.7
        floor(b,x+c*2.63,.039,2.08,.053,3.84,gilt)
        floor(b,x,.036,2.06+c*1.82,5.41,.051,gilt)
      }
    }
    caption(b,'BOX OFFICE',0,3.344,2.147,.25,opal)
    panel(b,0,1.43,2.023,.53,.23,shadow)
    arc(b,0,1.51,2.058,.31,.32,.05,gilt,0,Math.PI,15)
    for(const a of pair) {
      panel(b,a*.49,2.09,2.04,.055,1.91,brass)
      panel(b,a*.78,1.92,2.048,.39,.58,ivory)
      panel(b,a*.78,2.09,2.061,.33,.066,claret)
      for(let i=0;i<4;i++) panel(b,a*.78,1.72+.069*i,2.065,i===2 ? .17 : .28,.024,blue)
      panel(b,a*.76,2.74,2.034,.41,.055,opal)
    }
    line(b,-.38,1.97,.16,2.55,2.022,.087,0xd09d78)
    line(b,-.37,2.13,.24,2.83,2.022,.026,0xd09d78)
    jewel(b,0,.52,1.99,.84,.58,brass,bronzeFrame)
    bird(b,0,.46,2.03,.32,gilt,opal)
    b.pop()
  })
  p.face(f,40,b=>{
    b.push(0,street,0)
    for(let j=0;j<3;j++) {
      b.box(.73-j*.051,1.158+j*.023,2.071,.47,.024,.27,ivory,.13-j*.092)
      floor(b,.7-j*.051,1.177+j*.023,2.07,.35,.12,j===1 ? claret : blue)
    }
    // Perforated grille and the shallow brass dish for coins.
    for(let j=-2;j<=2;j++) for(let k=-2;k<=2;k++) if(j*j+k*k<7)
      panel(b,.06*j,2.012+.06*k,2.057,.023,.025,shadow)
    b.box(0,1.153,2.107,.41,.031,.201,bronzeFrame)
    b.box(0,1.176,2.11,.34,.023,.149,shadow)
    b.pop()
  })
}

function fronts(p,f) {
  f.face=false
  f.shop=false
  obstacle(p,f,0,street+4.39,street+5.66,2.42,17.55,4.84)
  p.face(f,Infinity,b=>{
    b.box(0,street+5,2.37,17.55,1.27,4.94,blue)
    b.box(0,street+5.56,2.14,18.26,.19,4.38,brass)
  })
  p.face(f,240,b=>{
    panel(b,0,street+5.36,.129,16.93,10.72,charcoal)
    fanlight(b)
    for(const a of pair) {
      const x=a*15.61
      panel(b,x,street+7.92,.102,11.74,15.84,claret)
      for (let j=-1;j<=1;j++) {
        panel(b,x+j*3.46,street+9.69,.18,2.55,10.59,blue)
        panel(b,x+j*3.46,street+9.71,.29,.38,8.91,amber)
      }
      for(let j=0;j<4;j++) {
        const u=a*(10.43+j*3.46)
        reed(b,u,street,street+15.87,.68,.36,buff,claret)
        jewel(b,u,street+15.65,.398,1.22,3.04,gilt,brass)
      }
    }
    panel(b,0,street+5,4.92,17.48,.75,amber)
    panel(b,0,street+4.5,4.94,17.55,.146,tomato)
    panel(b,0,street+5.47,4.94,17.55,.16,tomato)
    for (const a of pair) {
      b.beam([a*7.59,street+9.62,.26],[a*7.59,street+5.64,4.21],.11,.13,brass)
      b.push(a*8.78,street+5,2.46,a*Math.PI/2)
      panel(b,0,0,.092,4.5,.87,tomato)
      b.pop()
    }
  })
  p.face(f,128,b=>{
    for(let j=-2;j<=2;j++) {
      const x=j*3.10
      panel(b,x,street+2.14,.173,2.7,4.26,0xa86e49)
      panel(b,x,street+2.22,.212,2.42,3.98,(j===0 || j===-2) ? amber : lilac)
      for(const a of pair) b.box(x+a*1.46,street+2.23,.20,.149,4.46,.33,brass)
    }
    for(const a of pair) {
      const x=a*15.61
      for(let j=-1;j<=1;j++) {
        const u=x+j*3.46
        for (const c of pair) {
          const dx=u+c*.89
          panel(b,dx,street+9.7,.271,.14,10.3,brass)
          line(b,dx,street+9.38,u,street+8.57,.302,.14,ivory)
        }
        jewel(b,u,street+13.78,.344,1.55,2.14,amber,brass)
        jewel(b,u,street+5.74,.344,1.52,2.54,gilt,claret)
      }
      b.box(x,street+3.97,.18,11.9,.36,.53,ivory)
    }
    // The ribs over the stage climb in pairs, with the old gilded rail
    // picked out against the slate wall of the fly loft.
    for(let i=-8;i<=8;i++) {
      const x=i*2.46
      const base=street+Math.max(13,Math.sqrt(Math.max(0,9.68**2-x*x))+10.31)
      const h=f.top-base
      reed(b,x,base,f.top-.08,.83,.35,buff,claret)
      const lo=base+Math.min(2,h*.28)
      panel(b,x,(lo+f.top)*.5,.43,.19,f.top-lo,brass)
      jewel(b,x,lo,.46,.71,2.39,amber,claret)
      if (i===8) continue
      for(let j=0;j<3;j++) {
        const y=f.top-2-j*3.72
        panel(b,x+1.23,y,.092,1.22,2.39,shadow)
        panel(b,x+1.23,y,.146,1.01,2.18,(i*5+j)%7===2 ? lilac : 0x5c5161)
      }
    }
    b.box(0,f.top-1,.18,f.width,.41,.56,brass)
  })
  p.face(f,70,b=>{
    for(let j=-2;j<=2;j++) if (j) door(b,3.1*j,.23,2.61,4.26,brass,Math.abs(j)===1 ? lilac : amber)
    for(let i=-8;i<=8;i++) {
      b.box(i,street+4.352,2.45,.061,.13,4.67,brass)
      if (i<8) {
        floor(b,i+.5,street+4.31,2.57,.76,3.98,claret)
        for(let j=0;j<6;j++) floor(b,i+.5,street+4.273,1+j*.61,.22,.16,opal)
      }
      for (const a of pair) panel(b,i,street+4.99+a*.49,5,.147,.157,opal)
      if (i%3===0) jewel(b,i,street+5,5.04,.49,.62,claret,brass)
    }
    for(const a of pair) {
      lamp(b,a*9.12,street+2.53,.56)
      for(let j=-1;j<=1;j++) {
        const x=a*15.61+j*3.46
        // A different print in each hand-painted case.
        const tint=[lilac,amber,turquoise][1+j]
        b.box(x,street+1.92,.215,2.18,2.94,.26,bronzeFrame)
        panel(b,x,street+1.92,.364,2.06,2.81,tint)
        print(b,x,street+1.92,.392,1+j)
        b.box(x,street+3.36,.388,2.26,.133,.21,brass)
      }
    }
  })
  blade(p,f)
  boxOffice(p,f)
}

const bronzeFrame={kind:'zinc',color:0xa47854}

export function lyric(p,lot) {
  lot(['home',0x894450],[0,0,14,18,21])
  lot(['home',0xb07360],[0,18,14,35,27])
  lot(['mill',0x66465a],[0,35,14,54,33])
  const settings={roof:false,mural:false,accent:0xcb9463}
  const hall=p.mass(18,0,50.8,54,13,'arc',0x975655,{...settings,cut:5,trim:false})
  fronts(p,hall.faces.find(f=>f.nx>.99))
  p.mass(20,3,49,50,39,'deco',0xb27261,{...settings,cut:4,base:13})
  p.mass(22,14,47,43,107,'deco',0xb67868,{...settings,cut:3,base:39})
  const crown=p.mass(24,17,45,39,123,'deco',0x755366,{...settings,cut:3,base:107})
  const {x,z,top}=crown
  p.solid(x,top+2.23,z,13,4.46,11)
  for(const a of pair) p.solid(x+a*4.26,top+8,z,1.51,7.08,5)
  p.draw(Infinity,b=>{
    b.push(x,top,z)
    b.box(0,2.23,0,13,4.46,11,charcoal)
    for(const a of pair) {
      b.box(a*4.26,7.93,0,1.51,7.22,5,brass)
      b.beam([a*4.26,11.38,0],[0,5.26,0],.31,.89,gilt)
    }
    b.pop()
  })
  p.draw(138,b=>{
    b.push(x,top,z)
    for(const a of pair) {
      b.push(0,0,5.5*a,a===1 ? 0 : Math.PI)
      for(let i=-3;i<=3;i++) {
        panel(b,i*1.74,2.24,.106,1.41,2.79,amber)
        panel(b,i*1.74,2.24,.19,.16,2.79,claret)
      }
      b.pop()
      b.box(a*4.26,11.31,0,1.83,.29,5.35,gilt)
      b.box(a*4.26,11.88,0,.32,.38,.28,ruby)
    }
    b.pop()
  })
}

// The covered produce market still has its cart passage. Both ends,
// the crossing midway and the full height beneath the cast iron are open.
export function market(p,lot) {
  vendors(p)
  lot(['mill',0x995241],[0,0,21,23,25])
  lot(['arc',0xbe7e57],[35,0,56,23,37])
  const left=lot(['mill',0x9a5551],[0,29,21,54,14])
  const right=lot(['mill',0x975754],[35,29,56,54,20])
  const hall=p.mass(21,29,35,54,4.8,'mill',0x8b5652,{base:-10.95,trim:false,mural:false})
  for (const f of hall.faces) if (Math.abs(f.nx)>.99) f.face=false
  for (const m of [left,right]) {
    m.mural=false
    m.faces.find(f=>m===left ? f.nx>.99 : f.nx<-.99).shop=false
  }
  const positions=[29.59,35.55,41.5,47.45,53.41]
  for (const a of pair) for(const z of positions) {
    p.solid(28+a*6.47,-15,z,.82,8.1,.88)
  }
  p.draw(Infinity,b=>{
    b.push(28,street,0)
    floor(b,0,8.04,41.5,14,25,shadow)
    for(const z of positions) {
      for (const a of pair) b.box(a*6.47,4.05,z,.82,8.1,.88,green)
      b.box(0,7.73,z,13.4,.64,.81,green)
    }
    b.pop()
  })
  p.draw(136,b=>{
    b.push(28,street,0)
    for(const z of positions) {
      for (const a of pair) {
        const x=a*6.47
        b.box(x,.35,z,.98,.82,.99,blue)
        b.box(x,6.74,z,.98,.46,1.015,brass)
        b.beam([x,5.5,z],[a*4.39,7.62,z],.21,.28,green)
      }
      const end=z===positions[0] || z===positions[4]
      if (end) {
        b.push(0,0,z,z===positions[0] ? Math.PI : 0)
        arc(b,0,5.1,.52,6.17,2.75,.36,brass,0,Math.PI,22)
        arc(b,0,5.1,.55,5.91,2.55,.12,amber,0,Math.PI,22)
        for (let i=-5;i<=5;i++) {
          const low=5.11+2.72*Math.sqrt(1-(i/6.17)**2)
          if (low<7.59) panel(b,i,(low+7.59)*.5,.43,.11,7.59-low,green)
        }
        b.pop()
      } else b.box(0,7.31,z,3.26,.27,.47,opal)
    }
    for (const a of pair) {
      b.push(a*7,0,41.5,-a*Math.PI/2)
      panel(b,0,2.43,.09,24.8,4.86,blue)
      b.pop()
    }
    b.pop()
    faces(b,hall,f=>{
      if (Math.abs(f.nz)<.99) return
      b.box(0,hall.base+.17,.219,13.81,.36,.51,green)
      for(let j=-2;j<=2;j++) {
        const x=j*2.7
        jewel(b,x,hall.top-1.44,.23,1.4,1.28,brass,green)
        b.box(x,hall.top-.24,.23,1.86,.22,.42,buff)
      }
    })
  })
  p.draw(62,b=>{
    b.push(28,street,0)
    for(const z of positions) {
      for(const a of pair) {
        b.push(6.47*a,0,z,-a*Math.PI*.5)
        for (const c of pair) {
          panel(b,c*.31,3.83,.433,.064,5.91,blue)
          for(let j=0;j<5;j++)
            jewel(b,c*.31,1.15+j*1.25,.457,.069,.094,brass)
        }
        lamp(b,0,3.68,.51)
        b.pop()
      }
    }
    for(let j=0;j<4;j++) {
      const z=32.57+j*5.96
      for(let i=0;i<=12;i++) {
        const x=i-6, y=6.74+x*x*.016
        line(b,x,y,x+1,6.74+(x+1)**2*.016,z,.029,blue)
        if(i%2===1) {
          const tint=[velvet,green,ivory,brass][(j+Math.floor(i/2))%4]
          b.tri([x-.33,y,z],[x,y-.76,z+.09],[x+.33,y+.018,z],tint)
        }
      }
    }
    b.pop()
  })
}
