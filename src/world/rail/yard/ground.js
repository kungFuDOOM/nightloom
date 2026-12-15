import { rng } from '../../batch.js'
import { iron, paper, steel, ink, rust, teal, warm, both, north, east, timber, panel, top } from './surfaces.js'

const straw=iron(0xba945b), worn=iron(0x8d755c)
const tar=color=>({kind:'asphalt',color})
const dust=tar(0x494655)

function fence(s,x,z,length,turn=false) {
  const {base:b,trim:d,paint:p,atlas:a,edge}=s
  const n=Math.max(1,Math.round(length/3.61)), span=length/n
  for(const g of [b,d,p])g.push(x,0,z,turn?east:0)
  b.box(0,.15,0,length,.301,.248,{kind:'stone',color:0x85706b})
  b.box(0,2.52,0,length,.106,.114,teal)
  for(let i=0;i<n;i++) {
    const at=-length*.5+(i+.5)*span
    panel(p,at,1.414,0,span,2.248,iron(0xfffcfa),a.fence)
    if(i%3===0)d.beam([at-span*.5,.3,.048],[at+span*.5,2.5,.048],.042,.047,steel)
  }
  for(let i=0;i<=n;i++) {
    const u=-length*.5+i*span
    d.box(u,1.37,0,.106,2.665,.117,teal)
    d.box(u,.606,0,.177,.937,.188,steel)
  }
  d.box(0,2.433,0,length,.043,.139,rust)
  edge(x,1.283,z,turn ? .13 : length,2.567,turn ? length : .13)
  for(const g of [b,d,p])g.pop()
}

function stack(s,x,z,cols,rows) {
  const {base:b,trim:d,paint:p,atlas:a,edge}=s
  const height=rows*.738
  edge(x,height*.5,z,cols*1.085,height,1.024)
  for(let i=0;i<cols;i++) {
    const u=x+(i-(cols-1)/2)*1.085
    for(let j=0;j<rows;j++) {
      const y=.369+j*.738
      b.box(u,y,z,1.073,.719,1.025,timber((i+j)%2===1?0xa96d51:0xb57754))
      for(const k of both) {
        if((i+j*2+rows)%3) {
          panel(p,u,y,z+.527*k,1.067,.692,paper,a.crate,k>0?0:north)
        } else for(let n=-1;n<=1;n++)panel(d,u,y+n*.206,z+.534*k,1.057,.023,timber(0x744538))
        panel(d,u+.446*k,y,z+.548*k,.093,.719,timber(0x724933))
        panel(d,u-.446*k,y,z+.548*k,.093,.719,timber(0x724933))
        if(i===0&&k===-1 || i===cols-1&&k===1)
          panel(p,u+k*.552,y,z,1.009,.713,paper,a.crate,k*east)
      }
    }
    if(i%3===0 && (rows>=2 || cols>=3)) {
      top(d,u,height+.012,z,.915,.965,ink)
      for(let j=0;j<3;j++)for(let k=0;k<3;k++) {
        const tint=(i+j+k)%3===0?0xb9673e:0xd99545
        const x=u+(j-1)*.256+.018*Math.sin(7*k+i), at=z+(k-1)*.272+.019*Math.sin(j)
        d.sphere(x,height+.026,at,.131,.112,.135,{kind:'paint',color:tint},5,2)
      }
    } else top(d,u,height+.016,z,.064,1.089,ink)
  }
}

function track(s,x0,x1,z) {
  const {base:b,trim:d,edge}=s
  const mid=(x0+x1)*.5,len=x1-x0
  top(b,mid,.039,z,len,2.61,dust)
  for(const side of both) {
    const rail=z+side*.754
    top(d,mid,.045,rail,len,.341,ink)
    b.box(mid,.059,rail,len,.068,.116,iron(0x795050))
    top(d,mid,.098,rail,len,.069,iron(0xaf8b75))
    for(let i=0;i<len/1.083;i++) {
      const x=x0+.293+i*1.083
      top(d,x,.074,rail,.171,.466,iron(0x634346))
    }
  }
  for(const x of [x0+.698,x1-.698]) {
    for(const k of both)b.box(x,.482,z+k*.754,.461,.811,.284,steel)
    b.box(x,.853,z,.344,.438,2.198,rust)
    edge(x,.541,z,.431,1.084,2.194)
    d.box(x,.889,z,.397,.141,2.23,straw)
  }
}

