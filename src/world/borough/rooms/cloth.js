// Leave a little of the wall visible through the slats. The tilt grows
// towards the foot, where a cord has caught or a wooden slat has bowed.
export function slats(p, y, tilt=0, tint='#ffd591') {
  const { c, w, poly, line, rect, fade, random, low, ink } = p
  const pitch = 3.7+random()
  poly(fade(0,0,0,y, ink+'ae',low+'74'),-7,-7,w+8,-7,w+8,y+tilt+4,-7,y+3)
  const stop = Math.ceil(y/pitch)
  const cloth = fade(2,0,w,0,low+'dd',tint+'aa',tint+'de',low+'bd')
  for (let i=0; i<=stop; i++) {
    const a = y-i*pitch, b = a+tilt*(1-i/stop)
    const bend = random()<.085 ? 1.4 : 0
    poly(cloth, -8,a,w*.42,(a+b)*.5-bend,w+9,b, w+9,b-3.1,-8,a-3.4)
    line('#ffe4bb4b',.55,-8,a-2.8,w+7,b-3.1)
  }
  poly('#301e36',-8,y,w+8,y+tilt,w+8,y+tilt+2.4,-8,y+2.4)
  line('#ffc57e90',.6,-8,y+1,w+8,y+tilt+1)
  for (const x of [w*.17,w*.83]) {
    const end = y+tilt*x/w
    rect('#4f243b8c',x,-6,1,end+6)
    line('#33172f94',.45,x+1.4,-5,x+1.5,end-1)
  }
  // Pair of hanging pulls.
  const x = random() < .5 ? 3.8 : w-4
  c.save()
  c.translate(x, y+tilt*x/w)
  line(ink,.5,0,0,-.4,18,1.1,21,1.8,0)
  poly(ink,-1,17,.6,16,1,21,-1.5,21)
  c.restore()
}

export function shade(p,y,color='#edb97f',tilt=0) {
  const { w, low, poly, fade, line, rect } = p
  poly('#27173166',-8,-7,w+8,-7,w+8,y+tilt+4,-8,y+4)
  poly(fade(-5,-4,w*.7,y,low+'f7',color+'eb',color+'e9'),
    -8,-9,w+8,-9,w+8,y+tilt,-8,y)
  line(low,1.2,-8,y,w+8,y+tilt)
  line('#ffeccaac',.8,-8,y-2,w+8,y+tilt-2)
  const x = w*.53, v = y+tilt*.53
  rect('#3a2139',x,v,.65,7)
  poly('#352035',x-1,v+6,x+1,v+6,x+2,v+10,x-2,v+10)
}

// Edge of a heavy drape, gathered and tied, or left to hang straight.
export function drape(p,right,width,tint='#78364a',gather=.48) {
  const { c, w, path, poly, line, fade, ink, light } = p
  c.save()
  c.translate(right ? w : 0,0)
  c.scale((right ? -1 : 1)*width/26,1)
  const m = 26*gather
  path(fade(0,-6,15,101,ink,tint,ink+'ed'),
    'M-14 -8 H27 Q24 19 '+m+' 60 L24 108 H-15Z')
  poly('#180e2e99',-3,-7,6,-8, m*.33,61, 7,106, -1,107)
  poly('#fec89540',9,-7,14,-7,m*.66,54,m*.36,63,10,105,6,98,m*.28,57)
  poly('#2b163c8f',17,-8,21,-6,m,59,m*.71,65,m+6,108,m*.5,70)
  poly(light+'7f',23,-6,26,-6,m,60,m-1,54,21,2)
  poly(light+'52',m,58,24,106,20,105,m-2,64)
  line('#ffd3998b',.6,m-3,67,13,93)
  if (gather<.7) {
    poly('#281632',-4,64,m+1,58,m+1.7,62,-4,69)
    line('#f3b76f',1,-4,64,m+1,58,m+2,68)
    poly('#c8895f',m+1,68,m+3,68,m+5,76,m,75)
  }
  c.restore()
}

export function voile(p,x,width,tint='#ffd9b6',opacity=.58) {
  const { c, rect, poly, fade, random, low, light } = p
  c.save()
  c.globalAlpha *= opacity
  rect(fade(x,10,x+width,82,low,tint,light),x,-7,width,115)
  let j=x
  while (j<x+width) {
    const end = j+2+random()*3
    poly('#4a295744',j,-6,end,-6,j+1,51,j+2,107,j-.5,107)
    poly('#fff4e863',j-1,107,j+2,21,j+4,25,j+.4,107)
    j=end+2+random()*3
  }
  c.restore()
}

export function cafe(p,y) {
  const { rect, poly, oval, line, fade, w, low } = p
  line('#39213b',1,-7,y,w+8,y-.5)
  rect(fade(0,y,4,106,'#ffebb999','#ffe3a7d6',low+'de'),-8,y+3,w+18,110-y)
  for (let x=-6; x<w+8; x+=6) {
    oval('#ffe8b2cf',x,y+3,3.4,3.3)
    line('#603249b8',.7,x,y-1.5,x-.5,y+2)
    poly('#41204542',x,y+7,x+2,y+3,x+1,110,x-1,110)
  }
}
