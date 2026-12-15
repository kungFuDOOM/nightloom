import { rng } from '../batch.js'
import { detailUV } from './post.js'

export const courses=16,joint=.023

const black={kind:'iron',color:0x211c31},rust={kind:'iron',color:0x754145},
  zinc={kind:'zinc',color:0xb4a7a0},gold={kind:'paint',color:0xe99b47},
  steel={kind:'iron',color:0x605766}

function plaque(b,x,y,w,h,z,style,uv) {
  b.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],style,uv)
}

// Bolted to the toes of the projecting piers. The top edge is bare where
// truck beds have ridden up onto it, the face is pressed rubber sheet.
function fender(b,ink,x,tone) {
  b.box(x,.363,.174,.32,.615,.044,rust)
  b.box(x,.369,.213,.247,.524,.081,black)
  plaque(ink,x,.111,.245,.517,.257,{color:0xe3d8d3,kind:'tar'},detailUV('pad'))
  plaque(b,x,.617,.219,.016,.26,steel)
  for(const side of [-1,1]){
    plaque(b,x+.14*side,.128,.018,.48,.199,tone)
    for(const y of [.09,.61])plaque(b,x+.137*side,y,.025,.023,.202,zinc)
  }
}

function buttons(b,x) {
  b.box(x,2.51,.11,.029,1.936,.046,steel)
  b.box(x,3.488,.075,.085,.094,.14,steel)
  b.box(x,1.38,.127,.178,.343,.115,black)
  plaque(b,x,1.238,.15,.287,.186,steel)
  for(const s of [-1,1]){
    const y=1.418+s*.05
    b.tri([x-.029,y,.19],[x+.029,y,.19],[x,y+s*.042,.19],zinc)
  }
  plaque(b,x,1.263,.051,.049,.19,{kind:'paint',color:0xdc3d34})
}

function grip(b,x,y,finish) {
  plaque(b,x,y-.046,.357,.085,.069,black)
  for(const side of [-1,1]) {
    const u=x+.134*side
    b.quad([u,y-.019,.047],[u,y-.019,.137],[u,y+.024,.137],[u,y+.024,.047],steel)
    plaque(b,x+.16*side,y-.009,.016,.016,.074,zinc)
  }
  b.box(x,y,.132,.303,.033,.034,finish)
  plaque(b,x+.031,y+.007,.184,.009,.151,zinc)
}

// A slide bolt through the side rail. A few have a small brass lock
// hanging from the hasp. Keep everything inside the jamb depth.
function bolt(b,x,y,locked) {
  const s=Math.sign(x)
  plaque(b,x-.08*s,y-.069,.26,.149,.068,steel)
  for(const dir of [-1,1]) {
    plaque(b,x-.185*s,y+.053*dir,.018,.018,.073,zinc)
    b.box(x+.065*dir,y,.09,.037,.114,.059,black)
  }
  b.box(x,y,.098,.31,.037,.025,zinc)
  b.box(x-.12*s,y-.022,.121,.026,.08,.059,rust)
  if(!locked)return
  b.box(x-.12*s,y-.114,.136,.084,.074,.056,gold)
  plaque(b,x-.12*s,y-.111,.016,.022,.166,black)
  for(const dir of [-1,1])plaque(b,x-.12*s+.021*dir,y-.079,.012,.049,.147,zinc)
  plaque(b,x-.12*s,y-.036,.054,.012,.147,zinc)
}

function sidelights(b,w,n) {
  for(const s of [-1,1]) {
    const center=w*.226*s
    plaque(b,center,2.285,w*.261,.011,.074,steel)
    plaque(b,center,2.023,w*.27,.008,.071,zinc)
    if(n%3===0 && s===1) {
      // One pane replaced with a scrap of plywood.
      const x=center+w*.071
      plaque(b,x,2.019,w*.131,.281,.082,{color:0x987059,kind:'wood'})
      plaque(b,x,2.083,w*.11,.007,.088,rust)
      for(const dx of [-1,1]) for(const y of [2.04,2.268]){
        plaque(b,x+dx*w*.044,y,.016,.017,.089,black)
      }
    } else {
      const x=center-w*.106
      b.tri([x,2.04,.072],[x+.013,2.04,.072],[x+.068,2.256,.072],{kind:'glass',color:0xe9c8ae,glow:-.5})
    }
  }
}

function dispatch(ink,b,w,n) {
  const x=(n%2===0?1:-1)*w*.325
  if(n%3===0) {
    const f=w*.131
    plaque(ink,x,1.27,f,f,.06,0xeccca6,detailUV('stamp'))
  } else if(n%3===1){
    plaque(b,x,1.238,.405,.272,.051,black)
    plaque(ink,x,1.25,.38,.25,.056,{kind:'paper',color:0xe5c9b9},detailUV('ticket'))
    plaque(b,x-.06,1.477,.117,.049,.061,0xbca082)
  }
  if(n%2===0)plaque(b,0,1.45,w-.22,.014,.055,0x957778)
  plaque(ink,-x*.4,.149,.88,.17,.09,0x988b82,detailUV('rub'))
}

// Bay numbers turn the corner at the ends of the connecting yard.
const runs={
  A1:{first:1,stripe:0x436c73},A2:{first:7,stripe:0x426273},
  B0:{first:1,stripe:0x975147},B1:{first:12,stripe:0x975147},
  D3:{first:1,stripe:0x376766}
}

