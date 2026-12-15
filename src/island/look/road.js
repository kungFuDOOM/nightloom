// The island's ground. Its roadway is the city's own road sheet and wet
// finish (world/street/paving.js sheetMaterial, laid by road/page.js); the
// island keeps only how much of its higher shadow sun (look/index.js) the
// roadway gives up, so the street stays in the evening's shade.
import {kinds} from '../build.js'

// shade: how much of the sun the roadway gives up (0 none, 1 all of it).
export const ROAD_SHADE = .9

// The island's lawns as the old parks' are: in the long shade of an
// evening sun (they give up most of the higher shadow sun, as the roadway
// does), and laid in panels of cooler and warmer green by the brush sheet
// rather than one flat sheet of turf. Only lawn at street level: the
// canopies above are leaf too.
export const LAWN_SHADE = .85
export const lawnGlaze = /* glsl */`
  if(k==${kinds.leaf} && N.y>.9 && p.y<-18.){
    lit-=LAWN_SHADE*(direct+glints)*grip*paint;
    vec4 panel=texture2D(strokeSheet,p.xz*vec2(.0071,.0053)+.29);
    float cut=smoothstep(.42,.58,panel.r);
    lit*=mix(vec3(.78,.92,1.05),vec3(1.05,1.02,.9),cut)*(.86+.2*panel.g);
  }
`
// The finish for the island's trim, which draws the parks' lawns (a
// capture build can leave it out, ?ilawn=0, or try another shade, ?ilawn=).
export function lawnFinish(shade = LAWN_SHADE) {
  if (typeof __CAPTURE__ !== 'undefined' && __CAPTURE__ && typeof location !== 'undefined') {
    const q = new URLSearchParams(location.search)
    if (q.get('ilawn') === '0') return ''
    if (q.has('ilawn')) shade = +q.get('ilawn')
  }
  return lawnGlaze.replace('LAWN_SHADE',shade.toFixed(3))
}
