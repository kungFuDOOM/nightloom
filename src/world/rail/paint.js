import { CanvasTexture } from 'three'
import { rng } from '../batch.js'
import { riders } from './riders.js'
import { graffiti } from './lettering.js'
import { frontPanels } from './cab.js'

// Every strip is painted from the wheels up. All units here are metres.
const w = 2048, h = 2640
const mid = 768, scale = 84
const skin = 222, people = 180, wall = 6 * (skin + people)
export const doors = [-6.9, -2.3, 2.3, 6.9]
export const seats = [-4.6, 0, 4.6]
export const sheet = { w, h, mid, scale, skin, people, wall }
const route = ['K', 'V']
function patch(x, y, dx, dy) {
  return [[x/w,1-(y+dy)/h], [(x+dx)/w,1-(y+dy)/h], [(x+dx)/w,1-y/h], [x/w,1-y/h]]
}
export const sideUV = i => patch(mid - 9 * scale, i * skin + 5, 18 * scale, 2.5 * scale)
export const fanUV = patch(1548, 16, 296, 296)
export const logoUV = i => patch(1580 + i * 124, 356, 112, 112)
export const roofUV = patch(1552, 500, 280, 2048)
export const whiteUV = [1680 / w, 1 - 2600 / h]
export const cabUV = patch(1864, 8, 176, 156)
export const doorUV = patch(1864, 180, 126, 324)
export const screenUV = n => patch(1864, 520 + 234*n, 132, 220)
export const signUV = line => patch(1864, 1224 + line*58, 176, 39)
export const numberUV = (line,i) => patch(1864, 1360 + (6*line+i)*46, 108, 32)
export const ventUV = patch(1864, 1896, 176, 80)
export const grilleUV = patch(1864, 2000, 176, 260)

function color(c, style, x, y, width, height, r = 0) {
  c.fillStyle = style
  if (r) {
    c.beginPath()
    c.roundRect(x, y, width, height, r)
    c.fill()
  } else c.fillRect(x, y, width, height)
}

function fade(c, x1, y1, x2, y2, ...stops) {
  const g = c.createLinearGradient(x1, y1, x2, y2)
  for (const [pos, style] of stops) g.addColorStop(pos, '#' + style)
  return g
}

function label(c, text, x, y, size, tint) {
  c.save()
  c.translate(x,y)
  c.scale(.01,-.01)
  c.font = '900 ' + 100 * size + 'px Arial, sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = tint
  c.fillText(text, 0, 0)
  c.restore()
}

function wear(c, random) {
  // Water marks drag down the side, rubbed back into narrow streaks by the wash.
  for (let i = 0; i < 105; i++) {
    const x = random() * 18 - 9, y = .8 + 2.48 * random(), s = .2 + .8 * random()
    for (let j = 0; j < 7; j++) {
      const dx = x + .36 * random() * s
      color(c, j % 3 ? '#3e283f16' : '#ffdbbb14', dx, y + .06 * random(), s * (.006 + random() * .09), -random() * .26)
    }
    color(c, '#3e283f25', x, y, .014, -.4 * random())
  }
  for (let i = 0; i < 460; i++) {
    const x = random() * 18 - 9, y = i % 3 ? .85 + 2.37 * random() : .86 + .81 * random()
    const dx = .02 + .11 * random()
    color(c, i % 4 ? '#51304733' : '#ffecc980', x, y, dx, .01 + random() * .026)
    color(c, '#42314e35', x + .5 * dx, y + .014, dx * .8, .033)
    color(c, '#42314e24', x + .1 * dx, y + .028, dx * .42, .013)
  }
}

function aperture(c, x, y, width, height, split) {
  const top = y + height, start = x - width / 2
  const chrome = fade(c, start, y, start-.07, top, [0,'ecf1ff'],[.19,'826e93'],[.48,'332f4d'],[.93,'b0c2de'],[1,'f3b7bc'])
  color(c,'#4a395976', start-.09, y-.089, width+.179, height+.194, .155)
  color(c,'#1c2132', start-.07, y-.07, width+.14, height+.14, .146)
  color(c,chrome, start-.049, y-.049, width+.098, height+.098, .124)
  color(c,'#202439', start-.026, y-.026, width+.052, height+.052, .107)
  c.globalCompositeOperation = 'destination-out'
  color(c,'#000',start,y,width,height,.087)
  c.globalCompositeOperation = 'source-over'
  if (split) {
    color(c,'#2c3247',start,split-.024,width,.048)
    color(c,'#c0c4d4',start,split+.006,width,.016)
  }
}

