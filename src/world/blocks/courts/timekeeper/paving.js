import {rng} from '../../../batch.js'

const tar={kind:'tar',color:0x322940}
const iron={kind:'iron',color:0x74616a}
const ochre={kind:'paint',color:0xe8a048}
const ivory={kind:'paint',color:0xd2ba8e}
const blue={kind:'paint',color:0x539396}
const brick={kind:'brick',color:0x825254}

function flat(b,x,z,w,d,c,y=.02,uv) {
  const l=x-w/2,r=x+w/2,a=z-d/2,t=z+d/2
  b.quad([l,y,t],[r,y,t],[r,y,a],[l,y,a],c,uv)
}

function gutter(b,x,z) {
  flat(b,x,z,1.27,.723,iron,.036)
  flat(b,x,z,1.16,.617,tar,.043)
  for(let i=-5;i<=5;i++)flat(b,x+.098*i,z,.042,.611,iron,.052)
}

function press(b,print,uv) {
  // Yellow wheel guides run out from the roll-up paper door to the kerb.
  print.push(-48,0,64.85,Math.PI/2)
  flat(print,0,0,3.132,1.092,{kind:'paint',glow:.24},.033,uv.delivery)
  print.pop()
  for(const s of [-1,1]) {
    const z=64.85+s*2.55
    flat(b,-49.236,z,11.957,.099,ochre)
    flat(b,-44.528,z-s*.574,.112,1.284,ochre)
    for(let j=0;j<9;j++) {
      const x=-54.475+j*1.13
      b.quad([x,.024,z+.035],[x+.194,.024,z+.035],[x+.837,.024,z-.601],[x+.64,.024,z-.601],ochre)
    }
  }
  flat(b,-51.72,64.85,1.981,.243,ochre)
  b.tri([-53.951,.026,64.85],[-52.48,.026,65.599],[-52.48,.026,64.101],ochre)
  gutter(b,-46.12,68.936)
}

// A second clock set in the paving, spun off the brass compass on the
// front steps. The dashed bands continue as far as the old tram doors.
function mosaic(b) {
  const point=(i,r,y)=>[r*Math.sin(i*Math.PI/24),y,r*Math.cos(i*Math.PI/24)]
  for(let i=0;i<48;i++) {
    const a=point(i,3.61,.022),c=point(i+1,3.61,.022)
    b.quad(a,point(i,3.781,.022),point(i+1,3.781,.022),c,blue)
    if(i%2)continue
    b.quad(point(i-.19,2.98,.024),point(i-.19,3.524,.024),
      point(i+.19,3.524,.024),point(i+.19,2.98,.024),i%4?brick:ivory)
    if(i%4)continue
    const d=point(i,i%12?1.946:2.78,.023)
    b.tri([0,.023,0],point(i-1,.61,.023),d,ochre)
    b.tri([0,.023,0],d,point(i+1,.61,.023),blue)
  }
}

export function paving({b,print,uv}) {
  const random=rng(2539)
  function apron(x,z,w,d,n,m) {
    const dx=w/n,dz=d/m
    for(let i=0;i<n;i++)for(let j=0;j<m;j++) {
      const u=x+(i+.5)*dx,v=z+(j+.5)*dz
      flat(b,u,v,dx-.034,dz-.035,{kind:'stone',color:[0x726470,0x786972,0x71616a,0x685f68][Math.floor(random()*4)]},.011)
      if(random()<.32)flat(b,u,v+dz*.5-.052,dx-.12,.022,iron,.016)
    }
  }
  apron(-55.98,87,13.95,11.98,6,5)
  apron(-55.47,60.52,13.45,9.76,5,4)
  apron(-96.98,83.23,40.94,3.34,19,2)
  apron(-81.96,58.094,2.79,25.08,2,12)
  apron(-55.75,70.32,2.73,16.37,2,9)
  apron(-79.15,81.25,23.11,1.95,11,1)
  apron(-97.98,63,15.96,1,8,1)
  press(b,print,uv)
  b.push(-49.34,0,93.06)
  mosaic(b)
  b.pop()
  gutter(b,-54.16,89.17)
  gutter(b,-82.98,84.09)
  gutter(b,-63.14,85.68)
  gutter(b,-80.51,73.46)
  for(let i=0;i<29;i++){
    const x=-96.461+i*1.365
    flat(b,x,86.074,.461+.62*random(),.068,i%4?ochre:ivory)
    if(i%2===0)flat(b,x,85.889,.26,.033,ochre)
  }
  // A few offcuts of the evening edition turning in the gutters.
  for(const [x,z] of [[-51.7,61.04],[-53.3,69.44],[-71,85.61],[-80.75,62.72],[-91.34,83.98],[-54.56,88.01]]) {
    for(let i=0;i<6;i++){
      b.push(x+random()-.49,0,z+random()-.5,random()*6)
      const k=.043+random()*.179
      b.tri([-k,.031,.064],[.057,.037,.089],[.084,.083,-.031],i%2?ivory:brick)
      b.tri([-k,.031,.064],[.084,.083,-.031],[-.061,.027,-.085],i%4?ivory:ochre)
      b.pop()
    }
  }
}
