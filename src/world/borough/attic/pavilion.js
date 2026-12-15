import {rng} from '../../batch.js'
import {ink,mix,pick,sides,flat,panel,casing,wire,stroke,steel,iron,pitch,black,brass,glint,pearl} from './common.js'
import {stamp} from './herbarium.js'
import {print} from './impressions.js'

const shutter=ink(0x54414e,'glass')
const reed=ink(0x714e42,'wood')
const stem=ink(0x534341,'glass')
const terra={color:0xa6553d,kind:'ceramic',glow:-.243}
const pewter=ink(0x696675,'zinc')
const ochre={color:0xd38e4f,kind:'ceramic',glow:-.451}
const shade={color:0x697d77,kind:'glass',glow:-.242}
const newGrowth={color:0xbdf39b,kind:'leaf',glow:-.71}
const oldGrowth={color:0xd1d39f,kind:'leaf',glow:-.358}
const sideLight={color:0x9cb484,kind:'leaf',glow:-.471}

function palette(j) {
  const random=rng(j.seed ^ 0xdd71)
  const tint=pick(random,[0x446960,0x437278,0x655358,0x4a495a])
  const pale=pick(random,[0xde8d57,0xdfa76a,0x75ada0,0xe4916d])
  return {tint,pale,active:j.sunroom||random()<.69,random}
}

function nursery(b,j,side,bay,n,range,active) {
  const random=rng(j.seed^0x8061^side)
  const z=j.d*.5, high=j.h-1.197
  const start=random()<.5?1:0
  const lamps=active?{kind:'light',color:0xf7bb71,glow:-1.408}:pewter
  const stain=ink(0xe2c6ad)
  const style=pick(random,[terra,terra,reed])
  for (let k=0;k<n;k++) {
    const x=bay*(k+.5-n*.5)
    const subject=random()
    const h=subject<.22?.391:subject<.66?.455+subject*.54:.72+subject*.625
    const w=(.36+random()*.365)*bay
    const table=(k+start)%5<2
    const slim=subject<.22
    const bottom=table?1.034:.789, y=bottom+(slim?.077:.183)
    const u=x+(random()-.5)*.417
    const pot=k%3===1?style:terra, p=(slim?.091:.176)*w
    const hanging=(k+start)%3===0
    const sun=active||hanging
    const lift=(k+start)%4===0?.203:.055
    if (range===68) {
      const l=x-bay*.443,a=x+bay*.445,t=z+.085
      b.quad([l,.78,t],[a,.78,t],[a,1.277+lift,t],[l,1.102+lift,t],shade)
      if (table) {
        panel(b,x,bottom-.047,z+.091,bay-.076,.088,reed)
        for (const d of sides) panel(b,x+bay*.329*d,.91,z+.088,.04,.241,stem)
      }
      if (!slim) {
        b.quad([u-p,bottom,z+.097],[u+p,bottom,z+.097],
          [u+p*1.49,y,z+.097],[u-p*1.49,y,z+.097],pot)
        panel(b,u,y-.015,z+.116,3.448*p,.044,ochre)
      }
      if (hanging) {
        const a=x+(k%2?.218:-.263)
        panel(b,a,high-.132,z+.102,.037,.305,reed)
        b.quad([a-.189,high-.341,z+.115],[a+.189,high-.341,z+.115],
          [a+.068,high-.23,z+.115],[a-.068,high-.23,z+.115],shutter)
        panel(b,a,high-.369,z+.116,.236,.054,lamps)
      }
    } else if (range===40) {
      if (slim) {
        for (let index=0;index<3;index++) {
          const a=x+(index-1)*.203
          panel(b,a,bottom+.056,z+.109,.146,.114,terra)
          panel(b,a,bottom+.104,z+.112,.173,.032,ochre)
        }
      } else {
        b.tri([u-p,bottom,z+.105],[u-p*1.039,y,z+.105],[u-1.46*p,y,z+.105],ochre)
        if (subject>.58) {
          panel(b,u-.04,y+h*.391,z+.095,.024,h*.794,stem)
          panel(b,u,y+.357,z+.114,.133,.027,terra)
        }
      }
      if ((k+start)%5===2&&!hanging) {
        for (let a=0;a<5;a++) {
          panel(b,x,high-.087*a-.106,z+.117,bay-.147,.056,pewter)
        }
      }
      if (subject>.481) {
        const p=z+.126, edge=ink(0xbcb0a9,'glass')
        const a=x-.149
        b.tri([a,high-.036,p],[a+.104,high-.036,p],[a-.172,high-.638,p],edge)
      }
    } else {
      // Silhouettes vary in height even in a single row of pots.
      const len=Math.min(h+.109,high+(hanging?-.129:.434)-y)
      const plant=k%3===1?'thyme':side===1?'sage':'aster'
      print(b,plant,u,y+len*.45,z+.108,w*1.59,len,sun?oldGrowth:sideLight,k%2)
      if (slim || subject>.683) {
        print(b,'thyme',u+.139,y+.246,z+.113,w,.593,newGrowth,side<0)
      } else {
        print(b,'thyme',u-.091,y+len*.566,z+.112,w*.939,len*.771,newGrowth,true)
      }
      if (subject>.573) print(b,'patch',u,.557,z+.083,w*1.142,.211+lift,stain,k%2)
    }
  }
}

