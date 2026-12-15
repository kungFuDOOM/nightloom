import {brass,bronze,ink,milk,pearl,ruby,sides,teal,panel,frame,marque,pin,handles} from './joinery.js'

const jade={kind:'cloth',color:0x19878c,glow:.71}
const satin={kind:'cloth',color:0x70dad2,glow:.8}
const indigo={kind:'cloth',color:0x263359,glow:.33}
const collar={kind:'cloth',color:0xffe8b1,glow:.86}
const peony={kind:'cloth',color:0xe53758,glow:.73}
const linen={kind:'cloth',color:0xd89b71,glow:.51}

// The two costumes are displayed on wire forms in shallow bow windows.
// Each section runs around the open back of a bodice, lapel or flounce.
function drape(b,x,sections,folds) {
  let previous
  for(const [y,w,d,rise=0] of sections) {
    const edge=[]
    for(let i=-4;i<=4;i++){
      const a=i*Math.PI/8,r=i%2?.84:1
      edge.push([x+w*Math.sin(a),y+rise*Math.abs(i)/4,.091+d*r*Math.cos(a)])
    }
    if(previous)for(let i=0;i<8;i++)
      b.quad(previous[i],previous[i+1],edge[i+1],edge[i],folds[i%folds.length])
    previous=edge
  }
}

function gown(b,x) {
  const folds=[teal,jade,satin,teal,jade,satin,jade,teal]
  drape(b,x,[[1.005,.518,.127,.079],[1.034,.505,.13,.066]], [brass])
  drape(b,x,[[1.034,.505,.13,.066],[1.426,.319,.112],[1.881,.129,.076]],folds)
  drape(b,x,[[1.417,.394,.152,.129],[1.444,.386,.15,.126]],[brass])
  drape(b,x,[[1.444,.386,.15,.126],[1.799,.204,.109],[1.859,.152,.098]],folds)
  drape(b,x,[[1.859,.155,.103],[1.923,.137,.094]],[brass])
  drape(b,x,[[1.923,.137,.094],[2.138,.212,.117],[2.231,.191,.089,.042]],folds)
  for(const s of sides) {
    b.rod([x+s*.159,2.225,.145],[x+s*.154,2.298,.124],.017,jade,5)
    b.rod([x,2.073,.222],[x+s*.185,2.267,.135],.012,brass,4)
  }
  pin(b,x,2.098,.224,.032,pearl)
}

function tails(b,x) {
  for(const s of sides) {
    const flap=(u,v,z)=>[x+u*s,v,z]
    function piece(a,p,q,color) {
      if(s>0)b.tri(flap(...a),flap(...p),flap(...q),color)
      else b.tri(flap(...a),flap(...q),flap(...p),color)
    }
    piece([.257,1.059,.116],[.203,1.889,.118],[0,1.844,.165],indigo)
    piece([.368,1.608,.172],[.249,2.289,.132],[.139,2.205,.118],indigo)
    piece([.368,1.608,.172],[.139,2.205,.118],[.261,1.558,.144],teal)
    piece([.368,1.608,.172],[.261,1.558,.144],[.284,1.484,.158],brass)
  }
  drape(b,x,[[1.658,.212,.099,-.104],[1.91,.151,.099],[2.289,.252,.093],[2.35,.105,.051]],
    [ink,indigo,indigo,ink,indigo,indigo,teal,indigo])
  b.tri([x,2.001,.2],[x+.106,2.343,.192],[x-.106,2.343,.192],collar)
  b.tri([x,1.94,.203],[x+.19,2.263,.177],[x+.106,2.343,.192],teal)
  b.tri([x,1.94,.203],[x-.106,2.343,.192],[x-.19,2.263,.177],jade)
  b.tri([x,2.258,.205],[x+.117,2.201,.199],[x+.103,2.311,.199],ruby)
  b.tri([x,2.258,.205],[x-.103,2.311,.199],[x-.117,2.201,.199],peony)
  pin(b,x,2.257,.206,.026,peony)
  for(let i=0;i<3;i++)pin(b,x,1.901-.091*i,.19,.019,brass)
}

function display(b,x,costume) {
  const dress=costume===gown
  frame(b,x,.804,1.459,2.152,[[0,.068],[0,.186,ink],[.036,.207,teal],
    [.048,.207,brass],[.077,.083,bronze]])
  panel(b,x,.876,1.313,2.008,.084,{kind:'glass',color:dress?0xff9864:0xe66068,glow:.76})
  for(const s of sides){
    const u=x+s*.604,v=x+s*.212
    if(dress)b.tri([x-.628,.876,.087],[x+.628,.876,.087],[v,2.865,.087+s*.001],{color:0xffbc74,glow:.86})
    else panel(b,u,1.116,.051,1.512,.087,bronze)
    pin(b,x+s*.486,2.763,.089,.036,pearl)
  }
  b.box(x,2.732,.112,1.316,.036,.064,teal)
  b.box(x,2.687,.128,.754,.051,.053,milk)
  b.box(x,.908,.143,.532,.065,.144,bronze)
  b.rod([x,.933,.115],[x,2.442,.115],.022,bronze,7)
  drape(b,x,[[2.178,.16,.046],[2.297,.193,.058],[2.35,.067,.047],[2.4,.066,.046]],[linen])
  pin(b,x,2.422,.134,.039,brass)
  costume(b,x)
}

export function rutherford(b,label) {
  const pitch=2.95042,x=pitch/2
  display(b,1.5*pitch,gown)
  display(b,2.5*pitch,tails)
  marque(b,x,2.406,1.786,.54,.123,label,'atelier',1.1)
  for(const s of sides) {
    const u=x+s*.413
    frame(b,u,.768,.684,1.625,[[0,.087],[.029,.148,teal],[.057,.134,brass]])
    panel(b,u,.819,.578,1.524,.135,{kind:'glass',color:0xc06b63,glow:.546})
    for(let k=0;k<3;k++) {
      const v=u+(k-1)*.123
      b.quad([v-.099,.82,.14],[v-.074,.82,.14],[v+.099,2.339,.14],[v+.074,2.339,.14],brass)
    }
    panel(b,u,1.885,.581,.033,.144,teal)
    b.box(x+s*1.265,2.172,.213,.158,.656,.21,teal)
    panel(b,x+s*1.265,1.889,.085,.561,.32,milk)
  }
  handles(b,x,1.094,.119,.097)
}
