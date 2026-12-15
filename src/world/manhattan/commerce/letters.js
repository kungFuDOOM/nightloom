import {trades} from './lease.js'

// A ten-unit sign painter's alphabet, with low crossbars, pinched bowls
// and splayed legs. The broad and narrow hands share these skeletons.
const pattern={
  A:'M0 10L3.35 0H3.65L7 10M1.4 6.4H5.6',
  B:'M0 0H3Q6.3 0 6.3 2.3Q6.3 4.6 3 4.6H0M3 4.6Q7 4.6 7 7.2Q7 10 3.4 10H0 M0 0V10',
  C:'M6.6 2Q5.7 0 3.6 0Q0 0 0 5T3.55 10Q5.7 10 6.8 7.7',
  D:'M0 0H2Q6.7 0 6.7 5T2 10H0Z',
  E:'M6.1 0H0V10H6.2M0 4.6H4.9',
  F:'M6 0H0V10M0 4.6H4.8',
  G:'M6.5 2Q5 0 3.7 0Q0 0 0 4.8Q0 10 3.4 10Q5.7 10 6.55 8V5.8H3.8',
  H:'M0 0V10M6.7 0V10M0 4.65H6.7',
  I:'M0 0H3.4M1.7 0V10M0 10H3.4',
  J:'M1.9 0H6.5M5.1 0V6.7Q5.1 10 2.6 10Q.5 10 0 7.5',
  K:'M0 0V10M6.3 0L0 6.5M2.5 4L6.7 10',
  L:'M0 0V10H5.8',
  M:'M0 10L.4 0L4.2 7.4L7.9 0L8.5 10',
  N:'M0 10V0L6.7 10V0',
  O:'M3.6 0Q7.1 0 7.1 5T3.6 10T0 5T3.6 0Z',
  P:'M0 10V0H2.7Q6.5 0 6.5 2.9T2.7 5.8H0',
  Q:'M3.6 0Q7.1 0 7.1 5T3.6 10T0 5T3.6 0ZM4 7.5L7.6 10.8',
  R:'M0 10V0H2.7Q6.4 0 6.4 2.5T2.7 5H0M2.8 5L6.9 10',
  S:'M6.1 1.6Q5.3 0 3.2 0Q.25 0 .25 2.3Q.25 4 3.2 4.8T6.6 7.5Q6.6 10 3 10Q1 10 0 8.1',
  T:'M0 0H7M3.5 0V10',
  U:'M0 0V6.35Q0 10 3.4 10T6.7 6.35V0',
  V:'M0 0L3.65 10L7.2 0',
  W:'M0 0L2.1 10L4.8 2L7.55 10L9.65 0',
  X:'M0 0L6.9 10M6.85 0L0 10',
  Y:'M0 0L3.55 5.15L7 0M3.55 5.15V10',
  Z:'M0 0H6.5L0 10H6.7',
  '&':'M7.8 10L2.6 4Q.95 2.1 2 1Q2.8 -.15 4.3 0T6 1.7Q6 3.1 2.7 4.8Q0 6.1 0 7.6Q0 10 3.1 10Q5.8 10 7.4 5.8M6.25 5.7H8.6',
  0:'M3 0Q6 0 6 5T3 10T0 5T3 0Z',
  1:'M0 2.55L2.4 0V10M0 10H5',
  2:'M0 2.1Q.65 0 3 0Q6 0 6 2.6Q6 4.1 4.1 5.9L0 10H6.1',
  3:'M0 1.2Q1.5 0 2.95 0Q6 0 6 2.2T2.6 4.7Q6.3 4.7 6.3 7.3Q6.3 10 2.8 10Q1 10 0 8.4',
  4:'M4.8 10V0L0 6.75H6.85',
  5:'M5.9 0H.9L.4 4.5Q1.9 4 3.3 4Q6 4 6 6.7T3 10Q1 10 0 8.4',
  6:'M5.6 1Q4.3 0 3.5 0Q.1 0 .1 6Q.1 10 3 10Q6 10 6 6.9Q6 4 3.3 4Q1.2 4 .15 6',
  7:'M0 0H6.2L1.8 10',
  8:'M3 4.6Q.2 4.6 .2 2.3Q.2 0 3 0T5.8 2.3Q5.8 4.6 3 4.6Q0 4.6 0 7.4Q0 10 3 10T6 7.4Q6 4.6 3 4.6',
  9:'M.5 9Q1.5 10 2.4 10Q6 10 6 4Q6 0 3 0Q0 0 0 3T3 6Q5.5 6 6 4'
}
const width={I:3.5,M:8.7,W:9.7,' ':3.8,'&':8.7,L:5.7,F:6,E:6,T:7,'1':5}
const script={
  a:'M5 5Q4 2 1.7 4.4T.6 9Q2 10.9 5.1 4Q4 11 7.1 8',
  b:'M0 9Q2 4 2 1Q1 -1 .4 2Q.1 4 0 9Q1.8 2 4 4Q6.3 6 3 9Q.9 10.5 0 8.2M4 8.1Q5.8 9 7.5 7.5',
  c:'M4.8 5.6Q4.5 2 1.7 4.5T1 9Q3.1 10.5 6.9 7.8',
  d:'M4.6 5.6Q4 2.4 1.6 4.6T.6 9Q2 10.5 5 4L6 0Q3.6 11.4 7.7 7.8',
  e:'M.2 7Q5.6 6.4 4 4.1Q2 2.9 .5 5.6T1.6 9.1Q4 9.9 7 7.8',
  f:'M5 1Q4 -1 2.7 1.5Q1 4 .2 11.3Q-.1 13.3 1.6 12Q2.7 10 1 8Q4 9 6 7.2M.3 4.1H5.4',
  g:'M4.8 5.6Q4 2 1.4 4.4T.6 9Q2 10.4 5 4Q4 12.7 1.2 12.7T3 10L7.3 7.3',
  h:'M.6 0Q1.6 1 0 9Q2.2 2.6 4.4 4Q5 4.5 4.4 7.7T7.5 7.5',
  i:'M1.7 4Q-.3 12 5.5 7.6M2.3 .7V1.1',
  j:'M2.8 4Q3 14 0 12.4Q-1.1 11.8 1 10L6 7.7M3.1 .7V1.1',
  k:'M1 0Q1.1 5 .1 9M.4 7L5 3.7M2.5 5.7Q4 11.5 7.4 7.6',
  l:'M.5 7Q4 4 2 0Q1 0 .3 5T5.1 7.7',
  m:'M0 4.1V9Q3 1.1 3.6 4.7Q4 7 3.5 9Q6.1 1.9 7.2 4.5Q7.5 5 7 7.5T10 7.5',
  n:'M0 4V9Q3.6 1 4.5 4.7Q4.9 5.9 4.5 7.8T7.5 7.7',
  o:'M3.1 3.9Q.4 3.3 .3 6.8Q0 10 2.4 9.4Q5 8.8 4.8 5.9T2.7 4Q2.9 6.9 7 6',
  p:'M.7 4L0 12M.6 7.1Q3 2.2 4.5 4T3.9 8.8Q2 10.3 .9 8.4Q4 9.5 7.3 7.7',
  q:'M4.8 5Q3.2 2.3 1.2 5T1.5 9Q3 9.5 5 4.4L4.6 12.1M4.8 10L7.6 7.5',
  r:'M-.7 7Q2 5 1 3.5Q-1 4 2.7 4.9L4.2 5Q2 11.5 7.2 7.6',
  s:'M-.3 6.7L3.7 3.1Q2.3 4.2 4.1 6.1T4 9Q1.5 10.3 .6 8.5Q4 9.4 7 7.5',
  t:'M2.4 .7L1 7.3Q.6 11 6 7.9M0 4H4.7',
  u:'M.8 4Q-1.2 10 1.5 9T5 4Q4 11.6 7.5 7.5',
  v:'M.6 4Q.6 7.4 2 9Q5.6 6.2 4.8 4Q4.6 6 7.4 5',
  w:'M.5 4Q-1 11.2 2.5 8.6Q4 7 3.9 4Q3.8 10.5 6 9Q8.6 7.3 7.5 4Q7.7 5.6 10 5',
  x:'M0 4L5.1 9M5 4L0 9',
  y:'M.5 4Q-.4 9 1.1 9T5 4Q5 12.7 1.7 12.7T2.9 10.4L7.4 7.7',
  z:'M0 4H5L0 9Q5 8 4.5 10T1.8 12.5Q.5 12.3 2.6 10.6L7.8 7.7'
}
const paths={}

