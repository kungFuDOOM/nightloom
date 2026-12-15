import {
  ink, blue, mulberry, rose, brass, copper, buff, pearl, teal, amber, gold,
  floor, panel, pair
} from './summit/trim.js'

const pier=9.62, flank=16.64, lintel=29.79
const spring=-13.563

// This hall has three runs of bays, carried up from the cuts in the
// lobby stone to meet the octagonal tower across the terrace at y=34.
function panes(kit,f) {
  function section(left,right,base,top,style,cols,rows,color,fill){
    const u=(left+right)*.5
    kit.wall({
      x:f.x+u*f.nz,z:f.z-u*f.nx,yaw:f.yaw,width:right-left,
      type:style,color,seed:f.seed+Math.round(31*(left+40)+base),
      key:f.r.key,base,top,cols,rows,xFill:fill,yFill:style==='glass'?.907:.773
    })
  }
  const w=f.width*.5
  section(-pier,pier,-14.25,lintel,'glass',8,11,0x563651,.937)
  for(const s of [-1,1]){
    section(s<0?-flank:pier,s<0?-pier:flank,-14.25,lintel,'deco',3,12,0xb36866,.72)
    section(s<0?-w:flank,s<0?-flank:w,-14.25,lintel,'deco',4,12,0xd1886e,.63)
  }
  // Close the strip behind the upper grille.
  section(-w,w,lintel,34,'deco',1,1,0x614051,0.01)
}

function flute(b,x,y,top,w,lit,shade,z=.227) {
  b.quad([x-w,y,.073],[x,y,z],[x,top,z],[x-w,top,.073],lit)
  b.quad([x,y,z],[x+w,y,.073],[x+w,top,.073],[x,top,z],shade)
}

// Stepped bronze wings flanking a faceted jewel in the clerestory.
// The ring beneath it continues the sunburst of the entry canopy.
function crest(b) {
  b.push(0,spring+1.906,0)
  pair(b,()=>{
    b.quad([.28,-1.621,.136],[3.373,-1.621,.136],[5.281,1.437,.136],[.28,1.437,.136],blue)
    for(let i=0;i<4;i++){
      const y=1.152-i*.616,left=.842+i*.092,right=5.252-i*.416
      b.quad([left,y-.341,.153],[right-.493,y-.341,.153],
        [right,y+.117,.153],[left,y+.117,.153],i===1?teal:copper)
      b.quad([left,y-.238,.175],[right-.375,y-.238,.175],
        [right-.24,y-.111,.175],[left,y-.111,.175],i===1?buff:gold)
    }
    b.quad([0,-1.93,.2],[1.921,-.12,.2],[1.832,.257,.208],[0,2.116,.2],brass)
    b.tri([0,-1.638,.22],[1.513,.056,.22],[0,1.822,.22],ink)
    b.tri([0,-1.471,.242],[.302,-.042,.234],[0,.439,.239],amber)
    b.tri([0,.161,.251],[.354,.009,.237],[0,1.611,.251],gold)
    b.tri([0,.131,.254],[.258,-.193,.247],[1.32,.078,.247],brass)
    b.tri([.323,.281,.236],[.805,.815,.23],[.413,.166,.236],teal)
    b.tri([.33,-.253,.239],[.511,-.213,.239],[.738,-.789,.237],rose)
  })
  b.pop()
}

