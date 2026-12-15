import { panel, tile, ink, iron, gold, brass, lamp, verdigris } from './stone.js'
import { bill } from './veranda.js'

const pine={kind:'wood',color:0xa06f52}
const paper={kind:'paper',color:0xdcc09c}
const blue={kind:'paint',color:0x224d61}
const red={kind:'paint',color:0xc54a38}
const yellow={kind:'paint',color:0xefac43}
const pigment=[blue,red,yellow,ink]

// Painted on the transom in two passes. The cream impression sits
// just out of register with the scarlet ink beneath.
const bowl=[[-.247,-.49],[-.247,.417],[.11,.417],[.242,.32],[.259,.171],[.201,.065],[.079,.009],[-.244,.009]]
const curl=[[.261,.241],[.2,.365],[.102,.426],[-.092,.426],[-.212,.359],[-.258,.217],[-.18,.09],
  [.18,-.09],[.258,-.217],[.212,-.359],[.092,-.426],[-.102,-.426],[-.2,-.365],[-.261,-.241]]
const alphabet=[
  [bowl],[bowl,[[.023,.023],[.283,-.483]]],
  [[[.257,.417],[-.228,.417],[-.228,-.417],[.257,-.417]],[[-.218,0],[.18,0]]],
  [curl],[curl]
]

function letter(b,x,path) {
  const edge=path.slice(1).map(([u,v],j)=>{
    const a=u-path[j][0], c=v-path[j][1], n=Math.hypot(a,c)
    return [-c/n,a/n]
  })
  for(const s of [0,1]) {
    let left,right
    for(let i=0;i<path.length;i++) {
      const [u,v]=path[i], [p,q]=edge[i-1]??edge[0], [m,n]=edge[i]??edge[i-1]
      const w=.097/(1+p*m+q*n)
      const point=k=>[x+u+.126*v+(p+m)*w*k+.047*s,3.845+v+(n+q)*w*k-.056*s,.73-.033*s]
      const a=point(-1), c=point(1)
      if(i) b.quad(left,a,c,right,s?red:paper)
      left=a
      right=c
    }
  }
}

function doors(t,x,y,z) {
  const {b,ctx}=t
  ctx.box(x,y+1.744,z-.255,5.82,3.33,.528)
  ctx.box(x,y+3.815,z-.348,6.3,1.44,.632)
  b.push(x,y,z,Math.PI)
  b.box(0,1.74,.218,5.82,3.35,.43,blue)
  for(const s of [-1,1]) {
    const u=s*1.392
    b.box(u,1.691,.452,2.72,3.188,.118,verdigris)
    panel(b,u,.226,.523,2.474,1.28,blue)
    for(let j=-1;j<=1;j++) {
      panel(b,u+j*.788,1.614,.54,.716,1.47,ink)
      for(const k of [0,1]) panel(b,u+j*.788,1.661+k*.706,.551,.61,.604,
        {kind:'glass',color:s===1?0xe08b4b:0x866885,glow:s===1?.62:.19})
      panel(b,u+j*.788,.299,.544,.74,1.126,iron)
    }
    panel(b,s*.279,.905,.579,.108,.792,gold)
  }
  b.box(0,3.814,.34,6.28,1.452,.62,blue)
  for(const s of [-1,1]) {
    b.box(0,3.814+s*.688,.47,6.353,.092,.46,brass)
    panel(b,s*2.71,3.271,.669,.111,1.08,lamp)
  }
  for(const [i,glyph] of alphabet.entries()) for(const path of glyph) letter(b,(i-2)*.975,path)
  b.pop()
}

function delivery(t,x,y,z,count) {
  const {b,ctx}=t
  ctx.box(x,y+.078+.213*count,z,1.542,.155+.426*count,1.079)
  b.push(x,y,z)
  tile(b,0,.065,0,1.92,1.312,ink)
  b.box(0,.126,0,1.541,.157,1.087,pine)
  for(let j=0;j<count;j++) {
    const h=.407+j*.426
    b.box(0,h,0,1.395,.416,1.037,j%2?pine:paper)
    b.box(0,h+.126,0,1.411,.087,1.054,pigment[(count+j)%4])
  }
  for(const s of [-1,1]) b.box(s*.436,.186+.213*count,0,.07,.426*count+.051,1.069,blue)
  b.pop()
}

function proofs(t,x,y,z) {
  const {b,ctx}=t
  for(const s of [-1,1]) ctx.box(x+s*1.687,y+.268,z,.148,.459,.241)
  ctx.box(x,y+1.782,z-.012,3.731,2.61,.285)
  b.push(x,y,z,Math.PI)
  for(const s of [-1,1]) {
    b.box(1.687*s,1.57,0,.148,3.06,.241,blue)
    b.box(0,1.763+1.223*s,0,3.7,.141,.26,pine)
  }
  b.box(0,1.77,0,3.46,2.396,.126,ink)
  for(const s of [-1,1]) {
    bill(b,.805*s,.659,.071,s===1)
    b.box(.805*s,2.91,.133,.274,.138,.093,brass)
  }
  b.pop()
}

export function press(t,{loft:y}) {
  const {b}=t
  doors(t,-9.141,y,155.335)
  proofs(t,8.477,y,153.724)
  delivery(t,-12.936,y,152.353,3)
  delivery(t,-11.232,y,152.353,1)
  delivery(t,9.38,y,151.749,2)
  for(const x of [-5.427,6.799]) {
    tile(b,x,y+.057,152.37,.129,5.488,yellow)
    tile(b,x+.16,y+.059,152.37,.041,5.488,ink)
  }
  // A stencilled roller line wraps the loading apron. It leaves a broad
  // clear crossing under the bridge between the two groups of freight.
  for(let i=0;i<23;i++) {
    const x=-13.449+i
    b.quad([x-.45,y+.054,150.557],[x-.097,y+.054,150.557],
      [x+.351,y+.054,149.829],[x,y+.054,149.829],i%2?0xb4753e:yellow)
  }
  tile(b,.09,y+.046,152.96,8.06,1.34,paper)
  for(let i=0;i<4;i++) for(let j=0;j<6;j++) {
    const x=-3.631+i*1.958+j*.307
    const d=1.11-.178*j
    tile(b,x,y+.057,152.407+d*.5,.298,d,pigment[i])
  }
  t.cut()
}
