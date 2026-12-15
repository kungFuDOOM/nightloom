// The sign painter's block alphabets. Pen sizes are in hundredths of cap height.
const strokes = {
  A:'M9 98L35 9H45L71 98M18 70H62',
  B:'M11 50H43C73 50 77 9 43 9H11V91H46C81 91 75 50 43 50',
  C:'M69 32C66 0 9 -4 10 44V58C9 106 66 100 69 67',
  D:'M11 91V9H36Q70 9 70 43V57Q70 91 36 91Z',
  E:'M72 9H11V91H72M11 49H61',
  F:'M73 9H11V99M11 50H61',
  G:'M69 32C65 1 10 -5 10 44V58Q10 92 40 92Q69 92 69 71V54H43',
  H:'M11 1V99M69 1V99M11 49H69',
  I:'M18 1V99',
  J:'M69 1V64C69 100 10 104 10 62',
  K:'M11 1V99M71 4L10 57M34 40L73 96',
  L:'M11 1V91H72',
  M:'M11 99V9H16L41 58L66 9H71V99',
  N:'M11 99V9H14L66 91H69V1',
  O:'M70 43C71 -3 9 -3 10 43V57C9 103 71 103 70 57Z',
  P:'M11 99V9H44C79 9 79 57 44 57H11',
  Q:'M69 43C70 -3 9 -3 10 43V57C9 103 70 103 69 57ZM43 65L75 100',
  R:'M11 99V9H44C78 9 79 53 44 53H11M41 53L71 96',
  S:'M68 31C65 -4 8 5 12 31C15 54 67 44 68 69C70 98 10 101 10 68',
  T:'M3 9H77M40 9V99',
  U:'M11 1V63C10 102 70 102 69 63V1',
  V:'M9 3L36 92H44L71 3',
  W:'M8 3L24 91H29L48 39H50L68 91H73L89 3',
  X:'M10 5L70 95M10 95L70 5',
  Y:'M8 5L39 52H41L72 5M40 50V99',
  Z:'M6 9H70V12L10 88V91H75',
  3:'M11 28C19 -6 77 5 65 34Q59 50 31 50C77 47 78 76 58 88Q21 102 9 70',
  9:'M67 48C25 78 -7 37 19 16Q39 -1 60 17Q74 29 64 69Q54 102 18 87',
  '.':'M11 81V99',
  ' ':''
}
const widths = {I:36,M:83,W:97,'.':22,' ':30}
const letter = {}

export function caps(c, word, x,y,w,h, color, pen=18, spacing=10, slope=0) {
  let span=-spacing
  for (const a of word) span+=(widths[a]??80)+spacing
  c.save()
  c.transform(w/span,0,-slope*h/100,h/100,x+slope*h,y)
  c.lineWidth=pen
  c.strokeStyle=color
  c.lineJoin='round'
  c.lineCap='butt'
  for (const a of word) {
    c.stroke(letter[a]??=new Path2D(strokes[a]))
    c.translate((widths[a]??80)+spacing,0)
  }
  c.restore()
}

export function path(c,color,contour,pen=0) {
  const p=new Path2D(contour)
  if (pen) {
    c.lineWidth=pen
    c.strokeStyle=color
    c.stroke(p)
  } else {
    c.fillStyle=color
    c.fill(p,'evenodd')
  }
}

export function dot(c,color,x,y,rx,ry=rx,tilt=0) {
  c.beginPath()
  c.ellipse(x,y,rx,ry,tilt,0,Math.PI*2)
  c.fillStyle=color
  c.fill()
}

export function rect(c,color,x,y,w,h) {
  c.fillStyle=color
  c.fillRect(x,y,w,h)
}

export function wash(c,x,y,w,h, ...colors) {
  const g=c.createLinearGradient(x,y,x+w,y+h)
  colors.forEach((ink,i)=>g.addColorStop(i/(colors.length-1),ink))
  return g
}

export function glint(c,color,x,y,r) {
  c.save()
  c.translate(x,y)
  c.scale(r,r)
  path(c,color,'M-1 0Q0-.04 0-1.6Q0-.04 1 0Q0 .04 0 1.6Q0 .04-1 0')
  c.restore()
}
