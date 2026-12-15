import { ShaderMaterial, DoubleSide } from 'three'
import { aerial } from '../../render/aerial.js'
import { Batch, rng } from '../batch.js'
import { pot, earth, milk, teal, straw, brass, seam, iron, tube, wateringCan } from './pots.js'

const post = {color:0x326064,kind:'paint'}
const wood = {color:0x884437,kind:'wood'}
const rail = {color:0x538681,kind:'paint'}
const edge = {color:0x9cb09a,kind:'zinc'}
const copper = {color:0xc1744b,kind:'zinc'}
const lamp = {color:0xffbf65,kind:'light',glow:2.5}
const gold = {color:0xffb657,kind:'light',glow:1.42}
const X = 34.2, Y = -2.55, Z = -3.85
const eave = 2.33, peak = 3.53, half = 2.4, end = 3.05

// A loose brush skyline in the reflection. The dark silhouettes are actual
// leaves and shelves seen through the panes, lit by the two pendant lamps.
function glazing(ctx) {
  const material = new ShaderMaterial({
    uniforms:ctx.u,
    side:DoubleSide, vertexColors:true, transparent:true, depthWrite:false,
    vertexShader:`
      varying vec3 vW, vN, tint;
      varying vec2 st;
      void main() {
        vW=(modelMatrix*vec4(position,1.)).xyz;
        vN=normal;
        tint=color;
        st=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);
      }
    `,
    fragmentShader:`
      varying vec3 vW, vN, tint;
      varying vec2 st;
      uniform vec3 sun;
      uniform float night, paint;
      ${aerial}
      float rand(float n){return fract(sin(n)*4375.23);}
      void main(){
        vec3 ray=normalize(vW-cameraPosition);
        vec3 refl=reflect(ray,vN);
        float grazing=1.-abs(dot(ray,vN));
        float west=pow(max(0.,dot(refl,sun)),6.);
        float stroke=dot(vW,vec3(.85,-.51,.81))+refl.x*.34+tint.r*.12;
        float tower=floor((refl.x*.76+refl.z)*38.);
        float h=.055+.26*rand(tower+1.4);
        float sky=smoothstep(h-.015,h+.015,refl.y);
        float sunlit=pow(max(0., dot(ray,sun)),6.);
        vec3 reflected=mix(vec3(.25,.29,.46),vec3(.67,.53,.72),sky);
        reflected+=.32*smoothstep(.06,.43,refl.y)*vec3(.46,.4,.61);
        reflected+=west*(.75+.9*sky)*vec3(.78,.42,.18);
        reflected+=sunlit*vec3(.75,.37,.095);
        reflected=mix(reflected,reflected*vec3(.26,.33,.53),night);
        float slash=smoothstep(.69,.72,fract(stroke*.64))*step(fract(stroke*.64),.825);
        float line=step(.987,fract(stroke*2.34))*step(.6,fract(vW.y*2.));
        float water=pow(abs(st.x-.5)*2.,15.)+pow(abs(st.y-.5)*2.,12.);
        float haze=.53+.35*tint.g+.14*slash*paint;
        float glaze=tint.g*.41+grazing*.29+.123*water;
        vec3 amber=vec3(1.,.51,.18)*(.88+night*.26)*tint.b;
        vec3 lit=mix(reflected,amber,tint.b*.42);
        lit*=haze;
        lit+=water*.119*vec3(.94,.82,.67);
        lit+=paint*(slash*.12+line*.19)*vec3(1.,.83,.74)*(1.-night*.61);
        gl_FragColor=vec4(air(lit,vW),clamp(glaze+.12*slash+.1*sky,.2,.76));
      }
    `
  })
  material.forceSinglePass = true
  return material
}