// An old conservatory is still in use on the print works. From the street
// its ridge reads as one line. On the roof the line breaks into individually
// propped vents with tarnished sash bars and replacement panes.
export function pavilion(b,r,j,range) {
  const {w,h,d}=j, x=w*.5, z=d*.5, eave=h-.529, ridge=h+.456
  const {tint,pale,active,random}=palette(j)
  const n=Math.max(4,Math.round(w/1.23))
  const bay=w/n
  const frame=ink(tint)
  const edge=ink(mix(r.m.cornice,tint,.37),'zinc')
  const wall=ink(mix(r.m.color,0x94574a,.36),r.old?'brick':'stone')
  const lit={color:pale,kind:'glass',glow:-.91}
  const blue=ink(0x5a788a,'glass')
  const dark=ink(0x413d57,'glass')
  const vent=(j.seed>>>9)%n
  if (range===Infinity) {
    for (const s of sides) {
      panel(b,0,eave*.5,z*s,w,eave,active?lit:frame)
      b.quad([-x,eave,z*s],[x,eave,z*s],[x,ridge,0],[-x,ridge,0],active && s>0?lit:blue)
      b.push(0,0,0,s*Math.PI*.5)
      panel(b,0,eave*.5,x,d,eave,frame)
      b.tri([-z,eave,x],[z,eave,x],[0,ridge,x],blue)
      b.pop()
    }
    flat(b,0,.038,0,w+1.113,d+1.021,r.shade)
    return
  }
  if (range===135) {
    flat(b,0,.054,0,w+.456,d+.537,pitch)
    casing(b,0,0,0,w+.116,.674,d+.136,wall,iron)
    b.box(0,ridge,.004,w+.246,.193,.156,frame)
  }
  for (const s of sides) {
    b.push(0,0,0,s>0?0:Math.PI)
    const point=(u,v,a)=>[u,eave+(ridge-eave)*v+a,z*(1-v)]
    if (range===240) {
      panel(b,0,eave-.133,z+.071,w+.122,.174,edge)
      panel(b,0,eave*.5+.21,z+.042,w-.25,eave-.716,active?lit:dark)
    } else if (range===135) {
      for (let k=0;k<n;k++) {
        const l=k*bay-x, a=l+bay
        const tint=active && random()<.71?lit:random()<.458?dark:blue
        panel(b,l+bay*.5,(eave+.51)*.5,z+.079,bay-.116,eave-.991,tint)
        const top=(k+vent)%5===0?dark:(active && random()<.4?lit:blue)
        b.quad(point(l,.009,.051),point(a,.009,.051),point(a,.992,.051),point(l,.992,.051),top)
        stroke(b,point(l,-.023,.11),point(l,1,.11),.097,0,0,frame)
        panel(b,l,(eave+.51)*.5,z+.099,.12,eave-.64,frame)
      }
      stroke(b,point(x,-.023,.11),point(x,1,.11),.109,0,0,frame)
      panel(b,x,(eave+.51)*.5,z+.112,.136,eave-.592,frame)
      panel(b,0,.72,z+.087,w+.149,.119,edge)
      b.box(0,eave-.046,z+.086,w+.182,.104,.215,frame)
      for (const v of sides) {
        const u=x-.053
        b.box(v*u,eave*.5,z+.011,.157,eave-.042,.183,frame)
      }
    } else if (range===68) {
      panel(b,0,eave-.664,z+.127,w,.074,frame)
      wire(b,point(-x,.581,.091),point(x,.581,.091),.086,frame)
      for (let k=0;k<n;k++) {
        const l=k*bay-x
        if (k%4===2) {
          b.tri(point(l+.114,.973,.078),point(l+.413,.973,.078),point(l+.939,.176,.077),glint)
        }
        if ((k+vent)%5===0) {
          const a=l+bay-.103
          b.quad(point(l+.063,.542,.467),point(a,.542,.467),
            point(a,.99,.099),point(l+.063,.99,.099),dark)
          wire(b,point(l,.542,.478),point(a,.542,.478),.083,edge)
          for (const u of [l+.076,a]) {
            wire(b,point(u,.542,.473),point(u,1,.111),.071,frame)
            wire(b,point(u,.542,.426),point(u,.53,.07),.049,brass)
          }
        }
        if (k%2) b.box(l,(eave+.413)*.5,z+.122,.111,eave-.397,.142,edge)
      }
      flat(b,0,.761,z+.111,w+.164,.164,edge)
    } else if (range===40) {
      for (let k=0;k<n;k++) {
        const u=(k+.5)*bay-x
        panel(b,u,(eave+.51)*.5,z+.134,.036,eave-.942,iron)
        panel(b,u,eave-.21,z+.137,bay-.068,.026,brass)
        panel(b,u+.083,.689,z+.108,.061,.054,brass)
      }
      b.box(x-.037,eave*.5,z+.138,.094,eave,.094,steel)
      for (const y of [.312,eave-.448]) b.box(x-.037,y,z+.134,.133,.124,.143,iron)
    }
    if (r.iron && range<=68) nursery(b,j,s,bay,n,range,active)
    b.pop()
    b.push(0,0,0,s*Math.PI*.5)
    if (range===135) {
      panel(b,0,1.143,x+.079,1.683,2.286,black)
      panel(b,0,1.134,x+.109,1.453,2.218,ink(mix(r.m.accent,0x4b6464,.65),'paint'))
      for (const k of sides) {
        panel(b,k*.35,1.568,x+.133,.581,1.017,active?lit:dark)
        wire(b,[k*z,eave,x+.067],[0,ridge,x+.067],.131,frame)
        const a=k*(.891+z)*.5
        const y=(eave+.516)*.5
        panel(b,a,y,x+.085,z-1.016,eave-.975,active?lit:dark)
      }
      casing(b,0,0,x+.246,1.772,.134,.482,edge)
    } else if (range===68) {
      panel(b,0,1.193,x+.149,.087,2.263,frame)
      b.box(0,2.331,x+.096,1.977,.131,.268,edge)
      panel(b,0,2.387,x+.25,.318,.082,pearl)
      const p=eave-.172
      panel(b,0,p,x+.108,d+.118,.109,edge)
      for (const k of sides) {
        const a=k*(.891+z)*.5
        panel(b,a,eave-.664,x+.121,z-1.018,.064,frame)
        panel(b,a,.718,x+.131,z-1.016,.103,edge)
        panel(b,a,1.013,x+.104,z-1.037,.489,shade)
        wire(b,[k*z*.84,eave,x+.074],[0,ridge-.107,x+.074],.062,edge)
      }
      const u=z-.557
      flat(b,u,.066,x+.42,.721,.68,pitch)
      b.rod([u,.034,x+.395],[u,.465,x+.395],.169,terra,7,.25)
      b.rod([u,.397,x+.395],[u,.487,x+.395],.274,reed,7,.261,false)
    } else if (range===40) {
      for (const k of sides) {
        b.box(k*.116,1.071,x+.179,.061,.257,.131,brass)
        panel(b,k*.362,1.548,x+.153,.594,.04,iron)
        panel(b,k*.364,.257,x+.143,.57,.173,iron)
        for (const t of [.514,1.899]) b.box(k*.728,t,x+.136,.061,.17,.088,steel)
      }
      wire(b,[0,eave-.173,x+.093],[0,ridge,x+.084],.095,frame)
      const u=z-.557
      b.rod([u,.457,x+.395],[u,.473,x+.395],.223,pitch,7)
      wire(b,[u,.468,x+.395],[u+.09,1.22,x+.292],.024,reed)
    }
    b.pop()
  }
}

// Leaf shadows seen against the low windows of the conservatory.
export function silhouettes(b,r,j) {
  const n=Math.max(4,Math.round(j.w/1.23)), bay=j.w/n
  const {active}=palette(j)
  for (const s of sides) {
    b.push(0,0,0,s<0?Math.PI:0)
    nursery(b,j,s,bay,n,0,active)
    b.pop()
    b.push(j.w*s*.5,0,0,s*Math.PI*.5)
    const x=j.d*.5-.557
    for (const d of sides) {
      const a=d*(.891+j.d*.5)*.5
      print(b,d<0?'sage':'thyme',a,1.221,.128,j.d*.5-1.066,.982,oldGrowth,d<0)
    }
    for (let k=0;k<5;k++) {
      const a=k*Math.PI*.4, u=Math.cos(a),v=Math.sin(a)
      const leaf=stamp(k%2?'sage':'aster',k%3)
      const pos=(w,d,y)=>[x+u*d+v*w,y,.395+v*d-u*w]
      b.quad(pos(-.173,.011,.451),pos(.176,.011,.451),
        pos(.439,.287,.969+u*.207),pos(-.452,.284,1.128+u*.179),ink(0xffe4dc,'leaf'),leaf)
    }
    b.pop()
  }
}
