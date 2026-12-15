import {batten,brass,chalk,coat,deck,door,iron,lamp,lead,ledges,mould,pane,patina,pier,plane,rails,shade,sides,sill,solid,wall} from './craft.js'

const pearl=coat(0xe3c196,'ceramic'), ochre=coat(0xb8835d,'stone')
const clay=coat(0x904957,'brick'), ink=coat(0x392f42,'iron')
const rose=coat(0x925260,'iron'), panel=coat(0x65364e,'ceramic'), tin=coat(0x785361,'zinc')
const seam=coat(0xf6b857,'zinc')
const low=-14.78,floor=3.287,terrace=low+floor*17,sewing=terrace+floor*3,light=sewing+floor
const step=3.569,mid=step*3+.459

// The scalloped stitch is repeated at each window and again in the abacus
// of each pier. The quieter lower part was laid in dark glazed brick.
function stitch(b,x,y,w,h,z,paint) {
  const l=x-w*.5,r=x+w*.5
  b.quad([l,y+h,z],[x,y,z],[x,y+h*.371,z],[l,y+h*1.37,z],paint)
  b.quad([x,y,z],[r,y+h,z],[r,y+h*1.37,z],[x,y+h*.371,z],paint)
}

function atelier(d,i,w,near) {
  const {b}=d
  const apron=ledges(b,near)
  wall(d,w,-19.27,terrace,clay)
  mould(b,w,low,[[-.227,0],[-.209,.361,ink],[.044,.478,brass],[.181,.426,ochre],[.19,0,chalk]])
  mould(b,w,low+floor*3,[[-.177,0],[-.146,.302,shade],[.023,.329,ochre],[.108,0,brass]])
  const business=i===2||i===1
  for(let j=-2;j<=2;j++) {
    const x=step*j,edge=Math.abs(j)===2
    const bottom=i===3&&j>0?7:0
    const w=step-(edge?.82:.59),top=terrace-(edge?.375:.28)
    plane(b,x,low,w+.231,top-low,.071,edge?panel:ink)
    for(let k=bottom;k<17;k++) {
      const y=low+k*floor,studio=(j===1||j===0)&&(k===5||k===15||i===1&&k===12)
      if(edge) {
        for(const s of [-1,1])pane(d,x+w*.246*s,y+.584,w*.469,2.307,'home',.135)
      } else pane(d,x,y+.516,w,2.426,'steel',.135,studio?'bright':undefined)
      apron(x,y+.507,w+.153,.291,rose,ochre,.171)
      if(k%4===3||k===16||k===0)stitch(b,x,y-.181,w*.81,.33,.141,k===16?brass:tin)
      if(business && (j*5+k)%8===0)near(b=>{
        // Striped sun blinds over windows in the cutting rooms.
        const span=w*.891
        const p=t=>x+span*t
        for(let k=-3;k<3;k++) {
          const l=p(k/6),r=p((k+1)/6)
          b.quad([l,y+2.26,.582],[r,y+2.26,.582],[r,y+2.916,.132],[l,y+2.916,.132],k%2?pearl:rose)
        }
        b.box(x,y+2.208,.572,span+.058,.124,.067,rose)
        for(const s of [-1,1])b.beam([x+s*span*.486,y+1.92,.075],[x+s*span*.486,y+2.257,.563],.036,.049,ink)
      })
    }
  }
  for(let j=-2.5;j<=2.5;j++) {
    const x=step*j,end=Math.abs(j)>2,w=end?.773:.438,t=terrace+(end?.092:.631)
    pier(b,x,low,w,t-low,.417,ochre,shade)
    pier(b,x,low+floor*3,w*.536,t-low-floor*3,.516,pearl,ochre)
    plane(b,x,low+.659,.125,t-low-.776,.545,brass)
    b.box(x,t-.073,.277,w+.223,.725,.629,pearl)
    b.box(x,t+.29,.296,w+.276,.121,.739,brass)
    stitch(b,x,t-.251,w*.867,.31,.604,rose)
    if(!end) {
      b.box(x,low+1.409,.193,.256,1.893,.701,ink)
      plane(b,x,low+.576,.167,1.589,.584,lamp)
    }
  }
  mould(b,w,terrace,[[-.648,0],[-.608,.345,shade],[-.321,.361,rose],[-.262,.526,ochre],
    [-.12,.528,pearl],[.062,.151,ochre],[.332,.151,panel],[.343,.262,brass],
    [.463,.262,brass],[.478,-.267,chalk],[.281,-.267,iron],[.28,-.211,iron],[-.031,-.211,clay]])
}

