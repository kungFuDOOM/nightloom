import { Matrix4 } from 'three'
import { rng } from '../batch.js'

const tau = Math.PI*2
const iron = { color:0x524050, kind:'iron' }
const rust = { color:0x99533d, kind:'iron' }
const worn = { color:0x927d74, kind:'zinc' }
const grit = [0x774c47,0x866555,0x443345,0x332836,0x5d4b52,0xb68967]

function gravel(b,rand,x,z,size) {
  b.push(x,.002,z,rand()*tau)
  const p = [-size,0,.1*size], q = [-.16*size,.001,size*.73]
  const r = [size*.79,.002,size*.17], s = [size*.42,.002,-.52*size]
  const apex = [-.15*size,size*(.21+.31*rand()),.12*size]
  const stone = {color:grit[Math.floor(rand()*grit.length)],kind:'stone'}
  b.tri(p,q,apex,{...stone,ao:.72})
  b.tri(q,r,apex,{...stone,ao:.59})
  b.tri(r,s,apex,stone)
  b.tri(s,p,apex,{...stone,ao:1.08})
  b.pop()
}

// Low cast-iron strainers. The bars turn in towards a central boss over
// the open throat, leaving a broken edge on which windfalls catch.
export function drains(ctx,b) {
  const rand = rng(40375)
  function bowl(x,z,cold,bars=12) {
    const y = x>20 ? -2.55 : 0
    ctx.contact(x,y,z,.38,.37,.59)
    if (!cold) {
      b.box(x,y,z,.45,.014,.44,{color:0x433241,kind:'tar'},.021)
      b.box(x,y+.006,z,.408,.011,.405,{color:0x544049,kind:'iron'})
      for (const a of [-1,1]) for (const c of [-1,1]) {
        b.rod([x+a*.172,y+.01,z+c*.17],[x+a*.172,y+.021,z+c*.17],.012,worn,6)
      }
    }
    b.push(x,y,z,rand()*tau)
    b.push(new Matrix4().makeScale(1,cold ? 1 : .78,1))
    const ring = (base,h,r,s,style) => b.rod([0,base,0],[0,h,0],r,style,18,s)
    if (cold) ring(-.009,.009,.25,.235,{color:0x382935,kind:'tar'})
    ring(.009,.018,.195,.171,cold ? iron : rust)
    ring(.018,.027,.156,.152,iron)
    ring(.027,.031,.122,.12,{color:0x201828,ao:.54})
    ring(.163,.184,.039,.035,iron)
    ring(.183,.189,.026,.023,worn)
    for(let i=0;i<bars;i++) {
      b.push(0,0,0,i*tau/bars)
      const hue = rand()<.3 ? rust : cold ? {color:0x3b5662,kind:'iron'} : iron
      const side = [1,0,0]
      b.beam([0,.023,.136],[0,.109,.125],.013,.016,hue,side)
      b.beam([0,.108,.125],[0,.153,.098],.014,.016,hue,side)
      b.beam([0,.15,.101],[0,.177,.022],.013,.017,hue,side)
      if (i%(bars/4)===0) b.rod([0,.012,.173],[0,.024,.173],.013,worn,6)
      if (rand()<.33) b.tri([-.007,.159,.104],[.005,.158,.102],[.006,.178,.043],worn)
      b.pop()
    }
    b.pop()
    for (let i=0; i<49; i++) {
      const a = rand()*tau, r = .21+.19*rand()**2
      const size = .004+.019*rand()**2
      gravel(b,rand,r*Math.cos(a),r*Math.sin(a),size)
    }
    b.pop()
  }
  bowl(-4.994,8.88,true)
  bowl(15.27,20.82,false,8)
  bowl(-12.18,-28.08,true,16)
  bowl(15.21,-9.96,false)
  bowl(39.26,23.21,true,16)
  bowl(22.86,-16.06,false,12)
}

// Broken edges of the tar lap. The crease narrows and wanders back
// towards the flashing, with gravel caught on one lip.
function fissure(b,x,y,z,h,rand) {
  const tar = {color:0x342532,kind:'tar',ao:.61}
  const along = x>20 ? x<22.55 || x>39.3 : Math.abs(x)>15.37
  b.push(x,y,z,(along ? tau/4 : 0)+(rand()-.5)*.25)
  for (const side of [-1,1]) {
    let p = [0,.004,0], q = [0,.004,.031]
    for(let k=0;k<5;k++) {
      const X = p[0]+side*h*(.06+rand()*.28)
      const Z = p[2]+h*(rand()-.5)*.21
      const Y = .003+.002*rand()
      const w = .019*(1-k/5)
      const a = [X,Y,Z], c = [X,Y,Z+w]
      b.quad(p,a,c,q,tar)
      if(k<3) b.tri(q,c,[p[0],.008,q[2]+w*.36],0x684952)
      for(let j=0;j<3;j++){
        gravel(b,rand,p[0]+(X-p[0])*rand(),Z+h*.21*(rand()-.3),.004+rand()*.01)
      }
      p=a
      q=c
    }
  }
  b.pop()
}

