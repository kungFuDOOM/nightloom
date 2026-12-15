// Opaque cards use the top of the alpha range for specular response.
// Knocking back alpha after painting preserves the unassociated RGB.
// Leave the arch cutouts alone, and stay safely above the .42 cutoff.
export function silvering({ c, random }, type, ajar) {
  const steel = type === 'steel', arch = type === 'arch'
  const frame = new Path2D()
  frame.rect(-6,-10,steel ? 212 : 112,221)
  c.save()
  c.globalCompositeOperation = 'destination-out'
  c.fillStyle = '#000'
  function pane(x,y,w,h,curve=0) {
    const glass = new Path2D()
    if (!curve) glass.rect(x,y,w,h)
    else {
      glass.moveTo(x,y+curve)
      glass.quadraticCurveTo(x+w*.5,y-curve,x+w,y+curve)
      glass.lineTo(x+w,y+h)
      glass.lineTo(x,y+h)
      glass.closePath()
    }
    frame.addPath(glass)
    // A few panes have newer glass. The higher lights break into
    // individual planes, leaving the mullions sharp in direct sun.
    const v = random()
    c.globalAlpha = .29 - v*v*.22 + (y>100 ? .035 : 0)
    c.fill(glass)
  }
  if (steel) {
    for (const [x,w] of [[10,41],[56,39],[101,39],[145,38]]) {
      pane(x,13,w,56)
      pane(x,74,w,x===56||x===101 ? (ajar ? 36 : 51) : 54)
      pane(x,133,w,55)
    }
  } else if (arch) {
    pane(10,13,73,25,15)
    for (const [x,w] of [[11,33],[49,32]]) {
      pane(x,45,w,67)
      pane(x,119,w,64)
    }
  } else if (ajar) {
    pane(10,13,73,59)
    pane(12,80,68,81)
  } else {
    pane(10,13,73,86)
    pane(12,106,68,77)
  }
  c.globalAlpha = .38
  c.fill(frame,'evenodd')
  c.restore()
}
