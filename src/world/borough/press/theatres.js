import { site, art, both, pi, shut, light, dark, ink, gilding, bronze, panel, arch, ring, stroke, sidewalk } from './site.js'
import { word } from './type.js'
import { door } from './courts.js'
import { mansard } from './ridges.js'
import { alley } from './lanes.js'

export const oriole = p => theatre(p,false)
export const quartet = p => theatre(p,true)

function theatre(p, jazz) {
  const q = site(p,jazz?1:0), { w,d,build } = q
  const x = jazz ? w-15.5:15.5
  const accent = jazz ? 0xb34852:0x375961
  const cinema = build(x-15.5,3,x+15.5,32,13.5,'blank',jazz ? 0xa96a5c:0xc38c64,
    {...shut,mural:true,kind:'brick'})
  art(cinema,q.side(cinema,jazz ? 1:-1,0),jazz ? 'quartet':'oriole')
  cinema.roof = true
  cinema.keepClear = [[...q.point(x,5),16,16]]
  backOfHouse(q,cinema,jazz)
  foyer(q,x,jazz)
  blade(q,x,3,jazz)
  facade(q,x,jazz)
  const a = jazz?0:36, c = jazz?w-36:w
  const wing = build(a,.13,c,32,jazz ? 86:51,'suite',jazz ? 0xc39c80:0x96594d,{accent})
  mansard(q,wing,a,.13,c,32,6.73,jazz)
  build(0,39,28,d,jazz?27:16,'mill',0x865459,{accent})
  build(28,39,w,d,jazz?53:26,'stack',0xa36b54,{accent})
  alley(q,x,32,39,p.seed,'storage')
}


const cherry = {color:0x923643,kind:'ceramic'}
const shell = {color:0xe5b482,kind:'stone'}
const opal = {color:0x468383,kind:'iron'}
const eggshell = {color:0xdec596,kind:'paint'}
const lemon = {color:0xffc660,glow:1.64}
const scarlet = {color:0xff5340,glow:1.72}
const aqua = {color:0x6edfea,glow:1.54}
const signBlue = {color:0x1d3546,kind:'paint'}

// Hinged-out frames advertise the same shows as the big painted walls.
function littlePoster(b, s, jazz) {
  b.push(s*10.38,1.97,.103)
  b.box(0,0,.062,1.79,2.63,.257,dark)
  panel(b,0,0,.212,1.62,2.43,eggshell)
  panel(b,0,0,.225,1.516,2.345,jazz?0x6e243d:0x25334b)
  if (jazz) {
    ring(b,.13,.25,.246,.476,0xe59343,.062,18)
    b.tri([-.484,.49,.261],[.61,.103,.261],[.479,-.43,.261],0xe9ac54)
    ring(b,.534,-.16,.272,.273,0xea6c40,.076,12)
    word(b,'POCKET',0,-.69,.287,.196,eggshell, .677)
    word(b,'LIVE',-.18,.895,.287,.203,0x6ad0c1,.703)
  } else {
    ring(b,.18,.43,.247,.477,0xfcd57b,0,15)
    ring(b,.01,-.283,.259,.321,0x78bbae,0,13)
    for (let i = 0; i < 3; i++) stroke(b,-.655,.15-i*.157,.61,.283-i*.157,.28,.053,0x342847)
    arch(b,-.32,.205,.285,.327,0,0xd23d40)
    stroke(b,-.35,.18,-.23,-.32,.299,.054,0xfc8559)
    word(b,'TWIN',0,-.694,.311,.17,0xffb465)
    word(b,'MOONS',0,-.925,.311,.196,eggshell)
  }
  b.box(0,1.33,.157,1.87,.186,.512,gilding)
  b.box(0,1.216,.296,1.37,.097,.165,light)
  b.pop()
}

