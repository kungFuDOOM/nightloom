import { Matrix4 } from 'three'
import {
  amber, around, blue, brass, copper, floor, gold, honey, ink, pair, pearl, rose
} from './trim.js'

const tile={color:0x4d465f,kind:'stone'}
const sea={color:0x46707a,kind:'ceramic'}
const cream={color:0xedbb86,kind:'stone'}
const seam={color:0x614859,kind:'stone'}
const low={color:0x492f45,kind:'stone',ao:.68}
const lamp={color:0xffcd84,kind:'ceramic',glow:-1.07}
const bronze={color:0xa56a60,kind:'iron'}

// Inlaid terrazzo on the gallery floor. The fluted ceiling fixture is
// the same pattern in relief, with milk glass instead of coloured stone.
function sunburst(b,ceiling) {
  b.push(0,ceiling ? 390 : 352,0)
  if(ceiling) b.push(new Matrix4().makeScale(1,-1,1))
  const rise=ceiling ? 2 : .35
  const p=(a,r,h)=>[r*Math.sin(a),h*rise,r*Math.cos(a)]
  const ring=(a,t,outer,inner,h,g,color)=>{
    b.quad(p(a,outer,h),p(t,outer,h),p(t,inner,g),p(a,inner,g),color)
  }
  for(let i=0;i<32;i++) {
    const d=Math.PI/16, a=(i-.5)*d, t=a+d, m=a+d/2
    ring(a,t,6.82,6.42,.052,.057,ceiling ? copper : tile)
    ring(a,t,6.42,6.26,.057,.064,ceiling ? gold : brass)
    ring(a,t,6.26,1.39,.064,.064,i%2 ? tile : sea)
    const r=i%2 ? 4.69 : 6.04
    const tip=p(m,r,.079)
    b.tri(tip,p(t,1.39,.079),p(m,1.39,.1),i%2?rose:brass)
    b.tri(tip,p(m,1.39,.1),p(a,1.39,.079),ceiling ? lamp : cream)
    if(i%2) {
      ring(a+.038,t-.038,5.92,5.44,.074,.074,ceiling ? honey : bronze)
    }
    ring(a,t,1.39,1.15,.081,.112,ceiling ? amber : copper)
    b.tri(p(a,1.15,.112),p(t,1.15,.112),[0,.112*rise,0],ceiling ? lamp : sea)
  }
  if(ceiling) b.pop()
  b.pop()
}

// There is no kerb across the middle of the arches. Low copper sills
// and a contrasting inlay make the edge of the open floor legible.
function parapet(b,width) {
  pair(b,()=>{
    const l=2.8, length=width-l, x=(l+width)/2
    b.box(x,.072,14.81,length,.144,.36,copper)
    floor(b,l,14.68,width,14.95,.157,cream)
    floor(b,l,14.73,width,14.78,.171,brass)
  })
  floor(b,-width,14.23,width,14.61,.022,low)
  floor(b,-width,14.32,width,14.42,.034,rose)
  floor(b,-2.8,14.61,2.8,14.93,.032,bronze)
}

function inlay(b,high) {
  const w=high ? 11.85 : 8
  parapet(b,w)
  pair(b,()=>{
    // A thin kingpost down each aisle in a deep blue border.
    floor(b,2.8,high ? 5.86 : 7.95,3.26,14.23,.028,tile)
    floor(b,3,high ? 5.88 : 7.96,3.11,14.23,.036,brass)
    floor(b,w-.46,8,w,14.23,.034,low)
    floor(b,w-.37,8,w-.28,14.23,.042,brass)
    const start=high ? 5.91 : 7.66
    const reach=high ? 2.58 : 7.68
    b.quad([0,.023,start+.28],[reach,.023,start+.28],[reach,.023,start],[0,.023,start],blue)
    floor(b,0,start+.03,reach,start+.12,.035,copper)
    if(!high) {
      b.tri([0,.044,9.2],[2.42,.044,7.93],[.09,.044,7.93],bronze)
      floor(b,8,7.57,14.82,8,.024,low)
      floor(b,8.15,7.66,14.78,7.76,.035,bronze)
    }
    const end=w-.69
    floor(b,3.38,12.99,end,13.16,.028,cream)
    floor(b,3.38,13.16,end,13.28,.028,seam)
    floor(b,3.38,13.93,end,14.18,.028,seam)
    floor(b,3.38,13.98,end,14.04,.035,bronze)
  })
}

