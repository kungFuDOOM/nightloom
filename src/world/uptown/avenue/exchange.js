import { bill } from './press.js'
import { strip, fascia, tube, jade, metal, brass, azur, rose, pearl, teal, dusk } from './signs.js'

// Pier line, returning corner, rear edge, trading floors and width.
const levels=[
  [149.6,167.8,123,-4,21.9,26.9],
  [150.8,165.9,124.2,21.9,55.2,25.1],
  [152.1,164.3,125.8,55.2,77.4,22.9],
  [151,164.55,125.6,77.4,110.7,24.5]
]

function current(front,i) {
  const [x,z,back,floor,top,width]=levels[i]
  const low=floor+.54,high=top-1.17
  // Each long face is three bays. On the short face it turns out over
  // two, making a wide, folded diptych when seen from the next block.
  for(const side of [-1,1]){
    const f=front(x,z,side<0?-Math.PI/2:0)
    const span=side<0?z-back:width
    const n=side<0?11:Math.round(width/3.67)
    const half=side<0?3:2
    const w=span*half/n
    const center=side*w/2, h=high-low
    const v=(110.7-high)*8.85+3,s=(110.7-low)*8.85+3
    const rect=side<0?[4,v,144,s]:[144,v,252,s]
    f.art(center,low,w,h,.226,rect,1.27)
    f.draw(434,b=>{
      strip(b,center,high-.16,w,.14,.242,metal)
      strip(b,center,low,w,.132,.243,jade)
      // Enamel sides, narrow blade of reflected light on the corners.
      for(const a of [0,side*(w-.07)]){
        b.box(a,(low+high)*.5,.174,.166,h,.288,metal)
        strip(b,a,low+.084,.104,h-.174,.325,a?azur:teal)
      }
      const rows=Math.round((top-floor)/3.7)
      for(let j=1;j<rows;j++){
        strip(b,center,floor+j*3.7,w,.082,.256,metal)
      }
      for(let j=1;j<half;j++){
        strip(b,w*side*j/half,low,.073,h,.241,jade)
      }
      strip(b,side*span*.458,top-.6,span*.92,.154,.36,azur)
      strip(b,side*span*.391,top-.46,span*.785,.049,.374,teal)
      for(let j=half;j<n-1;j+=2) {
        const u=side*span*j/n
        const length=(.74-.046*j)*h
        strip(b,u,low,.132,length,.215,azur)
        strip(b,u,low,.058,length*.74,.23,teal)
      }
    })
  }
  // Light catches only the high edge of the five existing copper folds.
  const f=front(x,back,-Math.PI/2)
  f.draw(278,b=>{
    for(let j=-2;j<=2;j++){
      const u=6.4+j*1.33, h=top-floor-1.76-Math.abs(j)*1.8
      const v=.296-.02*Math.abs(j)
      strip(b,u,low,.128,h,v,j===0?rose:dusk)
      strip(b,u,low,.05,h*.93,v+.008,j===0?pearl:teal)
    }
  })
}

// Repeat the wave from the poster on the reveal of the lowest terrace.
// Warm clips hold the light tubes away from the aged copper.
function skirting(front) {
  const f=front(148,145.5,-Math.PI/2)
  f.draw(234,b=>{
    strip(b,0,-4.418,49.52,.108,.304,azur)
    strip(b,0,-4.248,49.42,.047,.295,teal)
    strip(b,0,-3.656,49.28,.114,.196,dusk)
    for(let j=0;j<13;j++){
      const u=(j-6)*3.821
      b.box(u,-4.326,.288,.085,.309,.054,brass)
      strip(b,u,-4.365,.096,.078,.321,pearl)
    }
  })
  const g=front(149.6,145.4,-Math.PI/2)
  g.draw(149,b=>{
    const phase=i=>Math.sin(i*Math.PI*.1-.18)
    for(let i=0;i<23;i++) {
      const x=i*.985-13.1
      const h=-1.1+phase(i)*1.32
      const k=-1.1+phase(i+1)*1.32
      tube(b,x,h+.121,x+.985,k+.121,.641,.21,metal)
      for(const j of [0,1]){
        tube(b,x,h+j*.285,x+.985,k+j*.285,j?.097:.184,.227,j?teal:azur)
      }
      if(i%2===0){
        b.box(x,h+.105,.116,.11,.796,.199,brass)
        strip(b,x,h-.256,.162,.084,.219,pearl)
      }
    }
  })
}

// The fluted glass above the artwork splits in three. Beyond the end of
// the mural just a few falling lines catch the last of the blue light.
function crest(front) {
  for(const [x,z,top] of [[152.7,163.9,184.7],[154.4,152,203.2],[157.8,135,169.9]]){
    const f=front(x,z,-Math.PI/2)
    f.draw(391,b=>{
      strip(b,0,111,.184,top-111.92,.43,azur)
      strip(b,-.152,111,.047,top-119,.396,teal)
      strip(b,-6.8,111,.103,(top-111)*.73,.346,dusk)
    })
  }
  front(152.7,163.9).draw(392,b=>{
    for(let j=0;j<4;j++){
      const x=6.8*j
      strip(b,x,111,.157,71-j*12,j===0||j===3?.429:.342,j%2?azur:teal)
      strip(b,x+.132,111,.049,39-j*8,.32,azur)
    }
  })
}