function booth(b, jazz) {
  const paint = jazz?cherry:opal
  const levels = [[.71,1.42,paint],[1.44,.15,gilding],[2.21,1.39,0x393445],[3.07,.286,paint]]
  for (const [y,h,surface] of levels) {
    b.box(0,y,1.16,2.84,h,1.77,surface)
    b.box(0,y,2.25,1.87,h,.677,surface)
    for (const s of both) b.box(s*1.022,y,2.063,.87,h,.756,surface,s*pi/4)
  }
  panel(b,0,2.221,2.643,1.57,1.21,{color:0xaa785e,kind:'glass'})
  ring(b,.122,2.186,2.732,.132,dark,0,13)
  ring(b,.122,2.186,2.75,.153,gilding,.029,13)
  for (let i=-1;i<2;i++) panel(b,.122,2.186+i*.054,2.763,i ? .136 : .188,.011,brass)
  b.box(0,1.49,2.73,1.69,.149,.37,gilding)
  for (const s of both) {
    b.box(s*.84,2.19,2.57,.078,1.437,.17,gilding)
    b.box(s*.693,2.19,2.58,.044,1.364,.16,bronze)
    b.box(s*.7,.713,2.571,.135,1.26,.184,brass)
  }
  word(b,'TICKETS',0,3.089,2.632,.19,lemon)
  b.box(0,3.63,1.7,3.35,.247,2.47,paint)
  for (let i = -3; i <= 3; i++) panel(b,i*.334,3.631,2.966,.112,.083,lemon)
}

const brass = {color:0xd79859,kind:'zinc'}
function marquee(b, jazz, hand) {
  const color = jazz?cherry:opal, edge = jazz?aqua:lemon
  const face = 4.067, title = jazz ? 'IN THE POCKET' : 'TWIN MOONS'
  if (!hand) {
    b.box(0,4.381,2.079,18.57,.414,4.18,brass)
    b.box(0,6.822,2.117,18.94,.249,4.31,color)
    b.box(0,7.052,2.116,19.19,.245,4.32,brass)
    b.box(0,4.073,1.946,17.76,.203,3.995,ink)
    b.box(0,5.628,face,17.81,1.966,.25,{color:0xffd695,glow:-1.01})
    word(b,title,0,5.922,4.256,jazz ? .827 : .951,ink,.738,1.04)
    word(b,jazz?'LIVE JAZZ':'MIDNIGHT SHOW',0,5.057,4.253,.352,0x74283f,.619,1.14)
    for (const s of both) {
      b.push(s*9.15,5.627,2.07,s*pi/2)
      b.box(0,0,-.035,3.65,1.85,.23,{color:0xffc985,glow:-1.02})
      word(b,jazz?'LIVE':'TWIN',0,.383,.159,.574,ink)
      word(b,jazz?'JAZZ':'MOONS',0,-.38,.157,.623,ink)
      b.pop()
      b.beam([s*8.79,7.163,3.545],[s*8.79,11.186,.183],.107,.141,bronze)
      b.box(s*8.79,11.19,.224,.55,.544,.368,gilding)
    }
  } else {
    for (const y of [4.32,6.798]) {
      for (let j = -33; j <= 33; j++) {
        const z = y<5 ? 4.224:4.299
        ring(b,j*.271,y,z,.064,edge,0,5)
      }
    }
    for (let j = -4; j <= 4; j++) {
      const u = 1.85*j
      b.box(u,3.953,2.05,.283,.132,3.38,bronze)
      for (const v of [.744,1.583,2.431,3.23]) {
        b.box(u,3.867,v,.186,.088,.177,lemon)
      }
    }
    panel(b,0,5.324,4.22,16.88,.027,bronze)
    for (const s of both) for (const h of [5.187,5.583,5.979]) {
      b.tri([6.97*s,h-.14,4.24],[6.97*s,h+.14,4.24],[8.43*s,h+.137,4.24],color)
    }
  }
}