function joints(b,high) {
  const w=high?11.55:7.62
  for(let x=-w;x<=w;x+=1.53) {
    floor(b,x-.013,Math.max(high?5.84:0,Math.abs(x)),x+.013,14.22,.012,seam)
  }
  for(let z=7;z<14;z+=1.28) {
    const end=Math.min(w,z)
    floor(b,-end,z,end,z+.025,.013,seam)
  }
  pair(b,()=>{
    for(let i=0;i<8;i++) {
      const x=2.99+i*(w-3.3)/7
      floor(b,x-.059,14.4,x+.063,14.52,.055,i%3 ? amber : pearl)
    }
    for(let i=0;i<9;i++) {
      const x=3.51+i*(w-4.13)/8
      floor(b,x-.038,13.43,x+.039,13.86,.022,bronze)
    }
  })
}

function stairRing(b) {
  around(b,()=>{
    floor(b,-2.61,5.8,2.61,6.18,.044,low)
    floor(b,-1.17,5.91,1.17,6.67,.058,ink)
    floor(b,-1.03,5.97,1.03,6.61,.073,bronze)
    for(let j=0;j<7;j++) {
      floor(b,-1,5.99+j*.088,1,6.021+j*.088,.083,tile)
    }
    b.quad([-2.35,.03,6.39],[2.35,.03,6.39],[2.26,.03,5.94],[-2.26,.03,5.94],low)
    b.quad([-2.39,.034,6.51],[2.39,.034,6.51],[2.34,.034,6.39],[-2.34,.034,6.39],brass)
  },0,false)
  around(b,()=>{
    b.quad([-3.22,.03,8.25],[3.22,.03,8.25],[2.25,.03,5.94],[-2.25,.03,5.94],tile)
    b.quad([-3.27,.03,8.37],[3.27,.03,8.37],[3.22,.03,8.25],[-3.22,.03,8.25],brass)
    floor(b,-.08,8.4,.08,15.31,.036,copper)
    pair(b,()=>{
      b.tri([.39,.041,8.24],[1.76,.041,8.24],[.24,.041,6.21],blue)
      b.tri([.13,.043,8.24],[.39,.043,8.24],[.24,.043,6.21],brass)
      b.quad([1.88,.037,15.78],[2.12,.037,15.78],[3.17,.037,8.39],[2.5,.037,8.39],bronze)
    })
  },0,true)
}

function ceiling(draw) {
  draw(178,b=>{
    sunburst(b,true)
    around(b,()=>{
      floor(b,-7.99,11.73,7.99,7.71,389.879,tile)
      floor(b,-7.99,11.62,7.99,11.24,389.807,copper)
      floor(b,-7.99,10.95,7.99,10.74,389.828,gold)
      pair(b,()=>{
        floor(b,4.7,10.66,5.14,6.96,389.77,rose)
        floor(b,7.6,11.67,7.99,6.95,389.7,brass)
        b.tri([8,389.69,8],[6.72,389.69,8],[3.94,389.69,3.94],bronze)
      })
    })
  })
}

export function gallery(draw) {
  ceiling(draw)
  for(const high of [false,true]) {
    const y=high ? 406:352
    draw(171,b=>{
      if(!high) sunburst(b,false)
      b.push(0,y,0)
      around(b,()=>inlay(b,high))
      b.pop()
    })
    draw(78,b=>{
      b.push(0,y,0)
      around(b,()=>joints(b,high))
      if(high) stairRing(b)
      b.pop()
    })
  }
}