// [print, fraction of clear width, bottom, height]. The middle three
// shutters of the first group form one letter delivery.
const pieces={
  D3:{3:['post',1,.87,1.78],4:['pigeon',1,.46,2.31],5:['plane',.79,.77,1.02],
    11:['zip',.87,.69,.84],15:['stamp',.46,1.02,1.08]},
  A1:{2:['zip',.75,1.14,.84]}, A2:{5:['plane',.78,.99,1.12]},
  B0:{4:['stamp',.62,1.11,1.26],9:['zip',.93,.93,.84]}, B1:{2:['plane',.88,.76,1.03]}
}

export function loading(job,spec,side,i,{c,y,w,h,span,garage,windows}) {
  const key=spec.name+side,{first,stripe}=runs[key],n=first+i
  const b=job.fittings,ink=job.slats
  b.push(c,y,0)
  ink.push(c,y,0)
  if((i%2===1||spec.name==='A'&&i%4===2)&&garage) {
    // Sign fields omit the intermediate pilasters and their stone feet.
    const [start,end]=spec.signs[side]??[]
    const flat=i>=start && i<end
    const foot=flat?-.152:0
    fender(b.push(0,0,foot),ink.push(0,0,foot),span*.5,n%3?gold:steel)
    b.pop()
    ink.pop()
    if(i%4===3){
      buttons(b.push(0,0,flat?-.09:0),span*.5)
      b.pop()
    }
  }
  if(!garage){
    dispatch(ink,b,w,n)
    b.pop()
    ink.pop()
    return
  }

  const panels={},mural=pieces[key]?.[i]
  const rnd=rng(621*spec.type+30*side+i+39)
  const clear=w-.245, step=h/courses
  // Carry the ink in shutter coordinates across successive slats. Leave
  // each dark joint open, even where a numeral or a feather crosses it.
  function transfer(id,x,width,low,height,color=0xffffff,z=.053) {
    for(let j=0;j<courses;j++) {
      const l=Math.max(low,j*step),u=Math.min(low+height,(j+1)*step-joint)
      if(u<=l)continue
      plaque(ink,x,l,width,u-l,z,{kind:'paint',color},detailUV(id,0,(l-low)/height,1,(u-low)/height))
    }
  }
  function respray(j,color){panels[j]={kind:'paint',color}}

  // Old horizontal house colour broken by new sections of roller door.
  if(n%7!==0)respray(12,stripe)
  if(n%4===2)respray(13,stripe)
  if(n%5===4)respray(12,0x61505b)
  if(n%4===1)respray(1,0x383648)
  if(n%5===1)respray(3,0x765659)
  if(key==='D3'&&i===4) {
    for(let j=2;j<=11;j++)respray(j,0x334f5e)
  }
  if(mural) {
    const [id,f,low,high]=mural
    transfer(id,0,clear*f,low,high,id==='stamp'?0xb4a799:0xffeae2)
  }
  const tones=[0xc6b395,0xf9c483,0xc2b1a8,0x9d9088],color=tones[n%4]
  const tall=!mural && !windows && n%4===0, height=tall?.804:.385
  const left=tall?-.17*clear:clear*(n%3===0?.31:-.31)
  const bottom=tall?1.62:step*13+.006
  const letters=String(n).padStart(2,'0')
  for(let k=0;k<2;k++){
    transfer(+letters[k],left+(k-.5)*height*.61,height*.58,bottom,height,color)
  }
  if(tall) {
    // The header of the delivery slip is also the old mill wordmark.
    plaque(ink,left,step*7+.008,.91,.164,.057,{kind:'paint',color:0xa6928b},detailUV('ticket',.034,.576,.966,.922))
  }
  if(n%3===1){
    plaque(b,.261*clear,step*13+.005,.529,.18,.068,black)
    plaque(ink,.26*clear,step*13+.014,.508,.161,.071,{kind:'paint',color:0xcebcab},detailUV('clear'))
  }
  // Catches, rub marks, lower salt line and the thin bright lips of a
  // few slats that have been straightened out again.
  grip(b,(n%3-1)*.19,step*(n%4===2?2.47:1.47),n%3?steel:gold)
  if(n%3!==0)bolt(b,(n%2?1:-1)*(clear*.5-.115),step*(n%3+1.48),n%4===1)
  if(windows)sidelights(b,w,n)
  for(const side of [-1,1]){
    const u=side*(w/2-.072)
    for(const v of [.243,1.64,3.16]){
      plaque(b,u,v,.028,.028,.11,steel)
      plaque(b,u,v+.017,.019,.011,.115,zinc)
    }
    plaque(b,side*(w/2-.128),.198,.024,3.12,.056,black)
  }
  for(let j=0;j<6;j++) {
    const width=(.14+.68*rnd())*clear,x=(rnd()-.5)*(clear-width)
    const start=Math.floor(1+rnd()*13)*step
    plaque(b,x,start+.001,width,.009,.057,j%2?steel:rust)
  }
  const end=(n%2?1:-1)*clear
  transfer('rub',end*(.19+.067*rnd()),clear*(.32+.145*rnd()),.226,.14+.18*rnd(),0xbbb0a8,.061)
  if(rnd()<.76)transfer('rust',-end*(.31+.057*rnd()),clear*(.14+.12*rnd()),.155,.14+.29*rnd(),0xe3b5a3,.06)
  if(n%2===0)transfer('rust',left<0?clear*.345:-clear*.345,clear*(.12+.16*rnd()),3.10,.26,0xb8998e,.061)

  b.pop()
  ink.pop()
  return {mural,panels}
}
