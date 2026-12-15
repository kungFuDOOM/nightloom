import { CanvasTexture, FrontSide } from 'three'
import { rng } from '../../batch.js'
import { brush, setType } from './ink.js'
import { pilot, runaway, warbler, transfer } from './water.js'
import { oriole, quartet, extra } from './stage.js'
import { gum, reach, solo } from './portraits.js'
import { parallax, makers } from './academy.js'
import { pies, radio, taxi, drift, pigeon, jam, earth, hours, spin, weekend } from './paper.js'
import { tackle, match, snap, kiln, lace, tidings, bindery, litho, lifts, inkpot } from './ghost.js'
import { kite, foam, halo, dive, feet, eyes, snail, hello, fish, rain } from './rollers.js'

const W=1280,H=976
const tiles={}

function row(paints,x,y,w,h,border) {
  let i=0
  for (const [key,draw] of Object.entries(paints)) {
    const left=x+i*w+border, right=left+w-2*border
    const top=y+border, bottom=top+h-2*border
    tiles[key]={draw,left,right,top,bottom,
      uv:[[left/W,1-bottom/H],[right/W,1-bottom/H],[right/W,1-top/H],[left/W,1-top/H]]}
    i++
  }
}
row({pilot,runaway,warbler,transfer,oriole,quartet},4,0,212,256,6)
row({extra,gum,reach,solo,parallax,makers},4,256,212,256,6)
row({pies,radio,taxi,drift,pigeon},0,512,256,104,4)
row({jam,earth,hours,spin,weekend},0,616,256,104,4)
row({tackle,match,snap,kiln,lace,tidings,bindery,litho,lifts,inkpot},0,720,128,160,4)
row({kite,foam,halo,dive,feet,eyes,snail,hello,fish,rain},0,880,128,64,4)

// Painted and cut-metal type share the last strip of the sheet. Leave
// room for bleed on every side when the sign is just a few pixels tall.
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ.1256-&'
const forms={}
for(let i=0;i<alphabet.length;i++) {
  const l=(38*i+3)/W,r=(38*i+35)/W
  forms[alphabet[i]]=[[l,1/H],[r,1/H],[r,31/H],[l,31/H]]
}

export function spell(b,word,x,y,z,w,h,style,space=.14,slant=0,reverse=false) {
  const top=y+h*.58, foot=y-h*.58, lean=h*slant*.5
  setType(word,x,w,space,(ch,u,step)=>{
    const l=u-step*.056,r=u+step*1.056
    const a=[l-lean,foot,z],d=[r-lean,foot,z],e=[r+lean,top,z],g=[l+lean,top,z]
    const uv=forms[ch]
    if(reverse)b.quad(d,a,g,e,style,[uv[1],uv[0],uv[3],uv[2]])
    else b.quad(a,d,e,g,style,uv)
  })
}

export function paste(b,key,x,y,z,w,h,style) {
  const a=w/2,t=h/2
  b.quad([x-a,y-t,z],[x+a,y-t,z],[x+a,y+t,z],[x-a,y+t,z],style,tiles[key].uv)
}

// A painter's broad dry passes and little tears in the emulsion. These
// belong to an individual sign. Finer grain follows the stone beneath.
function rub(c,w,h,seed,old) {
  const random=rng(seed), slope=random()*.34-.17
  c.globalCompositeOperation='destination-out'
  c.fillStyle=old?'#0003':'#0001'
  for(let pass=0;pass<3;pass++) {
    c.beginPath()
    for (let i=0;i<(old?46:12);i++) {
      const x=random()*w,y=random()*h,a=2+random()**2*w*.29,t=.45+random()**2*4,s=a*slope
      c.moveTo(x,y)
      c.lineTo(x-a*.72,y-s*.64+t*.61)
      c.lineTo(x-a,y-s)
      c.lineTo(x-a*.8,y-s*.82+t*.18)
      c.lineTo(x-a*.97,y-s*.9-t)
      c.closePath()
    }
    c.fill()
  }
  if (!old) return
  c.fillStyle='#0007'
  c.beginPath()
  for(let i=0;i<180;i++) {
    const x=random()*w,y=random()*h,t=.42+random()**3*1.75
    c.rect(x,y,t*random()*2,t)
    if(i%3===0)c.rect(x+random()*6,y-t,random()*2,t*.46)
  }
  c.fill()
}