export function lettering(c,text,x,y,w,h,paint,pen=1.52,tracking=2.9,tilt=0) {
  let length=-tracking
  for (const ch of text) length+=(width[ch]??6.83)+tracking
  c.save()
  c.translate(x,y-h*.5)
  c.scale(w/length,h/10)
  c.transform(1,0,-tilt,1,5*tilt-length*.5,0)
  c.strokeStyle=paint
  c.lineWidth=pen
  c.lineJoin=pen>1.7?'round':'bevel'
  c.lineCap='square'
  for (const ch of text) {
    if (pattern[ch]) c.stroke(paths[ch]??=new Path2D(pattern[ch]))
    c.translate((width[ch]??6.83)+tracking,0)
  }
  c.restore()
}

function brush(c,title,ink) {
  const name=title.toLowerCase().replace(/(?:^| )[a-z]/g,s=>s.toUpperCase())
  const advance=ch=>ch===' '?5.4:script[ch]?('ilj'.includes(ch)?4.5:ch==='m'||ch==='w'?9.4:6.85):(width[ch]??6.83)+2.4
  let widthInEm=0
  for(const ch of name) widthInEm+=advance(ch)
  const widthInPixels=Math.min(202,widthInEm*3.5)
  c.save()
  c.translate(129-widthInPixels*.5,12)
  c.scale(widthInPixels/widthInEm,2.92)
  c.transform(1,-.035,-.27,1,1,0)
  c.strokeStyle=ink
  c.lineJoin=c.lineCap='round'
  for(const ch of name) {
    if (ch!==' ') {
      c.lineWidth=script[ch]?1.29:1.36
      c.stroke(paths[ch]??=new Path2D(script[ch]||pattern[ch]))
    }
    c.translate(advance(ch),0)
  }
  c.restore()
  if (!/[gjpqy]/.test(name)) {
    c.beginPath()
    c.moveTo(121-widthInPixels*.48,43)
    c.quadraticCurveTo(104,38,137+widthInPixels*.49,39)
    c.quadraticCurveTo(103,40,121-widthInPixels*.48,43)
    c.fillStyle=ink
    c.fill()
  }
}

