import { tile } from './atlas.js'
import { face, slab, cheek, edge, mix } from './shapes.js'
import { stamp } from '../attic/herbarium.js'

// A few residents have found a particularly warm spot above the street.
function sleeper(b,x,y,z,code) {
  const coat=[0x715554,0xba7441,0x454053][code%3]
  const shadow=mix(coat,0x241929,.51)
  const bib=0xdac3a6
  b.push(x,y,z)
  b.sphere(0,.008,.014,.25,.008,.145,0x65545c,12,2)
  b.sphere(-.061,.094,-.018,.192,.104,.128,coat,12,7)
  b.sphere(-.124,.082,.028,.125,.086,.1,coat,9,5)
  b.sphere(.077,.091,.003,.118,.103,.109,coat,9,5)
  b.sphere(.139,.075,.043,.084,.076,.079,bib,9,5)
  for (const k of [-1,1]) {
    b.sphere(.133+.043*k,.038,.101,.041,.026,.072,bib,8,4)
  }
  b.push(.144,.166,.056,code%2 ? .21 : -.19)
  b.sphere(0,0,0,.095,.082,.086,coat,11,7)
  for (const k of [-1,1]) {
    const tip=[k*.084,.116,-.006], inside=[k*.024,.053,.038]
    const back=[k*.056,.031,-.046], outside=[k*.086,.022,.029]
    b.tri(inside,outside,tip,shadow)
    b.tri(back,inside,tip,coat)
    b.tri(back,tip,outside,coat)
    b.tri([k*.042,.055,.039],[k*.08,.042,.032],[k*.078,.097,.012],0xcc8676)
    b.sphere(k*.019,-.028,.069,.03,.023,.02,bib,7,4)
    // Eyelids tuck into the cheeks. The two eyes aren't quite symmetrical.
    const mid=.001+k*.002
    b.quad([k*.019,mid+.003,.087],[k*.036,mid-.002,.082],
      [k*.036,mid-.009,.082],[k*.019,mid-.002,.087],0x281d2a)
    b.quad([k*.036,mid-.002,.082],[k*.06,mid+.008,.069],
      [k*.06,mid+.002,.069],[k*.036,mid-.009,.082],0x281d2a)
    for (const a of [0,.009]) {
      b.tri([k*.027,-.029+a,.089],[k*.028,-.032+a,.089],[k*.099,-.053+a*2,.094],bib)
    }
    b.tri([k*.036,.065,.043],[k*.019,.071,.047],[k*.018,.026,.084],shadow)
  }
  b.tri([-.013,-.013,.09],[.014,-.013,.09],[0,-.025,.095],0x7b4949)
  b.pop()
  const tail=[[-.196,.071,.042],[-.229,.048,.091],[-.188,.036,.135],
    [-.112,.034,.145],[-.038,.034,.143],[.023,.036,.125],[.041,.039,.089]]
  for (let i=1;i<tail.length;i++) {
    b.rod(tail[i-1],tail[i],.032-.0017*i,i%2?shadow:coat,6,.031-.0017*i,false)
  }
  b.pop()
}

