import { air, bounce, drift, edge, high, low, random, range, rate, seconds, shape, sin, swell, tau, write } from './dsp.mjs'

// Entrained bubbles ring at different frequencies as air escapes. Use
// independent pitched impulses for the large cavities and a turbulent
// wash for the very small ones. The former also colour the tail of a dive.
function bubble(dst,at,hz,level) {
  const first=Math.floor(rate*at)
  const decay=range(.48,2.21)/Math.sqrt(hz*13)
  const end=Math.min(dst.length,first+Math.floor(5*rate*decay))
  const sweep=range(-.011,.146)
  let p=random()*tau
  for(let i=first;i<end;i++) {
    const t=(i-first)/rate
    const release=Math.exp(-t/decay)
    p+=tau*hz/rate*(1+sweep*(1-release))
    dst[i]+=Math.sin(p)*release*(1-Math.exp(-t*2100))*level
  }
}

export function shore(dst) {
  const lap=drift(.9), wave=drift(2.43), foam=drift(5), rustle=drift(22)
  const swell=t=>.76+.21*lap(t)+.17*wave(t)+.13*foam(t)
  const crest=t=>.43+.26*lap(t)+.25*foam(t)+.16*rustle(t)
  air(dst,.39,108,1.15,swell)
  air(dst,.53,278,1.29,swell)
  air(dst,.36,623,1.68,crest)
  air(dst,.37,1270,1.09,crest)
  air(dst,.32,3290,1.16,crest)
  air(dst,.13,7150,1.21,crest)
  for(let t=0;t<seconds(dst);t+=range(.095,.53)) {
    const weight=range(.3,.93)
    for(let k=0;k<117;k++) {
      const hz=207*2**range(0,4.4)
      const time=t+random()**2*.42
      bubble(dst,time,hz,weight*range(.09,.5))
    }
  }
  high(dst,63)
  low(dst,9430)
}

export function wash(dst,heavy=false) {
  const len=seconds(dst), force=drift(43), spray=drift(94)
  const wall=t=>swell(t/len,0,.71,.048,.69)**2*(.82+.32*force(t))
  const spume=t=>swell(t/len,.01,.92,.074,.87)**1.79*(.76+.42*spray(t))
  if (heavy) {
    air(dst,.94,62,1.13,wall)
    air(dst,1.16,141,1.62,wall)
    write(dst,t=>.61*sin(52*t+.98*(1-Math.exp(-55*t)))*swell(t,0,.25,.011,.241))
  }
  air(dst,.64,242,1.21,wall)
  air(dst,.47,428,1.69,wall)
  air(dst,.48,835,1.57,spume)
  air(dst,.44,1662,1.15,spume)
  air(dst,.36,3400,1.09,spume)
  air(dst,.27,6371,1.18,spume)
  for(let i=0;i<(heavy?2490:667);i++) {
    const k=random()**2
    const h=range(-.18,4.19)
    const hz=(heavy?184:326)*2**h*(1+.34*k)
    bubble(dst,.009+.94*k*len,hz,range(.09,.51)*(1-k*.77))
  }
  high(dst,heavy?31:84)
  low(dst,9480)
  bounce(dst,[[.023,-.14],[.073,.12]],3100)
  edge(dst,.009,.14)
}

export function under(dst) {
  const breath=drift(2.2), pulse=drift(8.34)
  air(dst,.74,73,1.63)
  air(dst,.67,155,1.22)
  air(dst,.52,266,1.65)
  shape(dst,t=>.62+.31*breath(t)+.16*pulse(t))
  for(let t=0;t<seconds(dst);t+=range(.17,.65)) {
    for(let i=0;i<56;i++)
      bubble(dst,t+random()**2*.46,range(128,692),range(.13,.66))
  }
  high(dst,39)
  low(dst,602)
}

// A soft four-blade throb under the workboat's six-cylinder engine.
export function propeller(dst) {
  const roll=drift(1.22), flutter=drift(12.8)
  let phase=0
  write(dst,t=>{
    phase+=11.42/rate*(1+.017*roll(t)+.014*flutter(t))
    const firing=sin(phase*3)+.62*sin(phase*6+.21)+.46*sin(phase*9+.4)
    const gearbox=sin(phase*21+.39)+.33*sin(phase*42)+.14*sin(phase*83)
    return .6*firing+.28*gearbox
  })
  const churn=t=>1+.33*sin(t*17.42)+.16*flutter(t)
  air(dst,.77,93,1.39,churn)
  air(dst,.61,172,1.82)
  air(dst,.38,291,3.19,churn)
  air(dst,.31,748,1.56,churn)
  air(dst,.23,1760,1.28)
  high(dst,34)
  low(dst,2550)
}
