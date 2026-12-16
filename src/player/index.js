import * as T from 'three'
import { cuttingTable } from './atelier.js'
import { movement } from './movement.js'
import { figure } from './figure.js'
import { tailor, spool } from './tailor.js'
import { hair, hairSpring } from './hair.js'
import { shoes } from './shoes.js'
import { print } from './print.js'
import { denim, redye } from './denim.js'
import { dusk, outfit, dress, COAT, NONE } from './wardrobe.js'
import { layers, depth } from './layers.js'
import { cavities } from './occlusion.js'
import { threads, lenses, hood, mask, scarf, AMBER } from './nightloom.js'
import { droplets } from './wet.js'
import { wallContacts } from './climb.js'
import { cadence, poseHold } from './cadence.js'
import { director } from './phases.js'

const u = value => ({value})

// Release the temporary cutting patterns and scan geometry before play.
function assemble(asset, uniforms, look) {
  const table = cuttingTable(asset)
  uniforms.scan = u(table.source.material.map)
  figure(table, look)
  table.wear(COAT)
  tailor(table)
  table.wear(NONE)
  // Rafi is the NIGHTLOOM hero: a mask, a hood and a scarf instead of hair
  // (other people keep theirs).
  const style = look.hair ?? (look.portrait ? hair : hood)
  style(table)
  shoes(table)
  table.wear(NONE)
  if (!look.portrait) {
    mask(table)
    scarf(table)
  }
  threads(table)
  if (!look.portrait) lenses(table)
  const actor = table.finish(layers(uniforms, look.portrait, look.accent))
  // Rook's turquoise details turn amber for NIGHTLOOM.
  const own = look.accent ?? (look.portrait ? null : AMBER)
  if (own) accent(actor, own)
  cavities(actor.geometry)
  actor.castShadow = true
  actor.customDepthMaterial = depth(uniforms)

  // Track each outlet with the same two weights as the tailored cuff.
  const exits = [1,-1].map(side => {
    const {p,w} = spool(table,side)
    const sockets = []
    for(let i=0; i<w.length; i+=2){
      const index = table.index[w[i]]
      const point = p.clone().multiplyScalar(.001).applyMatrix4(actor.skeleton.boneInverses[index])
      sockets.push({point,bone:table.bones[index],weight:w[i+1]})
    }
    return sockets
  })
  return { actor, bones:table.bones, bind:table.bind, exits }
}

// A person's own colour on the jacket's turquoise details (Rook keeps hers).
// The parts are listed so a new outfit can paint them again after dyeing.
const pool = [0x3c,0xde,0xd3]
function accent(actor, hex) {
  const pigment = actor.geometry.getAttribute('pigment').array
  const own = [hex>>16,hex>>8&255,hex&255].map(v=>v/255), at = []
  for (let i = 0; i < pigment.length; i += 4) {
    if (pool.every((v,k) => Math.abs(pigment[i+k]*255-v) < .5)) {
      at.push(i)
      pigment.set(own,i)
    }
  }
  actor.userData.accent = {at, own}
}

// Work in local space with the feet on the floor and forward along +Z.
// `look` is a person other than Rook: their face, skin, hair and painted
// features (see people/). Without one, the player is Rook.
export function makePlayer(asset, shared = {}, look = {}) {
  const root = new T.Group()
  root.name = 'Rook'
  root.add(asset.scene)
  // A person may stand a little taller or shorter: the drawn figure only.
  if (look.height) asset.scene.scale.setScalar(look.height)
  const uniforms = {
    sun:u(new T.Vector3(.26,.225,-.94).normalize()), paint:u(1), wind:u(.65),
    night:u(0), lit:u(1), time:u(0), loom:u(look.portrait ? 0 : 1), ...shared,
    art:u(print()), twill:u(denim()),
    look:u(new T.Vector4()), motion:u(new T.Vector4()), recognition:u(new T.Vector3()),
    flow:u(new T.Vector3()), curlLag:u(new T.Vector3()), damp:u(new T.Vector2(-1e4,0))
  }
  const {actor,bones,bind,exits} = assemble(asset,uniforms,look)
  const feet = [new T.Vector3(), new T.Vector3()]
  const eyes = new T.Vector3()
  const table = {bones,bind}
  const animate = movement({table,root,uniforms,feet,eyes})
  const follow = hairSpring(table,root)
  const hold = poseHold(bones)
  const direct = director()
  const wrists = [new T.Vector3(), new T.Vector3()]
  const where = new T.Vector3()
  const draft = new T.Vector3()
  const up = new T.Vector3(0,1,0)
  let spray
  const player={root,update,wear,feet,eyes,wrists,action:null,wallContacts:wallContacts(table),cadence,pace:hold.pace,
    get outfit(){return worn}}
  // An outfit repaints the colours as cut, once, when it changes. The
  // first change keeps a copy of them; until then the figure is untouched.
  let worn = dusk, cut = null
  function wear(set) {
    if (typeof set === 'string') set = outfit(set)
    set ||= dusk
    if (set === worn) return
    const pigment = actor.geometry.getAttribute('pigment')
    cut ??= pigment.array.slice()
    dress(pigment.array,cut,actor.userData.parts,set)
    const own = actor.userData.accent
    if (own) for (const i of own.at) pigment.array.set(own.own,i)
    pigment.needsUpdate = true
    if (set.trousers !== worn.trousers) redye(uniforms.twill.value,set)
    worn = set
  }
  // The offline capture build can measure the rig between replayed ticks.
  if(typeof __CAPTURE__!=='undefined' && __CAPTURE__) {
    player.bones=bones
    globalThis.rook=player
  }
  function update(t,dt,speed,reset,action) {
    player.action=action
    // The solvers read the motor's state through one place: see phases.js.
    action=direct(action,dt,reset)
    hold.restore()
    animate(t,dt,speed,reset,action)
    follow(dt,reset,uniforms.curlLag.value)
    if(hold.apply(t,dt,reset,action,feet.stunt)) root.updateMatrixWorld(true)
    const velocity = action?.velocity || where.set(0,0,speed).applyAxisAngle(up,root.rotation.y)
    draft.lerp(velocity,reset ? 1 : 1-Math.exp(-dt*13))
    uniforms.flow.value.copy(draft).applyAxisAngle(up,-root.rotation.y)
    for(let i=0; i<2; i++) {
      wrists[i].setScalar(0)
      for(const {point,bone,weight} of exits[i]){
        wrists[i].addScaledVector(where.copy(point).applyMatrix4(bone.matrixWorld),weight)
      }
    }
    feet.stroke=0
    if(action?.mode==='swim' || spray?.active || (reset && spray)) {
      spray ??= droplets(root,bones,feet,uniforms)
      spray.update(t,dt,reset,action)
    }
  }
  return player
}