function cooler(b,s,u,range,mapped) {
  const {code}=u, {rail,black,lip} = s.c
  const w=Math.min(s.ww-.1,.692+(code%4)*.059)
  const h=w*(code%3 ? .61 : .76), a=u.y+.051, t=a+h, d=.384+(code%3)*.029
  const x=u.x+((code%7)/6-.5)*(s.ww-w)*.61
  const l=x-w*.5, r=x+w*.5
  const enamel=[0xdeceb6,0xbbb7b3,0xaba3a4,0xd7bfa9][code%4]
  const casing={kind:'paint',color:enamel}
  if (mapped) {
    if (range===135) face(b,l,r,a,t,d,casing,tile(code%3?'vent':'fan'))
    if (range===40) {
      for (const k of [-1,1]) {
        cheek(b,x+k*(w/2+.021),a+.101,t-.087,.069,d-.068,casing,tile('louvre',0,.36))
      }
    }
  } else if (range===135) {
    slab(b,l,r,t,0,d,casing)
    slab(b,l,r,a,d,0,lip)
    cheek(b,l,a,t,d,0,casing)
    cheek(b,r,a,t,0,d,casing)
  } else if (range===68) {
    face(b,l-.038,r+.038,t-.027,t+.026,d+.019,0xc5b8ac)
    face(b,l-.008,r+.009,a-.033,a+.009,d+.023,rail)
    for (const k of [-1,1]) {
      const px=x+w*k*.34
      edge(b,px,a-.294,0,px,a-.021,d-.023,.041,rail)
      cheek(b,px+.016,a-.049,a,0,d,black)
      face(b,px-.036,px+.036,a-.322,a-.13,.022,rail)
    }
  } else if (range===40) {
    if (code%89===0) sleeper(b,x,t,d*.47,code)
    for (const k of [-1,1]) {
      const px=x+w*k*.34
      b.quad([px-.027,a-.293,0],[px+.027,a-.293,0],
        [px+.027,a-.018,d-.025],[px-.027,a-.018,d-.025],lip)
      slab(b,px-.021,px+.021,a-.033,0,d,rail)
      face(b,px-.015,px+.015,a-.29,a-.263,.041,lip)
    }
    if (code%2) {
      const px=l+.052
      b.tri([px-.014,a+.05,d+.034],[px+.042,a+.053,d+.035],[px,a-.031,d+.036],0xaa694c)
      b.tri([px,a+.053,d+.035],[px+.086,a+.037,d+.034],[px+.023,a+.016,d+.035],0xae8266)
    }
    if (code%7===1) {
      b.beam([r-.08,t+.002,.19],[r-.08,t+.05,.14],.036,.014,0xe0a860)
      b.tri([r-.108,t+.029,.129],[r-.068,t+.062,.11],[r-.022,t+.024,.147],0xbe6340)
    }
  }
}

function planter(b,s,u,range,mapped) {
  const {code,y}=u, {rail,black} = s.c
  const w=Math.min(s.ww-.078,.86+code%5*.165)
  const x=u.x+(s.ww-w)*.26*((code%9-4)/4)
  const l=x-w/2, r=x+w/2
  const a=y+.024, h=.169+code%3*.031, d=.315+code%4*.026
  const t=a+h
  const body={kind:'ceramic',color:[0x955845,0xb96848,0x618781,0x6e4946,0x546162][code%5]}
  const hue={kind:'leaf',color:code%3 ? 0xf1ffe2 : 0xdfdca5}
  const name=code%2?'roses':'herbs'
  if (mapped) {
    const flip=(code>>3)&1
    if (range===135) {
      b.quad([l-.06,t-.176,d+.095],[r+.063,t-.181,d+.089],
        [r+.051,t+.321,d-.022],[l-.03,t+.344,d-.021],hue,tile(name,flip,1-flip))
    } else if (range===68) {
      b.quad([l,t+.006,.125],[r,t+.006,.125],[r-.038,t+.38,.19],[l+.024,t+.404,.19],
        hue,tile(name,1-flip,flip,.27,1))
      if (code%4===0) {
        const k=code%3 ? -1 : 1
        const px=x+w*.22*k
        face(b,px-.32,px+.32,t+.02,t+.72,.155,hue,stamp(code%3?'thyme':'aster',k===1))
      }
      for (const k of [0,1]) {
        cheek(b,k?r-.089:l+.089,t-.03,t+.291,.032,d+.054,hue,tile(name,.5,k,.29,1))
      }
    }
  } else if (range===135) {
    b.quad([l+.043,a,d-.042],[r-.043,a,d-.042],[r,t,d],[l,t,d],body)
    for (const k of [-1,1]) {
      const px=x+k*w*.5, q=px-k*.043
      b.quad([q,a,.042],[q,a,d-.042],[px,t,d],[px,t,.042],body)
    }
    slab(b,l+.043,r-.043,a,d-.042,0,black)
  } else if (range===68) {
    slab(b,l,r,t,.037,d,0x3c2e33)
    face(b,l-.024,r+.024,t-.054,t+.007,d+.024,body)
    for (const px of [l+.12,r-.12]) {
      cheek(b,px,a-.04,a,0,d-.007,rail)
      edge(b,px+.016,a-.161,.001,px+.016,a-.023,d-.014,.037,rail)
    }
  } else if (range===40) {
    const light=mix(body.color,0xf9d9be,.37)
    face(b,l-.023,r+.022,t-.014,t+.005,d+.035,light)
    for (const px of [l+.12,r-.12]) {
      slab(b,px-.021,px+.021,a-.037,0,d+.015,rail)
      face(b,px-.018,px+.018,a-.04,t-.017,d+.047,rail)
    }
    for (let i=0;i<8;i++) {
      const v=(code+i*13)%11
      const px=l+(.08+i*.121)*w
      b.tri([px-.025,t+.08,.18],[px+.028,t+.081,.196],
        [px+(v-5)*.026,t+.18+v*.014,.135+.028*v],i%2?0x888542:0x385c41)
    }
  }
}

