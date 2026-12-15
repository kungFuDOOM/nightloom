import {rng} from '../../batch.js'
import {signs,ink,iron,sea,pine,paper,face,flat} from './shop.js'
import {uv} from './paint.js'

const stone={kind:'stone',color:0xa89378}
const fleck={kind:'stone',color:0x896c6a}
const amber={kind:'leaf',color:0xe49a41}
const blue={kind:'ceramic',color:0x47698a}
const leaf=[
  [0x314a52,0x405a52,0x66714b,0xeabf55],
  [0x733f47,0x703649,0xb14f46,0xff6f44],
  [0x35464c,0x355e52,0x618962,0xacc467]
].map(row=>row.map(color=>({kind:'leaf',color})))
const beds=[
  [-9.4,-19.9,-.22,4.25],
  [1.56,-18.89,.11,2.43],
  [-6.6,20.27,.05,4.69],
  [8.71,21.35,-.43,4.66],
  [-22.5,20.1,-.4,4.5],
  [-28.9,8.32,1.57,3.96],
  [21.8,6.85,1.57,4.33]
]

// The paved apron follows the benches and runs out toward the two gates.
function paving({draw,solid}) {
  const r=rng(535)
  const slabs=[
    [-13.4,-14.93,5.32,29.87,2,11],
    [8.08,-9.71,5.32,24.65,2,9],
    [-13.4,15.03,26.8,5.86,9,2],
    [-11,-19.76,14.86,4.73,6,2],
    [-26.9,.94,7.5,13,3,5],
    [-24.4,16.58,8.2,6,3,2]
  ]
  for(const [x,z,w,d] of slabs)solid(x+w/2,.0065,z+d/2,w,.013,d,0,true,'paving')
  draw(93,b=>{
    for(const [x,z,w,d,n,m] of slabs) {
      const sx=w/n,sz=d/m
      for(let i=0;i<n;i++)for(let j=0;j<m;j++) {
        const u=x+(i+.5)*sx,v=z+(j+.5)*sz,k=.41+r()*.145
        flat(b,u,.013,v,sx-.026,sz-.024,{kind:'stone',color:[k,k*.894,k*.947]})
        if(r()<.12) {
          let a=u-sx*.5,c=v-sz*r()*.35
          for(let l=0;l<4;l++) {
            const x=a+sx/4,z=c+(r()-.32)*.68
            b.quad([a,.022,c],[x,.022,z],[x,.022,z-.039],[a,.022,c-.039],ink)
            a=x;c=z
          }
        }
      }
    }
  })
}

function planting({draw,solid,shade}) {
  const r=rng(36142)
  for(const [x,z,yaw,w] of beds) {
    solid(x,.343,z,w,.685,.985,yaw)
    shade(x,z,w*.86,1.1,.63,yaw,.015)
  }
  draw(228,b=>{
    for(const [x,z,yaw,w] of beds) {
      b.push(x,0,z,yaw)
      b.box(0,.286,0,w,.572,.988,sea)
      b.box(0,.624,0,w+.06,.121,1.077,pine)
      flat(b,0,.693,0,w-.18,.821,ink)
      // The low clumps of shade showing between the finer branches.
      for(let i=0;i<4;i++) {
        const x=(i-1.5)*w/4,h=.718+.079*r(),a=w*.102
        const p=[x-.08,.04+h,-.17],q=[x+.065,h,.2]
        const c=leaf[(i+(z>15?1:2))%3]
        const l=[x-a,.69,.39],f=[x+a,.69,.39],t=[x+a,.69,-.41],v=[x-a,.69,-.41]
        b.tri(l,f,q,c[0]);b.tri(t,v,p,c[0])
        b.quad(f,t,p,q,c[0]);b.quad(v,l,q,p,c[0])
      }
      b.pop()
    }
  })
  draw(89,b=>{
    for(const [x,z,yaw,w] of beds) {
      b.push(x,0,z,yaw)
      for(let i=0;i<4;i++) {
        const c=leaf[(i+(z>15?1:2))%3]
        for(let j=0;j<8;j++){
          const x=(i-1.5)*w/4+(r()-.5)*.38,z=(r()-.5)*.284
          const width=w*(.087+r()*.049),height=.33+r()*.54,lean=.21+r()*.4
          b.push(x,.676,z,j*1.07+.91*r())
          for(const s of signs) {
            const a=s*width
            b.quad([-a*.63,0,-.08],[a*.63,0,-.08],[a,height,lean],[-a,height,lean],c[j%3?3:2],uv.frond)
          }
          b.pop()
        }
        // Spill over the timber rim in two low fans.
        for(const s of signs) {
          const x=(i-1.5)*w/4
          b.push(x,.694,s*.11,s>0?0:Math.PI)
          const half=.162*w
          b.quad([half,0,0],[-half,0,0],[-half,.148,.531],[half,.23,.634],c[2],uv.frond)
          b.pop()
        }
      }
      for(const k of signs)face(b,0,.318,k*.518,k*(w-.09),.485,iron,uv.ribs)
      b.pop()
    }
  },true)
  draw(59,b=>{
    for(const [x,z,yaw,w] of beds) {
      b.push(x,0,z,yaw)
      for(let i=0;i<17;i++){
        const x=w*(r()-.5),z=(i%2?1:-1)*(.58+r()**2*.89),u=(r()-.33)*.27
        b.tri([x,.023,z],[x+.122,.026,z+u],[x+.101,.062,z+u*.6-.05],i%2?amber:leaf[1][2])
      }
      b.pop()
    }
  })
}

function games({draw,solid,shade}) {
  const seats=[[-23.53,4.1,0],[-23.15,10.5,Math.PI*.5],[-19.97,18.07,0]]
  for(const [x,z,a] of seats) {
    solid(x,.43,z,.896,.86,.896,a)
    for(const s of signs)solid(x+s*.93*Math.cos(a),.214,z-s*.93*Math.sin(a),.41,.428,.508,a)
    shade(x,z,2.24,1.28,.65,a,.015)
  }
  draw(132,b=>{
    for(const [x,z,a] of seats) {
      b.push(x,0,z,a)
      b.box(0,.776,0,.96,.168,.96,stone)
      b.box(0,.352,0,.538,.704,.543,fleck)
      for(const s of signs)b.box(s*.93,.214,0,.41,.428,.508,stone)
      b.pop()
    }
  })
  draw(61,b=>{
    for(const [x,z,a] of seats) {
      b.push(x,0,z,a)
      flat(b,0,.873,0,.645,.645,{kind:'ceramic',color:0xdec3a0})
      for(let i=0;i<8;i++)for(let j=i%2;j<8;j+=2)flat(b,(i-3.5)*.08,.881,(j-3.5)*.08,.08,.08,blue)
      b.pop()
    }
    b.push(seats[0][0],.883,seats[0][1])
    for(const [x,z,c] of [[1,5,ink],[2,4,ink],[5,3,stone],[2,1,stone],[6,6,ink]]) {
      const a=(x-3.5)*.08,v=(z-3.5)*.08
      b.rod([a,0,v],[a,.021,v],.031,c,6,.033)
    }
    b.rod([.349,0,-.365],[.349,.134,-.365],.039,paper,7,.06)
    b.pop()
  })
}

export function terrace(yard) {
  paving(yard)
  planting(yard)
  games(yard)
}
