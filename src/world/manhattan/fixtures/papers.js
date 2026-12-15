import { rng } from '../../batch.js'
import { walk } from './curbs.js'
import { uv } from './print.js'
import { object, pi, metal, enamel, ink, bronze, cream, gold, iron, mint, teak, vermilion,
  cap, panel, paving, disk, foot, tubing } from './form.js'

const stock={kind:'paper',color:0xfff8e6,glow:.28}
const bright={kind:'paper',color:0xffe8bc,glow:.93}
const glass={kind:'glass',color:0x35445b}
const tube={kind:'light',color:0xffd899,glow:1.68}
const edges=[mint,metal(0x793d50),vermilion]
const base=[metal(0x295352),metal(0x533446),metal(0x752f40)]
const top=[metal(0x5b8078),metal(0x706779),metal(0x8a5c55)]
const stations=[enamel(0xc33f41),enamel(0x315678),enamel(0xe39338),enamel(0x3b6a68)]
const daily=[0,1,5,4]

function rack(b,q) {
  for(let i=0;i<q.count;i++) {
    const color=stations[(q.seed+i)%4]
    const x=(i-(q.count-1)*.5)*.665
    b.box(x,.295,0,.266,.568,.281,color)
    b.box(x,.87,0,.57,.648,.413,color)
    panel(b,x,.862,.211,.474,.481,glass)
    b.box(x,1.173,0,.606,.095,.469,color)
  }
}
function mechanism(b,q) {
  for(let i=0;i<q.count;i++) {
    const x=(i-(q.count-1)*.5)*.665
    foot(b,x,0,.342,.278)
    b.box(x,.05,0,.464,.09,.349,iron)
    b.box(x,.619,.236,.497,.027,.063,iron)
    b.box(x,.951,.23,.501,.037,.058,bronze)
    b.box(x+.164,1.155,.248,.176,.092,.038,iron)
    disk(b,x+.118,1.158,.268,.031,.031,gold,7)
    panel(b,x+.196,1.158,.269,.037,.008,ink)
    panel(b,x-.137,1.16,.237,.227,.096,cream)
    b.tri([x-.119,.43,.143],[x-.09,.429,.143],[x-.128,.352,.143],0x996353)
  }
}
function issues(b,q) {
  for(let i=0;i<q.count;i++) {
    const x=(i-(q.count-1)*.5)*.665
    const id=daily[(q.seed+i)%4]
    panel(b,x,.869,.216,.36,.446,stock,'paper'+id)
    panel(b,x-.137,1.16,.243,.193,.086,stock,'price')
    if(i===0 && q.seed%3===0) {
      b.push(x,.852,-.213,pi)
      panel(b,0,0,0,.336,.423,stock,'flyers')
      b.pop()
    }
  }
}

export function press(p,q) {
  const count=q.seed%7===0?3:q.seed%2?2:1
  const o=object(p,{...q,yaw:q.yaw+pi,count})
  o.solid(0,.604,0,.665*count-.078,1.208,.404)
  o.draw(115,rack)
  o.draw(41,mechanism)
  o.draw(54,issues,true)
}