function detail(kit,f) {
  const w=f.width*.5
  kit.face(f,Infinity,b=>{
    panel(b,-w,-14.437,w,-13.773,.132,mulberry)
    panel(b,-w,lintel-.416,w,33.936,.096,blue)
    panel(b,-w,lintel-.303,w,lintel+.216,.198,copper)
    panel(b,-w,33.049,w,33.911,.187,rose)
    panel(b,-w,33.46,w,33.723,.213,buff)
    panel(b,-pier,spring-.181,pier,spring+.059,.154,brass)
    pair(b,()=>{
      // The stone is folded over a central strip of copper. Above the
      // mezzanine its crest lines up with the legs of the great arch.
      flute(b,pier,-14.25,34,.826,pearl,copper)
      flute(b,flank,-14.25,34,.562,buff,copper)
      flute(b,w-.48,-14.25,34,.473,rose,mulberry)
      for(let j=1;j<4;j++) {
        const x=pier*j*.25
        flute(b,x,spring,lintel,.115,rose,blue,.139)
        panel(b,x-.084,lintel-.49,x+.081,33.7,.219,brass)
      }
      const a=w-1.27
      b.quad([a-1.548,-14.25,.152],[a,-14.25,.153],
        [flank+.509,-5,.141],[flank+.28,-6.079,.14],rose)
      b.tri([a,-14.24,.179],[a,-3,.141],[flank+.46,-3,.144],mulberry)
    })
    crest(b)
  })
  kit.face(f,256,b=>{
    panel(b,-w+.29,-14.226,w-.29,-13.966,.206,rose)
    panel(b,-w+.21,lintel-.433,w-.21,lintel-.344,.234,gold)
    panel(b,-w+.61,lintel+.518,w-.61,32.741,.114,ink)
    for(let j=0;j<6;j++) {
      const y=lintel+.65+j*.335
      panel(b,-w+.73,y,w-.73,y+.177,.148,j===5?teal:mulberry)
    }
    for(let j=-9;j<=9;j++){
      const x=j*2.68
      panel(b,x-.074,lintel+.362,x+.074,32.998,.192,copper)
    }
    pair(b,()=>{
      for(const x of [pier,flank]) {
        panel(b,x-.099,-14.41,x+.099,33.912,.252,brass)
        panel(b,x-.411,-14.183,x+.41,-9.581,.244,blue)
        b.tri([x-.42,-9.62,.25],[x+.42,-9.62,.25],[x,-6.148,.251],brass)
        for(let j=0;j<4;j++)panel(b,x-.28,-13.571+j*.846,x+.274,-13.224+j*.846,.273,gold)
        // The end of each pilaster is picked out on the attic.
        b.tri([x-.549,32.921,.273],[x,26.143,.241],[x+.544,32.921,.273],rose)
        b.tri([x-.247,32.921,.284],[x,28.435,.27],[x+.247,32.921,.284],brass)
      }
      for(let j=1;j<=3;j++) {
        const x=flank+j*(w-flank)*.25
        flute(b,x,-13.88,lintel,.193,buff,copper,.182)
      }
      for(let j=1;j<3;j++){
        const x=pier+j*(flank-pier)/3
        panel(b,x-.081,-13.79,x+.081,lintel-.421,.117,brass)
      }
      const x=w-1.264
      for(let i=0;i<6;i++){
        const y=-12.159+i*.911
        b.tri([x-.371-i*.411,y,.199],[x-.152,y-.036,.119],[x-.152,y+.323,.207],brass)
      }
      for(let j=1;j<4;j++){
        const c=pier*j*.25
        b.tri([c-.39,lintel-.38,.169],[c,lintel-3.69-.714*j,.185],[c+.39,lintel-.38,.166],copper)
      }
    })
    panel(b,-4.4,spring-.264,4.4,spring+.079,.252,copper)
    panel(b,-4.01,spring-.123,4.01,spring+.046,.27,gold)
  })
  kit.face(f,83,b=>{
    pair(b,()=>{
      for(let j=1;j<=4;j++){
        const x=flank+(j-.5)*(w-flank)*.25
        for(let i=0;i<4;i++){
          const h=-14.25+(lintel+14.25)*(i*3+1)/12
          panel(b,x-.962,h-.119,x+.962,h+.131,.162,rose)
          panel(b,x-.776,h+.111,x+.776,h+.168,.181,buff)
          b.tri([x-.22,h,.177],[x,h-.362,.193],[x+.22,h,.177],brass)
        }
      }
      const a=6.736
      for(let j=0;j<7;j++){
        const x=a+(j-3)*.502
        const y=spring+1.289+.27*(3-Math.abs(j-3))
        panel(b,x-.112,spring-.134,x+.112,y,.169,teal)
        panel(b,x-.058,spring+.177,x+.058,y-.27,.181,gold)
      }
    })
  })
}

// Inlaid sunrays in the four open corners and a narrow band of mosaic
// by the parapet. The keep-clear strip next to the doors stays level.
function mosaic(kit,r) {
  kit.draw(219,b=>{
    b.push(r.x,r.top,r.z)
    for(let j=0;j<4;j++){
      b.push(0,0,0,j*Math.PI*.5)
      const w=(j%2?r.d:r.w)*.5,d=(j%2?r.w:r.d)*.5
      floor(b,-w+.411,d-1.04,w-.411,d-.438,.023,mulberry)
      floor(b,-w+.882,d-.967,w-.971,d-.866,.041,brass)
      floor(b,-2.221,24.043,2.221,d-1.079,.029,blue)
      for(const s of [-1,1])floor(b,1.876*s-.039,24.093,1.876*s+.039,d-1.101,.049,rose)
      const x=w-4.25,z=d-4.25
      const point=(a,r,y)=>[x+Math.cos(a)*r,y,z-Math.sin(a)*r]
      for(let i=0;i<18;i++){
        const a=i*Math.PI/9,h=Math.PI/9
        const p=point(a,2.464,.036),q=point(a+h,2.464,.036)
        b.tri([x,.034,z],p,q,i%2?blue:mulberry)
        b.tri(point(a+.056,2.237,.061),point(a+h-.055,2.237,.061),
          point(a+h*.5,.426,.06),i%2?copper:brass)
      }
      b.pop()
    }
    b.pop()
  })
  kit.draw(104,b=>{
    for(const f of r.faces){
      b.push(f.x,r.top,f.z,f.yaw)
      for(let j=-13;j<=13;j++){
        const a=j*1.83
        floor(b,a-.214,-.839,a+.214,-.576,.064,j%2?teal:rose)
      }
      pair(b,()=>{
        for(let j=0;j<8;j++)floor(b,2.86+j*.151,-1.925,2.921+j*.151,-1.31,.033,ink)
        floor(b,2.752,-2.045,4.089,-1.91,.038,copper)
      })
      b.pop()
    }
  })
}

export function portico(kit,r) {
  for(const f of r.faces) {
    panes(kit,f)
    detail(kit,f)
  }
  mosaic(kit,r)
}
