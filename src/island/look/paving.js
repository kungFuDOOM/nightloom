// The island's pavements laid as the old streets' are: two-metre flags,
// each a slightly different grey, with a dark joint and a pale worn lip
// at every edge, and a little lighter and warmer than the roadway, so a
// pavement reads as paving beside the road and not as more of it. Only
// the stone tops a hand's height above the street (the pavements around
// the buildings, the plazas' paving and its kerb).
import {kinds} from '../build.js'
import {TINT} from '../landmarks/times.js'

// How much lighter than it was built a flag is laid (1 leaves it), how
// far its violet is turned toward the old flags' warm grey in the sun, and
// how dark it sits in shade (the old pavements in shade are darker and
// bluer than the roadway's violet, not a paler grey).
export const PAVE_LIFT = 1, PAVE_WARM = 2.5, PAVE_SHADE = .8
// How much of the raised shadow sun the pavements give up, as the roadway
// does (road.js): the old streets' floors sit in the evening's shade.
export const PAVE_DUSK = .9

// What the paving's finish reads beyond the shared uniforms: the evening.
export const PAVE_DECL = 'uniform float dusk;\n'

export const pavingGlaze = /* glsl */`
  if(k==${kinds.stone} && N.y>.9 && p.y>-19.16 && p.y<-18.9){
    // Paving is never a lamp. The boards' tint on Times Square's paving
    // (landmarks/times.js, its glow TINT) glows by day as it always has,
    // brighter in the street's shade, and gives the glow up as the evening
    // comes (dusk), lit then as the rest of the paving is, by the lamps'
    // pools. Its glow was mixed in above as lit*(1-glow)+base*glow.
    if(abs(glow-${TINT})<.0005){
      vec3 bare=(lit-glow*base)/(1.-glow);
      float day=glow/.35*mix(.35,1.,night);
      lit=mix(mix(bare,base*max(1.,day),clamp(day,0.,1.)),bare,dusk);
    }
    vec2 q=p.xz*.5;
    vec2 cell=floor(q);
    vec2 f=fract(q);
    // Each flag its own grey, warmer or cooler, as the old pours are.
    float tone=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);
    vec3 grey=mix(vec3(.97,.96,1.),vec3(1.04,1.,.95),tone)*(.94+.1*fract(tone*7.13));
    // In the sun the violet of the island's stone turns toward the old
    // flags' warm grey; in shade it keeps its colour, darker and bluer,
    // in the old streets' cool shade.
    lit-=PAVE_DUSK*(direct+glints)*grip*paint;
    float sunlight=bright*(1.-PAVE_DUSK);
    float g=gray(lit);
    vec3 sunny=mix(lit,vec3(g)*vec3(1.+.12*PAVE_WARM,1.,1.-.14*PAVE_WARM),.4);
    vec3 shaded=lit*vec3(.74,.86,1.06)*PAVE_SHADE;
    lit=mix(shaded,sunny,sunlight)*grey*PAVE_LIFT;
    // Joints and lips, drawn only while a joint is wider than a pixel.
    vec2 fw=fwidth(q);
    float wide=1.-smoothstep(.02,.06,max(fw.x,fw.y));
    vec2 edge=min(f,1.-f);
    float joint=1.-smoothstep(.006,.006+fw.x+fw.y,min(edge.x,edge.y));
    float lip=(1.-smoothstep(.016,.03+fw.x+fw.y,min(f.x,f.y)))*(1.-joint);
    lit=mix(lit,lit*vec3(.5,.43,.5),joint*wide*.85);
    lit=mix(lit,lit*vec3(1.22,1.13,1.02),lip*wide*.7);
  }
`

// The finish for the trim that lays the pavements (a capture build can
// leave it out, ?ipave=0, or try another lift, ?ipave=, warmth, ?ipwarm=,
// shade, ?ipshade=, or the share of the sun given up, ?ipdusk=).
export function paveFinish(lift = PAVE_LIFT,warm = PAVE_WARM,shade = PAVE_SHADE,dusk = PAVE_DUSK) {
  if (typeof __CAPTURE__ !== 'undefined' && __CAPTURE__ && typeof location !== 'undefined') {
    const q = new URLSearchParams(location.search)
    if (q.get('ipave') === '0') return ''
    if (q.has('ipave')) lift = +q.get('ipave')
    if (q.has('ipwarm')) warm = +q.get('ipwarm')
    if (q.has('ipshade')) shade = +q.get('ipshade')
    if (q.has('ipdusk')) dusk = +q.get('ipdusk')
  }
  return pavingGlaze.replace('PAVE_LIFT',lift.toFixed(3)).replaceAll('PAVE_WARM',warm.toFixed(3))
    .replace('PAVE_SHADE',shade.toFixed(3)).replaceAll('PAVE_DUSK',dusk.toFixed(3))
}