export function atlas() {
  const canvas=document.createElement('canvas')
  canvas.width=W
  canvas.height=H
  const c=canvas.getContext('2d',{willReadFrequently:true})
  for(const {draw,left,right,top,bottom} of Object.values(tiles)) {
    c.save()
    c.translate(left,top)
    const paper=top>=512 && top<720, bleed=paper?3:0, w=right-left,h=bottom-top
    c.beginPath()
    c.rect(-bleed,-bleed,w+2*bleed,h+2*bleed)
    c.clip()
    c.save()
    if(top>880)c.scale(1,h/72)
    draw(c)
    c.restore()
    if (!paper) rub(c,w,h,left+top*W,top>=720&&top<880)
    c.restore()
  }
  const {type}=brush(c)
  for(let i=0;i<alphabet.length;i++)type('#ffffff',alphabet[i],38*i+4.65,947,28.7,26,0)
  c.fillStyle='#fff'
  c.fillRect(1256,946,24,30)
  return canvas
}

const finish=/* glsl */`
if(vCard.y<32./976.){
  // Stamped faces take over from the printed edge at close range.
  if((k==3||k==4||k==15)&&alpha<1.-smoothstep(70.,101.,dist))discard;
  // The sign enamel has a slightly raised edge around each letter.
  alpha=smoothstep(.06,.84,alpha);
  lit*=1.+.31*(1.-alpha);
  if(k==1||k==2){
    float skip=smoothstep(.04,.34,(b.b-.48)*.54+(s.r-.47)*.68+(w.r-.48)*.40);
    alpha*=(k==1?.87:.54)*(1.-skip*.5);
  }
}else if(k==11){
  // Separate wheat-paste strips and the shallow scallops of the lamps.
  vec2 local=fract(vec2(vCard.x*5.,((1.-vCard.y)*976.-512.)/104.));
  float seam=abs(fract(local.x*9.+.13)-.5);
  float joints=1.-smoothstep(.003,.023+fwidth(local.x)*5.,seam);
  float light=pow(max(.0,.50+.50*cos(local.x*18.85-3.14)),3.)*pow(local.y,3.);
  lit*=.985-.084*joints+.21*light;
  lit+=base*(.21+.24*light)*night;
} else {
  bool worn=vCard.y<256./976. && vCard.y>96./976.;
  float broken=(w.r-.5)*.4+(b.r-.48)*.56+(s.g-.48)*.66+(b.a-.5)*.40;
  float press=texture2D(strokeSheet,page*vec2(.056,.203)).r;
  float salt=smoothstep(.055,.31,broken+(press-.5)*.33);
  float fade=worn?.72:.98;
  float wear=worn?.66:.26;
  alpha*=max(.0,fade-salt*wear);
  lit*=1.+(press-.5)*.27;
  if(vCard.y>464./976.&&night>.001){
    vec2 uv=vec2(vCard.x*1280.-4.,(1.-vCard.y)*976.);
    vec2 face=(mod(uv,vec2(212.,256.))-6.)/vec2(200.,244.);
    float spill;
    if(k==3){
      // Rows of warm bulbs reflected just inside the theatre frame.
      vec2 edge=min(face,1.-face);
      spill=.046+.32*exp(-min(edge.x,edge.y)*23.);
    }else{
      // Three small shades over a mural cast overlapping pools.
      float drop=face.y;
      float dx=abs(fract(face.x*3.)-.5)/(.13+drop*.92);
      float fall=1.-smoothstep(.04,.84,drop);
      spill=fall*(.065+.369*exp(-dx*dx*1.6));
    }
    lit+=(.093+base)*vec3(1.,.81,.49)*night*spill;
  }
}
`

export function paintFresco(ctx) {
  const map=new CanvasTexture(atlas())
  const material=ctx.material({name:'Wall paint and paste-ups',map,finish,
    side:FrontSide,transparent:true,depthWrite:true,alphaTest:.028})
  // The faces are already a few centimetres proud. A conventional
  // depth buffer needs a little help at distance. Reversed Z doesn't.
  if(!ctx.renderer?.capabilities?.reversedDepthBuffer) {
    material.polygonOffset=true
    material.polygonOffsetUnits=-2
  }
  return material
}
