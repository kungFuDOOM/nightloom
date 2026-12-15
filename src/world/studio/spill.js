import {rng} from '../batch.js'

// A shoe went through a little pool of blue at the end of the mural.
// Only the outside half of the sole was wet. The arch barely picks up
// the colour, and the repeat loses pigment with every other footfall.
export function spill(b){
  const random=rng(106084)
  const tide={kind:'paint',color:0x3591a2,glow:.12}
  const foam={kind:'paint',color:0xcdb884,glow:.045}
  const orange={kind:'paint',color:0x9f503a,glow:.13}
  const shale={kind:'tar',color:0x47374c}
  function smear(x,z,w,d,paint){
    const h=.002+random()*.0015
    b.quad([x-w,h,z+d*.59],[x+w*.53,h,z+d],[x+w,h,z-d*.52],[x-w*.44,h,z-d],paint)
  }
  function print(x,z,angle,strength){
    b.push(x,0,z,angle)
    for(let j=0;j<15;j++){
      const z=.122-.0173*j
      const w=.052*(j<8?Math.sin(1.96-j*.146):j>9?.73:.435)
      if(j===8||j===9)continue
      for(let i=0;i<3;i++){
        const alpha=strength*(1-.25*i)*(.69+.31*random())
        if(random()>.66+.39*alpha)continue
        const base={kind:'paint',color:[.191+.054*alpha,.183+.46*alpha,.222+.38*alpha],glow:alpha*.12}
        const x0=w*(i/1.52-1+random()*.102),x1=x0+w*(.4+.25*random())
        const a=.007+random()*.007,u=z+Math.abs(x0)*.38,v=z+Math.abs(x1)*.38
        b.quad([x0,.002,u],[x1,.002,v],[x1,.002,v-a],[x0,.002,u-a*.81],base)
      }
    }
    b.pop()
  }
  for(const p of [[4.99,8.04,-.862,.96],[3.936,8.986,-.904,.85],[2.842,9.796,-.938,.77],
    [1.732,10.633,-.79,.71],[.775,11.684,-.76,.57],[-.143,12.869,-1.012,.39],
    [-1.107,13.414,-.18,.206]])print(...p)
  for(const [x,z,n,w,d] of [[5.039,8.047,66,.204,.259],[4.966,8.091,16,.571,.419],
    [3.77,9.154,22,.358,.487],[1.93,10.649,18,.312,.419],
    [.933,11.715,13,.318,.432],[-.094,12.901,9,.252,.19],[-.492,13.049,6,.096,.137]]){
    for(let i=0;i<n;i++){
      const a=random()*6.283,r=random()**.71,v=random()**3
      smear(x+Math.cos(a)*w*r,z+Math.sin(a)*d*r,.003+v*.019,.003+v*.027,
        i%7===2?foam:i%5===3?orange:i%4===0?shale:tide)
    }
  }
  // A folded scrap of greaseproof paper. The birds have scattered
  // sesame crumbs into the thinnest bit of water against the seam.
  b.push(.58,0,10.93,.625)
  const tissue={kind:'paper',color:0xdebc8b,ao:.81}
  const fold={kind:'paper',color:0x80625b,ao:.69}
  const dark={kind:'tar',color:0x292438,ao:.48}
  smear(0,.016,.127,.103,dark)
  b.quad([-.113,.011,.068],[.035,.009,.097],[.046,.016,-.055],[-.08,.008,-.075],tissue)
  b.quad([.035,.009,.097],[.114,.026,.069],[.076,.039,-.068],[.046,.016,-.055],fold)
  b.tri([.114,.026,.069],[.055,.033,.016],[.076,.039,-.068],foam)
  b.tri([-.112,.013,.068],[-.059,.034,.037],[-.08,.008,-.075],foam)
  for(let i=0;i<4;i++){
    const x=-.063+.018*i
    b.quad([x,.015,.043],[x+.008,.015,.043],[x+.012,.019,-.017],[x+.003,.019,-.017],i%3?orange:tide)
  }
  b.pop()
  for(const [x,z] of [[.248,10.611],[-2.913,10.339]]){
    for(let i=0;i<27;i++){
      const a=random()*6.283,r=random()**1.2,v=.004+random()**3*.01
      smear(x+.29*r*Math.cos(a),z+.411*r*Math.sin(a),v,v*.74,i%3===1?foam:i%3===2?tissue:fold)
    }
  }
}
