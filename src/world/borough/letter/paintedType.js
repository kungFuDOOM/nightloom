// Two small signwriters' alphabets drawn on an eleven-unit cap. Curved overshoots,
// different advances and slightly dipping crossbars survive a distant street view.
const block = {
  A:'M0 11 L3.5 0 H4 L7.3 11 M1.7 7.2 L5.8 7',
  B:'M0 0 L.1 11 H4 C8.5 11 8.3 5.3 4.6 5.3 H0 M.1 0 H4 C7.9 0 7.8 5.1 4.4 5.3',
  C:'M7 3 C6.7 -1 0 -1.7 0 4.2 V6.8 C0 12.8 6.4 12 7.1 8',
  D:'M0 0 L.1 11 H3.4 C6.5 11 7.4 8.7 7.4 5.6 C7.4 .9 5.6 0 3.5 0 Z',
  E:'M6.9 .1 L.1 0 L0 11 L7 10.9 M.2 5.3 H5.4',
  F:'M0 11 L.1 0 L7 .1 M.2 5.2 L5.6 5.1',
  G:'M7.1 2.2 C5 -1.6 -.3 -1 .1 5 L.2 7.4 C.5 13 7.4 11.9 7.2 8 L7.1 6 H4.7',
  H:'M.1 0 L0 11 M7 0 L7.1 11 M0 5.6 L7 5.3',
  I:'M0 0 L.1 11',
  Í:'M0 0 L.1 11 M.2 -2 L2.3 -3.4',
  J:'M6.5 .1 L6.6 7 C6.6 12.5 .5 12.2 0 8.1',
  K:'M0 0 L.1 11 M6.6 .2 L.4 6.8 M3.1 4.8 L7.1 10.9',
  L:'M.1 0 L0 11 L6.6 10.9',
  M:'M0 11 L.4 0 H.7 L4.5 7 L8.6 0 H8.9 L9 11',
  N:'M.1 11 L0 0 L.3 0 L6.9 11 H7.2 L7.1 0',
  O:'M3.5 -.2 Q7.2 -.2 7.2 4.4 V6.4 Q7.2 11.1 3.5 11.1 Q0 11 0 6.6 L.1 4 Q.2 0 3.5 -.2 Z',
  P:'M.1 11 L0 0 H3.9 C8 0 8.1 6 4 6 H.4',
  Q:'M3.6 -.2 Q7.2 0 7.2 4.3 V7 Q7 11.1 3.5 11.1 Q0 11.1 0 7 V4 Q0 -.2 3.6 -.2 Z M4.8 8.9 L7.9 11.8',
  R:'M.2 11 L0 0 H4 C8.1 .1 8 5.7 4.3 5.8 L.3 5.9 M3.8 6 L7.1 11',
  S:'M6.5 2 C4.7 -1.7 -.1 -.3 0 2.5 C0 4.1 1.6 4.7 3.9 5.6 C9.9 7.6 5.3 14.1 0 9.5',
  T:'M-.2 0 H7.4 M3.6 .3 V11',
  U:'M0 0 L.1 7.2 C.1 12.4 7.1 12.5 7.1 7 V0',
  V:'M0 .1 L3.5 11 H3.8 L7.4 .1',
  W:'M0 0 L1.7 11 H2.2 L5.1 4 L8 11 H8.3 L10.4 0',
  X:'M0 11 L7.1 0 M.3 0 L7.2 11',
  Y:'M0 0 L3.6 5.8 L7.3 0 M3.6 5.8 L3.4 11',
  Z:'M0 0 H7 V.3 L0 10.7 V11 H7.2',
  "'":'M.6 -.3 L0 2.1',
  '•':'M0 5.1 L.1 5.7',
  '&':'M8 11 C3 7.5 -1 3.6 1.8 .8 C4.6 -2 8.1 2.2 3.5 4.8 C-4 8.8 2.4 14 6 9.6 L8 6.9',
  '0':'M3 -.1 C7 -.1 7 11 3 11 C-1.1 11 -1.1 -.1 3 -.1',
  '1':'M0 1.9 L2 .1 H2.2 L2.3 11',
  '2':'M0 2.2 C.4 -.9 6 -.9 6 2.4 C6 4.8 1.5 7.4 0 11 H6.1',
  '4':'M4.9 11 V0 H4.3 L0 7 H6.5',
  '5':'M6.5 0 H.4 V4.7 C7.1 2.9 8 10.2 4 11 Q1 11.5 .1 9.5',
  '9':'M5.9 5.5 C-1.8 9 -1.6 -.2 2.8 0 Q6 0 6 4 V7 Q6 12 1.3 10.9',
  ' ':''
}