function foyer(q,x,jazz) {
  const color = jazz ? cherry:opal
  q.contact(x,1.56,2.65,2.374,.731)
  q.contact(x,1.21,13.78,5.4,.326)
  q.lamp(x,sidewalk+3.82,-.12,9.75,jazz ? 0xff9e68:0xffbf74,1.106)
  q.solid(x,sidewalk+5.58,.91,18.59,3.047,4.24)
  q.solid(x,sidewalk+1.83,1.56,2.85,3.66,2.31,{grip:false,roof:false})
  const trim={tag:'trim',grip:false,roof:false,player:false}
  q.solid(x,sidewalk+2.51,2.81,24.56,5.02,.38,trim)
  for(const s of both) q.solid(x+s*13.35,-2.17,2.84,2.49,33.74,.32,trim)
  q.draw(Infinity,b => {
    b.box(x,sidewalk+5.473,.976,18.2,2.56,4.085,color)
  })
  q.draw(146,b => {
    b.push(x,sidewalk,3,pi)
    b.box(0,2.51,.066,24.56,5.02,.178,0x583739)
    for (const s of both) {
      b.box(s*5.19,1.91,.118,7.26,3.86,.251,dark)
      for (let i = 0; i < 3; i++) {
        const u = s*(2.89 + 2.267*i)
        door(b,u,0,.153,2.05,3.29,jazz?0x643940:0x345051)
        panel(b,u,3.56,.282,1.96,.286,0xb27757)
      }
      b.box(s*8.79,2.03,.185,.278,4.06,.39,brass)
    }
    marquee(b,jazz,false)
    booth(b,jazz)
    b.pop()
  })
  q.draw(68,b=>{
    b.push(x,sidewalk,3,pi)
    marquee(b,jazz,true)
    lobbyGlow(b,jazz)
    for (const s of both) littlePoster(b,s,jazz)
    b.pop()
  })
}

function blade(q,x,z,jazz) {
  const height = jazz ? 19.5 : 25.27, w = jazz ? 4.46 : 5.49
  const bottom = -11.97, y = bottom+height/2
  const name = jazz ? 'JAZZ':'ORIOLE'
  const band = jazz ? aqua : lemon
  const side = jazz ? cherry : opal
  const u = x-(jazz ? 10.6:0)
  q.solid(u,y,z-1.63,w,height,2.425)
  q.solid(u,bottom+height+1.61,z-1.63,w*.639,3.23,2.29)
  q.solid(u,bottom+height+3.89,z-1.63,w*.325,1.35,2.11)
  q.draw(Infinity,b => {
    b.push(u,y,z,pi)
    b.box(0,0,1.63,w,height,2.425,side)
    b.box(0,height/2+1.61,1.63,w*.639,3.23,2.29,side)
    b.box(0,height/2+3.89,1.63,w*.325,1.35,2.11,gilding)
    b.pop()
  })
  q.draw(216,b=>{
    b.push(u,y,z,pi)
    b.box(0,0,2.81,w*.815,height,.35,signBlue)
    for (const s of both) {
      b.box(s*(w/2-.39),0,2.89,.133,height-.115,.257,gilding)
      b.box(s*(w/2-.59),0,3.01,.078,height-.206,.084,band)
    }
    ring(b,0,height/2+1.45,2.92,1.272,band,.115)
    ring(b,0,height/2+1.45,2.95,.766,jazz ? scarlet:aqua,0,12)
    for (let i=0;i<name.length;i++) {
      const k = (height-1.27)/name.length
      word(b,name[i],0,k*((name.length-1)*.5-i),3.065,k*.743,band,.65,1.18)
    }
    b.pop()
  })
  q.draw(134,b => {
    b.push(u,y,z,pi)
    for (const s of both) {
      b.push(s*w/2,0,1.63,s*pi/2)
      panel(b,0,0,.132,1.72,height-.21,signBlue)
      for (let i = 0; i < name.length; i++) {
        const k = (height-1.27)/name.length
        word(b,name[i],0,k*((name.length-1)*.5-i),.19,k*.672,band,.64,.73)
      }
      b.pop()
    }
    for (let j=0; j<4; j++) b.box(0,height*.44-j*height*.278,.366,w-.77,.316,.737,dark)
    b.pop()
  })
}

