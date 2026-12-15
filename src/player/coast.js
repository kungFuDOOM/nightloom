import {mix, sat, smooth} from './atelier.js'

// A long release can carry the body upward for two seconds. Let the
// shoulder finish its pull, draw one knee across the turn, then open out
// through the crest. Each track is timed against the loss of upward speed.
// The wrist, heel and hip can travel through a pose at different times.
function curve(phase,a,b,c,d,e,f) {
  const keys=[a,b,c,d,e,f]
  const x=5*sat(phase)
  const i=Math.min(4,Math.floor(x))
  const t=x-i
  const p=keys[i], q=keys[i+1]
  const before=i ? .5*(q-keys[i-1]) : 0
  const after=i<4 ? .5*(keys[i+2]-p) : 0
  return mix(p,q,t*t*(3-2*t))+t*(1-t)*((1-t)*before-t*after)
}

export function coast({spine,pelvis,leg,arm,pitch,yaw,roll}) {
  const face={}
  function weight(beat,v) {
    const power=smooth(26,57,Math.hypot(beat.speed,beat.vy))*smooth(12,29,beat.vy)
    return power*smooth(.27,.63,beat.age)*smooth(-23,-7,v.y)
  }
  function draw(beat,v,bank) {
    // The reaching arm on a cross-body release is opposite the old grip.
    const cross=beat.style===3 || beat.style===2
    const s=cross ? -beat.hand : beat.hand
    const tilt=beat.variation*2-1
    const rise=(beat.vy-v.y)/Math.max(23,beat.vy)
    const drive=cross ? .19*smooth(.12,.68,rise)*smooth(1.56,.8,rise) : 0
    const phase=(rise+drive-.16)/1.43
    const body=phase+.01*tilt
    const step=body-.041
    const push=body+.044
    const pull=body-.024
    const cant=s*curve(body,16,38,4,-43,-15,12)-17*bank
    const turn=s*curve(body,-13,18,34,6,-31,-8)
    const lean=curve(body,24,15,39,55,67,70)
    const hinge=curve(step,12,-7,12,40,59,60)
    const twist=s*curve(step,13,-12,9,29,-8,-3)
    const base=roll(cant*.74).multiply(pitch(hinge)).multiply(yaw(.62*twist))
    const hip=base.clone().multiply(yaw(.38*twist))
    const chest=roll(cant).multiply(pitch(lean)).multiply(yaw(turn+12*bank))
    const head=roll(.48*cant).multiply(pitch(lean*.65-21)).multiply(yaw(.55*turn+16*bank))
    pelvis.set(s*curve(body,-.03,.052,-.021,-.07,-.024,-.02),
      curve(body,.9,.914,.849,.942,.911,.89),curve(body,-.064,.012,-.074,-.142,-.117,-.16))
    spine(hip,chest,head)

    leg(s,base,curve(step,28,81,95,-11,-9,7),
      curve(step,18,27,16,10,22,17),16,
      curve(step,76,126,113,31,19,31),curve(step,16,5,8,25,34,28),5)
    leg(-s,base,curve(step,79,24,-8,72,77,44),
      curve(step,19,16,25,33,18,24),13,
      curve(step,105,43,22,117,84,89),curve(step,11,27,33,17,6,13),-8)

    arm(s,curve(push,128,96,23,-51,-36,-13),
      curve(push,54,78,55,56,87,78),curve(push,18,4,15,-4,21,9),
      curve(pull,14,11,78,31,12,20),.09,21,curve(pull,-11,-18,14,7,-19,-12))
    arm(-s,curve(pull,-32,-42,69,137,36,-45),
      curve(pull,67,62,81,53,83,71),curve(pull,11,-9,4,21,5,17),
      curve(body,29,24,42,19,12,26),.14,16,curve(step,-13,-21,3,-9,-23,-11))

    face.aimX=.43*bank+.007*turn
    face.aimY=curve(push,.33,.26,.1,-.14,-.32,-.37)
    face.furrow=curve(body,-.18,-.11,-.3,-.15,-.08,-.28)
    face.drag=-.011*cant+.006*turn
    face.jolt=curve(step,-.51,-.2,.21,-.31,.12,.44)
    return face
  }

  // Throw the knee past the old grip. Gather the heels for the fast
  // part of the turn, then let the far hand open the split. Exchange
  // legs on a cross-body release to meet the incoming glide.
  function shoulder(beat,bank,span) {
    const h=beat.hand, z=2*beat.variation-1
    const swap=beat.style===3 || beat.style===2
    const t=beat.age/span, cross=t-.025*z
    const cant=h*curve(t,-10,-19,-24,-16,-14,18)-11*bank
    const turn=h*curve(t,3,21,32+5*z,26+5*z,14,-7)
    const fold=curve(t,-2,9,25,22,-4,5)
    const base=roll(cant).multiply(yaw(turn)).multiply(pitch(curve(t,-24,-59,-162,-274,-338,-367)))
    const hip=base.clone().multiply(yaw(h*curve(t,14,3,-9,5,15,14)))
    const chest=base.clone().multiply(pitch(fold)).multiply(yaw(h*curve(t,-12,-4,14,-13,-21,-9)))
    const head=base.clone().multiply(pitch(fold+curve(t,0,10,19,-25,-29,-12)))
      .multiply(yaw(h*curve(t,9,13,-6,-21,-9,5)+12*bank))

    // Keep the mass on its parabola as the legs fold over the ribs.
    pelvis.set(h*curve(t,.02,0,-.03,0,-.02,.01),
      -curve(t,.084,.124,.15,.106,.092,.082),-curve(t,.064,.091,.131,.086,.01,.03)).applyQuaternion(hip)
    pelvis.y+=1
    spine(hip,chest,head)
    leg(h,base,curve(t,65,101,112,97,79,swap?-21:67),curve(t,17,24,13,19,23,swap?14:26),12,
      curve(cross,100,50,134,126,107,swap?24:93),curve(t,12,21,2,5,18,swap?35:11),5)
    leg(-h,base,curve(cross,11,28,89,23,-18,swap?61:-9),curve(t,19,25,10,9,10,22),14,
      curve(cross,25,63,126,27,13,swap?96:23),curve(t,29,17,12,32,36,swap?14:28),-7)
    arm(h,curve(t,155,146,37,4,-53,-26),curve(t,24,39,39,63,58,81),
      curve(t,42,15,5,9,11,3),curve(cross,23,17,68,38,12,16),
      1.36-1.32*smooth(.01,.115,beat.age),24,curve(t,-14,-6,17,5,-23,-19))
    arm(-h,curve(cross,14,-28,14,143,159,130),curve(t,65,87,57,61,32,57),
      curve(t,14,7,-10,9,24,19),curve(t,31,17,57,37,11,19),
      curve(t,.07,.05,.32,.21,.03,.07),13,curve(cross,-11,-17,9,13,-16,-22))
    face.aimX=.35*bank-.21*h
    face.aimY=curve(t,.22,-.05,-.21,.19,.05,-.26)
    face.furrow=curve(t,-.26,-.08,-.31,-.42,-.11,-.09)
    face.drag=h*curve(t,-.14,.38,.74,.46,-.17,-.33)
    face.jolt=curve(t,-.81,-.47,.37,.52,.17,-.12)
    return face
  }
  return {weight,draw,shoulder}
}