// The shallow copper shell sits on a hollow drum, leaving a covered slot
// for the strip lamp and the drop of the fascia over the service window.
function kiosk(b,q) {
  const a=q.accent
  b.box(0,.48,0,3.66,.96,1.42,base[a])
  b.box(0,1.65,-.624,3.64,1.405,.162,base[a])
  for(const x of [-1.255,1.255]) b.box(x,1.64,0,1.105,1.411,1.408,glass)
  b.box(0,2.462,0,3.756,.298,1.547,edges[a])
  b.box(0,2.623,.061,4.076,.076,1.841,bronze)
  const roof=[[-.858,2.661],[-.739,2.817],[-.446,2.927],[.481,2.927],[.83,2.849],[.98,2.661]]
  for(let j=1;j<roof.length;j++) {
    const [z,y]=roof[j-1], [v,h]=roof[j]
    b.quad([-2.02,y,z],[-2.02,h,v],[2.02,h,v],[2.02,y,z],top[a])
    for(const x of [-2.02,2.02]) b.tri([x,2.645,0],[x,y,z],[x,h,v],edges[a])
  }
}
function deck(b,q) {
  const a=q.accent
  b.box(0,.092,0,3.729,.141,1.468,ink)
  b.box(0,.96,.638,3.92,.08,.52,gold)
  b.box(0,.906,.848,3.86,.038,.058,edges[a])
  b.box(0,2.433,.826,3.814,.345,.314,base[a])
  b.box(0,2.257,.817,3.844,.042,.314,gold)
  b.box(0,2.232,.791,2.876,.019,.076,tube)
  for(const s of [-1,1]) {
    b.box(s*1.792,1.621,.684,.125,1.344,.115,edges[a])
    b.box(s*.684,1.618,.668,.084,1.375,.138,bronze)
    b.box(s*1.765,1.633,-.676,.144,1.416,.112,edges[a])
    b.box(s*1.811,1.656,.12,.05,1.282,.972,ink)
    b.box(s*1.777,.547,.722,.122,.723,.081,edges[a])
    for(let j=0;j<3;j++) {
      const y=1.36+.392*j
      b.box(s*1.242,y,.747,1.064,.038,.142,gold)
    }
  }
  b.box(0,2.821,.877,4.082,.047,.067,bronze)
  b.box(0,2.549,-.806,3.844,.041,.078,gold)
  // The clock case and the corrugated side of the book rack.
  if(q.clock) {
    b.rod([-1.38,2.751,.652],[-1.38,3.202,.652],.076,bronze,7)
    b.rod([-1.38,3.179,.557],[-1.38,3.179,.747],.301,gold,12)
  }
}
function worktop(b,q) {
  const a=q.accent
  for (const s of [-1,1]) {
    b.box(s*1.24,.53,.725,.943,.663,.071,edges[a])
    b.box(s*1.24,.542,.766,.83,.571,.061,base[a])
    for(let i=0;i<6;i++) b.box(s*1.24,.303+.095*i,.804,.75,.042,.039,edges[a])
    b.rod([s*1.881,.914,.836],[s*1.773,.73,.731],.035,bronze,4)
    b.box(s*1.741,2.079,.742,.143,.039,.082,gold)
    for(let i=0;i<5;i++) b.box(1.893*s,2.295+i*.055,.818,.033,.028,.293,gold)
    b.box(s*1.11,1.57,-.722,1.22,1.186,.074,ink)
    b.box(s*.28,1.78,-.515,.52,.074,.19,teak)
  }
  for(let i=0;i<8;i++) {
    const x=-.469+i*.127,h=.1+(i%3)*.047
    b.box(x,1.824+h/2,-.475,.108,h,.127,i%3?vermilion:gold)
    panel(b,x,1.81+h/2,-.408,.096,.066,i%2?cream:mint)
  }
  b.box(0,.49,.747,1.329,.671,.131,teak)
  for(let j=0;j<2;j++) {
    b.box(0,.179+j*.325,.836,1.386,.051,.163,gold)
    b.box(0,.238+j*.325,.895,1.354,.048,.042,bronze)
  }
  b.box(-.489,1.084,.638,.264,.166,.219,ink)
  b.box(-.486,1.176,.579,.186,.13,.11,iron)
  panel(b,-.486,1.173,.636,.142,.078,{kind:'light',color:0xaddbce,glow:.77})
  for(let j=0;j<3;j++) panel(b,-.529+j*.043,1.173,.639,.014,.044,ink)
  // Tied bundles waiting to be put on the front rack.
  for(let j=0;j<2;j++) {
    const s=j?.912:1.446
    b.box(s,1.044,.738,.43,.095,.268,cream)
    b.box(s-.023,1.101,.738,.018,.017,.264,ink)
    b.box(s-.023,1.042,.877,.018,.099,.011,ink)
  }
  // Lid, sleeve and a nest of spare cups for the stallholder.
  cap(b,1,.038,1.143,.054,cream,7,.391,.701)
  cap(b,1.035,.045,1.092,.05,edges[a],7,.391,.701)
  b.rod([.391,1.142,.701],[.391,1.162,.701],.058,ink,7)
  if(a) for(let i=0;i<4;i++) b.rod([.54,1+i*.026,.551],[.54,1.112+i*.026,.551],.042,cream,6,.049)
  for(let i=0;i<5;i++) {
    const x=-1.72+i*.855
    tubing(b,[[x,2.67,-.84],[x,2.832,-.741],[x,2.945,-.44],[x,2.945,.48],[x,2.86,.827],[x,2.677,.98]],
      .021,bronze,3)
  }
  // A hinged side shutter and a brass apron rolled along the leading edge.
  for (const s of [-1,1]) {
    b.box(s*1.769,1.696,.754,.038,1.206,.027,gold)
    for(let i=0;i<3;i++) b.box(s*1.675,2.377+i*.057,.988,.308,.017,.033,gold)
  }
  b.box(0,2.599,.984,3.877,.024,.024,gold)
  if(a===2) {
    for(let i=0;i<23;i++) disk(b,-1.765+i*.16,2.198,.931,.031,.044,tube,6)
    b.box(0,2.199,.878,3.827,.104,.094,base[a])
  } else if(!a) {
    // A bell-shaped coffee pot, black grip, tipped spout and domed lid.
    b.push(-.198,0,.138)
    cap(b,1,.108,1.23,.086,bronze,8,.744,.467)
    cap(b,1.23,.094,1.274,.018,gold,8,.744,.467)
    b.rod([.744,1.265,.467],[.744,1.302,.467],.031,ink,6)
    tubing(b,[[.83,1.031,.467],[.878,1.097,.467],[.878,1.211,.467],[.804,1.228,.467]],.019,ink)
    b.rod([.677,1.063,.467],[.586,1.206,.489],.036,bronze,6,.022)
    b.pop()
  }
}
function title(b,q) {
  panel(b,0,2.434,.991,2.899,.302,bright,'title'+q.accent)
  b.push(0,2.433,-.78,pi)
  panel(b,0,0,0,2.12,.232,stock,'title'+q.accent)
  b.pop()
  for(const s of [-1,1]) {
    b.push(s*1.84,1.656,.12,s*pi*.5)
    panel(b,0,0,.011,.864,1.211,stock,s===1?'trio':'ferry')
    b.pop()
    b.push(s*1.11,1.57,-.77,pi)
    panel(b,0,0,0,.778,1.13,stock,q.seed%2===(s===1?1:0)?'trio':'ferry')
    b.pop()
  }
  if(q.clock) {
    for(const a of [0,pi]) {
      b.push(-1.38,3.179,.652,a)
      panel(b,0,0,.104,.576,.576,bright,'clock')
      b.pop()
    }
  }
}
function news(b,q) {
  const r=rng(q.seed)
  for(const s of [-1,1]) {
    const begin=s>0?4:1
    for(let j=0;j<3;j++) {
      const y=1.17+j*.391
      if (j===1 && s>0 || !j && s<0 && q.accent===1)
        panel(b,s*1.217,y,.749,.944,.332,stock,'books')
      else for(let i=0;i<4;i++) {
        const id=(q.seed+(j===1?5:1)*i+begin+2*j)%6
        const x=s*(.846+i*.247), base=y-.166, w=.224+r()*.025
        const top=base+.281+r()*.077
        const shift=(r()-.5)*.061
        b.quad([x-w/2,base,.759],[x+w/2,base,.759],[x+w/2+shift,top,.716],
          [x-w/2+shift,top,.716],stock,uv('paper'+id))
      }
    }
    panel(b,s<0?.914:1.446,1.045,.876,.421,.084,stock,'stack')
  }
  for(let j=0;j<2;j++) for(let i=0;i<6;i++) {
    const offset=.22*i-.55
    const id=(q.seed+i+3*j)%6
    panel(b,offset,.335+j*.325+.033*r(),.853+.002*i,.215,.296,stock,'paper'+id)
  }
  panel(b,-.482,.546,.924,.259,.117,stock,'price')
  b.push(-.146,1.003,.615,.217)
  paving(b,0,0,0,.223,.292,stock,'paper'+(q.seed%6))
  b.pop()
}

export function stand(p,q) {
  const yaw=q.yaw+pi, clock=q.seed%3!==0
  const o=object(p,{...q,yaw,clock})
  o.solid(0,.5,0,3.66,1,1.42)
  o.solid(0,1.617,-.622,3.62,1.35,.164)
  for(const s of [-1,1]) o.solid(1.255*s,1.626,0,1.114,1.342,1.408)
  o.solid(0,2.431,0,3.755,.354,1.551)
  o.solid(0,2.698,.064,4.047,.243,1.813,{grip:true})
  o.solid(0,2.851,.032,3.998,.148,1.118,{grip:true})
  o.shade(0,.036,2.891,1.42,.645)
  o.lamp(0,2.074,1.12,3.39,0xffb670,.84)
  p.parkLife?.push({role:'newsstand',x:p.x+q.x+.138*Math.sin(yaw),
    z:p.z+q.z+.138*Math.cos(yaw),y:walk,yaw})
  o.draw(Infinity,kiosk)
  o.draw(144,deck)
  o.draw(97,title,true)
  o.draw(47,worktop)
  o.draw(51,news,true)
}
