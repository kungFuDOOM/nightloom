import {ink,pine,paper,pearl,rose,gold,rect,stroke,oval,cut,turn} from './ink.js'
import { mug } from './stage.js'

// Small profiles seen through glass. The eye line remains close to y=70
// even at different depths. A fuller range of colors falls on the counter.
const coats=['#5d3145','#26314a','#1e3a45','#42223d','#875047','#423148','#364957','#8b3d33']
const skins=['#c16b4b','#784047','#a46350','#e89a6c','#9a4e44','#704047','#ae715e']
const hair=['#231933','#321b31','#1d182e','#241d31','#42253b','#3a243a','#4d3643','#171b32']
const tones=['#a4443a','#70515f','#3d6969','#734557','#b86641','#574160','#687483','#d04937']
const catchlight='#fbb471'

function profile(c,id,tone,tilt) {
  turn(c,.4,10,tilt)
  const color=hair[id%8]
  // Chin, nose, brow. The far cheek catches a thin sliver of the display light.
  cut(c,tone,'M-5 -3 Q-4 -10 3 -8 Q6 -7 6 -3 L7.5 0 6.1 .5 6 3 Q5 4.4 2.2 4 L2.8 7 -2 9 -3 4 Q-6 1 -5 -3')
  cut(c,catchlight,'M5 -5 L6 -3 7.5 .1 6.5 .2 M5.8 2 L6 2.8 4.8 3.6')
  cut(c,'#33172f70','M-4 -4 L4 -6 2 .4 3.1 3 1.6 6 -1.4 8 -3 2Z')
  if(id%7===3) {
    cut(c,color,'M-5 3 Q-10 -8 -5 -11 Q0 -15 6 -9 L7 -6 3 -6 2 -2 1 -2 Q-3 -2 -1 1 L0 8Z')
    cut(c,color,'M-5 -4 Q-14 -2 -9 12 Q-6 19 -13 23 Q-4 24 0 12 L-1 0Z')
  } else if(id%7===1 || id%7===6) {
    oval(c,color,-1,-6,7,7.8,-.4)
    for(let j=0;j<10;j++) {
      const a=j*.39+2.54
      oval(c,color,-1+6*Math.cos(a),-5+7.1*Math.sin(a),1.65+(j%3)*.4)
    }
    if(id%7===6) {
      oval(c,color,-5,-14,4.9,4.3)
      cut(c,catchlight,'M-10 -15 Q-9 -20 -2 -18 Q-9 -18 -10 -15')
    }
  } else {
    cut(c,color,'M-4 3 C-10 -4 -6 -11 -1 -11 Q5 -12 7 -8 L5 -6 2 -6 1 -2 Q-3 -4 -2 1 L-3 3Z')
    if(id%7===4) {
      oval(c,color,-7,-11,4)
      stroke(c,gold,.88,-8,-9,-5,-12)
      cut(c,color,'M-5 -11 Q3 -14 7 -7 L1 -8 L-3 -4')
    }
    if(id%7===2) {
      cut(c,rose,'M-6 -2 Q-8 -13 2 -12 Q7 -11 6 -7 L10 -6 4 -6 -4 -4Z')
      cut(c,'#c37a53','M-6 -4 Q-4 -12 4 -11 Q-6 -13 -6 -4')
      stroke(c,ink,.72,-1,-5,9,-6)
    }
    if(id%7===5) cut(c,color,'M.7 -2 L4 1.6 6.7 .9 Q6.1 6 4.1 6 Q1 4.9 .7 -2')
  }
  cut(c,'#ffb67a9e','M-6 -8 Q-2 -13 4 -10 Q0 -11 -6 -8')
  oval(c,tone,-.3,0,1.7,2)
  stroke(c,ink,.7,4,-2.1,5.5,-1.8)
  if(id%5===0 || id%5===1) {
    stroke(c,paper,.65,1,-2.7,6.9,-1.6)
    stroke(c,ink,.48,3,-1.3,3.7,.5,5.6,.7,6.5,-1.5)
  }
  if(id%3===0) oval(c,gold,-.5,1.9,.74)
  c.restore()
}

function pages(c) {
  cut(c,pine,'M8 30 L20 32 L28 26 L27 39 L19 44 L9 43 Z')
  cut(c,'#9d7356','M20 32 L28 26 L27 39 L19 44Z')
  cut(c,paper,'M8 30 Q14 28 20 32 Q23 27 28 26 L20 33 Z')
  stroke(c,gold,.7,10,32,18,34)
  stroke(c,ink,.9,20,33,19,43)
}