function upper(d,i,w,near,block) {
  const {b}=d
  wall(d,w,terrace,sewing,clay)
  for(let j=-1;j<=1;j++) {
    const x=j*step
    plane(b,x,terrace+.076,step-.417,sewing-terrace-.231,.05,ink)
    for(let k=0;k<3;k++) {
      const y=terrace+k*floor
      if(j===-1 && k===0 && i%2===0)door(b,x,y,rose)
      else {
        pane(d,x,y+.432,2.842,2.484,'steel',.128,k!==1&&j===0?'bright':undefined)
        sill(b,x,y+.423,2.965,.276,tin,brass)
      }
      stitch(b,x,y+2.959,2.641,.302,.118,ochre)
    }
  }
  for(let j=-1.5;j<=1.5;j++) {
    const x=j*step,c=sewing+(Math.abs(j)>1?.322:1.038)
    pier(b,x,terrace,.408,c-terrace,.34,ochre,shade)
    pier(b,x,terrace,.184,c-terrace+.135,.477,pearl)
    b.box(x,c,.144,.553,.219,.774,brass)
    b.box(x,c-.888,.427,.224,1.37,.219,lamp)
  }
  mould(b,w,sewing,[[-.287,0],[-.24,.155,rose],[.268,.195,ochre],[.285,.311,brass],
    [.412,.324,pearl],[.419,-.216,brass],[.344,-.216,rose],[-.009,-.159,rose]])
  block(0,sewing,-.079,w,.389,.245,{grip:false,tag:'parapet'})
  near(b=>rails(b,0,sewing+.327,-.199,w-.09,.613,iron,.81))
}

// Clerestory for the pattern loft. Four stepped fans lift the ridges of
// the leaded roof, with pressed-brass battens between the glazed facets.
function lantern(d) {
  const {b}=d,w=7.34,half=w*.5,peak=58.67
  sides(d,(i,w)=>{
    plane(b,0,sewing,w,light-sewing,0,panel)
    for(let j=-1;j<=1;j++)pane(d,j*2.334,sewing+.352,2.146,2.615,'steel',.084,j===0?'bright':'soft')
    for(let j=-1.5;j<=1.5;j++)pier(b,j*2.334,sewing,.196,light-sewing,.211,ochre)
    mould(b,w,light,[[-.239,0],[-.217,.169,iron],[-.076,.259,seam],[.091,.244,brass],[.11,0,ochre]])
    const p=(t,x,y)=>[x*(1-t),y,-half*t]
    const ring=[[0,light+.085],[.144,light+.62],[.569,peak-1.065],[.895,peak]]
    for(let k=0;k<3;k++) {
      const [v,y]=ring[k],[u,h]=ring[k+1]
      for(let j=-3;j<3;j++) {
        const a=j*w/6,c=(j+1)*w/6
        b.quad(p(v,a,y),p(v,c,y),p(u,c,h),p(u,a,h),j%2?rose:tin)
        batten(b,p(v,a,y),p(u,a,h),j===0?.077:.046,brass)
      }
    }
    // Graduated blades over the central triplet of windows.
    for(let j=-2;j<=2;j++) {
      const x=j*.479,t=light+1.325-Math.abs(j)*.423
      pier(b,x,light-.337,.39,t-light+.337,.265,pearl,ochre)
      b.box(x,t,.131,.397,.11,.291,brass)
      plane(b,x,light-.198,.157,t-light+.079,.284,rose)
    }
  },w,w)
  b.rod([0,peak-.097,0],[0,peak+.108,0],.67,brass,8,.52)
  b.rod([0,peak+.098,0],[0,61.847,0],.291,brass,8,.055)
  b.sphere(0,61.839,0,.162,.162,.162,lamp,6,3)
  solid(d,0,sewing,0,w,light-sewing+.357,w)
  let h=light+.357
  for(const [y,width] of [[light+.81,6.288],[light+1.396,5.502],[light+1.926,4.488],
    [peak-1.105,3.447],[peak-.677,2.711],[peak-.326,1.864],[peak,1.186]]) {
    solid(d,0,h,0,width,y-h,width)
    h=y
  }
  solid(d,0,peak,0,.412,62-peak,.412)
}