function exterior(c, i) {
  const random = rng(40124 + i * 43)
  const steel = fade(c, 0,.8,.025,3.3,[0,'353748'],[.05,'727487'],[.14,'838ca0'],[.27,'8c8996'],
    [.31,'a9a8ab'],[.47,'b2afb5'],[.7,'898693'],[.79,'aea4a9'],[.93,'938f95'],[1,'515064'])
  color(c, steel,-9.1,.77,18.2,2.58)
  for (let j = -8.8; j < 9; j += .5 + 1.24*random()) {
    color(c, random() < .5 ? '#fef2dd17' : '#19152816', j,.8,.34 + .9 * random(),2.51)
    color(c, '#41425734',j,.8,.012,2.51)
    color(c, '#fff4e655',j+.012,.8,.009,2.51)
  }
  if (i === 1 || i === 4) {
    color(c, i === 1 ? '#3a616e' : '#913c53', -9,1.57,18,1.35)
    color(c, '#ceb782', -9,2.74,18,.036)
    color(c, i === 1 ? '#628078' : '#b76262', -9,2.8,18,.095)
    color(c, '#dbbc8c', -9,1.62,18,.014)
  }
  for (let r = 0; r < 5; r++) {
    const level = 1.185 + r*.071
    color(c,'#282e40', -9,level,18,.024)
    color(c,'#cdc4c5',-9,level+.024,18,.023)
  }
  for (const x of doors) {
    color(c,'#222335', x-.89,.8,1.78,2.44,.02)
    for (const s of [-1,1]) {
      const l = x + s*.41 - .386
      color(c, fade(c,l,1.5,l+.064,3.24,[0,'626274'],[.44,'807c8a'],[1,'423748']),l,.84,.77,2.31)
      color(c,'#928993', l,.82,.016,2.3)
      color(c,'#c0beca', l+.742,.85,.02,2.27)
      color(c,'#4a4355',l+.1,.91,.56,.26,.026)
      color(c,'#ac9a9a',l+.105,.925,.55,.236,.021)
      for (let j = 0; j < 5; j++) color(c, '#734e5177', l+.16+j*.096,.948,.008,.18)
      color(c,'#ac4345',l+.304,3.016,.181,.071)
      color(c,'#eccabb',l+.331,3.043,.121,.015)
    }
    color(c, '#282236', x-.84,3.146,1.68,.069)
    color(c, '#ebe3db', x-.825,3.196,1.64,.019)
  }
  wear(c, random)
  graffiti(c,i)

  for (const x of seats) {
    aperture(c,x,1.79,2.12,1.12,2.42)
  }
  for (const x of doors) for (const s of [-1,1]) aperture(c,x+.4*s,1.4,.5,1.5)
  for (const x of [-8.3,8.3]) aperture(c,x,1.4,.53,1.5,2.09)
  for (const x of [-5.91,1.262]) {
    color(c,'#466886',x-.12,1.85,.23,.23,.114)
    label(c, '➜',x,1.965,.151,'#fef4ec')
  }
  for (const x of [-8.862, 8.862]) {
    color(c,'#423c49',x-.082,2.99,.16,.157,.075)
    color(c,'#152137',x-.06,3.01,.117,.112,.05)
  }
}

function compartment(c) {
  const random = rng(70829)
  color(c, fade(c,0,.81,0,3.32,[0,'66847d'],[.31,'9ad49c'],[.7,'e6ffc3'],[1,'afd298']),-9.1,.73,18.2,2.63)
  for (const x of [...seats, -8.3, 8.3]) {
    color(c, '#8ec09e', x-1.19,1.68,2.34,.94,.09)
    color(c, '#d9eab5', x-1.16,1.696,2.28,.88,.076)
    color(c, fade(c,0,1.83,0,2.54,[0,'90c5a2'],[.58,'a8d3a2'],[1,'73a48c']),x-1.14,1.717,2.24,.84,.064)
    for (let j = 0; j < 11; j++) {
      const px = x-1.06+.18*j
      color(c, j % 4 ? '#ded39e78' : '#67aeae77',px,1.73,.16,random() * .5)
      color(c,'#fef3c55f',px,1.76,.13,.092)
    }
    color(c,'#7c9782',x-1.1,2.18,2.17,.023)
    color(c,'#f6ffb8',x-1.1,2.2,2.17,.013)
    color(c,'#c8a36b',x-1.3,1.04,2.46,.42,.075)
  }
  for (const x of doors) {
    color(c,'#92c49c',x-.86,.89,1.72,1.98,.046)
    for (const s of [-1,1]) {
      const l = x+s*.41-.34
      color(c,'#c9efba',l,.91,.68,1.76)
      color(c,'#8ab397',l+.12,1.46,.48,1.06,.039)
      color(c,'#a7d7ae',l+.14,1.48,.44,1.02,.024)
      color(c,'#f5ffcb',l+.06,1.57,.013,1.02)
      color(c,'#739481',x+s*.94,1.01,.054,1.89)
      color(c,'#fcffd2',x+s*.94+.032,1.01,.019,1.89)
    }
  }
  color(c,'#83b88f',-9.1,2.81,18.2,.41)
  for (let j = -9; j < 9; j += .87) {
    color(c, ['#afe5a5','#ac887f','#86b8c3','#78bd8c'][Math.floor(4*random())],j,2.84,.81,.254,.02)
    color(c, '#e8ffce', j+.046,2.951,.36,.043)
    color(c, '#e8ffce98', j+.046,2.904,.28,.016)
  }
  color(c, '#f5ffe2',-9.1,2.714,18.2,.048)
  color(c, '#9cc6a2',-9.1,2.671,18.2,.025)
}

