// Synthesized instrument samples for the score, rendered at 48 kHz.
import { rate, hz, sin, filter, rise, clamp, random, signal, skin, palms, cymbal } from './studio.mjs'

const dust = () => 2*random()-1
const damp = (t,len,attack,release) => rise(t/attack)*rise((len-t)/release)

// A felt hammer hits three sympathetically tuned strings. The strike
// location suppresses different partials in each piano register.
export function upright(note,duration,velocity) {
  const tail=.42
  const out=signal(duration+tail)
  const f=hz(note+.02*dust())
  const pos=.144+.021*dust()
  const strike=filter('bp',1450+f,1.34)
  const board=filter('bp',610,1.3)
  for(let k=1;k<17;k++) {
    const frequency=k*f*Math.sqrt(1+.00015*k*k)
    const loudness=velocity*Math.sin(Math.PI*k*pos)*Math.exp(-.146*k*(1-velocity))/k**1.18
    const release=.63+f*.0012+k*.071+k*k*.03
    const delay=Math.round(rate*(.002+random()*.001))
    const n=Math.min(out.length,Math.round(8.5*rate/release))
    const loss=Math.exp(-release/rate)
    let a=loudness
    const left=frequency*.99924/rate, right=frequency*1.00089/rate, center=frequency/rate
    for(let i=delay;i<n;i++) {
      out[i]+=a*(sin(center*i)+.56*sin(left*i)+.53*sin(right*i))
      a*=loss
    }
  }
  for(let i=0;i<out.length;i++) {
    const t=i/rate
    const hammer=.54*strike(dust())*Math.exp(-98*t)
    const pedal=.027*board(dust())*Math.exp(-Math.abs(t-duration)*39)
    const x=out[i]+hammer+pedal
    out[i]=x*damp(t,duration+tail,.0065,tail)
  }
  return out
}

// Wound string under a soft thumb pick. A bowed pitch change has a
// small moment of friction before the harmonic string modes settle.
export function hollow(note,seconds) {
  const length=seconds+.235,out=signal(length)
  const f=hz(note+.023*dust())/rate, pick=.197+.108*dust(), start=random()
  const motion=new Float64Array(out.length)
  let phase=.14
  for(let i=0;i<out.length;i++) {
    const t=i/rate
    const vibrato=.0047*sin(t*5.33+start)*rise((t-.11)*6)
    phase+=f*(1+vibrato-.029*Math.exp(-41*t)+.0031*Math.exp(-6*t))
    motion[i]=phase
  }
  for(let h=1;h<22;h++) {
    const partial=h*Math.sqrt(1+.000071*h*h)
    let a=Math.sin(pick*h*Math.PI)*Math.sin(.183*h*Math.PI)/h**1.43
    const loss=Math.exp(-(1.39+.19*h+.035*h*h)/rate)
    for(let i=0;i<out.length;i++) {
      out[i]+=a*sin(motion[i]*partial+.53)
      a*=loss
    }
  }
  const snap=filter('bp',1620,1.9), scuff=filter('bp',930,1.16)
  const box=filter('bp',346,1.25), amp=filter('lp',3250)
  for(let i=0;i<out.length;i++) {
    const t=i/rate
    const pick=.26*snap(dust())*Math.exp(-100*t)
    const finger=.035*scuff(dust())*Math.exp(-Math.abs(t-seconds)*29)
    const a=out[i]+pick+finger
    out[i]=amp(Math.tanh(1.38*a)+.27*box(a))*damp(t,length,.005,.275)
  }
  return out
}

// The section leans into the long notes together, with independent
// detuning, pressure and vibrato for each player. Harder short bows
// supply the climbing figure without a second sample library.
export function strings(note,seconds,short=false) {
  const release=short?.105:.38, length=seconds+release
  const f=hz(note+.127*dust())/rate
  const out=signal(length), wood=filter('bp',505,1.98)
  const rosin=filter('bp',2850,1.4), edge=filter('lp',short?4200:3350)
  const plate=filter('bp',1550,1.67), air=filter('bp',7800,.88)
  const vibrato=5.42+.88*dust(), start=random(), sharp=.0047+.0034*random()
  const attack=short?.022:.124+.098*random()
  let phase=random(), slow=0
  for(let i=0;i<out.length;i++) {
    const t=i/rate
    slow+=.0012*(dust()-slow)
    phase+=f*(1+sharp*sin(t*vibrato+start)*rise(t*6)+.068*slow-.013*Math.exp(-t*23))
    const p=phase%1
    const ribbon=p<.093 ? 1-2*p/.093 : 2*(p-.093)/.907-1
    const buzz=rosin(ribbon+.46*dust())+.15*air(dust())
    const x=edge(ribbon+.78*wood(ribbon)+.42*plate(ribbon)+.45*buzz)
    const pressure=short?Math.exp(-t*6):(.81+.13*sin(.72*t+start)+.067*sin(3.9*t+start))
    out[i]=x*damp(t,length,attack,release)*pressure
  }
  return out
}