function sewingBreak(d) {
  const {b,r}=d
  // Fabric sample lines strung above the lunch landing. Swatches are
  // paired by stock color, each one catching a different amount of wind.
  for(const z of [-7.399,7.389]) {
    const color=[rose,pearl,patina,coat(0xe98850,'cloth'),coat(0xe5bdab,'cloth')]
    const x=z>0?-2.267:3.467,y=terrace+2.006
    const sag=u=>y-.21*(1-Math.abs(u-x)/3.882)
    for(const s of [-1,1]) {
      const u=x+s*3.882
      b.box(u,y-1.01,z,.087,2.172,.091,lead)
      b.box(u,terrace+.133,z,.304,.266,.319,shade)
      solid(d,u,terrace,z,.131,2.083,.137,{grip:false,tag:'pole'})
      b.beam([u,y,z],[x,y-.21,z],.033,.034,iron)
    }
    for(let i=-4;i<=4;i++) {
      if(i===0||z<0&&i===3)continue
      const u=x+i*.769,h=sag(u),hem=h-.473-d.rand()*.596
      const a=[u-.278,sag(u-.278),z],c=[u+.278,sag(u+.278),z]
      const l=[u-.136,hem,z+.083],r=[u+.402,hem+.109,z+.163]
      const p=color[(i+7+(z>0?2:0))%5]
      b.quad(l,r,c,a,p)
      b.quad(a,c,r,l,p)
      b.quad([a[0],a[1]-.11,z+.031],[c[0],c[1]-.11,z+.031],
        [c[0],c[1]-.066,z+.031],[a[0],a[1]-.066,z+.031],ink)
      for(const s of [-1,1]) {
        const clip=u+.195*s,t=sag(clip)
        plane(b,clip,t-.087,.038,.152,z+.048,ochre)
        b.quad([clip+.019,t-.087,z-.018],[clip-.019,t-.087,z-.018],
          [clip-.019,t+.065,z-.018],[clip+.019,t+.065,z-.018],ochre)
      }
    }
  }
  for(const side of [-1,1]) {
    const x=side*7.414,z=side*1.213
    b.box(x,terrace+.74,z,1.297,.125,2.803,coat(0xb87552,'wood'))
    for(const s of [-1,1]) {
      b.box(x,terrace+.373,z+s*.961,1.011,.746,.156,lead)
      b.box(x+s*.81,terrace+.45,z,.391,.089,2.82,ochre)
      b.box(x,terrace+.288,z+s*.961,1.853,.275,.201,tin)
    }
    solid(d,x,terrace,z,1.981,.797,2.778,{grip:false,tag:'table'})
    d.kit.detail(b=>{
      // Two pattern boards and a half-unrolled bolt left out to compare
      // swatches under natural light. A different cut is pinned at each end.
      b.push(x,terrace+.805,z)
      for(const j of [-1,0,1])b.box(j*.334,.011,0,.014,.014,2.803,tin)
      for(const [i,hue] of [pearl,rose,patina].entries()) {
        const u=.372-i*.322,v=.642+side*.09*i
        b.box(u,.032,v,.275,.033,.536,hue,i*.16*side)
      }
      b.box(.031,.033,-.469,.865,.05,.946,coat(0xead8bd,'paper'),.057)
      for(const j of [-1,0,1])b.box(j*.223,.064,-.476,.069,.007,.643,ochre,.059)
      b.rod([-.529,.106,-1.056],[.552,.106,-1.056],.106,side>0?rose:patina,7)
      b.pop()
    })
  }
  for(const side of [-1,1]) {
    const coping={tag:'parapet',grip:false}
    solid(d,0,terrace,side*(r.d/2-.079),r.w,.471,.293,coping)
    solid(d,side*(r.w/2-.082),terrace,0,.291,.471,r.d,coping)
  }
}

export function lace(d) {
  const {r}=d
  solid(d,0,-19.27,0,r.w,terrace+19.27,r.d)
  sides(d,(...args)=>atelier(d,...args))
  deck(d,terrace)
  solid(d,0,terrace,0,mid,sewing-terrace,mid)
  sides(d,(...args)=>upper(d,...args),mid,mid)
  deck(d,sewing,mid,mid)
  lantern(d)
  sewingBreak(d)
}
