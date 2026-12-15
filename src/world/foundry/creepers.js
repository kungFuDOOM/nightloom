import { pick } from './hall.js'

// Boston ivy tumbles out of existing joints. Most little runners die back at
// the coping and only the woody central ones have made it to the next storey.
const clusters={
  A:{0:[3.3],1:[6.9],2:[21.16,28.9]},
  B:{0:[18.1,30.4],2:[10.7],3:[2.8]},
  D:{0:[4.1],1:[23.1],3:[18.9,23.1,34.4,44.8]}
}

function leaf(b,rnd,x,y,z,f,d,s,colors){
  const a=pick(rnd,colors)
  const l=s*(.82+.47*rnd()), curl=rnd(), tip=s*(curl-.15)
  const dark={color:a,kind:'leaf',ao:.7}, light={color:a,kind:'leaf'}
  if(y>.36){
    // Close leaves fan out across the cap, with a raised central vein, two
    // pointed side lobes and a lower pair of ears by the petiole.
    const w=l*.56, lift=.051*curl
    const blade=(t,q,h=0)=>[
      x+f*l*t-.47*w*q,
      .378+h+lift*t+Math.abs(q)*.011,
      z+(.56+d)*l*t+f*w*q
    ]
    const a0=blade(0,0),a1=blade(1,0,.008),heart=blade(.36,0,.012)
    for(const side of [-1,1]){
      const ear=blade(.023,.82*side),joint=blade(.34,.47*side,-.004)
      const lobe=blade(.55,side),notch=blade(.63,.33*side)
      const tone=side===1?light:dark
      b.tri(a0,ear,heart,tone)
      b.tri(ear,joint,heart,tone)
      b.quad(heart,joint,lobe,notch,tone)
      b.tri(heart,notch,a1,tone)
    }
    b.tri(a0,blade(.36,.054,.014),a1,{color:0xe2bc72,kind:'leaf',ao:.78})
    return
  }
  const v=(t,w,p)=>[x+l*f*t+s*d*w,y-l*d*t+s*f*w,z+t*tip+s*p]
  const base=[x,y,z],end=v(1.18,0,0),lobe=v(.53,-.54,.12),other=v(.46,.59,-.08)
  const center=v(.45,0,.2)
  b.quad(base,lobe,v(.64,-.32,.06),center,dark)
  b.tri(center,v(.64,-.32,.06),end,dark)
  b.tri(base,center,other,light)
  b.tri(other,center,end,light)
}

function branch(job,x,length,colors,phase){
  const {leaves:b,rnd}=job
  const segments=Math.ceil(length/.123),wave=.06+.07*rnd()
  const stem={color:0x514c39,kind:'wood'}
  let prev=[x+Math.sin(phase)*wave,.364,-.189]
  for(let i=0;i<=segments;i++){
    const t=i/segments,at=i*.12
    const x1=x+Math.sin(phase+at*3.7)*wave+.11*t*Math.cos(phase)
    const z=at<.51?-.19+at*.72:.209+.04*Math.cos(phase-at*2)
    const y=at<.41?.377:.386-Math.max(0,at-.312)+.025*Math.sin(i*.9)
    const point=[x1,y,z]
    b.quad(prev,[prev[0]+.013,prev[1],prev[2]],[x1+.013,y,z],point,stem)
    const n=i<6?2:1
    for(let j=0;j<n;j++){
      const f=(j+i)%2?1:-1
      const fwd=(.49+.45*rnd())*f
      const down=i<5?-.42+.8*rnd():Math.sqrt(1-fwd*fwd)
      const size=(.093+.08*rnd())*(1-.44*t)
      leaf(b,rnd,x1,y,z,fwd,down,size,colors)
    }
    prev=point
  }
}

export function creepers(job,spec,side){
  const {rnd}=job
  for(const x of clusters[spec.name][side]??[]){
    const colors=(side===1||rnd()<.17)
      ? [0xc59647,0xac5344,0xb8683e,0x7c582e,0x8f7144,0xe68e4b]
      : [0x425549,0x59745a,0x928849,0x819259,0x445744,0x7c8954,0x86914c]
    const h=1.5+2.5*rnd()
    for(let j=-2;j<=2;j++) {
      const length=h*(1-Math.abs(j)*.27)*(.7+.39*rnd())
      branch(job,x+.14*j+.076*rnd(),length,colors,j*2.78)
    }
  }
}
