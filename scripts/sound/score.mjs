// "Plumb Line" — bass and drums alone, half-time at 144. Sixteen
// eight-bar phrases, and the last bar hands back to the first.
import { rate, sin, hz, reset, random, rise, signal, track, rms, filter,
  skin, cymbal, palms } from './studio.mjs'
import { song, bar as whole, drive as overdub } from '../../src/sound/scene.js'

const { exp, tanh } = Math
const noise = () => 2*random()-1
const beat = whole/4, step = beat/4

// Linear pan with a wrapped write head: a note can ring across the splice.
function put(bus,sound,at,level,pan=0) {
  const n = bus[0].length
  let head = ((Math.round(at*rate)%n)+n)%n
  for (let i=0; i<sound.length; i++) {
    bus[0][head] += level*(1-pan)*sound[i]
    bus[1][head] += level*(1+pan)*sound[i]
    if (++head===n) head = 0
  }
}

function dryKick() {
  const p = signal(.31)
  const wood = filter('bp',1050,1.36), attack = filter('hp',3400), cut = filter('lp',7200)
  for (let i=0; i<p.length; i++) {
    const t = i/rate
    const f = 53.3*t+1.17*(1-exp(-64*t))+.42*(1-exp(-527*t))+.21*(1-exp(-2200*t))
    const thump = sin(f)*exp(-12*t)+.29*sin(2*f+.19)*exp(-28*t)
    const tick = (1.6*wood(noise())+.33*attack(noise()))*exp(-172*t)
    p[i] = cut(tanh(2.05*thump+tick))*rise(t/.00055)*rise((.275-t)/.137)
  }
  return p
}

// The bass lives in the centre. Retain a trace of its upper harmonics
// above the fundamental so the attack still carries on a phone speaker.
function sub(note,time) {
  const p = signal(time)
  const color = filter('lp',530), dc = filter('hp',26)
  const speed = hz(note)/rate
  let f = 0
  for (let i=0; i<p.length; i++) {
    const t = i/rate
    f += speed*(1+.42*exp(-t*63))
    const d = sin(f)+.19*sin(2*f+.09)+.102*sin(3*f)+.035*sin(4*f+.1)
    const edge = tanh(3.1*sin(f+.01)+.37*sin(f*2)+.4*sin(f*3+.12))
    const thick = color(.32*tanh(4.2*edge*(.95+.31*sin(f*2.016)))+.68*tanh(d*(2.64+.71*exp(-t*4))+.36*d*d))
    p[i] = dc(thick)*rise(t/.012)*rise((time-t)/.078)*exp(-.42*t)
  }
  return p
}

function snap() {
  const p = signal(.217), band = filter('bp',1440,.78)
  const top = filter('hp',780), cut = filter('lp',10800)
  for (let i=0; i<p.length; i++) {
    const t = i/rate
    const grain = .97*band(noise())+.62*top(noise())
    let palm = 0
    for (const at of [0,.0058,.0146]) if (t>=at) palm += exp(-351*(t-at))
    const shell = .88*sin(219*t+.51*(1-exp(-200*t)))*exp(-36*t)+.31*sin(404*t)*exp(-72*t)
    p[i] = cut(tanh(1.4*shell+grain*(1.29*palm+1.04*exp(-34*t))))*rise(t/.00032)*rise((.217-t)/.08)
  }
  return p
}

function metal(length) {
  const p = signal(length)
  const air = filter('hp',7450,.74), sand = filter('bp',9100,2.1)
  let phase = 0
  for (let i=0; i<p.length; i++) {
    const t = i/rate
    phase += 6433/rate
    const ring = .14*sin(phase)+.12*sin(1.625*phase)+.09*sin(1.227*phase)
    p[i] = (air(noise())*.62+sand(noise())*.64+ring)*rise(t/.0008)*exp(-5*t/length)
  }
  return p
}

// Sixteenth-note positions, pitches and lengths. Short replies between
// the long notes share the kick and leave the third beat open.
const a = [[0,30,8.84],[10,30,4.24]]
const b = [[0,30,4.9],[6,30,2.8],[11,28,4.77]]
const c = [[0,30,5.56],[7,30,2.61],[10,30,4.5]]
const d = [[0,30,4.78],[6,28,6.6]]
const e = [[0,30,5.43],[7,30,2.6],[12,28,2.62]]
const f = [[0,30,4.71],[6,33,2.33],[11,28,4.7]]
// The line leaves F sharp for A and B and comes home by E. Every note is
// one the checkpoint bells can ring over: their scale is D E F# A B.
const g = [[0,33,5.3],[7,33,2.5],[10,30,4.6]]
const h = [[0,28,5.1],[6,28,2.7],[11,30,4.7]]
const k = [[0,35,4.8],[6,33,2.6],[11,28,4.7]]
const m = [[0,30,4.9],[6,35,2.6],[11,33,4.7]]
const n = [[0,30,5.2],[7,33,2.4],[10,35,4.6]]
// Held notes for the way in, the two breaks and the way out.
const u = [[4,30,9.4]]
const v = [[0,30,5],[7,30,1.86],[10,30,4.8]]
const w = [[0,28,9.7],[11,28,4.1]]
const x = [[0,30,5.25],[6,30,2.7]]
const y = [[0,33,12.4]]
const z = [[0,30,12.75]]