function arm(c,x,y,ex,ey,wx,wy,color,skin) {
  c.lineCap='round'
  stroke(c,ink,7.5,x,y,ex,ey,wx,wy)
  stroke(c,color,6,x-.4,y,ex-.55,ey-.5,wx-.7,wy)
  stroke(c,'#f8966473',.8,ex-1,ey-3,wx,wy-2)
  oval(c,skin,wx+1.8,wy-.7,3.5,2.1,-.34)
  oval(c,catchlight,wx+2.9,wy-2,2.1,.57,-.3)
}

// The origin of each figure is its crown. Direction +1 looks right.
export function neighbor(c,id,x,y,s,dir=1,task='wait') {
  turn(c,x,y,0,s*dir,s)
  const color=coats[id%8], tone=skins[id%7], light=tones[id%8]
  const apron=task==='pour'||task==='box'||task==='serve'
  const tilt=task==='read' || task==='box' || task==='pour' ? .33 : task==='cut' ? .13 : -.08
  const seated=task==='read'||task==='coffee'||task==='seated'
  const leg='#201c33'
  if(seated) {
    cut(c,leg,'M-10 42 L3 43 24 49 Q28 51 27 56 L28 81 33 86 23 86 18 61 -6 59 Q-15 56 -10 42')
    stroke(c,'#7a4258',1.3,1,47,22,51,25,55)
  } else {
    cut(c,leg,'M-10 45 L9 46 9 57 13 83 21 88 6 88 1 60 -5 87 -14 86 -11 68Z')
    stroke(c,'#694054',1.1,7,58,11,80)
  }
  if(task==='phone') arm(c,3,22,14,34,8,9,color,tone)
  if(task==='read') arm(c,1,23,10,34,26,36,color,tone)
  if(task==='serve') arm(c,3,24,15,39,25,36,color,tone)
  if(task==='cut') arm(c,1,22,15,24,25,19,color,tone)
  cut(c,color,'M-4 14 Q-12 15 -13 24 L-10 37 -13 49 11 49 8 36 Q13 31 4 18 L2 14Z')
  cut(c,light,'M-10 19 Q-7 14 -3 14 L5 20 7 30 6 35 3 30 -5 21Z')
  cut(c,'#14163191','M-11 21 L-2 36 -7 42 2 43 -7 47 -11 47 -10 35Z')
  if(apron) {
    cut(c,'#be835b','M3 18 L3 26 10 24 11 31 10 37 13 48 -4 48 1 38Z')
    stroke(c,paper,.85,2,19,1,27,8,26)
    stroke(c,'#69373f',.92,-1,42,6,42)
  }
  cut(c,'#da875a','M-7 17 L-3 14 5 18 1 20Z')
  profile(c,id,tone,tilt)
  if(task==='coffee' || task==='pour') {
    mug(c,17,task==='coffee' ? 21 : 30,1.15,paper)
    if(task==='coffee') cut(c,'#ffeabb66','M15 13 Q12 8 17 5 Q19 3 17 0',.75)
    arm(c,-7,22,-1,37,13,task==='coffee' ? 20 : 30,color,tone)
  } else if(task==='read') {
    pages(c)
    arm(c,-8,22,-5,38,11,39,color,tone)
  } else if(task==='cut') {
    arm(c,-7,22,3,31,22,24,color,tone)
    stroke(c,pearl,.8,23,24,31,19,25,24,31,23)
  } else if(task==='box' || task==='serve') {
    arm(c,-7,22,-2,39,18,40,color,tone)
  } else if(task==='lift') {
    arm(c,-6,22,9,19,19,2,color,tone)
  } else if(task==='phone') {
    rect(c,ink,3,8,4.1,7)
    stroke(c,paper,.7,6,9,6.5,14)
    arm(c,-7,22,-10,38,2,45,color,tone)
  } else {
    arm(c,-6,21,-11,37,-4,44,color,tone)
  }
  c.restore()
}

export function tabby(c,x,y,s=1) {
  turn(c,x,y,0,s)
  cut(c,ink,'M-7 0 C-10 -6 -7 -14 0 -17 L3 -22 6 -19 L10 -21 9 -16 Q10 -13 6 -11 L6 -1 9 0Z')
  cut(c,'#c48861','M7 -12 Q3 -8 6 -1 L3 -1 3 -9Z')
  cut(c,ink,'M-6 -1 C-14 0 -24 -3 -22 -9 C-20 -14 -12 -10 -17 -8',2.7)
  cut(c,gold,'M-8 -6 Q-8 -13 -1 -16 Q-7 -11 -8 -6')
  oval(c,paper,7,-15,.65)
  stroke(c,rose,.97,-.5,-11.8,6,-10.6)
  oval(c,gold,5.4,-9.8,1)
  c.restore()
}
