import { Batch } from '../../batch.js'
import { bolt, ink, iron, zinc } from './timber.js'

// A short recall flag. Its double tail has gone ragged from being left out
// all winter. Pin the hoist and let the two points flutter out of phase.
export function recall({ b, random },ctx) {
  const pole = y => [-13.708+y*.028,y,21.382+y*.021]
  b.rod(pole(.43),pole(5.126),.032,zinc(0x917c70),8,.016)
  b.rod(pole(.396),pole(.562),.051,ink,8)
  for (const y of [.655,1.85,2.43]) {
    const [x,,z] = pole(y)
    b.box(-13.298,y,z,.109,.215,.117,iron(0x5c4348))
    b.box((x-13.287)/2,y,z,-13.28-x,.047,.054,iron(0x634553))
    b.rod(pole(y-.044),pole(y+.053),.052,bolt,8)
  }
  b.sphere(...pole(5.121),.052,.064,.052,zinc(0xc49858),8,5)
  for (const y of [4.436,4.97,3.052]) b.rod(pole(y-.028),pole(y+.023),.032,bolt,6)
  for (const sign of [-1,1]) {
    b.rod(pole(3.63),[-13.459,2.86,21.959+sign*1.279],.006,iron(0x6c5756),4)
  }
  const flag = new Batch()
  const xs = [0,.047,.12,.183,.254,.29,.372,.46,.543,.628,.714,.798,.876,.937,.985,1.015]
  const split = [0,.09,.237,.34,.45,.495,.55,.67,.816,.959,1]
  const rows = split.map((t,j) => {
    const tail = .623+.42*Math.abs(2*t-1)+random()*.049
    return xs.map(u => {
      const v = u < .372 ? u : .372+(u-.372)*(tail-.372)/.643
      const [x,y,z] = pole(4.981-.559*t)
      return [x+v,y-v*.091-v*(1-v)*.263+v*.05*t,z+.35*v+.078*Math.sin(v*10+t*2)*v]
    })
  })
  for (let j = 1; j<rows.length; j++) for (let i = 1; i<xs.length; i++) {
    if (i === xs.length-1 && (j===3 || j===7)) continue
    const color = i===1 || i===3 || i===5 ? 0xe8c693 :
      j===1 || j===split.length-1 ? 0x9b3335 : i===xs.length-1 ? 0xe3815a : 0xbb3940
    flag.quad(rows[j][i-1],rows[j][i],rows[j-1][i],rows[j-1][i-1],{color,kind:'cloth'})
  }
  flag.build(ctx,{ name:'Loft • recall flag', dynamic:true,
    bend:`
      float d = clamp(wp.x+13.57,0.,1.1);
      float phase = 11.*d-7.4*time-3.5*wp.y;
      float wave = sin(phase)+.26*sin(phase*1.8+3.*wp.y);
      wp.z += wave*d*(.038+.06*wind);
      wp.y += d*(.074*sin(3.5*time+3.*d)+.042*wave-.15*(1.-wind));
      wp.x -= d*.036*(1.-cos(phase*.66));
      norm = normalize(norm+vec3(-.46*d*cos(phase),.18*d*wave,0.));
    `
  })
  ctx.box(-13.524,1.267,21.422,.368,2.529,.159)
}