function facade(q,x,jazz) {
  const side = jazz?cherry:opal
  const band = jazz?aqua:lemon
  const roof = 13.5
  const center = jazz ? -1.72:0, top = jazz ? 16.8:20.3
  q.solid(x-center,(roof+top)/2,5,12.2,top-roof,4)
  q.draw(Infinity,b => {
    b.push(x,0,3,pi)
    b.box(center,(roof+top)/2,-1.79,12.2,top-roof,4.1,side)
    b.box(center,top+.413,-1.74,9.63,.838,3.94,gilding)
    for (const s of both) {
      b.box(s*13.82,13.791,-1.19,3.13,2.533,3.07,side)
    }
    b.pop()
  })
  q.draw(146,b=>{
    b.push(x,0,3,pi)
    const paint = jazz?0xaa5b50:0x3b5657
    b.box(0,-10.948,.218,30.89,.713,.71,side)
    b.box(0,13.119,.118,31.11,.71,.81,brass)
    for (const s of both) {
      for (let i=0;i<3;i++) {
        const u=s*(12.41+i*.94)
        b.box(u,-2.17,.071,.591,33.74,.409,shell)
        panel(b,u,-2.02,.321,.266,33.11,paint)
        b.box(u,14.14,.296,.731,1.37,.736,brass)
      }
      b.box(s*11.79,-.02,.077,.368,22.96,.386,paint)
      b.box(s*11.268,.546,.078,.369,23.84,.406,shell)
      b.box(s*10.654,.103,.082,.531,23.41,.438,paint)
    }
    if (!jazz) {
      // Copper theatre wings follow the original terra-cotta piers.
      for (const s of both) {
        for (let j=0;j<7;j++) {
          const low = 1.15-j*1.57
          const u = (10.48-j*.483)*s
          b.quad([s*2.4,low,.42],[u,low+4.82,.42],[u,low+6.01,.42],[s*2.4,low+.63,.42],
            j%2?side:shell)
          stroke(b,s*2.67,low+.15,u,low+5.06,.537,.154,gilding)
        }
        for (let j = 0; j < 4; j++) {
          const u = s*(3.065+.855*j)
          b.box(u,11.88,.076,.492,17.77-2.42*j,.413,shell)
          panel(b,u,12.07,.33,.141,15.42-2.42*j,0x865241)
        }
      }
      b.box(0,19.814,.273,9.01,.703,.776,brass)
      for (const s of both) {
        for (let j=0;j<4;j++) {
          const w = s*(2.94+j*.78)
          b.beam([w,14.43,-3.42],[w,16.72-j*.76,.106],.141,.18,bronze)
        }
      }
    } else {
      const u = -1.19
      ring(b,u,4.37,.197,7.99,signBlue,0,28)
      ring(b,u,4.37,.347,7.76,gilding,.372,28)
      for (let i = 0; i < 9; i++) {
        const a = pi*(.14+.083*i)
        stroke(b,u,3.79,u+6.61*Math.cos(a),4.37+6.61*Math.sin(a),.438,.146,brass)
      }
      ring(b,u,3.91,.517,3.89,cherry,0,22)
      ring(b,u,3.91,.576,3.47,shell,.268,22)
      ring(b,u+.591,3.36,.64,1.644,signBlue,0,12)
      stroke(b,u+1.6,4.06,u+1.6,8.54,.724,.53,band)
      stroke(b,u+1.42,8.54,u+3.56,7.65,.731,.52,band)
      b.box(-1.51,-6.86,.491,17.91,5.76,.814,side)
      word(b,'QUARTET',-1.66,-6.86,.959,2.83,lemon,.71,.81)
      b.box(-1.51,-9.511,.619,18.22,.273,.82,brass)
    }
    b.pop()
  })
}

