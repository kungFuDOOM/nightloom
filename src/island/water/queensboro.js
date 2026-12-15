// The Queensboro Bridge: a riveted cantilever truss in five spans, from
// its anchor pier off First Avenue over the west channel, Roosevelt
// Island and the east channel to Queens. The top chords climb to a peak
// over each river pier where a pair of pinnacled towers stands, and dip
// between; lamps run along them after dark.
//
// Placed from the street centreline (the roadway segments named for the
// bridge, fitted to a straight axis with 6 m residual). The axis meets the
// island's shoreline and Roosevelt Island's two shores in the shoreline
// data; the piers are set from those crossings with the bridge's own spans
// (143, 360, 192, 300 and 140 m).
import {Batch,Solids,Strokes,crossing,traffic,STREET,WATER,granite,ashlar,umber,asphalt,dark,ink,warm,amber,red} from './kit.js'

const both = [-1,1]
const lerp = (a,b,t) => a+(b-a)*t

// Piers by chainage from the Manhattan channel pier.
export const PIERS = [-143,0,360,552,852,992]
const ENDS = [-416,1242]
const DECK = 12, HALF = 14
const PEAK = 46, DIP = 10, ANCHOR = 14

export function deckAt(s) {
  if (s <= ENDS[0]) return STREET
  if (s < PIERS[0]) return lerp(STREET,DECK,(s-ENDS[0])/(PIERS[0]-ENDS[0]))
  if (s <= PIERS[5]) return DECK
  if (s < ENDS[1]) return lerp(DECK,STREET,(s-PIERS[5])/(ENDS[1]-PIERS[5]))
  return STREET
}

// The top chord's height above the deck: high over the river piers, low
// where two cantilever arms meet, and down to the anchor piers.
export function chord(s) {
  const [p0,p1,p2,p3,p4,p5] = PIERS
  if (s <= p0 || s >= p5) return ANCHOR
  if (s < p1) return lerp(ANCHOR,PEAK,((s-p0)/(p1-p0))**1.6)
  if (s > p4) return lerp(ANCHOR,PEAK,((p5-s)/(p5-p4))**1.6)
  for (let i = 1; i < 4; i++) {
    const a = PIERS[i], b = PIERS[i+1]
    if (s >= a && s <= b) {
      const d = Math.min(s-a,b-s)/((b-a)/2)
      return DIP+(PEAK-DIP)*(1-d)**2
    }
  }
  return DIP
}

