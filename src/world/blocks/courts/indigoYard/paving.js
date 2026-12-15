const tar={kind:'asphalt',color:0x242337}
const wash={kind:'asphalt',color:0x36405a}
const grain={kind:'asphalt',color:0x696269}
const paint={kind:'asphalt',color:0xc49450}
const grey={kind:'iron',color:0x535262}
const bronze={kind:'iron',color:0x926447}

function band(b,x,z,w,d,y,color) {
  const l=x-w*.5,a=z-d*.5
  b.quad([l,y,a+d],[l+w,y,a+d],[l+w,y,a],[l,y,a],color)
}

// Keep the chipped corners and a few older patches of the aggregate.
// The open square in the middle still shows the original asphalt.
function apron({b,r},x,z,n,m,w,d) {
  for(let i=0;i<n;i++)for(let j=0;j<m;j++) {
    const l=x+i*w,a=z+j*d
    if(r()<.64) {
      const color=[0x554b52,0x464251,0x443f4a,0x58515a][Math.floor(r()*4)]
      band(b,l+w/2,a+d/2,w-.04,d-.04,.003,{color,kind:'asphalt'})
    }
    band(b,l+.01,a+d/2,.028,d,.005,tar)
    band(b,l+w/2,a+.01,w,.036,.006,tar)
    if(r()<.54)b.tri([l,.007,a],[l,.007,a+.062+r()*.19],[l+.079+r()*.17,.007,a],tar)
    if(r()<.59) {
      let u=l+.2+r()*(w-1.17),v=a
      for(let k=0;k<6;k++){
        const y=v+r()*.253+.028,t=u+r()*.238-.051
        b.quad([u,.009,v],[t,.009,y],[t+.032,.009,y],[u+.031,.009,v],tar)
        u=t
        v=y
      }
    }
  }
}

function drain(b,x,z,n) {
  band(b,x,z,.617,n+.036,.012,tar)
  for(const s of [-1,1]){
    band(b,x+s*.257,z,.052,n,.013,grey)
    band(b,x+s*.137,z,.028,n,.013,grey)
  }
  for(let j=0;j<n;j++) {
    const start=z+j-n/2
    band(b,x,start+.039,.46,.062,.015,bronze)
    for(let i=1;i<=8;i++)band(b,x,start+.113*i,.468,.049,.016,i===4?bronze:grey)
  }
}

function bay({b,r},x,z,w,d) {
  for(const s of [-1,1]) {
    const u=x+s*w/2
    band(b,u,z+d/2,.117,d,.014,paint)
    for(let i=0;i<17;i++)band(b,u+r()*.112-.056,z+r()*d,.032+r()*.046,.04+r()*.109,.015,i%4?wash:grain)
  }
  for(const t of [z+.193,z+d-.193]) {
    band(b,x,t,w,.11,.014,paint)
    for(let i=-4;i<=4;i++){
      const u=x+i*.396
      b.quad([u,.015,t],[u+.157,.015,t],[u+.468,.015,t-.307],[u+.309,.015,t-.307],paint)
    }
  }
}

function debris({b,r},x,z,n) {
  for(let i=0;i<n;i++) {
    const u=x+r()*1.37-.5,v=z+r()*1.63-.66,t=r()*.091+.024
    b.push(u,.009,v,6*r())
    band(b,0,0,t*1.23,t,.001,tar)
    const color=[0x956155,0x714453,0xe1a250,0xc5ac78,0x714a42][i%5]
    b.tri([-t,.003,0],[t*.26,.017,t*.71],[t,.003,0],{kind:'leaf',color})
    b.tri([t,.003,0],[t*.11,.006,-t*.56],[-t,.003,0],{kind:'leaf',color,ao:.76})
    b.pop()
  }
}

export function yard(o) {
  const {b,paint:art,uv}=o
  art.quad([87,.008,11.63],[104,.008,11.63],[104,.008,-5.37],[87,.008,-5.37],{kind:'asphalt',ao:.79},uv.wheel)
  apron(o,84,-10,8,2,2.75,2.5)
  apron(o,84,-5,1,7,2.75,2.4)
  apron(o,85,11.8,8,2,2.65,1.8)
  apron(o,104.37,-4,2,7,2.774,2.257)
  apron(o,106.2,11.8,2,6,1.895,2.2)
  apron(o,83.7,15.42,1,6,1.299,1.595)
  band(b,83.815,20.2,.23,9.573,.01,tar)
  band(b,84.934,20.2,.131,9.573,.01,tar)
  for(const [x,z,w,d] of [[84.16,-2.6,.32,14.8],[82.33,9.75,.26,9.69],[95.6,15.19,21.2,.42],
    [95.6,-9.68,19.8,.64],[108.8,-6.98,5.6,.44],[109.77,5.4,.46,18.8]])band(b,x,z,w,d,.011,tar)
  drain(b,85.41,2.6,16)
  drain(b,107.118,18.61,8)
  bay(o,102.73,-9.789,4.19,5.683)
  // A poured lip under the pallet and the original loading threshold.
  b.box(88.055,.073,-9.259,2.108,.147,1.482,grain)
  b.box(93.222,.082,-9.865,2.089,.174,.277,grain)
  b.box(102.74,.079,-9.91,3.986,.158,.183,grey)
  b.box(109.859,.082,4.85,.289,.174,2.089,grain)
  for(const z of [10.5,16.15,21.8])b.box(109.604,.074,z,.76,.148,5.357,tar)
  for(const [x,z,n] of [[85,7.31,17],[86.72,-7.916,17],[90.03,-8.96,9],[104.18,14.134,18],[108.1,-5.3,12],
    [106.4,16,9],[85.82,12.03,8],[99.37,13.7,5],[83.05,11.5,11]])debris(o,x,z,n)
}