// low: four quiet bars with the kit arriving, then the groove.
// hot: the groove with the hats doubled and a wash on the downbeat.
// rest: four bars of bass alone over a tick, then four that build.
// kit: the drums carry it, and the bass only marks each bar.
// out: the groove, ending on one long note with nothing over it.
export const phrases = [
  ['low',  [u,v,w,x,a,b,c,d]],
  ['full', [a,b,a,e,a,f,a,b]],
  ['full', [a,b,c,d,a,f,a,e]],
  ['hot',  [a,g,a,h,a,g,k,e]],
  ['hot',  [a,b,c,d,a,g,k,h]],
  ['rest', [z,w,y,w,v,w,c,e]],
  ['full', [a,b,a,e,a,f,a,b]],
  ['hot',  [a,m,a,n,a,m,k,e]],
  ['kit',  [a,b,c,d,a,b,c,e]],
  ['hot',  [a,g,a,h,a,g,k,e]],
  ['hot',  [a,m,c,n,a,f,a,b]],
  ['rest', [y,w,z,w,v,w,c,e]],
  ['full', [a,b,c,d,a,f,a,e]],
  ['hot',  [a,m,a,n,a,g,k,h]],
  ['hot',  [a,b,a,e,a,g,k,e]],
  ['out',  [a,b,c,d,a,f,a,z]],
]
// Extra hits on the snare into the next phrase: position and strength.
const fills = {
  full: [[14,.5],[15,.72]],
  hot: [[12,.42],[14,.56],[15,.78]],
  kit: [[11,.4],[12,.5],[14,.6],[15,.8]],
  rest: [[10,.34],[12,.46],[13,.4],[14,.64],[15,.86]],
}

function chart() {
  const music = track(song), kick = dryKick()
  for (const [p,[kind,bars]] of phrases.entries()) for (const [q,hits] of bars.entries()) {
    const bar = 8*p+q, at = bar*whole
    const low = kind==='low' && q<4, still = kind==='rest' && q<4, build = kind==='rest' && q>3
    const first = low && q===0, breath = low && q===3, last = kind==='out' && q===7
    const gain = breath ? .65 : low || still ? .81 : build ? .78+.07*(q-4) : 1
    for (const [i,[pos,pitch,len]] of hits.entries()) {
      const t = at+step*pos+(pos%2 ? .009 : 0)
      const level = gain*(pos===0 || first ? 1 : pos===10 ? .8 : .89)
      if (!still || bar%8+i===0) put(music,kick,t,.281*level)
      if (kind==='kit' && i) continue
      put(music,sub(pitch,(kind==='kit' ? 3.1 : len)*step-.038),t+.044,.154*level)
    }
    if (!first && !breath && !still && !last) {
      const t = at+beat*2+.012+noise()*.003
      put(music,snap(),t,.131*gain)
      put(music,snap(),t-.007,.037*gain,-.45)
      put(music,snap(),t+.01,.036*gain,.45)
    }
    if (q===7 && fills[kind]) for (const [pos,strength] of fills[kind]) {
      const t = at+step*pos+(pos%2 ? .009 : 0)+.012+noise()*.003
      put(music,snap(),t,.131*gain*strength,pos%2 ? .2 : -.16)
    }
    if (last) continue
    for (let j=0; j<16; j+=2) {
      if ((first && j<4) || (breath && j>8) || (j===14 && bar%4===2) || (still && j%4)) continue
      const t = at+step*j+.004+noise()*.004
      const level = [.9,.5,.7,.68,.64,.42,1,.71][j/2]
      put(music,metal(j===12 && bar%4===1 ? .194 : .078+noise()*.017),t,gain*.061*level,-.13+noise()*.04)
    }
    if (kind!=='hot' && kind!=='kit') continue
    for (let j=1; j<16; j+=2) {
      const t = at+step*j+.011+noise()*.004
      put(music,metal(.046+noise()*.009),t,.061*(j%4===3 ? .37 : .26),.17+noise()*.04)
    }
    if (q%4===0) put(music,metal(q ? 1.1 : 1.9),at+.004,q ? .03 : .044,.21)
  }
  return music
}