// Retractable shades above individual windows. Pick the canvas once per
// house, varying the pitch and scallop of each tenant's awning.
function canopy(b,s,u,range) {
  const {x,code}=u
  const span=s.ww+.104, left=x-.5*span, right=x+.5*span
  const top=u.y+s.wh-.084, fall=.38+.062*(code%4), y=top-fall
  const d=.438, n=2*Math.ceil(span/.37)+1
  const cloth={kind:'cloth',color:[0x864049,0x345d67,0x567064,0x824f49,0x456889,0xb45c49][s.pattern%6]}
  const hem={kind:'cloth',color:mix(cloth.color,0xffdea2,.72)}
  const band={kind:'cloth',color:mix(cloth.color,0xdbb6a1,.47)}
  if (range===135) {
    b.quad([left,y,d],[right,y,d],[right,top,0],[left,top,0],cloth)
    face(b,left,right,y-.128,y,d,cloth)
    b.tri([left,top,0],[left,y,d],[left,y,0],cloth)
    b.tri([right,y,0],[right,y,d],[right,top,0],cloth)
  } else if (range===68) {
    face(b,left,right,y-.13,y-.102,d+.016,hem)
    for (const a of [left+.036,right-.036]) {
      edge(b,a,y-.18,0,a,y,d-.016,.031,s.c.rail)
    }
    if (s.pattern%2) {
      for (let i=1;i<n;i+=2) {
        const a=left+span*i/n, r=a+span/n
        b.quad([a,y+.021,d+.019],[r,y+.021,d+.019],[r,top+.021,.019],[a,top+.021,.019],band)
      }
    }
  } else if (range===40) {
    for (let i=0;i<n;i++) {
      const a=left+span*i/n, r=a+span/n
      const color=i%2 && s.pattern%2 ? band : cloth
      b.quad([a,y-.128,d],[a+.034,y-.16,d-.006],[r-.034,y-.16,d-.006],[r,y-.128,d],color)
      if (color===band) face(b,a,r,y-.102,y+.013,d+.017,color)
    }
  }
}

function clothesline(b,s,u,range,mapped) {
  const {x,code}=u
  const w=s.w+Math.min(1.05,s.ww*.68)
  const y=u.y+s.wh*.79
  const h=Math.min(s.wh*.71,w*.347), sag=.113+.059*(code%3)
  const z=.405, n=6
  const point = (t,hem) => [
    x+(t-.5)*w+(hem ? .078*s.f.nz : 0),
    y-t*(1-t)*4*sag-(hem?h:0),
    z+(hem ? .046+.037*Math.sin(15*t) : 0)
  ]
  if (mapped && range===135) {
    const color=code%2 ? 0xffedec : 0xd8fbfd
    const name=Math.floor(code/2)%2 ? 'line' : 'linen'
    for (let j=0;j<n;j++) {
      const a=j/n,t=(j+1)/n
      b.quad(point(a,1),point(t,1),point(t,0),point(a,0),{kind:'cloth',color},tile(name,a,t))
    }
  } else if (!mapped && range===135) {
    for (const a of [x-w*.5,x+w*.5]) {
      edge(b,a,y-.125,0,a,y,z+.021,.041,s.c.rail)
      face(b,a-.043,a+.043,y-.147,y-.052,.046,s.c.metal)
    }
  } else if (!mapped && range===40) {
    for (const a of [x-w*.5,x+w*.5]) {
      b.rod([a-.042,y,z],[a+.042,y,z],.057,s.c.lip,6)
      b.rod([a-.047,y,z],[a+.047,y,z],.021,s.c.rail,5)
    }
  }
}

export function rooms(b,s,range,mapped) {
  for (const u of s.units) {
    if (u.kind==='awning') {
      if (!mapped) canopy(b,s,u,range)
    } else if (u.kind==='line') clothesline(b,s,u,range,mapped)
    else if (u.kind==='pot') planter(b,s,u,range,mapped)
    else cooler(b,s,u,range,mapped)
  }
}