const cursive = {
  a:'M5 5.4 C2 1.2 -1 7.1 .6 10 Q2.5 12.4 5 5 L5.3 4 C4 11 5.8 12.5 8 8',
  b:'M0 8 C8 -4 .8 -5 .9 6 C.9 13 4.8 11.1 5.4 7 C5.8 2 2 3 2.6 6 Q3.1 11 7.4 8',
  d:'M5 5.4 C2 1.2 -1 7.1 .6 10 C2 13.2 5 7.5 5.8 -1 Q4.4 15 8 8',
  e:'M0 8 C7 7 5 1.2 1.8 4.4 C-1.6 7.7 .5 14.6 7 8',
  g:'M5.2 5.4 C2 -.7 -2 12 2 10.7 C4.1 10.1 5 6 6 4 C5.8 27 -4 12.8 8 8',
  h:'M0 8 C7 -3 .9 -5 .8 5.2 V10.9 C3 -1 5.6 3.7 5.5 7.6 Q5.4 14 8 8',
  i:'M0 8 L1.1 4.4 Q.5 15 4.6 8 M1 1.9 L1.4 1.4',
  k:'M0 8 C7 -3 .9 -5 .8 5.2 V10.9 C3 -2 9 5 2.9 7 C4.7 8.5 4 14.5 8 8',
  l:'M0 8 C6.8 -3 1 -4 1 4 C.5 10 1.5 13.4 4.6 8',
  m:'M0 8 L.9 4 V10.8 C2 1.7 4.9 .8 4.9 10.8 C6.4 2 9.3 2 9.2 7.9 Q9.6 14 12 8',
  n:'M0 8 L.9 4 V10.8 C3 1 5.4 2 5.4 7.2 Q5.6 14.5 8 8',
  o:'M4.8 4.8 C1.4 1.4 -1.4 8.3 1.1 10.3 C4.4 13.1 6.8 1.8 3.7 5 Q3.2 8 7.3 8',
  p:'M0 7 L1.5 4 L1.2 15.4 C1 -1 7.8 2.8 5.6 8.4 C4.9 10.8 2 10.7 2.7 8.4 Q4.8 12 8.1 8',
  r:'M0 8 Q1 5 1.4 3.6 L4.8 4.6 C3.6 8.4 3.9 14 7.4 8',
  s:'M-.2 8.5 L2.6 4 Q3 2.5 2 3.9 C1.4 5 5 7.6 4.9 9.2 Q4.7 12.5 .6 10',
  t:'M0 8 L1.7 .2 C.7 8.3 .7 15 5 8 M-1 4.4 L4.4 4',
  u:'M0 8 L.8 4.4 C-.4 14.8 4.1 11.2 5.2 4.3 Q4.6 15 8.1 8',
  v:'M0 8 L.8 4.2 Q0 16 5.1 6.4 C6.8 1.2 2 7.2 8 8',
  w:'M0 8 L.8 4.2 Q-.1 16 4.5 5.6 Q4.5 15 8.2 6.4 C10.4 1.3 5 7 11 8',
  y:'M0 8 L1 4.1 C.1 11 2.8 14.8 5.4 4.3 Q5.7 16 3.8 15.8 C-1.9 16.3 6.4 9 8 8'
}

const advances={I:.3,Í:.3,M:9,W:10.5,' ':2.2,"'":1,'•':.7,'&':8.3,'1':2.3,
  a:7,b:6.6,d:7.1,e:5.9,g:7,h:7,i:3.9,k:7,l:3.7,m:11.2,n:7,o:6.5,p:7.2,r:6.1,s:5.9,t:4.2,u:7.2,v:7.1,w:10.4,y:7.1}
const shapes={}

// All drawing uses the same matrix, including drop shadow and the inline.
export function type(c, text, x,y,w,h, color,
    {weight=2.15,gap=4.5,slant=0,shadow,inline,script=false,arch=0}={}) {
  let length = -gap + weight + Math.abs(slant)*10
  for(const ch of text) length += (advances[ch] ?? 7)+(cursive[ch] ? 0 : gap)
  c.save()
  c.translate(x-w*.5,y-h*.5)
  c.scale(w/length,h/(11+weight))
  c.translate(weight*.5+Math.max(slant*10,0),weight*.5)
  c.lineJoin=script ? 'round' : 'bevel'
  c.lineCap=script ? 'round' : 'square'
  c.transform(1,0,-slant,1,0,0)
  let pos=0
  for(const ch of text) {
    const width=advances[ch] ?? 7
    if(ch!==' ') {
      const p=shapes[ch] ??= new Path2D(block[ch] ?? cursive[ch])
      const center=(pos+width*.5)/length-.5
      c.save()
      c.translate(pos,arch*(center*center*4-.45))
      c.lineWidth=weight
      if(shadow) {
        c.save()
        c.translate(.62,.93)
        c.strokeStyle=shadow
        c.stroke(p)
        c.restore()
      }
      c.strokeStyle=color
      c.stroke(p)
      if(inline) {
        c.strokeStyle=inline
        c.lineWidth=weight*.32
        c.stroke(p)
      }
      c.restore()
    }
    pos+=width+(cursive[ch] ? 0 : gap)
  }
  c.restore()
}
