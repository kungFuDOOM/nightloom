// Street trees in their pits along the kerbs: dense in the Village and on
// the Upper East and West Sides, thinner in Midtown and the Financial
// District, fewer on the avenues than the side streets, gaps at the
// corners and wherever a building comes out to the kerb. Each block front
// is planted from one group of the city's tree studies and colours, as the
// home map plants its avenues.
import {inPlaza} from './plaza.js'
import {BAND} from './common.js'
import {STREET,avenue,walkSide,onOtherStreet} from './streets.js'

// The chance a pit is planted, by band, on [side streets, avenues].
const planted = {
  [BAND.fidi]:[.3,.16],[BAND.tribeca]:[.7,.4],[BAND.village]:[.92,.55],[BAND.chelsea]:[.8,.45],
  [BAND.midtown]:[.36,.22],[BAND.upper]:[.94,.62],[BAND.harlem]:[.9,.6],[BAND.heights]:[.85,.5]
}
// Groups of studies (forms), colours (of the city's tree hues) and height.
// The colours are the home map's own district runs along its avenues:
// honey, persimmon and red maple, with olive and jade where they haven't
// all turned.
export const groups = [
  {forms:[14,2,14,3],colors:[0,2,1,4],height:13.6},
  {forms:[15,4,12,15],colors:[0,4,5,1],height:18.8},
  {forms:[12,1,12,15],colors:[0,1,1,2],height:16.7},
  {forms:[13,6,13,15],colors:[4,2,1,1],height:16.1},
  {forms:[13,12,4,13],colors:[0,1,0,2],height:15.6}
]
const byBand = [0,2,1,3,4,2,3,0]

// Trees in pits the waterfront's walk leaves for them ([x, z, yaw]; see
// water/walk.js), from the band's group, as a block front is planted.
export function plantPits(pits,band,y,rnd,out,shapes) {
  const {forms,colors,height} = groups[byBand[band] ?? 0]
  pits.forEach(([x,z,yaw],k) => {
    const form = forms[k&3], hue = colors[(k+(rnd() < .26 ? 1 : 0))&3]
    const tall = height-3+rnd()*6
    out.tree.push(x,y,z,yaw+(rnd()-.5)*.1,.83+rnd()*.31,tall,.82+rnd()*.21,treeTone(form,hue,.93+rnd()*.18))
    if (tall >= 12) shapes.push(x,y+tall*.38,z,.6,tall*.76,.6,0,.3)
    else shapes.push(x,y+2.2,z,.7,4.4,.7,0,.32)
  })
}

// A tree's tone packs its study, colour and light: study + hue/100 +
// light step/10000 (see swatches.js).
export const treeTone = (form,hue,light) => form+hue/100+Math.round((light-.9)*99)/10000

// streets: the tile's; band: its band; footprints: a Footprints of its
// buildings; y: the street; rnd: the tile's generator. low thins them out.
export function plantTrees(streets,band,footprints,y,rnd,out,shapes,{low = false,near = streets} = {}) {
  const corner = onOtherStreet(near)
  const odds = planted[band] ?? [.5,.3]
  for (const s of streets) {
    if (s.kind !== STREET) continue
    const chance = odds[avenue(s) ? 1 : 0]*(low ? .5 : 1)
    for (const side of [1,-1]) {
      // Each block front is planted as a whole, more or less.
      const front = Math.min(1,chance*(.55+.9*rnd()))
      if (front < .08) continue
      const {forms,colors,height} = groups[(byBand[band]+(rnd() < .25 ? 1 : 0))%groups.length]
      const g = Math.floor(rnd()*4)
      let place = 0
      walkSide(s,side,1.1,9,() => 7+rnd()*4,(x,z,ux,uz) => {
        place++
        if (rnd() > front || !footprints.clear(x,z,1.2) || inPlaza(x,z,1) || corner(x,z,s)) return
        const form = forms[(g+place)&3], hue = colors[(g+(rnd() < .26 ? 1 : 0))&3]
        const tall = height-3+rnd()*6
        const yaw = Math.atan2(ux,uz)+(rnd()-.5)*.1
        out.tree.push(x,y,z,yaw,.83+rnd()*.31,tall,.82+rnd()*.21,treeTone(form,hue,.93+rnd()*.18))
        // The trunk, to bump into and climb; a tall tree's runs up into its
        // crown as a pole to swing from.
        if (tall >= 12) shapes.push(x,y+tall*.38,z,.6,tall*.76,.6,0,.3)
        else shapes.push(x,y+2.2,z,.7,4.4,.7,0,.32)
      })
    }
  }
}