function escapeDoor(b, u, paint, two) {
  b.push(u,sidewalk,.018)
  const w = two ? 3.21 : 1.73
  b.box(0,1.518,.051,w+.25,3.04,.173,dark)
  const leaves = two ? 2:1
  for (let i=0;i<leaves;i++) {
    const x = (i-(leaves-1)/2)*w/leaves
    b.box(x,1.401,.138,w/leaves-.041,2.81,.142,paint)
    panel(b,x,.218,.233,w/leaves-.126,.373,0x524345)
    panel(b,x,2.042,.244,.22,.622,0x202233)
    panel(b,x,2.075,.252,.128,.46,0x8c6359)
    b.box(x,1.163,.235,w/leaves-.196,.134,.122,bronze)
  }
  b.box(0,3.112,.152,w+.451,.175,.427,shell)
  b.box(0,3.247,.188,1.119,.288,.245,ink)
  word(b,'EXIT',0,3.251,.321,.174,scarlet)
  b.box(0,3.61,.192,1.19,.12,.417,bronze)
  b.box(0,3.519,.243,.844,.06,.234,light)
  b.pop()
}

function backOfHouse(q,m,jazz) {
  const paint = jazz ? 0x78323e : 0x37565d
  const trim = jazz ? cherry:opal
  const sides = [q.side(m,jazz?1:-1,0),q.side(m,jazz?-1:1,0),q.side(m,0,1)]
  for (let i=0; i<sides.length; ++i) {
    const f=sides[i]
    const half=f.width/2, edge=half-1.04
    if(i===0){
      q.p.solid(f.x+.131*f.nx,-17.09,f.z+.131*f.nz,3.77,2.45,.262,
        {yaw:f.yaw,tag:'trim',player:false,roof:false,grip:false})
    }
    q.p.face(f,121,b=>{
      if (i===0) {
        b.box(0,sidewalk+4.086,.112,f.width-.35,.191,.291,shell)
        b.box(0,sidewalk+.279,.043,f.width-.18,.555,.108,dark)
      }
      for (const s of both) {
        escapeDoor(b,s*(half-5.64),paint,i!==2)
        if (i!==0) {
          b.box(s*edge,-2.795,.091,.643,32.35,.354,trim)
          b.box(s*edge,11.524,.127,.952,1.09,.337,shell)
          b.box(s*(edge-4.76),1.82,.097,3.63,6.71,.291,signBlue)
          b.box(s*(edge-4.76),5.33,.124,4.25,.39,.351,shell)
          for (let j=0;j<13;j++) panel(b,s*(edge-4.76),-1.13+.491*j,.308,3.49,.171,paint)
        }
      }
      if (i!==0) {
        b.box(0,12.68,.151,f.width+.123,.626,.396,trim)
        b.box(0,11.34,.091,f.width+.091,.23,.354,gilding)
        b.box(0,-9.64,.076,f.width+.02,.36,.276,shell)
        for (let j=-1; j<=1; ++j) b.box(4.02*j,.92,.116,.411,20.69,.304,trim)
      }
    })
    q.p.face(f,62,b=>{
      const x = (i===2 ? -1:1)*(edge-1.1)
      if (i===1 || i===2) {
        b.box(x,-2.37,.176,.179,30.65,.203,dark)
        for (let j=0;j<6;j++) b.box(x,-16+5.19*j,.218,.25,.127,.239,bronze)
        b.box(x,-17.7,.172,.574,1.32,.309,0x485260)
        panel(b,x,-17.47,.341,.39,.31,0xb08a61)
      } else {
        for (const s of both) {
          const u = s*5.14
          b.box(u,-17.25,.103,1.168,.806,.191,dark)
          panel(b,u,-17.26,.228,1.031,.668,0xdfb586)
          word(b,'EXIT',u,-17.16,.253,.212,0x65443b,.753)
          stroke(b,u-.28,-17.435,u+.28,-17.435,.265,.069,ink)
          b.tri([u+s*.374,-17.435,.267],[u+s*.183,-17.321,.267],[u+s*.183,-17.534,.267],ink)
        }
        b.box(0,-17.09,.098,3.77,2.45,.172,trim)
        panel(b,0,-17.091,.217,3.47,2.126,signBlue)
        word(b,jazz?'LIVE':'TWIN',0,-16.639,.257,.436,lemon)
        word(b,jazz?'JAZZ':'MOONS',0,-17.389,.262,.413,eggshell)
      }
    })
  }
}