// The three ink separations hold unrelated signs. Every letter remains
// tintable in the shader, including the lifted gold edge and dark keyline.
export function marquees(c) {
  c.fillStyle='#000'
  c.fillRect(0,768,1024,384)
  c.save()
  c.globalCompositeOperation='lighter'
  for (let i=0;i<96;i++) {
    const k=i%32
    const ink=['#f00','#0f0','#00f'][Math.floor(i/32)]
    const id=Math.floor(i/6), title=trades[id][1+i%6]
    const fine=id===7||id===9||id===11||id===13||id===15
    const tilt=(i%7===1 || i%7===5)&&!fine?.166:0
    const pen=fine?1.12:[1.55,2.12,1.51,1.87,2.03,1.74][i%6]
    const track=fine?4.4:pen+.96
    const w=Math.min(213,title.length*(fine?22:23))
    c.save()
    c.translate(256*(k%4),768+48*Math.floor(k/4))
    const swash=(id<5 || id===12 || id===15) && i%3!==1
    if (swash) brush(c,title,ink)
    else if (id===6 || id===5 || id===14) {
      lettering(c,title,128,24,w*.88,31,ink,2.1,3.5,tilt)
      c.fillStyle=ink
      for(let j=0;j<3;j++) {
        c.fillRect(10,17+j*6,13+j*1.5,2.4)
        c.fillRect(246,17+j*6,-13-j*1.5,2.4)
      }
    } else lettering(c,title,128,24,w,fine?24:28,ink,pen,track,tilt)
    if (!swash && w<196 && id!==6 && id!==5 && id!==14) {
      c.fillStyle=ink
      for (const x of [21,235]) {
        c.save()
        c.translate(x,24)
        c.rotate(Math.PI*.25)
        c.fillRect(-3,-3,6,6)
        c.restore()
      }
    }
    c.restore()
  }
  c.restore()
}
