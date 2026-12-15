import { panel } from './relief.js'
import { rng } from '../batch.js'

const steel=(color,glow=0)=>({kind:'iron',color,glow})
const ink=steel(0x30283d), blue=steel(0x4d5369), grey=steel(0x82848a)
const copper=steel(0xa76349), brass=steel(0xbf895c), lamp=steel(0xffab6a,-1.1)
const wood=color=>({kind:'wood',color})
const weather=wood(0x89615b), slats=wood(0xb27d5c)

function tile(b,x,z,w,d,y,m){
  const u=x-w*.5,v=x+w*.5,a=z-d*.5,c=z+d*.5
  b.quad([u,y,c],[v,y,c],[v,y,a],[u,y,a],m)
}

function airHandler(b,w,d,h,trim){
  b.box(0,.114,0,w-.049,.228,d-.042,blue)
  b.box(0,.5*h+.088,0,w,h-.179,d,trim)
  b.box(0,h-.035,0,w+.118,.122,d+.071,grey)
  panel(b,0,.294,d*.5+.051,w-.21,h-.477,ink)
  panel(b,-.375*w,.288,d*.5+.089,w*.177,h-.465,grey)
  panel(b,-.372*w,h-.367,d*.5+.107,.171,.082,lamp)
  for(let j=0;j<4;j++)panel(b,w*.095,.38+j*(h-.59)*.25,d*.5+.095,w*.667,.049,grey)
  // Two worn inspection covers with side clasps and a small brass valve.
  for(const s of [-1,1]){
    tile(b,s*w*.24,0,w*.413,d*.827,h+.039,blue)
    tile(b,s*w*.24,0,w*.361,d*.758,h+.056,ink)
    for(let j=-3;j<=3;j++)tile(b,s*w*.24,j*d*.097,w*.361,.042,h+.075,grey)
  }
  b.box(w*.481,.438,-d*.65,.138,.139,d*.473,copper)
  b.box(w*.482,.437,-d*.836,.226,.193,.118,brass)
}

function planted(b,w,d,h,trim,seed){
  const random=rng(seed+1183)
  b.box(0,.046,0,w-.195,.092,d-.091,ink)
  b.box(0,h*.536,0,w-.047,h-.093,d-.047,trim)
  b.box(0,h-.074,0,w,.147,d,weather)
  panel(b,0,.164,d*.5+.038,w-.122,.049,brass)
  tile(b,0,0,w-.12,d-.12,h+.021,ink)
  for(let j=0;j<18;j++){
    const x=(random()-.5)*(w-.329),z=(random()-.5)*(d-.279)
    const y=h+.154+random()*.308
    const leaf={kind:'leaf',color:[0x526963,0x758459,0x455e59,0x7a8855][j%4]}
    const side=(random()-.5)*.153
    b.tri([x-.085,h,z-.065],[x+.103,h,z+.086],[x+side,y,z+.136],leaf)
    b.tri([x,h,z+.079],[x-.119,h,z-.127],[x-side,y,z+.165],leaf)
    if(j%4===1)b.tri([x-.075,y-.068,z+.168],[x+.066,y-.079,z+.15],[x,y+.056,z+.174],
      {kind:'leaf',color:seed%3===2?0xd57977:0xe1b876})
  }
}

// A machine bay or small sitting place at the staff entrance. The widest
// ledges have a generous apron of timber or flagged stone. Keep the door
// centre and the continuous running lane by the outside parapet clear.
export function terrace(kit,f,door) {
  const {r,width,terrace:room,seed}=f
  if(!room||room<3.23||!isFinite(room))return
  const {palette:p,base}=r
  const industrial=r.type==='mill'||r.type==='glass'||r.type==='office'
  const stone=industrial?blue:weather,bright=industrial?grey:slats
  const apron=Math.min(room-1.06,5.34),n=Math.floor(apron/.473)
  const w=Math.min(width*.53,room>8?8.86:5.33)
  kit.face(f,124,b=>{
    for(let i=0;i<n;i++){
      const v=.246+(i+.48)*apron/n
      const s=(i+seed)%3
      tile(b,door,v,w,apron/n-.024,base+.028,s===0?stone:s===1?bright:p.base)
    }
    tile(b,door,.579,1.96,.839,base+.049,ink)
    for(let i=0;i<4;i++)tile(b,door,.35+i*.159,1.701,.04,base+.073,bright)
    for(const s of [-1,1])tile(b,door+s*(w*.5-.122),.205+apron*.5,.089,apron,base+.062,brass)
  })
  if(width<9.34||room<4.66)return
  const side=door>0?-1:1
  const u=side*width*.324, z=1.06
  const d=industrial?1.383:.873
  const span=(industrial?2.66:2.23)+seed%3*.146
  const h=industrial?1.218+seed%5*.093:.574+seed%4*.049
  function support(x,z,w,d,h){
    const {nx,nz}=f
    const a=f.x+x*nz+z*nx,c=f.z-x*nx+z*nz
    kit.ctx.solid(a,base+h*.5,c,nx?d:w,h,nx?w:d,{tag:'prop',grip:false})
    kit.ctx.contact(a,base,c,nx?d:w*.812,nx?w*.812:d,.63)
  }
  support(u,z,span,d,h)
  kit.face(f,188,b=>{
    b.push(u,base,z)
    if(industrial)airHandler(b,span,d,h,p.rail)
    else planted(b,span,d,h,p.rail,seed)
    b.pop()
  })
  if(industrial || room<6.5 || width<14.3)return
  const sx=u,sz=2.246
  const seat=span+.27
  support(sx,sz,seat,.522,.407)
  kit.face(f,126,b=>{
    b.push(sx,base,sz)
    b.box(0,.151,0,seat-.127,.302,.482,p.base)
    for(let j=-1;j<=1;j++)b.box(0,.348,j*.183,seat,.122,.158,j?slats:weather)
    for(const s of [-1,1])b.box(s*(seat*.5-.39),.236,0,.072,.36,.562,p.rail)
    b.pop()
  })
}