export function queensboro() {
  const f = crossing([2097.96,1413.4],[-.01022,.99995])
  const near = new Batch(), far = new Batch(), solids = new Solids(), strokes = new Strokes()
  const at = (x,h,s) => f.world(x,h,s)
  near.push(f.frame)
  far.push(f.frame)
  const iron = {color:0x6a6170,kind:'iron'}, pale = {color:0x8b8290,kind:'iron'}

  // The roadway and its collision, approaches included.
  const run = 12
  for (let s = ENDS[0]; s < ENDS[1]; s += run) {
    const t = Math.min(ENDS[1],s+run), a = deckAt(s), b = deckAt(t)
    near.beam([0,a-.5,s],[0,b-.5,t],2*HALF-1,1,asphalt)
    solids.beam(f,[0,a-.6,s],[0,b-.6,t],2*HALF-1,1.2)
    const over = s >= PIERS[0] && t <= PIERS[5]
    for (const k of both) {
      strokes.line(at(k*(HALF-1.2),a+1.1,s),at(k*(HALF-1.2),b+1.1,t),.12,0xb7a39c,.9)
      if (!over) near.beam([k*(HALF-.9),a+.5,s],[k*(HALF-.9),b+.5,t],.8,1.2,granite)
    }
    // The lower deck, inside the truss.
    if (over) {
      near.beam([0,a-8,s],[0,b-8,t],2*HALF-2,.8,{color:0x3e3648,kind:'iron',ao:.7})
      solids.beam(f,[0,a-8,s],[0,b-8,t],2*HALF-2,.8)
    }
    // Approach piers over the streets.
    if (!over && (s-ENDS[0])%36 === 0 && a-STREET > 3) {
      const base = s < 0 ? STREET : WATER-1
      near.box(0,(base+a-1)/2,s,2*HALF-3,a-1-base,4,granite)
      solids.box(f,0,(base+a-1)/2,s,2*HALF-3,a-1-base,4,{tag:'building'})
    }
  }
  far.beam([0,DECK-1,PIERS[0]],[0,DECK-1,PIERS[5]],2*HALF,3,iron)
  far.beam([0,STREET,ENDS[0]],[0,DECK-1,PIERS[0]],2*HALF,2,asphalt)
  far.beam([0,DECK-1,PIERS[5]],[0,STREET,ENDS[1]],2*HALF,2,asphalt)

  // The two trusses: chords and posts in steel, diagonals in ink leaning
  // toward the nearest pier, lamps on the top chord.
  const panel = 11.35
  const points = []
  for (let k = 0; k < PIERS.length-1; k++) {
    const a = PIERS[k], b = PIERS[k+1], n = Math.round((b-a)/panel)
    for (let i = 0; i < n; i++) points.push(a+(b-a)*i/n)
  }
  points.push(PIERS[5])
  const bottom = DECK-9
  for (const k of both) {
    const x = k*HALF
    for (let i = 0; i+1 < points.length; i++) {
      const s = points[i], t = points[i+1]
      const ya = DECK+chord(s), yb = DECK+chord(t)
      near.beam([x,ya,s],[x,yb,t],1.4,1.6,iron)
      near.beam([x,bottom,s],[x,bottom,t],1.2,1.8,iron)
      near.beam([x,bottom,s],[x,ya,s],.9,1.1,pale)
      solids.beam(f,[x,ya,s],[x,yb,t],1.6,1.6,{tag:'bridge'})
      // The bottom chord and the post collide as drawn (the thin diagonals
      // are left to pass through, as a lattice).
      solids.beam(f,[x,bottom,s],[x,bottom,t],1.2,1.8,{tag:'bridge'})
      solids.box(f,x,(bottom+ya)/2,s,.9,ya-bottom,1.1,{tag:'bridge'})
      // Diagonals lean toward the nearest river pier: a cantilever's arms.
      const pier = PIERS.slice(1,5).reduce((m,p) => Math.abs(p-(s+t)/2) < Math.abs(m-(s+t)/2) ? p : m)
      const toward = pier > (s+t)/2
      near.beam([x,toward ? bottom : ya,s],[x,toward ? yb : bottom,t],.8,.9,{color:i%2 ? 0x4e4658 : 0x5d5468,kind:'iron'})
      // Cross bracing over the roadway between the two top chords.
      if (k > 0) {
        strokes.line(at(-HALF,ya,s),at(HALF,yb,t),.22,ink,.9)
        strokes.line(at(HALF,ya,s),at(-HALF,yb,t),.22,ink,.9)
      }
      strokes.bulb(at(x,ya+.9,s),.24,warm,.95)
    }
    // A few long members for the far view.
    const outline = [PIERS[0],PIERS[1],(PIERS[1]+PIERS[2])/2,PIERS[2],(PIERS[2]+PIERS[3])/2,PIERS[3],(PIERS[3]+PIERS[4])/2,PIERS[4],PIERS[5]]
    for (let i = 0; i+1 < outline.length; i++)
      far.beam([x,DECK+chord(outline[i]),outline[i]],[x,DECK+chord(outline[i+1]),outline[i+1]],1.8,2,iron)
  }

  // Piers: granite below the deck, and over each river pier a pair of
  // steel towers with pinnacles.
  PIERS.forEach((s,i) => {
    const land = i < 2, base = land ? STREET : WATER-2, top = bottom-1
    near.box(0,(base+top)/2,s,2*HALF+6,top-base,14,granite)
    near.box(0,top-1,s,2*HALF+7,1,15,umber)
    near.box(0,top,s,2*HALF+6.4,.8,14.4,ashlar)
    if (i > 0 && i < 5) far.box(0,(base+top)/2,s,2*HALF+6,top-base,14,granite)
    solids.box(f,0,(base+top)/2,s,2*HALF+6,top-base,14,{tag:'building'})
    if (i === 0 || i === 5) return
    const peak = DECK+PEAK
    for (const k of both) {
      const x = k*HALF
      near.box(x,(bottom+peak+6)/2,s,3,peak+6-bottom,4,pale)
      near.box(x,peak+6.4,s,3.8,.8,4.8,ashlar)
      near.rod([x,peak+6.8,s],[x,peak+19,s],2,pale,4,0)
      far.box(x,(bottom+peak+12)/2,s,3,peak+12-bottom,4,pale)
      solids.box(f,x,(bottom+peak+6)/2,s,3,peak+6-bottom,4,{tag:'building'})
      strokes.bulb(at(x,peak+19.6,s),.5,red,1,s*.01+k)
      strokes.bulb(at(x,DECK+1.5,s+k*3),.3,amber,.7)
    }
    near.box(0,DECK+PEAK-2,s,2*HALF,2,3,pale)
    near.box(0,DECK+PEAK-9,s,2*HALF,1.4,3,pale)
  })

  // The far shore: a plain landing at street height.
  const L = ENDS[1]-20, size = 150
  near.box(0,(STREET+WATER-2)/2,L+size/2-10,size,STREET-WATER+2,size,{color:0x6d5a62,kind:'stone'})
  far.box(0,(STREET+WATER-2)/2,L+size/2-10,size,STREET-WATER+2,size,{color:0x6d5a62,kind:'stone'})
  solids.box(f,0,(STREET+WATER-2)/2,L+size/2-10,size,STREET-WATER+2,size,{tag:'pier'})
  for (let j = 0; j < 10; j++) for (const k of both) strokes.bulb(at(k*(size/2-1),STREET+4,L-10+size*j/10),.35,amber,.8)

  traffic(strokes,f,deckAt,[[ENDS[0],PIERS[0]],[PIERS[0],PIERS[5]],[PIERS[5],ENDS[1]]],{lane:7})
  near.pop()
  far.pop()
  return {name:'Queensboro Bridge',frame:f,near,far,solids:solids.list,strokes:strokes.list,y:deckAt,
    centre:f.world(0,0,(PIERS[0]+PIERS[5])/2),reach:(ENDS[1]-ENDS[0])/2}
}
