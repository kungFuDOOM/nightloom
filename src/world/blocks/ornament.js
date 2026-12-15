import {courtWall} from './belts/court.js'

// One sunburst over the picture house, a pair of carved pediments and a
// low sawtooth on the line of factories. The coping underneath is continuous.
const iron={kind:'iron',color:0x4c4350}
const terracotta={kind:'ceramic',color:0x975747}
const brass={kind:'zinc',color:0xd29864}
const black={kind:'iron',color:0x372f40}
const patina={kind:'iron',color:0x52706e}

function step(b,w,p) {
  for(let i=0;i<3;i++) {
    const a=w*(1-i*.31)
    const y=.38+.326*i
    b.box(0,y+.172,-.054,a,.344,.324,p.mould)
    b.box(0,y+.291,-.072,a+.18,.097,.396,p.sand)
    b.box(0,y+.34,-.095,a+.23,.042,.442,p.lip)
    if(i!==2) for(const side of [-1,1]) {
      const x=side*(a*.5-.31)
      b.box(x,y+.104,.105,.356,.268,.061,terracotta)
      b.box(x,y+.121,.13,.25,.157,.062,p.sand)
    }
  }
}

function carved(b,w,p) {
  const drop=w*.211
  b.box(0,.51,-.042,w,.231,.434,p.rail)
  b.box(0,.623,-.075,w+.18,.071,.54,p.lip)
  for(const face of [-1,1]) {
    const a=[-w*.5,.6,.1*face],g=[w*.5,.6,.1*face],t=[0,.6+drop,.1*face]
    if(face>0) b.tri(a,g,t,p.tile)
    else b.tri(g,a,t,p.shade)
    const x=face*w*.54
    b.beam([0,.623+drop,0],[x,.6,0],.151,.381,p.sand,[0,0,1])
    b.beam([0,.707+drop,.03],[x,.68,.03],.063,.467,p.lip,[0,0,1])
    b.box(x*.68,.458,.041,.146,.391,.496,p.sand)
    b.box(x*.875,.51,.034,.342,.34,.465,p.rail)
    b.box(x*.875,.733,.062,.432,.139,.499,p.sand)
  }
  const center=.61+drop*.346
  b.rod([0,center,.097],[0,center,.192],drop*.30,p.lip,18)
  b.rod([0,center,.179],[0,center,.231],drop*.236,patina,18)
  b.rod([0,center,.218],[0,center,.266],drop*.111,brass,10)
  for(let j=-2;j<=2;j++) {
    const x=j*.226,h=.15-Math.abs(j)*.036
    b.box(x,.642+drop,.038,.145,h,.381,p.sand)
  }
}

function linear(b,w,p) {
  const spacing=w/20
  b.box(0,.562,-.08,w,.388,.345,p.sand)
  b.box(0,.752,-.05,w+.21,.088,.462,p.lip)
  for(let j=-8;j<=8;j++) {
    const x=j*spacing,h=.587+(1-Math.abs(j)/8)*.5
    b.box(x,.49+h*.5,.027,spacing*.787,h,.352,p.sand)
    b.box(x,.394+h*.5,.151,spacing*.294,h+.09,.21,brass)
  }
  for(let j=-2;j<=2;j++) {
    const h=1.42-Math.abs(j)*.356
    b.box(j*.349,1.375+h*.5,.004,.333,h,.354,p.sand)
    b.box(j*.349,1.215+h*.5,.129,.123,h+.205,.274,patina)
    b.box(j*.349,1.425+h,-.017,.373,.094,.433,p.lip)
  }
  // Ribbed brass fan. A dark recess behind the carved rays.
  const point=(t,r,z)=>[r*Math.cos(Math.PI*t/12),.452+r*Math.sin(Math.PI*t/12),z]
  for(let j=0;j<12;j++) {
    b.tri([0,.452,.293],point(j,.907,.293),point(j+1,.907,.293),iron)
    b.quad(point(j,.222,.313),point(j,.847,.31),
      point(j+.37,.847,.31),point(j+.68,.222,.313),j%2===0?p.lip:brass)
  }
  b.box(0,.49,.164,2.34,.181,.509,p.lip)
}

export function pediment(ctx,b,f) {
  const {r,width,nx,nz}=f
  const shape=r.parapet
  if (!shape || f.shared || !f.street || f.letter==='board') return
  // Keep a raceway for the escape ladder on the apartment roofs.
  if (f.escape || (r.id==='The dye works' && nx) || (r.id==='Alhambra' && nz)) return
  const span=shape==='step'?width*.675:shape==='sun'?Math.min(11.7,width*.62):Math.min(6.8,width*.5)
  b.push(0,r.top,0)
  if (shape==='step') step(b,span,r.paint)
  if (shape==='crown') carved(b,span,r.paint)
  if (shape==='sun') linear(b,span,r.paint)
  b.pop()
  const stop=(w,h)=>ctx.solid(f.x-nx*.128,r.top+h/2,f.z-nz*.128,
    nx?.256:w,h,nz?.256:w,{tag:'parapet',grip:false})
  stop(span,shape==='step'?1.01:shape==='sun'?1.24:1.063)
  stop(span*.47,shape==='step'?1.34:shape==='sun'?1.656:span*.21+.55)
  if (shape==='sun') stop(1.54,2.577)
}

function rosette(b,x,y) {
  b.rod([x,y,.028],[x,y,.12],.162,black,6)
  b.rod([x,y,.091],[x,y,.145],.054,iron,6)
  for(let j=0;j<5;j++) {
    const a=j*Math.PI*.4
    const point=(da,d)=>[x+d*Math.sin(a+da),y+d*Math.cos(a+da),.118]
    b.tri(point(.65,.127),point(0,.267),point(-.65,.127),black)
  }
}

// A hint of the original party wall each time a neighbouring roof drops.
// Tie plates, an old lightning conductor and the imprint of a removed lintel.
export function blind(b,f) {
  if (courtWall(f)) return
  const {r,width:w,shared,seed,letter}=f
  if (!shared && letter!=='wall') return
  const y=r.top
  if (shared && f.sills.length>=3 && w>10 && seed%3!==1) {
    const n=Math.max(1,Math.floor(w/3.52))
    const a=w/n
    for(let j=0;j<n;j++) {
      const x=(j-(n-1)*.5)*a
      rosette(b,x,y-.913)
      if(r.near && j%2===0) rosette(b,x,f.sills.at(-2)-.456)
    }
    if (seed%4!==0) {
      const x=(seed%2?-1:1)*(w*.5-.815)
      b.box(x,y-4.75,.149,.088,8.789,.101,black)
      b.box(x+.066,y-4.76,.188,.028,8.779,.043,iron)
      b.box(x+.196,y-.395,.146,.48,.083,.118,iron)
      for(let j=0;j<4;j++) b.box(x,y-.718-2.19*j,.125,.18,.121,.254,iron)
    }
  }
  if(letter==='wall') for(const s of [-1,1]) {
    const x=s*(w*.5-.251)
    b.box(x,(y-15.11)/2-.06,.051,.293,y+14.69,.135,r.paint.mould)
    b.box(x,y-.48,.097,.39,.195,.157,r.paint.sand)
    if(r.near) for(let j=0;j<4;j++) {
      b.box(x,y-2.2-j*3.207,.146,.116,.192,.085,black)
    }
  }
}
