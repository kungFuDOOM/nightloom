// Paint shared by lettering, display windows and entrances.
export const ink = '#1c1931', pine = '#294447', paper = '#ffe8b6', gold = '#ffbc67'
export const rose = '#e55851', sky = '#76c2c1', plum = '#55334c', pearl = '#fcf8de'

export function rect(c, color, x, y, w, h) {
  c.fillStyle = color
  c.fillRect(x, y, w, h)
}

export function oval(c, color, x, y, rx, ry=rx, angle=0) {
  c.beginPath()
  c.ellipse(x,y,rx,ry,angle,0,Math.PI*2)
  c.fillStyle=color
  c.fill()
}

function points(c, p) {
  c.beginPath()
  c.moveTo(p[0],p[1])
  for (let i=2;i<p.length;i+=2) c.lineTo(p[i],p[i+1])
}

export function plane(c, color, ...p) {
  points(c,p)
  c.fillStyle=color
  c.fill()
}

export function stroke(c, color, w, ...p) {
  points(c,p)
  c.strokeStyle=color
  c.lineWidth=w
  c.stroke()
}

export function cut(c,color,path,width) {
  const shape=new Path2D(path)
  if(width) {
    c.lineWidth=width
    c.strokeStyle=color
    c.stroke(shape)
  } else {
    c.fillStyle=color
    c.fill(shape)
  }
}

export function fade(c,x,y,X,Y,...colors) {
  const g=c.createLinearGradient(x,y,X,Y)
  for (let i=0;i<colors.length;i++) g.addColorStop(i/(colors.length-1),colors[i])
  return g
}

export function glow(c,x,y,r,color) {
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color)
  g.addColorStop(1,color.slice(0,7)+'00')
  rect(c,g,x-r,y-r,r*2,r*2)
}

// Small print only. The fascia type and the shopkeepers' signatures are drawn by hand.
export function label(c, color, text, x, y, w, h, font='bold 20px sans-serif') {
  c.font = font
  c.fillStyle = color
  c.textAlign = 'center'
  c.save()
  c.translate(x,y)
  c.scale(w / Math.max(1,c.measureText(text).width),h/14)
  c.fillText(text,0,7)
  c.restore()
}

export function turn(c,x,y,angle=0,s=1,sy=s) {
  c.save()
  c.translate(x,y)
  if(angle) c.rotate(angle)
  if(s!==1 || sy!==1) c.scale(s,sy)
}

export function frame(c,col,x,y,w,h,l=1) {
  c.lineWidth=l
  c.strokeStyle=col
  c.strokeRect(x,y,w,h)
}

export function leaf(c,col,x,y,w,h,lean) {
  c.beginPath()
  c.moveTo(x,y)
  c.quadraticCurveTo(x+lean*.45-w,y-h*.87,x+lean,y-h)
  c.quadraticCurveTo(x+lean*.5+w,y-h*.65,x,y)
  c.fillStyle=col
  c.fill()
}
