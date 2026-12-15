import {Matrix4} from 'three'
import {lettersOn} from '../../river/dock/shop.js'

const black={kind:'iron',color:0x322637}
const iron={kind:'iron',color:0x655062}
const copper={kind:'zinc',color:0x9d7159}
const cord={kind:'cloth',color:0xd3aa7c}
const vermilion={kind:'paint',color:0xf75b2a}
const chalk={kind:'paint',color:0xe9d8ab}
const brass={kind:'zinc',color:0xeeae58}
const enamel={kind:'paint',color:0x315662}
const lamp={kind:'light',color:0xffda89,glow:1.47}
const both=[-1,1]

// A life ring lives under its own shaded lamp across from the foot of
// the stair. It has four linen wraps and a loose hand line between them.
export function lifeRing(b,h,face,wire) {
  const y=-17.236
  b.box(0,y,.33,1.263,1.61,.22,black)
  b.box(0,y,.441,1.19,1.53,.084,enamel)
  face.solid(0,y,.437,1.27,1.59,.376,'bridgewall')
  for (const x of [-.547,.547]) {
    h.box(x,y,.481,.024,1.391,.016,copper)
    for (const sign of both) h.box(x,y+sign*.631,.509,.056,.056,.049,brass)
  }
  function point(i,j) {
    const t=i*Math.PI/16+.54, a=j*Math.PI/3
    const r=.377+.098*Math.sin(a)
    return [r*Math.cos(t),y+r*Math.sin(t),.599+.098*Math.cos(a)]
  }
  function rope(j) {
    const r=.474+.076*Math.sin((j%8)*Math.PI/8), t=j*Math.PI/16+.54
    return [r*Math.cos(t),y+r*Math.sin(t),.601]
  }
  for (let i=0;i<32;i++) {
    const wrap=i%8===0 || i%8===7
    for (let j=0;j<6;j++) h.quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),
      wrap ? chalk : vermilion)
    h.beam(rope(i),rope(i+1),.018,.021,cord)
  }
  b.box(0,y+.929,.374,1.59,.149,.878,iron)
  b.box(0,y+.857,.812,1.64,.138,.109,copper)
  b.box(0,y+.794,.639,.824,.099,.179,lamp)
  face.solid(0,y+.91,.368,1.61,.185,.887)
  for (const s of both) h.beam([s*.528,y+.543,.448],[s*.528,y+.89,.754],.053,.056,brass)
  face.light(0,y+.628,1.02,3.67,0xff873d,1.13)
  wire.bulb(face.point(0,y+.738,.713),.117,0xffb057,.65)

  // Conduit descends from the underside, with a weather loop before
  // entering the lamp housing. The graduated paint beside it is chipped
  // at the bottom where the spray hits.
  const x=1.079
  for (const side of both) {
    const u=x+side*.064
    b.beam([u,-16.245,.357],[u,5.1,-.708],.061,.059,side===1 ? copper : iron)
    h.box(u,-16.461,.374,.068,.475,.067,iron)
  }
  for (let j=0;j<11;j++) {
    const y=-16.03+j*1.97
    h.box(x,y,.34-.098*j,.348,.077,.164,black)
  }
  h.line([[x,-16.44,.364],[.95,-16.772,.371],[.777,-16.815,.426],[.636,-16.756,.451],
    [.628,-16.352,.484]],.032,copper,5)
  b.box(-2.342,-17.161,.303,.311,2.937,.145,enamel)
  for (let j=0;j<32;j++) {
    const y=-18.548+j*.089
    const w=j%5===0 ? .261 : j%2 ? .139 : .074
    h.quad([-2.194,y,.388],[-2.194-w,y,.388],[-2.194-w,y+.023,.388],
      [-2.194,y+.023,.388],j%5===0 ? brass : chalk)
  }
}

// A numbered enamel plate over the Brooklyn service door. Lean it back
// with the dressed stone. Rust trails below the bottom two fixing bolts.
export function towerPlate(h,scale) {
  const y=-8.36, rake=.0673/scale
  h.push(new Matrix4().makeRotationX(-Math.atan(rake)).setPosition(
    9.4*scale,y,.044/scale-rake*(y+18.8)))
  const rim=[[-1.73,-2.15],[1.73,-2.15],[1.97,-1.91],[1.97,1.91],
    [1.73,2.15],[-1.73,2.15],[-1.97,1.91],[-1.97,-1.91]]
  const pt=(j,k,z)=>[rim[j%8][0]*k,rim[j%8][1]*k,z]
  for(let i=0;i<8;i++) {
    const j=i+1
    h.quad(pt(i,1,-.045),pt(j,1,-.045),pt(j,1,.064),pt(i,1,.064),black)
    h.quad(pt(i,1,.064),pt(j,1,.064),pt(j,.95,.081),pt(i,.95,.081),i===4?brass:copper)
    h.tri([0,0,.081],pt(i,.95,.081),pt(j,.95,.081),enamel)
  }
  for(const side of both) {
    const x=side*1.663
    for(const a of both)h.rod([x,a*1.786,.08],[x,a*1.786,.136],.066,brass,6,.056)
    h.tri([x-.117,-2.09,.03],[x+.04,-2.09,.03],[x+.02,-3.42+side*.55,.034],iron)
    h.tri([x-.039,-2.11,.036],[x+.06,-2.11,.036],[x-.05,-3.1+side*.29,.039],copper)
  }
  lettersOn(h,'BROOKLYN',0,1.488,.092,.389,brass)
  // A repaired section of the zero still shows its undercoat.
  function zero(i,r) {
    const top=i%18<9, angle=i%9*Math.PI/8+(top?0:Math.PI)
    return [-.623+r*Math.cos(angle),(top?.519:-.519)+r*Math.sin(angle),.107]
  }
  for(let i=0;i<18;i++)h.quad(zero(i,.618),zero(i+1,.618),
    zero(i+1,.234),zero(i,.234),i===11?brass:chalk)
  h.quad([.532,-1,.107],[.935,-1,.107],[.935,1.102,.107],[.532,1.102,.107],chalk)
  h.quad([.121,.357,.107],[.541,.635,.107],[.541,1.102,.107],[.121,.823,.107],chalk)
  h.quad([.202,-1.107,.107],[1.28,-1.107,.107],[1.28,-.758,.107],[.202,-.758,.107],chalk)
  for(let j=0;j<2;j++) {
    const wave=(i,d)=>[i*.16,-1.438-j*.19+.075*Math.cos(i*.986)+d,.11]
    for(let i=-9;i<9;i++)h.quad(wave(i,0),wave(i+1,0),wave(i+1,.062),wave(i,.062),j?copper:brass)
  }
  h.pop()
}
