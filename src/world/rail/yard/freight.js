import { iron, light, paper, steel, ink, rust, teal, warm, both, north, east, timber, panel, top, railing } from './surfaces.js'

const coal=iron(0x242336), soot=iron(0x433342), boxRed=iron(0x9d503f)
const amber=iron(0xba723c), sun=iron(0xe9a254), shade=iron(0x77403c)
const chrome=iron(0xc29d7c)

function chassis(s,x,z,len,red) {
  const {base:b,trim:d,solid,edge}=s
  const body=red ? boxRed : teal
  b.box(x,1.031,z,len,.414,2.96,body)
  solid(x,1.031,z,len,.414,2.96)
  b.box(x,.83,z,len-.27,.19,2.597,soot)
  for(const side of both) {
    const axle=x+side*(len/2-2.217)
    b.box(axle,.679,z,2.886,.314,2.337,coal)
    edge(axle,.559,z,2.882,.562,2.347)
    d.box(x,1.049,z+side*1.47,len,.128,.087,soot)
    for(let j=-3;j<=3;j++) {
      const a=x+j*len/7
      d.box(a,1.13,z+side*1.499,.307,.077,.038,j%2===0?chrome:rust)
    }
    for(const end of both) {
      const a=axle+end*.833
      d.rod([a,.466,z-.962],[a,.466,z+.962],.124,coal,7)
      for(const sign of both) {
        d.rod([a,.466,z+sign*.604],[a,.466,z+sign*.893],.408,soot,12)
        d.rod([a,.466,z+sign*.902],[a,.466,z+sign*1.067],.227,steel,8)
        d.box(a,.574,z+sign*1.157,.35,.352,.248,coal)
        d.box(a,.591,z+sign*1.306,.247,.253,.11,steel)
      }
    }
    const stem=x+side*len*.5
    d.box(stem+side*.199,.87,z,.693,.246,.263,coal)
    d.box(stem+side*.445,.87,z+side*.092,.201,.26,.311,soot)
    for(const sign of both) {
      d.box(stem+side*.096,.576,z+sign*1.067,.077,.699,.066,ink)
      d.box(stem+side*.096,.25,z+sign*1.148,.137,.071,.397,steel)
    }
  }
}

function boxcar(s,x,z) {
  const {base:b,trim:d,paint:p,atlas:a,solid}=s
  const len=13.33
  chassis(s,x,z,len,true)
  b.box(x,2.816,z,len,3.219,2.944,boxRed)
  solid(x,2.816,z,len,3.219,2.944)
  b.box(x,4.451,z,len+.153,.135,3.065,iron(0x784548))
  solid(x,4.451,z,len+.153,.135,3.065)
  for(let i=-11;i<=11;i++)d.box(x+i*.563,4.547,z,.092,.092,3.063,i%4===1?shade:rust)
  for(const sign of both) {
    const yaw=sign>0 ? 0 : north
    const front=z+sign*1.491
    panel(p,x,2.841,front,len,3.165,paper,a.car,yaw)
    for(let i=-6;i<=6;i++) {
      if(Math.abs(i)<2)continue
      d.box(x+i*1.104,2.82,z+sign*1.519,.08,3.19,.097,boxRed)
    }
    const slide=x-sign*.442
    b.box(slide,2.851,z+sign*1.56,3.801,3.156,.161,shade)
    panel(p,slide,2.865,z+sign*1.65,3.63,2.913,iron(0xec806b),a.shutter,yaw)
    for(const k of both) {
      d.box(slide,2.84+k*1.506,z+sign*1.66,6.066,.116,.176,rust)
      d.box(slide+k*1.68,2.845,z+sign*1.713,.105,2.93,.114,shade)
    }
    d.box(slide-sign*1.189,2.67,z+sign*1.767,.193,.844,.144,steel)
    d.box(slide-sign*1.37,2.817,z+sign*1.879,.42,.085,.097,chrome)
    panel(p,slide+sign*1.114,2.68,z+sign*1.676,.558,.742,paper,a.poster,yaw)
    const end=x+sign*len*.5
    for(let i=0;i<8;i++)d.box(end+sign*.048,1.436+i*.393,z,.154,.108,2.687,shade)
    for(const k of [-1.203,-.664])d.box(end+sign*.184,2.979,z+sign*k,.083,3.714,.066,amber)
    for(let i=0;i<10;i++)d.box(end+sign*.217,1.38+i*.355,z-sign*.951,.067,.056,.732,sun)
    d.box(end+sign*.162,2.813,z+sign*.553,.223,.438,.443,steel)
    d.box(end+sign*.176,2.102,z+sign*.551,.086,1.215,.073,ink)
    for(let j=0;j<10;j++) {
      const point=t=>[end+sign*.359,2.817+.325*Math.sin(t),z+sign*(.55+.325*Math.cos(t))]
      d.rod(point(j*Math.PI/5),point((j+1)*Math.PI/5),.032,rust,5,.032,false)
      if(j%2===0)d.beam([end+sign*.313,2.817,z+sign*.55],point(j*Math.PI/5),.03,.034,rust)
    }
  }
}