function fan(c) {
  c.save()
  c.translate(1696,164)
  color(c, '#898793', -155,-155,310,310)
  for (let j = 0; j < 4; j++) {
    color(c,'#342a3a',-124,-123,10,10,4)
    color(c,'#e5d1c3',-123,-123,8,5,2)
    c.rotate(Math.PI/2)
  }
  for (const [d, tint] of [[284,'#494052'],[278,'#eadeda'],[271,'#2d2535'],[266,'#666072'],[258,'#312d3b']]) color(c,tint,-d/2,-d/2,d,d,d/2)
  for (let j = 0; j < 8; j++) {
    c.beginPath()
    c.moveTo(0,0)
    c.quadraticCurveTo(72,-38,116,-32)
    c.lineTo(111,16)
    c.quadraticCurveTo(51,-16,0,0)
    c.fillStyle='#544b5a'
    c.fill()
    c.rotate(Math.PI/4)
  }
  for (let j = 0; j < 12; j++) {
    color(c,'#776e81',-2,-128,4,123)
    c.rotate(Math.PI/6)
  }
  for (let j = 0; j < 9; j++) {
    c.beginPath()
    c.arc(0,0,27+11*j,0,2*Math.PI)
    c.lineWidth=2.5; c.strokeStyle='#8a899e'; c.stroke()
  }
  color(c, '#a6a1a5', -19,-19,38,38,19)
  color(c, '#5a5165', -12,-12,24,24,12)
  c.restore()
}

function roof(c) {
  c.save()
  const random = rng(1285)
  c.beginPath()
  c.rect(1540,490,310,2068)
  c.clip()
  color(c,fade(c,1552,0,1832,0,[0,'87879f'],[.17,'a69eaf'],[.47,'bcb4b1'],[.8,'928c99'],[1,'aeabbd']),1540,490,310,2068)
  for (let j = 0; j < 46; j++) {
    const x = 1552 + j*6
    color(c,'#e8d5c035',x,490,1,2068)
    color(c,'#56475c55',x+1,490,1,2068)
  }
  for (let j = 0; j < 13; j++) {
    const y = 506 + j*169
    color(c,'#474052',1540,y,310,2)
    color(c,'#cabeaf',1540,y+2,310,3)
    color(c,'#42314620',1540,y,310,22)
  }
  for (let j = 0; j < 1800; j++) {
    const x = 1550 + random()*290, y = 490 + random()*2068
    color(c,j&1 ? '#f9e0b913' : '#38324221', x, y,1+random()*14,random()*48)
  }
  c.restore()
}

export function paint(low = false) {
  const canvas = document.createElement('canvas')
  const resolution = low ? .75 : 1
  canvas.width = w*resolution; canvas.height = h*resolution
  const c = canvas.getContext('2d',{willReadFrequently:true})
  c.scale(resolution,resolution)
  function layer(y, bottom, fn) {
    c.save()
    c.beginPath()
    c.rect(0, y, 1536, bottom-y)
    c.clip()
    c.translate(mid, y)
    c.scale(scale,-scale)
    fn()
    c.restore()
  }
  for (let i = 0; i < 6; i++) {
    layer(i*skin,(i+1)*skin,() => { c.translate(0,-3.3-5/scale); exterior(c,i) })
    layer(6*skin+i*people,6*skin+(i+1)*people,() => { c.translate(0,-3.04-4/scale); riders(c,i) })
  }
  layer(wall,h, () => { c.translate(0,-3.3-5/scale); compartment(c) })
  fan(c)
  roof(c)
  frontPanels(c)
  for (let i = 0; i < 2; i++) {
    color(c, '#242437',1572+i*124,348,128,128)
    color(c, i === 0 ? '#22b49e' : '#ffa72b',1582+i*124,358,108,108,54)
    c.save()
    c.translate(1636+i*124,412); c.scale(1,-1)
    label(c, route[i],0,1,74,'#ffffff')
    c.restore()
  }
  color(c,'white',1600,2560,160,80)
  const map = new CanvasTexture(canvas)
  map.name = 'El • steel, passengers and reflected light'
  map.anisotropy = low ? 2 : 4
  return map
}