export function glasshouse(ctx,b,flora) {
  const rand = rng(3998)
  // Stacked landings approximate the pitched roof underfoot.
  // The actor's sole overlaps the next landing by about 35 cm. Set each
  // upper tier in from the visible slope to account for that radius.
  const low = eave + .035
  ctx.solid(X,Y+low/2,Z,4.86,low,6.16,{tag:'glasshouse'})
  for (let i = 1; i <= 7; i++) {
    const h = i===7 ? .219 : .154
    const y = low + .154*(i-1) + h/2
    ctx.solid(X,Y+y,Z,4.413-i*.612,h,6.16,{tag:'glasshouse'})
  }
  ctx.contact(X,Y,Z,3.93,4.42,.75)
  b.push(X,0,Z)
  const glass = new Batch().push(X,Y,Z)
  const tint = (warm=.8) => [rand(),.52+rand()*.4, warm*(.6+rand()*.4)]
  b.box(0,.08,0,4.99,.16,6.29,iron)
  b.box(0,.146,0,4.91,.12,6.22,wood)
  const frame = (p,q,w=.053,s=post) => b.beam(p,q,w,w,s)
  const lintel = (p,q,w=.035) => b.beam(p,q,w,w,rail)
  for (const sign of [-1,1]) {
    const x = sign*half, z = sign*end
    // Side windows with broad lower boards and a narrow row of vents.
    for (let j=0; j<3; j++) b.box(x,.247+j*.139,0,.116,.135,6.1,j===1 ? wood : {color:0x994f3d,kind:'wood'})
    b.box(x,.6,0,.174,.079,6.2,rail)
    b.box(x,1.94,0,.06,.056,6.12,post)
    b.box(x,eave,0,.12,.106,6.38,rail)
    b.box(x+sign*.082,eave+.014,0,.088,.071,6.41,copper)
    b.box(x+sign*.12,eave+.059,0,.019,.018,6.42,seam)
    for (let j=0; j<=8; j++) {
      const a = -end+j*2*end/8, c = a+2*end/8
      const width = j%4 ? .048 : .118
      b.box(x,eave/2+.09,a,width,eave-.18,width,post)
      b.box(x+sign*width*.52,1.465,a-.014,.011,1.65,.014,edge)
      if (j%2===0) {
        b.box(x+sign*.076,.621,a,.027,.174,width+.038,rail)
        b.rod([x+sign*.085,.613,a],[x+sign*.103,.613,a],.019,brass,6)
        frame([x,eave-.37,a],[x-sign*.425,eave+.181,a],.044,post)
      }
      const pitch = t => [x*t,peak-(peak-eave)*t,a]
      frame(pitch(0),pitch(1.055),width*.94,j%4===0 ? post : rail)
      if (j===8) break
      for (const [lo,hi] of [[.59,1.94],[1.94,eave]]) {
        glass.quad([x,lo,a],[x,lo,c],[x,hi,c],[x,hi,a],tint())
      }
      for (const [from,to] of [[0,.48],[.48,1]]) {
        const vent = j===2 && !from, lift = vent ? .24 : 0
        const far = pitch(to), near = pitch(from)
        far[1] += lift
        glass.quad(near,far,[far[0],far[1],c],[near[0],near[1],c],tint(.28))
        if (vent) {
          frame(near,far)
          frame([near[0],near[1],c],[far[0],far[1],c])
          lintel(far,[far[0],far[1],c],.062)
          for (const k of [a+.13,c-.13]) frame([far[0],far[1]-.24,k],[far[0],far[1],k],.018,iron)
        }
      }
      if (j%2===0) {
        const [x1,y1] = pitch(.035), [x2,y2] = pitch(.42+rand()*.35)
        frame([x1,y1+.053,a],[x2,y2+.053,a],.017,seam)
      }
    }
    b.box(x*.48,peak-(peak-eave)*.48,0,.041,.049,6.12,rail)
    // Gable ends. A little fanlight marks the door.
    const entry = sign===1
    const stop = entry ? .6 : 0
    b.box(0,eave,z,4.92,.105,.125,post)
    b.box(0,eave+.049,z+sign*.066,4.88,.017,.021,copper)
    for (const dir of [-1,1]) {
      const center = dir*(half+stop)/2
      b.box(center,.39,z,half-stop,.42,.14,wood)
      b.box(center,.61,z,half-stop,.071,.18,rail)
      b.box(center,1.94,z,half-stop,.052,.068,post)
      for (let i=0; i<4; i++) {
        const a = dir*.6*i, c = a+dir*.6, h = peak-i*.3
        if (i || dir===1) {
          b.box(a,1.26,z,.047,2.115,.071,post)
          if (!entry || i>=2) b.box(a,(h+eave)*.5,z,.046,h-eave,.056,rail)
        }
        if (!i && entry) continue
        glass.quad([a,.6,z],[c,.6,z],[c,eave,z],[a,eave,z],tint())
      }
      glass.tri([0,eave,z],[dir*half,eave,z],[0,peak,z],tint(.43))
      frame([0,peak,z+sign*.075],[dir*2.53,eave-.065,z+sign*.075],.114,post)
      frame([0,peak+.055,z+sign*.131],[dir*2.53,eave-.01,z+sign*.131],.027,entry ? copper : seam)
    }
    b.rod([0,peak-.04,z],[0,peak+.19,z],.037,copper,8,.023)
    b.sphere(0,peak+.202,z,.053,.061,.053,brass,8,4)
    b.rod([0,peak+.22,z],[0,peak+.402,z],.038,brass,8,0)
  }
  b.box(0,peak+.005,0,.155,.117,6.42,rail)
  b.box(0,peak+.078,0,.089,.042,6.45,copper)
  for (const s of [-1,1]) {
    b.box(s*.62,1.24,end+.039,.135,2.19,.145,rail)
    b.box(s*.529,1.244,end+.098,.061,2.15,.103,post)
    b.box(s*.5,1.29,end+.153,.012,1.97,.013,edge)
  }
  for (const y of [.604,1.992]) {
    b.box(-.548,y,end+.165,.128,.054,.023,copper)
    b.rod([-.563,y-.061,end+.179],[-.563,y+.061,end+.179],.017,brass,7)
  }
  b.box(0,.409,end+.093,1.01,.493,.1,post)
  b.box(0,.43,end+.144,.859,.29,.045,rail)
  b.box(0,.657,end+.094,1.015,.08,.133,rail)
  b.box(0,2.22,end+.093,1.05,.102,.1,rail)
  b.box(0,1.88,end+.116,1.095,.04,.057,post)
  b.box(0,1.428,end+.116,.042,1.534,.055,post)
  glass.quad([-.51,.68,end+.1],[.51,.68,end+.1],[.51,2.25,end+.1],[-.51,2.25,end+.1],tint(1.3))
  b.box(.449,1.059,end+.164,.074,.244,.023,brass)
  b.sphere(.444,1.104,end+.223,.041,.041,.054,brass,9,5)
  b.rod([.444,1.104,end+.24],[.294,1.098,end+.246],.019,seam,8,.015)
  b.box(0,.654,end+.16,1.056,.016,.014,edge)
  b.box(0,.291,end+.172,.853,.017,.013,copper)
  b.box(0,.082,end+.19,1.41,.164,.297,copper)
  const ray = (i,r) => [r*Math.cos(i*Math.PI/28),eave+.047+r*Math.sin(i*Math.PI/28),end+.093]
  for (let i=0; i<28; i++) {
    for (const r of [.268,.88]) frame(ray(i,r),ray(i+1,r),r>.6 ? .047 : .029,r>.6 ? rail : brass)
    if (i%4 === 2) {
      frame(ray(i,.27),ray(i,.876),.027,copper)
      const top=ray(i,.859), point=ray(i,.369)
      const facet=(j,r)=>[...ray(j,r).slice(0,2),end+.108]
      b.tri(point,facet(i-1,.71),top,{kind:'glass',color:0xff974e,glow:.54})
      b.tri(point,facet(i+1,.71),top,{kind:'glass',color:0xffca68,glow:.64})
      frame(facet(i-1,.71),point,.013,copper)
      frame(facet(i+1,.71),point,.013,copper)
    }
    const a = ray(i,.252), c = ray(i+1,.252)
    b.tri([0,eave+.047,end+.095],a,c,{...gold,glow:i%4<2 ? 1.34 : 1.53})
  }
  // A water butt catches the downpipe at the back corner.
  const pipe = [[-2.49,eave,-2.91],[-2.49,2.02,-2.91],[-2.53,1.15,-2.91],[-2.79,.99,-2.91],[-2.77,.83,-2.91]]
  tube(b,pipe,.043,copper,16,8)
  b.rod([-2.88,0,-2.91],[-2.88,.91,-2.91],.305,post,18,.331)
  for (const h of [.065,.703,.9]) b.rod([-2.88,h,-2.91],[-2.88,h+.049,-2.91],.345,rail,18,.345,false)
  b.rod([-2.88,.904,-2.91],[-2.88,.921,-2.91],.33,iron,18)
  ctx.disc(X-2.88,Y+.47,Z-2.91,.34,.94)
  ctx.contact(X-2.88,Y,Z-2.91,.61,.61)
  b.pop()
  nursery(ctx,b,flora,rand)
  return glass.pop().build(ctx,{name:'Old glass',material:glazing(ctx),shadow:false})
}