function flatcar(s,x,z) {
  const {base:b,trim:d,paint:p,atlas:a,solid}=s
  const len=12.303
  chassis(s,x,z,len,false)
  for(let i=0;i<36;i++) {
    const u=x+len*((i+.5)/36-.5)
    top(d,u,1.26,z,.332,2.953,timber(i%3?0x907057:0x876659))
  }
  const end=x+2.655
  b.box(end,2.644,z,5.304,2.771,2.427,iron(0x518387))
  solid(end,2.644,z,5.304,2.771,2.427)
  for(const k of both) {
    for(let j=-8;j<=8;j++) {
      d.box(end+j*.292,2.558,z+k*1.229,.155,2.369,.108,iron(0x3e686e))
      if(j%2===0)d.box(end+j*.292,4.033,z,.122,.066,2.28,steel)
    }
    d.box(end,3.941,z+k*1.22,5.292,.16,.167,teal)
    d.box(end,1.35,z+k*1.22,5.292,.16,.167,ink)
    panel(p,end,3.29,z+k*1.303,2.507,.588,paper,a.sign,k<0?north:0)
    panel(p,end+k*2.681,2.658,z,2.193,2.538,paper,a.mesh,k*east)
  }
  for(let j=0;j<3;j++) {
    const u=x-4.656+j*1.43,h=j===0 ? 1.14 : 2.28
    b.box(u,1.257+h*.5,z,1.391,h,2.16,timber(0x996451))
    solid(u,1.257+h*.5,z,1.391,h,2.16)
    for(let i=0;i<h-.01;i+=1.14)for(const k of both)
      panel(p,u,1.82+i,z+1.109*k,1.38,1.144,paper,a.crate,k<0?north:0)
    d.box(u,1.281+h,z,.071,.071,2.154,ink)
  }
}

export function wagons(s) {
  boxcar(s,-2.68,-7.697)
  flatcar(s,11.159,-7.697)
}