// A mobile in the gallery windows. Each folded paper fish hangs from
// a single thread, with the fins set just off the glass.
const paper=color=>({kind:'paper',color,glow:-.88})
const sky=paper(0x2ce7ef),cream=paper(0xffdf97),melon=paper(0xf23c64)
function mobile(b,x,y,size) {
  const lean=.197*Math.sin(x*11.7)
  const at=(u,v,d=.166)=>[x+u*size,y+(v+lean*u)*size,d]
  const nose=at(.54,.02),back=at(-.38,0),ridge=at(-.04,.05,.213)
  const crown=at(.06,.31),fin=at(-.12,-.27)
  strip(b,crown[0],crown[1],.013,-15.8-crown[1],.16,metal)
  b.tri(back,ridge,crown,sky)
  b.tri(ridge,nose,crown,cream)
  b.tri(back,fin,ridge,jade)
  b.tri(ridge,fin,nose,melon)
  b.tri(back,at(-.78,.31),at(-.65,-.22),azur)
  b.tri(back,at(-.71,.12),at(-.65,-.18),sky)
  strip(b,x+.247*size,at(.247,.044)[1],.063*size,.066*size,.216,metal)
}

export function exchange(front,ctx) {
  for(let j=0;j<4;j++)current(front,j)
  skirting(front)
  crest(front)
  // Drop the gallery's name down to the two-storey lintel, keeping
  // the original bronze Exchange letters and doors behind the marquise.
  const a=front(148,170,-Math.PI/2), f=front(148,170)
  f.draw(378,b=>fascia(b,6.9,-13.68,13.88,7.53,.285,jade,teal))
  f.art(6.9,-13.51,13.53,7.2,.306,bill.tide,1.35)
  a.draw(274,b=>fascia(b,-5.26,-12.37,10.74,3.22,.296,jade,azur))
  a.art(-5.26,-12.23,10.45,2.94,.314,bill.after,1.4)
  a.draw(266,b=>{
    for(const [u,w] of [[-10.032,19.9],[-36,24.46]]){
      b.box(u,-6.13,.185,w,.6,.32,metal)
      strip(b,u,-6.34,w,.104,.36,dusk)
      strip(b,u,-5.915,w,.096,.36,teal)
      strip(b,u,-15.78,w,.117,1.259,teal)
    }
    for(const u of [-46.74,-34.64,-14.43,-2.23]){
      strip(b,u,-14.75,.172,8.328,.269,azur)
      strip(b,u+.22,-14.75,.059,8.328,.277,teal)
    }
    strip(b,-24.5,-14.843,6.18,.081,1.457,pearl)
    // Escapement lights behind the glass below the blue tracer.
    for(let i=0;i<11;i++){
      const u=-24.6+4.0727*(i-5)
      const w=i%3?1.64:2.25
      strip(b,u,-10.89,w,.092,.182,i%3?azur:teal)
      strip(b,u,-14.58,w,.075,.235,i%4?azur:rose)
      if(i%4===2)tube(b,u-.91,-11.34,u+.91,-11.79,.057,.189,dusk)
    }
  })
  a.draw(114,b=>{
    for(let j=1;j<14;j++){
      const u=(j-7)*48.1/14-24.5
      if(Math.abs(u+24.5)<3.8)continue
      strip(b,u,-18.71,.058,2.821,.302,j%4?teal:dusk)
    }
    for(let j=-6;j<=6;j++) {
      b.box(-24.5+j*.433,-15.72,1.367,.192,.08,.12,j%2?azur:teal)
    }
  })
  f.draw(268,b=>{
    for(const [y,light] of [[-5.97,teal],[-5.72,azur]]){
      strip(b,11.5,y,23.5,.105,.363,light)
    }
    for(const x of [14.6,14.93,15.26]){
      strip(b,x,-14.7,.148,8.6,.278,x===14.93?teal:azur)
    }
    strip(b,10.4,-15.785,20.33,.118,1.254,azur)
  })
  f.draw(73,b=>{
    for(let j=0;j<4;j++){
      const u=(j+.5)*29.1/9+.45
      mobile(b,u-.36,-17.22+.36*Math.sin(j*2.1),1.16+.21*Math.cos(j*2.1))
      if(j!==2)mobile(b,u+.66,-17.66+.29*Math.sin(j*2.3),.63)
    }
  })
  a.draw(71,b=>{
    for(const [i,r] of [[2,.73],[3,1.31],[4,.85],[11,1.04],[12,.69]]){
      mobile(b,(i-6.5)*48.1/14-24.5,-17.22+.37*Math.sin(i+.34),r)
    }
  })
  // Low pools on the masonry, staggered cool shafts above the corner.
  for(const [x,y,z,r,c,p] of [
    [148,-9,168,22,0x0bcaff,1.24],[146.5,-11,147,20,0x4548ff,1.12],
    [146.5,-9,127,16,0x1b9cff,.88],[148,4,158,23,0x11b9ff,1.05],
    [149,12,135,18,0xbf1aef,.66],[151,19,167,24,0x01dce8,1.21],
    [150,38,159,24,0x298fff,1.23],[152,57,165,23,0x10dbea,.96],
    [151,78,156,27,0x1485ff,1.1],[155,100,161,26,0x1dcddd,.89],
    [155,127,163,33,0x2461ed,.89],[155,158,162,36,0x135dde,.71]
  ])ctx.glow?.(x,y,z,r,c,p)
  ctx.light?.(146.2,-13.5,146,10,0x54ddff,.61)
  ctx.light?.(146,-10,163.8,12,0x05c9ff,.85)
  ctx.light?.(151,-7,171.85,12,0x1683ff,.7)
}
