/*
 * Paint space is 100 high. One unit in the foreground is about two
 * centimetres. Keep near objects in this scale across all the openings.
 * The glass, exterior reveal and bars are projected in the facade shader.
 */
export function brushes(c) {
  function rect(color, x, y, w, h) {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  function trace(points) {
    c.beginPath()
    c.moveTo(points[0], points[1])
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i+1])
  }
  function poly(color, ...points) {
    c.fillStyle = color
    trace(points)
    c.fill()
  }
  function line(color, width, ...points) {
    c.strokeStyle = color
    c.lineWidth = width
    trace(points)
    c.stroke()
  }
  function path(color, d) {
    c.fillStyle = color
    c.fill(new Path2D(d))
  }
  function pen(color, width, d) {
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke(new Path2D(d))
  }
  function oval(color, x, y, a, b = a, angle = 0) {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, a, b, angle, 0, Math.PI*2)
    c.fill()
  }
  function fade(x, y, u, v, ...colors) {
    const g = c.createLinearGradient(x, y, u, v)
    for (let i = 0; i < colors.length; i++) g.addColorStop(i/(colors.length-1), colors[i])
    return g
  }
  function glow(color, x, y, radius) {
    const g = c.createRadialGradient(x, y, 0, x, y, radius)
    g.addColorStop(0, color)
    g.addColorStop(1, color.slice(0,7)+'00')
    rect(g, x-radius, y-radius, radius*2, radius*2)
  }
  function at(x, y, s, draw, mirror=false, tilt=0) {
    c.save()
    c.translate(x,y)
    c.scale(mirror ? -s : s,s)
    if (tilt) c.rotate(tilt)
    draw()
    c.restore()
  }
  return { c, rect, poly, line, path, pen, oval, fade, glow, at }
}

// The four hues in each wash run from the ceiling through the body of the
// room to the floor and then to the warm (or fluorescent) pool of light.
const washes = {
  cider:   ['#67415a','#d27553','#78313e','#ffd084'],
  plum:    ['#58325c','#b05163','#532c53','#ffa77b'],
  rose:    ['#82445e','#ea8864','#833349','#ffe0a2'],
  ochre:   ['#745059','#d68b52','#7c4948','#ffec98'],
  apricot: ['#795369','#e79e6f','#a14d4a','#ffe5b0'],
  pine:    ['#2d3b56','#477976','#3b3759','#ffd58a'],
  mint:    ['#466077','#6daba4','#344066','#d4f5cc'],
  ink:     ['#363353','#625275','#3d2c57','#f68f66'],
  lilac:   ['#3b4167','#74719a','#463759','#ffb797'],
  glass:   ['#354966','#53869c','#253758','#a1ebef'],
  bone:    ['#616278','#b39280','#5a4259','#fff2bb'],
  orchid:  ['#523862','#9e527a','#422b56','#f69590'],
  lake:    ['#373a6a','#505e8b','#392855','#6fb5f4'],
  jade:    ['#374961','#62867f','#3d3b54','#d6e398']
}

export function wall(p, palette, x, y, spread=70) {
  const [high, mid, low, light] = washes[palette]
  const { rect, fade, glow, w, random } = p
  p.light = light
  p.mid = mid
  p.low = low
  p.high = high
  rect(fade(x-8,-5,x+2,100,high,mid,low),-10,-10,w+20,120)
  glow(light+'db',x,y,spread)
  // Broad soft-edged coat, then a harder band at the change of plane.
  const side = x > w*.5
  const t = w*(side ? .15 : .85) + (random()-.5)*12
  rect('#3116373a',t,-6,side ? -t-8 : w-t+8,113)
  rect('#441d424b',t-1,-6,1,113)
  const ceiling = random()*16
  rect('#29183649',-10,-7,w+20,ceiling+7)
  rect('#ffba8e3b',-10,ceiling,w+20,.9)
}

// A few polishing marks and a faint ghost from the inner layer of glass.
// The stronger reflection (including the houses opposite) moves with the eye.
export function finish(p) {
  const { w, random, rect, fade, poly, line } = p
  const x = w*random()
  if (random() < .55) {
    const s = 7+random()*20
    const t = -22-random()*27
    poly(fade(0,0,0,94,'#f2d8ff24','#858adb04'), x,-6,x+s,-6,x+s+t,100,x+t,100)
    line('#ffcdc225',.6,x-3,-5,x+t*.7-4,70)
  }
  const edge = random() < .5 ? 0 : w
  const d = edge ? -1 : 1
  rect(fade(edge,0,edge+d*13,0,'#180d2961','#150e2800'),edge,-6,d*13,114)
  rect(fade(0,0,0,100,'#16142d54','#35234c00','#251c4b08','#28153245'),-9,-6,w+18,114)
  for (let i=0; i<4; i++) {
    const a = edge+d*(1+random()*w*.16)
    const b = random()*100
    poly('#fee9d43d',a,b, a+.8,b-2, a+.4,b+2+random()*8)
    rect('#16123742',a,b+4,1,.7)
  }
}