function lobbyGlow(b,jazz) {
  const trim = jazz?cherry:opal
  const glass = {color:jazz ? 0xaf6e59:0xc1825c,glow:-.91}
  const remote = {color:0x896063,glow:-.63}
  for (const s of both) {
    for (let i = 0; i < 3; i++) {
      const u = s*(2.89+2.267*i)
      for (const k of both) {
        const x = u+k*.512
        const rear = i===2 && k>0 || i===1 && s>0 && k<0
        panel(b,x,2.327,.438,.683,1.238,rear?remote:glass)
        panel(b,x,2.238,.46,.714,.064,0x542e38)
        if (i===1 && s<0 || i===0 && k>0 || rear) {
          const d = .05*i-.085*s
          stroke(b,x-.194,2.433+d,x+.124,2.796+d,.463,.042,0xd89f75)
          if (k===1) stroke(b,x-.065,2.372+d,x+.146,2.68+d,.465,.024,0xb87f64)
        }
        if (i===0 && s>0 || i===2 && s<0 && k>0) {
          const v = s===1 && k===1 ? 2.126:2.026
          const a = x+k*(s>0?-.099:.084)
          ring(b,a,v,.467,.1,dark,0,8)
          if (s===1 && k===1) ring(b,a+.066,v+.049,.473,.077,dark,0,8)
          b.quad([a-.213,1.709,.479],[a+.211,1.709,.479],[a+.089,v-.071,.479],[a-.111,v-.073,.479],ink)
        }
        if (s<0 && i===2 && k<0) {
          panel(b,x,2.029,.477,.34,.438,0xcb9056)
          for(let j=0;j<3;j++) panel(b,x,2.153-.087*j,.484,.22,.04,dark)
        }
      }
      panel(b,u,3.57,.37,1.8,.169,{color:0xc78057,glow:-1.08})
      for (let j=-2; j<=2; ++j) panel(b,u+j*.351,3.57,.406,.051,.24,bronze)
    }
    b.box(s*7.16,.044,.42,3.44,.089,.867,trim)
    for (let k=0;k<7;k++) {
      const x = s*(2.34+((k*17+3)%11)*.6), z=1.22+(.3+.16*(k%3))*2
      const paint = k%2?ink:{color:0xc18e61,kind:'paper'}
      b.box(x,.049,z,.081,.016,.136,paint,s*k*.873)
    }
  }
  // A late sale at the little freestanding box office.
  panel(b,0,2.216,2.656,1.57,1.189,glass)
  panel(b,0,2.556,2.676,1.513,.071,0xe3aa79)
  ring(b,-.315,2.086,2.696,.126,0x493242,0,9)
  ring(b,-.411,2.143,2.706,.076,ink,0,8)
  b.quad([-.58,1.636,2.691],[-.098,1.636,2.691],[-.181,1.951,2.691],[-.461,1.967,2.691],ink)
  stroke(b,-.162,1.902,.043,1.731,2.713,.11,ink)
  panel(b,.327,1.732,2.712,.416,.179,dark)
  panel(b,.312,1.804,2.719,.196,.073,0xb4a374)
  stroke(b,.236,2.369,.414,2.689,2.728,.047,0xf9c38d)
  b.box(-.459,1.583,2.734,.317,.04,.236,0xe8b479)
  b.box(-.442,1.604,2.757,.196,.017,.067,0xb95044)
}
