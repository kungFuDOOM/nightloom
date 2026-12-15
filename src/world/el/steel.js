import { line } from './plan.js'

// One bay of the line, from a bent to the next, in three levels of detail.
// Local X runs along the track from the bent, Z across from the centre.
const iron = (color, ao = 1) => ({kind:'iron',color,ao})
const green = iron(0x35625a), deep = iron(0x274a47), edge = iron(0x5d8f7f)
const rivet = iron(0x76a08d), oxide = iron(0x7a3e36), shade = iron(0x1f3538,.8)
const timber = {kind:'wood',color:0x5a4038}, rail = iron(0x9a9aa6)
const concrete = {kind:'stone',color:0x8a8280}, lamp = {kind:'light',color:0xffcf8a,glow:-1.6}
const sides = [-1,1]
const street = -19.2, panels = 6

// A built-up column: four angles laced together, on a concrete plinth,
// flaring into the cap beam.
function column(b, z, level) {
  const top = line.under, h = top-street
  if (level === 0) {
    b.box(0,(street+top)*.5,z,.9,h,.9,green)
    return
  }
  b.box(0,street+.57,z,1.34,1.14,1.28,concrete)
  b.box(0,street+1.24,z,1.12,.2,1.08,oxide)
  for (const dx of sides) for (const dz of sides)
    b.box(dx*.36,(street+top)*.5,z+dz*.36,.2,h-.2,.2,green)
  b.box(0,(street+top)*.5,z,.56,h-.2,.56,deep)
  if (level === 2) {
    // Lacing bars on all four faces, and rivet strips on the angles.
    const n = 16, step = (h-2.4)/n
    for (let i = 0; i < n; i++) {
      const y0 = street+1.5+i*step, y1 = y0+step
      for (const dx of sides) {
        b.beam([dx*.44,y0,z-.36],[dx*.44,y1,z+.36],.06,.04,edge)
        b.beam([-.36,y0,z+dx*.44],[.36,y1,z+dx*.44],.06,.04,edge)
      }
    }
    for (const dx of sides) for (const dz of sides)
      b.box(dx*.47,(street+top)*.5,z+dz*.47,.04,h-.6,.04,rivet)
    b.box(0,top-.9,z,1.0,.18,1.0,edge)
  }
  // The capital flares to meet the cap beam.
  b.box(0,top-.35,z,1.14,.7,1.14,green)
}

function bent(b, level) {
  for (const s of sides) column(b,s*line.columns,level)
  const y = line.under, w = 2*line.columns+1.4
  b.box(0,y+.8,0,1.0,1.6,w,green)
  if (level === 0) return
  b.box(0,y+.06,0,1.08,.12,w+.1,deep)
  b.box(0,y+1.55,0,1.1,.1,w+.1,edge)
  // A lamp on the inner face of each column lights the lane beneath.
  for (const s of sides) {
    const z = s*(line.columns-.5)
    b.box(0,y-1.7,z,.5,.5,.12,deep)
    b.box(0,y-1.7,z-s*.07,.34,.34,.04,lamp)
  }
  if (level === 2) {
    for (let i = -6; i <= 6; i++) for (const dx of [-.52,.52])
      b.box(dx,y+.8,i*1.1,.03,1.2,.06,rivet)
  }
}

// A Warren truss on each side of the tracks. Its top chord is the parapet.
function truss(b, length, z, level) {
  const bottom = line.under, top = -.05, pitch = length/panels, x = length*.5
  if (level === 0) {
    // From afar each truss is one solid dark girder.
    b.box(x,(bottom+top)*.5,z,length,top-bottom,.5,shade)
    return
  }
  b.box(x,bottom+.22,z,length,.44,.5,green)
  b.box(x,top-.22,z,length,.44,.52,green)
  b.box(x,bottom+.02,z,length+.02,.04,.56,oxide)
  b.box(x,top+.01,z,length+.02,.04,.6,edge)
  for (let i = 0; i < panels; i++) {
    const x0 = i*pitch, x1 = x0+pitch, up = i%2 === 0
    b.beam([x0,up ? bottom+.4 : top-.4,z],[x1,up ? top-.4 : bottom+.4,z],.34,.26,i%3 ? deep : green)
    b.box(x0,(bottom+top)*.5,z,.24,top-bottom-.8,.3,green)
    if (level === 2) {
      b.box(x0,bottom+.44,z,.9,.5,.6,deep)
      b.box(x0,top-.44,z,.9,.5,.62,deep)
      for (const s of sides) {
        b.box(x0,top-.44,z+s*.32,.7,.36,.02,rivet)
        b.box(x0,bottom+.44,z+s*.32,.7,.36,.02,rivet)
      }
    }
  }
}

function deck(b, length, level) {
  const x = length*.5, {under, deck: d, truss: t, tracks} = line
  if (level === 0) {
    b.box(x,d-.3,0,length,.5,2*t-.5,shade)
    return
  }
  // Floor beams at the panel points and stringers under each rail.
  for (let i = 0; i <= panels; i += level === 2 ? 1 : 2) {
    b.box(i*length/panels,under+1.05,0,.34,1.3,2*t,deep)
  }
  for (const s of sides) for (const r of [-.75,.75])
    b.box(x,d-.5,s*tracks+r,length,.5,.36,green)
  b.box(x,d-.12,0,length,.06,2*t-.5,shade)
  // Ties, running rails, the contact rail and the walkways. Further off
  // the ties are one dark bed under each track.
  if (level === 2) {
    const ties = Math.round(length/.62)
    for (let i = 0; i < ties; i++) {
      const u = (i+.5)*length/ties
      for (const s of sides) b.box(u,d+.02,s*tracks,.24,.16,2.6,timber)
    }
  } else for (const s of sides) b.quad([0,d+.1,s*tracks-1.3],[0,d+.1,s*tracks+1.3],
    [length,d+.1,s*tracks+1.3],[length,d+.1,s*tracks-1.3],timber)
  for (const s of sides) {
    for (const r of [-.72,.72]) b.box(x,d+.17,s*tracks+r,length,.14,.08,rail)
    b.box(x,d+.16,s*(tracks+1.18),length,.1,.14,iron(0x8f6e4f))
    b.box(x,d,s*(t-.75),length,.06,1.0,iron(0x4c5d60))
  }
  b.box(x,d,0,length,.06,.9,iron(0x4c5d60))
}

export function bay(b, level, length = line.bay) {
  bent(b,level)
  for (const s of sides) truss(b,length,s*line.truss,level)
  deck(b,length,level)
}

export function lastBent(b, level) {
  bent(b,level)
}