// The desk. Bass is kept in the centre with a little width and air above
// it, under slow glue and a linked peak limiter. Each stage runs twice
// round the loop, so the gain it leaves at the splice is the gain it meets.
// A phone speaker gives back nothing under 200 Hz: `presence` lifts the
// band above that, the kit and the edge of the bass, and leaves the top.
function master(raw,presence=1.25) {
  const size = raw[0].length
  const out = track(song), ahead = signal(song)
  const left = filter('hp',24), right = filter('hp',24)
  const side = filter('lp',126), shine = [filter('hp',4520),filter('hp',4520)]
  const pole = hz => 1-exp(-2*Math.PI*hz/rate)
  const under = [0,0], band = [0,0], from = pole(250), to = pole(5000)
  const lifted = (x,c) => {
    under[c] += from*(x-under[c])
    band[c] += to*(x-under[c]-band[c])
    return x+presence*band[c]
  }
  let power = 0
  for (let pass=0; pass<2; pass++) for (let i=0; i<size; i++) {
    const l = lifted(left(raw[0][i]),0), r = lifted(right(raw[1][i]),1)
    const diff = (l-r)/2
    const low = side(diff)
    const stereo = .44*(diff-low)-low
    const e = (l*l+r*r)/2
    power += (e-power)*(e>power ? .00117 : .000123)
    const trim = 1.82*(1+.85*power/.033)**-.23
    out[0][i] = trim*(l+stereo+.14*shine[0](l))
    out[1][i] = trim*(r-stereo+.14*shine[1](r))
    ahead[i] = Math.max(Math.abs(out[0][i]),Math.abs(out[1][i]))
  }
  // The backwards pass begins to turn down an approaching transient
  // before either channel hits the ceiling.
  let envelope = 0
  for (let pass=0; pass<2; pass++) for (let i=size-1; i>=0; i--) {
    envelope = Math.max(ahead[i],envelope*.9987)
    ahead[i] = envelope
  }
  let gain = 1
  for (let pass=0; pass<2; pass++) for (let i=0; i<size; i++) {
    gain = Math.min(Math.min(1,.841/Math.max(.001,ahead[i])),gain+.00031*(1-gain))
    if (!pass) continue
    out[0][i] *= gain
    out[1][i] *= gain
    if (!Number.isFinite(out[0][i]+out[1][i])) throw new Error('Invalid sample '+i)
  }
  return out
}

export function score() {
  reset()
  return master(chart())
}

// Two eight-bar overdubs on the grid of the score. Neither brings a kick
// or a snare of its own: they add to the kit that is playing, so either
// can come in under any bar.
function overdubbed(parts) {
  const out = signal(overdub)
  for (const [part,db] of parts) {
    const gain = 10**(db/20)/rms(part[0])
    for (let i=0; i<out.length; i++) out[i] += part[0][i]*gain
  }
  for (let i=0; i<out.length; i++) out[i] = .87*tanh(out[i]*1.5)
  return out
}
const grid = (bar,pos) => bar*whole+step*pos+(pos%2 ? .009 : 0)

// For a swing at speed: a shaker in sixteenths and a ride on every beat,
// which turns the half-time over into time.
export function lift() {
  reset()
  const shaker = track(overdub), ride = track(overdub)
  for (let bar=0; bar<8; bar++) {
    for (let j=0; j<16; j++) {
      const touch = [1,.4,.66,.48][j%4]+.07*noise()
      // The shaker speaks late: start each stroke ahead of its place.
      put(shaker,cymbal(.1+.02*noise(),true),grid(bar,j)-.024,touch)
    }
    for (let j=0; j<16; j+=4)
      put(ride,cymbal(.46,false,true),grid(bar,j)+.004,j ? .62+.06*noise() : 1)
  }
  return overdubbed([[shaker,-29],[ride,-33]])
}

// For a run at its peak: hands on the second and fourth beats either side
// of the snare, toms tuned to the bass answering into each bar, and a run
// down them every fourth.
export function drive() {
  reset()
  const hands = track(overdub), toms = track(overdub), wash = track(overdub)
  const [high,mid,floor] = [.996,.887,.746]
  for (let bar=0; bar<8; bar++) {
    for (const pos of [4,12]) {
      const t = grid(bar,pos)+.006+.003*noise()
      put(hands,palms(),t-.012,pos===12 ? 1 : .86)
      put(hands,palms(),t+.009,.6)
      put(hands,skin('rim',1.04+.03*noise()),t,.3)
    }
    if (bar%4===3) {
      for (const [i,pos] of [12,13,14,15].entries())
        put(toms,skin('tom',[high,high,mid,floor][i]),grid(bar,pos),.62+.12*i)
    } else {
      put(toms,skin('tom',bar%2 ? mid : high),grid(bar,14),.55)
      put(toms,skin('tom',floor),grid(bar,15),.74)
      if (bar%2) put(toms,skin('tom',floor),grid(bar,3),.5)
    }
    if (bar%4===0) put(wash,cymbal(2.6,false,true),grid(bar,0),bar ? .7 : 1)
  }
  return overdubbed([[hands,-25],[toms,-25.5],[wash,-36]])
}
