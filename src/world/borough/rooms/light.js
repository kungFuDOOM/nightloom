// Pool of light across a wall. Keep one sharp edge, lose the other in
// reflected colour. Small white touches register in the emission channel.
export function beam(p,x,y,r,length,color='#ffc865') {
  const { fade, poly } = p
  poly(fade(x,y,x,y+length,color+'9b',color+'17'),
    x-r*.3,y,x+r*.3,y,x+r,y+length,x-r*1.15,y+length)
}

export function pendant(p,x,y,s=1,style=0,light='#ffec9f') {
  const { at, glow, path, line, rect, oval, fade, ink } = p
  at(x,y,s,()=>{
    rect(ink,-.6,-120,1.2,117)
    glow(light+'8b',0,4,28)
    if (style===0) {
      // Metal, with a bare bulb just peeking out.
      path(ink,'M-12 1Q-11 -3 -3 -5L-3 -8H3V-5Q10 -3 12 1Z')
      path('#508a7b','M-10 0Q-8 -3 -2 -4L-1 -7H0V-4Q5 -3 8 0Z')
      oval('#fffbdc',0,2,2.3,2.8)
      oval(light,0,1.4,12,1)
      line('#361831',.8,-12,1,-5,1,12,.8)
    } else if (style===1) {
      // A paper lantern with a band of bamboo.
      oval(fade(-9,0,9,0,'#c37051',light,'#ffffe3',light,'#cf754d'),0,0,10,9.5)
      for (let i=-2; i<=2; i++) {
        const edge = 10-i*i*.85
        line('#99564c72',.65,-edge,i*3.3,0,i*3.3+.5,edge,i*3.3)
      }
      rect(ink,-3,-10,6,1.2)
      rect('#74354b',-3,9,6,1)
    } else if (style===2) {
      // Old blown glass.
      rect(ink,-2.4,-9,4.8,3)
      oval(fade(-6,-3,6,2,'#ee9074',light,'#fffee7'),0,0,6.7,7)
      oval('#fffffa',-2,-1,2.4,4,.3)
    } else {
      rect(ink,-2,-8,4,5)
      path(fade(-8,-4,9,2,'#99435a','#e88545','#ad493d'),'M-3 -6 H3 L10 5 H-10Z')
      path('#ffbc7797','M-2 -6H0L-4 5H-8Z')
      oval('#ffffde',0,5,10,.9)
    }
    glow(light+'74',0,2,13)
  })
}

export function lamp(p,x,y,s=1,shade='#ffdc8c',stem=34) {
  const { at, rect, poly, oval, glow, fade, line, ink } = p
  at(x,y,s,()=>{
    glow(shade+'dd',0,4,35)
    beam(p,0,5,24,stem-5,shade)
    rect(ink,-1,4,2,stem-4)
    line('#ec9c5e',.6,-.8,7,-.8,stem)
    oval(ink,0,stem-1,7,1.8)
    rect('#301832',4,3,.5,9)
    oval('#552038',4,12,.9)
    poly(fade(-11,0,11,-.7,'#a44e4a',shade,'#fff6c7',shade,'#cd6d4a'),
      -7,-8,7,-8,11,7,-11,7)
    oval('#ffffd9',0,6.9,11,.76)
    rect('#50243e',-7,-8.2,14,.8)
    line('#cf6b565d',.75,5,-8,7,7)
    line('#fffbad',1,-4,-6,-6,4)
    glow('#ffe99d6d',0,5,15)
  })
}

// Jointed task lamp, base at the given point.
export function task(p,x,y,s=1,mirror=false) {
  const { at, line, oval, poly, ink, glow } = p
  at(x,y,s,()=>{
    beam(p,13,-17,15,17)
    glow('#ffbf527f',14,-13,21)
    line(ink,1.35,0,0,-5,-15,7,-24,12,-20)
    line(ink,.7,-1,0,-7,-15,6,-25)
    oval(ink,-6,-15,1.5)
    oval(ink,8,-23,1.8)
    poly('#291930',9,-23,12,-23,13,-21,20,-19,9,-14,10,-19)
    line('#ffc27d',.65,12,-22,17,-19)
    line('#fff7cd',1.65,9,-14,20,-19)
    oval(ink,0,-1,6.8,1.9)
    glow('#ffe99e86',15,-15,9)
  },mirror)
}

export function festoon(p,start,dip,count) {
  const { line, oval, glow, ink, w } = p
  let ax = -6, ay = start
  for (let i=1; i<=count+1; i++) {
    const t = i/(count+1)
    const x = t*(w+12)-6, y = start+4*dip*t*(1-t)+4*t
    line(ink,.75,ax,ay,x,y)
    if (i<=count) {
      line(ink,.9,x,y,x-.4,y+2)
      oval('#fff6b5',x-.3,y+2.4,1.25,1.6)
      glow('#ffd76bb0',x,y+3,6.7)
    }
    ax=x
    ay=y
  }
}