function nursery(ctx,b,flora,r) {
  const colors = [milk,earth,straw,teal]
  for (const s of [-1,1]) {
    const x = X + 1.76*s
    b.box(x,.596,Z,.86,.127,5.28,wood)
    for (const z of [Z-2.48,Z,Z+2.48]) b.box(x,.38,z,.71,.42,.125,post)
    for (let j=0;j<7;j++) {
      const z = Z-2.28+j*.78, radius = .161 + r()*.171
      const h = pot(b,x,.66,z,radius,colors[(j+s+1)%4])
      flora.tuft(x,h,z,radius*(2.44+r()*1.48),j%3 ? 'canna' : 'iris',11)
      if (j%2) flora.sprig(x,h,z,.84,'bells',0xfb735f)
    }
    for (const z of [Z-1.08,Z+1.09]) {
      const cx = X+1.09*s
      const h = pot(b,cx,1.725,z,.21,straw)
      for (let j=0;j<3;j++) {
        b.rod([cx,2.967,z],[cx+.202*Math.sin(j*2.094),1.994,z+.199*Math.cos(j*2.094)],.007,iron,4)
      }
      b.rod([cx,2.977,z],[cx,2.977,z+(z<Z ? .321 : -.327)],.019,rail,5)
      flora.tuft(cx,h,z,.406,'mint')
      for (let j=0;j<3;j++) {
        const px = cx+.271*Math.sin(j*1.96), pz=z+.271*Math.cos(j*1.96)
        flora.vine([[cx,h,z],[px,h+.07,pz],[px-.04,h-.37-r()*.38,pz-.064]],.175,'heart')
      }
    }
    const z = Z+s*2.18, lx = X+s*.802
    b.push(lx,-.219,z)
    b.rod([0,peak-.232,0],[0,2.42,0],.014,iron,6)
    b.rod([0,2.365,0],[0,2.466,0],.07,brass,8,.057)
    b.rod([0,2.298,0],[0,2.395,0],.22,copper,12,.075)
    b.rod([0,2.286,0],[0,2.305,0],.22,gold,12)
    b.sphere(0,2.234,0,.074,.099,.074,lamp,10,6)
    b.pop()
    ctx.light(lx,Y+1.79,z,4.18,0xff9f49,1.58)
  }
  // The potting bench is outside the glass at the end of the herb walk.
  const x = X-2.88, z = Z+.84
  b.box(x,.863,z,.77,.085,2.42,wood)
  b.box(x,.556,z,.64,.049,2.24,copper)
  for (const u of [-1,1]) for (const v of [-1,1]) b.box(x+.296*u,.421,z+1.107*v,.078,.842,.078,post)
  wateringCan(b,x,.906,z-.621,1.267)
  for (let j=0;j<4;j++) {
    const px = x + (j%2-.5)*.29, pz = z+.23+Math.floor(j*.5)*.4
    const y = pot(b,px,.906,pz,.131,colors[j])
    flora.tuft(px,y,pz,.198,j===2 ? 'chard' : 'rosemary')
    if (j===3) flora.sprig(px,y,pz,.261,'sage',0xc4a3ec)
    pot(b,x,.582,z-j*.42+.56,.136,earth,false)
  }
  ctx.box(x,Y+.466,z,.776,.932,2.452)
  ctx.contact(x,Y,z,.793,1.96,.56)
}