// The small orange portal frame predates the cold store. Wheel tracks in
// the yard line up with its end trucks. The two rails above carry a hoist.
export function crane(s) {
  const {base:b,trim:d,paint:p,atlas:a,solid,edge}=s
  const x=8.774, z=-11.831
  for(const k of both) {
    const q=z+k*8.355
    b.box(x,.701,q,8.764,.914,.88,shade)
    solid(x,.642,q,8.814,1.018,.944)
    for(const sign of both) {
      const u=x+sign*3.443
      b.beam([u,.813,q],[x+sign*1.251,15.69,q],.857,.798,amber)
      // The straps and the lower bogies of each battered A-frame.
      d.beam([u+.34*sign,.813,q],[x+sign*1.638,15.61,q],.165,.93,sun)
      d.beam([u-.33*sign,.813,q],[x+sign*.851,15.67,q],.21,.998,shade)
      d.box(u,1.034,q,1.64,.886,1.107,amber)
      d.box(u,.633,q,.694,.892,1.22,ink)
      d.rod([u,.426,q-.653],[u,.426,q+.653],.348,coal,9)
      for(let i=0;i<6;i++) {
        const t=(i+.5)/6
        edge(x+sign*(3.443-2.192*t),.813+14.877*t,q,1.01,2.49,.88)
      }
      for(const r of both)d.beam([u,1.05,q+.439*r],[x+sign*1.245,15.376,q+.439*r],.155,.068,shade)
    }
    b.box(x,10.717,q,4.696,.73,.72,amber)
    edge(x,10.717,q,4.696,.73,.72)
    for(const sign of both) {
      b.beam([x+2.265*sign,10.887,q],[x-1.432*sign,14.677,q],.26,.292,shade)
      d.box(x+sign*2.106,10.592,q,.775,1.335,.917,amber)
    }
    panel(p,x,10.717,q+k*.385,3.194,.482,paper,a.danger,k>0?0:north)
  }
  for(const sign of both) {
    const u=x+sign*1.483
    for(const y of [14.564,16.469]) {
      b.box(u,y,z,.638,.318,19.381,amber)
      d.box(u,y+.152,z,.834,.087,19.46,sun)
      d.box(u,y-.142,z,.796,.11,19.43,shade)
    }
    for(let i=0;i<10;i++) {
      const p0=z-9.49+i*1.896
      b.beam([u,i%2?16.423:14.569,p0],[u,i%2?14.569:16.423,p0+1.896],.215,.237,amber)
      d.box(u,15.55,p0,.251,1.855,.159,shade)
      d.box(u+sign*.15,14.677,p0,.075,.318,.35,sun)
      const side=u+sign*.12
      d.quad([side,14.626,p0],[side,14.826,p0],[side,16.55,p0+1.896],[side,16.35,p0+1.896],shade)
      d.quad([side,16.55,p0],[side,16.35,p0],[side,14.626,p0+1.896],[side,14.826,p0+1.896],shade)
    }
    d.box(u,15.55,z+9.475,.251,1.855,.159,shade)
    edge(u,15.53,z,.514,2.26,19.12)
  }
  b.box(x,16.68,z,3.872,.167,19.301,steel)
  solid(x,16.68,z,3.872,.167,19.301)
  for(const k of both)railing(s,x+k*1.752,16.749,z,19.261,true)
  for(let j=0;j<13;j++) {
    const q=z-9.04+j*1.5
    top(d,x,16.784,q,3.85,.092,teal)
    top(d,x,16.791,q+.052,3.85,.019,iron(0x887c77))
    for(const k of both) {
      const u=x+1.561*k
      top(d,u,16.788,q,.22,.16,shade)
      top(d,u,16.803,q,.076,.076,chrome)
      if(j===12) continue
      const strip=j===0||j===11 ? a.danger : a.mesh
      top(p,u,16.778,q+.752,.285,1.371,iron(0xd6a075),strip)
      top(d,u-.211*k,16.802,q+.752,.052,1.302,amber)
    }
  }
  const cab=x-2.782, at=z+6.004
  b.box(cab,13.925,at,2.045,2.845,2.564,amber)
  solid(cab,13.925,at,2.045,2.845,2.564)
  b.box(cab,15.396,at,2.334,.166,2.896,shade)
  for(const k of both){
    panel(p,cab,14.353,at+k*1.302,1.83,1.423,light(0xffdc94,-1.27),a.glass,k>0?0:north)
    panel(p,cab+k*1.046,14.353,at,2.394,1.423,paper,a.glass,east*k)
  }
  d.box(cab,12.417,at,.901,.102,.841,warm)
  const hook=z-2.961
  b.box(x,14.197,hook,3.211,.662,2.595,teal)
  edge(x,14.197,hook,3.211,.662,2.595)
  for(const k of both) {
    for(const j of both)d.rod([x+k*1.24,14.314,hook+j*.86],[x+.694*k,6.168,hook+j*.17],.04,ink,5,.04,false)
    d.rod([x+k*.728,6.164,hook-.27],[x+k*.728,6.164,hook+.27],.418,amber,10)
  }
  b.box(x,6.074,hook,1.926,.79,.586,shade)
  edge(x,6.074,hook,1.926,.79,.586)
  panel(p,x,6.091,hook+.314,1.817,.52,paper,a.danger)
  panel(p,x,6.091,hook-.314,1.817,.52,paper,a.danger,north)
  d.rod([x,5.739,hook],[x,5.173,hook],.096,steel,6)
  for(let i=0;i<8;i++) {
    const point=t=>[x+.298*Math.sin(t),4.878+.298*Math.cos(t),hook]
    d.rod(point(i*.6283),point((i+1)*.6283),.081,steel,6,.081,false)
  }
}