function gate(s) {
  const {base:b,trim:d,paint:p,atlas:a,edge}=s
  for(const [x,w] of [[-19.4,16.8],[-.5,12.32],[20.8,14.02]])fence(s,x,-26.781,w)
  for(const k of both) {
    fence(s,k*27.798,-14.897,23.71,true)
    fence(s,k*27.798,17.54,18.22,true)
    fence(s,k*27.159,26.561,1.383)
  }
  for(const x of [-10.9,-6.503,5.769,13.69]) {
    b.box(x,1.68,-26.747,.515,3.36,.476,teal)
    edge(x,1.68,-26.747,.515,3.36,.476)
    d.box(x,3.32,-26.743,.693,.164,.518,steel)
    d.box(x,3.464,-26.751,.365,.17,.354,warm)
    d.box(x,3.606,-26.751,.474,.136,.429,steel)
    panel(p,x,1.14,-26.988,.394,.808,paper,a.danger,north)
  }
  b.box(-8.715,3.1,-26.75,4.86,.95,.327,teal)
  edge(-8.715,3.1,-26.75,4.86,.95,.327)
  panel(p,-8.715,3.1,-26.934,4.681,.896,paper,a.sign,north)
  panel(p,-8.715,3.05,-26.559,4.449,.642,paper,a.stencil)
  for(const [x,tex] of [[-13.32,a.poster],[4.17,a.notice],[16.418,a.notice],[17.599,a.poster]]) {
    panel(p,x,1.455,-26.819,.923,1.377,paper,tex,north)
    panel(d,x,1.455,-26.743,.923,1.377,timber(0x917659))
  }
  // Poles on either side of the truck gate feed the old wall lamps.
  for(const k of both) {
    const x=k*26.649
    b.rod([x,0,-2.86],[x,9.51,-2.86],.172,timber(0x63404a),7,.124)
    edge(x,4.751,-2.86,.282,9.509,.296)
    for(const y of [8.73,9.269]) {
      d.box(x,y,-2.86,.116,.112,2.062,timber(0x78453d))
      for(let i=-1;i<=1;i++)d.box(x,y+.122,-2.86+i*.73,.132,.179,.119,teal)
    }
    d.box(x-k*.773,6.971,-2.86,1.631,.142,.121,steel)
    d.box(x-k*1.498,6.889,-2.86,.714,.198,.391,ink)
    d.box(x-k*1.498,6.744,-2.86,.583,.123,.346,warm)
    for(const offset of [-.73,0,.73])for(let i=0;i<8;i++) {
      const point=t=>[x-k*.66*t,9.419-3.9*t*(1-t)+2.31*t,-2.86+offset+12.338*t]
      d.rod(point(i/8),point((i+1)/8),.022,ink,4,.022,false)
    }
  }
}

export function forecourt(s) {
  const {base:b,trim:d,solid}=s
  const rand=rng(78303)
  b.box(0,-.197,0,56,.43,54,tar(0x635969))
  solid(0,-.195,0,56,.39,54,{tag:'paving',grip:false})
  for(let i=0;i<85;i++) {
    const x=-26+rand()*52,z=-24+rand()*28
    top(d,x,.025+rand()*.007,z,.062+rand()**3*2,rand()**2*5,tar(i%2===0?0x685e68:0x594d59))
  }
  for(const z of [-25.12,-9.75,-5.69,6.086])top(d,0,.033,z,49.82,.089,worn)
  for(const k of both) {
    for(const x of [-18.94,-9.86,0,9.4,18])top(d,x+k*2.437,.036,2.768,.122,6.149,straw)
    const z=-11.831+k*8.355
    top(d,5.371,.042,z,35.42,.332,dust)
    top(d,5.371,.047,z,35.42,.102,iron(0x846665))
  }
  for(const x of [-6.3,11.7,18.785])for(const k of both) {
    for(let j=0;j<4;j++) {
      const a=x+k*(.737+rand()*.216)
      top(d,a,.041+rand()*.004,2.81,.045+rand()*.119,4.38+rand()*1.49,dust)
    }
  }
  for(const k of both) {
    top(d,k*23.94,.062,-1.27,1.155,.678,dust)
    for(let j=-4;j<=4;j++)top(d,k*23.94+j*.111,.071,-1.27,.059,.626,ink)
    for(let j=-2;j<=2;j++)top(d,k*21.47,.051,-1.21+j*.618,.714,.267,worn)
  }
  top(d,4,.046,-7.652,29.065,2.48,ink)
  for(let i=0;i<15;i++)top(d,-24.28+i*3.476,.047,1.137,1.539,.126,worn)
  track(s,-26.746,26.416,-7.697)
  track(s,-11.639,25.937,-14.826)
  gate(s)
  for(const q of [[-17.32,4.955,3,2],[-14.61,4.933,2,1],[-2.731,4.041,4,2],
    [2.127,4.887,1,1],[-22.761,-2.99,3,3],[-2.79,-17.183,5,2],[-3.667,-16.04,2,1],
    [21.261,-17.284,3,2],[22.436,-16.103,1,1],[13.772,5.877,2,1]])stack(s,...q)
}