// A few asters against the bitumen flashings and seed heads by the damp drains.
export function asters(ctx,b,hard) {
  const sediment = rng(42753)
  const rand = rng(650656)
  const olive = [0x657553,0x546f57,0x78854b,0x91a653,0x9ca065,0x4a746a]
  const pick = colors => colors[Math.floor(rand()*colors.length)]
  const green = () => ({color:pick(olive), kind:'leaf'})
  function rosette(x,z,h,n,petal=0) {
    const y = x>20 ? -2.55 : 0
    ctx.contact(x,y,z,h*.7,h*.56,.44)
    fissure(hard,x,y,z,h,sediment)
    b.push(x,y,z,rand()*tau)
    for (let j=0; j<14+n*2; j++) {
      b.push(0,0,0,j*2.4+.28*rand())
      const reach = h*(.14+.54*rand()), lift = h*(.17+.46*rand())
      const w = h*(.014+rand()*.061), offset = .046*rand()
      const droop = .45+rand()*.92
      const face = green()
      const turn = Math.sin(j*2.42)
      // Narrow inner leaves, then a looser fall of leaves around the heel.
      function rib(t,width) {
        const x = turn*reach*.31*t*t
        const y = lift*t*(1.66-droop*t)
        const z = offset+reach*t*(.5+.5*t)
        const r = w*width
        return [[x-r,y+r*.26,z-r*.15],[x,y,z],[x+r,y+r*.13,z+r*.21]]
      }
      const root = [0,-.01,offset]
      const v = rib(.39,.71)
      const mid = rib(.73,1)
      const last = rib(.91,.57)
      const tip = rib(1,0)[1]
      b.tri(root,v[0],v[1],{...face,ao:.54})
      b.tri(root,v[1],v[2],{...face,ao:.61})
      const strip = (a,c,hue) => {
        b.quad(a[0],c[0],c[1],a[1],{...face,ao:hue*.85})
        b.quad(a[1],c[1],c[2],a[2],{...face,ao:hue})
      }
      strip(v,mid,.87)
      strip(mid,last,1.01)
      b.tri(last[0],tip,last[1],face)
      b.tri(last[1],tip,last[2],{...face,ao:1.14})
      b.pop()
    }
    for(let j=0; j<n; j++) {
      b.push(0,0,0,j*2.1)
      const H = h*(1.13-rand()*.45), r = .015+H*rand()*.45
      const side = (rand()-.5)*h*.36
      const tip = [side,H,r]
      const mid = [side*.72,H*.52,r*.21]
      const stem = green()
      b.rod([0,0,0],mid,.0035,stem,4,.0027,false)
      b.rod(mid,tip,.0027,stem,4,.0019,false)
      b.tri(mid,[side+.026,H*.65,r*.3],[side+.05,H*.7,r*.17],green())
      b.tri(mid,[side-.021,H*.67,r*.39],[side-.059,H*.81,r*.35],stem)
      b.push(...tip)
      if (petal && (rand()<.88 || j===0)) {
        const radius = .019+rand()*.017
        const count = 9+Math.floor(5*rand())
        for(let k=0; k<count; k++) {
          const a = k*tau/count
          b.push(0,0,0,a)
          const l = radius*(.88+.24*rand())
          const y = (.05+.21*rand()-.55*Math.cos(a))*l
          const base = [0,0,0], left = [-l*.198,y*.76,l*.71], right = [l*.213,y*.71,l*.67]
          b.tri(base,left,right,{color:petal,kind:'leaf',glow:.043,ao:.84})
          b.quad(left,[-l*.132,y,l*.98],[l*.07,y+.0012,l],right,
            {color:petal,ao:.85+.23*rand(),kind:'leaf',glow:.087})
          b.pop()
        }
        b.sphere(0,.002,0,.009,.007,.009,{color:0xffaf28,kind:'leaf',glow:.09},6,3)
        b.sphere(0,.008,0,.0048,.002,.0048,0x973640,5,2)
      } else {
        b.rod([0,-.003,0],[0,.018,.006],.006,green(),5,.009)
        b.rod([0,.015,.006],[0,.024,.01],.008,0xc19057,5,.002)
      }
      b.pop()
      b.pop()
    }
    b.pop()
  }
  rosette(-4.92,8.52,.213,4,0xfff2cf)
  rosette(-4.73,8.46,.107,1)
  rosette(.98,2.46,.364,5,0xd29acb)
  rosette(1.19,2.44,.21,2)
  rosette(1.73,2.46,.125,0)
  rosette(15.54,21.09,.286,3)
  rosette(-15.48,24.44,.368,7,0xf2bf61)
  rosette(-15.42,24.08,.16,1)
  rosette(-3.85,-9.47,.217,3)
  rosette(15.53,-9.75,.22,3,0xffeecd)
  rosette(15.5,-10.17,.173,1)
  rosette(-12.49,-28.48,.304,3,0xc2acd7)
  rosette(4.37,-28.54,.405,5,0xffdea0)
  rosette(4.12,-28.52,.137,1)
  rosette(22.46,-16.02,.247,1)
  rosette(39.49,23.33,.483,6,0xffedda)
  rosette(39.51,23.58,.245,4,0xf7d6e3)
  rosette(39.47,22.95,.18,2)
  rosette(22.48,14.55,.248,5,0xd497d6)
}

export const tremor = /* glsl */ `
  float height = max(0.,wp.y + (wp.x>20. ? 2.55 : 0.));
  float phase = time*2.82-wp.x*1.93-wp.z*.78;
  float wave = .59+.38*sin(phase*.49)+.2*sin(phase*1.52);
  float blade = height*height*(.035+.38*wind);
  wp.xz += blade*vec2(wave,.34*wave+.14*sin(phase*2.));
  wp.y -= blade*.12*wave;
  wp.y += min(height*.27,.008)*wind*max(0.,sin(phase+wp.z*7.))*sin(phase*5.+wp.x*11.);
`