// A wordless, pitched breath. Pass a glottal pulse and aspiration
// through two sets of resonances and move from an open to a rounded
// vowel. Low takes are cut up and sped up in the arrangement.
export function hum(note,seconds,slide=0) {
  const len=seconds+.19, out=signal(len)
  const f=hz(note+.05*dust())/rate
  const first=filter('bp',781,4.7), second=filter('bp',1360,7.7)
  const closed=filter('bp',384,4), lips=filter('bp',2132,8)
  const nasal=filter('bp',2720,10), mouth=filter('lp',4740)
  const fray=filter('bp',3087,1.4)
  let phase=random(), prev=0, jitter=0
  const v=4.9+.4*dust(), pulse=random()
  for(let i=0;i<out.length;i++) {
    const t=i/rate
    jitter+=.015*(dust()-jitter)
    const curve=slide*Math.exp(-11*t)+.221*sin(v*t+pulse)*rise((t-.09)*5)-.73*rise((t-seconds)*6)
    phase+=f*(1+.05776*curve+.028*jitter)
    const p=phase%1
    const opening= p<.43 ? .5-.5*sin(.25+p/.86) : p<.68 ? .5+.5*sin(.25+(p-.43)*2) : 0
    const source=(opening-prev)/(f*5.2)+.125*dust()*(opening+.5)
    prev=opening
    const a=1.42*first(source)+1.23*second(source)+.64*nasal(source)
    const o=.98*closed(source)+1.59*lips(source)
    const morph=1-rise((t-.032)/.076)+.7*rise((t-seconds*.49)/(seconds*.52))
    const pressure=.87+.115*sin(t*1.4+pulse)+.038*sin(t*8.52+pulse)
    const tone=mouth(.22*sin(phase)+.23*source+a*(1-morph)+.84*morph*o)
    const breath=fray(dust())*(.37*Math.exp(-t*19)+.059)
    out[i]=pressure*tone*damp(t,len,.056,.206)+breath*damp(t,len,.012,.144)
  }
  return out
}

// Round sub with a restrained amount of second harmonic for small
// speakers. The pitch can glide into the note from the previous one.
export function bottom(note,duration,from=0) {
  const f=hz(note)
  const out=signal(duration+.086)
  let phase=0
  const lp=filter('lp',367)
  for(let i=0;i<out.length;i++) {
    const t=i/rate
    const slide=from*(1-rise(t/.096))
    phase+=f/rate*(1+.39*Math.exp(-86*t))*2**(slide/12)
    const x=sin(phase)+.34*sin(phase*2+.08)+.182*sin(phase*3+.36)
    const body=lp(Math.tanh(1.48*x)+.21*sin(phase*4+.4))
    out[i]=body*damp(t,duration+.086,.013,.094)*(.77+.31*Math.exp(-t*4.8))
  }
  return out
}

// A cluster of singing cables rushes overhead. Treat each cable as a
// separate moving source. Its noisy bow stroke, fundamental and upper
// partials all pass through the same Doppler curve. At a fifth of the
// speed of sound the pitch falls a perfect fifth from approach to exit.
export function overhead(note,duration,closest) {
  const out=signal(duration)
  const body=filter('lp',2370), hiss=filter('bp',1490,1.2)
  const box=filter('bp',226,1.48)
  for(const ratio of [.501,.985,1,1.017,1.99,3.02,4.03]) {
    const f=hz(note)*ratio/(1.2*rate), jitter=random()
    const radius=.081+.101*random()
    let phase=random()
    const at=closest+.054*dust()
    for (let i=0;i<out.length;i++) {
      const t=i/rate, u=t-at
      const d=Math.sqrt(radius*radius+u*u)
      const pressure=(radius/d)**1.38
      phase+=f*(1-.20*u/d+.012*sin(7.37*t+jitter))
      const tone=sin(phase)+.39*sin(2*phase)+.13*sin(4*phase+.29)
      const bow=1.42*hiss(dust())+.72*box(dust())
      out[i]+=pressure*(tone+bow)/Math.sqrt(ratio)
    }
  }
  for(let i=0;i<out.length;i++) {
    out[i]=body(Math.tanh(out[i]*.23))*damp(i/rate,duration,.183,.34)
  }
  return out
}

export function kit() {
  const punch=skin('kick',1.07), snare=skin('snare',1.09), rim=skin('rim',.87)
  const kick=signal(.53), hit=signal(.41)
  const head=filter('bp',2341,1.07), desk=filter('bp',679,1.8)
  const bruise=filter('lp',8294)
  const hands=[palms(),palms(),palms()]
  for(let i=0;i<kick.length;i++) {
    const t=i/rate
    const pitch=54.1*t+1.51*(1-Math.exp(-72*t))+.65*(1-Math.exp(-552*t))
    const body=sin(pitch)*Math.exp(-t*11.1)
    const attack=(head(dust())+2*desk(dust()))*Math.exp(-191*t)
    kick[i]=damp(t,.53,.001,.16)*Math.tanh(1.62*body+.53*(punch[i]||0)+.89*attack)
  }
  for(let i=0;i<hit.length;i++) {
    const t=i/rate
    const clap=(hands[0][i]||0)+(hands[1][i-575]||0)+.73*(hands[2][i-1410]||0)
    const head=(snare[i]||0)+.59*(rim[i-393]||0)
    const tone=sin(188*t+.08)*Math.exp(-28*t)
    hit[i]=damp(t,.41,.001,.09)*bruise(Math.tanh(1.42*head+clap+tone*.46))
  }
  const hat=cymbal(.115), open=cymbal(.412), shake=cymbal(.19,true), crash=cymbal(2.35,false,true)
  return {kick,hit,rim,hat,open,shake,crash,tom:skin('tom',.91)}
}

// Little slips in the cutting speed, with the option to spin a
// printed note back into the pick attack.
export function turntable(take,speed,reverse=false) {
  const out=new Float32Array(Math.floor((take.length-2)/speed))
  let position=0
  const head=filter('lp',Math.min(8200,15600/speed))
  const p=random()
  for(let i=0;i<out.length;i++) {
    const t=i/rate, j=Math.floor(position), a=position-j
    const x=(take[j]||0)*(1-a)+(take[j+1]||0)*a
    const k=reverse?out.length-1-i:i
    out[k]=head(x)*clamp((out.length-i)/288)
    position+=speed*(1+.0027*sin(2.1*t+p)+.0014*sin(7.17*t+.13))
  }
  return out
}
