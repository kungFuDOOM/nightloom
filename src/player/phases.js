// The motor says what Rook is doing. This is the one place that decides
// which set of poses draws it. The solvers in movement.js and acrobat.js
// only ever see a mode they already know, plus the name of a move.
//
// A move is the finer state within a mode. The motor names it in
// `action.move` and counts its seconds in `action.moveAge`. Wiring a new
// one is a row in this table and a pose to draw it.
//
//   move     drawn as  by                        the motor also sets
//   zip      swing     acrobat zip(), the burst  anchor (far end of the line), hand
//   point    swing     acrobat zip(), arriving   anchor (the perch), hand
//   corner   swing     acrobat swing(), banked   anchor (the corner), hand, tension
//   launch   jump      acrobat spring()          velocity
//   wallrun  air       acrobat wallrun()         runWall (the wall's normal), velocity
//   perch    ground    the wind-up crouch
//   skid     ground    movement, braking legs    velocity
//   roll     land      acrobat tumble()          velocity
const onFoot = a => a.mode==='ground' || a.mode==='land'
const aloft = a => a.mode==='air' || a.mode==='jump' || a.mode==='swing'
const onLine = a => !!a.anchor && aloft(a)
export const moves = {
  zip:    {as:'swing', when:onLine},
  point:  {as:'swing', when:onLine},
  corner: {as:'swing', when:onLine},
  launch: {when:a=>a.mode==='jump' || a.mode==='air'},
  wallrun:{when:a=>a.mode==='air' && !!a.runWall},
  perch:  {when:onFoot},
  skid:   {when:onFoot},
  roll:   {when:onFoot}
}

// The move in play, or null when the name is unknown or out of place.
export function moveOf(action) {
  const name = action.move
  return name && Object.hasOwn(moves,name) && moves[name].when(action) ? name : null
}

// How a touchdown is taken, by the speed of the fall and the speed along
// the roof at contact, both in metres per second. Shared with the sound.
export function landingOf(impact,speed) {
  if (impact<27) return impact<9 ? 'step' : 'crouch'
  return speed>6.5 ? 'roll' : 'three'
}

// In the offline capture build, ?rehearse=zip (or point, corner, launch,
// perch, skid, roll) plays a move over ordinary swinging, so its poses can
// be looked at without the motor performing it.
const rehearsal = typeof __CAPTURE__!=='undefined' && __CAPTURE__ &&
  new URLSearchParams(globalThis.location?.search ?? '').get('rehearse')
function rehearse(action) {
  switch (rehearsal) {
    case 'zip': case 'point': case 'corner':
      return action.mode==='swing' && action.anchor && action.hoist==null
    case 'launch': return action.mode==='jump' && action.age<.5
    case 'perch': return action.mode==='ground' && !action.velocity?.lengthSq()
    case 'skid': return onFoot(action) && Math.hypot(action.velocity.x,action.velocity.z)>9
    case 'roll': return action.mode==='land'
  }
  return false
}

// A view of the action for the solvers: the same fields, with the mode a
// move is drawn as, the move itself and its age.
export function director() {
  let source, view, last = null, perched = false
  return (action,dt,reset) => {
    if (!action) return action
    if (action!==source) {
      source = action
      view = Object.create(action)
      last = null
    }
    const staged = rehearsal && rehearse(action)
    const move = staged ? rehearsal : moveOf(action)
    view.mode = move && moves[move].as || action.mode
    const age = reset || move!==last ? 0 : view.moveAge+dt
    view.moveAge = !staged && move && action.moveAge>=0 ? action.moveAge : age
    // Pulled to a point and left alone, she stays down on it, ready to
    // spring, until she is asked to move.
    const v = action.velocity
    if (reset || !onFoot(action) || v && Math.hypot(v.x,v.z)>1) perched = false
    else if (last==='point' && !move) perched = true
    view.move = last = move
    view.windup = action.windup || move==='perch' || perched
    view.perched = perched
    return view
  }
}
